import { ArrowLeft, Check, MapPin, Star } from 'lucide-react';
import { HOTELS } from '../data/travelData';
import { useApp } from '../context/AppContext';
import { calculateNights, formatInr, formatShortDate } from '../utils/formatters';
import { ImageWithFallback } from './ImageWithFallback';

interface HotelDetailPageProps {
  hotelId: string;
}

export function HotelDetailPage({ hotelId }: HotelDetailPageProps) {
  const { hotelSearch, navigate, openCheckout } = useApp();
  const hotel = HOTELS.find((h) => h.id === hotelId);

  if (!hotel) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <div className="glass-panel rounded-2xl p-8 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
            Property not found
          </h1>
          <p className="text-sm text-[#475569]">
            The hotel you requested is unavailable in our sample collection.
          </p>
          <button
            type="button"
            onClick={() => navigate('/hotels')}
            className="px-5 py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-semibold"
          >
            Back to All Hotels
          </button>
        </div>
      </main>
    );
  }

  const nights = calculateNights(hotelSearch.checkIn, hotelSearch.checkOut);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/hotels')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#0B1F3A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to all stays</span>
      </button>

      {/* Header & Gallery */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <MapPin className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
              <span>
                {hotel.neighborhood} · {hotel.city}, {hotel.country}
              </span>
              <span aria-hidden="true">·</span>
              <span>{hotel.starRating}-star property</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight">
              {hotel.name}
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 glass-chip rounded-xl px-4 py-2.5 self-start md:self-auto">
            <Star className="w-4 h-4 fill-[#0D9488] text-[#0D9488]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#0B1F3A] tabular-nums">
              {hotel.guestRating.toFixed(1)}
            </span>
            <span className="text-xs text-[#64748B] tabular-nums">
              ({hotel.reviewCount} verified reviews)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 aspect-[16/10] rounded-2xl overflow-hidden border border-white/80 shadow-[0_12px_32px_rgba(11,31,58,0.10)] bg-white/40">
            <ImageWithFallback
              src={hotel.gallery[0] ?? hotel.image}
              alt={`${hotel.name} primary view`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-4">
            {(hotel.gallery.slice(1, 3).length > 0
              ? hotel.gallery.slice(1, 3)
              : [hotel.image]
            ).map((img, idx) => (
              <div
                key={idx}
                className="aspect-[4/3] md:aspect-auto md:h-full rounded-2xl overflow-hidden border border-white/80 shadow-[0_10px_28px_rgba(11,31,58,0.08)] bg-white/40"
              >
                <ImageWithFallback
                  src={img}
                  alt={`${hotel.name} view ${idx + 2}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Overview + Stay Details */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
              About this stay
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {hotel.summary}
            </p>
            <div className="pt-4 border-t border-white/60 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="block text-xs text-[#64748B]">Check-in</span>
                <span className="font-medium text-[#0B1F3A] tabular-nums">
                  From {hotel.checkInTime}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#64748B]">Check-out</span>
                <span className="font-medium text-[#0B1F3A] tabular-nums">
                  Until {hotel.checkOutTime}
                </span>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
              Included Amenities
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hotel.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="flex items-center gap-2.5 text-sm text-[#0B1F3A]"
                >
                  <Check className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Rooms & Booking Module */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/60 pb-3">
              <h2 className="font-display text-xl font-semibold text-[#0B1F3A]">
                Available Rooms
              </h2>
              <span className="text-xs text-[#64748B] tabular-nums">
                {formatShortDate(hotelSearch.checkIn)} – {formatShortDate(hotelSearch.checkOut)}
              </span>
            </div>

            <div className="space-y-4">
              {hotel.rooms.map((room) => {
                const stayTotal = room.pricePerNightInr * nights * hotelSearch.rooms;
                return (
                  <div
                    key={room.id}
                    className="rounded-xl glass-subtle p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-[#0B1F3A]">
                          {room.name}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                          {room.bedType} · {room.sizeSqFt} sq ft · Up to {room.maxGuests} guests
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-semibold text-[#0B1F3A] tabular-nums">
                          {formatInr(room.pricePerNightInr)}
                        </p>
                        <p className="text-[11px] text-[#64748B]">per night</p>
                      </div>
                    </div>

                    <p className="text-xs text-[#475569]">
                      {room.breakfastIncluded ? 'Breakfast included · ' : ''}
                      {room.cancellationPolicy}
                    </p>

                    <div className="pt-2 border-t border-white/60 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#0B1F3A] tabular-nums">
                        {nights} {nights === 1 ? 'night' : 'nights'} total:{' '}
                        <strong>{formatInr(stayTotal)}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openCheckout({
                            category: 'hotel',
                            title: `${hotel.name} — ${room.name}`,
                            subtitle: `${hotel.city}, ${hotel.country} · ${nights} ${
                              nights === 1 ? 'Night' : 'Nights'
                            } · ${room.breakfastIncluded ? 'Breakfast Included' : 'Room Only'}`,
                            travelDate: hotelSearch.checkIn,
                            guestsSummary: `${hotelSearch.guests} Guests · ${hotelSearch.rooms} ${
                              hotelSearch.rooms === 1 ? 'Room' : 'Rooms'
                            }`,
                            baseAmountInr: stayTotal,
                          })
                        }
                        className="px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Reserve Room
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
