import type { AppTheme, BannerId, HeroTheme, Resolution, Step, Theme } from '../shared/types'

export const THEME_META: Record<
  Theme,
  {
    label: string
    tagline: string
    unit: string
    accent: string
    soft: string
    deep: string
    light: string
    hint: string
  }
> = {
  education: {
    label: 'Education',
    tagline: 'Books, courses and research',
    unit: 'pages',
    accent: '#b4532a',
    soft: '#f7ddc6',
    deep: '#6b2f12',
    light: '#fdf0e2',
    hint: 'Reading, study plans, research projects',
  },
  health: {
    label: 'Health',
    tagline: 'Sleep, food and wellbeing',
    unit: 'days',
    accent: '#c9425c',
    soft: '#f9d4dc',
    deep: '#7f1f33',
    light: '#fdeef1',
    hint: 'Sleep, water, nutrition, check-ups',
  },
  fitness: {
    label: 'Fitness',
    tagline: 'Movement, strength and energy',
    unit: 'workouts',
    accent: '#d96a24',
    soft: '#fbdcc2',
    deep: '#7f3b0d',
    light: '#fdf1e6',
    hint: 'Runs, workouts, steps, sports',
  },
  finance: {
    label: 'Finance',
    tagline: 'Saving, earning and planning',
    unit: 'saved',
    accent: '#b98a12',
    soft: '#f8e6b4',
    deep: '#5f4506',
    light: '#fcf5e0',
    hint: 'Savings, budgets, no-spend days',
  },
  career: {
    label: 'Career',
    tagline: 'Skills, projects and work wins',
    unit: 'steps',
    accent: '#2e73b3',
    soft: '#cfe4f6',
    deep: '#153f69',
    light: '#ebf3fb',
    hint: 'Promotion, portfolio, side projects',
  },
  mind: {
    label: 'Mind',
    tagline: 'Calm, focus and gratitude',
    unit: 'sessions',
    accent: '#7355ad',
    soft: '#e0d4f4',
    deep: '#3b2863',
    light: '#f2edfb',
    hint: 'Meditation, journaling, digital detox',
  },
  creative: {
    label: 'Creative',
    tagline: 'Art, music and writing',
    unit: 'pieces',
    accent: '#b9428b',
    soft: '#f5d3e8',
    deep: '#69204e',
    light: '#fbebf4',
    hint: 'Sketching, music, writing, making',
  },
  social: {
    label: 'Social',
    tagline: 'Friends, family and giving',
    unit: 'meetups',
    accent: '#238d7c',
    soft: '#cdeee7',
    deep: '#0f5348',
    light: '#e9f7f3',
    hint: 'Calls, meetups, volunteering',
  },
  other: {
    label: 'Other',
    tagline: 'Anything that matters to you',
    unit: 'times',
    accent: '#5f7086',
    soft: '#dbe3ec',
    deep: '#2d3949',
    light: '#eef2f7',
    hint: 'A goal that fits no other area',
  },
}

export type TemplateStep = { title: string; unit: string; target: number | null }
export type Template = { title: string; why: string; steps: TemplateStep[] }

export const APP_THEME_META: Array<{
  id: AppTheme
  label: string
  tagline: string
  swatch: [string, string, string]
}> = [
  { id: 'paper', label: 'Warm paper', tagline: 'Cream pages with terracotta ink', swatch: ['#f6f1e7', '#b4532a', '#fffdf8'] },
  { id: 'sage', label: 'Sage garden', tagline: 'Soft green calm', swatch: ['#eef3e8', '#3f7d5a', '#fcfdf9'] },
  { id: 'ocean', label: 'Coastal blue', tagline: 'Fresh sea air and focus', swatch: ['#eaf1f6', '#2f6f9e', '#fbfdff'] },
  { id: 'plum', label: 'Plum dusk', tagline: 'Deep violet and quiet focus', swatch: ['#f2edf8', '#6a4fa3', '#fdfbff'] },
  { id: 'rose', label: 'Rose bloom', tagline: 'Warm pink and soft energy', swatch: ['#f9eef0', '#c2476b', '#fffbfb'] },
  { id: 'sunset', label: 'Sunset gold', tagline: 'Golden hour glow', swatch: ['#fbf0e1', '#d2702a', '#fffdf8'] },
]

