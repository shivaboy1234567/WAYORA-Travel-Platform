import React, { useEffect, useState } from 'react';
import {
  Check,
  Compass,
  Heart,
  LogOut,
  Pencil,
  Ticket,
  User,
} from 'lucide-react';
import { POPULAR_DESTINATIONS } from '../data/travelData';
import { useApp } from '../context/AppContext';
import { formatInr, formatShortDate } from '../utils/formatters';
import { ImageWithFallback } from './ImageWithFallback';

export function ProfilePage() {
  const {
    user,
    setAuthModalOpen,
    signOut,
    updateUserProfile,
    bookings,
    cancelBooking,
    savedDestinationIds,
    toggleSavedDestination,
    setHotelSearch,
    navigate,
  } = useApp();

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(user?.phone ?? '');
  const [profileCity, setProfileCity] = useState(user?.homeCity ?? 'Mumbai');
  const [savingProfile, setSavingProfile] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone);
      setProfileCity(user.homeCity);
    }
  }, [user]);

  const savedDestinations = POPULAR_DESTINATIONS.filter((d) =>
    savedDestinationIds.includes(d.id)
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile({
        name: profileName,
        phone: profilePhone,
        homeCity: profileCity,
      });
      setEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    setCancellingId(id);
    try {
      await cancelBooking(id);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Traveller Account Header */}
      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F0FDFA]/90 border border-[#99F6E4] flex items-center justify-center text-[#0D9488] shrink-0">
              <User className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              {user ? (
                <>
                  <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
                    {user.name}
                  </h1>
                  <p className="text-sm text-[#475569]">
                    {user.email}
                    {user.phone ? ` · ${user.phone}` : ''}
                    {user.homeCity ? ` · ${user.homeCity}` : ''}
                  </p>
                </>
              ) : (
                <>
                  <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
                    My Trips & Wishlist
                  </h1>
                  <p className="text-sm text-[#475569]">
                    Sign in with Google to save itineraries and wishlists across devices.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg glass-chip text-sm font-medium text-[#0B1F3A] hover:bg-white transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                  <span>{editingProfile ? 'Close editor' : 'Edit details'}</span>
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg glass-subtle text-sm font-medium text-[#0B1F3A] hover:bg-white/80 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(13,148,136,0.25)] transition-colors"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>

        {user && editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="pt-5 border-t border-white/60 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label htmlFor="prof-name" className="block text-xs text-[#475569] mb-1">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs text-[#475569] mb-1">
                Mobile Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+91 98201 44510"
                className="w-full h-10 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
              />
            </div>
            <div>
              <label htmlFor="prof-city" className="block text-xs text-[#475569] mb-1">
                Home City
              </label>
              <input
                id="prof-city"
                type="text"
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                placeholder="Mumbai"
                className="w-full h-10 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="h-10 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{savingProfile ? 'Saving…' : 'Save Details'}</span>
            </button>
          </form>
        )}
      </section>

      {/* Saved Bookings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Booked Itineraries ({bookings.length})
          </h2>
          <button
            type="button"
            onClick={() => navigate('/flights')}
            className="text-sm font-medium text-[#0F766E] hover:text-[#0B1F3A]"
          >
            Plan another trip
          </button>
        </div>

        {bookings.length === 0 ? (
          <div className="glass-card rounded-xl p-10 text-center space-y-3">
            <Ticket className="w-8 h-8 text-[#0D9488] mx-auto" strokeWidth={1.5} />
            <h3 className="font-display text-xl font-semibold text-[#0B1F3A]">
              No bookings yet
            </h3>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Explore flights, boutique hotels, or holiday packages to create your first
              sample itinerary.
            </p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-semibold"
            >
              Explore WAYORA
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((bk) => (
              <article
                key={bk.id}
                className="glass-card glass-card-hover rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="text-xs text-[#64748B] tabular-nums">
                    <span className="font-mono font-semibold text-[#0B1F3A]">
                      {bk.referenceCode}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{bk.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span
                      className={
                        bk.status === 'Confirmed'
                          ? 'text-[#15803D] font-medium'
                          : 'text-[#B91C1C] font-medium'
                      }
                    >
                      {bk.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A]">
                    {bk.title}
                  </h3>
                  <p className="text-sm text-[#475569]">{bk.subtitle}</p>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    {formatShortDate(bk.travelDate)} · {bk.guestsSummary} · Traveller:{' '}
                    {bk.travelerName}
                  </p>
                </div>

                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-white/60">
                  <div className="md:text-right">
                    <span className="block text-xs text-[#64748B]">Total (Sample)</span>
                    <span className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                      {formatInr(bk.totalInr)}
                    </span>
                  </div>
                  {bk.status === 'Confirmed' && (
                    <button
                      type="button"
                      disabled={cancellingId === bk.id}
                      onClick={() => handleCancelBooking(bk.id)}
                      className="px-3.5 py-1.5 rounded-lg glass-subtle text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors disabled:opacity-60"
                    >
                      {cancellingId === bk.id ? 'Cancelling…' : 'Cancel booking'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Saved Destinations */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
          Saved Destinations ({savedDestinations.length})
        </h2>

        {savedDestinations.length === 0 ? (
          <div className="glass-card rounded-xl p-8 text-center space-y-2">
            <Compass className="w-7 h-7 text-[#0D9488] mx-auto" strokeWidth={1.5} />
            <p className="text-sm text-[#475569]">
              Tap the heart icon on any destination card to save places here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedDestinations.map((dest) => (
              <article
                key={dest.id}
                className="glass-card glass-card-hover rounded-xl overflow-hidden"
              >
                <div className="relative aspect-[4/3] bg-white/40">
                  <ImageWithFallback
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${dest.name} from saved destinations`}
                    onClick={() => toggleSavedDestination(dest.id)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full glass-chip flex items-center justify-center hover:bg-white"
                  >
                    <Heart className="w-4 h-4 fill-[#0D9488] text-[#0D9488]" />
                  </button>
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-[#64748B]">{dest.country}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHotelSearch((p) => ({ ...p, city: dest.hotelCity }));
                      navigate('/hotels');
                    }}
                    className="text-xs font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                  >
                    View stays
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
