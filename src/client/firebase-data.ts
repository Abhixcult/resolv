import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'
import { db } from './firebase'
import type {
  Category,
  Prefs,
  Resolution,
  Step,
  User,
  WorkspaceData,
} from '../shared/types'
import { DEFAULT_PREFS } from '../shared/types'
import { EMPTY_WORKSPACE, createStarterWorkspace } from './workspace'

const uid = (user: User) => user.sub

// Keep the last loaded planner on the device so the home page opens at once.
const CACHE_PREFIX = 'resolv:data-cache:v1:'

export type CachedData = {
  categories: Category[]
  resolutions: Resolution[]
  steps: Step[]
  prefs: Prefs
  workspace: WorkspaceData
}

export function readDataCache(user: User): CachedData | null {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + uid(user))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CachedData>
    if (!parsed || !Array.isArray(parsed.categories)) return null
    return {
      categories: parsed.categories,
      resolutions: Array.isArray(parsed.resolutions) ? parsed.resolutions : [],
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      prefs: { ...DEFAULT_PREFS, ...(parsed.prefs ?? {}) },
      workspace: { ...EMPTY_WORKSPACE, ...(parsed.workspace ?? {}) },
    }
  } catch {
    return null
  }
}

export function writeDataCache(user: User, data: CachedData): void {
  try {
    window.localStorage.setItem(CACHE_PREFIX + uid(user), JSON.stringify(data))
  } catch {
    // Ignore storage errors.
  }
}

// --- Prefs ---
export async function getPrefs(user: User): Promise<Prefs> {
  const ref = doc(db, 'users', uid(user), 'prefs', 'main')
  const snap = await getDoc(ref)
  if (snap.exists()) return snap.data() as Prefs
  return { ...DEFAULT_PREFS }
}

export async function savePrefs(user: User, prefs: Prefs): Promise<Prefs> {
  const ref = doc(db, 'users', uid(user), 'prefs', 'main')
  await setDoc(ref, prefs, { merge: true })
  return prefs
}

// --- Categories ---
export async function getCategories(user: User): Promise<Category[]> {
  const ref = collection(db, 'users', uid(user), 'categories')
  const snap = await getDocs(ref)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category))
}

export async function createCategory(
  user: User,
  data: { name: string; theme: string; banner: string },
): Promise<Category> {
  const ref = doc(collection(db, 'users', uid(user), 'categories'))
  const now = Date.now()
  const category = {
    id: ref.id,
    name: data.name,
    theme: data.theme,
    banner: data.banner,
    createdAt: now,
    updatedAt: now,
  }
  await setDoc(ref, category)
  return category as Category
}

export async function updateCategory(
  user: User,
  id: string,
  data: { name?: string; theme?: string; banner?: string },
): Promise<Category> {
  const ref = doc(db, 'users', uid(user), 'categories', id)
  await updateDoc(ref, { ...data, updatedAt: Date.now() })
  const snap = await getDoc(ref)
  return { id: snap.id, ...snap.data() } as Category
}

export async function deleteCategory(user: User, id: string): Promise<void> {
  const batch = writeBatch(db)
  // Delete resolutions and steps for this category
  const resRef = collection(db, 'users', uid(user), 'resolutions')
  const resSnap = await getDocs(query(resRef, where('categoryId', '==', id)))
  for (const resDoc of resSnap.docs) {
    // Delete steps
    const stepsRef = collection(db, 'users', uid(user), 'steps')
    const stepsSnap = await getDocs(query(stepsRef, where('resolutionId', '==', resDoc.id)))
    for (const stepDoc of stepsSnap.docs) {
      batch.delete(stepDoc.ref)
    }
    batch.delete(resDoc.ref)
  }
  batch.delete(doc(db, 'users', uid(user), 'categories', id))
  await batch.commit()
}

// --- Resolutions ---
export async function getResolutions(user: User): Promise<Resolution[]> {
  const ref = collection(db, 'users', uid(user), 'resolutions')
  const snap = await getDocs(ref)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Resolution))
}

