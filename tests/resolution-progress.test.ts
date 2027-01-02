import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  activityStreak,
  consistencyGrid,
  filterFinanceEntries,
  goalFromResolutions,
  habitResolutionProgress,
  resolutionProgress,
  resolutionProgressFactors,
} from '../src/client/workspace'
import { buildDailyLog } from '../src/client/social'
import type { AppData } from '../src/client/store'
import type { Habit, Resolution, Step, WorkspaceData } from '../src/shared/types'
import { resolutionStats, stepIncrement, suggestStepSize } from '../src/client/game'

function makeResolution(overrides: Partial<Resolution> = {}): Resolution {
  return {
    id: 'res-1',
    categoryId: 'cat-1',
    title: 'Read 15 Books',
    why: '',
    startDate: '2027-01-01',
    endDate: '2027-12-31',
    reminderTime: null,
    linkedHabitId: null,
    completedAt: null,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  }
}

function makeStep(overrides: Partial<Step> = {}): Step {
  return {
    id: 'step-1',
    resolutionId: 'res-1',
    title: 'Reading Books',
    unit: 'Book',
    target: 15,
    current: 0,
    stepSize: 1,
    done: false,
    doneAt: null,
    position: 0,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  }
}

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'hab-1',
    title: 'Read',
    icon: 'read',
    pillar: 'mind',
    cadence: 'daily',
    target: 8,
    unit: 'pages',
    color: 'sand',
    xp: 25,
    flower: 'poppy',
    logs: {},
    createdAt: 1,
    ...overrides,
  }
}

describe('partial numeric step progress', () => {
  it('counts fractional progress on a single numeric step', () => {
    const res = makeResolution()
    const steps = [makeStep({ current: 2, target: 15 })]
    const stats = resolutionStats(res, steps, '2027-01-01')
    assert.equal(stats.stepsDone, 0)
    assert.equal(stats.percent, 13)
    assert.equal(stats.done, false)
  })

  it('averages partial numeric steps across multiple steps', () => {
    const res = makeResolution({ title: 'Learn Github Tool' })
    const steps = [
      makeStep({ id: 's1', title: 'Watch 5 Videos', unit: 'Video', target: 5, current: 2, position: 0 }),
      makeStep({ id: 's2', title: 'Set-up Profile', unit: 'Profiles', target: 3, current: 0, position: 1 }),
      makeStep({ id: 's3', title: 'Create 3 Web Apps', unit: 'Web Apps', target: 3, current: 0, position: 2 }),
      makeStep({ id: 's4', title: 'Create 2 APKs', unit: 'APKs', target: 2, current: 0, position: 3 }),
      makeStep({ id: 's5', title: 'Medium Videos', unit: 'Video', target: 5, current: 0, position: 4 }),
      makeStep({ id: 's6', title: 'Advance Videos', unit: 'Video', target: 5, current: 0, position: 5 }),
    ]
    const stats = resolutionStats(res, steps, '2027-01-01')
    // (2/5) / 6 = 0.0667 -> 7%
    assert.equal(stats.percent, 7)
    assert.equal(stats.stepsDone, 0)
  })

  it('returns 100% when all steps are done', () => {
    const res = makeResolution()
    const steps = [makeStep({ current: 15, target: 15, done: true })]
    const stats = resolutionStats(res, steps, '2027-01-01')
    assert.equal(stats.percent, 100)
    assert.equal(stats.done, true)
  })
})

