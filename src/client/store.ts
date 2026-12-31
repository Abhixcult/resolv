import { useEffect, useRef, useState } from 'react'
import type { BannerId, Category, LifePillar, Prefs, Resolution, Step, Theme, WorkspaceData } from '../shared/types'

export type AppData = {
  categories: Category[]
  resolutions: Resolution[]
  steps: Step[]
  prefs: Prefs
  workspace: WorkspaceData
}

export type StepDraft = { title: string; unit: string; target: number | null }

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
  saveWorkspace(workspace: WorkspaceData): Promise<void>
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
