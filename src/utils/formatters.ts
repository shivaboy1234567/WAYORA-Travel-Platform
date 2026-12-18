import type { CabinClass, TravelDeal } from '../types/travel';

export function formatInr(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rounded);
}

export function formatDuration(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`).getTime();
  const end = new Date(`${checkOut}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 1;
  return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

export function getCabinMultiplier(cabinClass: CabinClass): number {
  switch (cabinClass) {
    case 'Business':
      return 2.4;
    case 'First':
      return 3.8;
    default:
      return 1;
  }
}

export function calculateFlightTotalInr(
  baseEconomyPerAdult: number,
  adults: number,
  children: number,
  cabinClass: CabinClass,
  isRoundTrip: boolean
): number {
  const multiplier = getCabinMultiplier(cabinClass);
  const adultFare = baseEconomyPerAdult * multiplier * Math.max(1, adults);
  const childFare = baseEconomyPerAdult * multiplier * 0.75 * Math.max(0, children);
  const singleLeg = Math.round(adultFare + childFare);
  return isRoundTrip ? Math.round(singleLeg * 1.88) : singleLeg;
}

export function applyPromoDiscount(
  baseAmountInr: number,
  promoCode: string,
  category: 'flight' | 'hotel' | 'holiday' | 'train' | 'bus',
  deals: TravelDeal[]
): { discountInr: number; appliedDeal?: TravelDeal; error?: string } {
  const normalized = promoCode.trim().toUpperCase();
  if (!normalized) {
    return { discountInr: 0 };
  }
  const deal = deals.find((d) => d.promoCode.toUpperCase() === normalized);
  if (!deal) {
    return { discountInr: 0, error: 'Promo code not recognized. Check spelling or try WAYORAFIRST.' };
  }
  const categoryMap: Record<typeof category, TravelDeal['applicableTo']> = {
    flight: 'flights',
    hotel: 'hotels',
    holiday: 'holidays',
    train: 'all',
    bus: 'all',
  };
  if (deal.applicableTo !== 'all' && deal.applicableTo !== categoryMap[category]) {
    return {
      discountInr: 0,
      error: `${deal.promoCode} applies only to ${deal.applicableTo} bookings.`,
    };
  }
  const rawDiscount = Math.round((baseAmountInr * deal.discountPercent) / 100);
  const discountInr = Math.min(rawDiscount, deal.maxDiscountInr);
  return { discountInr, appliedDeal: deal };
}
