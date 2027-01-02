import type {
  Book,
  CalendarEvent,
  Category,
  DailyTask,
  Habit,
  HabitColor,
  LifePillar,
  Resolution,
  Step,
  Theme,
  WorkspaceData,
  YearlySnapshot,
} from '../shared/types'
import { daysBetween, formatNumber, resolutionStats, sortStepsForDisplay, type ResolutionStats } from './game'

/** Every habit gives the same XP, so scoring stays uniform. */
export const HABIT_XP = 10

/** Default habit card colour for each life area theme. */
export const THEME_HABIT_COLOR: Record<Theme, HabitColor> = {
  education: 'sand',
  health: 'rose',
  fitness: 'coral',
  finance: 'butter',
  career: 'sky',
  mind: 'lavender',
  creative: 'plum',
  social: 'mint',
  other: 'sage',
}

/** Closest area theme for a habit colour, used when a habit has no area. */
export const HABIT_COLOR_THEME: Record<HabitColor, Theme> = {
  sky: 'career',
  coral: 'fitness',
  lavender: 'mind',
  sage: 'other',
  sand: 'education',
  peach: 'health',
  plum: 'creative',
  mint: 'social',
  rose: 'health',
  butter: 'finance',
}

export function habitColorForTheme(theme: Theme): HabitColor {
  return THEME_HABIT_COLOR[theme] ?? 'sage'
}

/** A habit linked to an area takes that area's theme colour. Unlinked habits use their own colour. */
export function resolvedHabitColor(habit: Habit, categories: Category[]): HabitColor {
  const area = habit.categoryId ? categories.find((c) => c.id === habit.categoryId) : null
  return area ? habitColorForTheme(area.theme) : habit.color
}

/** Celebration theme for a habit: its area theme, or the theme that matches its own colour. */
export function resolvedHabitTheme(habit: Habit, categories: Category[]): Theme {
  const area = habit.categoryId ? categories.find((c) => c.id === habit.categoryId) : null
  if (area) return area.theme
  return HABIT_COLOR_THEME[habit.color] ?? 'other'
}

export function dateISO(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDaysISO(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y!, (m ?? 1) - 1, (d ?? 1) + delta)
  return dateISO(dt)
}

export function startOfWeekISO(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y!, (m ?? 1) - 1, d ?? 1)
  const day = dt.getDay() // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day // Monday start
  dt.setDate(dt.getDate() + diff)
  return dateISO(dt)
}

