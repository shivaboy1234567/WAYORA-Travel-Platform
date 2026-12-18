import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRAVEL_DEALS } from '../data/travelData';
import { applyPromoDiscount, formatInr, formatShortDate } from '../utils/formatters';
import { validateTravelerForm } from '../utils/searchFilters';
import type { SavedBooking } from '../types/travel';

export function BookingCheckoutModal() {
  const {
    checkoutDraft,
    closeCheckout,
    user,
    addBooking,
    navigate,
    setAuthModalOpen,
  } = useApp();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [specialRequest, setSpecialRequest] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [discountInr, setDiscountInr] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<SavedBooking | null>(null);

  useEffect(() => {
    if (checkoutDraft) {
      setName(user?.name ?? '');
      setEmail(user?.email ?? '');
      setPhone(user?.phone ?? '');
      setPromoInput('');
      setAppliedPromo('');
      setPromoError(null);
      setDiscountInr(0);
      setFieldErrors({});
      setSubmitError(null);
      setIsSubmitting(false);
      setConfirmedBooking(null);
      setSpecialRequest('');
    }
  }, [checkoutDraft, user]);

  if (!checkoutDraft) return null;

  const taxesInr = Math.round(checkoutDraft.baseAmountInr * 0.12);
  const totalInr = Math.max(0, checkoutDraft.baseAmountInr - discountInr + taxesInr);

  const handleApplyPromo = () => {
    const res = applyPromoDiscount(
      checkoutDraft.baseAmountInr,
      promoInput,
      checkoutDraft.category,
      TRAVEL_DEALS
    );
    if (res.error) {
      setPromoError(res.error);
      setDiscountInr(0);
      setAppliedPromo('');
    } else {
      setPromoError(null);
      setDiscountInr(res.discountInr);
      setAppliedPromo(res.appliedDeal?.promoCode ?? '');
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateTravelerForm({ name, email, phone });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    const referenceCode = `WYR-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBooking: SavedBooking = {
      id: `bk-${Date.now()}`,
      referenceCode,
      category: checkoutDraft.category,
      title: checkoutDraft.title,
      subtitle: checkoutDraft.subtitle,
      travelDate: checkoutDraft.travelDate,
      travelerName: name.trim(),
      travelerEmail: email.trim(),
      travelerPhone: phone.trim(),
      guestsSummary: checkoutDraft.guestsSummary,
      baseAmountInr: checkoutDraft.baseAmountInr,
      discountInr,
      taxesInr,
      totalInr,
      promoCodeUsed: appliedPromo || undefined,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    try {
      await addBooking(newBooking);
      setConfirmedBooking(newBooking);
    } catch {
      setSubmitError('Unable to save this booking right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/40 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="w-full max-w-2xl glass-modal rounded-2xl my-8 overflow-hidden animate-quiet-enter">
        <div className="px-6 py-5 border-b border-white/55 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">
              {confirmedBooking ? 'Booking Saved' : 'Review & Confirm'}
            </p>
            <h2
              id="checkout-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#0B1F3A]"
            >
              {confirmedBooking ? 'Itinerary Confirmed' : 'Complete Your Booking'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            aria-label="Close booking checkout"
            className="w-9 h-9 rounded-lg glass-chip flex items-center justify-center text-[#475569] hover:text-[#0B1F3A] hover:bg-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6 space-y-6">
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#F0FDFA]/85 border border-[#99F6E4]">
              <CheckCircle2 className="w-6 h-6 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0B1F3A]">
                  Booking Reference: {confirmedBooking.referenceCode}
                </p>
                <p className="text-sm text-[#475569]">
                  {user
                    ? 'A sample itinerary receipt has been saved to your WAYORA cloud account for '
                    : 'A sample confirmation receipt has been saved locally in My Trips for '}
                  <strong>{confirmedBooking.travelerName}</strong> (
                  {confirmedBooking.travelerEmail}).
                </p>
              </div>
            </div>

            <div className="rounded-xl glass-subtle p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#475569]">Itinerary</span>
                <span className="font-semibold text-[#0B1F3A] text-right">
                  {confirmedBooking.title}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#475569]">Details</span>
                <span className="text-[#0B1F3A] text-right">
                  {confirmedBooking.subtitle}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#475569]">Travel Date</span>
                <span className="text-[#0B1F3A] tabular-nums">
                  {formatShortDate(confirmedBooking.travelDate)}
                </span>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-white/60">
                <span className="font-semibold text-[#0B1F3A]">Total Paid (Sample)</span>
                <span className="font-semibold text-[#0B1F3A] tabular-nums">
                  {formatInr(confirmedBooking.totalInr)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-end">
              <button
                type="button"
                onClick={closeCheckout}
                className="px-5 py-2.5 rounded-lg glass-subtle text-sm font-medium text-[#0B1F3A] hover:bg-white/80"
              >
                Continue Exploring
              </button>
              <button
                type="button"
                onClick={() => {
                  closeCheckout();
                  navigate('/profile');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold"
              >
                View in My Trips
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="p-6 space-y-6" noValidate>
            {/* Trip Summary */}
            <div className="rounded-xl glass-subtle p-4 space-y-1.5">
              <p className="text-base font-semibold text-[#0B1F3A]">
                {checkoutDraft.title}
              </p>
              <p className="text-sm text-[#475569]">{checkoutDraft.subtitle}</p>
              <p className="text-xs text-[#64748B] tabular-nums">
                {formatShortDate(checkoutDraft.travelDate)} · {checkoutDraft.guestsSummary}
              </p>
            </div>

            {!user && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-white/55 border border-white/80 text-xs text-[#475569]">
                <span>Sign in with Google to save this itinerary to your cloud account.</span>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="font-semibold text-[#0F766E] hover:text-[#0B1F3A]"
                >
                  Sign in with Google
                </button>
              </div>
            )}

            {/* Traveller Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#0B1F3A]">
                Primary Traveller Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Full Name (as per government ID)
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full h-11 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
                  />
                  {fieldErrors.name && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
                  />
                  {fieldErrors.email && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    placeholder="+91 98201 44510"
                    className="w-full h-11 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
                  />
                  {fieldErrors.phone && (
                    <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-notes"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    Special Requests (optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                    placeholder="Window seat, early check-in, vegetarian meal..."
                    className="w-full h-11 px-3 rounded-lg glass-input text-sm text-[#0B1F3A]"
                  />
                </div>
              </div>
            </div>

            {/* Promo Code & Fare Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/60">
              <div>
                <label
                  htmlFor="checkout-promo"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  Promo Code (try WAYORAFIRST)
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code"
                    className="flex-1 h-10 px-3 rounded-lg glass-input text-sm uppercase text-[#0B1F3A]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 h-10 rounded-lg glass-chip hover:bg-white text-xs font-semibold text-[#0B1F3A]"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p role="alert" className="text-xs text-[#B91C1C] mt-1.5">
                    {promoError}
                  </p>
                )}
                {appliedPromo && (
                  <p className="text-xs text-[#15803D] mt-1.5">
                    Applied {appliedPromo} — saved {formatInr(discountInr)}
                  </p>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#475569]">
                  <span>Base fare</span>
                  <span className="tabular-nums">{formatInr(checkoutDraft.baseAmountInr)}</span>
                </div>
                {discountInr > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Promo discount ({appliedPromo})</span>
                    <span className="tabular-nums">-{formatInr(discountInr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#475569]">
                  <span>Taxes & convenience fees (12%)</span>
                  <span className="tabular-nums">{formatInr(taxesInr)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-white/60 text-base font-semibold text-[#0B1F3A]">
                  <span>Total Amount</span>
                  <span className="tabular-nums">{formatInr(totalInr)}</span>
                </div>
              </div>
            </div>

            {submitError && (
              <p
                role="alert"
                className="text-sm text-[#B91C1C] bg-[#FEF2F2]/90 border border-[#FECACA] rounded-lg px-3.5 py-2.5"
              >
                {submitError}
              </p>
            )}

            <div className="flex items-start gap-2.5 text-xs text-[#475569] glass-subtle rounded-xl p-3">
              <Info className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Demonstration checkout: submitting saves a sample booking to{' '}
                {user ? 'your Cloud Firestore profile' : 'your local browser storage'}{' '}
                without processing any real payment or live airline/hotel reservation.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeCheckout}
                className="px-5 py-2.5 rounded-lg glass-subtle text-sm font-medium text-[#475569] hover:text-[#0B1F3A] hover:bg-white/80"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(13,148,136,0.28)] transition-all disabled:opacity-60"
              >
                {isSubmitting ? 'Saving Booking…' : 'Confirm Sample Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
