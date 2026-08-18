# Wellbeing Passport

Wellbeing Passport is a mobile-friendly web application that digitizes a hospital employee
wellbeing tracker. Employees complete published wellbeing activities across six wellbeing
categories and watch their digital "passport" fill in as they go; administrators create and
manage activities, review participation, and get notified when an employee completes a passport.

> **Branding note:** "Wellbeing Passport" is a placeholder name and this project uses only
> original, tasteful placeholder branding. No hospital's real logos, trademarks, or copyrighted
> artwork are used. See the "Replacing placeholder branding" section (added in later phases) for
> how to swap in approved branding once it is available.

## Status

This project is under active development, built in phases. See the in-progress feature list
below; a full phase-by-phase history lives in the git log.

Further documentation (local setup, testing, full data model) will be filled out in this README
as later phases land.

## Technology stack

- React + TypeScript (strict mode) + Vite
- Firebase Authentication, Cloud Firestore, Firebase Hosting (Spark/free plan)
- Firestore Security Rules & indexes
- React Router
- Vitest + React Testing Library
- Firebase Local Emulator Suite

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

**Known limitation:** because accounts aren't tied to a real, deliverable email address,
Firebase's self-service "forgot password" email flow cannot reach employees. The in-app "Forgot
password" page explains this and directs employees to contact an administrator. Fixing this
properly would need a backend (e.g. a Cloud Function using the Admin SDK) that Spark-plan/no-paid
-services constraints for this project intentionally rule out.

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