describe('step-vs-habit resolution progress rules', () => {
  it('uses only steps when steps exist, ignoring linked habit progress', () => {
    const res = makeResolution({ linkedHabitId: 'hab-1' })
    const steps = [makeStep({ current: 2, target: 15 })]
    const habits = [
      makeHabit({
        linkedResolutionId: 'res-1',
        logs: { '2027-01-01': 8 },
      }),
    ]
    const progress = resolutionProgress(res, steps, habits, '2027-01-01')
    assert.equal(progress.percent, 13)
    assert.equal(progress.done, false)

    const factors = resolutionProgressFactors(res, steps, habits, '2027-01-01')
    assert.match(factors, /^From steps/)
    assert.match(factors, /2\/15 Book/)
  })

  it('uses linked habit over the full resolution period when no steps exist', () => {
    const res = makeResolution({
      startDate: '2027-01-01',
      endDate: '2027-01-10',
      linkedHabitId: 'hab-1',
    })
    const habit = makeHabit({
      target: 8,
      logs: { '2027-01-01': 8 },
    })
    // 10 days * 8 pages = 80 total target; 8 achieved = 10%
    const hp = habitResolutionProgress(habit, res, '2027-01-01')
    assert.equal(hp.achieved, 8)
    assert.equal(hp.target, 80)
    assert.equal(hp.percent, 10)

    const progress = resolutionProgress(res, [], [habit], '2027-01-01')
    assert.equal(progress.percent, 10)
    assert.equal(progress.done, false)

    const factors = resolutionProgressFactors(res, [], [habit], '2027-01-01')
    assert.match(factors, /^From linked habit:/)
  })

  it('shows at least 1% on day 1 of a full-year daily habit when logged', () => {
    const res = makeResolution({
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      linkedHabitId: 'hab-1',
    })
    const habit = makeHabit({
      target: 8,
      logs: { '2027-01-01': 8 },
    })
    const progress = resolutionProgress(res, [], [habit], '2027-01-01')
    assert.equal(progress.percent, 1)
    assert.equal(progress.done, false)
  })
})

describe('step tap increment helpers', () => {
  it('uses explicit stepSize when set and falls back to 1 otherwise', () => {
    assert.equal(stepIncrement(makeStep({ target: 40000, stepSize: 5000 })), 5000)
    assert.equal(stepIncrement(makeStep({ target: 15, stepSize: null })), 1)
    assert.equal(suggestStepSize(40000), 5000)
    assert.equal(suggestStepSize(12), 2)
    assert.equal(suggestStepSize(8), 1)
  })
})

