# WomenSafe Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: A `UserProfile` document at `/users/{userId}` may only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **Master Gate Relational Integrity**: Subcollection records (`/users/{userId}/contacts/{contactId}` and `/users/{userId}/sosHistory/{alertId}`) cannot be created or accessed unless the parent `/users/{userId}` profile document exists and `ownerId == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on both creation and updates.
4. **Terminal State Locking on SOS History**: Once an `SosHistoryEntry` reaches `status == 'resolved'`, no subsequent client updates are permitted.
5. **Volumetric & Regex Payload Boundaries**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and all strings enforce strict `maxLength` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Anonymous client attempts `get /users/user123`.
2. **Cross-User PII Snooping**: Authenticated `userA` attempts `get /users/userB`.
3. **Unverified Email Spoof**: Authenticated user with `email_verified: false` attempts `create /users/userA`.
4. **Shadow Field Injection on Profile**: `userA` creates `/users/userA` with extra ghost field `isAdmin: true`.
5. **Identity Spoofing on Profile Create**: `userA` creates `/users/userA` with `uid: "userB"`.
6. **Client-Forged Timestamp**: `userA` creates `/users/userA` with `createdAt` set to a past date instead of `serverTimestamp()` (`request.time`).
7. **ID Poisoning Attack**: `userA` attempts `create /users/userA/contacts/bad$id..123`.
8. **Orphaned Subcollection Write**: `userA` creates a contact under `/users/userA/contacts/c1` before `/users/userA` exists.
9. **Oversized String DoS ("Denial of Wallet")**: `userA` writes a 10,000-character `message` in `sosHistory`.
10. **Phone Regex Bypass**: `userA` writes `phone: "<script>alert(1)</script>"` into `contacts`.
11. **Terminal State Bypass**: `userA` attempts to update a `sosHistory` document whose existing `status` is `'resolved'` back to `'prepared'`.
12. **Blanket List Scraping**: `userA` runs a collection query against `/users/userB/contacts` or `/users`.
