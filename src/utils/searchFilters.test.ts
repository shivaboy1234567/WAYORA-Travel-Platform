import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPromoDiscount,
  calculateFlightTotalInr,
  calculateNights,
  formatDuration,
  formatInr,
} from './formatters';
import {
  filterAndSortFlights,
  filterAndSortHotels,
  filterBuses,
  filterHolidayPackages,
  filterTrains,
  validateTravelerForm,
} from './searchFilters';
import {
  BASE_FLIGHTS,
  BUS_SERVICES,
  HOLIDAY_PACKAGES,
  HOTELS,
  TRAIN_SERVICES,
  TRAVEL_DEALS,
} from '../data/travelData';

test('formatInr formats Indian numbering cleanly', () => {
  assert.equal(formatInr(4850), '₹4,850');
  assert.equal(formatInr(124500), '₹1,24,500');
});

test('formatDuration and calculateNights compute accurate travel spans', () => {
  assert.equal(formatDuration(135), '2h 15m');
  assert.equal(formatDuration(120), '2h');
  assert.equal(calculateNights('2026-12-20', '2026-12-24'), 4);
  assert.equal(calculateNights('2026-12-20', '2026-12-20'), 1);
});

test('calculateFlightTotalInr accounts for cabin, child discount, and round-trip', () => {
  const oneWay = calculateFlightTotalInr(5000, 1, 0, 'Economy', false);
  assert.equal(oneWay, 5000);
  const familyBusiness = calculateFlightTotalInr(5000, 1, 1, 'Business', false);
  assert.equal(familyBusiness, 12000 + 9000);
  const roundTrip = calculateFlightTotalInr(5000, 1, 0, 'Economy', true);
  assert.equal(roundTrip, 9400);
});

test('applyPromoDiscount validates category restrictions and caps discount', () => {
  const valid = applyPromoDiscount(20000, 'wayorafirst', 'flight', TRAVEL_DEALS);
  assert.equal(valid.discountInr, 2400);
  assert.equal(valid.error, undefined);

  const wrongCat = applyPromoDiscount(20000, 'STAYQUIET', 'flight', TRAVEL_DEALS);
  assert.equal(wrongCat.discountInr, 0);
  assert.ok(wrongCat.error);

  const capped = applyPromoDiscount(100000, 'WAYORAFIRST', 'hotel', TRAVEL_DEALS);
  assert.equal(capped.discountInr, 3000);
});

test('filterAndSortFlights filters stops, airlines, and sorts properly', () => {
  const delBom = BASE_FLIGHTS.filter(
    (f) => f.originCode === 'DEL' && f.destinationCode === 'BOM'
  );
  const nonstopOnly = filterAndSortFlights(delBom, {
    stops: 'nonstop',
    airlines: [],
    maxPriceInr: 10000,
    departureWindows: [],
    sortBy: 'cheapest',
    cabinClass: 'Economy',
  });
  assert.equal(nonstopOnly.every((f) => f.stops === 0), true);
  assert.equal(nonstopOnly[0].flightNumber, 'QP 1120');
});

test('filterAndSortHotels filters by city, rating, and amenities', () => {
  const goaHotels = filterAndSortHotels(HOTELS, {
    cityQuery: 'Goa',
    maxPriceInr: 15000,
    minRating: 4.7,
    amenities: ['Infinity Pool'],
    sortBy: 'rating',
  });
  assert.equal(goaHotels.length, 1);
  assert.equal(goaHotels[0].id, 'hotel-goa-ahilya');
});

test('filterHolidayPackages separates domestic and international packages', () => {
  const international = filterHolidayPackages(HOLIDAY_PACKAGES, {
    region: 'international',
    query: '',
    maxPriceInr: 150000,
    maxNights: 10,
  });
  assert.equal(international.every((p) => p.region === 'international'), true);
  assert.ok(international.length >= 2);
});

test('filterTrains and filterBuses match city corridors', () => {
  const delJaiTrains = filterTrains(TRAIN_SERVICES, 'New Delhi', 'Jaipur');
  assert.equal(delJaiTrains.length, 1);
  assert.equal(delJaiTrains[0].trainNumber, '12015');

  const delJaiBuses = filterBuses(BUS_SERVICES, 'New Delhi', 'Jaipur');
  assert.equal(delJaiBuses.length, 2);
});

test('validateTravelerForm catches invalid inputs and passes valid ones', () => {
  const invalid = validateTravelerForm({
    name: 'A',
    email: 'not-an-email',
    phone: '12345',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);

  const valid = validateTravelerForm({
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 9876543210',
  });
  assert.deepEqual(valid, {});
});