export const HERO_THEME_META: Array<{
  id: HeroTheme
  label: string
  hint: string
  swatch: string[]
  icon: string
}> = [
  { id: 'auto', label: 'Auto season', hint: 'Follows the current season', swatch: ['#86c4ec', '#e6f3ef', '#d9a76a'], icon: '🌍' },
  { id: 'spring', label: 'Spring', hint: 'Blossom and soft pink skies', swatch: ['#f8c8dc', '#fbe3ea', '#a8d5a2'], icon: '🌸' },
  { id: 'summer', label: 'Summer', hint: 'Bright blue sky and warm sun', swatch: ['#5fb8ee', '#bfe6f8', '#f6e6a8'], icon: '☀️' },
  { id: 'rain', label: 'Rain', hint: 'Monsoon clouds and falling drops', swatch: ['#4d6b85', '#7f9cb3', '#c7d9e4'], icon: '🌧️' },
  { id: 'autumn', label: 'Autumn', hint: 'Falling leaves and golden light', swatch: ['#d98a3c', '#f2c27d', '#f5e6c8'], icon: '🍂' },
  { id: 'winter', label: 'Winter', hint: 'Frost, snow and cool air', swatch: ['#cfe3f4', '#e8f3fb', '#ffffff'], icon: '❄️' },
  { id: 'diwali', label: 'Diwali', hint: 'Festival lights and glowing lamps', swatch: ['#1e1a4a', '#4b2a6b', '#ffd066'], icon: '🪔' },
  { id: 'dussehra', label: 'Dussehra', hint: 'Marigold gold and victory red', swatch: ['#7a2f2a', '#c86b3a', '#f1c27d'], icon: '🏹' },
  { id: 'halloween', label: 'Halloween', hint: 'Purple night and pumpkin glow', swatch: ['#241a33', '#4a2c4f', '#ff9a3c'], icon: '🎃' },
  { id: 'christmas', label: 'Christmas', hint: 'Festive red, pine green and snow', swatch: ['#8f1d2c', '#b8323f', '#eaf5ee'], icon: '🎄' },
]

export const BANNER_TEMPLATES: Array<{ id: BannerId; label: string; hint: string; bestFor: string }> = [
  { id: 'theme', label: 'Area default', hint: 'The signature scene built for the chosen area theme', bestFor: 'Matches the area theme' },
  { id: 'aurora', label: 'Calm night sky', hint: 'Northern lights over pine hills and a peaceful cabin', bestFor: 'Mind, Wellness, Sleep & Rest' },
  { id: 'orbit', label: 'Solar system', hint: 'Sun, planets, moons and Saturn rings in gentle orbit', bestFor: 'Education, Science, Career & Curiosity' },
  { id: 'bloom', label: 'Garden & growth', hint: 'Fresh flowers and leaves swaying in a warm breeze', bestFor: 'Health, Creative, Wellness & Growth' },
  { id: 'summit', label: 'Goal summit', hint: 'Mountain peaks, a winding trail and a flag at the top', bestFor: 'Fitness, Career, Education & Big goals' },
  { id: 'tide', label: 'Seaside waves', hint: 'Rolling ocean waves, a sailboat, buoy and warm sun', bestFor: 'Health, Wellness, Mind & Travel' },
  { id: 'fireworks', label: 'Celebration night', hint: 'Colourful bursts over a cosy town skyline', bestFor: 'Social, Milestones & Any celebration' },
  { id: 'travel', label: 'Travelling & Exploring', hint: 'Alpine lake, snow-capped peaks and a road-trip van', bestFor: 'Travel, Adventure & Exploration' },
  { id: 'stargaze', label: 'Stargazing & Astronomy', hint: 'A telescope pointed at a peaceful starry sky', bestFor: 'Education, Astrology, Travel & Mind' },
  { id: 'zodiac', label: 'Astrology & Constellations', hint: 'Rotating star wheel and zodiac constellation lines', bestFor: 'Astrology, Mind, Creative & Reflection' },
]

