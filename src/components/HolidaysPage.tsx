import { useMemo, useState } from 'react';
import { Check, Compass, Info, Minus, Plus, Star, X } from 'lucide-react';
import { HOLIDAY_PACKAGES } from '../data/travelData';
import { useApp } from '../context/AppContext';
import { formatInr } from '../utils/formatters';
import { filterHolidayPackages } from '../utils/searchFilters';
import { ImageWithFallback } from './ImageWithFallback';
import type { HolidayPackage } from '../types/travel';

export function HolidaysPage() {
  const { holidaySearch, setHolidaySearch, openCheckout } = useApp();
  const [maxBudget, setMaxBudget] = useState(120000);
  const [maxNights, setMaxNights] = useState(10);
  const [selectedPkg, setSelectedPkg] = useState<HolidayPackage | null>(null);
  const [travelersForBooking, setTravelersForBooking] = useState(holidaySearch.travelers);

  const filteredPackages = useMemo(
    () =>
      filterHolidayPackages(HOLIDAY_PACKAGES, {
        region: holidaySearch.region,
        query: holidaySearch.destinationQuery,
        maxPriceInr: maxBudget,
        maxNights,
      }),
    [holidaySearch.region, holidaySearch.destinationQuery, maxBudget, maxNights]
  );

  const resetFilters = () => {
    setHolidaySearch((p) => ({ ...p, region: 'all', destinationQuery: '' }));
    setMaxBudget(120000);
    setMaxNights(10);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header & Controls */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0F766E] mb-1">
              Curated Holiday Discovery
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
              Domestic & international holiday packages
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Holiday package region"
            className="inline-flex items-center gap-1 p-1 glass-track rounded-lg self-start"
          >
            {(
              [
                { id: 'all', label: 'All Packages' },
                { id: 'domestic', label: 'India' },
                { id: 'international', label: 'International' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={holidaySearch.region === tab.id}
                onClick={() =>
                  setHolidaySearch((p) => ({ ...p, region: tab.id }))
                }
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                  holidaySearch.region === tab.id
                    ? 'bg-white/95 text-[#0B1F3A] shadow-[0_2px_8px_rgba(11,31,58,0.08)]'
                    : 'text-[#334155] hover:text-[#0B1F3A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/60">
          <div>
            <label htmlFor="pkg-search-input" className="block text-xs text-[#334155] mb-1">
              Search destination
            </label>
            <input
              id="pkg-search-input"
              type="text"
              placeholder="Kerala, Rajasthan, Ladakh, Greece..."
              value={holidaySearch.destinationQuery}
              onChange={(e) =>
                setHolidaySearch((p) => ({ ...p, destinationQuery: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="pkg-budget" className="text-[#334155]">
                Max per-person budget
              </label>
              <span className="font-semibold text-[#0F766E] tabular-nums">
                {formatInr(maxBudget)}
              </span>
            </div>
            <input
              id="pkg-budget"
              type="range"
              min={20000}
              max={120000}
              step={5000}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full accent-[#0D9488] mt-2"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="pkg-nights" className="text-[#334155]">
                Max duration
              </label>
              <span className="font-semibold text-[#0F766E] tabular-nums">
                Up to {maxNights} nights
              </span>
            </div>
            <input
              id="pkg-nights"
              type="range"
              min={4}
              max={10}
              step={1}
              value={maxNights}
              onChange={(e) => setMaxNights(Number(e.target.value))}
              className="w-full accent-[#0D9488] mt-2"
            />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-subtle text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
        <span>
          Sample curated holiday itineraries with indicative per-person INR rates for
          demonstration.
        </span>
      </div>

      {filteredPackages.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center space-y-3">
          <Compass className="w-8 h-8 text-[#0D9488] mx-auto" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
            No packages match those criteria
          </h2>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            Try increasing your budget ceiling or clearing the destination search.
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="glass-card glass-card-hover rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-white/40 overflow-hidden">
                <ImageWithFallback
                  src={pkg.image}
                  alt={pkg.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span className="tabular-nums">
                      {pkg.nights} Nights · {pkg.days} Days
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] tabular-nums">
                      <Star
                        className="w-3.5 h-3.5 fill-[#0D9488] text-[#0D9488]"
                        aria-hidden="true"
                      />
                      {pkg.rating.toFixed(1)}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
                    {pkg.title}
                  </h2>
                  <p className="text-sm text-[#475569]">
                    {pkg.destination} · {pkg.country}
                  </p>

                  <ul className="space-y-1.5 pt-1">
                    {pkg.highlights.slice(0, 2).map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2 text-xs text-[#475569]"
                      >
                        <Check
                          className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/60 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs text-[#64748B]">Per person</span>
                    <span className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                      {formatInr(pkg.pricePerPersonInr)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTravelersForBooking(holidaySearch.travelers);
                        setSelectedPkg(pkg);
                      }}
                      className="px-3.5 py-2 rounded-lg glass-subtle text-xs font-semibold text-[#0B1F3A] hover:bg-white/80 transition-colors"
                    >
                      Itinerary
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openCheckout({
                          category: 'holiday',
                          title: pkg.title,
                          subtitle: `${pkg.destination} · ${pkg.nights} Nights / ${pkg.days} Days`,
                          travelDate: '2027-01-20',
                          guestsSummary: `${holidaySearch.travelers} Travellers`,
                          baseAmountInr: pkg.pricePerPersonInr * holidaySearch.travelers,
                        })
                      }
                      className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Package Itinerary Detail Modal */}
      {selectedPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/40 backdrop-blur-md p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pkg-detail-title"
        >
          <div className="w-full max-w-3xl glass-modal rounded-2xl my-8 overflow-hidden animate-quiet-enter">
            <div className="relative h-56 bg-[#0B1F3A]">
              <ImageWithFallback
                src={selectedPkg.image}
                alt={selectedPkg.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/30 to-transparent"
              />
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                aria-label="Close package itinerary"
                className="absolute top-4 right-4 w-9 h-9 rounded-lg glass-chip flex items-center justify-center text-[#0B1F3A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs text-[#E2E8F0] tabular-nums">
                  {selectedPkg.nights} Nights · {selectedPkg.days} Days · Best{' '}
                  {selectedPkg.bestSeason}
                </p>
                <h2
                  id="pkg-detail-title"
                  className="font-display text-2xl sm:text-3xl font-semibold mt-1"
                >
                  {selectedPkg.title}
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto">
              {/* Included vs Excluded */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1F3A]">
                    What is included
                  </h3>
                  <ul className="space-y-1.5">
                    {selectedPkg.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-[#475569]"
                      >
                        <Check
                          className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1F3A]">
                    Not included
                  </h3>
                  <ul className="space-y-1.5">
                    {selectedPkg.excluded.map((item) => (
                      <li key={item} className="text-sm text-[#64748B]">
                        · {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Day-by-Day Itinerary */}
              <div className="space-y-3 pt-4 border-t border-white/60">
                <h3 className="text-sm font-semibold text-[#0B1F3A]">
                  Day-by-Day Itinerary
                </h3>
                <div className="space-y-3">
                  {selectedPkg.itinerary.map((step) => (
                    <div
                      key={step.day}
                      className="flex gap-4 p-3.5 rounded-xl glass-subtle"
                    >
                      <span className="text-xs font-semibold text-[#0F766E] whitespace-nowrap pt-0.5 tabular-nums">
                        Day {step.day}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#0B1F3A]">
                          {step.title}
                        </p>
                        <p className="text-sm text-[#475569] mt-0.5">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/60 bg-white/55 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#475569]">Travellers:</span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease travellers"
                    onClick={() =>
                      setTravelersForBooking((t) => Math.max(1, t - 1))
                    }
                    className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-semibold tabular-nums">
                    {travelersForBooking}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travellers"
                    onClick={() =>
                      setTravelersForBooking((t) => Math.min(10, t + 1))
                    }
                    className="w-8 h-8 rounded-lg glass-chip flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="block text-xs text-[#64748B]">
                    Total for {travelersForBooking}{' '}
                    {travelersForBooking === 1 ? 'traveller' : 'travellers'}
                  </span>
                  <span className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                    {formatInr(selectedPkg.pricePerPersonInr * travelersForBooking)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const pkgToBook = selectedPkg;
                    setSelectedPkg(null);
                    openCheckout({
                      category: 'holiday',
                      title: pkgToBook.title,
                      subtitle: `${pkgToBook.destination} · ${pkgToBook.nights} Nights / ${pkgToBook.days} Days`,
                      travelDate: '2027-01-20',
                      guestsSummary: `${travelersForBooking} ${
                        travelersForBooking === 1 ? 'Traveller' : 'Travellers'
                      }`,
                      baseAmountInr: pkgToBook.pricePerPersonInr * travelersForBooking,
                    });
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Book Package
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
