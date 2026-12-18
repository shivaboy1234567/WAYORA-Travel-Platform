import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Info,
  Plane,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AIRPORTS, getFlightsForRoute } from '../data/travelData';
import { useApp } from '../context/AppContext';
import {
  calculateFlightTotalInr,
  formatDuration,
  formatInr,
  formatShortDate,
  getCabinMultiplier,
} from '../utils/formatters';
import { filterAndSortFlights } from '../utils/searchFilters';
import { AirlineEmblem } from './AirlineEmblem';
import type { CabinClass, DepartureWindow } from '../types/travel';

export function FlightsPage() {
  const { flightSearch, setFlightSearch, openCheckout } = useApp();

  const [stopsFilter, setStopsFilter] = useState<'all' | 'nonstop' | '1-stop'>('all');
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [selectedWindows, setSelectedWindows] = useState<DepartureWindow[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(120000);
  const [sortBy, setSortBy] = useState<'cheapest' | 'fastest' | 'earliest'>('cheapest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => setIsLoading(false), 260);
    return () => window.clearTimeout(timer);
  }, [flightSearch.originCode, flightSearch.destinationCode, flightSearch.departureDate]);

  const rawFlights = useMemo(
    () => getFlightsForRoute(flightSearch.originCode, flightSearch.destinationCode),
    [flightSearch.originCode, flightSearch.destinationCode]
  );

  const availableAirlines = useMemo(
    () => Array.from(new Set(rawFlights.map((f) => f.airlineName))),
    [rawFlights]
  );

  const multiplier = getCabinMultiplier(flightSearch.cabinClass);
  const highestPossiblePrice = useMemo(() => {
    if (rawFlights.length === 0) return 50000;
    const maxRaw = Math.max(...rawFlights.map((f) => Math.round(f.priceInr * multiplier)));
    return Math.ceil(maxRaw / 1000) * 1000 + 2000;
  }, [rawFlights, multiplier]);

  useEffect(() => {
    setMaxPrice(highestPossiblePrice);
    setSelectedAirlines([]);
  }, [highestPossiblePrice, flightSearch.originCode, flightSearch.destinationCode]);

  const filteredFlights = useMemo(
    () =>
      filterAndSortFlights(rawFlights, {
        stops: stopsFilter,
        airlines: selectedAirlines,
        maxPriceInr: maxPrice,
        departureWindows: selectedWindows,
        sortBy,
        cabinClass: flightSearch.cabinClass,
      }),
    [
      rawFlights,
      stopsFilter,
      selectedAirlines,
      maxPrice,
      selectedWindows,
      sortBy,
      flightSearch.cabinClass,
    ]
  );

  const handleSwap = () => {
    setFlightSearch((prev) => ({
      ...prev,
      originCode: prev.destinationCode,
      destinationCode: prev.originCode,
    }));
  };

  const handleInlineSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (flightSearch.originCode === flightSearch.destinationCode) {
      setSearchError('Origin and destination airports cannot be the same.');
      return;
    }
    setSearchError(null);
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 240);
  };

  const resetFilters = () => {
    setStopsFilter('all');
    setSelectedAirlines([]);
    setSelectedWindows([]);
    setMaxPrice(highestPossiblePrice);
    setSortBy('cheapest');
  };

  const toggleAirline = (name: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const toggleWindow = (win: DepartureWindow) => {
    setSelectedWindows((prev) =>
      prev.includes(win) ? prev.filter((w) => w !== win) : [...prev, win]
    );
  };

  const totalTravellers = flightSearch.adults + flightSearch.children;

  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#0B1F3A]">Refine Results</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-[#0F766E] hover:text-[#0B1F3A]"
        >
          Reset all
        </button>
      </div>

      {/* Stops */}
      <div className="space-y-2.5 pt-4 border-t border-white/60">
        <p className="text-xs font-semibold text-[#0B1F3A]">Stops</p>
        <div className="space-y-2">
          {(
            [
              { id: 'all', label: 'Any stops' },
              { id: 'nonstop', label: 'Non-stop only' },
              { id: '1-stop', label: 'Up to 1 stop' },
            ] as const
          ).map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 text-sm text-[#475569] cursor-pointer"
            >
              <input
                type="radio"
                name="flight-stops"
                checked={stopsFilter === opt.id}
                onChange={() => setStopsFilter(opt.id)}
                className="accent-[#0D9488]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div className="space-y-2.5 pt-4 border-t border-white/60">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="flight-max-price" className="font-semibold text-[#0B1F3A]">
            Max fare per adult
          </label>
          <span className="font-semibold text-[#0F766E] tabular-nums">
            {formatInr(maxPrice)}
          </span>
        </div>
        <input
          id="flight-max-price"
          type="range"
          min={3000}
          max={highestPossiblePrice}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#0D9488]"
        />
      </div>

      {/* Departure Time */}
      <div className="space-y-2.5 pt-4 border-t border-white/60">
        <p className="text-xs font-semibold text-[#0B1F3A]">Departure Time</p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'morning', label: 'Morning', range: '05–12' },
              { id: 'afternoon', label: 'Afternoon', range: '12–17' },
              { id: 'evening', label: 'Evening', range: '17–21' },
              { id: 'night', label: 'Night', range: '21–05' },
            ] as const
          ).map((slot) => {
            const active = selectedWindows.includes(slot.id);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => toggleWindow(slot.id)}
                className={`p-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-[#0D9488] bg-[#F0FDFA]/90 text-[#0B1F3A]'
                    : 'glass-subtle text-[#475569] hover:bg-white/75'
                }`}
              >
                <span className="block text-xs font-medium">{slot.label}</span>
                <span className="block text-[11px] text-[#64748B] tabular-nums">
                  {slot.range}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Airlines */}
      {availableAirlines.length > 0 && (
        <div className="space-y-2.5 pt-4 border-t border-white/60">
          <p className="text-xs font-semibold text-[#0B1F3A]">Airlines</p>
          <div className="space-y-2">
            {availableAirlines.map((airline) => (
              <label
                key={airline}
                className="flex items-center gap-2.5 text-sm text-[#475569] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes(airline)}
                  onChange={() => toggleAirline(airline)}
                  className="accent-[#0D9488] rounded"
                />
                <span>{airline}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Editable Search Strip */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <form onSubmit={handleInlineSearch} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
              Flight Search
            </h1>
            <div className="inline-flex items-center gap-1 p-1 glass-track rounded-lg">
              {(['round-trip', 'one-way'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    setFlightSearch((prev) => ({ ...prev, tripType: t }))
                  }
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    flightSearch.tripType === t
                      ? 'bg-white/95 text-[#0B1F3A] shadow-[0_2px_8px_rgba(11,31,58,0.08)]'
                      : 'text-[#334155]'
                  }`}
                >
                  {t === 'round-trip' ? 'Round Trip' : 'One Way'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-4 grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
              <div className="min-w-0">
                <label htmlFor="fl-origin" className="block text-xs text-[#334155] mb-1">
                  From
                </label>
                <select
                  id="fl-origin"
                  value={flightSearch.originCode}
                  onChange={(e) =>
                    setFlightSearch((p) => ({ ...p, originCode: e.target.value }))
                  }
                  className="w-full h-10 px-2.5 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
                >
                  {AIRPORTS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.city} ({a.code})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap origin and destination"
                className="h-10 w-10 rounded-lg glass-chip flex items-center justify-center hover:bg-white transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4 text-[#0D9488]" />
              </button>
              <div className="min-w-0">
                <label htmlFor="fl-dest" className="block text-xs text-[#334155] mb-1">
                  To
                </label>
                <select
                  id="fl-dest"
                  value={flightSearch.destinationCode}
                  onChange={(e) =>
                    setFlightSearch((p) => ({ ...p, destinationCode: e.target.value }))
                  }
                  className="w-full h-10 px-2.5 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
                >
                  {AIRPORTS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.city} ({a.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <label htmlFor="fl-depart" className="block text-xs text-[#334155] mb-1">
                  Depart
                </label>
                <input
                  id="fl-depart"
                  type="date"
                  value={flightSearch.departureDate}
                  onChange={(e) =>
                    setFlightSearch((p) => ({ ...p, departureDate: e.target.value }))
                  }
                  className="w-full min-w-0 h-10 px-2 rounded-lg glass-input text-xs sm:text-sm tabular-nums"
                />
              </div>
              {flightSearch.tripType === 'round-trip' && (
                <div className="min-w-0">
                  <label htmlFor="fl-return" className="block text-xs text-[#334155] mb-1">
                    Return
                  </label>
                  <input
                    id="fl-return"
                    type="date"
                    min={flightSearch.departureDate}
                    value={flightSearch.returnDate}
                    onChange={(e) =>
                      setFlightSearch((p) => ({ ...p, returnDate: e.target.value }))
                    }
                    className="w-full min-w-0 h-10 px-2 rounded-lg glass-input text-xs sm:text-sm tabular-nums"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-3 grid grid-cols-[0.7fr_1.3fr] gap-2">
              <div>
                <label htmlFor="fl-adults" className="block text-xs text-[#334155] mb-1">
                  Adults
                </label>
                <select
                  id="fl-adults"
                  value={flightSearch.adults}
                  onChange={(e) =>
                    setFlightSearch((p) => ({ ...p, adults: Number(e.target.value) }))
                  }
                  className="w-full h-10 px-2 rounded-lg glass-input text-sm tabular-nums"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fl-cabin" className="block text-xs text-[#334155] mb-1">
                  Class
                </label>
                <select
                  id="fl-cabin"
                  value={flightSearch.cabinClass}
                  onChange={(e) =>
                    setFlightSearch((p) => ({
                      ...p,
                      cabinClass: e.target.value as CabinClass,
                    }))
                  }
                  className="w-full h-10 px-2 rounded-lg glass-input text-sm"
                >
                  <option value="Economy">Economy</option>
                  <option value="Business">Business</option>
                  <option value="First">First</option>
                </select>
              </div>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full h-10 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(13,148,136,0.25)] transition-all"
              >
                Update Search
              </button>
            </div>
          </div>

          {searchError && (
            <p role="alert" className="text-sm text-[#B91C1C]">
              {searchError}
            </p>
          )}
        </form>
      </section>

      {/* Transparency Notice */}
      <div className="mt-4 flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-subtle text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
        <span>
          Sample flight schedules and indicative INR fares for demonstration — not live
          airline availability.
        </span>
      </div>

      {/* Main Results Grid */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 glass-card rounded-xl p-5 sticky top-24">
          {filterPanelContent}
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sort & Mobile Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 glass-card rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-chip text-xs font-medium text-[#0B1F3A]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Filters</span>
              </button>
              <p className="text-sm text-[#475569] tabular-nums">
                <strong className="text-[#0B1F3A]">{filteredFlights.length}</strong>{' '}
                {filteredFlights.length === 1 ? 'flight' : 'flights'} · {flightSearch.originCode} →{' '}
                {flightSearch.destinationCode}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 glass-track rounded-lg">
              {(
                [
                  { id: 'cheapest', label: 'Cheapest' },
                  { id: 'fastest', label: 'Fastest' },
                  { id: 'earliest', label: 'Earliest' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortBy(s.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    sortBy === s.id
                      ? 'bg-white/95 text-[#0B1F3A] shadow-[0_2px_8px_rgba(11,31,58,0.08)]'
                      : 'text-[#334155] hover:text-[#0B1F3A]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading flights">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="glass-card rounded-xl p-5 animate-pulse flex items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white/60" />
                    <div className="space-y-2">
                      <div className="w-32 h-4 rounded bg-white/60" />
                      <div className="w-24 h-3 rounded bg-white/60" />
                    </div>
                  </div>
                  <div className="w-36 h-8 rounded bg-white/60" />
                  <div className="w-28 h-10 rounded-lg bg-white/60" />
                </div>
              ))}
            </div>
          ) : filteredFlights.length === 0 ? (
            <div className="glass-card rounded-xl p-10 text-center space-y-3">
              <Plane className="w-8 h-8 text-[#0D9488] mx-auto" strokeWidth={1.5} />
              <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
                No matching flights found
              </h2>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                {flightSearch.originCode === flightSearch.destinationCode
                  ? 'Select different origin and destination airports to view schedules.'
                  : 'Try widening your fare budget, stops, or airline filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-semibold hover:bg-[#0F766E]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFlights.map((flight) => {
                const perAdultInr = Math.round(flight.priceInr * multiplier);
                const totalFareInr = calculateFlightTotalInr(
                  flight.priceInr,
                  flightSearch.adults,
                  flightSearch.children,
                  flightSearch.cabinClass,
                  flightSearch.tripType === 'round-trip'
                );

                return (
                  <article
                    key={flight.id}
                    className="glass-card glass-card-hover rounded-xl p-5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      {/* Airline */}
                      <div className="flex items-center gap-3.5 min-w-[170px]">
                        <AirlineEmblem
                          code={flight.airlineCode}
                          name={flight.airlineName}
                        />
                        <div>
                          <h2 className="text-sm font-semibold text-[#0B1F3A]">
                            {flight.airlineName}
                          </h2>
                          <p className="text-xs text-[#64748B]">
                            {flight.flightNumber} · {flight.aircraft}
                          </p>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="flex items-center gap-4 sm:gap-7 flex-1 justify-between sm:justify-center">
                        <div>
                          <p className="text-xl font-semibold text-[#0B1F3A] tabular-nums">
                            {flight.departureTime}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {flight.originCode} · {flight.originCity}
                          </p>
                        </div>

                        <div className="text-center px-2">
                          <p className="text-xs font-medium text-[#475569] tabular-nums">
                            {formatDuration(flight.durationMinutes)}
                          </p>
                          <div className="w-20 sm:w-28 h-px bg-[#94A3B8]/60 my-1.5 relative mx-auto">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] absolute right-0 -top-[2.5px]" />
                          </div>
                          <p className="text-xs text-[#64748B]">
                            {flight.stops === 0
                              ? 'Non-stop'
                              : `1 stop · ${flight.stopCity}`}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xl font-semibold text-[#0B1F3A] tabular-nums">
                            {flight.arrivalTime}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {flight.destinationCode} · {flight.destinationCity}
                          </p>
                        </div>
                      </div>

                      {/* Price & Book CTA */}
                      <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-white/60 min-w-[165px]">
                        <div className="md:text-right">
                          <p className="text-xl font-semibold text-[#0B1F3A] tabular-nums">
                            {formatInr(totalFareInr)}
                          </p>
                          <p className="text-xs text-[#64748B] tabular-nums">
                            {formatInr(perAdultInr)} / adult ·{' '}
                            {flightSearch.tripType === 'round-trip'
                              ? 'Round trip'
                              : 'One way'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            openCheckout({
                              category: 'flight',
                              title: `${flight.originCity} (${flight.originCode}) → ${flight.destinationCity} (${flight.destinationCode})`,
                              subtitle: `${flight.airlineName} ${flight.flightNumber} · ${flightSearch.cabinClass} · ${
                                flight.stops === 0 ? 'Non-stop' : `1 stop (${flight.stopCity})`
                              }`,
                              travelDate: flightSearch.departureDate,
                              guestsSummary: `${totalTravellers} ${
                                totalTravellers === 1 ? 'Traveller' : 'Travellers'
                              } (${flightSearch.cabinClass})${
                                flightSearch.tripType === 'round-trip'
                                  ? ` · Return ${formatShortDate(flightSearch.returnDate)}`
                                  : ''
                              }`,
                              baseAmountInr: totalFareInr,
                            })
                          }
                          className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(13,148,136,0.22)] transition-all whitespace-nowrap"
                        >
                          Book Flight
                        </button>
                      </div>
                    </div>

                    {/* Quiet Metadata Footer */}
                    <div className="mt-4 pt-3 border-t border-white/60 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span>{flight.baggage}</span>
                      <span>
                        {flight.refundable ? 'Flexible cancellation available' : 'Standard fare rules'} ·{' '}
                        {flightSearch.cabinClass}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1F3A]/40 backdrop-blur-sm flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Flight filters"
        >
          <div className="w-80 max-w-full glass-modal h-full p-5 overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 rounded-lg glass-chip flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterPanelContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold"
            >
              Show {filteredFlights.length} flights
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
