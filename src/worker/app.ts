import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import {
  APP_THEMES,
  BANNER_IDS,
  BANNER_STYLES,
  DEFAULT_PREFS,
  THEMES,
  type AppTheme,
  type BannerId,
  type BannerStyle,
  type Prefs,
  type Resolution,
  type Step,
  type Theme,
  type User,
} from '../shared/types'
import {
  clearSessionCookie,
  createSession,
  currentUser,
  deleteSession,
  isLocalPreview,
  sessionCookie,
  verifyGoogleCredential,
  type Env,
} from './auth'
import {
  ensureSchema,
  mapCategory,
  mapPrefs,
  mapResolution,
  mapStep,
  type CategoryRow,
  type PrefsRow,
  type ResolutionRow,
  type StepRow,
} from './db'

type AppContext = {
  Bindings: Env
  Variables: { user: User; db: D1Database }
}
type Authenticate = (request: Request, env: Env) => Promise<User | null>

const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

const CATEGORY_COLUMNS = 'id, name, theme, banner, created_at, updated_at'
const PREF_COLUMNS =
  'notifications, daily_time, app_theme, avatar, display_name, reminder_daily, reminder_resolutions, reminder_achievements, banner_style, alarm_sound'
const PREF_KEYS = [
  'notifications',
  'dailyTime',
  'appTheme',
  'avatar',
  'displayName',
  'reminderDaily',
  'reminderResolutions',
  'reminderAchievements',
  'bannerStyle',
  'alarmSound',
]
const RESOLUTION_COLUMNS =
  'id, category_id, title, why, start_date, end_date, reminder_time, completed_at, created_at, updated_at'
const STEP_COLUMNS =
  'id, resolution_id, title, unit, current, target, done, done_at, position, created_at, updated_at'

const DEFAULT_CATEGORIES: Array<{ name: string; theme: Theme }> = [
  { name: 'Education', theme: 'education' },
  { name: 'Health', theme: 'health' },
  { name: 'Fitness', theme: 'fitness' },
  { name: 'Finance', theme: 'finance' },
  { name: 'Career', theme: 'career' },
  { name: 'Mind', theme: 'mind' },
  { name: 'Creative', theme: 'creative' },
  { name: 'Social', theme: 'social' },
]

function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
}

function isTime(value: unknown): value is string {
  return typeof value === 'string' && TIME.test(value)
}

function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value)
}

function isAppTheme(value: unknown): value is AppTheme {
  return typeof value === 'string' && (APP_THEMES as readonly string[]).includes(value)
}

function isBanner(value: unknown): value is BannerId {
  return typeof value === 'string' && (BANNER_IDS as readonly string[]).includes(value)
}

function isBannerStyle(value: unknown): value is BannerStyle {
  return typeof value === 'string' && (BANNER_STYLES as readonly string[]).includes(value)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function sameOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin')
  if (!origin) return false
  const expected = env.APP_ORIGIN ?? new URL(request.url).origin
  return origin === expected
}

function parseName(value: unknown, max = 40): string | null {
  if (typeof value !== 'string') return null
  const name = value.trim()
  return name && name.length <= max ? name : null
}

function parseTarget(value: unknown): number | null | 'bad' {
  if (value === null || value === undefined || value === '') return null
  const target = typeof value === 'number' && Number.isFinite(value) ? value : NaN
  if (!(target > 0) || target > 1_000_000) return 'bad'
  return target
}

type StepInput = { title: string; unit: string; target: number | null }

function parseStepInput(raw: unknown): StepInput | string {
  if (!isObject(raw)) return 'Send a step.'
  if (Object.keys(raw).some((key) => !['title', 'unit', 'target'].includes(key)))
    return 'Unexpected field in step.'
  const title = parseName(raw.title, 100)
  if (!title) return 'Add a step title between 1 and 100 characters.'
  const unit = typeof raw.unit === 'string' ? raw.unit.trim() : ''
  if (unit.length > 20) return 'Keep the unit under 20 characters.'
  const target = parseTarget(raw.target)
  if (target === 'bad') return 'A step target must be more than 0 and at most 1,000,000.'
  if (target !== null && !unit) return 'Add a unit for a step with a target, like pages or times.'
  return { title, unit, target }
}

