import type {
  BusService,
  CabinClass,
  DepartureWindow,
  Flight,
  HolidayPackage,
  Hotel,
  TrainService,
} from '../types/travel';
import { getCabinMultiplier } from './formatters';

export interface FlightFilterOptions {
  stops: 'all' | 'nonstop' | '1-stop';
  airlines: string[];
  maxPriceInr: number;
  departureWindows: DepartureWindow[];
  sortBy: 'cheapest' | 'fastest' | 'earliest';
  cabinClass: CabinClass;
}

export function getDepartureWindow(timeStr: string): DepartureWindow {
  const hour = parseInt(timeStr.split(':')[0] ?? '0', 10);
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function filterAndSortFlights(
  flights: Flight[],
  options: FlightFilterOptions
): Flight[] {
  const multiplier = getCabinMultiplier(options.cabinClass);

  const filtered = flights.filter((flight) => {
    const adjustedPrice = Math.round(flight.priceInr * multiplier);
    if (adjustedPrice > options.maxPriceInr) return false;
    if (options.stops === 'nonstop' && flight.stops !== 0) return false;
    if (options.stops === '1-stop' && flight.stops > 1) return false;
    if (
      options.airlines.length > 0 &&
      !options.airlines.includes(flight.airlineName)
    ) {
      return false;
    }
    if (options.departureWindows.length > 0) {
      const win = getDepartureWindow(flight.departureTime);
      if (!options.departureWindows.includes(win)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'fastest') {
      return a.durationMinutes - b.durationMinutes;
    }
    if (options.sortBy === 'earliest') {
      return a.departureTime.localeCompare(b.departureTime);
    }
    return a.priceInr * multiplier - b.priceInr * multiplier;
  });
}

export interface HotelFilterOptions {
  cityQuery: string;
  maxPriceInr: number;
  minRating: number;
  amenities: string[];
  sortBy: 'recommended' | 'price-low' | 'price-high' | 'rating';
}

export function filterAndSortHotels(
  hotels: Hotel[],
  options: HotelFilterOptions
): Hotel[] {
  const q = options.cityQuery.trim().toLowerCase();

  const filtered = hotels.filter((hotel) => {
    if (
      q &&
      q !== 'all' &&
      !hotel.city.toLowerCase().includes(q) &&
      !hotel.country.toLowerCase().includes(q) &&
      !hotel.name.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (hotel.pricePerNightInr > options.maxPriceInr) return false;
    if (hotel.guestRating < options.minRating) return false;
    if (options.amenities.length > 0) {
      const hasAll = options.amenities.every((a) => hotel.amenities.includes(a));
      if (!hasAll) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'price-low') {
      return a.pricePerNightInr - b.pricePerNightInr;
    }
    if (options.sortBy === 'price-high') {
      return b.pricePerNightInr - a.pricePerNightInr;
    }
    if (options.sortBy === 'rating') {
      return b.guestRating - a.guestRating;
    }
    return b.reviewCount * b.guestRating - a.reviewCount * a.guestRating;
  });
}

export interface PackageFilterOptions {
  region: 'all' | 'domestic' | 'international';
  query: string;
  maxPriceInr: number;
  maxNights: number;
}

export function filterHolidayPackages(
  packages: HolidayPackage[],
  options: PackageFilterOptions
): HolidayPackage[] {
  const q = options.query.trim().toLowerCase();
  return packages.filter((pkg) => {
    if (options.region !== 'all' && pkg.region !== options.region) return false;
    if (
      q &&
      !pkg.title.toLowerCase().includes(q) &&
      !pkg.destination.toLowerCase().includes(q) &&
      !pkg.country.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (pkg.pricePerPersonInr > options.maxPriceInr) return false;
    if (pkg.nights > options.maxNights) return false;
    return true;
  });
}

export function filterTrains(
  trains: TrainService[],
  originCity: string,
  destinationCity: string
): TrainService[] {
  const o = originCity.trim().toLowerCase();
  const d = destinationCity.trim().toLowerCase();
  return trains.filter((t) => {
    const matchOrigin = !o || t.originCity.toLowerCase().includes(o);
    const matchDest = !d || t.destinationCity.toLowerCase().includes(d);
    return matchOrigin && matchDest;
  });
}

export function filterBuses(
  buses: BusService[],
  originCity: string,
  destinationCity: string
): BusService[] {
  const o = originCity.trim().toLowerCase();
  const d = destinationCity.trim().toLowerCase();
  return buses.filter((b) => {
    const matchOrigin = !o || b.originCity.toLowerCase().includes(o);
    const matchDest = !d || b.destinationCity.toLowerCase().includes(d);
    return matchOrigin && matchDest;
  });
}

export interface TravelerValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
}

export function validateTravelerForm(input: {
  name: string;
  email: string;
  phone: string;
}): TravelerValidationErrors {
  const errors: TravelerValidationErrors = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Enter the primary traveler full name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Enter a valid email address for booking confirmation.';
  }
  const digitsOnly = input.phone.replace(/\D/g, '');
  if (digitsOnly.length < 10) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }
  return errors;
}
