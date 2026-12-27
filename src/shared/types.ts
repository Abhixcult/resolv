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
}

export type Step = {
  id: string
  resolutionId: string
  title: string
  unit: string
  target: number | null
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
}

export const DEFAULT_PREFS: Prefs = {
  notifications: true,
  dailyTime: '09:00',
  appTheme: 'paper',
  avatar: '',
  displayName: '',
  reminderDaily: true,
  reminderResolutions: true,
  reminderAchievements: true,
  bannerStyle: 'themed',
  alarmSound: true,
  tourDone: false,
}

export type Session = {
  user: User | null
  mode: 'local' | 'google' | 'setup'
  database: boolean
  googleClientId: string | null
}
