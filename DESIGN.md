# WAYORA Design System

**Tagline:** The world, one journey away.  
**Design Direction:** Quiet Luxury + Liquid Frosted Glass  
**Visual Signature:** Translucent frosted glass panels (`backdrop-filter: blur(...) saturate(...)`) floating above a soft, atmospheric coastal-light canvas (`#EDF4F8` with diffused lagoon-teal, sky-blue, and warm-sand ambient gradients), paired with crisp specular white borders, deep maritime navy typography (`#0B1F3A`), and a disciplined lagoon-teal primary action accent (`#0D9488`).

---

## 1. Brand Identity & Tone

- **Audience:** Indian travellers, families, couples, and solo explorers booking domestic and international journeys.
- **Personality:** Trustworthy, adventurous, calm, luminous, and welcoming.
- **Copywriting:** Plain, concrete human language. Never use hype, fake countdown timers, or unverified real-time availability claims. Sample schedules and fares are transparently labeled as planning demonstrations.

---

## 2. Color & Liquid Glass Surface Palette

| Role | Token / Class | Value | Usage |
| --- | --- | --- | --- |
| Atmospheric Canvas | `--color-canvas` | `#EDF4F8` + radial ambient fields | Fixed layered backdrop refracted behind frosted cards |
| Primary Frosted Panel | `.glass-panel` | `rgba(255,255,255,0.78 -> 0.60)`, `blur(28px) saturate(175%)` | Hero booking widget, search strips, account header |
| Frosted Result Card | `.glass-card` | `rgba(255,255,255,0.74 -> 0.56)`, `blur(20px) saturate(160%)` | Destination cards, flights, hotels, packages, reviews |
| Frosted Sticky Nav | `.glass-nav` | `rgba(255,255,255,0.72)`, `blur(22px) saturate(165%)` | Sticky header bar |
| Frosted Modal Sheet | `.glass-modal` | `rgba(255,255,255,0.90 -> 0.80)`, `blur(32px) saturate(180%)` | Checkout, Google Auth modal, itinerary modal, filter drawers |
| Specular Glass Edge | Border + inset highlight | `1px solid rgba(255,255,255,0.82–0.94)` + `inset 0 1px 0 white` | Crisp liquid top-edge catchlight on every surface |
| Translucent Input | `.glass-input` | `rgba(255,255,255,0.66)` (`0.92` on focus) | Form inputs, selects, date pickers |
| Primary Ink | `--color-navy` | `#0B1F3A` | Headings, primary prices, route codes, active nav ($\ge 7:1$ contrast on frost) |
| Secondary Ink | `--color-slate-ink` | `#475569` | Body prose, descriptions, form labels |
| Muted Ink | `--color-muted-ink` | `#64748B` | Captions, metadata separators, helper copy |
| Primary Accent | `--color-teal-primary` | `#0D9488` | Primary CTAs, active radio/checkboxes, selected tabs |
| Accent Hover | `--color-teal-hover` | `#0F766E` | Hover/active state on primary CTA buttons |
| Semantic Success | `--status-success` | `#15803D` | Confirmed bookings, refundable labels |
| Semantic Error | `--status-error` | `#B91C1C` | Form validation errors, cancellation notices |

---

## 3. Typography

- **Display Font:** `Fraunces` (Optical-sized editorial serif, weights 500, 600) — used for brand wordmark, hero display headline, and major section titles.
- **UI & Body Font:** `Plus Jakarta Sans` (Weights 400, 500, 600, 700) — used for navigation, search forms, cards, body prose, and pricing.
- **Type Scale:**
  - Hero Display: `clamp(2.25rem, 4.2vw, 3.6rem)`, line-height `1.08`, `text-wrap: balance`
  - Section Heading: `1.5rem` – `2rem` (`24px`–`32px`), weight `600`, tight tracking
  - Card Title: `1.125rem` (`18px`), weight `600`
  - Body Copy: `0.9375rem` – `1rem` (`15px`–`16px`), line-height `1.6`
  - Metadata & Labels: `0.75rem` – `0.8125rem` (`12px`–`13px`), unboxed with `·` separators
