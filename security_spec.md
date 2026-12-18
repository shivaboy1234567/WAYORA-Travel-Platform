# WAYORA Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only Profile & PII Isolation (`/users/{userId}`)**: Only an authenticated, email-verified user whose `request.auth.uid == userId` may read, create, or update their profile document. No unauthenticated or cross-user reads (`get` or `list`) are allowed.
2. **Owner-Only Bookings (`/bookings/{bookingId}`)**: Every booking belongs to exactly one authenticated, email-verified user (`userId == request.auth.uid`). `list` queries enforce `resource.data.userId == request.auth.uid`.
3. **Terminal State Locking on Bookings**: Bookings start as `status: 'Confirmed'`, may transition only once to `status: 'Cancelled'`, and cannot be modified after reaching `'Cancelled'`. `userId`, `referenceCode`, and `createdAt` are immutable.
4. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on update.
5. **Write-Only Newsletter (`/newsletterSubscribers/{subscriberId}`)**: Anyone may create a valid subscription entry with a valid email and `createdAt == request.time`, but reads, lists, updates, and deletes are strictly denied to prevent email scraping.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Booking Create**: `{ userId: "victim-uid", ... }` by attacker UID.
2. **Shadow / Ghost Field on Profile Create**: `{ uid: auth.uid, ..., isAdmin: true }`.
3. **Unverified Email Write**: Creating `/bookings/{id}` when `request.auth.token.email_verified == false`.
4. **Oversized Document ID Poisoning**: Creating `/bookings/` + `"a".repeat(200)`.
5. **Unbounded Array Attack on Profile**: `{ ..., savedDestinationIds: [/* 51 items */] }`.
6. **Negative Fare Manipulation**: `{ ..., totalInr: -500 }`.
7. **Post-Cancellation Mutation**: Updating a booking whose existing `status == 'Cancelled'`.
8. **Immutable Field Tampering**: Updating `referenceCode` or `userId` on an existing booking.
9. **Client-Forged Timestamp**: `{ ..., createdAt: "2020-01-01T00:00:00Z" }` instead of `serverTimestamp()`.
10. **Cross-User PII Read**: `get(/users/otherUserId)` by authenticated non-owner.
11. **Unscoped List Query**: `list /bookings` without `where('userId', '==', auth.uid)`.
12. **Newsletter Scraping**: `list /newsletterSubscribers` or `get /newsletterSubscribers/{id}`.