type ResolutionInput = {
  title: string
  why: string
  startDate: string
  endDate: string
  reminderTime: string | null
}

function parseResolutionFields(raw: Record<string, unknown>, base?: ResolutionInput): ResolutionInput | string {
  const title = 'title' in raw ? parseName(raw.title, 100) : base?.title ?? null
  if (!title) return 'Add a title between 1 and 100 characters.'
  let why = base?.why ?? ''
  if ('why' in raw) {
    if (typeof raw.why !== 'string') return 'Add a short note on why this matters.'
    why = raw.why.trim()
    if (why.length > 300) return 'Keep the note under 300 characters.'
  }
  const startDate = 'startDate' in raw ? raw.startDate : base?.startDate
  const endDate = 'endDate' in raw ? raw.endDate : base?.endDate
  if (!isDate(startDate) || !isDate(endDate)) return 'Use valid dates as YYYY-MM-DD.'
  if (endDate < startDate) return 'The end date must be on or after the start date.'
  let reminderTime = base?.reminderTime ?? null
  if ('reminderTime' in raw) {
    if (raw.reminderTime === null || raw.reminderTime === '') reminderTime = null
    else if (isTime(raw.reminderTime)) reminderTime = raw.reminderTime
    else return 'Use a reminder time like 08:30.'
  }
  return { title, why, startDate, endDate, reminderTime }
}