export function createStarterWorkspace(today = dateISO()): WorkspaceData {
  const now = Date.now()
  const habits: Habit[] = [
    {
      id: 'hab-water',
      title: 'Drink water',
      icon: 'water',
      pillar: 'body',
      cadence: 'daily',
      target: 8,
      unit: 'glasses',
      color: 'sky',
      xp: HABIT_XP,
      flower: 'daisy',
      logs: {},
      createdAt: now,
    },
    {
      id: 'hab-gym',
      title: 'Gym / workout',
      icon: 'fitness',
      pillar: 'body',
      cadence: 'daily',
      target: 45,
      unit: 'm',
      color: 'coral',
      xp: HABIT_XP,
      flower: 'cosmos',
      logs: {},
      createdAt: now + 1,
    },
    {
      id: 'hab-sleep',
      title: 'Sleep peacefully',
      icon: 'sleep',
      pillar: 'body',
      cadence: 'daily',
      target: 8,
      unit: 'hours',
      color: 'lavender',
      xp: HABIT_XP,
      flower: 'lavender',
      logs: {},
      createdAt: now + 2,
    },
    {
      id: 'hab-meditate',
      title: 'Meditation',
      icon: 'meditation',
      pillar: 'mind',
      cadence: 'daily',
      target: 10,
      unit: 'm',
      color: 'sage',
      xp: HABIT_XP,
      flower: 'tulip',
      logs: {},
      createdAt: now + 3,
    },
    {
      id: 'hab-read',
      title: 'Read',
      icon: 'read',
      pillar: 'mind',
      cadence: 'daily',
      target: 20,
      unit: 'pages',
      color: 'sand',
      xp: HABIT_XP,
      flower: 'poppy',
      logs: {},
      createdAt: now + 4,
    },
    {
      id: 'hab-deepwork',
      title: 'Deep work',
      icon: 'work',
      pillar: 'life',
      cadence: 'daily',
      target: 120,
      unit: 'm',
      color: 'sky',
      xp: HABIT_XP,
      flower: 'sunflower',
      logs: {},
      createdAt: now + 5,
    },
    {
      id: 'hab-skincare-am',
      title: 'Skincare AM',
      icon: 'skincare',
      pillar: 'body',
      cadence: 'daily',
      target: 1,
      unit: '',
      color: 'peach',
      xp: HABIT_XP,
      flower: 'tulip',
      logs: {},
      createdAt: now + 6,
    },
    {
      id: 'hab-skincare-pm',
      title: 'Skincare PM',
      icon: 'skincare',
      pillar: 'body',
      cadence: 'daily',
      target: 1,
      unit: '',
      color: 'plum',
      xp: HABIT_XP,
      flower: 'cosmos',
      logs: {},
      createdAt: now + 7,
    },
    {
      id: 'hab-nospend',
      title: 'No-spend day',
      icon: 'finance',
      pillar: 'life',
      cadence: 'daily',
      target: 1,
      unit: '',
      color: 'mint',
      xp: HABIT_XP,
      flower: 'daisy',
      logs: {},
      createdAt: now + 8,
    },
    {
      id: 'hab-family',
      title: 'Call family',
      icon: 'phone',
      pillar: 'life',
      cadence: 'weekly',
      target: 1,
      unit: '',
      color: 'rose',
      xp: HABIT_XP,
      flower: 'poppy',
      logs: {},
      createdAt: now + 9,
    },
    {
      id: 'hab-steps',
      title: 'Steps',
      icon: 'steps',
      pillar: 'body',
      cadence: 'daily',
      target: 8000,
      unit: 'steps',
      color: 'butter',
      xp: HABIT_XP,
      flower: 'sunflower',
      logs: {},
      createdAt: now + 10,
    },
    {
      id: 'hab-journal',
      title: 'Journaling',
      icon: 'journal',
      pillar: 'mind',
      cadence: 'daily',
      target: 1,
      unit: '',
      color: 'sand',
      xp: HABIT_XP,
      flower: 'lavender',
      logs: {},
      createdAt: now + 11,
    },
  ]

  // One-time habits are the tasks for today. The old task list stays empty.
  const tasks: DailyTask[] = []

  const events: CalendarEvent[] = [
    {
      id: 'ev-1',
      title: 'Morning focus block',
      date: today,
      startTime: '09:30',
      endTime: '11:00',
      allDay: false,
      color: 'slate',
      notes: 'Deep work session',
    },
    {
      id: 'ev-2',
      title: 'Evening movement',
      date: today,
      startTime: '18:00',
      endTime: '19:00',
      allDay: false,
      color: 'clay',
      notes: 'Workout or walk',
    },
  ]

  const books: Book[] = [
    {
      id: 'book-1',
      title: 'Four Thousand Weeks',
      author: 'Oliver Burkeman',
      status: 'reading',
      currentPage: 74,
      totalPages: 288,
      color: '#e5b74a',
      createdAt: now,
    },
    {
      id: 'book-2',
      title: 'Atomic Habits',
      author: 'James Clear',
      status: 'finished',
      currentPage: 320,
      totalPages: 320,
      color: '#dcd2c0',
      finishedAt: today,
      createdAt: now - 86400000 * 10,
    },
    {
      id: 'book-3',
      title: 'Deep Work',
      author: 'Cal Newport',
      status: 'finished',
      currentPage: 296,
      totalPages: 296,
      color: '#2d3949',
      finishedAt: today,
      createdAt: now - 86400000 * 20,
    },
  ]

  return {
    habits,
    tasks,
    events,
    books,
    journal: [],
    finance: [],
    vision: [
      {
        id: 'vis-1',
        title: 'Build calm daily momentum',
        subtitle: 'Small consistent steps beat intensity',
        pillar: 'mind',
        color: 'lavender',
        year: new Date().getFullYear(),
        createdAt: now,
      },
      {
        id: 'vis-2',
        title: 'Stronger body & deeper sleep',
        subtitle: 'Hydration, movement, and 8 hours rest',
        pillar: 'body',
        color: 'sage',
        year: new Date().getFullYear(),
        createdAt: now + 1,
      },
    ],
    sleepLogs: { [today]: 8 },
    breatheSessions: [],
    xpBonusLogs: {},
  }
}

export const EMPTY_WORKSPACE: WorkspaceData = {
  habits: [],
  tasks: [],
  events: [],
  books: [],
  journal: [],
  finance: [],
  vision: [],
  sleepLogs: {},
  breatheSessions: [],
  xpBonusLogs: {},
}

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function habitOccurrence(habit: Habit): 'once' | 'daily' | 'weekly' {
  if (habit.cadence === 'weekly') return 'weekly'
  if (habit.cadence === 'once') return 'once'
  return 'daily'
}

export function isHabitScheduledOn(habit: Habit, dateStr: string): boolean {
  if (habit.excludedDates?.includes(dateStr)) return false
  const occ = habitOccurrence(habit)
  const dow = new Date(`${dateStr}T12:00:00`).getDay()
  if (occ === 'once') {
    const when = habit.onceDate ?? dateISO(new Date(habit.createdAt))
    return when === dateStr
  }
  if (occ === 'weekly') {
    if (!habit.daysOfWeek || habit.daysOfWeek.length === 0) return true
    return habit.daysOfWeek.includes(dow)
  }
  if (habit.daysOfWeek && habit.daysOfWeek.length > 0 && habit.daysOfWeek.length < 7) {
    return habit.daysOfWeek.includes(dow)
  }
  return true
}

