import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { ResolvLogo } from './ResolvLogo'
import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  DEFAULT_PREFS,
  type Category,
  type Resolution,
  type Step,
  type Theme,
  type User,
  type WorkspaceData,
} from '../shared/types'
import {
  loadAllData,
  createResolution,
  updateResolution,
  deleteResolution,
  completeResolution,
  reopenResolution,
  createStep,
  updateStep,
  setStepDone,
  deleteStep,
  logStep,
  createCategory,
  updateCategory,
  deleteCategory,
  savePrefs,
  saveWorkspace,
  subscribeUserData,
  deleteAccount,
  readDataCache,
  writeDataCache,
} from './firebase-data'
import { ColorModeToggle } from './colorMode'
import {
  APP_THEME_META,
  THEME_META,
  badgesFor,
  formatNumber,
  levelInfo,
  streaks,
  todayISO,
  xpFrom,
  type Badge,
  type LevelInfo,
  type Template,
} from './game'
import { Home } from './Home'
const CalendarPage = lazy(() => import('./CalendarPage').then((m) => ({ default: m.CalendarPage })))
const GoalsPage = lazy(() => import('./GoalsPage').then((m) => ({ default: m.GoalsPage })))
const VisionPage = lazy(() => import('./VisionPage').then((m) => ({ default: m.VisionPage })))
const FinancePage = lazy(() => import('./ModulesPages').then((m) => ({ default: m.FinancePage })))
const HistoryPage = lazy(() => import('./ModulesPages').then((m) => ({ default: m.HistoryPage })))
const JournalPage = lazy(() => import('./ModulesPages').then((m) => ({ default: m.JournalPage })))
const LibraryPage = lazy(() => import('./ModulesPages').then((m) => ({ default: m.LibraryPage })))
import {
  EMPTY_WORKSPACE,
  HABIT_XP,
  activityStreak,
  computeYearSnapshot,
  habitColorForTheme,
  isHabitScheduledOn,
  pillarForTheme,
  resolvedHabitTheme,
  totalWorkspaceXP,
} from './workspace'
const Tour = lazy(() => import('./Tour').then((m) => ({ default: m.Tour })))
const InvitePage = lazy(() => import('./Invite').then((m) => ({ default: m.InvitePage })))
import { buildDailyLog, saveProfile } from './social'
const CategoryPage = lazy(() => import('./CategoryPage').then((m) => ({ default: m.CategoryPage })))
const Completion = lazy(() => import('./Completion').then((m) => ({ default: m.Completion })))
const Awards = lazy(() => import('./Awards').then((m) => ({ default: m.Awards })))
const Settings = lazy(() => import('./Settings').then((m) => ({ default: m.Settings })))
import { AddGoalModal, CategoryModal, ResolutionModal } from './Modals'
import { NotFound } from './NotFound'
import { ProfileAvatar, ThemeMark } from './illustrations'
import { CelebrationOverlay, type CelebrationData } from './Celebration'
import { askPermission, buzz, permissionState, playChime, showNotification, tapFeedback, unlockAudio } from './notify'
import { clearGcalToken, consumeGcalLoginFlag, getGcalToken, syncEventToGoogleCalendar } from './gcal'
import {
  closeTopModal,
  navigate,
  useRoute,
  type Actions,
  type AlarmSample,
  type AppData,
  type CategoryDraft,
  type ResolutionDraft,
  type StepDraft,
} from './store'

type StepResult = {
  step: Step
  resolution: Resolution | null
  completedNow: boolean
}

type Alarm = { title: string; body: string; theme: Theme | 'app'; label: string }

type Stats = {
  xp: number
  level: LevelInfo
  streak: { current: number; best: number }
  stepsDone: number
  completed: number
  badges: Badge[]
}

const EMPTY_DATA: AppData = {
  categories: [],
  resolutions: [],
  steps: [],
  prefs: { ...DEFAULT_PREFS },
  workspace: EMPTY_WORKSPACE,
}

function statsOf(source: AppData): Stats {
  const resolutions = source.resolutions
  const steps = source.steps
  const xp = xpFrom(resolutions, steps) + totalWorkspaceXP(source.workspace)
  const level = levelInfo(xp)
  const streak = activityStreak(source.workspace, steps)
  const stepsDone = steps.filter((step) => step.done).length
  const completed = resolutions.filter(
    (resolution) =>
      resolution.completedAt !== null ||
      (steps.some((step) => step.resolutionId === resolution.id) &&
        steps.filter((step) => step.resolutionId === resolution.id).every((step) => step.done)),
  ).length
  const activeAreas = new Set(resolutions.map((resolution) => resolution.categoryId)).size
  const badges = badgesFor({
    stepsDone,
    completed,
    bestStreak: streak.best,
    level: level.level,
    categories: activeAreas,
  })
  return { xp, level, streak, stepsDone, completed, badges }
}

function mergeStep(previous: AppData, result: StepResult): AppData {
  const resolutions = result.resolution
    ? previous.resolutions.map((item) =>
        item.id === result.resolution!.id ? result.resolution! : item,
      )
    : previous.resolutions
  const steps = previous.steps.map((item) => (item.id === result.step.id ? result.step : item))
  return { ...previous, resolutions, steps }
}

