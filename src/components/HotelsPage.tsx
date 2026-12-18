import { useMemo, useState } from 'react';
import { Building2, Info, MapPin, SlidersHorizontal, Star, X } from 'lucide-react';
import { HOTELS } from '../data/travelData';
import { useApp } from '../context/AppContext';
import { calculateNights, formatInr } from '../utils/formatters';
import { filterAndSortHotels } from '../utils/searchFilters';
import { ImageWithFallback } from './ImageWithFallback';

const ALL_AMENITIES = [
  'Free Wi-Fi',
  'Breakfast Included',
  'Infinity Pool',
  'Spa',
  'Airport Transfer',
];

export function HotelsPage() {
  const { hotelSearch, setHotelSearch, navigate } = useApp();

  const [maxPrice, setMaxPrice] = useState(30000);
  const [minRating, setMinRating] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'recommended' | 'price-low' | 'price-high' | 'rating'>(
    'recommended'
  );
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const nights = calculateNights(hotelSearch.checkIn, hotelSearch.checkOut);

  const filteredHotels = useMemo(
    () =>
      filterAndSortHotels(HOTELS, {
        cityQuery: hotelSearch.city,
        maxPriceInr: maxPrice,
        minRating,
        amenities: selectedAmenities,
        sortBy,
      }),
    [hotelSearch.city, maxPrice, minRating, selectedAmenities, sortBy]
  );

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setHotelSearch((p) => ({ ...p, city: '' }));
    setMaxPrice(30000);
    setMinRating(0);
    setSelectedAmenities([]);
    setSortBy('recommended');
  };

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#0B1F3A]">Filter Stays</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-[#0F766E] hover:text-[#0B1F3A]"
        >
          Reset all
        </button>
      </div>

      {/* Budget */}
      <div className="space-y-2.5 pt-4 border-t border-white/60">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="hotel-max-budget" className="font-semibold text-[#0B1F3A]">
            Max nightly rate
          </label>
          <span className="font-semibold text-[#0F766E] tabular-nums">
            {formatInr(maxPrice)}
          </span>
        </div>
        <input
          id="hotel-max-budget"
          type="range"
          min={5000}
          max={30000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#0D9488]"
        />
      </div>

      {/* Guest Rating */}
      <div className="space-y-2.5 pt-4 border-t border-white/60">
        <p className="text-xs font-semibold text-[#0B1F3A]">Minimum Guest Rating</p>
        <div className="space-y-2">
          {[
            { value: 0, label: 'Any rating' },
            { value: 4.5, label: '4.5+ Very Good' },
            { value: 4.8, label: '4.8+ Exceptional' },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm text-[#475569] cursor-pointer"
            >
              <input
                type="radio"
                name="hotel-min-rating"
                checked={minRating === opt.value}
                onChange={() => setMinRating(opt.value)}
                className="accent-[#0D9488]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2.5 pt-4 border-t border-white/60">
        <p className="text-xs font-semibold text-[#0B1F3A]">Amenities</p>
        <div className="space-y-2">
          {ALL_AMENITIES.map((amenity) => (
            <label
              key={amenity}
              className="flex items-center gap-2.5 text-sm text-[#475569] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
                className="accent-[#0D9488] rounded"
              />
              <span>{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Hotel Search Bar */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1F3A]">
            Quiet Stays & Heritage Hotels
          </h1>
          <span className="text-xs text-[#475569] tabular-nums">
            {nights} {nights === 1 ? 'Night' : 'Nights'} · {hotelSearch.guests} Guests ·{' '}
            {hotelSearch.rooms} {hotelSearch.rooms === 1 ? 'Room' : 'Rooms'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <label htmlFor="ht-city" className="block text-xs text-[#334155] mb-1">
              Destination or property
            </label>
            <input
              id="ht-city"
              type="text"
              placeholder="All cities (or type Goa, Jaipur, Kerala, Leh, Santorini)"
              value={hotelSearch.city}
              onChange={(e) =>
                setHotelSearch((p) => ({ ...p, city: e.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="ht-in" className="block text-xs text-[#334155] mb-1">
              Check-in
            </label>
            <input
              id="ht-in"
              type="date"
              value={hotelSearch.checkIn}
              onChange={(e) =>
                setHotelSearch((p) => ({ ...p, checkIn: e.target.value }))
              }
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm tabular-nums"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="ht-out" className="block text-xs text-[#334155] mb-1">
              Check-out
            </label>
            <input
              id="ht-out"
              type="date"
              min={hotelSearch.checkIn}
              value={hotelSearch.checkOut}
              onChange={(e) =>
                setHotelSearch((p) => ({ ...p, checkOut: e.target.value }))
              }
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm tabular-nums"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="ht-guests" className="block text-xs text-[#334155] mb-1">
              Guests
            </label>
            <select
              id="ht-guests"
              value={hotelSearch.guests}
              onChange={(e) =>
                setHotelSearch((p) => ({ ...p, guests: Number(e.target.value) }))
              }
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm tabular-nums"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="ht-rooms" className="block text-xs text-[#334155] mb-1">
              Rooms
            </label>
            <select
              id="ht-rooms"
              value={hotelSearch.rooms}
              onChange={(e) =>
                setHotelSearch((p) => ({ ...p, rooms: Number(e.target.value) }))
              }
              className="w-full h-10 px-2.5 rounded-lg glass-input text-sm tabular-nums"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Room' : 'Rooms'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="mt-4 flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-subtle text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
        <span>
          Indicative sample hotel inventory and nightly INR rates shown for planning
          demonstration.
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 glass-card rounded-xl p-5 sticky top-24">
          {filterPanel}
        </aside>

        <div className="lg:col-span-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 glass-card rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-chip text-xs font-medium text-[#0B1F3A]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Filters</span>
              </button>
              <p className="text-sm text-[#475569] tabular-nums">
                <strong className="text-[#0B1F3A]">{filteredHotels.length}</strong>{' '}
                {filteredHotels.length === 1 ? 'property' : 'properties'} available
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="hotel-sort" className="text-xs text-[#64748B]">
                Sort by
              </label>
              <select
                id="hotel-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-9 px-2.5 rounded-lg glass-input text-xs font-medium text-[#0B1F3A]"
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {filteredHotels.length === 0 ? (
            <div className="glass-card rounded-xl p-10 text-center space-y-3">
              <Building2 className="w-8 h-8 text-[#0D9488] mx-auto" strokeWidth={1.5} />
              <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
                No hotels match your current filters
              </h2>
              <p className="text-sm text-[#475569] max-w-md mx-auto">
                Clear your destination filter or expand your nightly budget to inspect all
                curated stays.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-semibold hover:bg-[#0F766E]"
              >
                Show All Stays
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHotels.map((hotel) => (
                <article
                  key={hotel.id}
                  className="glass-card glass-card-hover rounded-xl overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="md:col-span-4 aspect-[4/3] md:aspect-auto bg-white/40 overflow-hidden">
                      <ImageWithFallback
                        src={hotel.image}
                        alt={hotel.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="md:col-span-8 p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-[#64748B] inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                            {hotel.neighborhood} · {hotel.country}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] tabular-nums">
                            <Star
                              className="w-3.5 h-3.5 fill-[#0D9488] text-[#0D9488]"
                              aria-hidden="true"
                            />
                            {hotel.guestRating.toFixed(1)} · {hotel.reviewCount} reviews
                          </span>
                        </div>

                        <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
                          {hotel.name}
                        </h2>
                        <p className="text-sm text-[#475569] leading-relaxed">
                          {hotel.summary}
                        </p>

                        <p className="text-xs text-[#64748B] pt-1">
                          {hotel.amenities.join(' · ')}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/60 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <span className="block text-xs text-[#64748B] tabular-nums">
                            {nights} {nights === 1 ? 'night' : 'nights'} · {hotelSearch.rooms}{' '}
                            {hotelSearch.rooms === 1 ? 'room' : 'rooms'} total{' '}
                            {formatInr(hotel.pricePerNightInr * nights * hotelSearch.rooms)}
                          </span>
                          <span className="text-xl font-semibold text-[#0B1F3A] tabular-nums">
                            {formatInr(hotel.pricePerNightInr)}{' '}
                            <span className="text-xs font-normal text-[#64748B]">
                              / night
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(`/hotels/${hotel.id}`)}
                          className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-[0_6px_16px_rgba(13,148,136,0.22)] transition-all whitespace-nowrap"
                        >
                          Select Room
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1F3A]/40 backdrop-blur-sm flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Hotel filters"
        >
          <div className="w-80 max-w-full glass-modal h-full p-5 overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close hotel filters"
                className="w-9 h-9 rounded-lg glass-chip flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold"
            >
              View {filteredHotels.length} stays
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
