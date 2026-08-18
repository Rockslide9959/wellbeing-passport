import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import type { Firestore } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'

const __dirname = dirname(fileURLToPath(import.meta.url))

// @firebase/rules-unit-testing types RulesTestContext.firestore() as the
// legacy compat Firestore type, but at runtime it hands back the same modular
// client instance the v9 modular API (doc/setDoc/etc.) expects — see
// https://github.com/firebase/firebase-js-sdk/issues (public_types/index.d.ts
// docstring: "can be used with the client SDK APIs (v9 modular or v9 compat)").
function firestoreOf(context: RulesTestContext): Firestore {
  return context.firestore() as unknown as Firestore
}

// Exercises firestore.rules directly against the Firestore emulator — no
// application code involved. Run via `npm run test:rules` (starts the
// emulator first); running plain `npm run test` skips this file entirely
// (see vite.config.ts) since there's no emulator available then.

const PROJECT_ID = 'wellbeing-passport-rules-test'

const EMPLOYEE_UID = 'employee-1'
const OTHER_EMPLOYEE_UID = 'employee-2'
const ADMIN_UID = 'admin-1'

const emptyProgress = {
  physical: 0,
  'emotional-mental': 0,
  occupational: 0,
  intellectual: 0,
  financial: 0,
  'community-environmental': 0,
}

let testEnv: RulesTestEnvironment

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(resolve(__dirname, '../firestore.rules'), 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  })
})

afterEach(async () => {
  await testEnv.clearFirestore()
})

afterAll(async () => {
  await testEnv.cleanup()
})

async function seed(setup: (db: import('firebase/firestore').Firestore) => Promise<void>) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setup(firestoreOf(context))
  })
}

describe('users', () => {
  it('lets an employee create their own profile as role employee', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertSucceeds(
      setDoc(doc(db, 'users', EMPLOYEE_UID), {
        uid: EMPLOYEE_UID,
        fullName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        role: 'employee',
        createdAt: serverTimestamp(),
      }),
    )
  })

  it('blocks self-registration as admin', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertFails(
      setDoc(doc(db, 'users', EMPLOYEE_UID), {
        uid: EMPLOYEE_UID,
        fullName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        role: 'admin',
        createdAt: serverTimestamp(),
      }),
    )
  })

  it('blocks a client from changing their own role after creation', async () => {
    await seed(async (db) => {
      const { setDoc, doc } = await import('firebase/firestore')
      await setDoc(doc(db, 'users', EMPLOYEE_UID), {
        uid: EMPLOYEE_UID,
        fullName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        role: 'employee',
        createdAt: new Date(),
      })
    })
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(updateDoc(doc(db, 'users', EMPLOYEE_UID), { role: 'admin' }))
  })
})

describe('passports: create', () => {
  it('allows a fresh empty passport', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertSucceeds(
      setDoc(doc(db, 'passports', `${EMPLOYEE_UID}_1`), {
        employeeUid: EMPLOYEE_UID,
        passportNumber: 1,
        status: 'active',
        categoryProgress: emptyProgress,
        overallProgress: 0,
        startedAt: serverTimestamp(),
        completedAt: null,
        createdAt: serverTimestamp(),
      }),
    )
  })

  it('allows lazy creation with exactly one category already at 1', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertSucceeds(
      setDoc(doc(db, 'passports', `${EMPLOYEE_UID}_1`), {
        employeeUid: EMPLOYEE_UID,
        passportNumber: 1,
        status: 'active',
        categoryProgress: { ...emptyProgress, physical: 1 },
        overallProgress: 1,
        startedAt: serverTimestamp(),
        completedAt: null,
        createdAt: serverTimestamp(),
      }),
    )
  })

  it('rejects creation with two categories already filled', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertFails(
      setDoc(doc(db, 'passports', `${EMPLOYEE_UID}_1`), {
        employeeUid: EMPLOYEE_UID,
        passportNumber: 1,
        status: 'active',
        categoryProgress: { ...emptyProgress, physical: 1, financial: 1 },
        overallProgress: 2,
        startedAt: serverTimestamp(),
        completedAt: null,
        createdAt: serverTimestamp(),
      }),
    )
  })
})

