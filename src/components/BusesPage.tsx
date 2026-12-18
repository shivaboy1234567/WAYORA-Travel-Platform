import { useMemo, useState } from 'react';
import { ArrowLeftRight, Bus, Info, Star } from 'lucide-react';
import { BUS_SERVICES } from '../data/travelData';
import { useApp } from '../context/AppContext';
import { formatDuration, formatInr } from '../utils/formatters';
import { filterBuses } from '../utils/searchFilters';

const BUS_CITIES = ['', 'New Delhi', 'Jaipur', 'Mumbai', 'Goa', 'Bengaluru', 'Coorg', 'Pune'];

export function BusesPage() {
  const { busSearch, setBusSearch, openCheckout } = useApp();
  const [sortBy, setSortBy] = useState<'cheapest' | 'rating'>('cheapest');

  const results = useMemo(() => {
    const filtered = filterBuses(
      BUS_SERVICES,
      busSearch.originCity,
      busSearch.destinationCity
    );
    return [...filtered].sort((a, b) =>
      sortBy === 'rating' ? b.rating - a.rating : a.priceInr - b.priceInr
    );
  }, [busSearch.originCity, busSearch.destinationCity, sortBy]);

  const handleSwap = () => {
    setBusSearch((prev) => ({
      ...prev,
      originCity: prev.destinationCity,
      destinationCity: prev.originCity,
    }));
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-xs font-medium text-[#0F766E] mb-1">
            Intercity Coaches
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
            Volvo & electric intercity buses
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5 grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
            <div>
              <label htmlFor="bus-origin" className="block text-xs text-[#334155] mb-1">
                From city
              </label>
              <select
                id="bus-origin"
                value={busSearch.originCity}
                onChange={(e) =>
                  setBusSearch((p) => ({ ...p, originCity: e.target.value }))
                }
                className="w-full h-10 px-2.5 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
              >
                {BUS_CITIES.map((c) => (
                  <option key={`bo-${c}`} value={c}>
                    {c || 'All departure cities'}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap bus origin and destination"
              className="h-10 w-10 rounded-lg glass-chip flex items-center justify-center hover:bg-white transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4 text-[#0D9488]" />
            </button>
            <div>
              <label htmlFor="bus-dest" className="block text-xs text-[#334155] mb-1">
                To city
              </label>
              <select
                id="bus-dest"
                value={busSearch.destinationCity}
                onChange={(e) =>
                  setBusSearch((p) => ({ ...p, destinationCity: e.target.value }))
                }
                className="w-full h-10 px-2.5 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
              >
                {BUS_CITIES.map((c) => (
                  <option key={`bd-${c}`} value={c}>
                    {c || 'All arrival cities'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="bus-date" className="block text-xs text-[#334155] mb-1">
              Travel Date
            </label>
            <input
              id="bus-date"
              type="date"
              value={busSearch.travelDate}
              onChange={(e) =>
                setBusSearch((p) => ({ ...p, travelDate: e.target.value }))
              }
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm tabular-nums"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="bus-sort" className="block text-xs text-[#334155] mb-1">
              Sort by
            </label>
            <select
              id="bus-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm"
            >
              <option value="cheapest">Lowest Fare</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() =>
                setBusSearch((p) => ({
                  ...p,
                  originCity: '',
                  destinationCity: '',
                }))
              }
              className="w-full h-10 px-3 rounded-lg glass-chip hover:bg-white text-xs font-semibold text-[#0B1F3A]"
            >
              Show All Coaches
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-subtle text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
        <span>
          Sample coach schedules and indicative INR seat fares for planning demonstration.
        </span>
      </div>

      {results.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center space-y-3">
          <Bus className="w-8 h-8 text-[#0D9488] mx-auto" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
            No coaches found for that corridor
          </h2>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            Clear the city selectors to browse all sample intercity bus departures.
          </p>
          <button
            type="button"
            onClick={() =>
              setBusSearch((p) => ({
                ...p,
                originCity: '',
                destinationCity: '',
              }))
            }
            className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-semibold hover:bg-[#0F766E]"
          >
            View All Coaches
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((bus) => (
            <article
              key={bus.id}
              className="glass-card glass-card-hover rounded-xl p-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1 min-w-[210px]">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-[#0B1F3A]">
                      {bus.operator}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] tabular-nums">
                      <Star
                        className="w-3.5 h-3.5 fill-[#0D9488] text-[#0D9488]"
                        aria-hidden="true"
                      />
                      {bus.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">{bus.busType}</p>
                  <p className="text-xs text-[#64748B]">
                    {bus.amenities.join(' · ')}
                  </p>
                </div>

                <div className="flex items-center gap-5 flex-1 justify-between sm:justify-center">
                  <div>
                    <p className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                      {bus.departureTime}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {bus.originCity} · {bus.boardingPoint}
                    </p>
                  </div>

                  <div className="text-center px-2">
                    <p className="text-xs text-[#475569] tabular-nums">
                      {formatDuration(bus.durationMinutes)}
                    </p>
                    <div className="w-16 sm:w-24 h-px bg-[#94A3B8]/60 my-1.5 mx-auto" />
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                      {bus.arrivalTime}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {bus.destinationCity} · {bus.droppingPoint}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-white/60 min-w-[150px]">
                  <div className="md:text-right">
                    <p className="text-xl font-semibold text-[#0B1F3A] tabular-nums">
                      {formatInr(bus.priceInr)}
                    </p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      {bus.seatsRemaining} sample seats left
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openCheckout({
                        category: 'bus',
                        title: `${bus.operator} — ${bus.originCity} to ${bus.destinationCity}`,
                        subtitle: `${bus.busType} · Boarding: ${bus.boardingPoint}`,
                        travelDate: busSearch.travelDate,
                        guestsSummary: '1 Seat',
                        baseAmountInr: bus.priceInr,
                      })
                    }
                    className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(13,148,136,0.22)] transition-all whitespace-nowrap"
                  >
                    Book Seat
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