export function habitScheduleText(habit: Habit): string {
  const occ = habitOccurrence(habit)
  const daysText = (days: number[]) =>
    [...days].sort((a, b) => a - b).map((d) => DAY_SHORT[d] ?? '').join(', ')
  if (occ === 'once') return 'One time'
  if (occ === 'weekly') {
    const days = habit.daysOfWeek?.length ? daysText(habit.daysOfWeek) : 'Every day'
    return `Weekly · ${days}`
  }
  if (habit.daysOfWeek && habit.daysOfWeek.length > 0 && habit.daysOfWeek.length < 7) {
    return `Daily · ${daysText(habit.daysOfWeek)}`
  }
  return 'Daily'
}

export function pillarForTheme(theme: Theme): LifePillar {
  if (theme === 'health' || theme === 'fitness') return 'body'
  if (theme === 'education' || theme === 'mind' || theme === 'creative') return 'mind'
  return 'life'
}

export function habitValueOn(habit: Habit, day = dateISO()): number {
  if (habit.cadence === 'weekly') {
    const start = startOfWeekISO(day)
    let total = 0
    for (let i = 0; i < 7; i++) {
      total += habit.logs[addDaysISO(start, i)] ?? 0
    }
    return total
  }
  return habit.logs[day] ?? 0
}

export function isHabitDoneOn(habit: Habit, day = dateISO()): boolean {
  return habitValueOn(habit, day) >= habit.target
}

export function habitStreak(habit: Habit, today = dateISO()): number {
  if (habit.cadence === 'weekly') {
    let count = 0
    let wk = startOfWeekISO(today)
    // If this week isn't done yet, check from last week
    if (!isHabitDoneOn(habit, today)) wk = addDaysISO(wk, -7)
    for (let i = 0; i < 52; i++) {
      if (isHabitDoneOn(habit, wk)) {
        count++
        wk = addDaysISO(wk, -7)
      } else {
        break
      }
    }
    return count
  }
  let count = 0
  let cursor = today
  if (!isHabitDoneOn(habit, cursor)) cursor = addDaysISO(cursor, -1)
  for (let i = 0; i < 366; i++) {
    if (isHabitDoneOn(habit, cursor)) {
      count++
      cursor = addDaysISO(cursor, -1)
    } else {
      break
    }
  }
  return count
}

export function habitTotalCount(habit: Habit): number {
  return Object.values(habit.logs).reduce((sum, v) => sum + (Number.isFinite(v) ? v : 0), 0)
}

/**
 * How far a linked habit has moved inside a resolution time period.
 * Target = the habit target for every scheduled day (or week) so far.
 */
export function habitResolutionProgress(
  habit: Habit,
  resolution: Resolution,
  today = dateISO(),
): { achieved: number; target: number; percent: number } {
  const target = Math.max(1, habit.target)
  const occ = habitOccurrence(habit)
  const periodStart = resolution.startDate
  const fullEnd = resolution.endDate
  const logEnd = today < fullEnd ? today : fullEnd
  if (occ === 'once') {
    const achieved =
      Object.entries(habit.logs).some(
        ([day, value]) => day >= periodStart && day <= logEnd && value > 0,
      )
        ? 1
        : 0
    return { achieved, target: 1, percent: achieved ? 100 : 0 }
  }
  if (fullEnd < periodStart) return { achieved: 0, target, percent: 0 }
  let achieved = 0
  if (occ === 'weekly') {
    const days = Math.max(1, daysBetween(periodStart, fullEnd) + 1)
    const weeks = Math.max(1, Math.ceil(days / 7))
    for (const [day, value] of Object.entries(habit.logs)) {
      if (day >= periodStart && day <= logEnd && Number.isFinite(value)) achieved += value
    }
    const total = target * weeks
    const rawPct = Math.min(100, Math.round((achieved / total) * 100))
    return { achieved, target: total, percent: achieved > 0 ? Math.max(1, rawPct) : 0 }
  }
  let scheduledDays = 0
  const totalDays = daysBetween(periodStart, fullEnd)
  for (let i = 0; i <= totalDays; i++) {
    const day = addDaysISO(periodStart, i)
    if (!isHabitScheduledOn(habit, day)) continue
    scheduledDays++
    if (day <= logEnd) achieved += habit.logs[day] ?? 0
  }
  const total = target * Math.max(1, scheduledDays)
  const rawPct = Math.min(100, Math.round((achieved / total) * 100))
  return { achieved, target: total, percent: achieved > 0 ? Math.max(1, rawPct) : 0 }
}

