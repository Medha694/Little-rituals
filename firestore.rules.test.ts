// Dirty Dozen Security Rules Verification Spec for Little Rituals
// Designed for @firebase/rules-unit-testing against firestore.rules

export const dirtyDozenCases = [
  { name: '01. Unauthenticated read on habit', path: '/users/u1/habits/h1', auth: null, op: 'get' },
  { name: '02. Cross-user read on habit', path: '/users/u1/habits/h1', auth: { uid: 'u2', email_verified: true }, op: 'get' },
  { name: '03. Unverified email profile create', path: '/users/u1', auth: { uid: 'u1', email_verified: false }, op: 'create' },
  { name: '04. Identity spoofing ownerId on habit create', path: '/users/u1/habits/h1', auth: { uid: 'u1', email_verified: true }, op: 'create', payload: { ownerId: 'u2' } },
  { name: '05. Shadow field injection isAdmin', path: '/users/u1/habits/h1', auth: { uid: 'u1', email_verified: true }, op: 'create', payload: { isAdmin: true } },
  { name: '06. ID poisoning invalid habitId', path: '/users/u1/habits/bad$id', auth: { uid: 'u1', email_verified: true }, op: 'create' },
  { name: '07. Orphaned subcollection habit without parent user', path: '/users/u1/habits/h1', auth: { uid: 'u1', email_verified: true }, op: 'create' },
  { name: '08. Client-forged createdAt timestamp', path: '/users/u1/habits/h1', auth: { uid: 'u1', email_verified: true }, op: 'create' },
  { name: '09. Immutable ownerId mutation on update', path: '/users/u1/habits/h1', auth: { uid: 'u1', email_verified: true }, op: 'update' },
  { name: '10. Oversized habit title (>80 chars)', path: '/users/u1/habits/h1', auth: { uid: 'u1', email_verified: true }, op: 'create' },
  { name: '11. Oversized or non-string completedHabitIds array', path: '/users/u1/dailyLogs/2026-12-16', auth: { uid: 'u1', email_verified: true }, op: 'create' },
  { name: '12. Cross-user collection list on dailyLogs', path: '/users/u1/dailyLogs', auth: { uid: 'u2', email_verified: true }, op: 'list' }
];