describe('passports: update (delta validation)', () => {
  const passportId = `${EMPLOYEE_UID}_1`

  async function seedActivePassport(categoryProgress = emptyProgress, overallProgress = 0) {
    await seed(async (db) => {
      const { setDoc, doc } = await import('firebase/firestore')
      await setDoc(doc(db, 'passports', passportId), {
        employeeUid: EMPLOYEE_UID,
        passportNumber: 1,
        status: 'active',
        categoryProgress,
        overallProgress,
        startedAt: new Date(),
        completedAt: null,
        createdAt: new Date(),
      })
    })
  }

  it('lets the owning employee advance exactly one category by one', async () => {
    await seedActivePassport()
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertSucceeds(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 1 },
        overallProgress: 1,
      }),
    )
  })

  it('rejects an employee jumping a category by two in one write', async () => {
    await seedActivePassport()
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 2 },
        overallProgress: 2,
      }),
    )
  })

  it('rejects an employee advancing two different categories in one write', async () => {
    await seedActivePassport()
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 1, financial: 1 },
        overallProgress: 2,
      }),
    )
  })

  it('rejects an employee decreasing their own progress', async () => {
    await seedActivePassport({ ...emptyProgress, physical: 2 }, 2)
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 1 },
        overallProgress: 1,
      }),
    )
  })

  it('rejects a different employee writing to this passport', async () => {
    await seedActivePassport()
    const db = firestoreOf(testEnv.authenticatedContext(OTHER_EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 1 },
        overallProgress: 1,
      }),
    )
  })

  it('lets an admin reverse exactly one category by one on an active passport', async () => {
    await seedActivePassport({ ...emptyProgress, physical: 1 }, 1)
    const db = firestoreOf(testEnv.authenticatedContext(ADMIN_UID))
    await seed(async (rawDb) => {
      const { setDoc, doc } = await import('firebase/firestore')
      await setDoc(doc(rawDb, 'users', ADMIN_UID), {
        uid: ADMIN_UID,
        fullName: 'Admin',
        employeeNumber: 'ADMIN-0001',
        role: 'admin',
        createdAt: new Date(),
      })
    })
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertSucceeds(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: emptyProgress,
        overallProgress: 0,
      }),
    )
  })

  it('rejects an employee attempting a -1 correction on their own passport', async () => {
    await seedActivePassport({ ...emptyProgress, physical: 1 }, 1)
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(
      updateDoc(doc(db, 'passports', passportId), {
        categoryProgress: emptyProgress,
        overallProgress: 0,
      }),
    )
  })

  it('rejects any further progress write once a passport has completed and rolled over', async () => {
    await seed(async (db) => {
      const { setDoc, doc } = await import('firebase/firestore')
      await setDoc(doc(db, 'passports', passportId), {
        employeeUid: EMPLOYEE_UID,
        passportNumber: 1,
        status: 'completed',
        categoryProgress: { ...emptyProgress, physical: 6, 'emotional-mental': 6, occupational: 6, intellectual: 6, financial: 6, 'community-environmental': 6 },
        overallProgress: 36,
        startedAt: new Date(),
        completedAt: new Date(),
        createdAt: new Date(),
      })
      await setDoc(doc(db, 'users', ADMIN_UID), {
        uid: ADMIN_UID,
        fullName: 'Admin',
        employeeNumber: 'ADMIN-0001',
        role: 'admin',
        createdAt: new Date(),
      })
    })
    const employeeDb = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const adminDb = firestoreOf(testEnv.authenticatedContext(ADMIN_UID))
    const { updateDoc, doc } = await import('firebase/firestore')
    await assertFails(
      updateDoc(doc(employeeDb, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 6, 'emotional-mental': 6, occupational: 6, intellectual: 6, financial: 6, 'community-environmental': 5 },
        overallProgress: 35,
      }),
    )
    await assertFails(
      updateDoc(doc(adminDb, 'passports', passportId), {
        categoryProgress: { ...emptyProgress, physical: 6, 'emotional-mental': 6, occupational: 6, intellectual: 6, financial: 6, 'community-environmental': 5 },
        overallProgress: 35,
      }),
    )
  })
})