/** Tests inject identities; production always uses the Google session cookie. */
export function createApp(authenticate: Authenticate = currentUser) {
  const app = new Hono<AppContext>()

  app.get('/api/health', (c) => c.json({ ok: true }))
  app.use('/api/*', async (c, next) => {
    c.header('Cache-Control', 'private, no-store')
    await next()
  })
  const smallBody = bodyLimit({
    maxSize: 16 * 1024,
    onError: (c) => c.json({ error: 'Request is too large.' }, 413),
  })
  // Only the settings route takes a profile photo, so only it allows a larger body.
  const prefsBody = bodyLimit({
    maxSize: 300 * 1024,
    onError: (c) => c.json({ error: 'Request is too large.' }, 413),
  })
  app.use('/api/*', (c, next) =>
    (c.req.method === 'PUT' && c.req.path === '/api/prefs' ? prefsBody : smallBody)(c, next),
  )

  app.get('/api/session', async (c) => {
    if (c.env.DB) await ensureSchema(c.env.DB)
    const local = isLocalPreview(c.req.raw, c.env)
    const user = await authenticate(c.req.raw, c.env)
    return c.json({
      user,
      mode: local ? 'local' : c.env.GOOGLE_CLIENT_ID ? 'google' : 'setup',
      database: Boolean(c.env.DB),
      googleClientId: c.env.GOOGLE_CLIENT_ID ?? null,
    })
  })

  app.post('/api/auth/google', async (c) => {
    if (!sameOrigin(c.req.raw, c.env))
      return c.json({ error: 'Cross-origin request refused.' }, 403)
    const clientId = c.env.GOOGLE_CLIENT_ID
    if (!clientId)
      return c.json({ error: 'Google sign-in is not set up yet.' }, 503)
    if (!c.env.DB)
      return c.json(
        { error: 'This app is still being set up. Please try again later.' },
        503,
      )
    const body: unknown = await c.req.json().catch(() => null)
    const credential =
      isObject(body) && typeof body.credential === 'string' ? body.credential : ''
    if (!credential || credential.length > 4096)
      return c.json(
        { error: 'Google did not send a sign-in token. Please try again.' },
        400,
      )
    const claims = await verifyGoogleCredential(credential, clientId)
    if (!claims)
      return c.json(
        { error: 'Google sign-in could not be verified. Please try again.' },
        401,
      )
    await ensureSchema(c.env.DB)
    const user: User = {
      sub: claims.sub,
      email: claims.email,
      name: claims.name || claims.email?.split('@')[0],
      picture: claims.picture,
    }
    const session = await createSession(c.env.DB, user)
    c.header('Set-Cookie', sessionCookie(c.req.raw, session.token, session.maxAge))
    return c.json({ user })
  })

  app.post('/api/auth/signout', async (c) => {
    if (!sameOrigin(c.req.raw, c.env))
      return c.json({ error: 'Cross-origin request refused.' }, 403)
    if (c.env.DB) {
      await ensureSchema(c.env.DB)
      await deleteSession(c.req.raw, c.env.DB)
    }
    c.header('Set-Cookie', clearSessionCookie(c.req.raw))
    return c.json({ ok: true })
  })

  const protectedPaths = [
    '/api/data',
    '/api/prefs',
    '/api/account',
    '/api/categories',
    '/api/categories/*',
    '/api/resolutions',
    '/api/resolutions/*',
    '/api/steps/*',
  ]
  for (const path of protectedPaths) {
    app.use(path, async (c, next) => {
      const user = await authenticate(c.req.raw, c.env)
      if (!user) return c.json({ error: 'Sign in required.' }, 401)
      if (!['GET', 'HEAD'].includes(c.req.method) && !sameOrigin(c.req.raw, c.env))
        return c.json({ error: 'Cross-origin request refused.' }, 403)
      if (!c.env.DB)
        return c.json(
          { error: 'This app is still being set up. Please try again later.' },
          503,
        )
      await ensureSchema(c.env.DB)
      c.set('user', user)
      c.set('db', c.env.DB)
      await next()
    })
  }

  app.delete('/api/account', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    await db.batch([
      db.prepare('DELETE FROM steps WHERE owner_sub = ?').bind(owner),
      db.prepare('DELETE FROM resolutions WHERE owner_sub = ?').bind(owner),
      db.prepare('DELETE FROM categories WHERE owner_sub = ?').bind(owner),
      db.prepare('DELETE FROM prefs WHERE owner_sub = ?').bind(owner),
      db.prepare('DELETE FROM sessions WHERE user_sub = ?').bind(owner),
    ])
    c.header('Set-Cookie', clearSessionCookie(c.req.raw))
    return c.json({ ok: true })
  })

  async function syncCompletion(
    db: D1Database,
    owner: string,
    resolutionId: string,
    now = Date.now(),
  ): Promise<{ resolution: Resolution | null; completedNow: boolean }> {
    const steps = await db
      .prepare('SELECT done FROM steps WHERE resolution_id = ? AND owner_sub = ?')
      .bind(resolutionId, owner)
      .all<{ done: number }>()
    const total = steps.results.length
    let completedNow = false
    if (total > 0) {
      const allDone = steps.results.every((step) => step.done === 1)
      if (allDone) {
        const changed = await db
          .prepare(
            'UPDATE resolutions SET completed_at = ?, updated_at = ? WHERE id = ? AND owner_sub = ? AND completed_at IS NULL RETURNING id',
          )
          .bind(now, now, resolutionId, owner)
          .first()
        completedNow = Boolean(changed)
      } else {
        await db
          .prepare(
            'UPDATE resolutions SET completed_at = NULL, updated_at = ? WHERE id = ? AND owner_sub = ? AND completed_at IS NOT NULL',
          )
          .bind(now, resolutionId, owner)
          .run()
      }
    }
    const row = await db
      .prepare(
        `SELECT ${RESOLUTION_COLUMNS} FROM resolutions WHERE id = ? AND owner_sub = ?`,
      )
      .bind(resolutionId, owner)
      .first<ResolutionRow>()
    return { resolution: row ? mapResolution(row) : null, completedNow }
  }

  app.get('/api/data', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    let categories = await db
      .prepare(
        `SELECT ${CATEGORY_COLUMNS} FROM categories WHERE owner_sub = ? ORDER BY created_at, id`,
      )
      .bind(owner)
      .all<CategoryRow>()
    if (categories.results.length === 0) {
      const now = Date.now()
      await db.batch(
        DEFAULT_CATEGORIES.map((item, index) =>
          db
            .prepare(
              'INSERT INTO categories (id, owner_sub, name, theme, banner, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            )
            .bind(crypto.randomUUID(), owner, item.name, item.theme, 'theme', now + index, now + index),
        ),
      )
      categories = await db
        .prepare(
          `SELECT ${CATEGORY_COLUMNS} FROM categories WHERE owner_sub = ? ORDER BY created_at, id`,
        )
        .bind(owner)
        .all<CategoryRow>()
    }
    const resolutions = await db
      .prepare(
        `SELECT ${RESOLUTION_COLUMNS} FROM resolutions WHERE owner_sub = ? ORDER BY created_at DESC, id DESC LIMIT 200`,
      )
      .bind(owner)
      .all<ResolutionRow>()
    const steps = await db
      .prepare(
        `SELECT ${STEP_COLUMNS} FROM steps WHERE owner_sub = ? ORDER BY position, created_at, id LIMIT 3000`,
      )
      .bind(owner)
      .all<StepRow>()
    const prefs = await db
      .prepare(`SELECT ${PREF_COLUMNS} FROM prefs WHERE owner_sub = ?`)
      .bind(owner)
      .first<PrefsRow>()
    return c.json({
      categories: categories.results.map(mapCategory),
      resolutions: resolutions.results.map(mapResolution),
      steps: steps.results.map(mapStep),
      prefs: prefs ? mapPrefs(prefs) : { ...DEFAULT_PREFS },
    })
  })

  app.put('/api/prefs', async (c) => {
    const body: unknown = await c.req.json().catch(() => null)
    if (!isObject(body) || Object.keys(body).some((key) => !(PREF_KEYS as string[]).includes(key)))
      return c.json({ error: 'Send valid settings.' }, 400)
    const db = c.get('db')
    const owner = c.get('user').sub
    const row = await db
      .prepare(`SELECT ${PREF_COLUMNS} FROM prefs WHERE owner_sub = ?`)
      .bind(owner)
      .first<PrefsRow>()
    const next: Prefs = row ? mapPrefs(row) : { ...DEFAULT_PREFS }
    if ('notifications' in body) {
      if (typeof body.notifications !== 'boolean')
        return c.json({ error: 'Reminders must be on or off.' }, 400)
      next.notifications = body.notifications
    }
    if ('dailyTime' in body) {
      if (!isTime(body.dailyTime))
        return c.json({ error: 'Use a reminder time like 09:00.' }, 400)
      next.dailyTime = body.dailyTime
    }
    if ('appTheme' in body) {
      if (!isAppTheme(body.appTheme)) return c.json({ error: 'Pick one of the app themes.' }, 400)
      next.appTheme = body.appTheme
    }
    if ('avatar' in body) {
      if (typeof body.avatar !== 'string')
        return c.json({ error: 'Pick an avatar or upload a photo.' }, 400)
      const avatar = body.avatar.trim()
      const isPhoto = /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(avatar)
      if (isPhoto) {
        if (avatar.length > 200_000)
          return c.json({ error: 'That photo is too large. Choose a smaller image.' }, 400)
      } else if (/^https?:\/\//i.test(avatar)) {
        if (avatar.length > 500)
          return c.json({ error: 'Keep the profile picture link under 500 characters.' }, 400)
      } else if (avatar !== '' && [...avatar].length > 8) {
        return c.json({ error: 'Pick an avatar or upload a photo.' }, 400)
      }
      next.avatar = avatar
    }
    if ('displayName' in body) {
      if (typeof body.displayName !== 'string')
        return c.json({ error: 'Add a short display name.' }, 400)
      const displayName = body.displayName.trim()
      if (displayName.length > 40)
        return c.json({ error: 'Keep the display name under 40 characters.' }, 400)
      next.displayName = displayName
    }
    for (const key of ['reminderDaily', 'reminderResolutions', 'reminderAchievements', 'alarmSound'] as const) {
      if (key in body) {
        if (typeof body[key] !== 'boolean')
          return c.json({ error: 'Each reminder option must be on or off.' }, 400)
        next[key] = body[key]
      }
    }
    if ('bannerStyle' in body) {
      if (!isBannerStyle(body.bannerStyle))
        return c.json({ error: 'Pick a banner style from the list.' }, 400)
      next.bannerStyle = body.bannerStyle
    }
    await db
      .prepare(
        'INSERT INTO prefs (owner_sub, notifications, daily_time, app_theme, avatar, display_name, reminder_daily, reminder_resolutions, reminder_achievements, banner_style, alarm_sound, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(owner_sub) DO UPDATE SET notifications = excluded.notifications, daily_time = excluded.daily_time, app_theme = excluded.app_theme, avatar = excluded.avatar, display_name = excluded.display_name, reminder_daily = excluded.reminder_daily, reminder_resolutions = excluded.reminder_resolutions, reminder_achievements = excluded.reminder_achievements, banner_style = excluded.banner_style, alarm_sound = excluded.alarm_sound, updated_at = excluded.updated_at',
      )
      .bind(
        owner,
        next.notifications ? 1 : 0,
        next.dailyTime,
        next.appTheme,
        next.avatar,
        next.displayName,
        next.reminderDaily ? 1 : 0,
        next.reminderResolutions ? 1 : 0,
        next.reminderAchievements ? 1 : 0,
        next.bannerStyle,
        next.alarmSound ? 1 : 0,
        Date.now(),
      )
      .run()
    return c.json({ prefs: next })
  })

  // ----- Categories -----

  async function parseCategory(
    db: D1Database,
    owner: string,
    body: unknown,
  ): Promise<{ name: string; theme: Theme; banner: BannerId } | string> {
    if (!isObject(body)) return 'Send a category.'
    if (Object.keys(body).some((key) => !['name', 'theme', 'banner'].includes(key)))
      return 'Unexpected field in category.'
    const name = parseName(body.name, 40)
    if (!name) return 'Add a category name between 1 and 40 characters.'
    if (!isTheme(body.theme)) return 'Pick a theme from the list.'
    const banner = 'banner' in body ? body.banner : 'theme'
    if (!isBanner(banner)) return 'Pick a banner template from the list.'
    const clash = await db
      .prepare('SELECT id FROM categories WHERE owner_sub = ? AND lower(name) = lower(?)')
      .bind(owner, name)
      .first()
    if (clash) return 'You already have a category with this name.'
    return { name, theme: body.theme, banner }
  }

  app.post('/api/categories', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const parsed = await parseCategory(db, owner, await c.req.json().catch(() => null))
    if (typeof parsed === 'string') return c.json({ error: parsed }, 400)
    const now = Date.now()
    const row = await db
      .prepare(
        'INSERT INTO categories (id, owner_sub, name, theme, banner, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ' +
          CATEGORY_COLUMNS,
      )
      .bind(crypto.randomUUID(), owner, parsed.name, parsed.theme, parsed.banner, now, now)
      .first<CategoryRow>()
    return c.json({ category: mapCategory(row!) }, 201)
  })

  app.patch('/api/categories/:id', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await db
      .prepare(`SELECT ${CATEGORY_COLUMNS} FROM categories WHERE id = ? AND owner_sub = ?`)
      .bind(id, owner)
      .first<CategoryRow>()
    if (!existing) return c.json({ error: 'Category not found.' }, 404)
    const body: unknown = await c.req.json().catch(() => null)
    if (!isObject(body)) return c.json({ error: 'Send a category.' }, 400)
    if (Object.keys(body).some((key) => !['name', 'theme', 'banner'].includes(key)))
      return c.json({ error: 'Unexpected field in category.' }, 400)
    const name = 'name' in body ? parseName(body.name, 40) : existing.name
    if (!name) return c.json({ error: 'Add a category name between 1 and 40 characters.' }, 400)
    const theme = 'theme' in body ? body.theme : existing.theme
    if (!isTheme(theme)) return c.json({ error: 'Pick a theme from the list.' }, 400)
    const banner = 'banner' in body ? body.banner : existing.banner ?? 'theme'
    if (!isBanner(banner)) return c.json({ error: 'Pick a banner template from the list.' }, 400)
    const clash = await db
      .prepare('SELECT id FROM categories WHERE owner_sub = ? AND lower(name) = lower(?) AND id != ?')
      .bind(owner, name, id)
      .first()
    if (clash) return c.json({ error: 'You already have a category with this name.' }, 400)
    const row = await db
      .prepare(
        'UPDATE categories SET name = ?, theme = ?, banner = ?, updated_at = ? WHERE id = ? AND owner_sub = ? RETURNING ' +
          CATEGORY_COLUMNS,
      )
      .bind(name, theme, banner, Date.now(), id, owner)
      .first<CategoryRow>()
    return c.json({ category: mapCategory(row!) })
  })

  app.delete('/api/categories/:id', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await db
      .prepare('SELECT id FROM categories WHERE id = ? AND owner_sub = ?')
      .bind(id, owner)
      .first()
    if (!existing) return c.json({ error: 'Category not found.' }, 404)
    await db.batch([
      db
        .prepare(
          'DELETE FROM steps WHERE owner_sub = ? AND resolution_id IN (SELECT id FROM resolutions WHERE category_id = ? AND owner_sub = ?)',
        )
        .bind(owner, id, owner),
      db.prepare('DELETE FROM resolutions WHERE category_id = ? AND owner_sub = ?').bind(id, owner),
      db.prepare('DELETE FROM categories WHERE id = ? AND owner_sub = ?').bind(id, owner),
    ])
    return c.json({ ok: true })
  })

  // ----- Resolutions -----

  async function resolutionOwned(db: D1Database, owner: string, id: string) {
    return db
      .prepare(`SELECT ${RESOLUTION_COLUMNS} FROM resolutions WHERE id = ? AND owner_sub = ?`)
      .bind(id, owner)
      .first<ResolutionRow>()
  }

  app.post('/api/resolutions', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const body: unknown = await c.req.json().catch(() => null)
    if (!isObject(body)) return c.json({ error: 'Send a resolution.' }, 400)
    if (
      Object.keys(body).some(
        (key) => !['categoryId', 'title', 'why', 'startDate', 'endDate', 'reminderTime', 'steps'].includes(key),
      )
    )
      return c.json({ error: 'Unexpected field in resolution.' }, 400)
    if (typeof body.categoryId !== 'string')
      return c.json({ error: 'Pick a category for this resolution.' }, 400)
    const category = await db
      .prepare('SELECT id FROM categories WHERE id = ? AND owner_sub = ?')
      .bind(body.categoryId, owner)
      .first()
    if (!category) return c.json({ error: 'Pick a category from your list.' }, 400)
    const parsed = parseResolutionFields(body)
    if (typeof parsed === 'string') return c.json({ error: parsed }, 400)
    const rawSteps = body.steps === undefined ? [] : body.steps
    if (!Array.isArray(rawSteps)) return c.json({ error: 'Send steps as a list.' }, 400)
    if (rawSteps.length > 30)
      return c.json({ error: 'Keep each resolution to 30 steps or less.' }, 400)
    const steps: StepInput[] = []
    for (const raw of rawSteps) {
      const step = parseStepInput(raw)
      if (typeof step === 'string') return c.json({ error: step }, 400)
      steps.push(step)
    }
    const now = Date.now()
    const id = crypto.randomUUID()
    const statements = [
      db
        .prepare(
          'INSERT INTO resolutions (id, owner_sub, category_id, title, why, start_date, end_date, reminder_time, completed_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)',
        )
        .bind(
          id,
          owner,
          body.categoryId,
          parsed.title,
          parsed.why,
          parsed.startDate,
          parsed.endDate,
          parsed.reminderTime,
          now,
          now,
        ),
      ...steps.map((step, index) =>
        db
          .prepare(
            'INSERT INTO steps (id, resolution_id, owner_sub, title, unit, current, target, done, done_at, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, 0, NULL, ?, ?, ?)',
          )
          .bind(crypto.randomUUID(), id, owner, step.title, step.unit, step.target, index, now + index, now + index),
      ),
    ]
    await db.batch(statements)
    const resolution = await resolutionOwned(db, owner, id)
    const savedSteps = await db
      .prepare(
        `SELECT ${STEP_COLUMNS} FROM steps WHERE resolution_id = ? AND owner_sub = ? ORDER BY position, created_at, id`,
      )
      .bind(id, owner)
      .all<StepRow>()
    return c.json(
      {
        resolution: mapResolution(resolution!),
        steps: savedSteps.results.map(mapStep),
      },
      201,
    )
  })

  app.patch('/api/resolutions/:id', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await resolutionOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Resolution not found.' }, 404)
    const body: unknown = await c.req.json().catch(() => null)
    if (!isObject(body)) return c.json({ error: 'Send a resolution.' }, 400)
    if (
      Object.keys(body).some(
        (key) => !['title', 'why', 'startDate', 'endDate', 'reminderTime'].includes(key),
      )
    )
      return c.json({ error: 'Unexpected field in resolution.' }, 400)
    const base: ResolutionInput = {
      title: existing.title,
      why: existing.why,
      startDate: existing.start_date,
      endDate: existing.end_date,
      reminderTime: existing.reminder_time,
    }
    const parsed = parseResolutionFields(body, base)
    if (typeof parsed === 'string') return c.json({ error: parsed }, 400)
    const row = await db
      .prepare(
        'UPDATE resolutions SET title = ?, why = ?, start_date = ?, end_date = ?, reminder_time = ?, updated_at = ? WHERE id = ? AND owner_sub = ? RETURNING ' +
          RESOLUTION_COLUMNS,
      )
      .bind(
        parsed.title,
        parsed.why,
        parsed.startDate,
        parsed.endDate,
        parsed.reminderTime,
        Date.now(),
        id,
        owner,
      )
      .first<ResolutionRow>()
    return c.json({ resolution: mapResolution(row!) })
  })

  app.delete('/api/resolutions/:id', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await resolutionOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Resolution not found.' }, 404)
    await db.batch([
      db.prepare('DELETE FROM steps WHERE resolution_id = ? AND owner_sub = ?').bind(id, owner),
      db.prepare('DELETE FROM resolutions WHERE id = ? AND owner_sub = ?').bind(id, owner),
    ])
    return c.json({ ok: true })
  })

  // Manual completion (for resolutions without steps).
  app.post('/api/resolutions/:id/complete', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await resolutionOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Resolution not found.' }, 404)
    const now = Date.now()
    const row = await db
      .prepare(
        'UPDATE resolutions SET completed_at = COALESCE(completed_at, ?), updated_at = ? WHERE id = ? AND owner_sub = ? RETURNING ' +
          RESOLUTION_COLUMNS,
      )
      .bind(now, now, id, owner)
      .first<ResolutionRow>()
    return c.json({ resolution: mapResolution(row!), completedNow: existing.completed_at === null })
  })

  app.delete('/api/resolutions/:id/complete', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await resolutionOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Resolution not found.' }, 404)
    const row = await db
      .prepare(
        'UPDATE resolutions SET completed_at = NULL, updated_at = ? WHERE id = ? AND owner_sub = ? RETURNING ' +
          RESOLUTION_COLUMNS,
      )
      .bind(Date.now(), id, owner)
      .first<ResolutionRow>()
    return c.json({ resolution: mapResolution(row!) })
  })

  // ----- Steps -----

  async function stepOwned(db: D1Database, owner: string, id: string) {
    return db
      .prepare(`SELECT ${STEP_COLUMNS} FROM steps WHERE id = ? AND owner_sub = ?`)
      .bind(id, owner)
      .first<StepRow>()
  }

  app.post('/api/resolutions/:id/steps', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const resolutionId = c.req.param('id')
    const existing = await resolutionOwned(db, owner, resolutionId)
    if (!existing) return c.json({ error: 'Resolution not found.' }, 404)
    const parsed = parseStepInput(await c.req.json().catch(() => null))
    if (typeof parsed === 'string') return c.json({ error: parsed }, 400)
    const count = await db
      .prepare('SELECT COUNT(*) AS total FROM steps WHERE resolution_id = ? AND owner_sub = ?')
      .bind(resolutionId, owner)
      .first<{ total: number }>()
    if ((count?.total ?? 0) >= 30)
      return c.json({ error: 'Keep each resolution to 30 steps or less.' }, 400)
    const now = Date.now()
    const row = await db
      .prepare(
        'INSERT INTO steps (id, resolution_id, owner_sub, title, unit, current, target, done, done_at, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, 0, NULL, ?, ?, ?) RETURNING ' +
          STEP_COLUMNS,
      )
      .bind(
        crypto.randomUUID(),
        resolutionId,
        owner,
        parsed.title,
        parsed.unit,
        parsed.target,
        count?.total ?? 0,
        now,
        now,
      )
      .first<StepRow>()
    return c.json({ step: mapStep(row!) }, 201)
  })

  app.patch('/api/steps/:id', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await stepOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Step not found.' }, 404)
    const body: unknown = await c.req.json().catch(() => null)
    if (!isObject(body)) return c.json({ error: 'Send a step.' }, 400)
    if (Object.keys(body).some((key) => !['title', 'unit', 'target', 'done'].includes(key)))
      return c.json({ error: 'Unexpected field in step.' }, 400)
    const now = Date.now()
    const title = 'title' in body ? parseName(body.title, 100) : existing.title
    if (!title) return c.json({ error: 'Add a step title between 1 and 100 characters.' }, 400)
    let unit = existing.unit
    if ('unit' in body) {
      if (typeof body.unit !== 'string' || body.unit.trim().length > 20)
        return c.json({ error: 'Keep the unit under 20 characters.' }, 400)
      unit = body.unit.trim()
    }
    let target = existing.target
    if ('target' in body) {
      const parsed = parseTarget(body.target)
      if (parsed === 'bad')
        return c.json({ error: 'A step target must be more than 0 and at most 1,000,000.' }, 400)
      target = parsed
    }
    if (target !== null && !unit)
      return c.json({ error: 'Add a unit for a step with a target, like pages or times.' }, 400)
    let done = existing.done === 1
    let doneAt = existing.done_at
    if ('done' in body) {
      if (typeof body.done !== 'boolean')
        return c.json({ error: 'Done must be true or false.' }, 400)
      done = body.done
      doneAt = done ? (existing.done === 1 && existing.done_at ? existing.done_at : now) : null
    }
    const row = await db
      .prepare(
        'UPDATE steps SET title = ?, unit = ?, target = ?, done = ?, done_at = ?, updated_at = ? WHERE id = ? AND owner_sub = ? RETURNING ' +
          STEP_COLUMNS,
      )
      .bind(title, unit, target, done ? 1 : 0, doneAt, now, id, owner)
      .first<StepRow>()
    const sync = await syncCompletion(db, owner, existing.resolution_id, now)
    return c.json({
      step: mapStep(row!),
      resolution: sync.resolution,
      completedNow: sync.completedNow,
    })
  })

  app.post('/api/steps/:id/log', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await stepOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Step not found.' }, 404)
    if (existing.target === null)
      return c.json({ error: 'This step is a simple check-off.' }, 400)
    const body: unknown = await c.req.json().catch(() => null)
    if (!isObject(body) || Object.keys(body).some((key) => key !== 'amount'))
      return c.json({ error: 'Send an amount.' }, 400)
    const amount =
      typeof body.amount === 'number' && Number.isFinite(body.amount) ? body.amount : NaN
    if (!(amount > 0) || amount > 1_000_000)
      return c.json({ error: 'The amount must be more than 0.' }, 400)
    const now = Date.now()
    const current = Math.min(existing.target, existing.current + amount)
    const wasDone = existing.done === 1
    const done = wasDone || current >= existing.target
    const doneAt = done ? (existing.done_at ?? now) : null
    const row = await db
      .prepare(
        'UPDATE steps SET current = ?, done = ?, done_at = ?, updated_at = ? WHERE id = ? AND owner_sub = ? RETURNING ' +
          STEP_COLUMNS,
      )
      .bind(current, done ? 1 : 0, doneAt, now, id, owner)
      .first<StepRow>()
    const sync = await syncCompletion(db, owner, existing.resolution_id, now)
    return c.json({
      step: mapStep(row!),
      resolution: sync.resolution,
      completedNow: sync.completedNow,
    })
  })

  app.delete('/api/steps/:id', async (c) => {
    const db = c.get('db')
    const owner = c.get('user').sub
    const id = c.req.param('id')
    const existing = await stepOwned(db, owner, id)
    if (!existing) return c.json({ error: 'Step not found.' }, 404)
    await db.prepare('DELETE FROM steps WHERE id = ? AND owner_sub = ?').bind(id, owner).run()
    const sync = await syncCompletion(db, owner, existing.resolution_id)
    return c.json({ ok: true, resolution: sync.resolution, completedNow: sync.completedNow })
  })

  app.notFound((c) =>
    c.req.path === '/api' || c.req.path.startsWith('/api/')
      ? c.json({ error: 'Endpoint not found.' }, 404)
      : c.env.ASSETS.fetch(c.req.raw),
  )
  app.onError(() =>
    Response.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } },
    ),
  )
  return app
}