/**
 * Daily streak across all real progressive activity:
 * any habit log > 0, step progress/completion, journal entry, finance entry,
 * or library item progress/completion. Missing a full day resets current to 0.
 */
export function activityStreak(
  workspace: WorkspaceData,
  steps: Step[],
  today = dateISO(),
): { current: number; best: number } {
  const activeDays = new Set<string>()
  const toLocalISO = (ms: number) => dateISO(new Date(ms))

  for (const h of workspace.habits) {
    for (const [day, val] of Object.entries(h.logs)) {
      if (Number.isFinite(val) && val > 0) activeDays.add(day)
    }
  }
  for (const s of steps) {
    if (s.doneAt) activeDays.add(toLocalISO(s.doneAt))
    else if ((s.current > 0 || s.done) && s.updatedAt) activeDays.add(toLocalISO(s.updatedAt))
  }
  for (const j of workspace.journal) {
    if (j.date) activeDays.add(j.date)
  }
  for (const f of workspace.finance) {
    if (f.date) activeDays.add(f.date)
  }
  for (const b of workspace.books) {
    if (b.finishedAt) activeDays.add(b.finishedAt)
    else if (b.currentPage > 0 && b.createdAt) activeDays.add(toLocalISO(b.createdAt))
  }

  let current = 0
  let cursor = activeDays.has(today) ? today : addDaysISO(today, -1)
  while (activeDays.has(cursor)) {
    current++
    cursor = addDaysISO(cursor, -1)
  }

  const sorted = [...activeDays].sort()
  let best = 0
  let run = 0
  let prev = ''
  for (const day of sorted) {
    run = prev && addDaysISO(prev, 1) === day ? run + 1 : 1
    if (run > best) best = run
    prev = day
  }
  return { current, best }
}

/**
 * Derive an annual Library goal (Books, Articles, or Videos/Courses) from
 * matching resolutions and their numeric step targets.
 */
export function goalFromResolutions(
  resolutions: Resolution[],
  steps: Step[],
  pattern: RegExp,
): number | null {
  for (const res of resolutions) {
    if (!pattern.test(res.title)) continue
    const rSteps = steps.filter((s) => s.resolutionId === res.id && s.target !== null)
    const sum = rSteps.reduce((acc, s) => acc + (s.target ?? 0), 0)
    if (sum > 0) return sum
    const numMatch = res.title.match(/(\d+)/)
    if (numMatch) return Number(numMatch[1])
  }
  return null
}

export type FinancePeriod = 'month' | 'week' | 'last-month' | 'all' | 'custom'

export function filterFinanceEntries<T extends { date: string }>(
  entries: T[],
  period: FinancePeriod,
  today = dateISO(),
  customFrom = '',
  customTo = '',
): T[] {
  if (period === 'all') return entries
  if (period === 'month') {
    const monthPrefix = today.slice(0, 7)
    return entries.filter((f) => f.date.startsWith(monthPrefix))
  }
  if (period === 'last-month') {
    const lastMonthDate = new Date(`${today.slice(0, 7)}-01T12:00:00`)
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1)
    const lastMonthPrefix = dateISO(lastMonthDate).slice(0, 7)
    return entries.filter((f) => f.date.startsWith(lastMonthPrefix))
  }
  if (period === 'week') {
    const weekStart = startOfWeekISO(today)
    const weekEnd = addDaysISO(weekStart, 6)
    return entries.filter((f) => f.date >= weekStart && f.date <= weekEnd)
  }
  return entries.filter((f) => f.date >= customFrom && f.date <= customTo)
}

export type ResolutionProgress = ResolutionStats & {
  linkedHabits: Habit[]
  habitPercent: number | null
}

/**
 * Resolution progress that stays in step with linked habits in real time.
 * A habit logged today moves the resolution bar right away.
 */
export function resolutionProgress(
  resolution: Resolution,
  allSteps: Step[],
  habits: Habit[],
  today = dateISO(),
): ResolutionProgress {
  const base = resolutionStats(resolution, allSteps, today)
  const linked = habits.filter(
    (h) => h.id === resolution.linkedHabitId || h.linkedResolutionId === resolution.id,
  )
  let habitPercent: number | null = null
  if (linked.length > 0) {
    const parts = linked.map((h) => habitResolutionProgress(h, resolution, today).percent)
    habitPercent = Math.round(parts.reduce((sum, value) => sum + value, 0) / parts.length)
  }
  // Steps decide the progress when they exist. Linked habits decide it only
  // when the resolution has no steps yet.
  let percent = base.percent
  let done = base.done
  if (base.stepsTotal === 0 && habitPercent !== null) {
    percent = habitPercent
    done = base.done || habitPercent >= 100
  }
  return { ...base, percent, done, linkedHabits: linked, habitPercent }
}

