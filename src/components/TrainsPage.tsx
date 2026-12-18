import { useMemo, useState } from 'react';
import { ArrowLeftRight, Info, TrainFront } from 'lucide-react';
import { TRAIN_SERVICES } from '../data/travelData';
import { useApp } from '../context/AppContext';
import { formatDuration, formatInr } from '../utils/formatters';
import { filterTrains } from '../utils/searchFilters';

const TRAIN_CITIES = ['', 'New Delhi', 'Mumbai', 'Jaipur', 'Varanasi', 'Chennai', 'Bengaluru', 'Goa'];

export function TrainsPage() {
  const { trainSearch, setTrainSearch, openCheckout } = useApp();
  const [classFilter, setClassFilter] = useState('ALL');

  const results = useMemo(() => {
    const corridorMatches = filterTrains(
      TRAIN_SERVICES,
      trainSearch.originCity,
      trainSearch.destinationCity
    );
    if (classFilter === 'ALL') return corridorMatches;
    return corridorMatches.filter((t) =>
      t.classes.some((c) => c.code === classFilter)
    );
  }, [trainSearch.originCity, trainSearch.destinationCity, classFilter]);

  const handleSwap = () => {
    setTrainSearch((prev) => ({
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
            Indian Rail Journeys
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
            Vande Bharat, Rajdhani & Shatabdi trains
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5 grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
            <div>
              <label htmlFor="tr-origin" className="block text-xs text-[#334155] mb-1">
                From city
              </label>
              <select
                id="tr-origin"
                value={trainSearch.originCity}
                onChange={(e) =>
                  setTrainSearch((p) => ({ ...p, originCity: e.target.value }))
                }
                className="w-full h-10 px-2.5 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
              >
                {TRAIN_CITIES.map((c) => (
                  <option key={`o-${c}`} value={c}>
                    {c || 'All departure cities'}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap train origin and destination"
              className="h-10 w-10 rounded-lg glass-chip flex items-center justify-center hover:bg-white transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4 text-[#0D9488]" />
            </button>
            <div>
              <label htmlFor="tr-dest" className="block text-xs text-[#334155] mb-1">
                To city
              </label>
              <select
                id="tr-dest"
                value={trainSearch.destinationCity}
                onChange={(e) =>
                  setTrainSearch((p) => ({ ...p, destinationCity: e.target.value }))
                }
                className="w-full h-10 px-2.5 rounded-lg glass-input text-sm font-medium text-[#0B1F3A]"
              >
                {TRAIN_CITIES.map((c) => (
                  <option key={`d-${c}`} value={c}>
                    {c || 'All arrival cities'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="tr-date" className="block text-xs text-[#334155] mb-1">
              Journey Date
            </label>
            <input
              id="tr-date"
              type="date"
              value={trainSearch.travelDate}
              onChange={(e) =>
                setTrainSearch((p) => ({ ...p, travelDate: e.target.value }))
              }
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm tabular-nums"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="tr-class" className="block text-xs text-[#334155] mb-1">
              Coach Class
            </label>
            <select
              id="tr-class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm"
            >
              <option value="ALL">All Classes</option>
              <option value="EC">Executive Chair (EC)</option>
              <option value="CC">AC Chair Car (CC)</option>
              <option value="1A">First AC (1A)</option>
              <option value="2A">AC 2 Tier (2A)</option>
              <option value="3A">AC 3 Tier (3A)</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => {
                setTrainSearch((p) => ({
                  ...p,
                  originCity: '',
                  destinationCity: '',
                }));
                setClassFilter('ALL');
              }}
              className="w-full h-10 px-3 rounded-lg glass-chip hover:bg-white text-xs font-semibold text-[#0B1F3A]"
            >
              Show All Routes
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-subtle text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
        <span>
          Sample rail timetables and indicative INR fares for demonstration — not live
          IRCTC seat inventory.
        </span>
      </div>

      {results.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center space-y-3">
          <TrainFront className="w-8 h-8 text-[#0D9488] mx-auto" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
            No direct trains on that pair
          </h2>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            Reset the city pair or coach filter to inspect all sample rail corridors.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrainSearch((p) => ({
                ...p,
                originCity: '',
                destinationCity: '',
              }));
              setClassFilter('ALL');
            }}
            className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-semibold hover:bg-[#0F766E]"
          >
            View All Sample Trains
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((train) => (
            <article
              key={train.id}
              className="glass-card glass-card-hover rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    Train #{train.trainNumber} · Runs {train.daysOfOperation}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-[#0B1F3A] mt-0.5">
                    {train.trainName}
                  </h2>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                      {train.departureTime}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {train.originCity} ({train.originStation})
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-[#475569] tabular-nums">
                      {formatDuration(train.durationMinutes)}
                    </p>
                    <div className="w-20 h-px bg-[#94A3B8]/60 my-1.5" />
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                      {train.arrivalTime}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {train.destinationCity} ({train.destinationStation})
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-3 border-t border-white/60">
                {train.classes.map((cls) => (
                  <div
                    key={cls.code}
                    className="rounded-xl glass-subtle p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0B1F3A]">
                        {cls.code} · {cls.label}
                      </p>
                      <p className="text-xs text-[#15803D] mt-0.5">
                        Sample status: {cls.availabilityLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openCheckout({
                          category: 'train',
                          title: `${train.trainName} (${train.trainNumber})`,
                          subtitle: `${train.originCity} (${train.originStation}) → ${train.destinationCity} (${train.destinationStation}) · ${cls.label}`,
                          travelDate: trainSearch.travelDate,
                          guestsSummary: `1 Passenger · ${cls.code}`,
                          baseAmountInr: cls.priceInr,
                        })
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold tabular-nums whitespace-nowrap"
                    >
                      {formatInr(cls.priceInr)}
                    </button>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