describe('completions', () => {
  it('rejects a duplicate completion for the same event (dedup via deterministic id)', async () => {
    const eventId = 'event-1'
    await seed(async (db) => {
      const { setDoc, doc } = await import('firebase/firestore')
      await setDoc(doc(db, 'events', eventId), {
        title: 'Yoga',
        category: 'physical',
        format: 'in-person',
        status: 'published',
        createdBy: ADMIN_UID,
        submissionOpensAt: new Date(Date.now() - 1000 * 60 * 60),
        submissionClosesAt: new Date(Date.now() + 1000 * 60 * 60),
        eventStart: new Date(),
        eventEnd: new Date(Date.now() + 1000 * 60 * 60),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      await setDoc(doc(db, 'users', EMPLOYEE_UID), {
        uid: EMPLOYEE_UID,
        fullName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        role: 'employee',
        createdAt: new Date(),
      })
      await setDoc(doc(db, 'completions', `${EMPLOYEE_UID}_${eventId}`), {
        employeeUid: EMPLOYEE_UID,
        employeeName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        eventId,
        eventTitle: 'Yoga',
        category: 'physical',
        completedAt: new Date(),
        countsTowardPassport: true,
        passportId: `${EMPLOYEE_UID}_1`,
        slotNumber: 1,
        correction: null,
      })
    })

    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertFails(
      setDoc(doc(db, 'completions', `${EMPLOYEE_UID}_${eventId}`), {
        employeeUid: EMPLOYEE_UID,
        employeeName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        eventId,
        eventTitle: 'Yoga',
        category: 'physical',
        completedAt: serverTimestamp(),
        countsTowardPassport: true,
        passportId: `${EMPLOYEE_UID}_1`,
        slotNumber: 1,
        correction: null,
      }),
    )
  })
})

describe('notifications', () => {
  it('lets the completing employee create their own passport-completed notification', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertSucceeds(
      setDoc(doc(db, 'notifications', `passport_${EMPLOYEE_UID}_1`), {
        type: 'passport-completed',
        employeeUid: EMPLOYEE_UID,
        employeeName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        passportId: `${EMPLOYEE_UID}_1`,
        passportNumber: 1,
        completedAt: serverTimestamp(),
      }),
    )
  })

  it('rejects an employee creating a notification on another employee\'s behalf', async () => {
    const db = firestoreOf(testEnv.authenticatedContext(OTHER_EMPLOYEE_UID))
    const { setDoc, doc, serverTimestamp } = await import('firebase/firestore')
    await assertFails(
      setDoc(doc(db, 'notifications', `passport_${EMPLOYEE_UID}_1`), {
        type: 'passport-completed',
        employeeUid: EMPLOYEE_UID,
        employeeName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        passportId: `${EMPLOYEE_UID}_1`,
        passportNumber: 1,
        completedAt: serverTimestamp(),
      }),
    )
  })

  it('rejects a plain employee reading notifications', async () => {
    await seed(async (db) => {
      const { setDoc, doc } = await import('firebase/firestore')
      await setDoc(doc(db, 'notifications', `passport_${EMPLOYEE_UID}_1`), {
        type: 'passport-completed',
        employeeUid: EMPLOYEE_UID,
        employeeName: 'Test Employee',
        employeeNumber: 'EMP-0001',
        passportId: `${EMPLOYEE_UID}_1`,
        passportNumber: 1,
        completedAt: new Date(),
      })
    })
    const db = firestoreOf(testEnv.authenticatedContext(EMPLOYEE_UID))
    const { getDoc, doc } = await import('firebase/firestore')
    await assertFails(getDoc(doc(db, 'notifications', `passport_${EMPLOYEE_UID}_1`)))
  })
})

describe('smoke', () => {
  it('has a test environment', () => {
    expect(testEnv).toBeDefined()
  })
})
