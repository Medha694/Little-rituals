# Security Specification — Little Rituals

## 1. Data Invariants
1. Every `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the verified authenticated owner whose `request.auth.uid == userId`.
2. Every `Habit` document at `/users/{userId}/habits/{habitId}` must belong to an existing parent `UserProfile` (`exists(/databases/$(database)/documents/users/$(userId))`), have `ownerId == request.auth.uid`, and `id == habitId`.
3. Every `DailyLog` document at `/users/{userId}/dailyLogs/{dateKey}` must belong to an existing parent `UserProfile`, have `ownerId == request.auth.uid`, `dateKey == dateKey` matching `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`, and a bounded `completedHabitIds` array (`<= 50`).
4. Server timestamps (`createdAt == request.time` on create; `updatedAt == request.time` on create and update) are strictly enforced; `createdAt`, `uid`, `ownerId`, and `id` are immutable after creation.
5. No shadow/unlisted keys are permitted on any write (`keys().hasAll(...) && keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).

## 2. Dirty Dozen Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Read**: Read `/users/u1/habits/h1` when `request.auth == null`.
2. **Cross-User Read**: Signed-in user `u2` reads `/users/u1/habits/h1`.
3. **Unverified Email Write**: User `u1` with `email_verified: false` creates `/users/u1`.
4. **Identity Spoofing on Create**: User `u1` creates `/users/u1/habits/h1` with `ownerId: "u2"`.
5. **Shadow Field Injection**: User `u1` creates `/users/u1/habits/h1` with an extra key `isAdmin: true`.
6. **ID Poisoning**: User `u1` writes to `/users/u1/habits/bad$id!@#` or a 200-char ID.
7. **Orphaned Subcollection Write**: User `u1` creates `/users/u1/habits/h1` before `/users/u1` exists.
8. **Client-Forged Timestamp**: User `u1` creates `/users/u1/habits/h1` with a past `createdAt` instead of `request.time`.
9. **Immutable Field Mutation**: User `u1` updates `ownerId` or `createdAt` on `/users/u1/habits/h1`.
10. **Oversized String / DoW**: User `u1` sets `title` to 500 characters or `note` to 2,000 characters.
11. **Unbounded Array / Type Poisoning**: User `u1` sets `completedHabitIds` to 51 items or puts a number `[123]` at index 0.
12. **Blanket Collection List**: User `u2` lists `/users/u1/dailyLogs` without matching `userId`.