export async function createResolution(
  user: User,
  data: {
    categoryId: string
    title: string
    why: string
    startDate: string
    endDate: string
    reminderTime: string | null
    steps?: { title: string; unit: string; target: number | null; stepSize?: number | null }[]
  },
): Promise<{ resolution: Resolution; steps: Step[] }> {
  const resRef = doc(collection(db, 'users', uid(user), 'resolutions'))
  const now = Date.now()
  const resolution = {
    id: resRef.id,
    categoryId: data.categoryId,
    title: data.title,
    why: data.why,
    startDate: data.startDate,
    endDate: data.endDate,
    reminderTime: data.reminderTime,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  }
  await setDoc(resRef, resolution)

  const steps: Step[] = []
  if (data.steps) {
    const batch = writeBatch(db)
    for (let i = 0; i < data.steps.length; i++) {
      const stepData = data.steps[i]
      const stepRef = doc(collection(db, 'users', uid(user), 'steps'))
      const step = {
        id: stepRef.id,
        resolutionId: resRef.id,
        title: stepData.title,
        unit: stepData.unit,
        stepSize: stepData.stepSize ?? null,
        current: 0,
        target: stepData.target,
        done: false,
        doneAt: null,
        position: i,
        createdAt: now + i,
        updatedAt: now + i,
      }
      batch.set(stepRef, step)
      steps.push(step as Step)
    }
    await batch.commit()
  }

  return { resolution: resolution as Resolution, steps }
}

export async function updateResolution(
  user: User,
  id: string,
  data: {
    title?: string
    why?: string
    categoryId?: string
    startDate?: string
    endDate?: string
    reminderTime?: string | null
    linkedHabitId?: string | null
  },
): Promise<Resolution> {
  const ref = doc(db, 'users', uid(user), 'resolutions', id)
  await updateDoc(ref, { ...data, updatedAt: Date.now() })
  const snap = await getDoc(ref)
  return { id: snap.id, ...snap.data() } as Resolution
}

export async function deleteResolution(user: User, id: string): Promise<void> {
  const batch = writeBatch(db)
  // Delete steps
  const stepsRef = collection(db, 'users', uid(user), 'steps')
  const stepsSnap = await getDocs(query(stepsRef, where('resolutionId', '==', id)))
  for (const stepDoc of stepsSnap.docs) {
    batch.delete(stepDoc.ref)
  }
  batch.delete(doc(db, 'users', uid(user), 'resolutions', id))
  await batch.commit()
}

export async function completeResolution(user: User, id: string): Promise<{ resolution: Resolution; completedNow: boolean }> {
  const ref = doc(db, 'users', uid(user), 'resolutions', id)
  const snap = await getDoc(ref)
  const resolution = snap.data() as Resolution
  const wasCompleted = resolution.completedAt !== null
  const now = Date.now()
  await updateDoc(ref, { completedAt: now, updatedAt: now })
  return {
    resolution: { ...resolution, id, completedAt: now, updatedAt: now } as Resolution,
    completedNow: !wasCompleted,
  }
}

export async function reopenResolution(user: User, id: string): Promise<Resolution> {
  const ref = doc(db, 'users', uid(user), 'resolutions', id)
  await updateDoc(ref, { completedAt: null, updatedAt: Date.now() })
  const snap = await getDoc(ref)
  return { id: snap.id, ...snap.data() } as Resolution
}

// --- Steps ---
export async function getSteps(user: User): Promise<Step[]> {
  const ref = collection(db, 'users', uid(user), 'steps')
  const snap = await getDocs(ref)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Step))
}

export async function createStep(
  user: User,
  resolutionId: string,
  data: { title: string; unit: string; target: number | null; stepSize?: number | null },
): Promise<Step> {
  const ref = doc(collection(db, 'users', uid(user), 'steps'))
  const now = Date.now()
  const step = {
    id: ref.id,
    resolutionId,
    title: data.title,
    unit: data.unit,
    stepSize: data.stepSize ?? null,
    current: 0,
    target: data.target,
    done: false,
    doneAt: null,
    position: 0,
    createdAt: now,
    updatedAt: now,
  }
  await setDoc(ref, step)
  return step as Step
}

export async function setStepDone(
  user: User,
  id: string,
  done: boolean,
): Promise<{ step: Step; resolution: Resolution | null; completedNow: boolean }> {
  const ref = doc(db, 'users', uid(user), 'steps', id)
  const snap = await getDoc(ref)
  const step = snap.data() as Step
  const now = Date.now()
  const updatedStep = {
    ...step,
    id,
    done,
    doneAt: done ? (step.doneAt || now) : null,
    updatedAt: now,
  } as Step
  await updateDoc(ref, {
    done: updatedStep.done,
    doneAt: updatedStep.doneAt,
    updatedAt: now,
  })

  let resolution: Resolution | null = null
  let completedNow = false
  if (step.resolutionId) {
    const resRef = doc(db, 'users', uid(user), 'resolutions', step.resolutionId)
    const resSnap = await getDoc(resRef)
    if (resSnap.exists()) {
      const res = resSnap.data() as Resolution
      const stepsRef = collection(db, 'users', uid(user), 'steps')
      const stepsSnap = await getDocs(query(stepsRef, where('resolutionId', '==', step.resolutionId)))
      const allSteps = stepsSnap.docs.map((d) => d.data() as Step)
      // Update the current step in the list
      const currentStepDone = done
      const allDone = allSteps.length > 0 && allSteps.every((s) =>
        s.id === id ? currentStepDone : s.done,
      )
      if (allDone && res.completedAt === null) {
        await updateDoc(resRef, { completedAt: now, updatedAt: now })
        completedNow = true
      } else if (!allDone && res.completedAt !== null) {
        await updateDoc(resRef, { completedAt: null, updatedAt: now })
      }
      const resUpdated = await getDoc(resRef)
      resolution = { id: resUpdated.id, ...resUpdated.data() } as Resolution
    }
  }

  return { step: updatedStep, resolution, completedNow }
}

