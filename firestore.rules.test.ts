/**
 * Phase 0 TDD Specification: Dirty Dozen Adversarial Security Tests
 * Evaluates expected PERMISSION_DENIED outcomes against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  payload: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Story Create',
    collection: 'stories/bad-1',
    operation: 'create',
    payload: { title: 'Unauthorized news', isPublished: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Non-Admin Story Create',
    collection: 'stories/unverified-1',
    operation: 'create',
    payload: { email_verified: false, email: 'unverified-editor@example.test' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins/attacker-uid',
    operation: 'create',
    payload: { uid: 'attacker-uid', displayName: 'Attacker', role: 'admin' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Story Create',
    collection: 'stories/shadow-1',
    operation: 'create',
    payload: { id: 'shadow-1', title: 'Valid Title', isSuperAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Event Update',
    collection: 'events/town-hall',
    operation: 'update',
    payload: { title: 'Updated Town Hall', ghostFlag: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning Attack',
    collection: 'events/bad$id_poison',
    operation: 'create',
    payload: { id: 'bad$id_poison', title: 'Poison Event' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery on Story Create',
    collection: 'stories/time-1',
    operation: 'create',
    payload: { id: 'time-1', createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable authorUid Tampering on Update',
    collection: 'stories/accra-step-free-routes',
    operation: 'update',
    payload: { authorUid: 'other-user-uid' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized Title String Attack',
    collection: 'stories/big-1',
    operation: 'create',
    payload: { id: 'big-1', title: 'A'.repeat(5000) },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unfiltered Draft List Query',
    collection: 'drafts',
    operation: 'list',
    payload: { filter: 'none' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Barrier Report Resolved Bypass on Create',
    collection: 'barrierReports/bar-bypass',
    operation: 'create',
    payload: { id: 'bar-bypass', location: 'Accra', details: 'Blocked', status: 'resolved' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unpublished Story Public Read Attempt',
    collection: 'stories/unpublished-1',
    operation: 'get',
    payload: { isPublished: false },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