- **Numerals:** All INR prices (`₹`), flight durations, departure/arrival times, and counts use `font-variant-numeric: tabular-nums`.

---

## 4. Spacing Scale & Layout Geometry

- **Base Grid:** `4px` unit (`4, 8, 12, 16, 24, 32, 48, 64, 96`).
- **Max Content Width:** `1280px` (`max-w-7xl`) centered with `px-4 sm:px-6 lg:px-8` horizontal padding.
- **Section Rhythm:** `64px`–`80px` vertical spacing between homepage sections; `24px`–`32px` grid gaps (`gap-6` to `gap-8`).
- **Spatial Math:** Container padding is always $\ge$ inner child spacing. Button horizontal padding is $\approx 2\times$ vertical padding (`px-5 py-2.5` or `px-6 py-3`).

---

## 5. Corner Radii & Layered Refraction

- **Nested Radius Rule:** $r_{\text{inner}} = r_{\text{outer}} - \text{padding}$.
  - Main Booking Panel / Feature Modals: `rounded-2xl` (`16px`)
  - Result Cards & Destination Cards: `rounded-xl` (`12px`)
  - Inputs, Selects, Buttons, Thumbnails: `rounded-lg` (`8px`)
- **Refraction Discipline:**
  - Frosted panels sit over atmospheric gradients or hero photography so blur and saturation are genuinely visible without sacrificing ink legibility.
  - Specular top-edge inset highlights (`inset 0 1px 0 rgba(255,255,255,0.9)`) and translucent white borders (`rgba(255,255,255,0.82)`) replace heavy opaque borders.
  - Inner trays (`.glass-subtle`) and segmented tracks (`.glass-track`) stay lighter and flatter so hierarchy remains calm and scannable.

---

## 6. Component Guidelines & Zero-Pill Rule

1. **Top Navigation Bar:** Strict 3-zone single-row contract over `.glass-nav`:
   - Left: `WAYORA` wordmark with horizon-compass emblem
   - Center: `Flights`, `Hotels`, `Holidays`, `Trains`, `Buses` (single-line text links with subtle underline active indicator)
   - Right: `Sign in` (or authenticated `Profile` glass chip) + mobile drawer toggle on `< md` viewports.
2. **Zero-Pill Metadata:** Flight stops (`Non-stop · 2h 15m`), hotel amenities (`Wi-Fi · Pool · Breakfast`), and package durations (`5 Nights · 6 Days`) render as clean inline text separated by middots (`·`), never wrapped in colored capsule pills.
3. **Interactive Filter Tabs:** Segmented controls (`Domestic India` | `International`, `Flights` | `Hotels` | `Holiday Packages`) are real `<button>` elements inside `.glass-track` containers with bright frosted active surface states.
4. **Media Scrims:** Text placed over destination imagery always sits over a measured bottom gradient scrim (`from-[#0B1F3A]/85 via-[#0B1F3A]/30 to-transparent`) for $\ge 4.5:1$ contrast.

---

## 7. Interaction States & Motion

- **Focus:** `2px solid #0D9488` with `2px` offset (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]`).
- **Transitions:** `150ms`–`200ms` using `cubic-bezier(0.16, 1, 0.3, 1)` on compositor-only properties (`transform`, `opacity`, `background-color`, `border-color`, `box-shadow`).
- **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` by disabling transforms and shortening transitions.
- **Required States:** Every search, booking, and auth surface includes deterministic Loading, Empty, Validation Error, and Confirmation/Success states.

---

## 8. Responsive Breakpoints

- **Mobile (`< 768px`):** Single-column layout, 44px+ touch targets, frosted slide-over mobile nav drawer, collapsible frosted filter drawer on search pages, zero horizontal overflow.
- **Tablet (`768px` – `1023px`):** 2-column destination/package grids, stacked or compact booking bar.
- **Desktop (`1024px` – `1440px+`):** Full horizontal booking bar overlapping hero photography with frosted refraction, sticky filter sidebar + fluid result column on search pages, 3–4 column discovery grids.