export async function updateStep(
  user: User,
  id: string,
  data: { title?: string; unit?: string; target?: number | null; stepSize?: number | null; current?: number; done?: boolean },
): Promise<Step> {
  const ref = doc(db, 'users', uid(user), 'steps', id)
  const update: any = { ...data, updatedAt: Date.now() }
  if (data.done !== undefined) {
    update.done = data.done
    update.doneAt = data.done ? Date.now() : null
  }
  await updateDoc(ref, update)
  const snap = await getDoc(ref)
  return { id: snap.id, ...snap.data() } as Step
}

export async function deleteStep(user: User, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid(user), 'steps', id))
}

export async function logStep(
  user: User,
  id: string,
  amount: number,
): Promise<{ step: Step; resolution: Resolution | null; completedNow: boolean }> {
  const ref = doc(db, 'users', uid(user), 'steps', id)
  const snap = await getDoc(ref)
  const step = snap.data() as Step
  const maxTarget = step.target !== null ? step.target : Infinity
  const newCurrent = Math.max(0, Math.min(maxTarget, step.current + amount))
  // Undo must work: if the count drops below the target, the step reopens.
  const done = step.target !== null && newCurrent >= step.target
  const doneAt = done ? (step.done && step.doneAt ? step.doneAt : Date.now()) : null
  const now = Date.now()
  const updatedStep = {
    ...step,
    id,
    current: newCurrent,
    done,
    doneAt,
    updatedAt: now,
  } as Step
  await updateDoc(ref, {
    current: newCurrent,
    done,
    doneAt,
    updatedAt: now,
  })

  // Check if resolution is completed
  let resolution: Resolution | null = null
  let completedNow = false
  if (step.resolutionId) {
    const resRef = doc(db, 'users', uid(user), 'resolutions', step.resolutionId)
    const resSnap = await getDoc(resRef)
    if (resSnap.exists()) {
      const res = resSnap.data() as Resolution
      const stepsRef = collection(db, 'users', uid(user), 'steps')
      const stepsSnap = await getDocs(query(stepsRef, where('resolutionId', '==', step.resolutionId)))
      const allSteps = stepsSnap.docs.map((d) => d.data() as Step)
      const allDone = allSteps.length > 0 && allSteps.every((s) => (s.id === id ? done : s.done))
      if (allDone && res.completedAt === null) {
        await updateDoc(resRef, { completedAt: Date.now(), updatedAt: Date.now() })
        completedNow = true
      } else if (!allDone && res.completedAt !== null) {
        await updateDoc(resRef, { completedAt: null, updatedAt: Date.now() })
      }
      const resUpdated = await getDoc(resRef)
      resolution = { id: resUpdated.id, ...resUpdated.data() } as Resolution
    }
  }

  return { step: updatedStep, resolution, completedNow }
}

// --- Workspace ---
export async function getWorkspace(user: User): Promise<WorkspaceData> {
  const ref = doc(db, 'users', uid(user), 'workspace', 'main')
  const snap = await getDoc(ref)
  if (snap.exists()) {
    return { ...EMPTY_WORKSPACE, ...(snap.data() as Partial<WorkspaceData>) }
  }
  const starter = createStarterWorkspace()
  await setDoc(ref, starter)
  return starter
}

export async function saveWorkspace(user: User, workspace: WorkspaceData): Promise<WorkspaceData> {
  const ref = doc(db, 'users', uid(user), 'workspace', 'main')
  await setDoc(ref, workspace)
  return workspace
}

/**
 * Subscribe to real-time Firestore updates so changes made on Web and Android APK
 * sync automatically without requiring a manual reload.
 */
