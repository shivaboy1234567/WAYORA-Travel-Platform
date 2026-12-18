import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import type {
  BusSearchParams,
  CheckoutDraft,
  FlightSearchParams,
  HolidaySearchParams,
  HotelSearchParams,
  SavedBooking,
  TrainSearchParams,
  UserProfile,
} from '../types/travel';

interface AppContextValue {
  currentPath: string;
  navigate: (path: string) => void;

  flightSearch: FlightSearchParams;
  setFlightSearch: React.Dispatch<React.SetStateAction<FlightSearchParams>>;

  hotelSearch: HotelSearchParams;
  setHotelSearch: React.Dispatch<React.SetStateAction<HotelSearchParams>>;

  holidaySearch: HolidaySearchParams;
  setHolidaySearch: React.Dispatch<React.SetStateAction<HolidaySearchParams>>;

  trainSearch: TrainSearchParams;
  setTrainSearch: React.Dispatch<React.SetStateAction<TrainSearchParams>>;

  busSearch: BusSearchParams;
  setBusSearch: React.Dispatch<React.SetStateAction<BusSearchParams>>;

  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  user: UserProfile | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (patch: Partial<Pick<UserProfile, 'name' | 'phone' | 'homeCity'>>) => Promise<void>;

  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;

  checkoutDraft: CheckoutDraft | null;
  openCheckout: (draft: CheckoutDraft) => void;
  closeCheckout: () => void;

  bookings: SavedBooking[];
  addBooking: (booking: SavedBooking) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;

  savedDestinationIds: string[];
  toggleSavedDestination: (id: string) => void;

  subscribeNewsletter: (email: string) => Promise<void>;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  bookings: 'wayora_bookings_v1',
  saved: 'wayora_saved_destinations_v1',
};