export type ProgressFactorRow = {
  label: string
  progress: string
  done?: boolean
}

/**
 * Tabular breakdown of what moves a resolution bar right now.
 */
export function resolutionProgressFactorRows(
  resolution: Resolution,
  allSteps: Step[],
  habits: Habit[],
  today = dateISO(),
): ProgressFactorRow[] {
  const steps = sortStepsForDisplay(
    allSteps.filter((step) => step.resolutionId === resolution.id),
  )
  if (steps.length > 0) {
    return steps.map((step) => ({
      label: step.title,
      progress:
        step.target === null
          ? step.done
            ? 'Done'
            : 'Open'
          : `${formatNumber(step.current)} / ${formatNumber(step.target)}${step.unit ? ` ${step.unit}` : ''}`,
      done: step.done,
    }))
  }
  const linked = habits.filter(
    (h) => h.id === resolution.linkedHabitId || h.linkedResolutionId === resolution.id,
  )
  if (linked.length > 0) {
    return linked.map((habit) => {
      const hp = habitResolutionProgress(habit, resolution, today)
      const unit = habit.unit ? ` ${habit.unit}` : ''
      return {
        label: habit.title,
        progress: `${formatNumber(hp.achieved)} / ${formatNumber(hp.target)}${unit} (${hp.percent}%)`,
        done: hp.percent >= 100,
      }
    })
  }
  return [
    {
      label: 'Status',
      progress: resolution.completedAt !== null ? 'Complete' : 'No steps or linked habits',
      done: resolution.completedAt !== null,
    },
  ]
}

/**
 * Plain-language list of what moves a resolution bar right now.
 * Shown on hover over the ring or the progress bar.
 */
export function resolutionProgressFactors(
  resolution: Resolution,
  allSteps: Step[],
  habits: Habit[],
  today = dateISO(),
): string {
  const steps = sortStepsForDisplay(
    allSteps.filter((step) => step.resolutionId === resolution.id),
  )
  if (steps.length > 0) {
    const done = steps.filter((step) => step.done).length
    const parts = steps.map((step) => {
      if (step.target === null) return `${step.title} (${step.done ? 'done' : 'open'})`
      const unit = step.unit ? ` ${step.unit}` : ''
      return `${step.title}: ${formatNumber(step.current)}/${formatNumber(step.target)}${unit}${step.done ? ' ✓' : ''}`
    })
    return `From steps (${done}/${steps.length} done): ${parts.join(' · ')}`
  }
  const linked = habits.filter(
    (h) => h.id === resolution.linkedHabitId || h.linkedResolutionId === resolution.id,
  )
  if (linked.length > 0) {
    const parts = linked.map((habit) => {
      const hp = habitResolutionProgress(habit, resolution, today)
      const unit = habit.unit ? ` ${habit.unit}` : ''
      return `${habit.title}: ${formatNumber(hp.achieved)}/${formatNumber(hp.target)}${unit} in this period (${hp.percent}%)`
    })
    return `From linked habit: ${parts.join(' · ')}`
  }
  return resolution.completedAt !== null
    ? 'Marked complete by hand. Add steps or a linked habit to track progress.'
    : 'No steps or linked habits yet. Add a step or link a habit to start.'
}

export function xpEarnedOnDay(workspace: WorkspaceData, day = dateISO()): number {
  let xp = workspace.xpBonusLogs[day] ?? 0
  for (const h of workspace.habits) {
    if ((h.logs[day] ?? 0) >= h.target) {
      xp += HABIT_XP
    } else if ((h.logs[day] ?? 0) > 0) {
      xp += Math.round((HABIT_XP * (h.logs[day] ?? 0)) / Math.max(1, h.target) * 0.5)
    }
  }
  return xp
}

export function totalWorkspaceXP(workspace: WorkspaceData): number {
  const days = new Set<string>([
    ...Object.keys(workspace.xpBonusLogs),
    ...workspace.habits.flatMap((h) => Object.keys(h.logs)),
  ])
  let sum = 0
  for (const d of days) sum += xpEarnedOnDay(workspace, d)
  return sum
}

export function lifeBalanceStats(workspace: WorkspaceData, day = dateISO()): {
  overall: number
  pillars: Record<LifePillar, number>
} {
  const pillars: Record<LifePillar, number> = { body: 0, mind: 0, life: 0 }
  const pillarKeys: LifePillar[] = ['body', 'mind', 'life']
  pillarKeys.forEach((pillar) => {
    const list = workspace.habits.filter((h) => h.pillar === pillar)
    if (list.length === 0) {
      pillars[pillar] = 0
      return
    }
    const pct =
      list.reduce((sum, h) => sum + Math.min(1, habitValueOn(h, day) / Math.max(1, h.target)), 0) /
      list.length
    pillars[pillar] = Math.round(pct * 100)
  })
  const active = (['body', 'mind', 'life'] as LifePillar[]).filter((p) =>
    workspace.habits.some((h) => h.pillar === p),
  )
  const overall =
    active.length === 0
      ? 0
      : Math.round(active.reduce((s, p) => s + pillars[p], 0) / active.length)
  return { overall, pillars }
}

