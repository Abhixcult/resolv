export const THEMES = [
  'education',
  'health',
  'fitness',
  'finance',
  'career',
  'mind',
  'creative',
  'social',
  'other',
] as const

export type Theme = (typeof THEMES)[number]

/** App-wide colour themes the user can pick in Settings. */
export const APP_THEMES = ['paper', 'sage', 'ocean', 'plum', 'rose', 'sunset'] as const

export type AppTheme = (typeof APP_THEMES)[number]

/** Hero banner themes: seasons, festivals and auto. */
export const HERO_THEMES = [
  'auto',
  'spring',
  'summer',
  'autumn',
  'winter',
  'rain',
  'diwali',
  'dussehra',
  'halloween',
  'christmas',
] as const

export type HeroTheme = (typeof HERO_THEMES)[number]

/** Animated banner templates a category can use. "theme" is the art that matches the theme. */
export const BANNER_IDS = [
  'theme',
  'aurora',
  'orbit',
  'bloom',
  'summit',
  'tide',
  'fireworks',
  'travel',
  'stargaze',
  'zodiac',
] as const

export type BannerId = (typeof BANNER_IDS)[number]

/** How the in-app reminder banner looks. */
export const BANNER_STYLES = ['themed', 'compact', 'off'] as const

export type BannerStyle = (typeof BANNER_STYLES)[number]

export type User = {
  sub: string
  name?: string
  email?: string
  picture?: string
}

export type Category = {
  id: string
  name: string
  theme: Theme
  banner: BannerId
  createdAt: number
  updatedAt: number
}

export type Resolution = {
  id: string
  categoryId: string
  title: string
  why: string
  startDate: string
  endDate: string
  reminderTime: string | null
  completedAt: number | null
  createdAt: number
  updatedAt: number
  linkedHabitId?: string | null
  pillar?: LifePillar
}

export type LifePillar = 'body' | 'mind' | 'life'

export type HabitColor =
  | 'sky'
  | 'coral'
  | 'lavender'
  | 'sage'
  | 'sand'
  | 'peach'
  | 'plum'
  | 'mint'
  | 'rose'
  | 'butter'

export type HabitIcon =
  | 'water'
  | 'fitness'
  | 'sleep'
  | 'meditation'
  | 'read'
  | 'work'
  | 'skincare'
  | 'finance'
  | 'phone'
  | 'steps'
  | 'journal'
  | 'spark'

export type Habit = {
  id: string
  title: string
  icon: HabitIcon
  pillar: LifePillar
  cadence: 'once' | 'daily' | 'weekly'
  /** Active area (category) this habit belongs to, when linked. */
  categoryId?: string | null
  /** ISO date for a one-time habit. */
  onceDate?: string | null
  target: number
  unit: string
  color: HabitColor
  xp: number
  flower: 'daisy' | 'cosmos' | 'tulip' | 'lavender' | 'poppy' | 'sunflower'
  logs: Record<string, number>
  timerSeconds?: Record<string, number>
  daysOfWeek?: number[] // 0=Sun..6=Sat; empty/undefined = every day
  excludedDates?: string[] // ISO dates skipped when deleting a single recurring occurrence
  reminderTime?: string | null
  alarmTone?: AlarmTone
  linkedResolutionId?: string | null
  linkedStepId?: string | null
  createdAt: number
}

export type AlarmTone = 'chime' | 'bell' | 'sunrise' | 'urgent'

export type DailyTask = {
  id: string
  title: string
  date: string
  done: boolean
  timeSlot?: string | null
  googleSynced?: boolean
  googleEventId?: string | null
}

export type CalendarEvent = {
  id: string
  title: string
  date: string
  startTime: string
  endTime: string
  allDay: boolean
  color: 'clay' | 'slate' | 'plum' | 'olive' | 'sage'
  notes?: string
  googleSynced?: boolean
  googleEventId?: string | null
}

export type Book = {
  id: string
  title: string
  author: string
  kind?: 'book' | 'article' | 'video'
  url?: string
  status: 'reading' | 'finished' | 'want'
  currentPage: number
  totalPages: number
  color: string
  /** Area (category) this book belongs to, when linked. */
  categoryId?: string | null
  finishedAt?: string | null
  createdAt: number
}