const DEFAULT_BOOKINGS: SavedBooking[] = [
  {
    id: 'bk-sample-1',
    referenceCode: 'WYR-482910',
    category: 'hotel',
    title: 'Samode Courtyard Haveli — Sandstone Courtyard Room',
    subtitle: 'Jaipur, India · 2 Nights · Breakfast Included',
    travelDate: '2027-01-14',
    travelerName: 'Aarav Mehta',
    travelerEmail: 'aarav.mehta@example.com',
    travelerPhone: '+91 98201 44510',
    guestsSummary: '2 Adults · 1 Room',
    baseAmountInr: 19200,
    discountInr: 2880,
    taxesInr: 1958,
    totalInr: 18278,
    promoCodeUsed: 'STAYQUIET',
    createdAt: '2026-12-10T09:30:00Z',
    status: 'Confirmed',
  },
];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  });

  const [flightSearch, setFlightSearch] = useState<FlightSearchParams>({
    tripType: 'round-trip',
    originCode: 'DEL',
    destinationCode: 'BOM',
    departureDate: '2027-01-18',
    returnDate: '2027-01-23',
    adults: 1,
    children: 0,
    cabinClass: 'Economy',
  });

  const [hotelSearch, setHotelSearch] = useState<HotelSearchParams>({
    city: '',
    checkIn: '2027-01-18',
    checkOut: '2027-01-21',
    guests: 2,
    rooms: 1,
  });

  const [holidaySearch, setHolidaySearch] = useState<HolidaySearchParams>({
    region: 'all',
    destinationQuery: '',
    month: 'January 2027',
    travelers: 2,
  });

  const [trainSearch, setTrainSearch] = useState<TrainSearchParams>({
    originCity: '',
    destinationCity: '',
    travelDate: '2027-01-18',
    preferredClass: 'ALL',
  });

  const [busSearch, setBusSearch] = useState<BusSearchParams>({
    originCity: '',
    destinationCity: '',
    travelDate: '2027-01-18',
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [localBookings, setLocalBookings] = useState<SavedBooking[]>(() =>
    readJsonStorage<SavedBooking[]>(STORAGE_KEYS.bookings, DEFAULT_BOOKINGS)
  );
  const [cloudBookings, setCloudBookings] = useState<SavedBooking[]>([]);

  const [localSavedIds, setLocalSavedIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_KEYS.saved, ['pop-kerala'])
  );
  const [cloudSavedIds, setCloudSavedIds] = useState<string[] | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Firebase Auth listener + User profile bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setUser(null);
        setCloudBookings([]);
        setCloudSavedIds(null);
        setAuthReady(true);
        return;
      }

      const profilePath = `users/${fbUser.uid}`;
      const profileRef = doc(db, 'users', fbUser.uid);
      try {
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          const saved = Array.isArray(data.savedDestinationIds)
            ? (data.savedDestinationIds as string[]).slice(0, 50)
            : [];
          setUser({
            name: String(data.name || fbUser.displayName || 'WAYORA Traveller'),
            email: String(data.email || fbUser.email || ''),
            phone: String(data.phone || ''),
            homeCity: String(data.homeCity || 'Mumbai'),
          });
          setCloudSavedIds(saved);
        } else {
          const newProfile = {
            uid: fbUser.uid,
            name: (fbUser.displayName || 'WAYORA Traveller').slice(0, 100),
            email: (fbUser.email || '').slice(0, 160),
            phone: (fbUser.phoneNumber || '').slice(0, 30),
            homeCity: 'Mumbai',
            savedDestinationIds: localSavedIds.slice(0, 50),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);
          setUser({
            name: newProfile.name,
            email: newProfile.email,
            phone: newProfile.phone,
            homeCity: newProfile.homeCity,
          });
          setCloudSavedIds(newProfile.savedDestinationIds);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, profilePath);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Firestore real-time listener for authenticated user's bookings
  useEffect(() => {
    const uid = firebaseUser?.uid;
    if (!authReady || !uid) return;

    const bookingsPath = 'bookings';
    const q = query(
      collection(db, bookingsPath),
      where('userId', '==', uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: SavedBooking[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            referenceCode: String(d.referenceCode || ''),
            category: d.category,
            title: String(d.title || ''),
            subtitle: String(d.subtitle || ''),
            travelDate: String(d.travelDate || ''),
            travelerName: String(d.travelerName || ''),
            travelerEmail: String(d.travelerEmail || ''),
            travelerPhone: String(d.travelerPhone || ''),
            guestsSummary: String(d.guestsSummary || ''),
            baseAmountInr: Number(d.baseAmountInr || 0),
            discountInr: Number(d.discountInr || 0),
            taxesInr: Number(d.taxesInr || 0),
            totalInr: Number(d.totalInr || 0),
            promoCodeUsed: d.promoCodeUsed ? String(d.promoCodeUsed) : undefined,
            createdAt: toIsoString(d.createdAt),
            status: d.status === 'Cancelled' ? 'Cancelled' : 'Confirmed',
          };
        });
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setCloudBookings(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, bookingsPath);
      }
    );

    return () => unsubscribe();
  }, [authReady, firebaseUser?.uid]);

  const navigate = useCallback((path: string) => {
    const target = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    setAuthModalOpen(false);
    showToast(`Signed in as ${result.user.displayName || result.user.email}`);
  }, [showToast]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    showToast('Signed out of WAYORA');
  }, [showToast]);

  const updateUserProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, 'name' | 'phone' | 'homeCity'>>) => {
      if (!firebaseUser) return;
      const path = `users/${firebaseUser.uid}`;
      const nextName = (patch.name ?? user?.name ?? 'WAYORA Traveller').trim().slice(0, 100);
      const nextPhone = (patch.phone ?? user?.phone ?? '').trim().slice(0, 30);
      const nextCity = (patch.homeCity ?? user?.homeCity ?? 'Mumbai').trim().slice(0, 80);
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          name: nextName,
          phone: nextPhone,
          homeCity: nextCity,
          updatedAt: serverTimestamp(),
        });
        setUser((prev) =>
          prev
            ? { ...prev, name: nextName, phone: nextPhone, homeCity: nextCity }
            : null
        );
        showToast('Profile saved to cloud');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [firebaseUser, user, showToast]
  );

  const bookings = firebaseUser ? cloudBookings : localBookings;
  const savedDestinationIds =
    firebaseUser && cloudSavedIds !== null ? cloudSavedIds : localSavedIds;

  const addBooking = useCallback(
    async (booking: SavedBooking) => {
      if (firebaseUser) {
        const bookingPath = `bookings/${booking.id}`;
        const payload: Record<string, unknown> = {
          userId: firebaseUser.uid,
          referenceCode: booking.referenceCode.slice(0, 20),
          category: booking.category,
          title: booking.title.slice(0, 160),
          subtitle: booking.subtitle.slice(0, 240),
          travelDate: booking.travelDate.slice(0, 20),
          travelerName: booking.travelerName.slice(0, 100),
          travelerEmail: booking.travelerEmail.slice(0, 160),
          travelerPhone: booking.travelerPhone.slice(0, 30),
          guestsSummary: booking.guestsSummary.slice(0, 120),
          baseAmountInr: booking.baseAmountInr,
          discountInr: booking.discountInr,
          taxesInr: booking.taxesInr,
          totalInr: booking.totalInr,
          status: 'Confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (booking.promoCodeUsed) {
          payload.promoCodeUsed = booking.promoCodeUsed.slice(0, 32);
        }
        try {
          await setDoc(doc(db, 'bookings', booking.id), payload);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, bookingPath);
        }
        return;
      }

      setLocalBookings((prev) => {
        const next = [booking, ...prev];
        try {
          window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [firebaseUser]
  );

  const cancelBooking = useCallback(
    async (id: string) => {
      if (firebaseUser) {
        const bookingPath = `bookings/${id}`;
        try {
          await updateDoc(doc(db, 'bookings', id), {
            status: 'Cancelled',
            updatedAt: serverTimestamp(),
          });
          showToast('Booking cancelled');
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, bookingPath);
        }
        return;
      }

      setLocalBookings((prev) => {
        const next = prev.map((b) =>
          b.id === id ? { ...b, status: 'Cancelled' as const } : b
        );
        try {
          window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      showToast('Booking cancelled');
    },
    [firebaseUser, showToast]
  );

  const toggleSavedDestination = useCallback(
    (id: string) => {
      const current =
        firebaseUser && cloudSavedIds !== null ? cloudSavedIds : localSavedIds;
      const exists = current.includes(id);
      const next = exists
        ? current.filter((item) => item !== id)
        : [...current, id].slice(0, 50);

      if (firebaseUser) {
        setCloudSavedIds(next);
        const path = `users/${firebaseUser.uid}`;
        void updateDoc(doc(db, 'users', firebaseUser.uid), {
          savedDestinationIds: next,
          updatedAt: serverTimestamp(),
        }).catch((error) => {
          handleFirestoreError(error, OperationType.UPDATE, path);
        });
        return;
      }

      setLocalSavedIds(next);
      try {
        window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    },
    [firebaseUser, cloudSavedIds, localSavedIds]
  );

  const subscribeNewsletter = useCallback(async (email: string) => {
    const cleanEmail = email.trim().slice(0, 160);
    const subId = `sub-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const path = `newsletterSubscribers/${subId}`;
    try {
      await setDoc(doc(db, 'newsletterSubscribers', subId), {
        email: cleanEmail,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  const openCheckout = useCallback((draft: CheckoutDraft) => {
    setCheckoutDraft(draft);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutDraft(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        flightSearch,
        setFlightSearch,
        hotelSearch,
        setHotelSearch,
        holidaySearch,
        setHolidaySearch,
        trainSearch,
        setTrainSearch,
        busSearch,
        setBusSearch,
        authReady,
        firebaseUser,
        user,
        signInWithGoogle,
        signOut,
        updateUserProfile,
        authModalOpen,
        setAuthModalOpen,
        checkoutDraft,
        openCheckout,
        closeCheckout,
        bookings,
        addBooking,
        cancelBooking,
        savedDestinationIds,
        toggleSavedDestination,
        subscribeNewsletter,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
