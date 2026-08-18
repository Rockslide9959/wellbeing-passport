# Wellbeing Passport

Wellbeing Passport is a mobile-friendly web application that digitizes a hospital employee
wellbeing tracker. Employees complete published wellbeing activities across six wellbeing
categories and watch their digital "passport" fill in as they go; administrators create and
manage activities, review participation, and get notified when an employee completes a passport.

> **Branding note:** "Wellbeing Passport" is a placeholder name and this project uses only
> original, tasteful placeholder branding. No hospital's real logos, trademarks, or copyrighted
> artwork are used. See "Replacing placeholder branding" below for how to swap in approved
> branding once it is available.

## Status

All 19 planned build phases are complete. Live at **https://wellbeing-passport-rockslide.web.app**.

### Features

- Employee-number authentication with role-based route protection (see "Authentication" below).
- Six fixed wellbeing categories, each with an original SVG icon (`src/features/categories`).
- Admins create, publish, cancel and archive activities, each tagged to a category and format,
  with a submission window that drives an employee-facing lifecycle label (upcoming / open for
  completion / closed / cancelled / completed).
- Employees self-report completions ("honest self-reporting"); a passport fills in 6 spots per
  category (36 total) and atomically rolls over to a fresh one the moment every category reaches
  6/6, all inside a single Firestore transaction (`src/features/passport/passportService.ts`).
- Admins get a live notification the instant an employee completes a passport
  (`src/pages/AdminDashboardPage.tsx`, `src/pages/admin/NotificationsPage.tsx`), and can issue an
  audited correction for an accidental completion.
- A visual "puzzle passport" — a 6x6 jigsaw grid, one column per category — fills in with that
  category's color as spots are earned (`src/features/passport/PuzzlePassport.tsx`), alongside an
  accessible text/number progress list for screen readers.
- Role-aware navigation: a bottom tab bar on mobile, a top bar on desktop
  (`src/components/nav`).

## Technology stack

- React + TypeScript (strict mode) + Vite
- Firebase Authentication, Cloud Firestore, Firebase Hosting (Spark/free plan)
- Firestore Security Rules & indexes
- React Router
- Vitest + React Testing Library
- Firebase Local Emulator Suite + `@firebase/rules-unit-testing`

## Local development

```bash
npm install
cp .env.example .env.local   # fill in Firebase web app config
npm run dev                  # http://localhost:5173
```

Other scripts:

```bash
npm run typecheck       # tsc -b, no emit
npm run lint             # oxlint
npm run build            # production build to dist/
```

## Testing

Three layers, each with its own script:

```bash
npm run test             # unit tests (Vitest + React Testing Library) — no emulator needed
npm run test:rules       # Firestore security-rules tests, against the Firestore emulator
npm run emulators:test   # unit tests run once more, this time inside a full emulator session
```

- **Unit tests** (`npm run test`) cover pure logic (passport completion outcome, employee-number
  normalization, event lifecycle state, the jigsaw puzzle path generator) and route protection
  (`src/App.test.tsx` — unauthenticated/employee/admin access to protected and admin-only routes,
  with Firebase mocked out entirely).
- **Rules tests** (`npm run test:rules`) exercise `firestore.rules` directly against the Firestore
  emulator via `@firebase/rules-unit-testing` (`test/firestore.rules.test.ts`) — no application
  code involved. This is what actually proves the security rules do what they claim, including the
  exact-delta passport update validation (an employee can only ever move one category by +1 per
  write; an admin correction only by -1). This file is excluded from the plain `npm run test` run
  (see `vite.config.ts`) since it needs a live emulator; it has its own Vitest config
  (`vitest.rules.config.ts`) and its own npm script that starts the emulator first.

### Using the Firebase Local Emulator Suite manually

For interactive testing (registering test accounts, promoting one to admin, exercising the
completion/rollover flow) without touching the live Firebase project:

```bash
npm run emulators   # starts Auth + Firestore + Hosting emulators, UI at http://127.0.0.1:4000
```

