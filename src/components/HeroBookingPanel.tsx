import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Building2,
  Calendar,
  Compass,
  Minus,
  Plane,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { AIRPORTS } from '../data/travelData';
import { useApp } from '../context/AppContext';
import type { BookingTab, CabinClass } from '../types/travel';

const HOTEL_CITIES = [
  { value: '', label: 'All curated destinations' },
  { value: 'Goa', label: 'Goa, India' },
  { value: 'Jaipur', label: 'Jaipur, Rajasthan' },
  { value: 'Kochi', label: 'Kochi & Kumarakom, Kerala' },
  { value: 'Leh', label: 'Leh, Ladakh' },
  { value: 'Santorini', label: 'Santorini, Greece' },
];

export function HeroBookingPanel() {
  const {
    flightSearch,
    setFlightSearch,
    hotelSearch,
    setHotelSearch,
    holidaySearch,
    setHolidaySearch,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<BookingTab>('flights');
  const [passengerOpen, setPassengerOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSwapLocations = () => {
    setFlightSearch((prev) => ({
      ...prev,
      originCode: prev.destinationCode,
      destinationCode: prev.originCode,
    }));
  };

  const handleFlightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (flightSearch.originCode === flightSearch.destinationCode) {
      setFormError('Origin and destination airports must be different.');
      return;
    }
    if (
      flightSearch.tripType === 'round-trip' &&
      flightSearch.returnDate < flightSearch.departureDate
    ) {
      setFormError('Return date cannot be earlier than departure date.');
      return;
    }
    setFormError(null);
    setPassengerOpen(false);
    navigate('/flights');
  };

  const handleHotelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hotelSearch.checkOut <= hotelSearch.checkIn) {
      setFormError('Check-out date must be at least one night after check-in.');
      return;
    }
    setFormError(null);
    setGuestOpen(false);
    navigate('/hotels');
  };

  const handleHolidaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    navigate('/holidays');
  };

  const totalPassengers = flightSearch.adults + flightSearch.children;

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-6">
      {/* Booking Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/60">
        <div
          role="tablist"
          aria-label="Booking service categories"
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 glass-track rounded-lg w-full sm:w-auto"
        >
          {(
            [
              { id: 'flights', label: 'Flights', mobileLabel: 'Flights', Icon: Plane },
              { id: 'hotels', label: 'Hotels', mobileLabel: 'Hotels', Icon: Building2 },
              { id: 'holidays', label: 'Holiday Packages', mobileLabel: 'Holidays', Icon: Compass },
            ] as const
          ).map(({ id, label, mobileLabel, Icon }) => {
            const isSelected = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveTab(id);
                  setFormError(null);
                  setPassengerOpen(false);
                  setGuestOpen(false);
                }}
                className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                  isSelected
                    ? 'bg-white/95 text-[#0B1F3A] shadow-[0_2px_8px_rgba(11,31,58,0.08)]'
                    : 'text-[#334155] hover:text-[#0B1F3A] hover:bg-white/35'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isSelected ? 'text-[#0D9488]' : 'text-[#64748B]'}`}
                  aria-hidden="true"
                />
                <span className="sm:hidden">{mobileLabel}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'flights' && (
          <div className="inline-flex items-center gap-1 p-1 glass-track rounded-lg">
            {(['round-trip', 'one-way'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() =>
                  setFlightSearch((prev) => ({ ...prev, tripType: type }))
                }
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                  flightSearch.tripType === type
                    ? 'bg-white/95 text-[#0B1F3A] shadow-[0_2px_8px_rgba(11,31,58,0.08)]'
                    : 'text-[#334155] hover:text-[#0B1F3A] hover:bg-white/35'
                }`}
              >
                {type === 'round-trip' ? 'Round Trip' : 'One Way'}
              </button>
            ))}
          </div>
        )}
      </div>

      {formError && (
        <p
          role="alert"
          className="mt-3 text-sm text-[#B91C1C] bg-[#FEF2F2]/90 border border-[#FECACA] rounded-lg px-3.5 py-2"
        >
          {formError}
        </p>
      )}

      {/* Flights Form */}
      {activeTab === 'flights' && (
        <form onSubmit={handleFlightSubmit} className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            {/* Origin + Swap + Destination */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-end">
              <div className="min-w-0">
                <label
                  htmlFor="hero-flight-origin"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  From
                </label>
                <select
                  id="hero-flight-origin"
                  value={flightSearch.originCode}
                  onChange={(e) =>
                    setFlightSearch((prev) => ({
                      ...prev,
                      originCode: e.target.value,
                    }))
                  }
                  className="w-full h-11 px-3 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
                >
                  {AIRPORTS.map((airport) => (
                    <option key={airport.code} value={airport.code}>
                      {airport.city} ({airport.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSwapLocations}
                aria-label="Swap origin and destination"
                className="h-11 w-11 mx-auto inline-flex items-center justify-center rounded-lg glass-chip text-[#0B1F3A] hover:bg-white hover:border-[#0D9488] transition-colors shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <label
                  htmlFor="hero-flight-dest"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  To
                </label>
                <select
                  id="hero-flight-dest"
                  value={flightSearch.destinationCode}
                  onChange={(e) =>
                    setFlightSearch((prev) => ({
                      ...prev,
                      destinationCode: e.target.value,
                    }))
                  }
                  className="w-full h-11 px-3 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
                >
                  {AIRPORTS.map((airport) => (
                    <option key={airport.code} value={airport.code}>
                      {airport.city} ({airport.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dates */}
            <div
              className={`lg:col-span-3 grid gap-2 ${
                flightSearch.tripType === 'round-trip'
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              <div className="min-w-0">
                <label
                  htmlFor="hero-flight-depart"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  Departure
                </label>
                <input
                  id="hero-flight-depart"
                  type="date"
                  value={flightSearch.departureDate}
                  onChange={(e) =>
                    setFlightSearch((prev) => ({
                      ...prev,
                      departureDate: e.target.value,
                    }))
                  }
                  className="w-full min-w-0 h-11 px-2.5 rounded-lg glass-input text-xs sm:text-sm text-[#0B1F3A] tabular-nums"
                />
              </div>

              {flightSearch.tripType === 'round-trip' && (
                <div className="min-w-0">
                  <label
                    htmlFor="hero-flight-return"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    Return
                  </label>
                  <input
                    id="hero-flight-return"
                    type="date"
                    value={flightSearch.returnDate}
                    min={flightSearch.departureDate}
                    onChange={(e) =>
                      setFlightSearch((prev) => ({
                        ...prev,
                        returnDate: e.target.value,
                      }))
                    }
                    className="w-full min-w-0 h-11 px-2.5 rounded-lg glass-input text-xs sm:text-sm text-[#0B1F3A] tabular-nums"
                  />
                </div>
              )}
            </div>

            {/* Passengers & Cabin */}
            <div className="lg:col-span-3 relative">
              <span className="block text-xs font-medium text-[#334155] mb-1.5">
                Travellers & Class
              </span>
              <button
                type="button"
                aria-expanded={passengerOpen}
                onClick={() => setPassengerOpen((prev) => !prev)}
                className="w-full h-11 px-3 rounded-lg glass-input text-left text-sm font-medium text-[#0B1F3A] flex items-center justify-between gap-2 hover:border-[#0D9488] transition-colors"
              >
                <span className="truncate tabular-nums">
                  {totalPassengers} {totalPassengers === 1 ? 'Traveller' : 'Travellers'} · {flightSearch.cabinClass}
                </span>
                <Users className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              </button>

              {passengerOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl glass-modal p-4 z-30 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#0B1F3A]">Adults</p>
                      <p className="text-xs text-[#64748B]">12+ years</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease adults"
                        onClick={() =>
                          setFlightSearch((prev) => ({
                            ...prev,
                            adults: Math.max(1, prev.adults - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center text-[#0B1F3A] hover:bg-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-semibold tabular-nums">
                        {flightSearch.adults}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase adults"
                        onClick={() =>
                          setFlightSearch((prev) => ({
                            ...prev,
                            adults: Math.min(8, prev.adults + 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center text-[#0B1F3A] hover:bg-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#0B1F3A]">Children</p>
                      <p className="text-xs text-[#64748B]">2–11 years</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease children"
                        onClick={() =>
                          setFlightSearch((prev) => ({
                            ...prev,
                            children: Math.max(0, prev.children - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center text-[#0B1F3A] hover:bg-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-semibold tabular-nums">
                        {flightSearch.children}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase children"
                        onClick={() =>
                          setFlightSearch((prev) => ({
                            ...prev,
                            children: Math.min(6, prev.children + 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center text-[#0B1F3A] hover:bg-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/60">
                    <p className="text-xs font-medium text-[#475569] mb-2">
                      Cabin Class
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['Economy', 'Business', 'First'] as CabinClass[]).map(
                        (cabin) => (
                          <button
                            key={cabin}
                            type="button"
                            onClick={() =>
                              setFlightSearch((prev) => ({
                                ...prev,
                                cabinClass: cabin,
                              }))
                            }
                            className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors ${
                              flightSearch.cabinClass === cabin
                                ? 'bg-[#0D9488] text-white'
                                : 'glass-subtle text-[#475569] hover:text-[#0B1F3A]'
                            }`}
                          >
                            {cabin}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPassengerOpen(false)}
                    className="w-full py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-medium"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>

            {/* Search CTA */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(13,148,136,0.28)] transition-all whitespace-nowrap"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Search Flights</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Hotels Form */}
      {activeTab === 'hotels' && (
        <form onSubmit={handleHotelSubmit} className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <label
                htmlFor="hero-hotel-city"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Destination
              </label>
              <select
                id="hero-hotel-city"
                value={hotelSearch.city}
                onChange={(e) =>
                  setHotelSearch((prev) => ({ ...prev, city: e.target.value }))
                }
                className="w-full h-11 px-3 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
              >
                {HOTEL_CITIES.map((c) => (
                  <option key={c.label} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="hero-hotel-checkin"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Check-in
              </label>
              <input
                id="hero-hotel-checkin"
                type="date"
                value={hotelSearch.checkIn}
                onChange={(e) =>
                  setHotelSearch((prev) => ({ ...prev, checkIn: e.target.value }))
                }
                className="w-full h-11 px-2.5 rounded-lg glass-input text-sm text-[#0B1F3A] tabular-nums"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="hero-hotel-checkout"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Check-out
              </label>
              <input
                id="hero-hotel-checkout"
                type="date"
                value={hotelSearch.checkOut}
                min={hotelSearch.checkIn}
                onChange={(e) =>
                  setHotelSearch((prev) => ({ ...prev, checkOut: e.target.value }))
                }
                className="w-full h-11 px-2.5 rounded-lg glass-input text-sm text-[#0B1F3A] tabular-nums"
              />
            </div>

            <div className="md:col-span-2 relative">
              <span className="block text-xs font-medium text-[#334155] mb-1.5">
                Guests & Rooms
              </span>
              <button
                type="button"
                aria-expanded={guestOpen}
                onClick={() => setGuestOpen((prev) => !prev)}
                className="w-full h-11 px-3 rounded-lg glass-input text-left text-sm font-medium text-[#0B1F3A] flex items-center justify-between gap-2 hover:border-[#0D9488] transition-colors"
              >
                <span className="truncate tabular-nums">
                  {hotelSearch.guests} Guests · {hotelSearch.rooms}{' '}
                  {hotelSearch.rooms === 1 ? 'Room' : 'Rooms'}
                </span>
                <Users className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              </button>

              {guestOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl glass-modal p-4 z-30 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#0B1F3A]">Guests</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease guests"
                        onClick={() =>
                          setHotelSearch((prev) => ({
                            ...prev,
                            guests: Math.max(1, prev.guests - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center hover:bg-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-semibold tabular-nums">
                        {hotelSearch.guests}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase guests"
                        onClick={() =>
                          setHotelSearch((prev) => ({
                            ...prev,
                            guests: Math.min(10, prev.guests + 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center hover:bg-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[#0B1F3A]">Rooms</span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Decrease rooms"
                        onClick={() =>
                          setHotelSearch((prev) => ({
                            ...prev,
                            rooms: Math.max(1, prev.rooms - 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center hover:bg-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-semibold tabular-nums">
                        {hotelSearch.rooms}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase rooms"
                        onClick={() =>
                          setHotelSearch((prev) => ({
                            ...prev,
                            rooms: Math.min(5, prev.rooms + 1),
                          }))
                        }
                        className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center hover:bg-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGuestOpen(false)}
                    className="w-full py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-medium"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(13,148,136,0.28)] transition-all whitespace-nowrap"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Search Hotels</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Holiday Packages Form */}
      {activeTab === 'holidays' && (
        <form onSubmit={handleHolidaySubmit} className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-3">
              <label
                htmlFor="hero-pkg-region"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Region
              </label>
              <select
                id="hero-pkg-region"
                value={holidaySearch.region}
                onChange={(e) =>
                  setHolidaySearch((prev) => ({
                    ...prev,
                    region: e.target.value as 'all' | 'domestic' | 'international',
                  }))
                }
                className="w-full h-11 px-3 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
              >
                <option value="all">India & International</option>
                <option value="domestic">Domestic India</option>
                <option value="international">International</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="hero-pkg-query"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Where would you like to go?
              </label>
              <input
                id="hero-pkg-query"
                type="text"
                placeholder="Kerala, Rajasthan, Ladakh, Santorini..."
                value={holidaySearch.destinationQuery}
                onChange={(e) =>
                  setHolidaySearch((prev) => ({
                    ...prev,
                    destinationQuery: e.target.value,
                  }))
                }
                className="w-full h-11 px-3 rounded-lg glass-input text-sm text-[#0B1F3A] placeholder:text-[#64748B]"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="hero-pkg-month"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Preferred Month
              </label>
              <div className="relative">
                <select
                  id="hero-pkg-month"
                  value={holidaySearch.month}
                  onChange={(e) =>
                    setHolidaySearch((prev) => ({
                      ...prev,
                      month: e.target.value,
                    }))
                  }
                  className="w-full h-11 px-3 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
                >
                  <option>January 2027</option>
                  <option>February 2027</option>
                  <option>March 2027</option>
                  <option>April 2027</option>
                  <option>May 2027</option>
                </select>
                <Calendar
                  className="w-4 h-4 text-[#64748B] pointer-events-none hidden"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(13,148,136,0.28)] transition-all whitespace-nowrap"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Explore</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