export const CATEGORY_TEMPLATES: Record<Theme, Template[]> = {
  education: [
    {
      title: 'Read 12 books this year',
      why: 'One book a month keeps my mind growing.',
      steps: [
        { title: 'Pick my reading list of 12 books', unit: '', target: null },
        { title: 'Read pages', unit: 'pages', target: 3000 },
        { title: 'Write a short review for each book', unit: 'reviews', target: 12 },
      ],
    },
    {
      title: 'Do a research project',
      why: 'I want to turn curiosity into real work.',
      steps: [
        { title: 'Choose a topic and a research question', unit: '', target: null },
        { title: 'Read papers and take notes', unit: 'papers', target: 10 },
        { title: 'Write the outline', unit: '', target: null },
        { title: 'Write the first draft', unit: 'words', target: 3000 },
        { title: 'Ask a mentor for feedback', unit: '', target: null },
      ],
    },
    {
      title: 'Finish an online course',
      why: 'A new skill opens new doors.',
      steps: [
        { title: 'Pick the course and plan study days', unit: '', target: null },
        { title: 'Complete lessons', unit: 'lessons', target: 20 },
        { title: 'Build a small project with what I learned', unit: '', target: null },
      ],
    },
  ],
  health: [
    {
      title: 'Sleep 7+ hours every night',
      why: 'Good sleep makes every other goal easier.',
      steps: [
        { title: 'Set a fixed bedtime', unit: '', target: null },
        { title: 'No screens 45 minutes before bed', unit: 'nights', target: 21 },
        { title: 'Track my sleep', unit: 'days', target: 30 },
      ],
    },
    {
      title: 'Drink 8 glasses of water a day',
      why: 'More water means more energy.',
      steps: [
        { title: 'Drink water every day', unit: 'days', target: 30 },
        { title: 'Keep a water bottle on my desk', unit: '', target: null },
      ],
    },
  ],
  fitness: [
    {
      title: 'Run 5K without stopping',
      why: 'I want to feel strong and proud of my body.',
      steps: [
        { title: 'Walk or jog 3 times a week', unit: 'sessions', target: 12 },
        { title: 'Run 1 km without stopping', unit: '', target: null },
        { title: 'Run 3 km without stopping', unit: '', target: null },
        { title: 'Complete a 5K run', unit: '', target: null },
      ],
    },
    {
      title: 'Get stronger with home workouts',
      why: 'Strength builds confidence.',
      steps: [
        { title: 'Do a workout', unit: 'workouts', target: 36 },
        { title: 'Hold a 60-second plank', unit: '', target: null },
        { title: 'Do 10 full push-ups', unit: '', target: null },
      ],
    },
  ],
  finance: [
    {
      title: 'Build an emergency fund',
      why: 'Savings give me freedom and calm.',
      steps: [
        { title: 'Track every expense', unit: 'days', target: 30 },
        { title: 'Set aside money each month', unit: 'months', target: 12 },
        { title: 'Open a separate savings account', unit: '', target: null },
      ],
    },
    {
      title: 'Complete 30 no-spend days',
      why: 'I want to spend on what matters, not on impulse.',
      steps: [
        { title: 'Write my shopping rules', unit: '', target: null },
        { title: 'Complete no-spend days', unit: 'days', target: 30 },
      ],
    },
  ],
  career: [
    {
      title: 'Land a better role',
      why: 'I am ready for the next step in my work.',
      steps: [
        { title: 'Update my resume and portfolio', unit: '', target: null },
        { title: 'Apply to roles', unit: 'applications', target: 20 },
        { title: 'Do mock interviews', unit: 'interviews', target: 5 },
        { title: 'Ask 3 people for feedback', unit: 'people', target: 3 },
      ],
    },
    {
      title: 'Ship a side project',
      why: 'I want to show what I can build.',
      steps: [
        { title: 'Write a one-page plan', unit: '', target: null },
        { title: 'Build the first working version', unit: '', target: null },
        { title: 'Show it to 10 people', unit: 'people', target: 10 },
      ],
    },
  ],
  mind: [
    {
      title: 'Meditate 10 minutes a day',
      why: 'A calmer mind helps me handle everything.',
      steps: [
        { title: 'Meditate', unit: 'sessions', target: 60 },
        { title: 'Write one line of gratitude', unit: 'days', target: 30 },
        { title: 'Take a 1-hour digital detox each week', unit: 'weeks', target: 8 },
      ],
    },
    {
      title: 'Read one book on focus and calm',
      why: 'I want better habits of attention.',
      steps: [
        { title: 'Choose the book', unit: '', target: null },
        { title: 'Read it and note 5 key ideas', unit: 'ideas', target: 5 },
        { title: 'Try one idea for a week', unit: '', target: null },
      ],
    },
  ],
  creative: [
    {
      title: 'Finish one creative project',
      why: 'Done is better than perfect.',
      steps: [
        { title: 'Choose the project and make a moodboard', unit: '', target: null },
        { title: 'Make rough sketches', unit: 'sketches', target: 20 },
        { title: 'Finish the final piece', unit: '', target: null },
        { title: 'Share it with the world', unit: '', target: null },
      ],
    },
    {
      title: 'Practice my craft every week',
      why: 'Small, steady practice makes real skill.',
      steps: [
        { title: 'Practice', unit: 'sessions', target: 52 },
        { title: 'Post or share work', unit: 'pieces', target: 12 },
      ],
    },
  ],
  social: [
    {
      title: 'Stay close to friends and family',
      why: 'Relationships are the best part of life.',
      steps: [
        { title: 'Call someone I care about', unit: 'calls', target: 24 },
        { title: 'Plan a meetup', unit: 'meetups', target: 6 },
        { title: 'Send birthday notes', unit: 'notes', target: 10 },
      ],
    },
    {
      title: 'Give back to my community',
      why: 'Helping others makes my year richer.',
      steps: [
        { title: 'Find a cause I care about', unit: '', target: null },
        { title: 'Give my time or skills', unit: 'days', target: 12 },
      ],
    },
  ],
  other: [
    {
      title: 'Build a habit that sticks',
      why: 'Tiny steps every day become a new me.',
      steps: [
        { title: 'Define the smallest daily step', unit: '', target: null },
        { title: 'Do the step', unit: 'days', target: 30 },
        { title: 'Review my progress each week', unit: 'weeks', target: 4 },
      ],
    },
  ],
}

