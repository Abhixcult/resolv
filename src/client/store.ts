import { useEffect, useRef, useState } from 'react'
import type { BannerId, Category, LifePillar, Prefs, Resolution, Step, Theme, WorkspaceData } from '../shared/types'

export type AppData = {
  categories: Category[]
  resolutions: Resolution[]
  steps: Step[]
  prefs: Prefs
  workspace: WorkspaceData
}

export type StepDraft = {
  id?: string
  title: string
  unit: string
  target: number | null
  stepSize?: number | null
}

export type NewHabitDraft = {
  title: string
  target: number
  unit: string
  cadence: 'once' | 'daily' | 'weekly'
}

export type ResolutionDraft = {
  categoryId: string
  title: string
  why: string
  startDate: string
  endDate: string
  reminderTime: string | null
  steps?: StepDraft[]
  linkedHabitId?: string | null
  linkedHabitIds?: string[]
  newHabits?: NewHabitDraft[]
  pillar?: LifePillar
}

export type CategoryDraft = { name: string; theme: Theme; banner: BannerId }

/** A sample reminder used by the "test" buttons in Settings. */
export type AlarmSample = {
  /** A category theme, or "app" for the check-in reminder. */
  theme: Theme | 'app'
  label?: string
  title?: string
  body?: string
}

export type Actions = {
  saveResolution(draft: ResolutionDraft, id?: string): Promise<void>
  deleteResolution(id: string): Promise<void>
  reopenResolution(id: string): Promise<void>
  completeResolution(id: string): Promise<void>
  addStep(resolutionId: string, draft: StepDraft): Promise<void>
  setStepDone(stepId: string, done: boolean): Promise<void>
  logStep(stepId: string, amount: number): Promise<void>
  deleteStep(stepId: string): Promise<void>
  saveCategory(draft: CategoryDraft, id?: string): Promise<void>
  deleteCategory(id: string): Promise<void>
  savePrefs(prefs: Prefs): Promise<void>
  saveWorkspace(workspace: WorkspaceData | ((previous: WorkspaceData) => WorkspaceData)): Promise<void>
  testAlarm(sample?: AlarmSample): void
  deleteAccount(): Promise<void>
}

export type Openers = {
  newResolution(categoryId?: string, template?: import('./game').Template | null): void
  editResolution(resolution: Resolution): void
  newCategory(): void
  editCategory(category: Category): void
}

export function useRoute(): string {
  const read = () => {
    const hash = window.location.hash.replace(/^#/, '')
    return hash.startsWith('/') ? hash : '/'
  }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function navigate(path: string): void {
  const next = `#${path}`
  if (window.location.hash === next) return
  window.location.hash = path
}

// --- Pop-up back handling -------------------------------------------------
// Back (browser, Android button or edge swipe) closes the open pop-up first.
// It must never move the page behind the pop-up.

type ModalEntry = { id: number; close: () => void }
const modalStack: ModalEntry[] = []
let modalSeq = 0
let ignorePops = 0
let popListenerReady = false

function onModalPop() {
  if (ignorePops > 0) {
    ignorePops--
    return
  }
  const top = modalStack[modalStack.length - 1]
  if (!top) return
  modalStack.pop()
  top.close()
}

function ensurePopListener() {
  if (popListenerReady || typeof window === 'undefined') return
  popListenerReady = true
  window.addEventListener('popstate', onModalPop)
}

export function hasOpenModal(): boolean {
  return modalStack.length > 0
}

/** Close the top-most pop-up. Returns true when a pop-up was closed. */
export function closeTopModal(): boolean {
  const top = modalStack[modalStack.length - 1]
  if (!top) return false
  modalStack.pop()
  top.close()
  return true
}

/**
 * Use inside any pop-up / dialog. Opening the pop-up adds one history entry,
 * so a back gesture closes only the pop-up. Closing it by a button removes
 * that entry again.
 */
export function useBackClose(active: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!active || typeof window === 'undefined') return
    ensurePopListener()
    const id = ++modalSeq
    modalStack.push({ id, close: () => closeRef.current() })
    try {
      window.history.pushState({ ...(window.history.state ?? {}), resolvModal: id }, '')
    } catch {
      // Ignore history errors in restricted WebViews.
    }
    return () => {
      const index = modalStack.findIndex((entry) => entry.id === id)
      if (index >= 0) {
        // Closed by a button or tap outside: take back the history entry we added.
        modalStack.splice(index, 1)
        try {
          const state = (window.history.state ?? {}) as { resolvModal?: number }
          if (state.resolvModal === id) {
            ignorePops++
            window.history.back()
          }
        } catch {
          ignorePops = Math.max(0, ignorePops - 1)
        }
      }
    }
  }, [active])
}

// Phones go back with a swipe from the left edge, like a native app.
export function useSwipeBack(onBack: () => void): void {
  const handler = useRef(onBack)
  handler.current = onBack
  useEffect(() => {
    if (typeof window === 'undefined' || !('ontouchstart' in window)) return
    let startX = 0
    let startY = 0
    let tracking = false
    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]!
      tracking = touch.clientX <= 48
      startX = touch.clientX
      startY = touch.clientY
    }
    const onEnd = (event: TouchEvent) => {
      if (!tracking) return
      tracking = false
      const touch = event.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - startX
      const dy = Math.abs(touch.clientY - startY)
      // A pop-up on top owns the swipe first: close it, do not move the page.
      if (hasOpenModal()) return
      if (dx > 70 && dy < 60) handler.current()
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [])
}
