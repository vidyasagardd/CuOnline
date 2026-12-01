/**
 * Payload-First Security Rules Test Matrix (Phase 0 TDD)
 * Documents the 12 adversarial Dirty Dozen payloads verified against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated blog create',
    operation: 'create',
    path: '/blogs/test-post',
    auth: null,
    payload: { title: 'Test Post', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-admin authenticated blog create',
    operation: 'create',
    path: '/blogs/test-post',
    auth: { uid: 'user123', email: 'visitor@example.com', email_verified: true },
    payload: { title: 'Unauthorized Post', status: 'published', authorUid: 'user123' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email spoofing without email_verified',
    operation: 'create',
    path: '/blogs/spoof-post',
    auth: { uid: 'spoof1', email: 'mrvidhya11@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Post', status: 'published', authorUid: 'spoof1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow ghost field injection',
    operation: 'create',
    path: '/blogs/shadow-post',
    auth: { uid: 'owner1', email: 'mrvidhya11@gmail.com', email_verified: true },
    payload: { title: 'Valid Title', status: 'published', ghostField: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Invalid document ID characters',
    operation: 'create',
    path: '/blogs/invalid slug with spaces!',
    auth: { uid: 'owner1', email: 'mrvidhya11@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Spoofed authorUid on create',
    operation: 'create',
    path: '/blogs/spoof-author',
    auth: { uid: 'owner1', email: 'mrvidhya11@gmail.com', email_verified: true },
    payload: { authorUid: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Forged createdAt timestamp',
    operation: 'create',
    path: '/blogs/forged-time',
    auth: { uid: 'owner1', email: 'mrvidhya11@gmail.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Mutating immutable createdAt on update',
    operation: 'update',
    path: '/blogs/existing-post',
    auth: { uid: 'owner1', email: 'mrvidhya11@gmail.com', email_verified: true },
    payload: { createdAt: '2026-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Invalid status enum value',
    operation: 'create',
    path: '/blogs/bad-status',
    auth: { uid: 'owner1', email: 'mrvidhya11@gmail.com', email_verified: true },
    payload: { status: 'archived' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Public reading scheduled/pending_review/draft blog post',
    operation: 'get',
    path: '/blogs/scheduled-secret',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unauthenticated category write',
    operation: 'create',
    path: '/categories/test-cat',
    auth: null,
    payload: { name: 'Hacked Category', slug: 'hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-assigned admin privilege escalation',
    operation: 'create',
    path: '/admins/attackerUid',
    auth: { uid: 'attackerUid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