export function orchardStageName(level: number): string {
  if (level <= 2) return 'Seedling'
  if (level <= 4) return 'Sapling'
  if (level <= 7) return 'Grove'
  if (level <= 10) return 'Orchard'
  return 'Forest'
}

export function nextOrchardStageName(level: number): string {
  if (level <= 2) return 'Sapling'
  if (level <= 4) return 'Grove'
  if (level <= 7) return 'Orchard'
  if (level <= 10) return 'Forest'
  return 'Sanctuary'
}

export function consistencyGrid(
  workspace: WorkspaceData,
  weeks = 37,
  today = dateISO(),
  steps: Step[] = [],
): Array<Array<{ date: string; ratio: number; count: number; total: number }>> {
  const totalDays = weeks * 7
  const start = addDaysISO(today, -(totalDays - 1))
  const grid: Array<Array<{ date: string; ratio: number; count: number; total: number }>> = []
  const total = Math.max(1, workspace.habits.length)
  const toLocalISO = (ms: number) => dateISO(new Date(ms))
  const stepDays = new Set<string>()
  for (const s of steps) {
    if (s.doneAt) stepDays.add(toLocalISO(s.doneAt))
    else if ((s.current > 0 || s.done) && s.updatedAt) stepDays.add(toLocalISO(s.updatedAt))
  }
  const journalDays = new Set(workspace.journal.map((j) => j.date).filter(Boolean))
  const financeDays = new Set(workspace.finance.map((f) => f.date).filter(Boolean))
  const libraryDays = new Set<string>()
  for (const b of workspace.books) {
    if (b.finishedAt) libraryDays.add(b.finishedAt)
    else if (b.currentPage > 0 && b.createdAt) libraryDays.add(toLocalISO(b.createdAt))
  }

  for (let w = 0; w < weeks; w++) {
    const col: Array<{ date: string; ratio: number; count: number; total: number }> = []
    for (let r = 0; r < 7; r++) {
      const d = addDaysISO(start, w * 7 + r)
      const count = workspace.habits.filter((h) => (h.logs[d] ?? 0) >= h.target).length
      const partialHabits = workspace.habits.some((h) => {
        const val = h.logs[d] ?? 0
        return val > 0 && val < h.target
      })
      const extraActivity =
        partialHabits ||
        stepDays.has(d) ||
        journalDays.has(d) ||
        financeDays.has(d) ||
        libraryDays.has(d) ||
        (workspace.xpBonusLogs[d] ?? 0) > 0
      const hasActivity = count > 0 || extraActivity
      const ratio = hasActivity ? Math.max(0.2, Math.min(1, count / total)) : 0
      col.push({ date: d, ratio, count, total: workspace.habits.length })
    }
    grid.push(col)
  }
  return grid
}

