import {
  BANNER_IDS,
  BANNER_STYLES,
  APP_THEMES,
  type AppTheme,
  type BannerId,
  type BannerStyle,
  type Category,
  type Prefs,
  type Resolution,
  type Step,
  type Theme,
} from '../shared/types'

const schema = [
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_sub TEXT NOT NULL,
    email TEXT,
    name TEXT,
    picture TEXT,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    owner_sub TEXT NOT NULL,
    name TEXT NOT NULL,
    theme TEXT NOT NULL,
    banner TEXT NOT NULL DEFAULT 'theme',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS categories_owner ON categories(owner_sub, created_at, id)`,
  `CREATE TABLE IF NOT EXISTS resolutions (
    id TEXT PRIMARY KEY,
    owner_sub TEXT NOT NULL,
    category_id TEXT NOT NULL,
    title TEXT NOT NULL,
    why TEXT NOT NULL DEFAULT '',
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    reminder_time TEXT,
    completed_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS resolutions_owner ON resolutions(owner_sub, created_at DESC, id DESC)`,
  `CREATE INDEX IF NOT EXISTS resolutions_category ON resolutions(category_id, owner_sub)`,
  `CREATE TABLE IF NOT EXISTS steps (
    id TEXT PRIMARY KEY,
    resolution_id TEXT NOT NULL,
    owner_sub TEXT NOT NULL,
    title TEXT NOT NULL,
    unit TEXT NOT NULL DEFAULT '',
    current REAL NOT NULL DEFAULT 0,
    target REAL,
    done INTEGER NOT NULL DEFAULT 0,
    done_at INTEGER,
    position INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS steps_owner ON steps(owner_sub, resolution_id, position)`,
  `CREATE TABLE IF NOT EXISTS prefs (
    owner_sub TEXT PRIMARY KEY,
    notifications INTEGER NOT NULL DEFAULT 1,
    daily_time TEXT NOT NULL DEFAULT '09:00',
    app_theme TEXT NOT NULL DEFAULT 'paper',
    avatar TEXT NOT NULL DEFAULT '',
    display_name TEXT NOT NULL DEFAULT '',
    reminder_daily INTEGER NOT NULL DEFAULT 1,
    reminder_resolutions INTEGER NOT NULL DEFAULT 1,
    reminder_achievements INTEGER NOT NULL DEFAULT 1,
    banner_style TEXT NOT NULL DEFAULT 'themed',
    alarm_sound INTEGER NOT NULL DEFAULT 1,
    updated_at INTEGER NOT NULL
  )`,
]

// Columns added after the first release. Older databases get them on first use.
const extraColumns: Array<{ table: string; column: string; definition: string }> = [
  { table: 'categories', column: 'banner', definition: "TEXT NOT NULL DEFAULT 'theme'" },
  { table: 'prefs', column: 'app_theme', definition: "TEXT NOT NULL DEFAULT 'paper'" },
  { table: 'prefs', column: 'avatar', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'prefs', column: 'display_name', definition: "TEXT NOT NULL DEFAULT ''" },
  { table: 'prefs', column: 'reminder_daily', definition: 'INTEGER NOT NULL DEFAULT 1' },
  { table: 'prefs', column: 'reminder_resolutions', definition: 'INTEGER NOT NULL DEFAULT 1' },
  { table: 'prefs', column: 'reminder_achievements', definition: 'INTEGER NOT NULL DEFAULT 1' },
  { table: 'prefs', column: 'banner_style', definition: "TEXT NOT NULL DEFAULT 'themed'" },
  { table: 'prefs', column: 'alarm_sound', definition: 'INTEGER NOT NULL DEFAULT 1' },
]

async function migrate(db: D1Database): Promise<void> {
  const tables = [...new Set(extraColumns.map((item) => item.table))]
  for (const table of tables) {
    const info = await db.prepare(`PRAGMA table_info(${table})`).all<{ name: string }>()
    const present = new Set(info.results.map((row) => row.name))
    for (const item of extraColumns) {
      if (item.table !== table || present.has(item.column)) continue
      await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${item.column} ${item.definition}`).run()
    }
  }
}

const ready = new WeakMap<D1Database, Promise<void>>()
export function ensureSchema(db: D1Database): Promise<void> {
  let pending = ready.get(db)
  if (!pending) {
    pending = db
      .batch(schema.map((sql) => db.prepare(sql)))
      .then(() => migrate(db))
      .catch((error) => {
        ready.delete(db)
        throw error
      })
    ready.set(db, pending)
  }
  return pending
}

export type SessionRow = {
  user_sub: string
  email: string | null
  name: string | null
  picture: string | null
  expires_at: number
}

export type CategoryRow = {
  id: string
  name: string
  theme: string
  banner?: string | null
  created_at: number
  updated_at: number
}
export const mapCategory = (row: CategoryRow): Category => ({
  id: row.id,
  name: row.name,
  theme: row.theme as Theme,
  banner: ((BANNER_IDS as readonly string[]).includes(row.banner ?? '')
    ? row.banner
    : 'theme') as BannerId,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

export type ResolutionRow = {
  id: string
  category_id: string
  title: string
  why: string
  start_date: string
  end_date: string
  reminder_time: string | null
  completed_at: number | null
  created_at: number
  updated_at: number
}
export const mapResolution = (row: ResolutionRow): Resolution => ({
  id: row.id,
  categoryId: row.category_id,
  title: row.title,
  why: row.why,
  startDate: row.start_date,
  endDate: row.end_date,
  reminderTime: row.reminder_time,
  completedAt: row.completed_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

export type StepRow = {
  id: string
  resolution_id: string
  title: string
  unit: string
  current: number
  target: number | null
  done: number
  done_at: number | null
  position: number
  created_at: number
  updated_at: number
}
export const mapStep = (row: StepRow): Step => ({
  id: row.id,
  resolutionId: row.resolution_id,
  title: row.title,
  unit: row.unit,
  target: row.target,
  current: row.current,
  done: row.done === 1,
  doneAt: row.done_at,
  position: row.position,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

export type PrefsRow = {
  notifications: number
  daily_time: string
  app_theme?: string | null
  avatar?: string | null
  display_name?: string | null
  reminder_daily?: number | null
  reminder_resolutions?: number | null
  reminder_achievements?: number | null
  banner_style?: string | null
  alarm_sound?: number | null
}
export const mapPrefs = (row: PrefsRow): Prefs => ({
  notifications: row.notifications === 1,
  dailyTime: row.daily_time,
  appTheme: ((APP_THEMES as readonly string[]).includes(row.app_theme ?? '')
    ? row.app_theme
    : 'paper') as AppTheme,
  avatar: row.avatar ?? '',
  displayName: row.display_name ?? '',
  reminderDaily: row.reminder_daily !== 0,
  reminderResolutions: row.reminder_resolutions !== 0,
  reminderAchievements: row.reminder_achievements !== 0,
  bannerStyle: ((BANNER_STYLES as readonly string[]).includes(row.banner_style ?? '')
    ? row.banner_style
    : 'themed') as BannerStyle,
  alarmSound: row.alarm_sound !== 0,
})
