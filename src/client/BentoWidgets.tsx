import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type {
  AlarmTone,
  Book,
  CalendarEvent,
  Category,
  DailyTask,
  Habit,
  HabitColor,
  HabitIcon,
  LifePillar,
  Prefs,
  Resolution,
  Step,
  WorkspaceData,
} from '../shared/types'
import type { LevelInfo } from './game'
import {
  isAutoStepsActive,
  isMotionSupported,
  startAutoSteps,
  stopAutoSteps,
} from './steps'
import { navigate } from './store'
import {
  addDaysISO,
  bookCoverTheme,
  buildGoogleCalendarLink,
  consistencyGrid,
  dateISO,
  habitScheduleText,
  habitStreak,
  habitValueOn,
  isHabitDoneOn,
  isHabitScheduledOn,
  lifeBalanceStats,
  pillarForTheme,
  nextOrchardStageName,
  orchardStageName,
  xpEarnedOnDay,
} from './workspace'

const COLOR_OPTIONS: Array<{ id: HabitColor; label: string; bg: string }> = [
  { id: 'sky', label: 'Sky', bg: '#d7e8f5' },
  { id: 'coral', label: 'Coral', bg: '#f5d7ce' },
  { id: 'lavender', label: 'Lavender', bg: '#dfd8f2' },
  { id: 'sage', label: 'Sage', bg: '#d7e8dc' },
  { id: 'sand', label: 'Sand', bg: '#f2e4d2' },
  { id: 'peach', label: 'Peach', bg: '#f7dfd0' },
  { id: 'plum', label: 'Plum', bg: '#ebd7ea' },
  { id: 'mint', label: 'Mint', bg: '#dcebe2' },
  { id: 'rose', label: 'Rose', bg: '#f5dce4' },
  { id: 'butter', label: 'Butter', bg: '#f5ecd2' },
]

const FLOWER_COLORS: Record<Habit['flower'], string> = {
  daisy: '#f3d46b',
  cosmos: '#e88b76',
  tulip: '#f2a498',
  lavender: '#8c9e7e',
  poppy: '#d98ad0',
  sunflower: '#e8b948',
}

function HabitSvgIcon({ icon }: { icon: HabitIcon }) {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (icon) {
    case 'water':
      return <svg {...props}><path d="M12 3.5C12 3.5 6 10.5 6 14.5a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5Z" /></svg>
    case 'fitness':
      return <svg {...props}><path d="M6.5 9.5v5M17.5 9.5v5M4 10.5v3M20 10.5v3M6.5 12h11" /></svg>
    case 'sleep':
      return <svg {...props}><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a6.8 6.8 0 1 0 9.5 9.5Z" /></svg>
    case 'meditation':
      return <svg {...props}><circle cx="12" cy="7" r="2.2" /><path d="M6 18c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5" /></svg>
    case 'read':
      return <svg {...props}><path d="M4 5.5h6.5a2.5 2.5 0 0 1 2.5 2.5v11a2 2 0 0 0-2-2H4V5.5ZM20 5.5h-6.5A2.5 2.5 0 0 0 11 8v11a2 2 0 0 1 2-2H20V5.5Z" /></svg>
    case 'work':
      return <svg {...props}><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 19h20" /></svg>
    case 'skincare':
      return <svg {...props}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" /></svg>
    case 'finance':
      return <svg {...props}><rect x="4" y="7" width="16" height="11" rx="2" /><path d="M15 12.5h5" /></svg>
    case 'phone':
      return <svg {...props}><path d="M6.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.7 2 2 0 0 1 6.5 4.5Z" /></svg>
    case 'steps':
      return <svg {...props}><path d="M3 12h4l2.5-6 4 12 2.5-6h5" /></svg>
    case 'journal':
      return <svg {...props}><path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4 9.5-9.5Z" /></svg>
    default:
      return <svg {...props}><circle cx="12" cy="12" r="7" /><path d="M12 8v8M8 12h8" /></svg>
  }
}

function CardFlower({
  flower,
  progress,
}: {
  flower: Habit['flower']
  progress: number
}) {
  const petal = FLOWER_COLORS[flower]
  // Stage 1: Seed (0%)
  if (progress <= 0) {
    return (
      <svg className="hab-flower stage-seed" width="28" height="32" viewBox="0 0 28 32" aria-hidden="true">
        <ellipse cx="14" cy="27" rx="8" ry="2.6" fill="#8b6b4c" opacity="0.45" />
        <path d="M14 20 C17 20 18.5 23.5 14 26.5 C9.5 23.5 11 20 14 20 Z" fill="#a67c52" stroke="#7d5935" strokeWidth="1" />
      </svg>
    )
  }
  // Stage 2: Tiny Sprout (1-39%)
  if (progress < 0.4) {
    return (
      <svg className="hab-flower stage-sprout" width="28" height="36" viewBox="0 0 28 36" aria-hidden="true">
        <ellipse cx="14" cy="33" rx="7" ry="2" fill="#8b6b4c" opacity="0.35" />
        <path d="M14 33 Q13.5 26 14 21" fill="none" stroke="#4d8a45" strokeWidth="2.1" strokeLinecap="round" />
        <ellipse cx="10.2" cy="24" rx="4.2" ry="2" fill="#73b865" transform="rotate(-30 10.2 24)" />
        <ellipse cx="17.8" cy="22" rx="4" ry="1.9" fill="#84c975" transform="rotate(28 17.8 22)" />
      </svg>
    )
  }
  // Stage 3: Sapling with colored bud (40-79%)
  if (progress < 0.8) {
    return (
      <svg className="hab-flower stage-sapling" width="30" height="40" viewBox="0 0 30 40" aria-hidden="true">
        <path d="M15 38 Q13.5 26 15 15" fill="none" stroke="#4d8a45" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="10" cy="29" rx="4.8" ry="2.2" fill="#63a656" transform="rotate(-28 10 29)" />
        <ellipse cx="20" cy="24" rx="4.5" ry="2.1" fill="#76b868" transform="rotate(26 20 24)" />
        <path d="M15 10 C18.5 11.5 18.5 16 15 17 C11.5 16 11.5 11.5 15 10 Z" fill={petal} stroke="#4d8a45" strokeWidth="1" />
      </svg>
    )
  }
  // Stage 4: Opening bud (80-99%)
  if (progress < 1) {
    return (
      <svg className="hab-flower stage-bud" width="32" height="42" viewBox="0 0 32 42" aria-hidden="true">
        <path d="M16 40 Q14.5 28 16 16" fill="none" stroke="#4d8a45" strokeWidth="2.3" strokeLinecap="round" />
        <ellipse cx="11" cy="30" rx="5" ry="2.2" fill="#63a656" transform="rotate(-28 11 30)" />
        <ellipse cx="21" cy="25" rx="4.8" ry="2.1" fill="#76b868" transform="rotate(26 21 25)" />
        <g transform="translate(16 13)">
          <ellipse cx="-3" cy="0" rx="3" ry="5.5" fill={petal} transform="rotate(-22)" />
          <ellipse cx="3" cy="0" rx="3" ry="5.5" fill={petal} transform="rotate(22)" />
          <ellipse cx="0" cy="-1" rx="3" ry="6" fill={petal} />
          <circle cy="1" r="2.2" fill="#ffd45e" />
        </g>
      </svg>
    )
  }
  // Stage 5: Full distinct botanical species (100%)
  return (
    <svg className="hab-flower bloomed" width="34" height="46" viewBox="0 0 34 46" aria-hidden="true">
      <path d="M17 44 Q15.5 30 17 17" fill="none" stroke="#4d8a45" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="11.5" cy="33" rx="5.2" ry="2.3" fill="#63a656" transform="rotate(-28 11.5 33)" />
      <ellipse cx="22.5" cy="28" rx="5" ry="2.2" fill="#76b868" transform="rotate(26 22.5 28)" />
      {flower === 'tulip' && (
        <g transform="translate(17 13)">
          <path d="M-6 -4 C-6 5 0 7 0 7 C0 7 6 5 6 -4 C4 -1 2 -6 0 -7 C-2 -6 -4 -1 -6 -4 Z" fill={petal} stroke="rgba(43,38,34,0.16)" strokeWidth="0.8" />
          <path d="M-3 -3 C-1 2 1 2 3 -3" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
        </g>
      )}
      {flower === 'lavender' && (
        <g transform="translate(17 12)">
          {[-7, -3, 1, 5].map((yy, i) => (
            <g key={yy} transform={`translate(0 ${yy})`}>
              <ellipse cx="-2.4" cy="0" rx="2.1" ry="2.8" fill={i % 2 === 0 ? '#9278c9' : '#a78ee0'} transform="rotate(-25 -2.4 0)" />
              <ellipse cx="2.4" cy="0" rx="2.1" ry="2.8" fill={i % 2 === 0 ? '#a78ee0' : '#9278c9'} transform="rotate(25 2.4 0)" />
            </g>
          ))}
        </g>
      )}
      {flower === 'sunflower' && (
        <g transform="translate(17 14)">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse key={deg} cx="0" cy="-7.2" rx="2.2" ry="4.6" fill="#f3c13a" transform={`rotate(${deg})`} />
          ))}
          <circle r="4.5" fill="#6b4423" />
          <circle r="2.2" fill="#8c5b32" />
        </g>
      )}
      {flower === 'poppy' && (
        <g transform="translate(17 14)">
          {[0, 90, 180, 270].map((deg) => (
            <circle key={deg} cx="0" cy="-4.5" r="4.8" fill="#e56b6f" opacity="0.92" transform={`rotate(${deg})`} />
          ))}
          <circle r="2.8" fill="#2d2622" />
          <circle r="1.2" fill="#ffd45e" />
        </g>
      )}
      {(flower === 'daisy' || flower === 'cosmos') && (
        <g transform="translate(17 14)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-6.5"
              rx={flower === 'daisy' ? 2.2 : 2.9}
              ry="5.2"
              fill={flower === 'daisy' ? '#fffdf8' : petal}
              stroke="rgba(43,38,34,0.14)"
              strokeWidth="0.6"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle r="3.4" fill="#ffd45e" />
        </g>
      )}
    </svg>
  )
}

