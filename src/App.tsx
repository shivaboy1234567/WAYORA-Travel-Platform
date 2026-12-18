import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { FlightsPage } from './components/FlightsPage';
import { HotelsPage } from './components/HotelsPage';
import { HotelDetailPage } from './components/HotelDetailPage';
import { HolidaysPage } from './components/HolidaysPage';
import { TrainsPage } from './components/TrainsPage';
import { BusesPage } from './components/BusesPage';
import { ProfilePage } from './components/ProfilePage';
import { AuthModal } from './components/AuthModal';
import { BookingCheckoutModal } from './components/BookingCheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';

function AppShell() {
  const { currentPath, toastMessage } = useApp();

  const renderPage = () => {
    if (currentPath === '/flights') return <FlightsPage />;
    if (currentPath === '/hotels') return <HotelsPage />;
    if (currentPath.startsWith('/hotels/')) {
      const hotelId = currentPath.replace('/hotels/', '');
      return <HotelDetailPage hotelId={hotelId} />;
    }
    if (currentPath === '/holidays') return <HolidaysPage />;
    if (currentPath === '/trains') return <TrainsPage />;
    if (currentPath === '/buses') return <BusesPage />;
    if (currentPath === '/profile') return <ProfilePage />;
    return <HomePage />;
  };

  return (
    <div className="relative min-h-screen flex flex-col text-[#0B1F3A]">
      {/* Fixed atmospheric coastal refraction canvas behind frosted glass surfaces */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#EDF4F8]"
      >
        <div
          className="absolute -top-32 -left-24 w-[46rem] h-[46rem] rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(circle, rgba(13,148,136,0.18) 0%, rgba(13,148,136,0.04) 55%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[22%] -right-32 w-[42rem] h-[42rem] rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.20) 0%, rgba(56,189,248,0.05) 55%, transparent 74%)',
          }}
        />
        <div
          className="absolute bottom-[-12rem] left-[18%] w-[44rem] h-[44rem] rounded-full opacity-65"
          style={{
            background:
              'radial-gradient(circle, rgba(251,191,36,0.14) 0%, rgba(20,184,166,0.08) 50%, transparent 72%)',
          }}
        />
      </div>

      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <AuthModal />
      <BookingCheckoutModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#0B1F3A]/90 backdrop-blur-xl border border-white/20 text-white text-sm font-medium shadow-[0_14px_32px_rgba(11,31,58,0.25)] animate-quiet-enter"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