export type JournalEntry = {
  id: string
  date: string
  title: string
  body: string
  mood: 'great' | 'good' | 'calm' | 'tired' | 'low'
  tags: string[]
  /** Area (category) this entry belongs to, when linked. */
  categoryId?: string | null
  createdAt: number
  updatedAt: number
}

export type FinanceEntry = {
  id: string
  date: string
  title: string
  amount: number
  kind: 'expense' | 'income' | 'saving'
  category: string
  /** Area (category) this money entry belongs to, when linked. */
  categoryId?: string | null
  createdAt: number
}

export type VisionItem = {
  id: string
  title: string
  subtitle: string
  pillar: LifePillar
  color: HabitColor
  year: number
  createdAt: number
}

export type BreatheSession = {
  date: string
  minutes: number
  at: number
}

export type YearlySnapshot = {
  year: number
  habitsCompleted: number
  stepsTaken: number
  booksFinished: number
  resolutionsAchieved: number
  resolutionsTotal: number
  sleepAvgHours: number | null
  journalCount: number
  breatheMinutes: number
  capturedAt: number
}

export type WorkspaceData = {
  habits: Habit[]
  tasks: DailyTask[]
  events: CalendarEvent[]
  books: Book[]
  journal: JournalEntry[]
  finance: FinanceEntry[]
  vision: VisionItem[]
  sleepLogs: Record<string, number>
  breatheSessions: BreatheSession[]
  xpBonusLogs: Record<string, number>
  yearlySnapshots?: Record<string, YearlySnapshot>
}

export type Step = {
  id: string
  resolutionId: string
  title: string
  unit: string
  target: number | null
  /** Amount added per tap. Defaults to 1 when not set. */
  stepSize?: number | null
  current: number
  done: boolean
  doneAt: number | null
  position: number
  createdAt: number
  updatedAt: number
}

export type Prefs = {
  /** Master switch for all reminders. */
  notifications: boolean
  /** Time of the daily check-in alarm, HH:MM. */
  dailyTime: string
  /** App-wide colour theme. */
  appTheme: AppTheme
  /** Hero banner theme: auto season or a festival/season pick. */
  heroTheme?: HeroTheme
  /** Profile picture: "" = Google photo or initial, an uploaded photo data URL, or an avatar emoji. */
  avatar: string
  /** Custom display name. "" = the Google name. */
  displayName: string
  /** Send the daily check-in reminder. */
  reminderDaily: boolean
  /** Send resolution alarms. */
  reminderResolutions: boolean
  /** Send a browser notification when a badge or level unlocks. */
  reminderAchievements: boolean
  /** In-app reminder banner style. */
  bannerStyle: BannerStyle
  /** Play a sound when an alarm rings. */
  alarmSound: boolean
  /** Whether the user has seen the app welcome tour. */
  tourDone?: boolean
  /** Daily water goal in glasses. */
  waterGoalGlasses?: number
  /** Milliliters per glass for hydration widget. */
  waterGlassMl?: number
  /** Annual reading goal in books. */
  readingGoalYear?: number
  /** Annual reading goal in articles. */
  articleGoalYear?: number
  /** Annual video/course/podcast goal. */
  videoGoalYear?: number
  /** Monthly budget target for Finance page. */
  monthlyBudget?: number
  /** Optional Google Calendar sync preference. */
  googleCalendarSync?: boolean
  /** Streak freezes available in Orchard. */
  streakFreezes?: number
  /** Whether the desktop left rail is collapsed to icons. */
  railCollapsed?: boolean
  /** Selected integrated alarm tone. */
  alarmTone?: AlarmTone
}

export const DEFAULT_PREFS: Prefs = {
  notifications: true,
  dailyTime: '09:00',
  appTheme: 'paper',
  heroTheme: 'auto',
  avatar: '',
  displayName: '',
  reminderDaily: true,
  reminderResolutions: true,
  reminderAchievements: true,
  bannerStyle: 'themed',
  alarmSound: true,
  tourDone: false,
  waterGoalGlasses: 8,
  waterGlassMl: 250,
  readingGoalYear: 24,
  monthlyBudget: 1500,
  googleCalendarSync: true,
  streakFreezes: 2,
  railCollapsed: true,
  alarmTone: 'chime',
}

export type Session = {
  user: User | null
  mode: 'local' | 'google' | 'setup'
  database: boolean
  googleClientId: string | null
}