Then set `VITE_USE_FIREBASE_EMULATORS=true` in `.env.local` and start `npm run dev` in another
terminal. **Remember to set it back to `false` afterwards** — the live app must not accidentally
point at the emulator. To promote a test account to admin in the emulator, edit its `users`
document's `role` field to `"admin"` directly in the Emulator UI's Firestore data browser
(`http://127.0.0.1:4000/firestore`) — this bypasses security rules, which is expected for a local
dev tool.

## Deployment

This project deploys **manually only** — there is no GitHub Actions auto-deploy. (The official
`firebase init hosting:github` wizard needs an interactive terminal for some of its setup steps,
which wasn't available in the environment this project was built in; manual deployment was chosen
instead rather than working around that with less-supported tooling.)

To deploy:

```bash
npm run deploy          # builds and deploys Hosting
npm run deploy:rules    # deploys Firestore rules + indexes (run separately, when they change)
```

## Data policy

This repository uses **test data only**. Real employee information must never be committed to
source control.

## Authentication

Employees register and log in with an **employee number**, not an email address. Firebase
Authentication's Email/Password provider requires an email under the hood, so the app derives a
deterministic, internal-only auth email from the normalized employee number
(`src/lib/employeeAuth.ts`). That internal email is never shown in the UI — it exists purely so
the Firebase Auth SDK has something email-shaped to work with.

- Normalization: trim whitespace, uppercase (e.g. `"  emp-1234 "` → `"EMP-1234"`).
- Validation: 4-20 characters, letters/digits/hyphens only.
- Derived auth email: `{employeeNumber.toLowerCase()}@employees.wellbeing-passport.internal`.

Public registration always creates a Firestore `users/{uid}` profile with `role: "employee"` —
there is no client-side path to create an admin account. Firestore rules additionally enforce this
server-side (see `firestore.rules`): the `role`, `employeeNumber` and `uid` fields are immutable
from the client once a profile is created.

### First administrator setup

There is no self-service way to become an administrator, by design. The very first admin account
must be created manually, once, directly against Firebase — **never commit real admin credentials
to this repository or paste them into chat with an AI assistant.**

1. **Pick an employee number for the admin account**, e.g. `ADMIN-0001`, and a strong password.
   Compute the internal auth email yourself using the formula above, e.g. for `ADMIN-0001` that's
   `admin-0001@employees.wellbeing-passport.internal`.
2. **Firebase Console → Authentication → Users → Add user.** Enter that derived email and the
   password you chose. Click "Add user" and copy the generated **UID**.
3. **Firebase Console → Firestore Database → Data → `users` collection → Add document.** Set the
   document ID to the UID from step 2, and add these fields:
   - `uid` (string) — the same UID
   - `fullName` (string) — the administrator's name
   - `employeeNumber` (string) — the normalized employee number, e.g. `ADMIN-0001`
   - `role` (string) — `admin`
   - `createdAt` (timestamp) — current date/time
4. Log in to the app with the employee number and password from step 1. You should land on the
   employee dashboard with admin routes (e.g. `/admin`) now accessible.

This bypasses the public registration form entirely, which is why it's the only way an `admin`
role can ever be created — normal registration and Firestore rules both hard-block it.

## Data model

Six Firestore collections, all under `firestore.rules`' default-deny (every collection not listed
below is unreadable/unwritable):

