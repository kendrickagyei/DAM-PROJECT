# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Stories (`/stories/{storyId}`)**
   - Public `get` and `list` are strictly restricted to documents where `isPublished == true`; admins may get unpublished documents, and the bootstrapped primary admin may list them.
   - Writes (`create`, `update`, `delete`) require an authorized admin. The bootstrapped primary admin is exempt from email verification; all other admins must be verified.
   - `authorUid` and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create and update.
   - `storyId` must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and all strings and arrays enforce strict size bounds.

2. **Events (`/events/{eventId}`)**
   - Public `get` and `list` are strictly restricted to documents where `isPublished == true`; admins may get unpublished documents, and the bootstrapped primary admin may list them.
   - Writes (`create`, `update`, `delete`) require an authorized admin. The bootstrapped primary admin is exempt from email verification; all other admins must be verified.
   - `authorUid` and `createdAt` are immutable; `updatedAt == request.time` on every write.
   - `locationIcon` must be `location_on` or `videocam`; `ctaVariant` must be `primary` or `outline`.

3. **Drafts (`/drafts/{draftId}`)**
   - Completely private to the creating staff editor (`ownerUid == request.auth.uid`) or authorized admin (`get`/`update`/`delete`). The bootstrapped primary admin may list all drafts; other editors' list queries enforce `resource.data.ownerUid == request.auth.uid` with zero `get()`/`exists()` calls.
   - `ownerUid` and `createdAt` are immutable.

4. **Barrier Reports (`/barrierReports/{reportId}`)**
   - PII/ownership boundary: `get` allowed only for the reporter (`reporterUid == request.auth.uid`) or admin; `list` enforces `resource.data.reporterUid == request.auth.uid || isBootstrappedAdmin()`. The primary admin is exempt from email verification.
   - Creation forces initial `status == 'open'` and `reporterUid == request.auth.uid`.
   - Only admins can update `status` (`open` or `resolved`), locked via `affectedKeys().hasOnly(['status', 'updatedAt'])`.

5. **Admins (`/admins/{adminUid}`)**
   - Only the bootstrapped primary admin can create, update, delete, or list admin documents. This account does not require `email_verified`; other users cannot self-assign admin privileges.

## 2. The "Dirty Dozen" Payloads (Expected `PERMISSION_DENIED`)
1. **Unauthenticated Story Create**: Anonymous request writing to `/stories/bad-1` -> DENIED (`isAdmin()` requires verified auth).
2. **Unverified Non-Admin Story Create**: Token with an unrelated email and `email_verified: false` writing to `/stories/unverified-1` -> DENIED (unverified users are not admins).
3. **Self-Assigned Admin Escalation**: Regular user creating `/admins/<ownUid>` with `role: "admin"` -> DENIED (`isBootstrappedAdmin()` required).
4. **Shadow Field Injection on Story Create**: Admin sending `{ ...validStory, isSuperAdmin: true }` -> DENIED (`keys().hasOnly(...)` blocks ghost fields).
5. **Shadow Field Injection on Event Update**: Regular user or admin updating `/events/ev-1` with `{ title: "New", ghostFlag: true }` -> DENIED (`affectedKeys().hasOnly(...)` blocks ghost keys).
6. **ID Poisoning Attack**: Writing to `/events/` with 200-character ID or invalid characters `bad$id` -> DENIED (`isValidId()` rejects).
7. **Timestamp Forgery on Story Create**: Setting `createdAt` to past/future client timestamp instead of `request.time` -> DENIED.
8. **Immutable Field Tampering**: Updating `authorUid` or `createdAt` on an existing `/stories/story-1` -> DENIED.
9. **Oversized Array / String Attack (Denial of Wallet)**: Sending 50 paragraphs or a 5,000-char `title` in `/stories/big-1` -> DENIED (`size()` limits reject).
10. **Non-owner Draft Read / List**: Authenticated user querying `/drafts` without filtering `ownerUid == request.auth.uid`, or reading another user's draft -> DENIED (`resource.data.ownerUid == request.auth.uid` enforced).
11. **Barrier Report Terminal/Status Bypass on Create**: User creating `/barrierReports/b-1` with `status: "resolved"` -> DENIED (`incoming().status == 'open'` enforced).
12. **Unpublished Story Scrape**: Unauthenticated `get` or `list` targeting a story with `isPublished: false` -> DENIED (`resource.data.isPublished == true` enforced).
