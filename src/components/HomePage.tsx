import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Heart, Mail, Star } from 'lucide-react';
import {
  CUSTOMER_REVIEWS,
  HOLIDAY_PACKAGES,
  IMAGES,
  POPULAR_DESTINATIONS,
  TRAVEL_DEALS,
  TRENDING_DESTINATIONS,
} from '../data/travelData';
import { useApp } from '../context/AppContext';
import { formatInr } from '../utils/formatters';
import { HeroBookingPanel } from './HeroBookingPanel';
import { ImageWithFallback } from './ImageWithFallback';

export function HomePage() {
  const {
    navigate,
    setFlightSearch,
    setHotelSearch,
    setHolidaySearch,
    savedDestinationIds,
    toggleSavedDestination,
    subscribeNewsletter,
    showToast,
  } = useApp();

  const [trendingRegion, setTrendingRegion] = useState<'domestic' | 'international'>('domestic');
  const [copiedPromo, setCopiedPromo] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const visibleTrending = TRENDING_DESTINATIONS.filter(
    (d) => d.region === trendingRegion
  );

  const handleExploreDestination = (airportCode: string, hotelCity: string) => {
    setFlightSearch((prev) => ({
      ...prev,
      destinationCode: airportCode,
    }));
    setHotelSearch((prev) => ({
      ...prev,
      city: hotelCity,
    }));
    navigate('/hotels');
  };

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard may be unavailable in restricted contexts; still confirm UI state
    }
    setCopiedPromo(code);
    showToast(`Promo code ${code} copied`);
    window.setTimeout(() => setCopiedPromo(null), 2400);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newsletterEmail.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
    if (!valid) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }

    setNewsletterError(null);
    setNewsletterSubmitting(true);
    try {
      await subscribeNewsletter(clean);
      setNewsletterSubscribed(true);
      showToast('Subscribed to WAYORA dispatch');
    } catch {
      setNewsletterError('Could not save your subscription right now. Please try again.');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  return (
    <main>
      {/* 1. Hero Section + Interactive Booking Panel */}
      <section className="relative">
        <div className="relative h-[430px] sm:h-[470px] w-full overflow-hidden bg-[#0B1F3A]">
          <ImageWithFallback
            src={IMAGES.hero}
            alt="Sunlit coastal cliffs and calm turquoise cove"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#0B1F3A]/55 via-[#0B1F3A]/35 to-[#0B1F3A]/75"
          />
          <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center pb-16 sm:pb-20">
            <p className="text-sm font-medium text-[#E2E8F0] tracking-wide mb-3">
              India & International Travel
            </p>
            <h1
              className="font-display text-white font-semibold tracking-tight max-w-2xl"
              style={{
                fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              The world, one journey away.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#F1F5F9] max-w-xl leading-relaxed">
              Thoughtfully organized flights, quiet stays, holiday trails, trains,
              and intercity coaches with transparent INR fares.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24 relative z-20">
          <HeroBookingPanel />
        </div>
      </section>

      {/* 2. Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0F766E] mb-1.5">
              Curated Places
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
              Popular destinations this season
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/holidays')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F3A] hover:text-[#0D9488] transition-colors self-start sm:self-auto"
          >
            <span>View all holiday trails</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {POPULAR_DESTINATIONS.map((dest) => {
            const isSaved = savedDestinationIds.includes(dest.id);
            return (
              <article
                key={dest.id}
                className="group glass-card glass-card-hover rounded-xl overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white/40">
                  <ImageWithFallback
                    src={dest.image}
                    alt={`${dest.name}, ${dest.country}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <button
                    type="button"
                    aria-label={
                      isSaved
                        ? `Remove ${dest.name} from saved destinations`
                        : `Save ${dest.name} to wishlist`
                    }
                    onClick={() => toggleSavedDestination(dest.id)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full glass-chip flex items-center justify-center text-[#0B1F3A] hover:text-[#0D9488] hover:bg-white transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isSaved ? 'fill-[#0D9488] text-[#0D9488]' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 space-y-2">
                  <div className="text-xs text-[#64748B]">
                    <span>{dest.country}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{dest.region === 'domestic' ? 'Domestic' : 'International'}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A]">
                    {dest.name}
                  </h3>
                  <p className="text-sm text-[#475569]">{dest.subtitle}</p>
                  <div className="pt-2 flex items-center justify-between border-t border-white/60">
                    <span className="text-sm font-semibold text-[#0B1F3A] tabular-nums">
                      From {formatInr(dest.startingPriceInr)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleExploreDestination(dest.airportCode, dest.hotelCity)
                      }
                      className="text-sm font-medium text-[#0F766E] hover:text-[#0B1F3A] transition-colors"
                    >
                      Explore stays
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Trending Domestic & International Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0F766E] mb-1.5">
              Where Travellers Are Heading
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
              Trending domestic & international routes
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Destination region filter"
            className="inline-flex items-center gap-1 p-1 glass-track rounded-lg self-start sm:self-auto"
          >
            {(
              [
                { id: 'domestic', label: 'Domestic India' },
                { id: 'international', label: 'International' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={trendingRegion === tab.id}
                onClick={() => setTrendingRegion(tab.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-all ${
                  trendingRegion === tab.id
                    ? 'bg-white/95 text-[#0B1F3A] shadow-[0_2px_8px_rgba(11,31,58,0.08)]'
                    : 'text-[#334155] hover:text-[#0B1F3A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleTrending.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-xl overflow-hidden border border-white/75 shadow-[0_12px_32px_rgba(11,31,58,0.12)] bg-[#0B1F3A] aspect-[4/3]"
            >
              <ImageWithFallback
                src={item.image}
                alt={`${item.name} — ${item.country}`}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                <div className="text-white">
                  <p className="text-xs text-[#E2E8F0] mb-1">
                    {item.country} · {item.subtitle}
                  </p>
                  <h3 className="text-xl font-semibold">{item.name}</h3>
                  <p className="text-sm text-[#E2E8F0] mt-1 tabular-nums">
                    Flights from {formatInr(item.startingPriceInr)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFlightSearch((prev) => ({
                      ...prev,
                      destinationCode: item.airportCode,
                    }));
                    navigate('/flights');
                  }}
                  className="px-3.5 py-2 rounded-lg glass-chip text-[#0B1F3A] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  Check flights
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Exclusive Travel Deals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="mb-8">
          <p className="text-xs font-medium text-[#0F766E] mb-1.5">
            Transparent Savings
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
            Exclusive WAYORA offers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRAVEL_DEALS.map((deal) => {
            const isCopied = copiedPromo === deal.promoCode;
            return (
              <div
                key={deal.id}
                className="glass-card glass-card-hover rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="text-xs text-[#64748B]">
                    <span>Valid until {deal.validUntil}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">
                      {deal.applicableTo === 'all' ? 'All bookings' : deal.applicableTo}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A]">
                    {deal.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {deal.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/60 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] text-[#64748B]">
                      Promo Code
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#0B1F3A] tracking-wide">
                      {deal.promoCode}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyPromo(deal.promoCode)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg glass-subtle hover:border-[#0D9488] hover:bg-white/80 text-xs font-semibold text-[#0B1F3A] transition-colors"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                        <span>Copy code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Recommended Holiday Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#0F766E] mb-1.5">
              Unhurried Itineraries
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
              Recommended holiday packages
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setHolidaySearch((prev) => ({
                ...prev,
                region: 'all',
                destinationQuery: '',
              }));
              navigate('/holidays');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F3A] hover:text-[#0D9488] transition-colors self-start sm:self-auto"
          >
            <span>Browse all {HOLIDAY_PACKAGES.length} packages</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOLIDAY_PACKAGES.slice(0, 3).map((pkg) => (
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
                <div className="space-y-2">
                  <div className="text-xs text-[#64748B] tabular-nums">
                    <span>
                      {pkg.nights} Nights · {pkg.days} Days
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>Best {pkg.bestSeason}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3A]">
                    {pkg.title}
                  </h3>
                  <p className="text-sm text-[#475569]">{pkg.destination}</p>
                  <p className="text-xs text-[#64748B] pt-1">
                    Includes: {pkg.included.slice(0, 2).join(' · ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/60 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs text-[#64748B]">Per person</span>
                    <span className="text-base font-semibold text-[#0B1F3A] tabular-nums">
                      {formatInr(pkg.pricePerPersonInr)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHolidaySearch((prev) => ({
                        ...prev,
                        destinationQuery: pkg.destination.split('·')[0].trim(),
                      }));
                      navigate('/holidays');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#142F54] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    View itinerary
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="mb-8">
          <p className="text-xs font-medium text-[#0F766E] mb-1.5">
            Traveller Stories
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3A] tracking-tight">
            Trusted by Indian families, couples & solo travellers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CUSTOMER_REVIEWS.map((review) => (
            <blockquote
              key={review.id}
              className="glass-card rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div
                  className="flex items-center gap-1 text-[#0D9488]"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-[#0D9488] text-[#0D9488]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="text-sm text-[#0B1F3A] leading-relaxed">
                  “{review.quote}”
                </p>
              </div>
              <footer className="pt-4 border-t border-white/60">
                <p className="text-sm font-semibold text-[#0B1F3A]">
                  {review.travelerName}
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {review.homeCity} · {review.tripLabel}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 7. Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="glass-panel rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-medium text-[#0F766E]">
              Seasonal Dispatch
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Receive quiet fare alerts and seasonal guides
            </h2>
            <p className="text-sm text-[#475569]">
              One thoughtful email a fortnight covering off-peak routes, boutique
              stay openings, and regional weather windows.
            </p>
          </div>

          {newsletterSubscribed ? (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F0FDFA]/85 backdrop-blur-md border border-[#99F6E4] text-sm text-[#0F766E]">
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                You are subscribed with <strong>{newsletterEmail}</strong>.
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-3"
              noValidate
            >
              <div>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="newsletter-email"
                    type="email"
                    placeholder="you@example.com"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterError) setNewsletterError(null);
                    }}
                    className="w-full sm:w-72 h-11 pl-10 pr-3.5 rounded-lg glass-input text-sm text-[#0B1F3A] placeholder:text-[#64748B]"
                  />
                </div>
                {newsletterError && (
                  <p role="alert" className="text-xs text-[#B91C1C] mt-1.5">
                    {newsletterError}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={newsletterSubmitting}
                className="h-11 px-6 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold whitespace-nowrap shadow-[0_6px_18px_rgba(13,148,136,0.25)] transition-all disabled:opacity-60"
              >
                {newsletterSubmitting ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