describe('activityStreak', () => {
  it('counts consecutive days with any habit, journal, or finance activity and resets on missed day', () => {
    const ws: WorkspaceData = {
      habits: [
        makeHabit({
          logs: {
            '2027-01-01': 1,
            '2027-01-02': 2,
            '2026-12-28': 1,
            '2026-12-29': 1,
            '2026-12-30': 1,
          },
        }),
      ],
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
    const streak = activityStreak(ws, [], '2027-01-02')
    assert.equal(streak.current, 2)
    assert.equal(streak.best, 3)
  })
})

describe('consistencyGrid and buildDailyLog', () => {
  it('lights up heatmap cells for partial habit, step, journal, finance, and library activity', () => {
    const ws: WorkspaceData = {
      habits: [makeHabit({ target: 8, logs: { '2027-01-01': 2 } })],
      tasks: [],
      events: [],
      books: [
        {
          id: 'b1',
          title: 'Book',
          author: 'Author',
          status: 'finished',
          currentPage: 100,
          totalPages: 100,
          color: '#fff',
          finishedAt: '2027-01-02',
          createdAt: 1,
        },
      ],
      journal: [
        {
          id: 'j1',
          date: '2026-12-31',
          title: 'Note',
          body: 'Reflections',
          mood: 'good',
          tags: [],
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      finance: [
        {
          id: 'f1',
          date: '2026-12-30',
          title: 'Saving',
          amount: 50,
          kind: 'saving',
          category: 'Saving',
          createdAt: 1,
        },
      ],
      vision: [],
      sleepLogs: {},
      breatheSessions: [],
      xpBonusLogs: {},
    }
    const stepTime = new Date('2026-12-29T12:00:00').getTime()
    const steps = [makeStep({ current: 1, target: 15, updatedAt: stepTime })]
    const grid = consistencyGrid(ws, 2, '2027-01-02', steps)
    const byDate = new Map(grid.flat().map((c) => [c.date, c]))
    assert.ok((byDate.get('2027-01-02')?.ratio ?? 0) >= 0.2)
    assert.ok((byDate.get('2027-01-01')?.ratio ?? 0) >= 0.2)
    assert.ok((byDate.get('2026-12-31')?.ratio ?? 0) >= 0.2)
    assert.ok((byDate.get('2026-12-30')?.ratio ?? 0) >= 0.2)
    assert.ok((byDate.get('2026-12-29')?.ratio ?? 0) >= 0.2)
  })

  it('includes partial habit/step progress, journal, finance, and library in buildDailyLog', () => {
    const today = new Date()
    const d0 = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    const data: AppData = {
      categories: [],
      resolutions: [makeResolution()],
      steps: [makeStep({ current: 2, target: 15, updatedAt: today.getTime() })],
      prefs: {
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
      },
      workspace: {
        habits: [makeHabit({ target: 10, logs: { [d0]: 2 } })],
        tasks: [],
        events: [],
        books: [
          {
            id: 'b1',
            title: 'B',
            author: 'A',
            status: 'finished',
            currentPage: 10,
            totalPages: 10,
            color: '#fff',
            finishedAt: d0,
            createdAt: today.getTime(),
          },
        ],
        journal: [
          {
            id: 'j1',
            date: d0,
            title: 'T',
            body: 'B',
            mood: 'good',
            tags: [],
            createdAt: today.getTime(),
            updatedAt: today.getTime(),
          },
        ],
        finance: [
          {
            id: 'f1',
            date: d0,
            title: 'S',
            amount: 20,
            kind: 'saving',
            category: 'Saving',
            createdAt: today.getTime(),
          },
        ],
        vision: [],
        sleepLogs: {},
        breatheSessions: [],
        xpBonusLogs: {},
      },
    }
    const log = buildDailyLog(data)
    assert.ok(log[d0])
    assert.ok(log[d0]!.xp >= 35)
  })
})

describe('goalFromResolutions and filterFinanceEntries', () => {
  it('derives separate goals for books, articles, and videos/courses/podcasts', () => {
    const resolutions = [
      makeResolution({ id: 'r-book', title: 'Read 15 Books' }),
      makeResolution({ id: 'r-art', title: 'Read 24 Online Articles' }),
      makeResolution({ id: 'r-vid', title: 'Watch 12 Educational Podcast' }),
    ]
    const steps = [
      makeStep({ id: 's-book', resolutionId: 'r-book', target: 15 }),
      makeStep({ id: 's-art', resolutionId: 'r-art', target: 24 }),
      makeStep({ id: 's-vid', resolutionId: 'r-vid', target: 12 }),
    ]
    assert.equal(goalFromResolutions(resolutions, steps, /\bbooks?\b/i), 15)
    assert.equal(goalFromResolutions(resolutions, steps, /\barticles?\b/i), 24)
    assert.equal(goalFromResolutions(resolutions, steps, /\b(videos?|courses?|podcasts?)\b/i), 12)
  })

  it('filters finance entries by month, week, last-month, all, and custom range', () => {
    const entries = [
      { id: '1', date: '2027-01-02' },
      { id: '2', date: '2026-12-30' },
      { id: '3', date: '2026-12-10' },
      { id: '4', date: '2026-11-15' },
    ]
    assert.deepEqual(filterFinanceEntries(entries, 'month', '2027-01-02').map((e) => e.id), ['1'])
    assert.deepEqual(filterFinanceEntries(entries, 'week', '2027-01-02').map((e) => e.id), ['1', '2'])
    assert.deepEqual(filterFinanceEntries(entries, 'last-month', '2027-01-02').map((e) => e.id), ['2', '3'])
    assert.deepEqual(filterFinanceEntries(entries, 'all', '2027-01-02').map((e) => e.id), ['1', '2', '3', '4'])
    assert.deepEqual(
      filterFinanceEntries(entries, 'custom', '2027-01-02', '2026-12-01', '2026-12-31').map((e) => e.id),
      ['2', '3'],
    )
  })
})