const pad = (value: number) => String(value).padStart(2, '0')

export function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function toISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function yearEndISO(year = new Date().getFullYear()): string {
  return `${year}-12-31`
}

export function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000,
  )
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return (Math.round(value * 100) / 100).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })
}

export function dayOfYear(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 1)
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000) + 1
}

export function daysInYear(year = new Date().getFullYear()): number {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365
}

export type Phase = 'dawn' | 'morning' | 'afternoon' | 'dusk' | 'night'

export function phaseFor(hour: number): Phase {
  if (hour >= 5 && hour < 8) return 'dawn'
  if (hour >= 8 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 20) return 'dusk'
  return 'night'
}

/** Motivating "why does it matter" lines that fit the area and the goal title. */
export function whyIdeas(theme: Theme, title: string): string[] {
  const short = title.trim().replace(/[.!?]+$/, '')
  const goal = short ? `"${short}"` : 'this goal'
  const ideas: Record<Theme, string[]> = {
    education: [
      `Every page I finish makes ${goal} more real.`,
      'Learning today gives me choices tomorrow.',
      'I want to look back this year and know more than I did.',
    ],
    health: [
      `My body carries me through everything, so ${goal} comes first.`,
      'Good health gives me the energy to enjoy the year.',
      'Small healthy days add up to a strong year.',
    ],
    fitness: [
      `I want to feel strong and proud when I think about ${goal}.`,
      'Movement lifts my mood and my energy for the whole day.',
      'Each session is a vote for the person I am becoming.',
    ],
    finance: [
      `Money calm means I can say yes to what matters, and ${goal} gets me there.`,
      'A small cushion today means fewer worries tomorrow.',
      'I want my money to follow my plans, not my moods.',
    ],
    career: [
      `Work that grows me makes ${goal} worth the effort.`,
      'Better skills open better doors.',
      'I want to be proud of the work I put into the world.',
    ],
    mind: [
      `A calm mind makes every day lighter, and ${goal} is my way there.`,
      'I want space between what happens and how I react.',
      'Quiet moments help me hear what I really need.',
    ],
    creative: [
      `Making things keeps me curious, and ${goal} is how I do it.`,
      'I want to create more than I consume.',
      'Every small piece teaches me something new.',
    ],
    social: [
      `The people I love are worth the time, and ${goal} brings me closer to them.`,
      'Good relationships make a good life.',
      'Showing up for others also shows up for me.',
    ],
    other: [
      `This matters to me, and ${goal} is how I show it.`,
      'I want this year to look like my values.',
      'Small steps on what matters beat big plans that wait.',
    ],
  }
  return ideas[theme]
}