export function subscribeUserData(
  user: User,
  handlers: {
    onWorkspace?: (workspace: WorkspaceData) => void
    onPrefs?: (prefs: Prefs) => void
    onCategories?: (categories: Category[]) => void
    onResolutions?: (resolutions: Resolution[]) => void
    onSteps?: (steps: Step[]) => void
  },
): () => void {
  const u = uid(user)
  const unsubs: Array<() => void> = []

  if (handlers.onWorkspace) {
    unsubs.push(
      onSnapshot(
        doc(db, 'users', u, 'workspace', 'main'),
        (snap) => {
          if (snap.metadata.hasPendingWrites || !snap.exists()) return
          handlers.onWorkspace!({ ...EMPTY_WORKSPACE, ...(snap.data() as Partial<WorkspaceData>) })
        },
        () => {},
      ),
    )
  }
  if (handlers.onPrefs) {
    unsubs.push(
      onSnapshot(
        doc(db, 'users', u, 'prefs', 'main'),
        (snap) => {
          if (snap.metadata.hasPendingWrites || !snap.exists()) return
          handlers.onPrefs!({ ...DEFAULT_PREFS, ...(snap.data() as Partial<Prefs>) })
        },
        () => {},
      ),
    )
  }
  if (handlers.onCategories) {
    unsubs.push(
      onSnapshot(
        collection(db, 'users', u, 'categories'),
        (snap) => {
          if (snap.metadata.hasPendingWrites || snap.empty) return
          handlers.onCategories!(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
        },
        () => {},
      ),
    )
  }
  if (handlers.onResolutions) {
    unsubs.push(
      onSnapshot(
        collection(db, 'users', u, 'resolutions'),
        (snap) => {
          if (snap.metadata.hasPendingWrites) return
          handlers.onResolutions!(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Resolution)))
        },
        () => {},
      ),
    )
  }
  if (handlers.onSteps) {
    unsubs.push(
      onSnapshot(
        collection(db, 'users', u, 'steps'),
        (snap) => {
          if (snap.metadata.hasPendingWrites) return
          handlers.onSteps!(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Step)))
        },
        () => {},
      ),
    )
  }

  return () => {
    for (const unsub of unsubs) unsub()
  }
}

// --- Delete Account ---
export async function deleteAccount(user: User): Promise<void> {
  const batch = writeBatch(db)
  // Delete all user data
  for (const col of ['categories', 'resolutions', 'steps']) {
    const snap = await getDocs(collection(db, 'users', uid(user), col))
    for (const d of snap.docs) batch.delete(d.ref)
  }
  batch.delete(doc(db, 'users', uid(user), 'prefs', 'main'))
  batch.delete(doc(db, 'users', uid(user), 'workspace', 'main'))
  await batch.commit()
}

// --- Load All Data ---
export async function loadAllData(user: User): Promise<{
  categories: Category[]
  resolutions: Resolution[]
  steps: Step[]
  prefs: Prefs
  workspace: WorkspaceData
}> {
  const [categories, resolutions, steps, prefs, workspace] = await Promise.all([
    getCategories(user),
    getResolutions(user),
    getSteps(user),
    getPrefs(user),
    getWorkspace(user),
  ])
  const loaded = {
    categories: categories.length > 0 ? categories : await createDefaultCategories(user),
    resolutions,
    steps,
    prefs,
    workspace,
  }
  writeDataCache(user, loaded)
  return loaded
}

// --- Default Categories ---
const DEFAULT_CATEGORIES = [
  { name: 'Education', theme: 'education' },
  { name: 'Health', theme: 'health' },
  { name: 'Fitness', theme: 'fitness' },
  { name: 'Finance', theme: 'finance' },
  { name: 'Career', theme: 'career' },
  { name: 'Mind', theme: 'mind' },
  { name: 'Creative', theme: 'creative' },
  { name: 'Social', theme: 'social' },
]

// Write all default areas in one batch instead of one request per area.
async function createDefaultCategories(user: User): Promise<Category[]> {
  const batch = writeBatch(db)
  const now = Date.now()
  const created: Category[] = []
  DEFAULT_CATEGORIES.forEach((d, i) => {
    const ref = doc(collection(db, 'users', uid(user), 'categories'))
    const cat = {
      id: ref.id,
      name: d.name,
      theme: d.theme,
      banner: 'theme',
      createdAt: now + i,
      updatedAt: now + i,
    }
    batch.set(ref, cat)
    created.push(cat as Category)
  })
  await batch.commit()
  return created
}

export async function ensureDefaultCategories(user: User): Promise<Category[]> {
  const categories = await getCategories(user)
  if (categories.length > 0) return categories
  return createDefaultCategories(user)
}