| Collection | Document ID | Purpose |
| --- | --- | --- |
| `users` | Firebase Auth UID | Profile: `uid`, `fullName`, `employeeNumber`, `role` (`employee`\|`admin`), `createdAt`. `role`/`employeeNumber`/`uid` are immutable from the client after creation. |
| `events` | auto-generated | A wellbeing activity: `title`, `description`, `category`, `format`, `eventStart`/`eventEnd`, `submissionOpensAt`/`submissionClosesAt`, optional `location`/`onlineLink`/`instructions`, `status` (`draft`\|`published`\|`cancelled`\|`archived`), `createdBy`, `createdAt`, `updatedAt`. Never deleted — archived instead. |
| `completions` | `{employeeUid}_{eventId}` | An immutable record that an employee completed an activity: identity + event snapshot fields, `completedAt`, `countsTowardPassport`, `passportId`, `slotNumber`, `correction` (null unless admin-corrected). The deterministic ID is what makes a duplicate completion attempt a rules-rejected *update* instead of a second create — see `passportService.ts`. |
| `passportCounters` | employee UID | Tracks `activePassportNumber` for that employee. Firestore transactions can only `get()` known paths (no arbitrary queries), which is why this exists instead of a field on `users`. |
| `passports` | `{employeeUid}_{passportNumber}` | `employeeUid`, `passportNumber`, `status` (`active`\|`completed`), `categoryProgress` (map of all 6 category IDs to 0-6), `overallProgress` (sum, 0-36), `startedAt`, `completedAt`, `createdAt`. Never deleted — a completed passport is permanent history. |
| `notifications` | `passport_{passportId}` | Written by the completing employee's own client, in the same transaction as the passport rollover, purely so admins get a live feed (`type: "passport-completed"`, employee identity, `passportId`/`passportNumber`, `completedAt`). Admin-read-only; a convenience/awareness layer, not a source of truth — admins can always verify against `completions`/`passports` directly. |

### Composite indexes (`firestore.indexes.json`)

| Collection | Fields | Powers |
| --- | --- | --- |
| `events` | `status` ASC, `eventStart` DESC | The employee-facing activities list (published/cancelled activities, newest first). |
| `passports` | `employeeUid` ASC, `status` ASC | Finding an employee's one active passport. |
| `passports` | `employeeUid` ASC, `status` ASC, `passportNumber` DESC | An employee's completed passport history, newest first. |
| `completions` | `employeeUid` ASC, `completedAt` DESC | An employee's completion history, newest first. |

## Replacing placeholder branding

Everything visual in this project — the app name, the six category colors/icons, the puzzle
passport design — is original placeholder work, not a real hospital's branding. To swap in
approved branding later:

- **Name**: update the string in `index.html`'s `<title>` and the "Wellbeing Passport" heading
  text used across the app (a project-wide search for `Wellbeing Passport` finds every spot).
- **Category colors**: `WELLBEING_CATEGORIES` in `src/types/category.ts` — one `color`/`colorText`
  pair per category, used everywhere (badges, nav, the puzzle passport) via `getWellbeingCategory`.
- **Category icons**: `src/features/categories/icons.tsx` — one small inline SVG component per
  category; swap the `<svg>` contents, keep the same export names.
- **Favicon**: `public/favicon.svg`, an original placeholder mark — replace with an approved logo
  and update the `<link rel="icon">` in `index.html` if the file type changes.

## Known limitations

- **Password reset**: because accounts aren't tied to a real, deliverable email address,
  Firebase's self-service "forgot password" email flow cannot reach employees. The in-app "Forgot
  password" page explains this and directs employees to contact an administrator. Fixing this
  properly would need a backend (e.g. a Cloud Function using the Admin SDK) that the Spark-plan/
  no-paid-services constraint for this project intentionally rules out.
- **Corrections after passport rollover**: an admin can reverse an accidental completion (freeing
  up the category slot) only while that completion's passport is still active. If the passport has
  already filled up and rolled over to a new one by the time the correction is made, the correction
  is still recorded for audit purposes (`completions.{id}.correction`), but the already-completed
  passport itself is not retroactively reopened or renumbered — see `correctCompletion` in
  `src/features/passport/passportService.ts`.
- **No auto-deploy**: deploys are manual only (`npm run deploy` / `npm run deploy:rules`) — see
  "Deployment" above for why.
- **Single JS bundle**: the production build is one ~245KB gzipped JS chunk (no route-based code
  splitting yet); fine at this scale, worth revisiting if the app grows substantially.
