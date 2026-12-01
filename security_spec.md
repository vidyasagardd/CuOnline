# Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified path under `/databases/{database}/documents` is denied for all reads and writes.
2. **Public Blog Visibility Boundary**: Unauthenticated and non-admin visitors may ONLY `get` or `list` `/blogs/{blogId}` documents whose `status == 'published'`. Draft, pending_review, and scheduled posts remain strictly hidden from public queries and direct document reads.
3. **Verified Admin Write Gate**: Creating, updating, or deleting `/blogs/{blogId}`, `/categories/{categoryId}`, `/authors/{authorId}`, `/media/{mediaId}`, and `/settings/cms` requires an authenticated user with `request.auth.token.email_verified == true` who is either the primary owner (`mrvidhya11@gmail.com` or `vidyasagarchaurasiya38@gmail.com`) or listed in `/admins/{request.auth.uid}`.
4. **Path & Payload Hardening**: Every document ID must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars. Every string and array enforces explicit `.size()` bounds. `authorUid` must equal `request.auth.uid` on create and is immutable on update.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on create; `createdAt` is immutable on update and `updatedAt` must equal `request.time` on update.
6. **Admin Registry Isolation**: Regular users cannot self-assign `/admins/{uid}`. Only the verified primary owner can manage `/admins/{userId}`.

## 2. Dirty Dozen Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `create` on `/blogs/new-post` -> Rejected (`isSignedIn()`).
2. Signed-in non-admin user (`other@gmail.com`) `create` on `/blogs/new-post` -> Rejected (`isAdmin()`).
3. Unverified email spoofing (`email: 'mrvidhya11@gmail.com'`, `email_verified: false`) -> Rejected (`email_verified == true`).
4. Shadow/ghost field injection (`isFeatured: true`) on `/blogs/new-post` -> Rejected (`keys().hasOnly(...)`).
5. Oversized `blogId` (> 128 chars or containing spaces/slashes) -> Rejected (`isValidId(blogId)`).
6. Spoofed `authorUid` (`authorUid: 'another-uid'`) during create -> Rejected (`authorUid == request.auth.uid`).
7. Client-forged timestamp (`createdAt: Timestamp(2020-01-01)`) -> Rejected (`createdAt == request.time`).
8. Mutating immutable `createdAt` or `authorUid` during `update` -> Rejected.
9. Oversized `title` (> 180 chars) or invalid `status` (`"archived"`) -> Rejected.
10. Public `get` on `/blogs/scheduled-post` with `status == 'scheduled'` or `'pending_review'` or `'draft'` -> Rejected (`existing().status == 'published'`).
11. Unauthenticated `list` query without `status == 'published'` filter -> Rejected (`resource.data.status == 'published'`).
12. Self-assigning admin privilege via `create` on `/admins/{callerUid}` by non-owner -> Rejected (`isPrimaryOwner()`).