export function greetingFor(hour: number): string {
  if (hour < 5) return 'Still up'
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

/** Amount added or removed by one tap on a counted step. */
export function stepIncrement(step: Step): number {
  const size = Number(step.stepSize)
  if (Number.isFinite(size) && size > 0) return size
  return 1
}

/** Suggest a comfortable tap size so a big target takes about 8 taps. */
export function suggestStepSize(target: number): number {
  if (!Number.isFinite(target) || target <= 1) return 1
  const raw = target / 8
  const rounded = Math.round(raw)
  if (rounded >= 1 && Math.abs(target / rounded - Math.round(target / rounded)) < 1e-9) {
    return rounded
  }
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)))
  const nice: number[] = []
  for (const m of [1, 2, 2.5, 5, 10]) {
    for (const scale of [magnitude / 10, magnitude, magnitude * 10]) {
      const value = m * scale
      if (value > 0 && value <= target) nice.push(value)
    }
  }
  const divisors = nice.filter((v) => {
    const ratio = target / v
    return Math.abs(ratio - Math.round(ratio)) < 1e-9
  })
  const pool = divisors.length > 0 ? divisors : nice
  if (pool.length === 0) return Math.max(1, rounded)
  return pool.reduce((best, value) =>
    Math.abs(value - raw) < Math.abs(best - raw) ? value : best,
  )
}

export function stepPercent(step: Step): number {
  if (step.done) return 100
  if (step.target === null || step.target <= 0) return 0
  return Math.min(100, Math.round((step.current / step.target) * 100))
}

export type ResolutionStats = {
  steps: Step[]
  stepsTotal: number
  stepsDone: number
  percent: number
  done: boolean
  daysLeft: number
  ended: boolean
  totalDays: number
  timePercent: number
}

/**
 * Order steps the way a person moves through them. Steps that measure the same
 * unit with a number target go smallest first (52 kg, 55 kg, 60 kg), so the
 * next thing to mark is always the smallest reachable mark.
 */
export function sortStepsForDisplay<T extends Step>(allSteps: T[]): T[] {
  const sorted = [...allSteps].sort(
    (a, b) => a.position - b.position || a.createdAt - b.createdAt,
  )
  const groups = new Map<string, T[]>()
  for (const step of sorted) {
    if (step.target === null || step.target <= 0) continue
    const key = (step.unit || '').trim().toLowerCase()
    const group = groups.get(key)
    if (group) group.push(step)
    else groups.set(key, [step])
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue
    const slots = group.map((step) => sorted.indexOf(step)).sort((a, b) => a - b)
    const byTarget = [...group].sort(
      (a, b) => (a.target ?? 0) - (b.target ?? 0) || a.position - b.position,
    )
    slots.forEach((slot, index) => {
      sorted[slot] = byTarget[index]!
    })
  }
  return sorted
}

export function resolutionStats(
  resolution: Resolution,
  allSteps: Step[],
  today = todayISO(),
): ResolutionStats {
  const steps = sortStepsForDisplay(
    allSteps.filter((step) => step.resolutionId === resolution.id),
  )
  const stepsDone = steps.filter((step) => step.done).length
  const stepFraction = (step: Step) => {
    if (step.done) return 1
    if (step.target !== null && step.target > 0) {
      return Math.min(1, Math.max(0, step.current / step.target))
    }
    return 0
  }
  const done = resolution.completedAt !== null ||
    (steps.length > 0 && stepsDone === steps.length)
  const percent = done
    ? 100
    : steps.length > 0
      ? Math.round((steps.reduce((sum, step) => sum + stepFraction(step), 0) / steps.length) * 100)
      : 0
  const totalDays = Math.max(1, daysBetween(resolution.startDate, resolution.endDate) + 1)
  const elapsed = Math.min(
    totalDays,
    Math.max(0, daysBetween(resolution.startDate, today) + 1),
  )
  const ended = today > resolution.endDate
  const daysLeft = ended ? 0 : Math.max(0, daysBetween(today, resolution.endDate))
  return {
    steps,
    stepsTotal: steps.length,
    stepsDone,
    percent,
    done,
    daysLeft,
    ended,
    totalDays,
    timePercent: Math.round((elapsed / totalDays) * 100),
  }
}