function freshAwards(before: Stats, after: Stats) {
  const unlocked = new Set(before.badges.filter((badge) => badge.unlocked).map((badge) => badge.id))
  const badges = after.badges.filter((badge) => badge.unlocked && !unlocked.has(badge.id))
  const levelUp =
    after.level.level > before.level.level
      ? { from: before.level.level, to: after.level.level }
      : undefined
  return { badges, levelUp }
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

class RouteErrorBoundary extends Component<
  { route: string; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidUpdate(prevProps: { route: string }) {
    if (prevProps.route !== this.props.route && this.state.hasError) {
      this.setState({ hasError: false })
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bento-card" style={{ margin: '1rem auto', maxWidth: 460 }}>
          <h3 style={{ marginTop: 0 }}>Could not open this view offline</h3>
          <p className="muted">
            Reconnect briefly or retry loading the cached view.
          </p>
          <button
            type="button"
            className="primary small"
            onClick={() => this.setState({ hasError: false })}
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export function Shell({
  user,
  onSignedOut,
}: {
  user: User
  onSignedOut: () => void
}) {
  const route = useRoute()
  const [data, setData] = useState<AppData | null>(() => (readDataCache(user) as AppData | null))
  const [loaded, setLoaded] = useState(() => readDataCache(user) !== null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [alarm, setAlarm] = useState<Alarm | null>(null)
  const [celebration, setCelebration] = useState<CelebrationData | null>(null)
  const [replayTour, setReplayTour] = useState(false)
  const [updateInfo, setUpdateInfo] = useState<{ version: string; build: string; apkUrl: string; notes?: string } | null>(null)
  const cheerSeq = useRef(0)
  const localMutationSeq = useRef(0)
  const pendingWorkspaceWrites = useRef(0)
  const pendingStepWrites = useRef(0)
  const pendingResolutionWrites = useRef(0)
  const pendingPrefsWrites = useRef(0)
  const pendingCategoryWrites = useRef(0)
  const celebrationReturn = useRef<string | null>(null)

  useEffect(() => {
    if (data) writeDataCache(user, data)
  }, [data, user])

  // Check for a newer published build (web & Android APK) when logged in and on foreground.
  useEffect(() => {
    const currentBuild = typeof __APP_BUILD__ === 'string' ? __APP_BUILD__ : ''
    const builtAt = typeof __APP_BUILT_AT__ === 'number' ? __APP_BUILT_AT__ : 0
    if (!currentBuild) return
    const check = async () => {
      try {
        const res = await fetch(`https://abhixcult.github.io/resolv/version.json?t=${Date.now()}`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const remote = (await res.json()) as {
          version?: string
          build?: string
          publishedAt?: string
          apkUrl?: string
          notes?: string
        }
        if (!remote.build || remote.build === currentBuild) return
        const remoteTime = remote.publishedAt ? Date.parse(remote.publishedAt) : 0
        if (builtAt && remoteTime && remoteTime <= builtAt) return
        try {
          if (window.localStorage.getItem('resolv:dismiss-update') === remote.build) return
        } catch {}
        setUpdateInfo({
          version: remote.version ?? remote.build,
          build: remote.build,
          apkUrl: remote.apkUrl ?? 'https://github.com/Abhixcult/resolv/releases/download/latest/Resolv.apk',
          notes: remote.notes,
        })
      } catch {
        // Offline or blocked; ignore quietly.
      }
    }
    void check()
    const onVis = () => {
      if (document.visibilityState === 'visible') void check()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const openCelebration = useCallback((input: Omit<CelebrationData, 'key'>) => {
    cheerSeq.current += 1
    setCelebration({ ...input, key: cheerSeq.current })
  }, [])

  const closeCelebration = useCallback(() => {
    setCelebration(null)
    const target = celebrationReturn.current
    celebrationReturn.current = null
    // Go back to the page where the win happened, not the completion screen.
    if (target && window.location.hash.startsWith('#/complete/')) {
      window.location.hash = target
    }
  }, [])

  // The app theme colours the whole page, including check-in reminders.
  useEffect(() => {
    if (data) document.body.dataset.appTheme = data.prefs.appTheme
  }, [data])

  // Browsers allow sounds only after the first click or key press.
  useEffect(() => {
    const wake = () => unlockAudio()
    window.addEventListener('pointerdown', wake, { passive: true })
    window.addEventListener('keydown', wake)
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [])

  const [perm, setPerm] = useState(permissionState())
  const [resModal, setResModal] = useState<{
    resolution: Resolution | null
    preset?: { categoryId?: string; template?: Template | null }
  } | null>(null)
  const [catModal, setCatModal] = useState<Category | 'new' | null>(null)
  const [goalModal, setGoalModal] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)
  const year = new Date().getFullYear()

  // Android hardware back and edge swipe: close a pop-up first, then go to the
  // Today page, and only leave the app from the Today page.
  useEffect(() => {
    const w = window as unknown as { __resolvBack?: () => boolean }
    w.__resolvBack = () => {
      if (closeTopModal()) return true
      if (route !== '/') {
        navigate('/')
        return true
      }
      return false
    }
    return () => {
      delete w.__resolvBack
    }
  }, [route])

  const load = useCallback(async () => {
    setError('')
    const startSeq = localMutationSeq.current
    // Show the last saved planner at once, then refresh it from the cloud.
    const cached = readDataCache(user)
    if (cached) {
      setData(cached as AppData)
      setLoaded(true)
    }
    try {
      const loaded = await loadAllData(user)
      if (localMutationSeq.current !== startSeq) return
      let nextData = loaded
      // Calendar access is granted at sign-in. Turn sync on once after login.
      if (getGcalToken() && consumeGcalLoginFlag() && !loaded.prefs.googleCalendarSync) {
        const nextPrefs = { ...loaded.prefs, googleCalendarSync: true }
        try {
          await savePrefs(user, nextPrefs)
          nextData = { ...loaded, prefs: nextPrefs }
        } catch {
          // Keep the loaded plan if the pref cannot be saved.
        }
      }
      // Automatically archive the previous year's snapshot if it has activity and is not yet saved.
      const prevYear = new Date().getFullYear() - 1
      const prevKey = String(prevYear)
      if (!nextData.workspace.yearlySnapshots?.[prevKey]) {
        const snap = computeYearSnapshot(nextData.workspace, nextData.resolutions, prevYear)
        const hasHistory =
          snap.habitsCompleted > 0 ||
          snap.stepsTaken > 0 ||
          snap.booksFinished > 0 ||
          snap.resolutionsTotal > 0 ||
          snap.journalCount > 0 ||
          snap.breatheMinutes > 0
        if (hasHistory) {
          const nextWorkspace = {
            ...nextData.workspace,
            yearlySnapshots: {
              ...(nextData.workspace.yearlySnapshots ?? {}),
              [prevKey]: snap,
            },
          }
          nextData = { ...nextData, workspace: nextWorkspace }
          void saveWorkspace(user, nextWorkspace).catch(() => {})
        }
      }
      if (localMutationSeq.current !== startSeq) return
      setData(nextData)
    } catch (e) {
      // Keep the cached view if one exists, so a slow network does not stop the app.
      if (!cached) setError(e instanceof Error ? e.message : 'Could not load your planner.')
    } finally {
      setLoaded(true)
    }
  }, [user])

  useEffect(() => {
    void load()
  }, [load])

  // Real-time Firestore sync across Web App and Android APK.
  useEffect(() => {
    const unsub = subscribeUserData(user, {
      onWorkspace: (workspace) => {
        if (pendingWorkspaceWrites.current > 0) return
        setData((prev) => {
          const next = prev ? { ...prev, workspace } : prev
          if (next) dataRef.current = next
          return next
        })
      },
      onPrefs: (prefs) => {
        if (pendingPrefsWrites.current > 0) return
        setData((prev) => {
          const next = prev ? { ...prev, prefs } : prev
          if (next) dataRef.current = next
          return next
        })
      },
      onCategories: (categories) => {
        if (pendingCategoryWrites.current > 0) return
        setData((prev) => {
          const next = prev ? { ...prev, categories } : prev
          if (next) dataRef.current = next
          return next
        })
      },
      onResolutions: (resolutions) => {
        if (pendingResolutionWrites.current > 0) return
        setData((prev) => {
          const next = prev ? { ...prev, resolutions } : prev
          if (next) dataRef.current = next
          return next
        })
      },
      onSteps: (steps) => {
        if (pendingStepWrites.current > 0) return
        setData((prev) => {
          const next = prev ? { ...prev, steps } : prev
          if (next) dataRef.current = next
          return next
        })
      },
    })

    return () => {
      unsub()
    }
  }, [user])

  // Background-preload secondary route chunks once the app is loaded so tabs work offline.
  useEffect(() => {
    if (!loaded) return
    let cancelled = false
    const preload = () => {
      if (cancelled) return
      void Promise.allSettled([
        import('./CalendarPage'),
        import('./GoalsPage'),
        import('./VisionPage'),
        import('./ModulesPages'),
        import('./CategoryPage'),
        import('./Completion'),
        import('./Awards'),
        import('./Settings'),
        import('./Tour'),
        import('./Invite'),
      ])
    }
    const timer = window.setTimeout(preload, 350)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [loaded])

  // Keep the device cache in step with the latest changes.
  useEffect(() => {
    if (data) writeDataCache(user, data)
  }, [data, user])

  // Each screen gets its own browser tab title.
  useEffect(() => {
    if (!data) return
    let title = 'Resolv — Plan your year around what truly matters'
    if (route === '/') title = 'Today · Resolv'
    else if (route === '/calendar') title = 'Calendar · Resolv'
    else if (route === '/resolutions' || route === '/goals') title = 'Resolutions · Resolv'
    else if (route === '/library') title = 'Library · Resolv'
    else if (route === '/journal') title = 'Journal · Resolv'
    else if (route === '/finance') title = 'Finance · Resolv'
    else if (route === '/vision') title = 'Vision Board · Resolv'
    else if (route === '/history') title = 'History · Resolv'
    else if (route === '/awards') title = 'League · Resolv'
    else if (route === '/settings') title = 'Settings · Resolv'
    else if (route.startsWith('/invite/')) title = 'Invite · Resolv'
    else if (route.startsWith('/c/')) {
      const category = data.categories.find((item) => item.id === route.slice(3))
      title = category ? `${category.name} · Resolv` : 'Area not found · Resolv'
    } else if (route.startsWith('/complete/')) {
      const resolution = data.resolutions.find((item) => item.id === route.slice(10))
      title = resolution ? `${resolution.title} · Complete · Resolv` : 'Resolution not found · Resolv'
    } else title = 'Page not found · Resolv'
    document.title = title
  }, [route, data])

  // Show a back-to-top button once the page is long.
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const fireAlarm = useCallback(
    (title: string, body: string, theme: Theme | 'app', label: string, toneOverride?: typeof data extends null ? never : NonNullable<typeof data>['prefs']['alarmTone']) => {
      const color =
        theme === 'app'
          ? APP_THEME_META.find((item) => item.id === data?.prefs.appTheme)?.swatch[1]
          : THEME_META[theme].accent
      // bannerStyle "off" keeps only browser alerts and sound.
      if (data?.prefs.bannerStyle !== 'off') setAlarm({ title, body, theme, label })
      showNotification(`${label}: ${title}`, body, color)
      if (data?.prefs.alarmSound !== false) {
        playChime(theme === 'app' ? 'app' : 'category', toneOverride ?? data?.prefs.alarmTone ?? 'chime')
      }
      buzz([350, 120, 350, 120, 500])
    },
    [data],
  )

  // Alarm clock: checks the time every 15 seconds while the app is open.
  useEffect(() => {
    if (!data || !data.prefs.notifications) return
    const check = () => {
      const now = new Date()
      const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`
      const day = todayISO()
      let fired: Record<string, boolean> = {}
      try {
        fired = JSON.parse(localStorage.getItem('resolv:alarms') ?? localStorage.getItem('stride:alarms') ?? '{}') as Record<string, boolean>
      } catch {
        fired = {}
      }
      let changed = false
      const fire = (
        key: string,
        title: string,
        body: string,
        theme: Theme | 'app',
        label: string,
      ) => {
        const full = `${day}:${key}`
        if (fired[full]) return
        fired[full] = true
        changed = true
        fireAlarm(title, body, theme, label)
      }
      if (data.prefs.reminderDaily && hhmm === data.prefs.dailyTime)
        fire(
          'daily',
          'Daily check-in',
          `Pick one step and move it forward today, ${user.name?.split(' ')[0] ?? 'friend'}.`,
          'app',
          'Daily check-in',
        )
      if (data.prefs.reminderResolutions)
        for (const resolution of data.resolutions) {
          if (resolution.reminderTime !== hhmm || resolution.completedAt !== null) continue
          const category = data.categories.find((item) => item.id === resolution.categoryId)
          fire(
            `r:${resolution.id}`,
            resolution.title,
            `Time to work on ${category ? category.name : 'your resolution'}.`,
            category?.theme ?? 'other',
            `${category?.name ?? 'Resolution'} reminder`,
          )
        }
      for (const habit of data.workspace.habits) {
        if (!habit.reminderTime || habit.reminderTime !== hhmm) continue
        if (!isHabitScheduledOn(habit, day)) continue
        const full = `${day}:h:${habit.id}`
        if (fired[full]) continue
        fired[full] = true
        changed = true
        fireAlarm(
          habit.title,
          `Time for your ${habit.title} habit.`,
          'app',
          'Habit reminder',
          habit.alarmTone,
        )
      }
      if (changed) {
        // Keep only today's keys.
        const next: Record<string, boolean> = {}
        for (const key of Object.keys(fired)) if (key.startsWith(`${day}:`)) next[key] = true
        try {
          localStorage.setItem('resolv:alarms', JSON.stringify(next))
        } catch {
          // Ignore storage errors.
        }
      }
    }
    check()
    const timer = setInterval(check, 15_000)
    return () => clearInterval(timer)
  }, [data, fireAlarm, user.name])

  const stats = useMemo(() => statsOf(data ?? EMPTY_DATA), [data])

  // Automatic Google Calendar sync. Every timed calendar event that is not
  // synced yet is pushed as soon as it exists. Edits reuse the Google event id.
  // Old saved tasks are left untouched and are not synced.
  const gcalBusy = useRef<Set<string>>(new Set())
  const gcalFailed = useRef<Set<string>>(new Set())
  const dataRef = useRef<AppData | null>(data)
  dataRef.current = data
  const [gcalTick, setGcalTick] = useState(0)

  useEffect(() => {
    const refresh = () => {
      gcalFailed.current.clear()
      setGcalTick((t) => t + 1)
    }
    window.addEventListener('resolv:gcal', refresh)
    return () => window.removeEventListener('resolv:gcal', refresh)
  }, [])

  useEffect(() => {
    gcalFailed.current.clear()
  }, [data?.prefs.googleCalendarSync])

  useEffect(() => {
    if (!data || !data.prefs.googleCalendarSync) return
    if (!getGcalToken()) return
    const ws = data.workspace
    const pendingEvents = ws.events.filter(
      (ev) =>
        !ev.allDay &&
        Boolean(ev.startTime) &&
        !ev.googleSynced &&
        !gcalBusy.current.has(`e:${ev.id}`) &&
        !gcalFailed.current.has(`e:${ev.id}`),
    )
    if (pendingEvents.length === 0) return

    const applySynced = (id: string, eventId?: string) => {
      const current = dataRef.current
      if (!current) return
      const workspace = {
        ...current.workspace,
        events: current.workspace.events.map((ev) =>
          ev.id === id
            ? { ...ev, googleSynced: true, googleEventId: eventId ?? ev.googleEventId ?? null }
            : ev,
        ),
      }
      const nextData = { ...current, workspace }
      dataRef.current = nextData
      setData(nextData)
      void saveWorkspace(user, workspace)
    }

    void (async () => {
      for (const ev of pendingEvents) {
        const key = `e:${ev.id}`
        if (gcalBusy.current.has(key)) continue
        gcalBusy.current.add(key)
        const res = await syncEventToGoogleCalendar(ev)
        gcalBusy.current.delete(key)
        if (res.status === 'synced') applySynced(ev.id, res.eventId)
        else if (res.status === 'needs-auth') return
        else gcalFailed.current.add(key)
      }
    })()
  }, [data, user, gcalTick])

  // Publish only progress counts for friends and groups. Titles stay private.
  useEffect(() => {
    if (!data) return
    const timer = window.setTimeout(() => {
      const name = data.prefs.displayName || user.name || user.email || 'friend'
      void saveProfile(user, {
        name,
        picture: user.picture ?? '',
        level: stats.level.level,
        xp: stats.xp,
        streakCurrent: stats.streak.current,
        streakBest: stats.streak.best,
        areas: new Set(data.resolutions.map((item) => item.categoryId)).size,
        resolutionsSet: data.resolutions.length,
        resolutionsCompleted: stats.completed,
        stepsDone: stats.stepsDone,
        dailyLog: buildDailyLog(data),
      }).catch(() => {
        // Sharing is optional; a failed profile save must not stop the app.
      })
    }, 500)
    return () => window.clearTimeout(timer)
  }, [data, stats, user])

  // A browser alert for badges and level ups when the user wants win alerts.
  function notifyAwards(
    awards: { badges: Badge[]; levelUp?: { from: number; to: number } },
    theme: Theme,
    areaName: string,
  ) {
    if (!data || !data.prefs.notifications || !data.prefs.reminderAchievements) return
    const wins = [
      ...awards.badges.map((badge) => badge.title),
      ...(awards.levelUp ? [`Level ${awards.levelUp.to} unlocked`] : []),
    ]
    if (wins.length === 0) return
    showNotification(`New win in ${areaName}`, wins.join(' · '), THEME_META[theme].accent)
  }

  // Shows a big cheer pop-up for every finished step, progress mark, badge or win.
  function commitStep(result: StepResult) {
    const currentData = dataRef.current
    if (!currentData) return
    const before = statsOf(currentData)
    const previousStep = currentData.steps.find((item) => item.id === result.step.id)
    const next = mergeStep(currentData, result)
    const after = statsOf(next)
    dataRef.current = next
    writeDataCache(user, next)
    setData(next)
    const awards = freshAwards(before, after)
    const step = result.step
    const resolution =
      result.resolution ??
      currentData.resolutions.find((item) => item.id === step.resolutionId) ??
      null
    const category = currentData.categories.find((item) => item.id === resolution?.categoryId)
    const theme = category?.theme ?? 'other'

    if (result.completedNow && resolution) {
      setToast('')
      const here = window.location.hash || '#/'
      if (!here.startsWith('#/complete/')) celebrationReturn.current = here
      navigate(`/complete/${resolution.id}`)
      openCelebration({
        kind: 'resolution',
        eyebrow: 'Resolution complete',
        title: resolution.title,
        subtitle: category ? `${category.name} · every step done` : 'Every step done',
        xp: '+100 XP',
        theme,
        ...awards,
      })
      notifyAwards(awards, theme, category?.name ?? 'Resolv')
      return
    }

    if (step.done && !previousStep?.done) {
      setToast('')
      openCelebration({
        kind: 'step',
        eyebrow: 'Step complete',
        title: step.title,
        subtitle: resolution ? `Inside “${resolution.title}”` : '',
        xp: '+20 XP',
        theme,
        ...awards,
      })
      notifyAwards(awards, theme, category?.name ?? 'Resolv')
      return
    }

    if (!step.done) {
      const gained = step.current > (previousStep?.current ?? 0)
      if (previousStep?.done || !gained) {
        setToast('Step reopened.')
        return
      }
    }

    // Counted step with a little more progress.
    const unit = step.unit ? ` ${step.unit}` : ''
    const target = step.target !== null ? formatNumber(step.target) : ''
    setToast('')
    openCelebration({
      kind: 'progress',
      eyebrow: 'Progress logged',
      title: step.title,
      subtitle: `${formatNumber(step.current)} / ${target}${unit}${resolution ? ` · ${resolution.title}` : ''}`,
      xp: '+5 XP',
      theme,
      ...awards,
    })
    notifyAwards(awards, theme, category?.name ?? 'Resolv')
  }

  const applyData = useCallback(
    (updater: (previous: AppData) => AppData) => {
      const current = dataRef.current
      if (!current) return null
      const next = updater(current)
      dataRef.current = next
      writeDataCache(user, next)
      setData(next)
      return next
    },
    [user],
  )

  const actions: Actions = {
    async saveResolution(draft: ResolutionDraft, id?: string) {
      pendingResolutionWrites.current += 1
      pendingStepWrites.current += 1
      try {
        if (id) {
          const result = await updateResolution(user, id, {
            categoryId: draft.categoryId,
            title: draft.title,
            why: draft.why,
            startDate: draft.startDate,
            endDate: draft.endDate,
            reminderTime: draft.reminderTime,
            ...(draft.linkedHabitId !== undefined ? { linkedHabitId: draft.linkedHabitId } : {}),
            ...(draft.pillar !== undefined ? { pillar: draft.pillar } : {}),
          } as Partial<Resolution>)
          applyData((previous) => ({
            ...previous,
            resolutions: previous.resolutions.map((item) =>
              item.id === id ? result : item,
            ),
          }))
          const currentSnapshot = dataRef.current
          if (draft.steps !== undefined && currentSnapshot) {
            const existing = currentSnapshot.steps.filter((s) => s.resolutionId === id)
            const keptIds = new Set(draft.steps.map((s) => s.id).filter(Boolean) as string[])
            const removedIds = new Set(existing.filter((s) => !keptIds.has(s.id)).map((s) => s.id))
            for (const stepId of removedIds) {
              await deleteStep(user, stepId)
            }
            const updatedSteps = new Map<string, Step>()
            for (const s of draft.steps) {
              if (!s.id) continue
              const prev = existing.find((item) => item.id === s.id)
              if (!prev) continue
              const prevSize = prev.stepSize ?? null
              const nextSize = s.stepSize ?? null
              const nextDone = s.target !== null ? prev.current >= s.target : prev.done
              if (
                prev.title !== s.title ||
                prev.unit !== s.unit ||
                prev.target !== s.target ||
                prevSize !== nextSize ||
                prev.done !== nextDone
              ) {
                const savedStep = await updateStep(user, s.id, {
                  title: s.title,
                  unit: s.unit,
                  target: s.target,
                  stepSize: nextSize,
                  done: nextDone,
                })
                updatedSteps.set(s.id, savedStep)
              }
            }
            const createdSteps: Step[] = []
            for (const s of draft.steps) {
              if (s.id) continue
              const created = await createStep(user, id, {
                title: s.title,
                unit: s.unit,
                target: s.target,
                stepSize: s.stepSize ?? null,
              })
              createdSteps.push(created)
            }
            applyData((previous) => ({
              ...previous,
              steps: [
                ...previous.steps
                  .filter((s) => !removedIds.has(s.id))
                  .map((s) => updatedSteps.get(s.id) ?? s),
                ...createdSteps,
              ],
            }))
            const finalResSteps = [
              ...existing
                .filter((s) => !removedIds.has(s.id))
                .map((s) => updatedSteps.get(s.id) ?? s),
              ...createdSteps,
            ]
            if (finalResSteps.length > 0) {
              const allDone = finalResSteps.every((s) => s.done)
              if (allDone && result.completedAt === null) {
                const completedRes = await updateResolution(user, id, {
                  completedAt: Date.now(),
                } as Partial<Resolution>)
                applyData((previous) => ({
                  ...previous,
                  resolutions: previous.resolutions.map((item) =>
                    item.id === id ? completedRes : item,
                  ),
                }))
              } else if (!allDone && result.completedAt !== null) {
                const reopenedRes = await updateResolution(user, id, {
                  completedAt: null,
                } as Partial<Resolution>)
                applyData((previous) => ({
                  ...previous,
                  resolutions: previous.resolutions.map((item) =>
                    item.id === id ? reopenedRes : item,
                  ),
                }))
              }
            }
          }
          const afterStepSnapshot = dataRef.current
          const hasStepsAfterEdit =
            draft.steps !== undefined
              ? draft.steps.length > 0
              : Boolean(afterStepSnapshot?.steps.some((s) => s.resolutionId === id))
          if (hasStepsAfterEdit && afterStepSnapshot) {
            if (result.linkedHabitId) {
              const clearedRes = await updateResolution(user, id, {
                linkedHabitId: null,
              } as Partial<Resolution>)
              applyData((previous) => ({
                ...previous,
                resolutions: previous.resolutions.map((item) =>
                  item.id === id ? clearedRes : item,
                ),
              }))
            }
            if (afterStepSnapshot.workspace.habits.some((h) => h.linkedResolutionId === id)) {
              void actions.saveWorkspace((prev) => ({
                ...prev,
                habits: prev.habits.map((h) =>
                  h.linkedResolutionId === id ? { ...h, linkedResolutionId: null } : h,
                ),
              }))
            }
          } else if (
            (draft.linkedHabitIds || (draft.newHabits && draft.newHabits.length > 0)) &&
            afterStepSnapshot
          ) {
            const linkedSet = new Set(draft.linkedHabitIds ?? [])
            const cat = afterStepSnapshot.categories.find((c) => c.id === result.categoryId)
            const pillar = cat ? pillarForTheme(cat.theme) : 'life'
            const color = cat ? habitColorForTheme(cat.theme) : 'sage'
            const todayStr = todayISO()
            const createdHabits = (draft.newHabits ?? []).map((nh, i) => ({
              id: `hab-${Date.now()}-${i}`,
              title: nh.title,
              icon: (pillar === 'mind' ? 'meditation' : pillar === 'life' ? 'work' : 'fitness') as 'meditation' | 'work' | 'fitness',
              pillar,
              categoryId: result.categoryId || null,
              cadence: nh.cadence,
              target: nh.target,
              unit: nh.unit,
              color,
              xp: HABIT_XP,
              flower: (['daisy', 'cosmos', 'tulip', 'lavender', 'poppy', 'sunflower'] as const)[i % 6]!,
              logs: {},
              daysOfWeek: nh.cadence === 'daily' || nh.cadence === 'weekly' ? [0, 1, 2, 3, 4, 5, 6] : [],
              onceDate: nh.cadence === 'once' ? todayStr : null,
              reminderTime: null,
              linkedResolutionId: id,
              createdAt: Date.now() + i,
            }))
            void actions.saveWorkspace((prev) => ({
              ...prev,
              habits: [
                ...prev.habits.map((h) => {
                  if (linkedSet.has(h.id))
                    return {
                      ...h,
                      linkedResolutionId: id,
                      ...(cat ? { categoryId: cat.id, pillar, color } : {}),
                    }
                  if (h.linkedResolutionId === id) return { ...h, linkedResolutionId: null }
                  return h
                }),
                ...createdHabits,
              ],
            }))
          }
          setToast('Resolution updated.')
        } else {
          const result = await createResolution(user, {
            categoryId: draft.categoryId,
            title: draft.title,
            why: draft.why,
            startDate: draft.startDate,
            endDate: draft.endDate,
            reminderTime: draft.reminderTime,
            steps: draft.steps,
          })
          const currentSnapshot = dataRef.current
          if (
            (!draft.steps || draft.steps.length === 0) &&
            ((draft.linkedHabitIds && draft.linkedHabitIds.length > 0) ||
              (draft.newHabits && draft.newHabits.length > 0)) &&
            currentSnapshot
          ) {
            const linkedSet = new Set(draft.linkedHabitIds ?? [])
            const cat = currentSnapshot.categories.find(
              (c) => c.id === result.resolution.categoryId,
            )
            const pillar = cat ? pillarForTheme(cat.theme) : 'life'
            const color = cat ? habitColorForTheme(cat.theme) : 'sage'
            const todayStr = todayISO()
            const createdHabits = (draft.newHabits ?? []).map((nh, i) => ({
              id: `hab-${Date.now()}-${i}`,
              title: nh.title,
              icon: (pillar === 'mind' ? 'meditation' : pillar === 'life' ? 'work' : 'fitness') as 'meditation' | 'work' | 'fitness',
              pillar,
              categoryId: result.resolution.categoryId || null,
              cadence: nh.cadence,
              target: nh.target,
              unit: nh.unit,
              color,
              xp: HABIT_XP,
              flower: (['daisy', 'cosmos', 'tulip', 'lavender', 'poppy', 'sunflower'] as const)[i % 6]!,
              logs: {},
              daysOfWeek: nh.cadence === 'daily' || nh.cadence === 'weekly' ? [0, 1, 2, 3, 4, 5, 6] : [],
              onceDate: nh.cadence === 'once' ? todayStr : null,
              reminderTime: null,
              linkedResolutionId: result.resolution.id,
              createdAt: Date.now() + i,
            }))
            void actions.saveWorkspace((prev) => ({
              ...prev,
              habits: [
                ...prev.habits.map((h) =>
                  linkedSet.has(h.id) ? { ...h, linkedResolutionId: result.resolution.id } : h,
                ),
                ...createdHabits,
              ],
            }))
          }
          const bookStep = result.steps.find((s) => /book/i.test(s.unit) || /book/i.test(s.title))
          const titleBookMatch = draft.title.match(/(\d+)\s+books?/i)
          const syncedBookGoal = bookStep?.target ?? (titleBookMatch ? Number(titleBookMatch[1]) : null)
          if (
            syncedBookGoal &&
            syncedBookGoal > 0 &&
            currentSnapshot &&
            syncedBookGoal !== currentSnapshot.prefs.readingGoalYear
          ) {
            pendingPrefsWrites.current += 1
            void savePrefs(user, { ...currentSnapshot.prefs, readingGoalYear: syncedBookGoal })
              .then((saved) => {
                applyData((prev) => ({ ...prev, prefs: saved }))
              })
              .finally(() => {
                pendingPrefsWrites.current = Math.max(0, pendingPrefsWrites.current - 1)
              })
          }
          applyData((previous) => ({
            ...previous,
            resolutions: [result.resolution, ...previous.resolutions],
            steps: [...previous.steps, ...result.steps],
          }))
          setToast(
            draft.steps && draft.steps.length > 0
              ? 'Resolution added. Your steps are ready!'
              : 'Resolution added. Let’s go!',
          )
        }
      } finally {
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
      }
    },
    async deleteResolution(id: string) {
      pendingResolutionWrites.current += 1
      pendingStepWrites.current += 1
      try {
        await deleteResolution(user, id)
        applyData((previous) => ({
          ...previous,
          resolutions: previous.resolutions.filter((item) => item.id !== id),
          steps: previous.steps.filter((item) => item.resolutionId !== id),
        }))
        setToast('Resolution deleted.')
      } finally {
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
      }
    },
    async reopenResolution(id: string) {
      pendingResolutionWrites.current += 1
      try {
        const result = await reopenResolution(user, id)
        applyData((previous) => ({
          ...previous,
          resolutions: previous.resolutions.map((item) =>
            item.id === id ? result : item,
          ),
        }))
        setToast('Resolution reopened. You can keep going.')
      } finally {
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
      }
    },
    async completeResolution(id: string) {
      pendingResolutionWrites.current += 1
      try {
        const result = await completeResolution(user, id)
        const currentSnapshot = dataRef.current
        if (!currentSnapshot) return
        const before = statsOf(currentSnapshot)
        const next = applyData((previous) => ({
          ...previous,
          resolutions: previous.resolutions.map((item) =>
            item.id === id ? result.resolution : item,
          ),
        }))
        if (result.completedNow && next) {
          const category = currentSnapshot.categories.find(
            (item) => item.id === result.resolution.categoryId,
          )
          setToast('')
          const here = window.location.hash || '#/'
          if (!here.startsWith('#/complete/')) celebrationReturn.current = here
          navigate(`/complete/${id}`)
          const awards = freshAwards(before, statsOf(next))
          const theme = category?.theme ?? 'other'
          openCelebration({
            kind: 'resolution',
            eyebrow: 'Resolution complete',
            title: result.resolution.title,
            subtitle: category ? `${category.name} · you did it!` : 'You did it!',
            xp: '+100 XP',
            theme,
            ...awards,
          })
          notifyAwards(awards, theme, category?.name ?? 'Resolv')
        }
      } finally {
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
      }
    },
    async addStep(resolutionId: string, draft: StepDraft) {
      pendingStepWrites.current += 1
      pendingResolutionWrites.current += 1
      try {
        const result = await createStep(user, resolutionId, {
          title: draft.title,
          unit: draft.unit,
          target: draft.target,
          stepSize: draft.stepSize ?? null,
        })
        const currentSnapshot = dataRef.current
        const existingRes = currentSnapshot?.resolutions.find((r) => r.id === resolutionId)
        if (existingRes?.linkedHabitId) {
          const cleared = await updateResolution(user, resolutionId, {
            linkedHabitId: null,
          } as Partial<Resolution>)
          applyData((previous) => ({
            ...previous,
            resolutions: previous.resolutions.map((item) =>
              item.id === resolutionId ? cleared : item,
            ),
            steps: [...previous.steps, result],
          }))
        } else {
          applyData((previous) => ({ ...previous, steps: [...previous.steps, result] }))
        }
        if (dataRef.current?.workspace.habits.some((h) => h.linkedResolutionId === resolutionId)) {
          void actions.saveWorkspace((prev) => ({
            ...prev,
            habits: prev.habits.map((h) =>
              h.linkedResolutionId === resolutionId ? { ...h, linkedResolutionId: null } : h,
            ),
          }))
        }
        setToast('Step added.')
      } finally {
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
      }
    },
    async setStepDone(stepId: string, done: boolean) {
      localMutationSeq.current += 1
      pendingStepWrites.current += 1
      pendingResolutionWrites.current += 1
      tapFeedback()
      try {
        const currentData = dataRef.current
        const existing = currentData?.steps.find((s) => s.id === stepId)
        if (currentData && existing) {
          const now = Date.now()
          const nextStep: Step = {
            ...existing,
            done,
            doneAt: done ? (existing.doneAt || now) : null,
            updatedAt: now,
          }
          const res = currentData.resolutions.find((r) => r.id === existing.resolutionId) ?? null
          const siblingSteps = currentData.steps.map((s) => (s.id === stepId ? nextStep : s)).filter((s) => s.resolutionId === existing.resolutionId)
          const allDone = siblingSteps.length > 0 && siblingSteps.every((s) => s.done)
          const completedNow = Boolean(res && allDone && res.completedAt === null)
          const nextRes = res
            ? allDone && res.completedAt === null
              ? { ...res, completedAt: now, updatedAt: now }
              : !allDone && res.completedAt !== null
                ? { ...res, completedAt: null, updatedAt: now }
                : res
            : null
          commitStep({ step: nextStep, resolution: nextRes, completedNow })
          try {
            await setStepDone(user, stepId, done)
          } catch (err) {
            dataRef.current = currentData
            writeDataCache(user, currentData)
            setData(currentData)
            closeCelebration()
            throw err
          }
          return
        }
        const result = await setStepDone(user, stepId, done)
        commitStep(result)
      } finally {
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
      }
    },
    async logStep(stepId: string, amount: number) {
      localMutationSeq.current += 1
      pendingStepWrites.current += 1
      pendingResolutionWrites.current += 1
      tapFeedback()
      try {
        const currentData = dataRef.current
        const existing = currentData?.steps.find((s) => s.id === stepId)
        if (currentData && existing) {
          const now = Date.now()
          const maxTarget = existing.target !== null ? existing.target : Infinity
          const nextCurrent = Math.max(0, Math.min(maxTarget, existing.current + amount))
          const nextDone = existing.target !== null && nextCurrent >= existing.target
          const nextStep: Step = {
            ...existing,
            current: nextCurrent,
            done: nextDone,
            doneAt: nextDone ? (existing.done && existing.doneAt ? existing.doneAt : now) : null,
            updatedAt: now,
          }
          const res = currentData.resolutions.find((r) => r.id === existing.resolutionId) ?? null
          const siblingSteps = currentData.steps.map((s) => (s.id === stepId ? nextStep : s)).filter((s) => s.resolutionId === existing.resolutionId)
          const allDone = siblingSteps.length > 0 && siblingSteps.every((s) => s.done)
          const completedNow = Boolean(res && allDone && res.completedAt === null)
          const nextRes = res
            ? allDone && res.completedAt === null
              ? { ...res, completedAt: now, updatedAt: now }
              : !allDone && res.completedAt !== null
                ? { ...res, completedAt: null, updatedAt: now }
                : res
            : null
          commitStep({ step: nextStep, resolution: nextRes, completedNow })
          try {
            await logStep(user, stepId, amount)
          } catch (err) {
            dataRef.current = currentData
            writeDataCache(user, currentData)
            setData(currentData)
            closeCelebration()
            throw err
          }
          return
        }
        const result = await logStep(user, stepId, amount)
        commitStep(result)
      } finally {
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
      }
    },
    async deleteStep(stepId: string) {
      pendingStepWrites.current += 1
      try {
        await deleteStep(user, stepId)
        applyData((previous) => ({
          ...previous,
          steps: previous.steps.filter((item) => item.id !== stepId),
        }))
        setToast('Step removed.')
      } finally {
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
      }
    },
    async saveCategory(draft: CategoryDraft, id?: string) {
      pendingCategoryWrites.current += 1
      try {
        if (id) {
          const result = await updateCategory(user, id, draft)
          applyData((previous) => ({
            ...previous,
            categories: previous.categories.map((item) =>
              item.id === id ? result : item,
            ),
          }))
          setToast('Area updated.')
        } else {
          const result = await createCategory(user, {
            name: draft.name,
            theme: draft.theme,
            banner: draft.banner,
          })
          applyData((previous) => ({
            ...previous,
            categories: [...previous.categories, result],
          }))
          setToast(`${result.name} added with its own themed page.`)
        }
      } finally {
        pendingCategoryWrites.current = Math.max(0, pendingCategoryWrites.current - 1)
      }
    },
    async deleteCategory(id: string) {
      pendingCategoryWrites.current += 1
      pendingResolutionWrites.current += 1
      pendingStepWrites.current += 1
      try {
        await deleteCategory(user, id)
        applyData((previous) => {
          const removed = new Set(
            previous.resolutions
              .filter((item) => item.categoryId === id)
              .map((item) => item.id),
          )
          return {
            ...previous,
            categories: previous.categories.filter((item) => item.id !== id),
            resolutions: previous.resolutions.filter((item) => item.categoryId !== id),
            steps: previous.steps.filter((item) => !removed.has(item.resolutionId)),
          }
        })
        setToast('Area deleted.')
        if (window.location.hash.startsWith('#/c/')) navigate('/')
      } finally {
        pendingCategoryWrites.current = Math.max(0, pendingCategoryWrites.current - 1)
        pendingResolutionWrites.current = Math.max(0, pendingResolutionWrites.current - 1)
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
      }
    },
    async savePrefs(prefs) {
      pendingPrefsWrites.current += 1
      pendingStepWrites.current += 1
      try {
        const result = await savePrefs(user, prefs)
        const nextGoal = result.readingGoalYear
        const stepsToPersist: Array<{ id: string; target: number; done: boolean }> = []
        applyData((previous) => {
          const updatedSteps =
            typeof nextGoal === 'number' && nextGoal > 0
              ? previous.steps.map((s) => {
                  if (s.target !== null && /book/i.test(s.unit) && s.target !== nextGoal) {
                    const nextDone = s.current >= nextGoal
                    stepsToPersist.push({ id: s.id, target: nextGoal, done: nextDone })
                    return { ...s, target: nextGoal, done: nextDone }
                  }
                  return s
                })
              : previous.steps
          return { ...previous, prefs: result, steps: updatedSteps }
        })
        for (const item of stepsToPersist) {
          await updateStep(user, item.id, { target: item.target, done: item.done })
        }
        setToast('Settings saved.')
      } finally {
        pendingPrefsWrites.current = Math.max(0, pendingPrefsWrites.current - 1)
        pendingStepWrites.current = Math.max(0, pendingStepWrites.current - 1)
      }
    },
    async saveWorkspace(
      workspaceOrUpdater: WorkspaceData | ((previous: WorkspaceData) => WorkspaceData),
    ) {
      const current = dataRef.current
      if (!current) return
      localMutationSeq.current += 1
      pendingWorkspaceWrites.current += 1
      const nextWorkspace =
        typeof workspaceOrUpdater === 'function'
          ? workspaceOrUpdater(current.workspace)
          : workspaceOrUpdater
      const nextData: AppData = { ...current, workspace: nextWorkspace }
      dataRef.current = nextData
      writeDataCache(user, nextData)
      setData(nextData)
      try {
        await saveWorkspace(user, nextWorkspace)
      } finally {
        pendingWorkspaceWrites.current = Math.max(0, pendingWorkspaceWrites.current - 1)
      }
    },
    testAlarm(sample?: AlarmSample) {
      const next = sample ?? { theme: 'app' as const }
      fireAlarm(
        next.title ?? 'Test alarm',
        next.body ?? 'This is how your Resolv reminder looks and sounds.',
        next.theme,
        next.label ?? 'Test alarm',
      )
    },
    async deleteAccount() {
      await deleteAccount(user)
      // Also delete Firebase Auth user
      const { deleteUser } = await import('firebase/auth')
      const { auth } = await import('./firebase')
      if (auth.currentUser) await deleteUser(auth.currentUser)
      onSignedOut()
    },
  }

  async function signOut() {
    try {
      if (Capacitor.isNativePlatform()) {
        await FirebaseAuthentication.signOut()
      }
      const { signOut: firebaseSignOut } = await import('firebase/auth')
      const { auth } = await import('./firebase')
      await firebaseSignOut(auth)
    } catch {
      // Sign out locally even if the request fails.
    }
    clearGcalToken()
    onSignedOut()
  }

  async function enableBrowserAlerts() {
    const next = await askPermission()
    setPerm(next)
    if (next === 'granted') {
      if (data && !data.prefs.notifications) {
        try {
          await actions.savePrefs({ ...data.prefs, notifications: true })
          setData((previous) =>
            previous ? { ...previous, prefs: { ...previous.prefs, notifications: true } } : previous,
          )
        } catch {
          // The toggle still lets the user save again.
        }
      } else {
        const color =
          APP_THEME_META.find((item) => item.id === data?.prefs.appTheme)?.swatch[1] ?? '#b4532a'
        showNotification('Resolv alerts are on', 'You will get your reminders here.', color)
      }
    }
  }

  if (!loaded)
    return (
      <div className="boot">
        <div className="spinner" aria-label="Loading" />
      </div>
    )

  if (error || !data)
    return (
      <div className="boot">
        <div className="boot-card">
          <p role="alert" className="error">
            {error || 'Could not load your planner.'}
          </p>
          <div className="boot-actions">
            <button
              className="primary"
              onClick={() => {
                setLoaded(false)
                void load()
              }}
            >
              Try again
            </button>
            <button className="ghost" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    )

  const base = data.prefs.displayName || user.name || user.email || 'friend'
  const firstName = base.split(' ')[0]!
  const profile: User = { ...user, name: base }
  const activeCategoryId = route.startsWith('/c/') ? route.slice(3) : null
  const completeId = route.startsWith('/complete/') ? route.slice(10) : null
  const inviteCode = route.startsWith('/invite/') ? route.slice(8) : null

  const railCollapsed = data.prefs.railCollapsed ?? true

  return (
    <div className={`layout ${railCollapsed ? 'rail-collapsed' : 'rail-expanded'}`} data-app-theme={data.prefs.appTheme}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('main-content')
          main?.focus()
          main?.scrollIntoView()
        }}
      >
        Skip to main content
      </a>
      <div className="ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <aside className={`sidebar ${railCollapsed ? 'is-rail' : ''}`}>
        <div className="rail-top">
          {!railCollapsed && (
            <a className="side-brand" href="#/">
              <span className="brand-seal resolv-brand-seal" aria-hidden="true">
                <ResolvLogo size={36} variant="icon" animated />
              </span>
              <span className="side-brand-text">
                <strong>Resolv</strong>
                <small>Year Planner {year}</small>
              </span>
            </a>
          )}
          <button
            type="button"
            className="rail-toggle"
            onClick={() => void actions.savePrefs({ ...data.prefs, railCollapsed: !railCollapsed })}
            title={railCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={railCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {railCollapsed ? (
                <path d="m7 17 5-5-5-5M13 17l5-5-5-5" />
              ) : (
                <path d="m17 17-5-5 5-5M11 17l-5-5 5-5" />
              )}
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="rail-add-btn"
          onClick={() => setResModal({ resolution: null })}
          aria-label="Add a resolution or area"
          title="Quick add"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {!railCollapsed && <em>Quick add</em>}
        </button>

        <nav className="side-nav" aria-label="Main">
          {[
            { href: '#/', r: '/', label: 'Today', icon: 'M4 11.5 12 4l8 7.5M6 10v9h12v-9M10 19v-5h4v5' },
            { href: '#/calendar', r: '/calendar', label: 'Calendar', icon: 'M4 6h16v14H4zM8 3v4M16 3v4M4 10h16' },
            { href: '#/resolutions', r: '/resolutions', label: 'Resolutions', icon: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z' },
            { href: '#/vision', r: '/vision', label: 'Vision Board', icon: 'M4 6h16v12H4zM8 18v2M16 18v2M8 10h3v3H8zM13 11h3M13 14h3' },
            { href: '#/journal', r: '/journal', label: 'Journal', icon: 'M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4 9.5-9.5Z' },
            { href: '#/library', r: '/library', label: 'Library', icon: 'M4 5.5h6.5A2.5 2.5 0 0 1 13 8v11a2 2 0 0 0-2-2H4V5.5ZM20 5.5h-6.5A2.5 2.5 0 0 0 11 8v11a2 2 0 0 1 2-2H20V5.5Z' },
            { href: '#/finance', r: '/finance', label: 'Finance', icon: 'M4 7h16v11H4zM15 12.5h5' },
            { href: '#/history', r: '/history', label: 'History', icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2' },
            { href: '#/awards', r: '/awards', label: 'League', icon: 'M12 14a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM8.5 13.5 7 21l5-2.6L17 21l-1.5-7.5' },
          ].map((item) => (
            <a
              key={item.r}
              href={item.href}
              className={`side-link ${route === item.r ? 'active' : ''}`}
              title={item.label}
            >
              <span className="side-ico" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={item.icon} />
                </svg>
              </span>
              {!railCollapsed && <span>{item.label}</span>}
            </a>
          ))}

          {!railCollapsed && (
            <>
              <div className="side-label">
                <span>Your {year} Areas</span>
              </div>
              {data.categories
                .filter(
                  (category) =>
                    category.id === activeCategoryId ||
                    data.resolutions.some((resolution) => resolution.categoryId === category.id),
                )
                .map((category) => (
                  <a
                    key={category.id}
                    href={`#/c/${category.id}`}
                    className={`side-link ${activeCategoryId === category.id ? 'active' : ''}`}
                    data-theme={category.theme}
                  >
                    <span className="side-ico">
                      <ThemeMark theme={category.theme} size={18} />
                    </span>
                    <span>{category.name}</span>
                  </a>
                ))}
            </>
          )}
        </nav>

        <div className="rail-bottom">
          <a
            href="#/settings"
            className={`side-link ${route === '/settings' ? 'active' : ''}`}
            data-tour="settings"
            title="Settings"
          >
            <span className="side-ico" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
              </svg>
            </span>
            {!railCollapsed && <span>Settings</span>}
          </a>

          <a href="#/awards" className="rail-level-ring" title={`Level ${stats.level.level} · ${stats.level.percent}%`}>
            <svg width="34" height="34" viewBox="0 0 34 34">
              <circle cx="17" cy="17" r="14" fill="none" stroke="rgba(43,38,34,0.12)" strokeWidth="3" />
              <circle
                cx="17"
                cy="17"
                r="14"
                fill="none"
                stroke="var(--accent, #b4532a)"
                strokeWidth="3"
                strokeDasharray={`${(stats.level.percent / 100) * 87.9} 87.9`}
                transform="rotate(-90 17 17)"
                strokeLinecap="round"
              />
              <text x="17" y="21" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">
                {stats.level.level}
              </text>
            </svg>
            {!railCollapsed && <span>Level {stats.level.level}</span>}
          </a>

          {!railCollapsed && (
            <div className="side-user">
              <ProfileAvatar picture={user.picture} avatar={data.prefs.avatar} name={base} size={34} />
              <div className="side-user-text">
                <strong>{firstName}</strong>
                <small>Signed in</small>
              </div>
              <button className="side-signout" onClick={() => void signOut()} title="Sign out">
                ↩
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="main" id="main-content" tabIndex={-1}>
        <RouteErrorBoundary route={route}>
        <Suspense fallback={null}>
        <div className="global-mode-bar">
          <span className="global-year-pill" title="Current year">
            <i aria-hidden="true" />
            {year}
          </span>
          <ColorModeToggle />
        </div>


        {route === '/' && (
          <Home
            user={profile}
            data={data}
            xp={stats.xp}
            level={stats.level}
            streak={stats.streak}
            badges={stats.badges}
            actions={actions}
            onNewResolution={(categoryId, template) =>
              setResModal({ resolution: null, preset: { categoryId, template } })
            }
            onNewCategory={() => setCatModal('new')}
            onPickResolution={() => setResModal({ resolution: null })}
            onCelebrateHabit={(habit) =>
              openCelebration({
                kind: 'progress',
                eyebrow: 'Habit complete',
                title: habit.title,
                subtitle: `Well done · +${HABIT_XP} XP`,
                xp: `+${HABIT_XP} XP`,
                theme: resolvedHabitTheme(habit, data.categories),
                badges: [],
              })
            }
          />
        )}

        {activeCategoryId && (() => {
          const category = data.categories.find((item) => item.id === activeCategoryId)
          if (!category)
            return (
              <NotFound
                title="This area could not be found"
                message="The area may have been deleted, or the link is not correct. Pick an area from the today page."
              />
            )
          return (
            <CategoryPage
              category={category}
              workspace={data.workspace}
              resolutions={data.resolutions.filter((item) => item.categoryId === category.id)}
              steps={data.steps}
              actions={actions}
              onNewResolution={(template) =>
                setResModal({ resolution: null, preset: { categoryId: category.id, template } })
              }
              onEditResolution={(resolution) => setResModal({ resolution })}
              onEditCategory={() => setCatModal(category)}
            />
          )
        })()}

        {completeId && (() => {
          const resolution = data.resolutions.find((item) => item.id === completeId)
          const category = resolution
            ? data.categories.find((item) => item.id === resolution.categoryId)
            : undefined
          if (!resolution || !category)
            return (
              <NotFound
                title="This resolution could not be found"
                message="It may have been deleted, or the link is not correct. Open an area to see your resolutions."
              />
            )
          return (
            <Completion
              resolution={resolution}
              category={category}
              steps={data.steps.filter((step) => step.resolutionId === resolution.id)}
              level={stats.level}
              badges={stats.badges}
            />
          )
        })()}

        {route === '/awards' && (
          <Awards
            data={data}
            user={profile}
            level={stats.level}
            streak={stats.streak}
            badges={stats.badges}
            stepsDone={stats.stepsDone}
            completed={stats.completed}
          />
        )}

        {route === '/calendar' && (
          <CalendarPage
            workspace={data.workspace}
            prefs={data.prefs}
            onSaveWorkspace={(w) => void actions.saveWorkspace(w)}
            onSavePrefs={(p) => void actions.savePrefs(p)}
          />
        )}

        {(route === '/resolutions' || route === '/goals') && (
          <GoalsPage
            data={data}
            actions={actions}
            onNewResolution={() => setResModal({ resolution: null })}
            onEditResolution={(resolution) => setResModal({ resolution })}
          />
        )}

        {route === '/vision' && (
          <VisionPage
            data={data}
            userName={profile.name || data.prefs.displayName || ''}
            onNewResolution={() => setResModal({ resolution: null })}
          />
        )}

        {route === '/library' && (
          <LibraryPage
            workspace={data.workspace}
            prefs={data.prefs}
            categories={data.categories}
            resolutions={data.resolutions}
            steps={data.steps}
            onSaveWorkspace={(w) => void actions.saveWorkspace(w)}
            onSavePrefs={(p) => void actions.savePrefs(p)}
          />
        )}

        {route === '/journal' && (
          <JournalPage
            workspace={data.workspace}
            categories={data.categories}
            onSaveWorkspace={(w) => void actions.saveWorkspace(w)}
          />
        )}

        {route === '/finance' && (
          <FinancePage
            workspace={data.workspace}
            prefs={data.prefs}
            categories={data.categories}
            onSaveWorkspace={(w) => void actions.saveWorkspace(w)}
            onSavePrefs={(p) => void actions.savePrefs(p)}
          />
        )}

        {route === '/history' && (
          <HistoryPage
            workspace={data.workspace}
            categories={data.categories}
            resolutions={data.resolutions}
            steps={data.steps}
            onSaveWorkspace={(w) => void actions.saveWorkspace(w)}
          />
        )}

        {inviteCode && <InvitePage code={inviteCode} user={profile} />}

        {!['/', '/calendar', '/resolutions', '/goals', '/vision', '/library', '/journal', '/finance', '/history', '/awards', '/settings'].includes(route) && !activeCategoryId && !completeId && !inviteCode && (
          <NotFound />
        )}

        {route === '/settings' && (
          <Settings
            data={data}
            user={profile}
            actions={actions}
            perm={perm}
            onEnableAlerts={() => void enableBrowserAlerts()}
            onSignOut={() => void signOut()}
            onNewCategory={() => setCatModal('new')}
            onEditCategory={(category) => setCatModal(category)}
            onReplayTour={() => setReplayTour(true)}
          />
        )}
        </Suspense>
        </RouteErrorBoundary>
      </main>

      {/* Floating bottom navigation dock for mobile & Android app */}
      <nav className="mobile-dock" data-tour="mobile-dock" aria-label="Mobile navigation">
        <a href="#/" className={`mobile-dock-item ${route === '/' ? 'active' : ''}`} onClick={() => setMoreOpen(false)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 11.5 12 4l8 7.5" />
            <path d="M6 10v9h12v-9" />
            <path d="M10 19v-5h4v5" />
          </svg>
          <span>Today</span>
        </a>
        <a href="#/calendar" className={`mobile-dock-item ${route === '/calendar' ? 'active' : ''}`} onClick={() => setMoreOpen(false)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="6" width="16" height="14" rx="2" />
            <path d="M8 3v4M16 3v4M4 10h16" />
          </svg>
          <span>Calendar</span>
        </a>
        <button
          type="button"
          className="mobile-dock-item mobile-dock-add"
          onClick={() => {
            setMoreOpen(false)
            setResModal({ resolution: null })
          }}
          aria-label="Add a resolution for this year"
        >
          <span className="mobile-dock-add-circle" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span>Add</span>
        </button>
        <a href="#/resolutions" className={`mobile-dock-item ${route === '/resolutions' || route === '/goals' ? 'active' : ''}`} onClick={() => setMoreOpen(false)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Resolutions</span>
        </a>
        <button
          type="button"
          className={`mobile-dock-item ${moreOpen ? 'active' : ''}`}
          onClick={() => setMoreOpen((v) => !v)}
          data-tour="settings"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="5" cy="12" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="19" cy="12" r="1.5" />
          </svg>
          <span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="mobile-more-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="mobile-more-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-more-head">
              <strong>Explore Resolv</strong>
              <button type="button" className="modal-close-btn" onClick={() => setMoreOpen(false)} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="mobile-more-grid">
              {[
                {
                  href: '#/library',
                  label: 'Library',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                    </svg>
                  ),
                },
                {
                  href: '#/vision',
                  label: 'Vision Board',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m12 3 2.2 4.6L19 9.8l-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8L5 9.8l4.8-2.2Z" />
                    </svg>
                  ),
                },
                {
                  href: '#/journal',
                  label: 'Journal',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6M8 13h8M8 17h5" />
                    </svg>
                  ),
                },
                {
                  href: '#/finance',
                  label: 'Finance',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="6" width="18" height="12" rx="2" />
                      <circle cx="12" cy="12" r="2.5" />
                      <path d="M7 12h.01M17 12h.01" />
                    </svg>
                  ),
                },
                {
                  href: '#/history',
                  label: 'History',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  ),
                },
                {
                  href: '#/awards',
                  label: 'League',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4" />
                      <path d="M6 4h12v6a6 6 0 0 1-12 0V4Z" />
                      <path d="M12 16v4M8 20h8" />
                    </svg>
                  ),
                },
                {
                  href: '#/settings',
                  label: 'Settings',
                  icon: (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                    </svg>
                  ),
                },
              ].map((m) => (
                <a key={m.href} href={m.href} className="mobile-more-tile" onClick={() => setMoreOpen(false)}>
                  <span className="mobile-more-icon">{m.icon}</span>
                  <strong>{m.label}</strong>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {showTop && (
        <button
          type="button"
          className="to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
          Top
        </button>
      )}

      {resModal && (
        <ResolutionModal
          resolution={resModal.resolution}
          preset={resModal.preset}
          categories={data.categories}
          habits={data.workspace.habits}
          steps={
            resModal.resolution
              ? data.steps.filter((s) => s.resolutionId === resModal.resolution!.id)
              : []
          }
          onClose={() => setResModal(null)}
          onSave={(draft) => actions.saveResolution(draft, resModal.resolution?.id)}
        />
      )}
      {goalModal && (
        <AddGoalModal
          categories={data.categories}
          onClose={() => setGoalModal(false)}
          onNewArea={() => {
            setGoalModal(false)
            setCatModal('new')
          }}
          onPick={(categoryId, template) => {
            setGoalModal(false)
            setResModal({ resolution: null, preset: { categoryId, template } })
          }}
        />
      )}
      {catModal && (
        <CategoryModal
          category={catModal === 'new' ? null : catModal}
          onClose={() => setCatModal(null)}
          onSave={(draft) => actions.saveCategory(draft, catModal === 'new' ? undefined : catModal.id)}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {alarm && (
        <div
          className={`alarm ${data.prefs.bannerStyle === 'compact' ? 'compact' : ''}`}
          data-theme={alarm.theme}
          role="alertdialog"
          aria-label={alarm.label}
        >
          <span className="alarm-icon" aria-hidden="true">
            <span className="alarm-bell">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 15V10a6 6 0 0 0-12 0v5l-1.5 2.5h15Z" />
                <path d="M10 20a2 2 0 0 0 4 0" />
              </svg>
            </span>
          </span>
          <div>
            <span className="alarm-label">{alarm.label}</span>
            <strong>{alarm.title}</strong>
            <p>{alarm.body}</p>
          </div>
          <button className="primary small" onClick={() => setAlarm(null)}>
            Got it
          </button>
        </div>
      )}
      {celebration && (
        <CelebrationOverlay
          key={celebration.key}
          data={celebration}
          onClose={closeCelebration}
        />
      )}
      {updateInfo && (() => {
        const isNative = Boolean(
          (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.(),
        )
        return (
          <div className="modal-backdrop update-pop" role="dialog" aria-modal="true" aria-label="App update available">
            <div className="modal update-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <span className="eyebrow">Update available · v{updateInfo.version}</span>
                <button
                  type="button"
                  className="modal-close-btn"
                  aria-label="Dismiss update"
                  onClick={() => {
                    try { window.localStorage.setItem('resolv:dismiss-update', updateInfo.build) } catch {}
                    setUpdateInfo(null)
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <h2>A newer version of Resolv is ready</h2>
              <p className="muted">
                {updateInfo.notes || 'New improvements, visual polish, and fixes are live.'}
              </p>
              <div className="update-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    try { window.localStorage.setItem('resolv:dismiss-update', updateInfo.build) } catch {}
                    setUpdateInfo(null)
                  }}
                >
                  Later
                </button>
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    try { window.localStorage.setItem('resolv:dismiss-update', updateInfo.build) } catch {}
                    if (isNative) {
                      window.open(updateInfo.apkUrl, '_system') || (window.location.href = updateInfo.apkUrl)
                    } else {
                      const u = new URL(window.location.href)
                      u.searchParams.delete('v')
                      if (u.toString() !== window.location.href) {
                        window.location.replace(u.toString())
                      } else {
                        window.location.reload()
                      }
                    }
                  }}
                >
                  {isNative ? 'Download & Update APK' : 'Refresh to Update'}
                </button>
              </div>
            </div>
          </div>
        )
      })()}
      {(!data.prefs.tourDone || replayTour) && !inviteCode && (
        <Suspense fallback={null}>
          <Tour
            key={replayTour ? 'replay' : 'first'}
            data={data}
            actions={actions}
            onClose={() => setReplayTour(false)}
          />
        </Suspense>
      )}
    </div>
  )
}
