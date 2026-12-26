import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Miniflare } from 'miniflare'
import { createApp } from '../src/worker/app'
import { currentUser, type Env } from '../src/worker/auth'

const runtime = new Miniflare({
  workers: [
    {
      config: {
        name: 'test-db',
        compatibilityDate: '2026-11-11',
        manifest: {
          mainModule: 'index.js',
          modules: {
            'index.js': {
              type: 'esm',
              contents:
                'export default { fetch() { return new Response("test") } }',
            },
          },
        },
        env: { DB: { type: 'd1', name: 'stride-test' } },
      },
    },
  ],
  port: 0,
})
let env: Env
beforeAll(async () => {
  const db = await runtime.getD1Database('DB')
  env = {
    DB: db as unknown as D1Database,
    APP_ORIGIN: 'https://app.example.test',
    GOOGLE_CLIENT_ID: 'test-client-id',
    ASSETS: {
      fetch: async () => new Response('public page'),
    } as unknown as Fetcher,
  }
}, 20_000)
afterAll(() => runtime.dispose())

// This identity seam exists only in the app factory. The Worker entrypoint
// always uses the Google session cookie.
const app = createApp(async (request) => {
  const sub = request.headers.get('test-user')
  return sub ? { sub } : null
})
const call = (
  path: string,
  user?: string,
  method = 'GET',
  body?: unknown,
  origin = env.APP_ORIGIN!,
) =>
  app.request(
    `https://app.example.test${path}`,
    {
      method,
      headers: {
        ...(user ? { 'test-user': user } : {}),
        Origin: origin,
        'Content-Type': 'application/json',
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    },
    env,
  )

type Data = {
  categories: Array<{ id: string; name: string; theme: string; banner: string }>
  resolutions: Array<{ id: string; title: string; completedAt: number | null; categoryId: string }>
  steps: Array<{ id: string; title: string; done: boolean; current: number; target: number | null }>
  prefs: {
    notifications: boolean
    dailyTime: string
    appTheme: string
    avatar: string
    displayName: string
    reminderDaily: boolean
    reminderResolutions: boolean
    reminderAchievements: boolean
    bannerStyle: string
    alarmSound: boolean
  }
}

const defaultPrefs = {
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
}

const draft = {
  categoryId: '',
  title: 'Read 12 books',
  why: 'Learn something new every month',
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  reminderTime: '20:00',
  steps: [
    { title: 'Pick the book list', unit: '', target: null },
    { title: 'Read pages', unit: 'pages', target: 3000 },
  ],
}

test('session reports google mode and protected routes refuse signed-out users', async () => {
  const session = (await (await call('/api/session')).json()) as Record<string, unknown>
  expect(session.mode).toBe('google')
  expect(session.googleClientId).toBe('test-client-id')
  expect(session.user).toBeNull()
  for (const [path, method] of [
    ['/api/data', 'GET'],
    ['/api/prefs', 'PUT'],
    ['/api/categories', 'POST'],
    ['/api/categories/absent', 'PATCH'],
    ['/api/resolutions', 'POST'],
    ['/api/resolutions/absent', 'PATCH'],
    ['/api/resolutions/absent/steps', 'POST'],
    ['/api/steps/absent', 'PATCH'],
    ['/api/steps/absent/log', 'POST'],
  ]) {
    const response = await call(
      path!,
      undefined,
      method,
      method === 'GET' ? undefined : {},
    )
    expect(response.status).toBe(401)
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
  }
  expect(await (await call('/')).text()).toBe('public page')
  expect((await call('/api/health')).status).toBe(200)
})

test('categories, resolutions and steps stay private and completion flips on', async () => {
  const seeded = (await (await call('/api/data', 'alice')).json()) as Data
  expect(seeded.categories.length).toBe(8)
  expect(seeded.categories.map((item) => item.theme)).toContain('education')
  expect(seeded.categories.every((item) => item.banner === 'theme')).toBe(true)
  expect(seeded.prefs).toEqual(defaultPrefs)
  const category = seeded.categories.find((item) => item.theme === 'education')!

  const created = await call('/api/resolutions', 'alice', 'POST', {
    ...draft,
    categoryId: category.id,
  })
  expect(created.status).toBe(201)
  const made = (await created.json()) as {
    resolution: { id: string; title: string; reminderTime: string; completedAt: number | null }
    steps: Array<{ id: string; title: string; target: number | null }>
  }
  expect(made.resolution.title).toBe('Read 12 books')
  expect(made.resolution.reminderTime).toBe('20:00')
  expect(made.resolution.completedAt).toBeNull()
  expect(made.steps).toHaveLength(2)
  expect(made.steps[1]!.target).toBe(3000)
  const [pick, pages] = made.steps

  const first = await call(`/api/steps/${pick!.id}`, 'alice', 'PATCH', { done: true })
  expect(first.status).toBe(200)
  const firstBody = (await first.json()) as {
    step: { done: boolean }
    completedNow: boolean
  }
  expect(firstBody.step.done).toBe(true)
  expect(firstBody.completedNow).toBe(false)

  const part = await call(`/api/steps/${pages!.id}/log`, 'alice', 'POST', { amount: 120 })
  expect(part.status).toBe(200)
  const partBody = (await part.json()) as {
    step: { current: number; done: boolean }
    completedNow: boolean
  }
  expect(partBody.step.current).toBe(120)
  expect(partBody.step.done).toBe(false)
  expect(partBody.completedNow).toBe(false)

  const finish = await call(`/api/steps/${pages!.id}/log`, 'alice', 'POST', { amount: 5000 })
  expect(finish.status).toBe(200)
  const finishBody = (await finish.json()) as {
    step: { current: number; done: boolean }
    resolution: { completedAt: number | null }
    completedNow: boolean
  }
  expect(finishBody.step.current).toBe(3000)
  expect(finishBody.step.done).toBe(true)
  expect(finishBody.completedNow).toBe(true)
  expect(finishBody.resolution.completedAt).not.toBeNull()

  // Bob sees nothing and cannot touch Alice's data.
  const bob = (await (await call('/api/data', 'bob')).json()) as Data
  expect(bob.categories.length).toBe(8)
  expect(bob.resolutions).toHaveLength(0)
  expect(bob.steps).toHaveLength(0)
  expect(
    (await call(`/api/resolutions/${made.resolution.id}`, 'bob', 'PATCH', { title: 'Mine' })).status,
  ).toBe(404)
  expect((await call(`/api/resolutions/${made.resolution.id}/steps`, 'bob', 'POST', { title: 'x' })).status).toBe(404)
  expect((await call(`/api/steps/${pick!.id}`, 'bob', 'PATCH', { done: false })).status).toBe(404)
  expect((await call(`/api/steps/${pages!.id}/log`, 'bob', 'POST', { amount: 1 })).status).toBe(404)
  expect((await call(`/api/steps/${pick!.id}`, 'bob', 'DELETE')).status).toBe(404)
  expect((await call(`/api/resolutions/${made.resolution.id}`, 'bob', 'DELETE')).status).toBe(404)
  expect((await call(`/api/categories/${category.id}`, 'bob', 'DELETE')).status).toBe(404)

  // Unchecking a step clears completion.
  const undo = (await (
    await call(`/api/steps/${pick!.id}`, 'alice', 'PATCH', { done: false })
  ).json()) as { resolution: { completedAt: number | null }; completedNow: boolean }
  expect(undo.resolution.completedAt).toBeNull()

  // Manual completion works for step-less resolutions.
  const manual = (await (
    await call('/api/resolutions', 'alice', 'POST', {
      ...draft,
      title: 'No steps here',
      categoryId: category.id,
      steps: [],
    })
  ).json()) as { resolution: { id: string } }
  const done = await call(`/api/resolutions/${manual.resolution.id}/complete`, 'alice', 'POST')
  expect(done.status).toBe(200)
  expect(((await done.json()) as { completedNow: boolean }).completedNow).toBe(true)
  const reopened = await call(`/api/resolutions/${manual.resolution.id}/complete`, 'alice', 'DELETE')
  expect(((await reopened.json()) as { resolution: { completedAt: number | null } }).resolution.completedAt).toBeNull()

  // Editing fields.
  const edited = await call(`/api/resolutions/${made.resolution.id}`, 'alice', 'PATCH', {
    title: 'Read 24 books',
    reminderTime: null,
  })
  expect(edited.status).toBe(200)
  const editedBody = (await edited.json()) as {
    resolution: { title: string; reminderTime: string | null; why: string }
  }
  expect(editedBody.resolution.title).toBe('Read 24 books')
  expect(editedBody.resolution.reminderTime).toBeNull()
  expect(editedBody.resolution.why).toBe('Learn something new every month')

  // Adding and removing steps.
  const added = await call(`/api/resolutions/${made.resolution.id}/steps`, 'alice', 'POST', {
    title: 'Write summaries',
    unit: 'summaries',
    target: 12,
  })
  expect(added.status).toBe(201)
  const addedId = ((await added.json()) as { step: { id: string } }).step.id
  expect((await call(`/api/steps/${addedId}`, 'alice', 'DELETE')).status).toBe(200)

  // User settings: partial updates merge with the saved values.
  const prefs = await call('/api/prefs', 'alice', 'PUT', {
    notifications: false,
    dailyTime: '07:15',
    appTheme: 'sage',
    avatar: '🦊',
    displayName: 'Alice A',
    bannerStyle: 'compact',
    alarmSound: false,
  })
  expect(prefs.status).toBe(200)
  expect(((await prefs.json()) as { prefs: Record<string, unknown> }).prefs).toEqual({
    ...defaultPrefs,
    notifications: false,
    dailyTime: '07:15',
    appTheme: 'sage',
    avatar: '🦊',
    displayName: 'Alice A',
    bannerStyle: 'compact',
    alarmSound: false,
  })
  const saved = (await (await call('/api/data', 'alice')).json()) as Data
  expect(saved.prefs.appTheme).toBe('sage')
  expect(saved.prefs.avatar).toBe('🦊')
  expect(saved.prefs.displayName).toBe('Alice A')
  expect(saved.prefs.bannerStyle).toBe('compact')
  expect(saved.prefs.reminderDaily).toBe(true)
  expect(saved.prefs.alarmSound).toBe(false)
  // Uploaded photo: a small image data URL is accepted and saved.
  const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA=='
  const withPhoto = await call('/api/prefs', 'alice', 'PUT', { avatar: photo })
  expect(withPhoto.status).toBe(200)
  expect(((await withPhoto.json()) as { prefs: { avatar: string } }).prefs.avatar).toBe(photo)
  expect(((await (await call('/api/data', 'alice')).json()) as Data).prefs.avatar).toBe(photo)

  // Custom category: create with a banner template, rename, then delete with its resolutions.
  const made2 = await call('/api/categories', 'alice', 'POST', {
    name: 'Research',
    theme: 'education',
    banner: 'aurora',
  })
  expect(made2.status).toBe(201)
  const custom = ((await made2.json()) as { category: { id: string; banner: string } }).category
  expect(custom.banner).toBe('aurora')
  const research = await call('/api/resolutions', 'alice', 'POST', {
    ...draft,
    title: 'Publish a paper',
    categoryId: custom.id,
  })
  expect(research.status).toBe(201)
  const renamed = await call(`/api/categories/${custom.id}`, 'alice', 'PATCH', {
    name: 'Research & papers',
    banner: 'fireworks',
  })
  expect(renamed.status).toBe(200)
  expect(((await renamed.json()) as { category: { name: string; banner: string } }).category).toEqual(
    expect.objectContaining({ name: 'Research & papers', banner: 'fireworks' }),
  )
  expect((await call(`/api/categories/${custom.id}`, 'alice', 'DELETE')).status).toBe(200)
  const alice = (await (await call('/api/data', 'alice')).json()) as Data
  expect(alice.categories.some((item) => item.name === 'Research & papers')).toBe(false)
  expect(alice.resolutions.some((item) => item.title === 'Publish a paper')).toBe(false)

  // Cleanup: delete resolution, then a category cascade.
  expect((await call(`/api/resolutions/${made.resolution.id}`, 'alice', 'DELETE')).status).toBe(200)
  expect((await call(`/api/resolutions/${manual.resolution.id}`, 'alice', 'DELETE')).status).toBe(200)
  const after = (await (await call('/api/data', 'alice')).json()) as Data
  expect(after.resolutions).toHaveLength(0)
  expect(after.steps).toHaveLength(0)
})

test('rejects bad input, foreign origins and unknown fields', async () => {
  const data = (await (await call('/api/data', 'alice')).json()) as Data
  const category = data.categories[0]!
  const created = await call('/api/resolutions', 'alice', 'POST', {
    ...draft,
    categoryId: category.id,
    steps: [],
  })
  const { resolution } = (await created.json()) as { resolution: { id: string } }
  const good = { ...draft, categoryId: category.id }

  for (const body of [
    { ...good, title: ' ' },
    { ...good, title: 'x'.repeat(101) },
    { ...good, why: 'x'.repeat(301) },
    { ...good, categoryId: 'missing' },
    { ...good, startDate: '2026-13-40' },
    { ...good, endDate: '2025-12-31' },
    { ...good, reminderTime: '25:00' },
    { ...good, owner_sub: 'bob' },
    { ...good, steps: [{ title: '' }] },
    { ...good, steps: [{ title: 'Read', target: 10 }] },
    { ...good, steps: [{ title: 'Read', target: 0, unit: 'pages' }] },
    { ...good, steps: 'nope' },
    [],
    null,
  ]) {
    expect((await call('/api/resolutions', 'alice', 'POST', body)).status).toBe(400)
  }
  for (const body of [
    { title: '' },
    { reminderTime: '9am' },
    { categoryId: category.id },
    { extra: true },
  ]) {
    expect((await call(`/api/resolutions/${resolution.id}`, 'alice', 'PATCH', body)).status).toBe(400)
  }
  for (const body of [
    { name: '' },
    { name: 'Research', theme: 'unknown' },
    { name: 'Research', theme: 42 },
    { name: 'Research', theme: 'education', banner: 'nope' },
    { name: 'Mine', owner_sub: 'bob' },
  ]) {
    expect((await call('/api/categories', 'alice', 'POST', body)).status).toBe(400)
  }
  for (const body of [
    { notifications: 'yes', dailyTime: '09:00' },
    { notifications: true, dailyTime: '9:00' },
    { notifications: true, extra: 1 },
    { appTheme: 'neon' },
    { bannerStyle: 'huge' },
    { avatar: 'not a valid avatar string that is too long' },
    { avatar: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' },
    { avatar: `data:image/png;base64,${'A'.repeat(200_000)}` },
    { displayName: 'x'.repeat(41) },
    { reminderDaily: 'yes' },
    { alarmSound: 1 },
  ]) {
    expect((await call('/api/prefs', 'alice', 'PUT', body)).status).toBe(400)
  }
  const step = await call(`/api/resolutions/${resolution.id}/steps`, 'alice', 'POST', { title: 'Pages', unit: 'pages', target: 10 })
  const stepId = ((await step.json()) as { step: { id: string } }).step.id
  for (const body of [
    { title: '' },
    { done: 'yes' },
    { target: -1 },
    { target: 10, unit: '' },
    { extra: true },
  ]) {
    expect((await call(`/api/steps/${stepId}`, 'alice', 'PATCH', body)).status).toBe(400)
  }
  for (const body of [{ amount: 0 }, { amount: -2 }, { amount: 'two' }, { amount: 1, extra: true }, null]) {
    expect((await call(`/api/steps/${stepId}/log`, 'alice', 'POST', body)).status).toBe(400)
  }
  const plain = await call(`/api/resolutions/${resolution.id}/steps`, 'alice', 'POST', { title: 'Plain step' })
  const plainId = ((await plain.json()) as { step: { id: string } }).step.id
  expect((await call(`/api/steps/${plainId}/log`, 'alice', 'POST', { amount: 1 })).status).toBe(400)

  expect(
    (await call('/api/resolutions', 'alice', 'POST', good, 'https://foreign.example')).status,
  ).toBe(403)
  const noOrigin = await app.request(
    'https://app.example.test/api/resolutions',
    {
      method: 'POST',
      headers: { 'test-user': 'alice', 'Content-Type': 'application/json' },
      body: JSON.stringify(good),
    },
    env,
  )
  expect(noOrigin.status).toBe(403)
  expect(
    (await call('/api/resolutions', 'alice', 'POST', { ...good, why: 'x'.repeat(20_000) })).status,
  ).toBe(413)
  await call(`/api/resolutions/${resolution.id}`, 'alice', 'DELETE')
})

test('local preview identity works only on loopback without a Google client ID', async () => {
  expect(await currentUser(new Request('https://app.example.test/'), env)).toBeNull()
  expect(await currentUser(new Request('http://127.0.0.1:5173/'), env)).toBeNull()
  expect(
    await currentUser(new Request('http://127.0.0.1:5173/'), {
      ...env,
      GOOGLE_CLIENT_ID: undefined,
    }),
  ).toMatchObject({ sub: 'local-preview' })

  const localApp = createApp(currentUser)
  const local = await localApp.request(
    'http://127.0.0.1:5173/api/session',
    {},
    { ...env, GOOGLE_CLIENT_ID: undefined },
  )
  expect(await local.json()).toMatchObject({
    mode: 'local',
    googleClientId: null,
    user: { sub: 'local-preview' },
  })
  const hosted = await localApp.request('https://app.example.test/api/session', {}, env)
  expect(await hosted.json()).toMatchObject({ mode: 'google', user: null })
  const setup = await localApp.request(
    'https://app.example.test/api/session',
    {},
    { ...env, GOOGLE_CLIENT_ID: undefined },
  )
  expect(await setup.json()).toMatchObject({ mode: 'setup', user: null })
})

test('deleting an account removes all of its data and settings', async () => {
  const seeded = (await (await call('/api/data', 'carol')).json()) as Data
  const category = seeded.categories[0]!
  const made = await call('/api/resolutions', 'carol', 'POST', {
    ...draft,
    categoryId: category.id,
  })
  expect(made.status).toBe(201)
  expect(
    (await call('/api/prefs', 'carol', 'PUT', { appTheme: 'rose', displayName: 'Carol' })).status,
  ).toBe(200)

  const removed = await call('/api/account', 'carol', 'DELETE')
  expect(removed.status).toBe(200)
  expect((await call('/api/account', 'carol', 'DELETE', undefined, 'https://foreign.example')).status).toBe(
    403,
  )
  expect((await call('/api/account', undefined, 'DELETE')).status).toBe(401)

  // Carol starts fresh after deletion: no resolutions and default settings.
  const fresh = (await (await call('/api/data', 'carol')).json()) as Data
  expect(fresh.resolutions).toHaveLength(0)
  expect(fresh.steps).toHaveLength(0)
  expect(fresh.prefs).toEqual(defaultPrefs)
  expect(fresh.categories.length).toBe(8)
})