export function streaks(steps: Step[], today = todayISO()): { current: number; best: number } {
  const days = [
    ...new Set(
      steps
        .filter((step) => step.doneAt)
        .map((step) => toISO(new Date(step.doneAt!))),
    ),
  ].sort()
  let current = 0
  let cursor = days.includes(today) ? today : addDaysISO(today, -1)
  while (days.includes(cursor)) {
    current++
    cursor = addDaysISO(cursor, -1)
  }
  let best = 0
  let run = 0
  let previous: string | null = null
  for (const day of days) {
    run = previous && daysBetween(previous, day) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    previous = day
  }
  return { current, best }
}

// Each finished step gives 20 XP. A step with some progress gives 5 XP.
// Each completed resolution gives 100 XP.
export function xpFrom(resolutions: Resolution[], steps: Step[]): number {
  let xp = 0
  const counted = new Set<string>()
  for (const resolution of resolutions) {
    const mine = steps.filter((step) => step.resolutionId === resolution.id)
    for (const step of mine) {
      counted.add(step.id)
      if (step.done) xp += 20
      else if (step.target !== null && step.current > 0) xp += 5
    }
    if (resolution.completedAt !== null || (mine.length > 0 && mine.every((step) => step.done)))
      xp += 100
  }
  for (const step of steps) {
    if (counted.has(step.id)) continue
    if (step.done) xp += 20
    else if (step.target !== null && step.current > 0) xp += 5
  }
  return xp
}

export type LevelInfo = {
  level: number
  xp: number
  base: number
  next: number
  toNext: number
  percent: number
}

// Level n starts at 100 * (n - 1)^2 XP.
export function levelInfo(xp: number): LevelInfo {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1
  const base = 100 * (level - 1) ** 2
  const next = 100 * level ** 2
  return {
    level,
    xp,
    base,
    next,
    toNext: next - xp,
    percent: Math.round(((xp - base) / (next - base)) * 100),
  }
}

export type BadgeStats = {
  stepsDone: number
  completed: number
  bestStreak: number
  level: number
  categories: number
}

export type BadgeLayer = {
  label: string
  value: number
  target: number
}

export type Badge = {
  id: string
  title: string
  desc: string
  target: number
  value: number
  unlocked: boolean
  /** Flame tier (streak days) that sets this league card's colour. */
  tier: number
  /** Conditioned layers that must all be satisfied to unlock this league tier. */
  layers: BadgeLayer[]
}