export function buildGoogleCalendarLink(ev: CalendarEvent): string {
  const cleanDate = ev.date.replace(/-/g, '')
  let datesParam = `${cleanDate}/${addDaysISO(ev.date, 1).replace(/-/g, '')}`
  if (!ev.allDay && ev.startTime) {
    const start = `${cleanDate}T${ev.startTime.replace(':', '')}00`
    const endTime = ev.endTime || ev.startTime
    const end = `${cleanDate}T${endTime.replace(':', '')}00`
    datesParam = `${start}/${end}`
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: datesParam,
    details: ev.notes || 'Synced from Resolv',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function downloadIcsFile(events: CalendarEvent[], filename = 'resolv-calendar.ics'): void {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Resolv//Year Planner//EN',
  ]
  for (const ev of events) {
    const cleanDate = ev.date.replace(/-/g, '')
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${ev.id}@resolv`)
    lines.push(`SUMMARY:${ev.title.replace(/\n/g, ' ')}`)
    if (ev.allDay || !ev.startTime) {
      lines.push(`DTSTART;VALUE=DATE:${cleanDate}`)
      lines.push(`DTEND;VALUE=DATE:${addDaysISO(ev.date, 1).replace(/-/g, '')}`)
    } else {
      const start = `${cleanDate}T${ev.startTime.replace(':', '')}00`
      const end = `${cleanDate}T${(ev.endTime || ev.startTime).replace(':', '')}00`
      lines.push(`DTSTART:${start}`)
      lines.push(`DTEND:${end}`)
    }
    if (ev.notes) lines.push(`DESCRIPTION:${ev.notes.replace(/\n/g, ' ')}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export type BookCoverStyle = {
  bg: string
  fg: string
  accent: string
  motif: 'waves' | 'sun' | 'leaves' | 'arches' | 'stripes' | 'stars' | 'horizon' | 'grid' | 'diamonds' | 'constellation' | 'botanical' | 'minimal'
}

const BOOK_PALETTES: BookCoverStyle[] = [
  { bg: '#2c4a6e', fg: '#ffffff', accent: '#8fc1e3', motif: 'waves' },
  { bg: '#d98a3c', fg: '#1f1914', accent: '#fff2cc', motif: 'sun' },
  { bg: '#3f6a4f', fg: '#ffffff', accent: '#b7dfb9', motif: 'leaves' },
  { bg: '#8e3b46', fg: '#ffffff', accent: '#f3b7bd', motif: 'arches' },
  { bg: '#5d4777', fg: '#ffffff', accent: '#e3cff7', motif: 'stars' },
  { bg: '#b85432', fg: '#ffffff', accent: '#ffd7b8', motif: 'horizon' },
  { bg: '#e5d4b3', fg: '#231d18', accent: '#8f5f39', motif: 'stripes' },
  { bg: '#2f5d62', fg: '#ffffff', accent: '#a7d7c5', motif: 'grid' },
  { bg: '#1e3a3a', fg: '#f6efe4', accent: '#d8b467', motif: 'diamonds' },
  { bg: '#312b4b', fg: '#f7f4ff', accent: '#f4c977', motif: 'constellation' },
  { bg: '#6c4f3d', fg: '#fff8ee', accent: '#c9e0b5', motif: 'botanical' },
  { bg: '#a3485a', fg: '#fff7f8', accent: '#f7d6dc', motif: 'minimal' },
]

const AREA_BOOK_PALETTES: Partial<Record<Theme, BookCoverStyle[]>> = {
  education: [
    { bg: '#b4532a', fg: '#fff9f2', accent: '#f7d5b5', motif: 'arches' },
    { bg: '#8a3d1e', fg: '#fff7ee', accent: '#ffd7b8', motif: 'stripes' },
  ],
  health: [
    { bg: '#9e324b', fg: '#fff7f9', accent: '#f9c2cf', motif: 'botanical' },
    { bg: '#c9425c', fg: '#fff9fa', accent: '#ffe0e7', motif: 'leaves' },
  ],
  fitness: [
    { bg: '#c65a1b', fg: '#fffaf4', accent: '#ffd3a8', motif: 'horizon' },
    { bg: '#d96a24', fg: '#fff8f0', accent: '#ffe4c4', motif: 'sun' },
  ],
  finance: [
    { bg: '#8d660c', fg: '#fffdf5', accent: '#f7e199', motif: 'diamonds' },
    { bg: '#5f4506', fg: '#fffbef', accent: '#edd27e', motif: 'grid' },
  ],
  career: [
    { bg: '#22598c', fg: '#f6fbff', accent: '#a8d5fa', motif: 'waves' },
    { bg: '#153f69', fg: '#f4f9ff', accent: '#9bc7f2', motif: 'minimal' },
  ],
  mind: [
    { bg: '#583d8a', fg: '#faf7ff', accent: '#dcc9f9', motif: 'constellation' },
    { bg: '#3b2863', fg: '#f8f4ff', accent: '#cbb2f2', motif: 'stars' },
  ],
  creative: [
    { bg: '#94326e', fg: '#fff6fb', accent: '#f6bedf', motif: 'stars' },
    { bg: '#69204e', fg: '#fff5fa', accent: '#ecb0d4', motif: 'diamonds' },
  ],
  social: [
    { bg: '#1b6d60', fg: '#f4fffc', accent: '#a3e8dc', motif: 'waves' },
    { bg: '#0f5348', fg: '#f2fffb', accent: '#92dcd0', motif: 'leaves' },
  ],
}

export function bookCoverTheme(title: string, author = '', areaTheme?: Theme | null): BookCoverStyle {
  const str = `${title}|${author}`.toLowerCase()
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  const areaList = areaTheme ? AREA_BOOK_PALETTES[areaTheme] : undefined
  if (areaList && areaList.length > 0) {
    return areaList[hash % areaList.length]!
  }
  return BOOK_PALETTES[hash % BOOK_PALETTES.length]!
}

export type JournalCoverStyle = {
  bg1: string
  bg2: string
  accent: string
  ink: string
  motif: 'lines' | 'sun' | 'waves' | 'leaves' | 'stars' | 'arches'
}

const JOURNAL_PALETTES: JournalCoverStyle[] = [
  { bg1: '#fdf0e2', bg2: '#f6d7ba', accent: '#b4532a', ink: '#3a2a1e', motif: 'sun' },
  { bg1: '#e8f2eb', bg2: '#cbe2d1', accent: '#4b7c5b', ink: '#243326', motif: 'leaves' },
  { bg1: '#e6f1f9', bg2: '#c3dcf0', accent: '#2e73b3', ink: '#1a2c3c', motif: 'waves' },
  { bg1: '#f0eafa', bg2: '#d6c7f0', accent: '#7355ad', ink: '#2c2340', motif: 'stars' },
  { bg1: '#fbe8f0', bg2: '#f0c4d7', accent: '#a65474', ink: '#3c2028', motif: 'arches' },
  { bg1: '#f7efe0', bg2: '#e8d4b0', accent: '#9a7449', ink: '#342a1c', motif: 'lines' },
  { bg1: '#e6f4ee', bg2: '#c1e3d5', accent: '#238d7c', ink: '#17332e', motif: 'waves' },
  { bg1: '#faf3dc', bg2: '#eee0a8', accent: '#9d8236', ink: '#342d15', motif: 'sun' },
  { bg1: '#f2e9f5', bg2: '#d9c2e0', accent: '#88548a', ink: '#33203a', motif: 'stars' },
  { bg1: '#fbe9e2', bg2: '#efc2b0', accent: '#c06a45', ink: '#3d241a', motif: 'leaves' },
]

/** Pick a cover palette from a journal entry's title and story. */
export function journalCoverTheme(title: string, body = ''): JournalCoverStyle {
  const str = `${title}|${body.slice(0, 180)}`.toLowerCase()
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  return JOURNAL_PALETTES[hash % JOURNAL_PALETTES.length]!
}

/** Aggregate historical activity for a given calendar year from workspace and resolutions. */
export function computeYearSnapshot(
  workspace: WorkspaceData,
  resolutions: Resolution[],
  targetYear: number,
): YearlySnapshot {
  const saved = workspace.yearlySnapshots?.[String(targetYear)]
  const prefix = `${targetYear}-`

  let habitsCompleted = 0
  let stepsTaken = 0
  for (const h of workspace.habits) {
    const isStep = h.icon === 'steps' || h.id === 'hab-steps'
    for (const [d, v] of Object.entries(h.logs ?? {})) {
      if (!d.startsWith(prefix)) continue
      if (v >= h.target) habitsCompleted += 1
      if (isStep && v > 0) stepsTaken += v
    }
  }

  const sleepVals = Object.entries(workspace.sleepLogs ?? {})
    .filter(([d, v]) => d.startsWith(prefix) && v > 0)
    .map(([, v]) => v)
  const sleepAvgHours =
    sleepVals.length > 0
      ? Math.round((sleepVals.reduce((s, v) => s + v, 0) / sleepVals.length) * 10) / 10
      : null

  const booksFinished = workspace.books.filter((b) => {
    if (b.status !== 'finished') return false
    if (b.finishedAt) return new Date(b.finishedAt).getFullYear() === targetYear
    return new Date(b.createdAt).getFullYear() <= targetYear
  }).length

  const yearRes = resolutions.filter((r) => {
    const startY = Number(r.startDate?.slice(0, 4)) || new Date(r.createdAt).getFullYear()
    const endY = Number(r.endDate?.slice(0, 4)) || startY
    return startY <= targetYear && endY >= targetYear
  })
  const resolutionsAchieved = yearRes.filter(
    (r) => r.completedAt !== null && new Date(r.completedAt).getFullYear() <= targetYear,
  ).length

  const journalCount = workspace.journal.filter((j) => j.date?.startsWith(prefix)).length
  const breatheMinutes = workspace.breatheSessions
    .filter((s) => s.date?.startsWith(prefix))
    .reduce((sum, s) => sum + s.minutes, 0)

  const live: YearlySnapshot = {
    year: targetYear,
    habitsCompleted,
    stepsTaken,
    booksFinished,
    resolutionsAchieved,
    resolutionsTotal: yearRes.length,
    sleepAvgHours,
    journalCount,
    breatheMinutes,
    capturedAt: Date.now(),
  }

  if (!saved) return live
  return {
    year: targetYear,
    habitsCompleted: Math.max(saved.habitsCompleted, live.habitsCompleted),
    stepsTaken: Math.max(saved.stepsTaken, live.stepsTaken),
    booksFinished: Math.max(saved.booksFinished, live.booksFinished),
    resolutionsAchieved: Math.max(saved.resolutionsAchieved, live.resolutionsAchieved),
    resolutionsTotal: Math.max(saved.resolutionsTotal, live.resolutionsTotal),
    sleepAvgHours: live.sleepAvgHours ?? saved.sleepAvgHours,
    journalCount: Math.max(saved.journalCount, live.journalCount),
    breatheMinutes: Math.max(saved.breatheMinutes, live.breatheMinutes),
    capturedAt: Math.max(saved.capturedAt, live.capturedAt),
  }
}
