/**
 * Phase 0 Rules Verification Spec for WomenSafe Firestore Security Rules
 * Verifies the "Dirty Dozen" adversarial payloads against expected PERMISSION_DENIED behavior.
 */

export const dirtyDozenCases = [
  { name: 'Unauthenticated Profile Read', path: '/users/user123', operation: 'get', auth: null, expect: 'PERMISSION_DENIED' },
  { name: 'Cross-User PII Snooping', path: '/users/userB', operation: 'get', auth: { uid: 'userA', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Unverified Email Spoof', path: '/users/userA', operation: 'create', auth: { uid: 'userA', email_verified: false }, expect: 'PERMISSION_DENIED' },
  { name: 'Shadow Field Injection', path: '/users/userA', operation: 'create', auth: { uid: 'userA', email_verified: true }, payload: { isAdmin: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Identity Spoofing on Create', path: '/users/userA', operation: 'create', auth: { uid: 'userA', email_verified: true }, payload: { uid: 'userB' }, expect: 'PERMISSION_DENIED' },
  { name: 'Client-Forged Timestamp', path: '/users/userA', operation: 'create', auth: { uid: 'userA', email_verified: true }, payload: { createdAt: '2020-01-01T00:00:00Z' }, expect: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning Attack', path: '/users/userA/contacts/bad$id..123', operation: 'create', auth: { uid: 'userA', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Orphaned Subcollection Write', path: '/users/userA/contacts/c1', operation: 'create', auth: { uid: 'userA', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { name: 'Oversized String DoS', path: '/users/userA/sosHistory/a1', operation: 'create', auth: { uid: 'userA', email_verified: true }, payload: { messageLength: 10000 }, expect: 'PERMISSION_DENIED' },
  { name: 'Phone Regex Bypass', path: '/users/userA/contacts/c1', operation: 'create', auth: { uid: 'userA', email_verified: true }, payload: { phone: '<script>alert(1)</script>' }, expect: 'PERMISSION_DENIED' },
  { name: 'Terminal State Bypass', path: '/users/userA/sosHistory/a1', operation: 'update', auth: { uid: 'userA', email_verified: true }, existing: { status: 'resolved' }, payload: { status: 'prepared' }, expect: 'PERMISSION_DENIED' },
  { name: 'Blanket List Scraping', path: '/users/userB/contacts', operation: 'list', auth: { uid: 'userA', email_verified: true }, expect: 'PERMISSION_DENIED' },
];