export function badgesFor(stats: BadgeStats): Badge[] {
  const defs: Array<{
    id: string
    title: string
    desc: string
    tier: number
    layers: BadgeLayer[]
  }> = [
    {
      id: 'first-step',
      title: 'First Step',
      desc: '5 steps · 2 areas · 2-day streak',
      tier: 1,
      layers: [
        { label: 'Steps finished', value: stats.stepsDone, target: 5 },
        { label: 'Active areas', value: stats.categories, target: 2 },
        { label: 'Best streak', value: stats.bestStreak, target: 2 },
      ],
    },
    {
      id: 'spark',
      title: 'Spark',
      desc: '12 steps · 7-day streak · Level 2',
      tier: 7,
      layers: [
        { label: 'Steps finished', value: stats.stepsDone, target: 12 },
        { label: 'Best streak', value: stats.bestStreak, target: 7 },
        { label: 'Level', value: stats.level, target: 2 },
      ],
    },
    {
      id: 'explorer',
      title: 'Explorer',
      desc: '4 areas · 1 resolution · 10-day streak',
      tier: 15,
      layers: [
        { label: 'Active areas', value: stats.categories, target: 4 },
        { label: 'Completed', value: stats.completed, target: 1 },
        { label: 'Best streak', value: stats.bestStreak, target: 10 },
      ],
    },
    {
      id: 'goal-getter',
      title: 'Goal Getter',
      desc: '2 completed · 25 steps · Level 3',
      tier: 30,
      layers: [
        { label: 'Completed', value: stats.completed, target: 2 },
        { label: 'Steps finished', value: stats.stepsDone, target: 25 },
        { label: 'Level', value: stats.level, target: 3 },
      ],
    },
    {
      id: 'week-warrior',
      title: 'Week Warrior',
      desc: '21-day streak · 40 steps · 3 completed',
      tier: 60,
      layers: [
        { label: 'Best streak', value: stats.bestStreak, target: 21 },
        { label: 'Steps finished', value: stats.stepsDone, target: 40 },
        { label: 'Completed', value: stats.completed, target: 3 },
      ],
    },
    {
      id: 'momentum',
      title: 'Momentum',
      desc: '60 steps · 5 areas · Level 5',
      tier: 90,
      layers: [
        { label: 'Steps finished', value: stats.stepsDone, target: 60 },
        { label: 'Active areas', value: stats.categories, target: 5 },
        { label: 'Level', value: stats.level, target: 5 },
      ],
    },
    {
      id: 'rising-star',
      title: 'Rising Star',
      desc: 'Level 6 · 30-day streak · 5 completed',
      tier: 120,
      layers: [
        { label: 'Level', value: stats.level, target: 6 },
        { label: 'Best streak', value: stats.bestStreak, target: 30 },
        { label: 'Completed', value: stats.completed, target: 5 },
      ],
    },
    {
      id: 'hat-trick',
      title: 'Hat Trick',
      desc: '8 completed · 90 steps · 6 areas',
      tier: 150,
      layers: [
        { label: 'Completed', value: stats.completed, target: 8 },
        { label: 'Steps finished', value: stats.stepsDone, target: 90 },
        { label: 'Active areas', value: stats.categories, target: 6 },
      ],
    },
    {
      id: 'champion',
      title: 'Champion',
      desc: 'Level 10 · 45-day streak · 120 steps',
      tier: 180,
      layers: [
        { label: 'Level', value: stats.level, target: 10 },
        { label: 'Best streak', value: stats.bestStreak, target: 45 },
        { label: 'Steps finished', value: stats.stepsDone, target: 120 },
      ],
    },
    {
      id: 'iron-will',
      title: 'Iron Will',
      desc: '60-day streak · 12 completed · Level 12',
      tier: 240,
      layers: [
        { label: 'Best streak', value: stats.bestStreak, target: 60 },
        { label: 'Completed', value: stats.completed, target: 12 },
        { label: 'Level', value: stats.level, target: 12 },
      ],
    },
    {
      id: 'unstoppable',
      title: 'Unstoppable',
      desc: '180 steps · 90-day streak · 15 completed',
      tier: 300,
      layers: [
        { label: 'Steps finished', value: stats.stepsDone, target: 180 },
        { label: 'Best streak', value: stats.bestStreak, target: 90 },
        { label: 'Completed', value: stats.completed, target: 15 },
      ],
    },
    {
      id: 'legend',
      title: 'Legend',
      desc: '20 completed · 120-day streak · Level 15',
      tier: 365,
      layers: [
        { label: 'Completed', value: stats.completed, target: 20 },
        { label: 'Best streak', value: stats.bestStreak, target: 120 },
        { label: 'Level', value: stats.level, target: 15 },
      ],
    },
  ]
  return defs.map((badge) => {
    const met = badge.layers.filter((l) => l.value >= l.target).length
    const unlocked = met === badge.layers.length
    const avgPct = Math.round(
      (badge.layers.reduce((sum, l) => sum + Math.min(1, l.value / Math.max(1, l.target)), 0) /
        badge.layers.length) *
        100,
    )
    return {
      ...badge,
      target: 100,
      value: unlocked ? 100 : avgPct,
      unlocked,
    }
  })
}