function formatHabitValue(habit: Habit, val: number): string {
  if (habit.target <= 1 && !habit.unit) return val >= 1 ? 'Done' : 'Not yet'
  if (habit.unit === 'm' && habit.target >= 60) {
    const fmt = (m: number) => (m >= 60 ? `${(m / 60).toFixed(m % 60 === 0 ? 0 : 1)}h` : `${m}m`)
    return val >= habit.target ? fmt(val) : `${fmt(val)} / ${fmt(habit.target)}`
  }
  if (val >= habit.target) return `${val.toLocaleString()} ${habit.unit}`.trim()
  return `${val.toLocaleString()} / ${habit.target.toLocaleString()} ${habit.unit}`.trim()
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const PRESET_HABITS: Array<{
  title: string
  icon: HabitIcon
  pillar: LifePillar
  target: number
  unit: string
  color: HabitColor
  flower: Habit['flower']
}> = [
  { title: 'Drink water', icon: 'water', pillar: 'body', target: 8, unit: 'glasses', color: 'sky', flower: 'daisy' },
  { title: 'Meditation', icon: 'meditation', pillar: 'mind', target: 10, unit: 'm', color: 'sage', flower: 'lavender' },
  { title: 'Read', icon: 'read', pillar: 'mind', target: 20, unit: 'pages', color: 'sand', flower: 'poppy' },
  { title: 'Deep work', icon: 'work', pillar: 'life', target: 120, unit: 'm', color: 'sky', flower: 'sunflower' },
  { title: 'Gym / workout', icon: 'fitness', pillar: 'body', target: 45, unit: 'm', color: 'coral', flower: 'cosmos' },
  { title: 'Journaling', icon: 'journal', pillar: 'mind', target: 1, unit: '', color: 'sand', flower: 'lavender' },
  { title: 'Steps', icon: 'steps', pillar: 'body', target: 8000, unit: 'steps', color: 'butter', flower: 'sunflower' },
  { title: 'No-spend day', icon: 'finance', pillar: 'life', target: 1, unit: '', color: 'mint', flower: 'daisy' },
  { title: 'Stretching', icon: 'fitness', pillar: 'body', target: 15, unit: 'm', color: 'peach', flower: 'tulip' },
]

export function HabitsCard({
  habits,
  resolutions,
  categories,
  steps,
  today,
  onUpdateHabits,
  onSyncResolutionStep,
  onWaterIncrement,
}: {
  habits: Habit[]
  resolutions: Resolution[]
  categories: Category[]
  steps: Step[]
  today: string
  onUpdateHabits: (next: Habit[]) => void
  onSyncResolutionStep?: (stepId: string, delta: number) => void
  onWaterIncrement?: () => void
}) {
  const [xpPop, setXpPop] = useState<{ id: string; xp: number } | null>(null)
  const [timerId, setTimerId] = useState<string | null>(null)
  const [timerSecs, setTimerSecs] = useState(0)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [menuAnchor, setMenuAnchor] = useState({ x: 0, y: 0 })
  const [editHabit, setEditHabit] = useState<Habit | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTarget, setNewTarget] = useState('1')
  const [newUnit, setNewUnit] = useState('')
  const [newPillar, setNewPillar] = useState<LifePillar>('body')
  const [newCategoryId, setNewCategoryId] = useState('')
  const [newCadence, setNewCadence] = useState<'once' | 'daily' | 'weekly'>('once')
  const [newColor, setNewColor] = useState<HabitColor>('sage')
  const [newDays, setNewDays] = useState<number[]>([])
  const [newTime, setNewTime] = useState('')
  const [newTone, setNewTone] = useState<AlarmTone>('chime')
  const [newResId, setNewResId] = useState('')
  const [stepsModalHabit, setStepsModalHabit] = useState<Habit | null>(null)
  const [customSteps, setCustomSteps] = useState('')
  const [autoStepsOn, setAutoStepsOn] = useState(() => isAutoStepsActive())
  const [pendingSteps, setPendingSteps] = useState(0)
  const pendingStepsRef = useRef<{ habitId: string; delta: number }>({ habitId: '', delta: 0 })
  const [habitFilter, setHabitFilter] = useState<'all' | 'individual' | 'linked'>('all')
  const habitsRef = useRef(habits)
  habitsRef.current = habits

  const flushPendingSteps = () => {
    const { habitId, delta } = pendingStepsRef.current
    if (!habitId || delta <= 0) return
    pendingStepsRef.current = { habitId: '', delta: 0 }
    setPendingSteps(0)
    addStepsAmountById(habitId, delta)
  }

  useEffect(() => {
    if (!autoStepsOn) return
    const t = setInterval(flushPendingSteps, 15000)
    return () => {
      clearInterval(t)
      flushPendingSteps()
    }
  }, [autoStepsOn])

  useEffect(() => {
    if (!timerId) return
    const t = setInterval(() => setTimerSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [timerId])

  // Close the portal habit menu on outside tap, Escape, scroll or resize.
  useEffect(() => {
    if (!menuId) return
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('.hab-menu-portal') || el?.closest('.hab-more')) return
      setMenuId(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuId(null)
    }
    const onScroll = () => setMenuId(null)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onScroll)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [menuId])

  const doneCount = habits.filter((h) => isHabitDoneOn(h, today)).length

  function syncLinkedResolution(habit: Habit, delta: number) {
    const linkedRes = resolutions.find(
      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
    )
    if (!linkedRes || !onSyncResolutionStep || delta <= 0) return
    const targetStep =
      steps.find((s) => s.resolutionId === linkedRes.id && s.target !== null && !s.done) ??
      steps.find((s) => s.resolutionId === linkedRes.id && !s.done)
    if (targetStep) onSyncResolutionStep(targetStep.id, delta)
  }

  function triggerPop(id: string, xp: number) {
    setXpPop({ id, xp })
    setTimeout(() => setXpPop((cur) => (cur?.id === id ? null : cur)), 1400)
  }

  function advanceHabit(habit: Habit) {
    if (habit.icon === 'steps' || habit.id === 'hab-steps') {
      setStepsModalHabit(habit)
      return
    }
    const cur = habit.logs[today] ?? 0
    const wasDone = isHabitDoneOn(habit, today)
    let nextVal = cur
    if (habit.target <= 1) {
      nextVal = wasDone ? 0 : 1
    } else if (habit.unit === 'glasses' || habit.unit === 'hours') {
      nextVal = Math.min(habit.target, cur + 1)
    } else if (habit.unit === 'pages') {
      nextVal = Math.min(habit.target, cur + 5)
    } else if (habit.unit === 'm') {
      nextVal = Math.min(habit.target, cur + 15)
    } else {
      nextVal = habit.target
    }
    const nextHabits = habits.map((h) =>
      h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h,
    )
    onUpdateHabits(nextHabits)
    if ((habit.icon === 'water' || habit.id === 'hab-water') && nextVal > cur) {
      onWaterIncrement?.()
    }
    if (!wasDone && nextVal >= habit.target) {
      triggerPop(habit.id, habit.xp)
      syncLinkedResolution(habit, 1)
    }
  }

  function addStepsAmountById(habitId: string, delta: number) {
    const curHabits = habitsRef.current
    const targetHabit = curHabits.find((h) => h.id === habitId)
    if (!targetHabit) return
    const cur = targetHabit.logs[today] ?? 0
    const wasDone = isHabitDoneOn(targetHabit, today)
    const nextVal = Math.max(0, cur + delta)
    const nextHabits = curHabits.map((h) =>
      h.id === habitId ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h,
    )
    habitsRef.current = nextHabits
    onUpdateHabits(nextHabits)
    if (!wasDone && nextVal >= targetHabit.target) {
      triggerPop(targetHabit.id, targetHabit.xp)
      syncLinkedResolution(targetHabit, 1)
    }
  }

  function addStepsAmount(habit: Habit, delta: number) {
    addStepsAmountById(habit.id, delta)
  }

  async function toggleAutoStepSync(habit: Habit) {
    if (autoStepsOn) {
      stopAutoSteps()
      setAutoStepsOn(false)
      flushPendingSteps()
      return
    }
    const ok = await startAutoSteps((delta) => {
      pendingStepsRef.current = {
        habitId: habit.id,
        delta: pendingStepsRef.current.habitId === habit.id ? pendingStepsRef.current.delta + delta : delta,
      }
      setPendingSteps(pendingStepsRef.current.delta)
    })
    setAutoStepsOn(ok)
  }

  function completeHabitNow(habit: Habit) {
    const wasDone = isHabitDoneOn(habit, today)
    const nextVal = wasDone ? 0 : habit.target
    onUpdateHabits(
      habits.map((h) => (h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h)),
    )
    if (!wasDone && (habit.icon === 'water' || habit.id === 'hab-water')) {
      onWaterIncrement?.()
    }
    if (!wasDone) {
      triggerPop(habit.id, habit.xp)
      syncLinkedResolution(habit, 1)
    }
  }

  function toggleTimer(habit: Habit) {
    if (timerId === habit.id) {
      const prevSecs = habit.timerSeconds?.[today] ?? 0
      const prevFullMins = Math.floor(prevSecs / 60)
      const nextFullMins = Math.floor(timerSecs / 60)
      const addedMins = Math.max(0, nextFullMins - prevFullMins)
      const cur = habit.logs[today] ?? 0
      const nextVal = habit.unit === 'm' ? cur + addedMins : nextFullMins >= 1 ? habit.target : cur
      const wasDone = isHabitDoneOn(habit, today)
      onUpdateHabits(
        habits.map((h) =>
          h.id === habit.id
            ? {
                ...h,
                logs: { ...h.logs, [today]: nextVal },
                timerSeconds: { ...(h.timerSeconds ?? {}), [today]: timerSecs },
              }
            : h,
        ),
      )
      if (!wasDone && nextVal >= habit.target) {
        triggerPop(habit.id, habit.xp)
        syncLinkedResolution(habit, 1)
      }
      setTimerId(null)
      setTimerSecs(0)
    } else {
      setTimerId(habit.id)
      setTimerSecs(habit.timerSeconds?.[today] ?? 0)
    }
  }

  const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]
  const todayDow = new Date(`${today}T12:00:00`).getDay()

  function resetForm() {
    const firstCat = categories[0]
    setEditHabit(null)
    setNewTitle('')
    setNewTarget('1')
    setNewUnit('')
    setNewPillar(firstCat ? pillarForTheme(firstCat.theme) : 'body')
    setNewCategoryId(firstCat?.id ?? '')
    setNewCadence('once')
    setNewColor('sage')
    setNewDays([])
    setNewTime('')
    setNewTone('chime')
    setNewResId('')
  }

  function openEditHabit(h: Habit) {
    setEditHabit(h)
    setNewTitle(h.title)
    setNewTarget(String(h.target))
    setNewUnit(h.unit)
    const cat =
      categories.find((c) => c.id === h.categoryId) ??
      categories.find((c) => pillarForTheme(c.theme) === h.pillar)
    setNewCategoryId(cat?.id ?? '')
    setNewPillar(cat ? pillarForTheme(cat.theme) : h.pillar)
    setNewCadence(h.cadence)
    setNewColor(h.color)
    setNewDays(h.cadence === 'daily' ? ALL_DAYS : (h.daysOfWeek ?? []))
    setNewTime(h.reminderTime ?? '')
    setNewTone(h.alarmTone ?? 'chime')
    setNewResId(h.linkedResolutionId ?? '')
    setShowAdd(true)
    setMenuId(null)
  }

  function saveHabitForm(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    const target = Math.max(1, Number(newTarget) || 1)
    const area = categories.find((c) => c.id === newCategoryId)
    const pillar = area ? pillarForTheme(area.theme) : newPillar
    const finalDays =
      newCadence === 'daily'
        ? ALL_DAYS
        : newCadence === 'weekly'
          ? newDays.length > 0
            ? [...newDays].sort((a, b) => a - b)
            : [todayDow]
          : []
    const common = {
      title: newTitle.trim(),
      target,
      unit: newUnit.trim(),
      pillar,
      categoryId: newCategoryId || null,
      cadence: newCadence,
      color: newColor,
      daysOfWeek: finalDays,
      onceDate: newCadence === 'once' ? today : null,
      reminderTime: newTime || null,
      alarmTone: newTone,
      linkedResolutionId: newResId || null,
    }
    if (editHabit) {
      onUpdateHabits(
        habits.map((h) => (h.id === editHabit.id ? { ...h, ...common } : h)),
      )
    } else {
      const flowers: Habit['flower'][] = ['daisy', 'cosmos', 'tulip', 'lavender', 'poppy', 'sunflower']
      const next: Habit = {
        id: `hab-${Date.now()}`,
        title: common.title,
        icon: pillar === 'mind' ? 'meditation' : pillar === 'life' ? 'work' : 'fitness',
        pillar,
        categoryId: common.categoryId,
        cadence: common.cadence,
        target: common.target,
        unit: common.unit,
        color: common.color,
        xp: 15,
        flower: flowers[habits.length % flowers.length]!,
        logs: {},
        daysOfWeek: common.daysOfWeek,
        onceDate: common.onceDate,
        reminderTime: common.reminderTime,
        alarmTone: common.alarmTone,
        linkedResolutionId: common.linkedResolutionId,
        createdAt: Date.now(),
      }
      onUpdateHabits([...habits, next])
    }
    resetForm()
    setShowAdd(false)
  }

  function addPresetHabit(preset: (typeof PRESET_HABITS)[number]) {
    if (habits.some((h) => h.title.toLowerCase() === preset.title.toLowerCase())) return
    const area =
      categories.find((c) => pillarForTheme(c.theme) === preset.pillar) ?? categories[0]
    const next: Habit = {
      id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: preset.title,
      icon: preset.icon,
      pillar: area ? pillarForTheme(area.theme) : preset.pillar,
      categoryId: area?.id ?? null,
      cadence: 'daily',
      target: preset.target,
      unit: preset.unit,
      color: preset.color,
      xp: 15,
      flower: preset.flower,
      logs: {},
      daysOfWeek: ALL_DAYS,
      createdAt: Date.now(),
    }
    onUpdateHabits([...habits, next])
  }

  return (
    <section className="bento-card bento-habits" aria-label="Daily habits">
      <div className="bento-head">
        <div>
          <h2>Habits</h2>
          <span className="bento-sub">{doneCount} of {habits.length} done</span>
        </div>
        <div className="hab-head-right">
          <div className="hab-bloom-line" aria-label={`${doneCount} of ${habits.length} bloomed`}>
            <span className="hab-bloom-stem" aria-hidden="true" />
            {habits.map((h) => {
              const done = isHabitDoneOn(h, today)
              const petal = FLOWER_COLORS[h.flower]
              return (
                <span
                  key={h.id}
                  className={`hab-node-flower ${done ? 'done' : ''}`}
                  title={`${h.title}: ${done ? 'Bloomed' : 'Bud'}`}
                >
                  {done ? (
                    <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse key={deg} cx="14" cy="5.8" rx="3.4" ry="5.2" fill={petal} stroke="rgba(43,38,34,0.16)" strokeWidth="0.6" transform={`rotate(${deg} 14 14)`} />
                      ))}
                      <circle cx="14" cy="14" r="3.6" fill="#ffd45e" stroke="#d49e2a" strokeWidth="0.7" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <circle cx="7" cy="7" r="3.5" fill="#739c64" stroke="#4d7340" strokeWidth="0.8" />
                    </svg>
                  )}
                </span>
              )
            })}
          </div>
          <button
            type="button"
            className="primary small btn-with-icon"
            onClick={() => {
              resetForm()
              setShowAdd(true)
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>New habit</span>
          </button>
        </div>
      </div>

      <div className="hab-dual-bar">
        <div className="cal-seg" role="tablist" aria-label="Habit type">
          <button type="button" className={habitFilter === 'all' ? 'active' : ''} onClick={() => setHabitFilter('all')}>
            All ({habits.length})
          </button>
          <button type="button" className={habitFilter === 'individual' ? 'active' : ''} onClick={() => setHabitFilter('individual')}>
            Individual
          </button>
          <button type="button" className={habitFilter === 'linked' ? 'active' : ''} onClick={() => setHabitFilter('linked')}>
            Resolution-linked
          </button>
        </div>
      </div>

      {showAdd && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setShowAdd(false)
            setEditHabit(null)
          }}
        >
          <form
            className="modal habit-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveHabitForm}
          >
            <div className="modal-head">
              <h2>{editHabit ? `Edit · ${editHabit.title}` : 'Create habit'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => {
                  setShowAdd(false)
                  setEditHabit(null)
                }}
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {!editHabit && (
              <div className="hab-presets-row">
                <small>Quick-add preset:</small>
                {PRESET_HABITS.filter(
                  (p) => !habits.some((h) => h.title.toLowerCase() === p.title.toLowerCase()),
                ).map((preset) => (
                  <button
                    key={preset.title}
                    type="button"
                    className="ghost small"
                    onClick={() => {
                      addPresetHabit(preset)
                      setShowAdd(false)
                    }}
                  >
                    + {preset.title}
                  </button>
                ))}
              </div>
            )}

            <div className="modal-grid">
              <label className="modal-field full">
                <span>Habit name</span>
                <input
                  type="text"
                  placeholder="e.g. Read 10 pages, Morning walk"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </label>
              <label className="modal-field">
                <span>Daily target</span>
                <input
                  type="number"
                  min={1}
                  placeholder="1"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                />
              </label>
              <label className="modal-field">
                <span>Unit (optional)</span>
                <input
                  type="text"
                  placeholder="m, pages, glasses"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                />
              </label>
              <label className="modal-field">
                <span>Life area</span>
                <select
                  value={newCategoryId}
                  onChange={(e) => {
                    setNewCategoryId(e.target.value)
                    const cat = categories.find((c) => c.id === e.target.value)
                    if (cat) setNewPillar(pillarForTheme(cat.theme))
                  }}
                  disabled={categories.length === 0}
                >
                  {categories.length === 0 && <option value="">Add an area in Settings first</option>}
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </label>
              <label className="modal-field">
                <span>Occurrence</span>
                <select
                  value={newCadence}
                  onChange={(e) => {
                    const next = e.target.value as 'once' | 'daily' | 'weekly'
                    setNewCadence(next)
                    if (next === 'daily') setNewDays(ALL_DAYS)
                    else if (next === 'weekly') setNewDays((prev) => (prev.length > 0 ? prev : ALL_DAYS))
                    else setNewDays([])
                  }}
                >
                  <option value="once">One time</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
              </label>
              <label className="modal-field">
                <span>Reminder time (optional)</span>
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                />
              </label>
              <label className="modal-field">
                <span>Alarm tone</span>
                <select value={newTone} onChange={(e) => setNewTone(e.target.value as AlarmTone)}>
                  <option value="chime">Gentle Chime</option>
                  <option value="bell">Classic Bell</option>
                  <option value="sunrise">Morning Sunrise</option>
                  <option value="urgent">Strong Alert</option>
                </select>
              </label>
              <label className="modal-field">
                <span>Card color</span>
                <select value={newColor} onChange={(e) => setNewColor(e.target.value as HabitColor)}>
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>
              <label className="modal-field">
                <span>Supports resolution</span>
                <select value={newResId} onChange={(e) => setNewResId(e.target.value)} aria-label="Supports resolution">
                  <option value="">Individual habit (no link)</option>
                  {resolutions.map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
                </select>
              </label>
              {newCadence === 'weekly' && (
                <div className="modal-field full">
                  <span>Repeat on days</span>
                  <div className="hab-days-picker" aria-label="Repeat on days">
                    {DAY_LABELS.map((lbl, idx) => {
                      const active = newDays.includes(idx)
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={active ? 'active' : ''}
                          onClick={() =>
                            setNewDays((prev) =>
                              prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort(),
                            )
                          }
                        >
                          {lbl}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              {editHabit && (
                <button
                  type="button"
                  className="ghost danger-text"
                  onClick={() => {
                    onUpdateHabits(habits.filter((h) => h.id !== editHabit.id))
                    setShowAdd(false)
                    setEditHabit(null)
                  }}
                >
                  Delete habit
                </button>
              )}
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setShowAdd(false)
                  setEditHabit(null)
                }}
              >
                Cancel
              </button>
              <button type="submit" className="primary">
                {editHabit ? 'Save changes' : 'Create habit'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="hab-grid">
        {habits
          .filter((habit) => {
            const isLinked = resolutions.some(
              (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
            )
            if (habitFilter === 'linked') return isLinked
            if (habitFilter === 'individual') return !isLinked
            return true
          })
          .map((habit) => {
          const val = habitValueOn(habit, today)
          const done = val >= habit.target
          const pct = Math.min(100, Math.round((val / Math.max(1, habit.target)) * 100))
          const streak = habitStreak(habit, today)
          const isTimed = habit.unit === 'm'
          const timing = timerId === habit.id
          return (
            <div
              key={habit.id}
              className={`hab-card tone-${habit.color} ${done ? 'is-done' : ''} ${menuId === habit.id ? 'menu-open' : ''}`}
              onClick={() => {
                if (menuId) {
                  setMenuId(null)
                  return
                }
                advanceHabit(habit)
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  advanceHabit(habit)
                }
              }}
            >
              <div className="hab-card-bg" aria-hidden="true">
                {!done && pct > 0 && (
                  <div className="hab-liquid" style={{ height: `${Math.max(24, pct * 0.72)}%` }}>
                    <svg viewBox="0 0 200 24" preserveAspectRatio="none" className="hab-wave">
                      <path d="M0 12 Q 25 2 50 12 T 100 12 T 150 12 T 200 12 L 200 24 L 0 24 Z" fill="currentColor" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="hab-top">
                <button
                  type="button"
                  className={`hab-circle ${done ? 'checked' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    completeHabitNow(habit)
                  }}
                  aria-label={done ? `Uncheck ${habit.title}` : `Complete ${habit.title}`}
                >
                  {done ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    <HabitSvgIcon icon={habit.icon} />
                  )}
                </button>

                {streak > 0 && (
                  <span className="hab-streak">
                    🔥 {streak}{habit.cadence === 'weekly' ? 'w' : ''}
                  </span>
                )}

                <div className="hab-actions" onClick={(e) => e.stopPropagation()}>
                  {isTimed && !done && (
                    <button
                      type="button"
                      className={`hab-play ${timing ? 'active' : ''}`}
                      onClick={() => toggleTimer(habit)}
                      title={timing ? 'Stop & save time' : 'Start timer'}
                      aria-label={timing ? 'Stop timer' : 'Start timer'}
                    >
                      {timing ? '■' : '▶'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="hab-edit-btn"
                    onClick={() => openEditHabit(habit)}
                    title={`Edit ${habit.title}`}
                    aria-label={`Edit ${habit.title}`}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="hab-more"
                    onClick={(e) => {
                      if (menuId === habit.id) {
                        setMenuId(null)
                        return
                      }
                      const rect = e.currentTarget.getBoundingClientRect()
                      setMenuAnchor({ x: rect.right, y: rect.bottom })
                      setMenuId(habit.id)
                    }}
                    aria-label="Habit options"
                    aria-expanded={menuId === habit.id}
                  >
                    ···
                  </button>
                </div>
              </div>

              {xpPop?.id === habit.id && (
                <span className="hab-xp-pop">+{xpPop.xp} XP</span>
              )}

              <div className="hab-bottom">
                <div className="hab-meta">
                  <strong>{habit.title}</strong>
                  <small>
                    {timing
                      ? `${Math.floor(timerSecs / 60)}:${String(timerSecs % 60).padStart(2, '0')} running`
                      : habit.unit === 'm' && (habit.timerSeconds?.[today] ?? 0) % 60 > 0
                        ? `${formatHabitValue(habit, val)} (+${(habit.timerSeconds?.[today] ?? 0) % 60}s)`
                        : formatHabitValue(habit, val)}
                  </small>
                  {(() => {
                    const res = resolutions.find(
                      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
                    )
                    return res ? <span className="hab-res-link">🎯 {res.title}</span> : null
                  })()}
                  <span className="hab-sched-badge" title={habitScheduleText(habit)}>
                    {habitScheduleText(habit)}
                    {habit.reminderTime ? ` · ${habit.reminderTime}` : ''}
                  </span>
                </div>
                <CardFlower flower={habit.flower} progress={pct / 100} />
              </div>
            </div>
          )
        })}
      </div>

      {stepsModalHabit && (
        <div className="modal-backdrop" onClick={() => { flushPendingSteps(); setStepsModalHabit(null) }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Log steps · {stepsModalHabit.title}</h2>
              <button type="button" className="modal-close-btn" onClick={() => { flushPendingSteps(); setStepsModalHabit(null) }} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="muted">
              Today: <strong>{((habits.find((h) => h.id === stepsModalHabit.id)?.logs[today] ?? 0) + pendingSteps).toLocaleString()}</strong> / {stepsModalHabit.target.toLocaleString()} steps
            </p>
            <div className="goal-steppers">
              {[500, 2000, 5000, 10000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => addStepsAmount(stepsModalHabit, amt)}
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
            </div>
            <div className="task-quick-add" style={{ marginTop: 8 }}>
              <input
                type="number"
                min={1}
                placeholder="Custom steps (e.g. 10000, 20000)"
                value={customSteps}
                onChange={(e) => setCustomSteps(e.target.value)}
              />
              <button
                type="button"
                className="primary small"
                onClick={() => {
                  const n = Number(customSteps)
                  if (Number.isFinite(n) && n > 0) {
                    addStepsAmount(stepsModalHabit, n)
                    setCustomSteps('')
                  }
                }}
              >
                Add
              </button>
            </div>
            {isMotionSupported() && (
              <button
                type="button"
                className={autoStepsOn ? 'primary small' : 'ghost small'}
                onClick={() => void toggleAutoStepSync(stepsModalHabit)}
                style={{ marginTop: 10 }}
              >
                {autoStepsOn ? '● Auto-tracking steps (tap to stop)' : 'Auto-track steps from device sensor'}
              </button>
            )}
          </div>
        </div>
      )}

      {menuId && (() => {
        const habit = habits.find((h) => h.id === menuId)
        if (!habit) return null
        const done = isHabitDoneOn(habit, today)
        const val = habitValueOn(habit, today)
        const menuWidth = 196
        const left = Math.max(8, Math.min(menuAnchor.x - menuWidth, window.innerWidth - menuWidth - 8))
        const top = Math.max(8, Math.min(menuAnchor.y + 6, window.innerHeight - 300))
        const linkedRes = resolutions.find(
          (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
        )
        return createPortal(
          <div
            className="hab-menu hab-menu-portal"
            role="menu"
            style={{ left, top, width: menuWidth }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                completeHabitNow(habit)
                setMenuId(null)
              }}
            >
              {done ? '↺ Reset today' : '✓ Mark done'}
            </button>
            {!done && val > 0 && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUpdateHabits(
                    habits.map((h) =>
                      h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: 0 } } : h,
                    ),
                  )
                  setMenuId(null)
                }}
              >
                ↺ Reset progress
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => openEditHabit(habit)}
            >
              ✎ Edit habit
            </button>
            {resolutions.length > 0 && (
              <label className="hab-menu-link">
                <span>Supports resolution</span>
                <select
                  className="hab-menu-select"
                  value={linkedRes?.id ?? ''}
                  onChange={(e) => {
                    const nextResId = e.target.value || null
                    onUpdateHabits(
                      habits.map((h) =>
                        h.id === habit.id ? { ...h, linkedResolutionId: nextResId } : h,
                      ),
                    )
                    setMenuId(null)
                  }}
                >
                  <option value="">Individual habit</option>
                  {resolutions.map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              role="menuitem"
              className="danger-text"
              onClick={() => {
                onUpdateHabits(habits.filter((h) => h.id !== habit.id))
                setMenuId(null)
              }}
            >
              🗑 Delete habit
            </button>
          </div>,
          document.body,
        )
      })()}
    </section>
  )
}

export function HydrationCard({
  habits,
  today,
  prefs,
  externalPourTick = 0,
  onUpdateHabits,
  onSavePrefs,
}: {
  habits: Habit[]
  today: string
  prefs: Prefs
  externalPourTick?: number
  onUpdateHabits: (next: Habit[]) => void
  onSavePrefs: (next: Prefs) => void
}) {
  const POUR_MS = 1500
  const FILL_DELAY_MS = 360
  const [pouring, setPouring] = useState(false)
  useEffect(() => {
    if (externalPourTick <= 0) return
    setPouring(true)
    const t = setTimeout(() => setPouring(false), POUR_MS)
    return () => clearTimeout(t)
  }, [externalPourTick])
  const waterHabit = habits.find((h) => h.icon === 'water' || h.id === 'hab-water')
  const goal = waterHabit?.target ?? prefs.waterGoalGlasses ?? 8
  const current = waterHabit ? (waterHabit.logs[today] ?? 0) : 0
  const glassMl = prefs.waterGlassMl ?? 250
  const pct = Math.min(100, (current / Math.max(1, goal)) * 100)

  // The surface rises with a smooth eased curve while the stream is pouring,
  // instead of jumping one glass at a time.
  const [shownPct, setShownPct] = useState(pct)
  const shownRef = useRef(pct)
  useEffect(() => {
    const from = shownRef.current
    const to = pct
    if (Math.abs(from - to) < 0.01) {
      shownRef.current = to
      setShownPct(to)
      return
    }
    let raf = 0
    const start = performance.now()
    const duration = 1050
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration)
      const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      const val = from + (to - from) * eased
      shownRef.current = val
      setShownPct(val)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [pct])

  function setWater(nextCount: number) {
    const clamped = Math.max(0, Math.min(goal + 4, nextCount))
    if (waterHabit) {
      onUpdateHabits(
        habits.map((h) =>
          h.id === waterHabit.id ? { ...h, logs: { ...h.logs, [today]: clamped } } : h,
        ),
      )
    }
  }

  function pour() {
    if (pouring) return
    setPouring(true)
    // The pitcher tips first. The stream reaches the water, then the level rises.
    window.setTimeout(() => setWater(current + 1), FILL_DELAY_MS)
    window.setTimeout(() => setPouring(false), POUR_MS)
  }

  function cycleGlassSize() {
    const sizes = [250, 300, 500]
    const next = sizes[(sizes.indexOf(glassMl) + 1) % sizes.length]!
    onSavePrefs({ ...prefs, waterGlassMl: next })
  }

  return (
    <section className="bento-card bento-water" aria-label="Drink water">
      <div className="bento-head">
        <div>
          <h2>Drink water</h2>
          <span className="bento-sub">
            <strong>{current}</strong> of <strong>{goal}</strong> glasses · {current * glassMl} ml
          </span>
        </div>
      </div>

      <div className={`water-stage ${pouring ? 'is-pouring' : ''}`}>
        {/* Small pouring glass/cup that tilts with spring easing */}
        <svg className="water-pitcher" width="84" height="84" viewBox="0 0 90 90" aria-hidden="true">
          <defs>
            <linearGradient id="smallGlassBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#b5d8f4" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="smallGlassWater" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#89c4f2" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#4683be" stopOpacity="0.98" />
            </linearGradient>
          </defs>
          <path d="M22 24 L56 24 L51 64 Q50 70 43 70 L35 70 Q28 70 27 64 Z" fill="url(#smallGlassBody)" stroke="#7faed6" strokeWidth="2" />
          <path d="M25 40 Q39 36 53 40 L51 64 Q50 69 43 69 L35 69 Q28 69 27 64 Z" fill="url(#smallGlassWater)" />
          <ellipse cx="39" cy="24" rx="17" ry="3.5" fill="none" stroke="#9ac0df" strokeWidth="1.6" />
        </svg>

        <svg className="water-glass-svg" viewBox="0 0 200 220" aria-hidden="true">
          <defs>
            <clipPath id="glass-clip-real">
              <path d="M36 28 L164 28 L146 192 Q144 202 132 202 L68 202 Q56 202 54 192 Z" />
            </clipPath>
            <linearGradient id="glassBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="22%" stopColor="#e8f3fc" stopOpacity="0.28" />
              <stop offset="78%" stopColor="#d9ebf9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.62" />
            </linearGradient>
            <linearGradient id="waterFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7bb8ea" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#4f90cc" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3572ad" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="iceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#b5dbf7" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          <path d="M36 28 L164 28 L146 192 Q144 202 132 202 L68 202 Q56 202 54 192 Z" fill="url(#glassBodyGrad)" />

          <g clipPath="url(#glass-clip-real)">
            <g
              className="water-level"
              style={{
                transform: `translateY(${178 - shownPct * 1.56}px)`,
                opacity: shownPct <= 0.01 && !pouring ? 0 : 1,
                transition: 'opacity 0.25s ease',
                willChange: 'transform',
              }}
            >
              <path className="water-wave-back" d="M-140 8 Q -90 0 -40 8 T 60 8 T 160 8 T 260 8 T 360 8 L 360 230 L -140 230 Z" fill="#89c3f0" opacity="0.58" />
              <path className="water-wave-front" d="M-140 10 Q -90 19 -40 10 T 60 10 T 160 10 T 260 10 T 360 10 L 360 230 L -140 230 Z" fill="url(#waterFillGrad)" />
              <path className="water-crest" d="M-140 10 Q -90 19 -40 10 T 60 10 T 160 10 T 260 10 T 360 10" fill="none" stroke="#e4f4ff" strokeWidth="2" opacity="0.9" />
              {pouring && (
                <ellipse cx="101" cy="12" rx="26" ry="5" fill="none" stroke="#ffffff" strokeWidth="2" className="water-ripple" />
              )}
              {pouring && (
                <ellipse cx="101" cy="12" rx="14" ry="2.8" fill="none" stroke="#ffffff" strokeWidth="1.4" className="water-ripple r2" />
              )}

              {shownPct > 8 && (
                <g className="water-ice-group">
                  <g transform="translate(56 7) rotate(-11)">
                    <rect width="24" height="22" rx="5" fill="url(#iceGrad)" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="1.1" />
                    <path d="M4 5 L18 5" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
                  </g>
                  <g transform="translate(88 4) rotate(8)">
                    <rect width="25" height="23" rx="5.5" fill="url(#iceGrad)" stroke="#ffffff" strokeOpacity="0.78" strokeWidth="1.1" />
                    <path d="M4 5 L19 5" stroke="#ffffff" strokeOpacity="0.88" strokeWidth="1.6" strokeLinecap="round" />
                  </g>
                  <g transform="translate(120 9) rotate(-6)">
                    <rect width="22" height="20" rx="5" fill="url(#iceGrad)" stroke="#ffffff" strokeOpacity="0.68" strokeWidth="1.1" />
                    <path d="M4 4.5 L16 4.5" stroke="#ffffff" strokeOpacity="0.78" strokeWidth="1.4" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {shownPct > 10 && (
                <g fill="#e6f5ff" opacity="0.75">
                  <circle className="water-bubble b1" cx="72" cy="110" r="2.2" />
                  <circle className="water-bubble b2" cx="100" cy="135" r="3" />
                  <circle className="water-bubble b3" cx="124" cy="95" r="1.9" />
                  <circle className="water-bubble b4" cx="86" cy="150" r="2.5" />
                </g>
              )}
            </g>

            {/* Natural pouring stream: tapered flow, droplets, foam and ripples where it hits the water */}
            {pouring && (() => {
              const surfaceY = Math.max(52, Math.min(178, 186 - shownPct * 1.54))
              const streamD = `M141 24 C132 42 116 62 109 ${surfaceY - 8} C106 ${surfaceY - 3} 98 ${surfaceY - 3} 95 ${surfaceY - 8} C101 62 119 42 130 24 Z`
              const streamPath = `M137 26 C128 44 114 63 105 ${surfaceY - 10} C102 ${surfaceY - 5} 98 ${surfaceY - 5} 96 ${surfaceY - 10}`
              return (
                <g className="water-pour-group">
                  <path d={streamD} fill="url(#waterFillGrad)" opacity="0.92" className="water-stream-fill" />
                  <path
                    d={streamPath}
                    fill="none"
                    stroke="#eaf7ff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.85"
                    className="water-stream-hl"
                  />
                  <path
                    d={streamPath}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    opacity="0.7"
                    className="water-stream-dash"
                  />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <ellipse
                      key={i}
                      cx={104 + (i % 2 === 0 ? -4 : 4)}
                      cy={34 + i * 14}
                      rx="2.1"
                      ry="3.4"
                      fill="#bfe4ff"
                      className={`water-drop d${(i % 4) + 1}`}
                    />
                  ))}
                  <ellipse cx="102" cy={surfaceY} rx="22" ry="5" fill="#cbe9ff" opacity="0.55" className="water-foam" />
                  <ellipse cx="102" cy={surfaceY} rx="20" ry="4.4" fill="none" stroke="#ffffff" strokeWidth="1.8" className="water-ripple" />
                  <ellipse cx="102" cy={surfaceY} rx="12" ry="2.6" fill="none" stroke="#ffffff" strokeWidth="1.2" className="water-ripple r2" />
                  <circle cx="86" cy={surfaceY - 9} r="3" fill="#d4edff" className="water-splash s1" />
                  <circle cx="116" cy={surfaceY - 7} r="2.6" fill="#d4edff" className="water-splash s2" />
                  <circle cx="101" cy={surfaceY - 16} r="2.2" fill="#ffffff" className="water-splash s3" />
                </g>
              )
            })()}
          </g>

          <path d="M46 38 L60 188" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
          <path d="M54 46 L63 144" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
          <path d="M154 38 L140 188" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          <ellipse cx="100" cy="28" rx="64" ry="8" fill="none" stroke="#9eb5c9" strokeWidth="2.2" />
          <path d="M36 28 L54 192 Q56 202 68 202 L132 202 Q144 202 146 192 L164 28" fill="none" stroke="#9eb5c9" strokeWidth="2.4" />
          <path d="M58 194 Q100 200 142 194" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.7" />
          {[58, 84, 110, 136, 162].map((y, i) => (
            <line key={y} x1={i % 2 === 0 ? 126 : 132} y1={y} x2="142" y2={y} stroke="#88a2b8" strokeWidth="1.6" strokeLinecap="round" />
          ))}
        </svg>

        <button
          type="button"
          className="water-size-pill"
          onClick={cycleGlassSize}
          title={`Glass size: ${glassMl} ml (click to change)`}
        >
          ↕ {glassMl}ml
        </button>
      </div>

      <div className="water-controls">
        <button
          type="button"
          className="water-minus"
          onClick={() => setWater(current - 1)}
          disabled={current <= 0}
          aria-label="Remove one glass"
        >
          −
        </button>
        <button type="button" className="water-pour-btn" onClick={pour} disabled={pouring}>
          {pouring ? 'Pouring…' : '+ Pour a glass'}
        </button>
      </div>
    </section>
  )
}

export function TasksTimelineCard({
  tasks,
  events,
  habits = [],
  today,
  onUpdateTasks,
}: {
  tasks: DailyTask[]
  events: CalendarEvent[]
  habits?: Habit[]
  today: string
  onUpdateTasks: (next: DailyTask[]) => void
}) {
  const [draft, setDraft] = useState('')
  const [taskTime, setTaskTime] = useState('')
  const todayTasks = tasks
    .filter((t) => t.date === today)
    .slice()
    .sort((a, b) => Number(a.done) - Number(b.done))
  const openOtherTasks = tasks
    .filter((t) => t.date !== today && !t.done)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
  const timedHabits = habits
    .filter((h) => h.reminderTime && isHabitScheduledOn(h, today))
    .map((h) => ({
      id: `hab-${h.id}`,
      title: h.title,
      startTime: h.reminderTime!,
    }))
  const todayEvents = [
    ...events
      .filter((e) => e.date === today && !e.allDay && e.startTime)
      .map((e) => ({ id: e.id, title: e.title, startTime: e.startTime })),
    ...timedHabits,
  ].sort((a, b) => a.startTime.localeCompare(b.startTime))

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const startMin = 8 * 60
  const endMin = 22 * 60
  const nowPct = Math.max(0, Math.min(100, ((nowMinutes - startMin) / (endMin - startMin)) * 100))

  function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    const nextTask: DailyTask = {
      id: `task-${Date.now()}`,
      title: draft.trim(),
      date: today,
      done: false,
      timeSlot: taskTime || null,
      // The app-level auto-sync pushes this task to Google Calendar.
      googleSynced: false,
    }
    onUpdateTasks([...tasks, nextTask])
    setDraft('')
    setTaskTime('')
  }

  function toggleTask(task: DailyTask) {
    onUpdateTasks(
      tasks.map((t) =>
        t.id === task.id ? { ...t, done: !t.done, googleSynced: false } : t,
      ),
    )
  }

  return (
    <section className="bento-row-two">
      <div className="bento-card bento-tasks">
        <div className="bento-head">
          <div>
            <h2>Today&apos;s tasks</h2>
            <span className="bento-sub">
              {todayTasks.filter((t) => t.done).length} of {todayTasks.length} complete
              {openOtherTasks.length > 0 ? ` · ${openOtherTasks.length} open from other days` : ''}
            </span>
          </div>
          <button type="button" className="ghost small" onClick={() => navigate('/history')}>
            Tracker
          </button>
        </div>
        <ul className="task-quick-list">
          {todayTasks.map((task) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <button
                type="button"
                className="task-check"
                onClick={() => toggleTask(task)}
                aria-label={task.done ? 'Mark task as not done' : 'Mark task as done'}
                aria-pressed={task.done}
              >
                {task.done ? '✓' : ''}
              </button>
              <span className="task-title">
                {task.title}
                {task.timeSlot && <small className="muted"> · {task.timeSlot}</small>}
                {task.googleSynced && <small className="task-synced"> · synced</small>}
              </span>
              <button
                type="button"
                className="icon-close-sm task-delete"
                onClick={() => onUpdateTasks(tasks.filter((t) => t.id !== task.id))}
                aria-label={`Delete task: ${task.title}`}
                title="Delete task"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
          {todayTasks.length === 0 && (
            <li className="task-empty-row">No tasks for today yet. Add one below.</li>
          )}
        </ul>
        {openOtherTasks.length > 0 && (
          <div className="task-other-block">
            <span className="task-other-label">Open from earlier days</span>
            <ul className="task-quick-list">
              {openOtherTasks.slice(0, 5).map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    className="task-check"
                    onClick={() => toggleTask(task)}
                    aria-label="Mark task as done"
                  >
                    {''}
                  </button>
                  <span className="task-title">
                    {task.title}
                    <small className="muted"> · {task.date}{task.timeSlot ? ` · ${task.timeSlot}` : ''}</small>
                  </span>
                  <button
                    type="button"
                    className="ghost small"
                    onClick={() =>
                      onUpdateTasks(
                        tasks.map((t) => (t.id === task.id ? { ...t, date: today, googleSynced: false } : t)),
                      )
                    }
                  >
                    Today
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <form className="task-quick-add" onSubmit={addTask}>
          <input
            type="text"
            placeholder="Add a quick task for today..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <input
            type="time"
            value={taskTime}
            onChange={(e) => setTaskTime(e.target.value)}
            title="Optional time"
          />
          <button type="submit" className="primary small">+ Add</button>
        </form>
      </div>

      <div className="bento-card bento-timeline" onClick={() => navigate('/calendar')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate('/calendar')}>
        <div className="timeline-sky">
          <div className="timeline-hills" aria-hidden="true" />
          <div className="timeline-now" style={{ left: `${nowPct}%` }} />
          {todayEvents.length === 0 ? (
            <span className="timeline-empty">No timed events today · Click to open Calendar</span>
          ) : (
            todayEvents.slice(0, 4).map((ev) => {
              const [h, m] = ev.startTime.split(':').map(Number)
              const mins = (h ?? 9) * 60 + (m ?? 0)
              const left = Math.max(4, Math.min(82, ((mins - startMin) / (endMin - startMin)) * 100))
              return (
                <div key={ev.id} className="timeline-pill" style={{ left: `${left}%` }}>
                  <strong>{ev.title}</strong>
                  <small>{ev.startTime}</small>
                </div>
              )
            })
          )}
          <div className="timeline-axis">
            <span>9 am</span>
            <span>Noon</span>
            <span>3 pm</span>
            <span>6 pm</span>
            <span>9 pm</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LibraryCard({
  books,
  readingGoal,
}: {
  books: Book[]
  readingGoal: number
}) {
  const reading = books.filter((b) => b.status === 'reading').slice(0, 2)
  const finished = books.filter((b) => b.status === 'finished')
  const year = new Date().getFullYear()
  const goalPct = Math.min(100, Math.round((finished.length / Math.max(1, readingGoal)) * 100))

  return (
    <section className="bento-card bento-library" aria-label="Library">
      <div className="bento-head light-ink">
        <div>
          <h2>Library</h2>
          <span className="bento-sub">{finished.length} finished this year</span>
        </div>
        <div className="lib-head-actions">
          <button type="button" className="icon-circle-btn dark-glass" onClick={() => navigate('/library')} aria-label="Add book" title="Add book in Library">
            +
          </button>
          <button type="button" className="icon-circle-btn dark-glass" onClick={() => navigate('/library')} aria-label="Open Library" title="Open Library">
            ↗
          </button>
        </div>
      </div>

      <div className="shelf-stage">
        <div className="shelf-row">
          <div className="shelf-reading">
            {reading.length === 0 ? (
              <button type="button" className="shelf-empty-btn" onClick={() => navigate('/library')}>
                + Add a book you&apos;re reading
              </button>
            ) : (
              reading.map((b) => {
                const theme = bookCoverTheme(b.title, b.author)
                return (
                <div key={b.id} className="shelf-book-cover" onClick={() => navigate('/library')}>
                  <div className="book-cover-box" style={{ background: theme.bg, color: theme.fg }}>
                    <span className="book-ribbon" />
                    <svg className="book-cover-art" viewBox="0 0 78 108" aria-hidden="true">
                      {theme.motif === 'waves' && (
                        <>
                          <path d="M0 64 Q22 52 44 62 T78 58 L78 108 L0 108 Z" fill={theme.accent} opacity="0.35" />
                          <path d="M0 78 Q24 68 48 78 T78 74 L78 108 L0 108 Z" fill={theme.accent} opacity="0.55" />
                        </>
                      )}
                      {theme.motif === 'sun' && (
                        <>
                          <circle cx="39" cy="70" r="20" fill={theme.accent} opacity="0.48" />
                          <line x1="14" y1="74" x2="64" y2="74" stroke={theme.accent} strokeWidth="2.2" opacity="0.6" />
                        </>
                      )}
                      {theme.motif === 'leaves' && (
                        <>
                          <ellipse cx="26" cy="76" rx="14" ry="7" fill={theme.accent} opacity="0.38" transform="rotate(-35 26 76)" />
                          <ellipse cx="50" cy="68" rx="15" ry="7" fill={theme.accent} opacity="0.48" transform="rotate(30 50 68)" />
                        </>
                      )}
                      {theme.motif === 'arches' && (
                        <>
                          <path d="M18 108 V68 A21 21 0 0 1 60 68 V108" fill="none" stroke={theme.accent} strokeWidth="5" opacity="0.5" />
                          <path d="M28 108 V72 A11 11 0 0 1 50 72 V108" fill="none" stroke={theme.accent} strokeWidth="4" opacity="0.7" />
                        </>
                      )}
                      {(theme.motif === 'stars' || theme.motif === 'horizon' || theme.motif === 'stripes' || theme.motif === 'grid') && (
                        <>
                          <rect x="0" y="68" width="78" height="40" fill={theme.accent} opacity="0.24" />
                          <circle cx="56" cy="84" r="10" fill={theme.accent} opacity="0.42" />
                        </>
                      )}
                    </svg>
                    <div className="book-cover-text">
                      <strong>{b.title}</strong>
                      <small>{b.author}</small>
                    </div>
                  </div>
                  <div className="book-cover-meta">
                    <strong>{b.title}</strong>
                    <small>Page {b.currentPage} of {b.totalPages}</small>
                    <span className="book-pct-pill">{Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100)}%</span>
                  </div>
                </div>
                )
              })
            )}
          </div>

          <div className="shelf-right-cluster">
            <div className="shelf-spines">
              {finished.slice(0, 6).map((b, i) => {
                const theme = bookCoverTheme(b.title, b.author)
                return (
                <div
                  key={b.id}
                  className="book-spine"
                  style={{ background: theme.bg, color: theme.fg, height: `${94 + (i % 3) * 10}px` }}
                  title={`${b.title} — ${b.author}`}
                  onClick={() => navigate('/library')}
                >
                  <i className="spine-band top" style={{ background: theme.accent }} />
                  <span>{b.title}</span>
                  <i className="spine-band bot" style={{ background: theme.accent }} />
                </div>
                )
              })}
            </div>
            {/* Potted plant sitting flush on the top shelf */}
            <svg className="shelf-plant-svg" width="38" height="48" viewBox="0 0 38 48" aria-hidden="true">
              <path d="M10 30 L28 30 L25 46 L13 46 Z" fill="#eae0d2" />
              <path d="M19 30 C16 20 8 18 6 12 C12 12 18 18 19 26 Z" fill="#5da65e" />
              <path d="M19 30 C22 18 30 16 32 10 C26 11 20 18 19 26 Z" fill="#70ba71" />
              <path d="M19 28 C18 16 19 10 19 6 C23 11 22 20 19 28 Z" fill="#4f9351" />
            </svg>
          </div>
        </div>
        <div className="wooden-plank" />

        <div className="shelf-row bottom">
          <div className="shelf-spines">
            {finished.slice(6, 16).map((b, i) => {
              const theme = bookCoverTheme(b.title, b.author)
              return (
              <div
                key={b.id}
                className="book-spine"
                style={{ background: theme.bg, color: theme.fg, height: `${88 + (i % 4) * 8}px` }}
                title={`${b.title} — ${b.author}`}
                onClick={() => navigate('/library')}
              >
                <i className="spine-band top" style={{ background: theme.accent }} />
                <span>{b.title}</span>
                <i className="spine-band bot" style={{ background: theme.accent }} />
              </div>
              )
            })}
          </div>
          <div className="shelf-decor">
            <div className="shelf-frame" title={`${finished.length} of ${readingGoal} books in ${year}`}>
              <svg width="42" height="42" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="17" fill="none" stroke="rgba(43,38,34,0.12)" strokeWidth="4" />
                <circle
                  cx="22"
                  cy="22"
                  r="17"
                  fill="none"
                  stroke="#b4532a"
                  strokeWidth="4"
                  strokeDasharray={`${(goalPct / 100) * 106.8} 106.8`}
                  transform="rotate(-90 22 22)"
                  strokeLinecap="round"
                />
                <text x="22" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2b2622">
                  {finished.length}
                </text>
              </svg>
              <small>of {readingGoal} in {year}</small>
            </div>
            {/* Candle sitting flush on plank */}
            <svg width="24" height="40" viewBox="0 0 24 40" aria-hidden="true">
              <ellipse cx="12" cy="10" rx="5" ry="7" fill="#ffd97d" opacity="0.35" />
              <path d="M12 4 C14 8 14.5 11 12 13 C9.5 11 10 8 12 4 Z" fill="#ffb732" />
              <rect x="7" y="14" width="10" height="26" rx="2" fill="#f5eee4" />
              <rect x="7" y="19" width="10" height="4" fill="#d96b52" />
            </svg>
            {/* Black cat silhouette sitting flush on plank */}
            <svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true">
              <path d="M8 42 L8 22 C8 16 11 13 14 13 L11 6 L16 10 L20 10 L25 6 L22 13 C25 13 26 17 26 23 L26 42 Z" fill="#1e1c22" />
              <path d="M26 36 C32 36 33 28 30 24" fill="none" stroke="#1e1c22" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="15" cy="16" r="1.4" fill="#ffd45e" />
              <circle cx="21" cy="16" r="1.4" fill="#ffd45e" />
            </svg>
          </div>
        </div>
        <div className="wooden-plank" />
      </div>
    </section>
  )
}

export function SleepCard({
  sleepLogs,
  today,
  onSetSleep,
}: {
  sleepLogs: Record<string, number>
  today: string
  onSetSleep: (hours: number) => void
}) {
  const arcRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const hours = sleepLogs[today] ?? 8
  const clamped = Math.max(0, Math.min(12, hours))
  const angle = Math.PI - (clamped / 12) * Math.PI // PI (left) to 0 (right)
  const cx = 120
  const cy = 112
  const r = 82
  const mx = cx + r * Math.cos(angle)
  const my = cy - r * Math.sin(angle)

  function updateFromPointer(clientX: number, clientY: number) {
    const svg = arcRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * 240
    const y = ((clientY - rect.top) / rect.height) * 140
    const rad = Math.atan2(cy - y, x - cx)
    const bounded = Math.max(0, Math.min(Math.PI, rad < 0 ? (x < cx ? Math.PI : 0) : rad))
    const nextHours = Math.round(((Math.PI - bounded) / Math.PI) * 12 * 2) / 2
    onSetSleep(nextHours)
  }

  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = addDaysISO(today, i - 6)
    const dt = new Date(`${d}T12:00:00`)
    const label = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dt.getDay()]!
    const h = sleepLogs[d] ?? (i < 6 ? 7.5 : hours)
    return { d, label, h, isToday: d === today }
  })

  const status = clamped >= 7.5 ? 'Well rested' : clamped >= 6 ? 'Okay rest' : 'Short night'

  return (
    <section className="bento-card bento-sleep" aria-label="Sleep tracker">
      <div className="bento-head light-ink">
        <h2>Sleep</h2>
        <span className="sleep-status">{status} ·</span>
      </div>

      <svg
        ref={arcRef}
        className="sleep-arc"
        viewBox="0 0 240 140"
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromPointer(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (dragging.current) updateFromPointer(e.clientX, e.clientY)
        }}
        onPointerUp={() => {
          dragging.current = false
        }}
      >
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${mx.toFixed(1)} ${my.toFixed(1)}`}
          fill="none"
          stroke="url(#sleepGrad)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="sleepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9d86e8" />
            <stop offset="100%" stopColor="#f3d4b2" />
          </linearGradient>
        </defs>
        {[[28, 22], [54, 42], [96, 18], [148, 26], [192, 19], [216, 48]].map(([sx, sy], idx) => (
          <circle key={idx} cx={sx} cy={sy} r={idx % 2 === 0 ? 1.4 : 1} fill="#fff" className="sleep-star" style={{ animationDelay: `${-idx * 0.6}s` }} />
        ))}
        <circle cx={mx} cy={my} r="13" fill="#f3f4f8" style={{ cursor: 'grab' }} />
        <circle cx={mx - 3} cy={my - 3} r="2.5" fill="#d5d8e2" />
        <circle cx={mx + 4} cy={my + 2} r="1.8" fill="#d5d8e2" />
        <text x={cx} y="92" textAnchor="middle" fill="#ffffff" fontSize="34" fontFamily="var(--display)">
          {clamped}h
        </text>
        <text x={cx} y="114" textAnchor="middle" fill="rgba(255,255,255,0.72)" fontSize="11">
          Drag the moon
        </text>
      </svg>

      <div className="sleep-week">
        {days.map((item) => (
          <div key={item.d} className={`sleep-day ${item.isToday ? 'today' : ''}`}>
            <div className="sleep-pill">
              <i style={{ height: `${Math.min(100, (item.h / 10) * 100)}%` }} />
            </div>
            <small>{item.label}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

export function OrchardCard({
  level,
  streak,
  freezes,
  todayXp,
}: {
  level: LevelInfo
  streak: number
  freezes: number
  todayXp: number
}) {
  const stage = orchardStageName(level.level)
  const nextStage = nextOrchardStageName(level.level)
  const blossomCount = Math.min(28, 6 + level.level * 2)

  return (
    <section className="bento-card bento-orchard" aria-label="Orchard">
      <div className="bento-head">
        <div>
          <h2>{stage}</h2>
          <span className="bento-sub">Level {level.level}, {level.toNext} XP until {nextStage}</span>
        </div>
        <div className="orchard-pills">
          <span>🔥 {streak}</span>
          <span>❄️ {freezes}</span>
        </div>
      </div>

      <svg className="orchard-tree" viewBox="0 0 280 215" aria-hidden="true">
        <defs>
          <radialGradient id="orchardLawn" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5d9c5a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8dbb88" stopOpacity="0.08" />
          </radialGradient>
          <linearGradient id="banyanBark" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3d2517" />
            <stop offset="35%" stopColor="#6e4830" />
            <stop offset="68%" stopColor="#875c40" />
            <stop offset="100%" stopColor="#3b2315" />
          </linearGradient>
          <linearGradient id="canopyDeep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4c8c53" />
            <stop offset="100%" stopColor="#2f6637" />
          </linearGradient>
          <linearGradient id="canopyMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#66ae6c" />
            <stop offset="100%" stopColor="#3f7c46" />
          </linearGradient>
          <linearGradient id="canopySun" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#85cb85" />
            <stop offset="100%" stopColor="#569b5b" />
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="197" rx="112" ry="13" fill="url(#orchardLawn)" />

        {/* Banyan gnarled trunk & spreading buttress roots */}
        <path
          d="M106 197 C118 184 124 162 122 130 C119 112 100 98 74 88 L82 81 C106 90 124 102 132 115 C136 98 139 82 139 68 L148 68 C148 84 151 100 156 115 C166 101 184 89 208 81 L215 88 C189 99 170 112 166 130 C164 162 170 184 182 197 C168 193 158 190 144 195 C130 190 120 193 106 197 Z"
          fill="url(#banyanBark)"
        />
        {/* Bark grain highlights */}
        <path d="M134 190 C135 162 135 135 139 98" fill="none" stroke="#9e7252" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M150 188 C149 160 150 132 146 96" fill="none" stroke="#2d1a0f" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
        {/* Hanging Banyan aerial prop roots */}
        <g className="orchard-roots">
          <path d="M84 91 C82 126 80 162 82 194" fill="none" stroke="#62402a" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M101 102 C100 133 99 165 100 195" fill="none" stroke="#7a5238" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M185 101 C187 133 189 164 187 194" fill="none" stroke="#62402a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M203 91 C205 126 206 162 204 193" fill="none" stroke="#7a5238" strokeWidth="2.3" strokeLinecap="round" />
        </g>

        {/* Swaying multi-layered Banyan foliage canopy */}
        <g className="orchard-canopy">
          <path
            d="M38 108 C24 88 40 62 66 64 C74 38 106 28 128 38 C146 18 182 22 196 44 C222 40 244 60 236 84 C252 98 242 120 218 118 C200 128 174 124 160 114 C144 124 118 124 102 114 C82 124 52 124 38 108 Z"
            fill="url(#canopyDeep)"
          />
          <path
            d="M52 98 C44 80 60 60 82 62 C92 40 120 34 140 42 C158 28 188 32 200 52 C222 50 234 68 224 86 C210 102 186 104 168 96 C152 106 126 106 110 96 C92 106 64 106 52 98 Z"
            fill="url(#canopyMid)"
          />
          <path
            d="M74 84 C70 68 88 52 108 56 C120 40 148 38 164 50 C184 46 204 60 200 76 C186 90 160 90 144 82 C126 92 92 92 74 84 Z"
            fill="url(#canopySun)"
            opacity="0.9"
          />

          {/* Banyan / cherry blossom clusters */}
          {Array.from({ length: blossomCount }).map((_, i) => {
            const bx = 62 + ((i * 41) % 156)
            const by = 38 + ((i * 23) % 56)
            const s = 0.65 + (i % 3) * 0.16
            return (
              <g key={i} transform={`translate(${bx} ${by}) scale(${s})`} className="orchard-blossom" style={{ animationDelay: `${-(i * 0.4)}s` }}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-4.5" rx="2.7" ry="4.2" fill={i % 2 === 0 ? '#f8bfd0' : '#ffe6ee'} transform={`rotate(${deg})`} />
                ))}
                <circle r="2.1" fill="#ffd66b" />
              </g>
            )
          })}
        </g>

        {/* Shedding leaves & falling blossom petals */}
        <ellipse className="orchard-leaf l1" cx="76" cy="118" rx="4.4" ry="2.3" fill="#5da65e" />
        <ellipse className="orchard-leaf l2" cx="192" cy="122" rx="4" ry="2.1" fill="#4f9156" />
        <ellipse className="orchard-leaf l3" cx="132" cy="112" rx="4.2" ry="2.2" fill="#68b069" />
        <ellipse className="orchard-petal p1" cx="98" cy="124" rx="3.4" ry="2" fill="#f7bdd0" />
        <ellipse className="orchard-petal p2" cx="176" cy="130" rx="3.1" ry="1.9" fill="#ffe2ec" />
        <ellipse className="orchard-petal p3" cx="136" cy="118" rx="3" ry="1.7" fill="#f8bfd0" />
      </svg>

      <div className="orchard-xp">
        <div className="bar">
          <i style={{ width: `${level.percent}%`, background: '#4e8a55' }} />
        </div>
        <div className="orchard-xp-meta">
          <small>{level.xp - level.base} of {level.next - level.base} XP</small>
          <small>{todayXp} earned today</small>
        </div>
      </div>
    </section>
  )
}

export function BreatheCard({
  onCompleteSession,
}: {
  onCompleteSession: (minutes: number) => void
}) {
  const [minutes, setMinutes] = useState(1)
  const [active, setActive] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(60)

  useEffect(() => {
    if (!active) return
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setActive(false)
          onCompleteSession(minutes)
          return minutes * 60
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [active, minutes, onCompleteSession])

  const phase = active ? (secondsLeft % 8 < 4 ? 'Inhale' : 'Exhale') : 'Begin'

  return (
    <section className="bento-card bento-breathe" aria-label="Breathe">
      <div className="bento-head">
        <h2>Breathe</h2>
        <span className="bento-sub">A minute is enough</span>
      </div>

      <button
        type="button"
        className={`breathe-lotus ${active ? 'running' : ''}`}
        onClick={() => {
          if (active) {
            setActive(false)
            setSecondsLeft(minutes * 60)
          } else {
            setSecondsLeft(minutes * 60)
            setActive(true)
          }
        }}
      >
        <span className="lotus-ring r1" />
        <span className="lotus-ring r2" />
        <span className="lotus-ring r3" />
        <span className="lotus-label">
          {phase}
          {active && <small>{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</small>}
        </span>
      </button>

      <div className="breathe-durations">
        {[1, 3, 5, 10].map((m) => (
          <button
            key={m}
            type="button"
            className={minutes === m ? 'active' : ''}
            onClick={() => {
              setMinutes(m)
              setActive(false)
              setSecondsLeft(m * 60)
            }}
          >
            {m} min
          </button>
        ))}
      </div>
    </section>
  )
}

export function LifeBalanceCard({ workspace, today }: { workspace: WorkspaceData; today: string }) {
  const { overall, pillars } = useMemo(() => lifeBalanceStats(workspace, today), [workspace, today])
  const [focusPillar, setFocusPillar] = useState<LifePillar | null>(null)
  const rings: Array<{ key: LifePillar; label: string; color: string; r: number }> = [
    { key: 'body', label: 'Body', color: '#c47b4e', r: 62 },
    { key: 'mind', label: 'Mind', color: '#8a73ba', r: 49 },
    { key: 'life', label: 'Life', color: '#c7a455', r: 36 },
  ]
  const activeRing = rings.find((r) => r.key === focusPillar)
  const centerValue = activeRing ? pillars[activeRing.key] : overall
  const centerLabel = activeRing ? activeRing.label : 'Overall'

  return (
    <section className="bento-card bento-balance" aria-label="Life balance">
      <div className="bento-head">
        <h2>Life balance</h2>
        <span className="bento-sub">{activeRing ? `${activeRing.label} focus` : 'Tap ring to inspect'}</span>
      </div>
      <div className="balance-body">
        <svg className="balance-svg" width="156" height="156" viewBox="0 0 156 156">
          {rings.map((ring) => {
            const circ = 2 * Math.PI * ring.r
            const dash = (pillars[ring.key] / 100) * circ
            const isFocused = focusPillar === ring.key
            const dimmed = focusPillar !== null && !isFocused
            return (
              <g
                key={ring.key}
                className={`balance-ring-g ${isFocused ? 'active' : ''} ${dimmed ? 'dimmed' : ''}`}
                onMouseEnter={() => setFocusPillar(ring.key)}
                onMouseLeave={() => setFocusPillar(null)}
                onClick={() => setFocusPillar((cur) => (cur === ring.key ? null : ring.key))}
              >
                <circle cx="78" cy="78" r={ring.r} fill="none" stroke="var(--line)" strokeWidth={isFocused ? 11 : 9} />
                <circle
                  className="balance-ring-arc"
                  cx="78"
                  cy="78"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={isFocused ? 11 : 9}
                  strokeDasharray={`${dash} ${circ}`}
                  strokeLinecap="round"
                  transform="rotate(-90 78 78)"
                />
              </g>
            )
          })}
          <text x="78" y="75" textAnchor="middle" fontSize="24" fontFamily="var(--display)" fill="var(--ink)">
            {centerValue}%
          </text>
          <text x="78" y="93" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--muted)">
            {centerLabel}
          </text>
        </svg>
        <div className="balance-legend">
          {rings.map((ring) => (
            <button
              key={ring.key}
              type="button"
              className={`balance-row ${focusPillar === ring.key ? 'active' : ''}`}
              onMouseEnter={() => setFocusPillar(ring.key)}
              onMouseLeave={() => setFocusPillar(null)}
              onClick={() => setFocusPillar((cur) => (cur === ring.key ? null : ring.key))}
            >
              <span className="dot" style={{ background: ring.color }} />
              <span>{ring.label}</span>
              <strong>{pillars[ring.key]}%</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ConsistencyCard({ workspace, today }: { workspace: WorkspaceData; today: string }) {
  const grid = useMemo(() => consistencyGrid(workspace, 37, today), [workspace, today])
  return (
    <section className="bento-card bento-heatmap" aria-label="Consistency heatmap">
      <div className="bento-head">
        <h2>Consistency, last 37 weeks</h2>
      </div>
      <div className="heatmap-grid" role="img" aria-label="37 week consistency heatmap">
        {grid.map((col, ci) => (
          <div key={ci} className="heatmap-col">
            {col.map((cell) => {
              const level =
                cell.ratio === 0 ? 0 : cell.ratio < 0.35 ? 1 : cell.ratio < 0.65 ? 2 : cell.ratio < 0.9 ? 3 : 4
              return (
                <span
                  key={cell.date}
                  className={`hm-cell l${level}`}
                  title={`${cell.date}: ${cell.count}/${cell.total} habits`}
                />
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
