export type RoutePath =
  | '/'
  | '/flights'
  | '/hotels'
  | '/holidays'
  | '/trains'
  | '/buses'
  | '/profile';

export type BookingTab = 'flights' | 'hotels' | 'holidays';
export type TripType = 'round-trip' | 'one-way';
export type CabinClass = 'Economy' | 'Business' | 'First';
export type DepartureWindow = 'morning' | 'afternoon' | 'evening' | 'night';

export interface Airport {
  code: string;
  city: string;
  country: string;
  airportName: string;
  region: 'domestic' | 'international';
}

export interface Flight {
  id: string;
  airlineCode: string;
  airlineName: string;
  flightNumber: string;
  originCode: string;
  originCity: string;
  destinationCode: string;
  destinationCity: string;
  departureTime: string; // HH:mm
  arrivalTime: string;   // HH:mm
  durationMinutes: number;
  stops: number;
  stopCity?: string;
  priceInr: number; // Base economy price per adult
  cabinClasses: CabinClass[];
  baggage: string;
  refundable: boolean;
  aircraft: string;
}

export interface HotelRoom {
  id: string;
  name: string;
  bedType: string;
  maxGuests: number;
  sizeSqFt: number;
  pricePerNightInr: number;
  breakfastIncluded: boolean;
  cancellationPolicy: string;
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  country: string;
  region: 'domestic' | 'international';
  starRating: 3 | 4 | 5;
  guestRating: number;
  reviewCount: number;
  pricePerNightInr: number;
  image: string;
  gallery: string[];
  summary: string;
  amenities: string[];
  checkInTime: string;
  checkOutTime: string;
  rooms: HotelRoom[];
}

export interface PackageItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface HolidayPackage {
  id: string;
  title: string;
  destination: string;
  country: string;
  region: 'domestic' | 'international';
  nights: number;
  days: number;
  pricePerPersonInr: number;
  image: string;
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerary: PackageItineraryDay[];
  rating: number;
  bestSeason: string;
}

export interface TrainService {
  id: string;
  trainNumber: string;
  trainName: string;
  originCity: string;
  originStation: string;
  destinationCity: string;
  destinationStation: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  classes: {
    code: 'EC' | '1A' | '2A' | '3A' | 'CC' | 'SL';
    label: string;
    priceInr: number;
    availabilityLabel: string;
  }[];
  daysOfOperation: string;
}

export interface BusService {
  id: string;
  operator: string;
  busType: string;
  originCity: string;
  boardingPoint: string;
  destinationCity: string;
  droppingPoint: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  priceInr: number;
  rating: number;
  seatsRemaining: number;
  amenities: string[];
}

export interface DestinationHighlight {
  id: string;
  name: string;
  country: string;
  region: 'domestic' | 'international';
  startingPriceInr: number;
  image: string;
  subtitle: string;
  airportCode: string;
  hotelCity: string;
}

export interface TravelDeal {
  id: string;
  title: string;
  description: string;
  promoCode: string;
  discountPercent: number;
  maxDiscountInr: number;
  applicableTo: 'all' | 'flights' | 'hotels' | 'holidays';
  validUntil: string;
}

export interface CustomerReview {
  id: string;
  travelerName: string;
  homeCity: string;
  tripLabel: string;
  rating: number;
  quote: string;
}

export interface FlightSearchParams {
  tripType: TripType;
  originCode: string;
  destinationCode: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  cabinClass: CabinClass;
}

export interface HotelSearchParams {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

export interface HolidaySearchParams {
  region: 'all' | 'domestic' | 'international';
  destinationQuery: string;
  month: string;
  travelers: number;
}

export interface TrainSearchParams {
  originCity: string;
  destinationCity: string;
  travelDate: string;
  preferredClass: string;
}

export interface BusSearchParams {
  originCity: string;
  destinationCity: string;
  travelDate: string;
}

export type BookingCategory = 'flight' | 'hotel' | 'holiday' | 'train' | 'bus';

export interface SavedBooking {
  id: string;
  referenceCode: string;
  category: BookingCategory;
  title: string;
  subtitle: string;
  travelDate: string;
  travelerName: string;
  travelerEmail: string;
  travelerPhone: string;
  guestsSummary: string;
  baseAmountInr: number;
  discountInr: number;
  taxesInr: number;
  totalInr: number;
  promoCodeUsed?: string;
  createdAt: string;
  status: 'Confirmed' | 'Cancelled';
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  homeCity: string;
}

export interface CheckoutDraft {
  category: BookingCategory;
  title: string;
  subtitle: string;
  travelDate: string;
  guestsSummary: string;
  baseAmountInr: number;
}
