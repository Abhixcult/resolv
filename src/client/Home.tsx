import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Category, Habit, HeroTheme, User } from '../shared/types'
import {
  HERO_THEME_META,
  THEME_META,
  dayOfYear,
  daysInYear,
  formatLongDate,
  formatNumber,
  greetingFor,
  phaseFor,
  resolutionStats,
  sortStepsForDisplay,
  stepIncrement,
  type Badge,
  type LevelInfo,
  type Template,
} from './game'
import { HeroScene, HeroThemeFX } from './HeroScene'
import {
  BreatheCard,
  ConsistencyCard,
  HabitsCard,
  LibraryCard,
  LifeBalanceCard,
  OrchardCard,
  SleepCard,
} from './BentoWidgets'
import { BadgeArt, StreakFlame, ThemeMark, ThemeScene, streakFlameTier } from './illustrations'
import { tapFeedback } from './notify'
import { ProgressTablePopover, Ring } from './Ring'
import { dateISO, isHabitDoneOn, resolutionProgress, resolutionProgressFactorRows, resolutionProgressFactors, xpEarnedOnDay, type ProgressFactorRow } from './workspace'
import { loadWeather, type Weather, type WeatherIcon } from './weather'
import type { Actions, AppData } from './store'
import { navigate } from './store'

function CalendarGlyph({ day }: { day: number }) {
  return (
    <svg className="widget-ico wi-cal" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="16.5" rx="3.2" fill="#fffdf8" stroke="#c8553d" strokeWidth="1.6" />
      <path d="M3 7.7A3.2 3.2 0 0 1 6.2 4.5h11.6A3.2 3.2 0 0 1 21 7.7v2.6H3V7.7Z" fill="#e8654f" />
      <line x1="8" y1="2.4" x2="8" y2="6.2" stroke="#8a3d1e" strokeWidth="2" strokeLinecap="round" />
      <line x1="16" y1="2.4" x2="16" y2="6.2" stroke="#8a3d1e" strokeWidth="2" strokeLinecap="round" />
      <text x="12" y="18.1" textAnchor="middle" fontSize="8.8" fontWeight="800" fontFamily="system-ui, sans-serif" fill="#2b2622">
        {day}
      </text>
    </svg>
  )
}

function ClockGlyph({ hour, minute }: { hour: number; minute: number }) {
  const minAngle = minute * 6
  const hourAngle = ((hour % 12) + minute / 60) * 30
  return (
    <svg className="widget-ico wi-clock" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#e8f4fc" stroke="#2e73b3" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="6.8" fill="#fffdf8" />
      {/* subtle hour tick dots */}
      <circle cx="12" cy="5.8" r="0.8" fill="#2e73b3" />
      <circle cx="18.2" cy="12" r="0.8" fill="#2e73b3" />
      <circle cx="12" cy="18.2" r="0.8" fill="#2e73b3" />
      <circle cx="5.8" cy="12" r="0.8" fill="#2e73b3" />
      {/* hour hand */}
      <line
        x1="12"
        y1="12"
        x2="12"
        y2="8"
        stroke="#1e4b78"
        strokeWidth="2"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 12 12)`}
      />
      {/* minute hand */}
      <line
        x1="12"
        y1="12"
        x2="12"
        y2="6.6"
        stroke="#e8654f"
        strokeWidth="1.5"
        strokeLinecap="round"
        transform={`rotate(${minAngle} 12 12)`}
      />
      <circle cx="12" cy="12" r="1.4" fill="#e8654f" />
    </svg>
  )
}

function WeatherGlyph({ icon, night = false }: { icon: WeatherIcon; night?: boolean }) {
  if (night && (icon === 'sun' || icon === 'partly'))
    return (
      <svg className="widget-ico wi-moon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M19.2 14.5A7.6 7.6 0 0 1 9.5 4.8a6.8 6.8 0 1 0 9.7 9.7Z"
          fill="#ffd970"
          stroke="#c99322"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <circle cx="16.5" cy="7.2" r="1" fill="#fff6cf" opacity="0.9" />
      </svg>
    )
  if (icon === 'sun')
    return (
      <svg className="widget-ico wi-sun" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g className="wi-sun-rays" stroke="#f0a224" strokeWidth="1.9" strokeLinecap="round">
          <path d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4M5.1 5.1l1.7 1.7M17.2 17.2l1.7 1.7M18.9 5.1l-1.7 1.7M6.8 17.2l-1.7 1.7" />
        </g>
        <circle cx="12" cy="12" r="4.6" fill="#ffd44f" stroke="#e0921a" strokeWidth="1.4" />
      </svg>
    )
  if (icon === 'partly')
    return (
      <svg className="widget-ico wi-partly" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <g className="wi-sun-rays-slow" style={{ transformOrigin: '9px 9px' }} stroke="#f0a224" strokeWidth="1.5" strokeLinecap="round">
          <path d="M9 2.6v1.8M2.6 9h1.8M4.5 4.5l1.2 1.2M13.5 4.5l-1.2 1.2" />
        </g>
        <circle cx="9" cy="9" r="3.6" fill="#ffd44f" stroke="#e0921a" strokeWidth="1.2" />
        <path
          d="M8.5 19.2h9a3.1 3.1 0 0 0 .4-6.2 4.6 4.6 0 0 0-8.8 1.1 2.6 2.6 0 0 0-.6 5.1Z"
          fill="#f2f7fc"
          stroke="#6d9cc4"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  if (icon === 'storm')
    return (
      <svg className="widget-ico wi-storm" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 14.2h10.2a3.1 3.1 0 0 0 .4-6.2 4.6 4.6 0 0 0-8.8 1.1A2.5 2.5 0 0 0 7 14.2Z" fill="#a8b8c9" stroke="#4f657d" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12.6 13.8l-2.2 4.2h2.6l-1.6 4" stroke="#f0a818" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  if (icon === 'rain')
    return (
      <svg className="widget-ico wi-rain" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 14.2h10.2a3.1 3.1 0 0 0 .4-6.2 4.6 4.6 0 0 0-8.8 1.1A2.5 2.5 0 0 0 7 14.2Z" fill="#dcebf7" stroke="#538bb8" strokeWidth="1.5" strokeLinejoin="round" />
        <g stroke="#2d8cd6" strokeWidth="1.9" strokeLinecap="round">
          <line className="wi-drop d1" x1="8.8" y1="16.4" x2="7.8" y2="19.4" />
          <line className="wi-drop d2" x1="12.8" y1="16.8" x2="11.8" y2="19.8" />
          <line className="wi-drop d3" x1="16.8" y1="16.2" x2="15.8" y2="19.2" />
        </g>
      </svg>
    )
  if (icon === 'snow')
    return (
      <svg className="widget-ico wi-snow" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 13.8h10.2a3.1 3.1 0 0 0 .4-6.2 4.6 4.6 0 0 0-8.8 1.1A2.5 2.5 0 0 0 7 13.8Z" fill="#eef5fc" stroke="#789ebd" strokeWidth="1.5" strokeLinejoin="round" />
        <circle className="wi-flake d1" cx="9" cy="17.8" r="1.2" fill="#7cb8e8" />
        <circle className="wi-flake d2" cx="13" cy="19.2" r="1.3" fill="#5da0d8" />
        <circle className="wi-flake d3" cx="16.6" cy="17.4" r="1.1" fill="#7cb8e8" />
      </svg>
    )
  return (
    <svg className="widget-ico wi-cloud" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6.8 17h10.6a3.3 3.3 0 0 0 .4-6.6 5 5 0 0 0-9.6 1.3A2.8 2.8 0 0 0 6.8 17Z" fill="#eaf1f7" stroke="#6f8da8" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.4 20.2h13.2" stroke="#8ea7bf" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  )
}

function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

function useWeather(): Weather | null {
  const [weather, setWeather] = useState<Weather | null>(null)
  useEffect(() => {
    let live = true
    void loadWeather().then((result) => {
      if (live) setWeather(result)
    })
    return () => {
      live = false
    }
  }, [])
  return weather
}

function areaProgress(
  category: Category,
  data: AppData,
): {
  resolutions: number
  percent: number
  habits: number
  habitsDone: number
  books: number
  journal: number
  finance: number
  tip: string
  tipRows: ProgressFactorRow[]
} {
  const resolutions = data.resolutions.filter((item) => item.categoryId === category.id)
  const ws = data.workspace
  const today = dateISO()
  const habits = ws.habits.filter((h) => h.categoryId === category.id)
  const books = ws.books.filter((b) => b.categoryId === category.id).length
  const journal = ws.journal.filter((j) => j.categoryId === category.id).length
  const finance = ws.finance.filter((f) => f.categoryId === category.id).length
  const rows = resolutions.map((item) => ({
    title: item.title,
    progress: resolutionProgress(item, data.steps, ws.habits, today),
    factors: resolutionProgressFactors(item, data.steps, ws.habits, today),
  }))
  const percents = rows.length === 0 ? [0] : rows.map((row) => row.progress.percent)
  const tip =
    rows.length === 0
      ? 'No resolutions in this area yet.'
      : `Area progress is the average of ${rows.length} resolution${rows.length === 1 ? '' : 's'}: ${rows
          .map((row) => `${row.title} ${row.progress.percent}% (${row.factors})`)
          .join(' · ')}`
  const tipRows: ProgressFactorRow[] =
    rows.length === 0
      ? [{ label: 'Status', progress: 'No resolutions yet' }]
      : rows.map((row) => ({
          label: row.title,
          progress: `${row.progress.percent}%`,
          done: row.progress.done,
        }))
  return {
    resolutions: resolutions.length,
    percent: Math.round(percents.reduce((sum, value) => sum + value, 0) / percents.length),
    habits: habits.length,
    habitsDone: habits.filter((h) => isHabitDoneOn(h, today)).length,
    books,
    journal,
    finance,
    tip,
    tipRows,
  }
}

/** Pick a seasonal hero when the hero theme is set to auto. */
function seasonForMonth(month: number): HeroTheme {
  if (month === 11 || month <= 1) return 'winter'
  if (month <= 4) return 'spring'
  if (month <= 7) return 'rain'
  return 'autumn'
}

export function Home({
  user,
  data,
  xp,
  level,
  streak,
  badges,
  actions,
  onNewResolution,
  onNewCategory,
  onPickResolution,
  onCelebrateHabit,
}: {
  user: User
  data: AppData
  xp: number
  level: LevelInfo
  streak: { current: number; best: number }
  badges: Badge[]
  actions: Actions
  onNewResolution: (categoryId?: string, template?: Template | null) => void
  onNewCategory: () => void
  onPickResolution: () => void
  onCelebrateHabit?: (habit: Habit) => void
}) {
  const now = useNow()
  const weather = useWeather()
  const hour = now.getHours()
  const phaseParam = new URLSearchParams(window.location.search).get('phase')
  const phase =
    phaseParam === 'dawn' || phaseParam === 'morning' || phaseParam === 'afternoon' || phaseParam === 'dusk' || phaseParam === 'night'
      ? phaseParam
      : phaseFor(hour)
  const heroThemePref = data.prefs.heroTheme ?? 'auto'
  const heroTheme: HeroTheme =
    heroThemePref === 'auto' ? seasonForMonth(now.getMonth()) : heroThemePref
  const heroThemeMeta = HERO_THEME_META.find((item) => item.id === heroTheme)
  const today = dateISO(now)
  const workspace = data.workspace
  const sleepHabit = workspace.habits.find(
    (h) => h.icon === 'sleep' || h.id === 'hab-sleep' || /\bsleep\b/i.test(h.title),
  )
  const sleepTodayHours = sleepHabit
    ? Math.min(8, sleepHabit.logs[today] ?? 0)
    : Math.min(8, workspace.sleepLogs[today] ?? 0)
  const bloomTotal = workspace.habits.length
  const bloomCount = workspace.habits.filter((h) => isHabitDoneOn(h, today)).length
  const todayXp = xpEarnedOnDay(workspace, today)
  const heroGreeting =
    phase === 'dawn' || phase === 'morning'
      ? 'Good morning'
      : phase === 'afternoon'
        ? 'Good afternoon'
        : phase === 'dusk'
          ? 'Good evening'
          : 'Good night'
  const doy = dayOfYear(now)
  const diy = daysInYear(now.getFullYear())
  const yearPercent = Math.round((doy / diy) * 100)
  const base = user.name || user.email || 'friend'
  const firstName = base.split(' ')[0]!
  const [busyId, setBusyId] = useState<string | null>(null)
  const [areaSearch, setAreaSearch] = useState('')
  const [error, setError] = useState('')
  // The hero scene follows the mouse a little for a lively parallax feel.
  function moveHero(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const mx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const my = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    event.currentTarget.style.setProperty('--hs-mx', mx.toFixed(2))
    event.currentTarget.style.setProperty('--hs-my', my.toFixed(2))
  }

  function resetHero(event: React.PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty('--hs-mx', '0')
    event.currentTarget.style.setProperty('--hs-my', '0')
  }

  // On phones the hero scene is wider than the screen. Swipe it left and right
  // to see the whole picture. The scene starts centred.
  const panRef = useRef({ pointerId: -1, startX: 0, startPan: 0, pan: 0 })

  function startPan(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') return
    if (!window.matchMedia?.('(max-width: 640px)').matches) return
    const target = event.target
    if (target instanceof Element && target.closest('button, a, input, select, textarea, [role="button"]'))
      return
    const hero = event.currentTarget
    panRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPan: panRef.current.pan,
      pan: panRef.current.pan,
    }
    hero.classList.add('is-panning')
    try {
      hero.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is optional. The pan still works without it.
    }
  }

  function movePan(event: React.PointerEvent<HTMLElement>) {
    const state = panRef.current
    if (state.pointerId !== event.pointerId) return
    const hero = event.currentTarget
    const scene = hero.querySelector<SVGElement>('.hero-scene')
    const limit = scene ? Math.max(0, (scene.getBoundingClientRect().width - hero.clientWidth) / 2) : 0
    if (limit === 0) return
    const next = Math.min(limit, Math.max(-limit, state.startPan + (event.clientX - state.startX)))
    state.pan = next
    hero.style.setProperty('--hs-pan', `${next.toFixed(1)}px`)
  }

  function endPan(event: React.PointerEvent<HTMLElement>) {
    const state = panRef.current
    if (state.pointerId !== event.pointerId) return
    state.pointerId = -1
    const hero = event.currentTarget
    hero.classList.remove('is-panning')
    try {
      hero.releasePointerCapture(event.pointerId)
    } catch {
      // Ignore when capture was not taken.
    }
  }

  const year = now.getFullYear()
  // Today shows only the areas where this year has a goal.
  const goalAreas = data.categories.filter((category) =>
    data.resolutions.some((resolution) => resolution.categoryId === category.id),
  )
  const activeResolutions = data.resolutions.filter(
    (resolution) => resolutionStats(resolution, data.steps).done === false,
  )
  const completedCount = data.resolutions.length - activeResolutions.length
  const stepsDone = data.steps.filter((step) => step.done).length
  const totalSteps = data.steps.length
  const earned = badges.filter((badge) => badge.unlocked).length

  const upNext = useMemo(() => {
    const rows: Array<{
      resolutionId: string
      resolutionTitle: string
      category: Category
      step: AppData['steps'][number]
    }> = []
    for (const resolution of data.resolutions) {
      if (data.resolutions.some((item) => item.id === resolution.id && item.completedAt !== null))
        continue
      const category = data.categories.find((item) => item.id === resolution.categoryId)
      if (!category) continue
      const mine = sortStepsForDisplay(
        data.steps.filter((step) => step.resolutionId === resolution.id && !step.done),
      )
      if (mine.length === 0) continue
      if (data.steps.some((step) => step.resolutionId === resolution.id && step.done)) {
        // Started resolutions first: suggest the next unfinished step.
        rows.push({ resolutionId: resolution.id, resolutionTitle: resolution.title, category, step: mine[0]! })
      }
    }
    const started = new Set(rows.map((row) => row.resolutionId))
    for (const resolution of data.resolutions) {
      if (started.has(resolution.id) || resolution.completedAt !== null) continue
      const category = data.categories.find((item) => item.id === resolution.categoryId)
      if (!category) continue
      const mine = sortStepsForDisplay(
        data.steps.filter((step) => step.resolutionId === resolution.id && !step.done),
      )
      if (mine.length > 0)
        rows.push({ resolutionId: resolution.id, resolutionTitle: resolution.title, category, step: mine[0]! })
    }
    return rows.slice(0, 5)
  }, [data])

  async function completeStep(stepId: string) {
    if (busyId) return
    setBusyId(stepId)
    setError('')
    try {
      await actions.setStepDone(stepId, true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the step.')
    } finally {
      setBusyId(null)
    }
  }

  async function addOne(stepId: string) {
    if (busyId) return
    setBusyId(stepId)
    setError('')
    try {
      const step = data.steps.find((item) => item.id === stepId)
      await actions.logStep(stepId, step ? stepIncrement(step) : 1)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save progress.')
    } finally {
      setBusyId(null)
    }
  }

  async function subtractOne(stepId: string) {
    if (busyId) return
    setBusyId(stepId)
    setError('')
    try {
      const step = data.steps.find((item) => item.id === stepId)
      await actions.logStep(stepId, step ? -stepIncrement(step) : -1)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not undo progress.')
    } finally {
      setBusyId(null)
    }
  }

  async function reopenStep(stepId: string) {
    if (busyId) return
    setBusyId(stepId)
    setError('')
    try {
      await actions.setStepDone(stepId, false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not undo the step.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page home">
      <section className="hero" data-tour="hero" data-phase={phase} data-hero-theme={heroTheme}
        onPointerMove={moveHero}
        onPointerLeave={resetHero}
      >
        <HeroScene phase={phase} bloomCount={bloomCount} bloomTotal={bloomTotal} theme={heroTheme} weather={weather?.icon} />
        <HeroThemeFX theme={heroTheme} />
        <div className="hero-content">
          <div className="hero-chips">
            <span className="glass-chip widget-chip">
              <CalendarGlyph day={now.getDate()} />
              {formatLongDate(now)}
            </span>
            <span className="glass-chip widget-chip">
              <ClockGlyph hour={now.getHours()} minute={now.getMinutes()} />
              {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="glass-chip widget-chip">
              <WeatherGlyph icon={weather?.icon ?? (phase === 'night' ? 'partly' : 'sun')} night={phase === 'night'} />
              {weather
                ? `${weather.temp}°C · ${weather.label}${weather.city ? ` · ${weather.city}` : ''}`
                : 'Weather needs your location'}
            </span>
            {heroThemeMeta && (
              <button
                type="button"
                className="glass-chip widget-chip hero-theme-chip"
                title="Change the hero banner"
                onClick={() => {
                  navigate('/settings')
                  window.setTimeout(() => {
                    window.dispatchEvent(
                      new CustomEvent('resolv-tour-settings-tab', { detail: 'look' }),
                    )
                  }, 220)
                }}
              >
                {heroThemeMeta.icon} {heroThemeMeta.label} · Change
              </button>
            )}
          </div>
          <h1>
            {heroGreeting}, <em>{firstName}</em>.
          </h1>
          <p className="hero-sub">
            Day {doy} of {diy}. {bloomCount} of {bloomTotal} in bloom.{' '}
            {data.resolutions.length === 0
              ? 'What will you make of this year?'
              : `${activeResolutions.length} resolution${activeResolutions.length === 1 ? '' : 's'} in motion, ${completedCount} complete.`}
          </p>
          <div className="hero-actions">
            <button className="primary big" onClick={onPickResolution}>
              Add resolution
            </button>
            <button
              className="glass-btn"
              onClick={() => document.getElementById('areas')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Explore your areas
            </button>
          </div>
        </div>
        <div className="hero-right-col">
          <div className="hero-top-pills">
            <span className="glass-chip">
              <StreakFlame streak={streak.current} size={14} /> {streak.current} days
            </span>
            <span className="glass-chip">⚡ {todayXp} XP today</span>
          </div>
          <div className="hero-dial glass">
            <Ring percent={yearPercent} color="#ffffff" track="rgba(255,255,255,0.22)" size={96} stroke={8}>
              <div className="year-dial-label">
                <span>DAY</span>
                <strong>{doy}</strong>
                <small>of {diy}</small>
              </div>
            </Ring>
            <span className="year-dial-caption">{yearPercent}% of {now.getFullYear()} is behind you</span>
          </div>
        </div>
      </section>

      <section className="tiles" data-tour="tiles" aria-label="Your progress">
        <div className="tile tile-level">
          <Ring percent={level.percent} color="var(--accent-deep, #7355ad)" size={66} stroke={7}>
            <div className="ring-label">
              <span>LVL</span>
              <strong>{level.level}</strong>
            </div>
          </Ring>
          <div className="tile-text">
            <strong>Level {level.level}</strong>
            <span>{level.toNext} XP to reach level {level.level + 1}</span>
            <div className="bar">
              <i style={{ width: `${level.percent}%`, background: 'linear-gradient(90deg,#8b6fd4,#7355ad)' }} />
            </div>
            <small>{formatNumber(xp)} XP total</small>
          </div>
        </div>
        <div className="tile tile-streak">
          <span className="tile-art flame" aria-hidden="true">
            <StreakFlame streak={streak.current} size={36} />
          </span>
          <div className="tile-text">
            <strong>{streak.current} day{streak.current === 1 ? '' : 's'}</strong>
            <span>Current streak</span>
            <small>Best: {streak.best} day{streak.best === 1 ? '' : 's'}</small>
          </div>
        </div>
        <div className="tile tile-done">
          <span className="tile-art" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#1d7a61" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" fill="#cdeee7" />
              <path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11" />
              <path d="M12 13v4M8.5 20h7M10 17h4v3h-4z" />
            </svg>
          </span>
          <div className="tile-text">
            <strong>{data.resolutions.length}</strong>
            <span>Resolutions set</span>
            <small>
              {completedCount} complete · {activeResolutions.length} in progress
            </small>
          </div>
        </div>
        <div className="tile tile-steps">
          <span className="tile-art" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#153f69" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" fill="#cfe4f6" />
              <path d="M8 12.3l2.6 2.6L16.2 9" />
            </svg>
          </span>
          <div className="tile-text">
            <strong>{stepsDone} of {totalSteps}</strong>
            <span>Steps achieved</span>
            <small>
              {Math.max(0, totalSteps - stepsDone)} to go · {formatNumber(xp)} XP so far
            </small>
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <section id="areas" className="section" data-tour="areas">
        <div className="section-head">
          <div>
            <h2>
              Your <span className="year-pill">{year}</span> resolutions
            </h2>
            <p>Only the areas where you set a goal in {year}. Each one has its own page and artwork.</p>
          </div>
          <div className="area-head-actions">
            <button className="primary" onClick={onPickResolution}>
              Add resolution
            </button>
            <button className="ghost" onClick={onNewCategory}>
              New area
            </button>
          </div>
        </div>
        {goalAreas.length === 0 ? (
                      <div className="mini-empty area-empty">
            <p>
              No resolutions in {year} yet. Pick an area and set your first goal. You can also create
              a new area if none fits.
            </p>
            <div className="area-empty-actions">
              <button className="primary" onClick={onPickResolution}>
                Add your first resolution
              </button>
              <button className="ghost" onClick={onNewCategory}>
                New area
              </button>
            </div>
          </div>
        ) : (
          <>
          {goalAreas.length > 4 && (
            <div className="list-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={areaSearch}
                onChange={(e) => setAreaSearch(e.target.value)}
                placeholder="Search areas…"
                aria-label="Search areas"
              />
            </div>
          )}
          <div className="area-grid">
            {goalAreas
              .filter((category) =>
                !areaSearch.trim() ||
                category.name.toLowerCase().includes(areaSearch.trim().toLowerCase()),
              )
              .map((category) => {
              const info = areaProgress(category, data)
              return (
                <a
                  key={category.id}
                  href={`#/c/${category.id}`}
                  className="area-card"
                  data-theme={category.theme}
                >
                  <span className="area-art" aria-hidden="true">
                    <ThemeScene theme={category.theme} banner={category.banner} name={category.name} />
                  </span>
                  <span className="area-badge">
                    <ThemeMark theme={category.theme} size={26} />
                  </span>
                  <div className="area-text">
                    <strong>{category.name}</strong>
                    <small>
                      {info.resolutions} goal{info.resolutions === 1 ? '' : 's'} in {year} ·{' '}
                      {info.percent}% done
                    </small>
                  </div>
                  <div
                    className="area-bar progress-tip"
                    tabIndex={0}
                    aria-label={info.tip}
                  >
                    <i style={{ width: `${info.percent}%` }} />
                    <ProgressTablePopover rows={info.tipRows} />
                  </div>
                  <div className="area-foot">
                    {(info.habits > 0 || info.books > 0 || info.journal > 0 || info.finance > 0) && (
                      <div className="area-links-mini" aria-label="Linked items">
                        {info.habits > 0 && (
                          <span title={`Habits: ${info.habitsDone} of ${info.habits} done today`}>
                            🔥 {info.habitsDone}/{info.habits}
                          </span>
                        )}
                        {info.books > 0 && <span title={`Books: ${info.books}`}>📚 {info.books}</span>}
                        {info.journal > 0 && <span title={`Journal entries: ${info.journal}`}>📓 {info.journal}</span>}
                        {info.finance > 0 && <span title={`Money entries: ${info.finance}`}>💰 {info.finance}</span>}
                      </div>
                    )}
                    <span className="area-go">
                      <span>Open</span>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m9 6 6 6-6 6" />
                      </svg>
                    </span>
                  </div>
                </a>
              )
            })}
          </div>
          </>
        )}
      </section>

      <div className="bento-dashboard" data-tour="bento">
        <div className="section-head" style={{ marginBottom: -4 }}>
          <div>
            <h2>Habits &amp; daily rhythm</h2>
            <p>One-time tasks and habits that power your {year} resolutions.</p>
          </div>
        </div>
        <div className="bento-row-habits">
          <HabitsCard
            habits={workspace.habits}
            resolutions={data.resolutions}
            categories={data.categories}
            steps={data.steps}
            today={today}
            appTheme={data.prefs.appTheme}
            onUpdateHabits={(habits) => {
              const hadSleep = workspace.habits.some(
                (h) => h.icon === 'sleep' || h.id === 'hab-sleep' || /\bsleep\b/i.test(h.title),
              )
              const sHabit = habits.find(
                (h) => h.icon === 'sleep' || h.id === 'hab-sleep' || /\bsleep\b/i.test(h.title),
              )
              let nextSleepLogs = workspace.sleepLogs
              if (sHabit) {
                nextSleepLogs = { ...workspace.sleepLogs, [today]: Math.min(8, sHabit.logs[today] ?? 0) }
              } else if (hadSleep) {
                const { [today]: _cleared, ...rest } = workspace.sleepLogs
                nextSleepLogs = rest
              }
              void actions.saveWorkspace({ ...workspace, habits, sleepLogs: nextSleepLogs })
            }}
            onHabitComplete={(habit) => onCelebrateHabit?.(habit)}
          />
        </div>

        {data.resolutions.length > 0 && (
          <section className="res-dash-section" aria-label="Resolutions progress">
            <div className="section-head" style={{ marginBottom: 4 }}>
              <div>
                <h2>Resolutions</h2>
                <p>Progress on your {year} goals.</p>
              </div>
              <a href="#/resolutions" className="muted link">View all →</a>
            </div>
            <div className="res-dash-grid">
              {data.resolutions.slice(0, 6).map((res) => {
                const cat = data.categories.find((c) => c.id === res.categoryId)
                const meta = THEME_META[cat?.theme ?? 'other']
                const progress = resolutionProgress(res, data.steps, workspace.habits, today)
                const factors = resolutionProgressFactors(res, data.steps, workspace.habits, today)
                const factorRows = resolutionProgressFactorRows(res, data.steps, workspace.habits, today)
                const orderedSteps = sortStepsForDisplay(
                  data.steps.filter((s) => s.resolutionId === res.id),
                )
                const nextStep = orderedSteps.find((s) => !s.done)
                const lastDone = [...orderedSteps].reverse().find((s) => s.done)
                const undoStep =
                  nextStep && nextStep.target !== null && nextStep.current > 0
                    ? nextStep
                    : lastDone
                const nextInc = nextStep ? stepIncrement(nextStep) : 1
                const undoInc = undoStep ? stepIncrement(undoStep) : 1
                return (
                  <div
                    key={res.id}
                    className="bento-card res-dash-card"
                    data-theme={cat?.theme ?? 'other'}
                    style={
                      {
                        ['--tone' as string]: meta.accent,
                        ['--tone-soft' as string]: meta.soft,
                        ['--tone-deep' as string]: meta.deep,
                      } as CSSProperties
                    }
                  >
                    <div className="res-dash-top">
                      <span className="goal-meta-pill" style={{ color: meta.deep, background: meta.soft }}>
                        {cat?.name ?? 'Goal'}
                      </span>
                      <Ring percent={progress.percent} color={meta.accent} track="var(--line)" size={44} stroke={5} tip={factors} rows={factorRows}>
                        <small style={{ fontSize: 10, fontWeight: 700 }}>{progress.percent}%</small>
                      </Ring>
                    </div>
                    <a href={`#/c/${res.categoryId}`} className="res-dash-title">{res.title}</a>
                    <div className="bar progress-tip" tabIndex={0} aria-label={factors}>
                      <i style={{ width: `${progress.percent}%`, background: meta.accent }} />
                      <ProgressTablePopover rows={factorRows} />
                    </div>
                    {progress.stepsTotal === 0 && progress.linkedHabits.length > 0 && (
                      <small className="res-dash-habit">
                        From habit: {progress.habitPercent ?? 0}% · {progress.linkedHabits[0]!.title}
                      </small>
                    )}
                    <div className="res-dash-foot">
                      <small className="muted">{progress.stepsDone}/{progress.stepsTotal} steps</small>
                      <span className="res-dash-actions">
                        {undoStep && (
                          <button
                            type="button"
                            className="quick undo-quick"
                            disabled={busyId !== null}
                            title={
                              undoStep.target !== null
                                ? `Take back ${formatNumber(undoInc)} ${undoStep.unit}`
                                : 'Undo this step'
                            }
                            onClick={() =>
                              undoStep.target !== null
                                ? void subtractOne(undoStep.id)
                                : void reopenStep(undoStep.id)
                            }
                          >
                            {undoStep.target !== null ? `−${formatNumber(undoInc)} ${undoStep.unit}` : 'Undo'}
                          </button>
                        )}
                        {nextStep && (
                          <button
                            type="button"
                            className="quick"
                            disabled={busyId !== null}
                            onClick={() =>
                              nextStep.target !== null
                                ? void addOne(nextStep.id)
                                : void completeStep(nextStep.id)
                            }
                          >
                            {nextStep.target !== null ? `+${formatNumber(nextInc)} ${nextStep.unit}` : 'Done'}
                          </button>
                        )}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        <div className="bento-row-lib-sleep">
          <LibraryCard
            books={workspace.books}
            readingGoal={data.prefs.readingGoalYear ?? 24}
            categories={data.categories}
          />
          <SleepCard
            sleepLogs={workspace.sleepLogs}
            today={today}
            todayHours={sleepTodayHours}
            onSetSleep={(hours) => {
              const clamped = Math.max(0, Math.min(8, hours))
              const hasSleep = workspace.habits.some(
                (h) => h.icon === 'sleep' || h.id === 'hab-sleep' || /\bsleep\b/i.test(h.title),
              )
              const habits = hasSleep
                ? workspace.habits.map((h) =>
                    h.icon === 'sleep' || h.id === 'hab-sleep' || /\bsleep\b/i.test(h.title)
                      ? {
                          ...h,
                          icon: 'sleep' as const,
                          target: Math.min(8, Math.max(1, h.target)),
                          logs: { ...h.logs, [today]: clamped },
                        }
                      : h,
                  )
                : [
                    ...workspace.habits,
                    {
                      id: 'hab-sleep',
                      title: 'Sleep peacefully',
                      icon: 'sleep' as const,
                      pillar: 'body' as const,
                      cadence: 'daily' as const,
                      target: 8,
                      unit: 'hours',
                      color: 'lavender' as const,
                      xp: 10,
                      flower: 'lavender' as const,
                      logs: { [today]: clamped },
                      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
                      createdAt: Date.now(),
                    },
                  ]
              void actions.saveWorkspace({
                ...workspace,
                habits,
                sleepLogs: { ...workspace.sleepLogs, [today]: clamped },
              })
            }}
          />
        </div>

        <div className="bento-row-three">
          <OrchardCard
            level={level}
            streak={streak.current}
            freezes={data.prefs.streakFreezes ?? 2}
            todayXp={todayXp}
          />
          <BreatheCard
            onCompleteSession={(minutes) => {
              const prevBonus = workspace.xpBonusLogs[today] ?? 0
              const habits = workspace.habits.map((h) =>
                h.icon === 'meditation' || h.id === 'hab-meditate'
                  ? { ...h, logs: { ...h.logs, [today]: (h.logs[today] ?? 0) + minutes } }
                  : h,
              )
              void actions.saveWorkspace({
                ...workspace,
                habits,
                breatheSessions: [
                  ...workspace.breatheSessions,
                  { date: today, minutes, at: Date.now() },
                ],
                xpBonusLogs: { ...workspace.xpBonusLogs, [today]: prevBonus + minutes * 10 },
              })
            }}
          />
          <LifeBalanceCard
            workspace={workspace}
            today={today}
            categories={data.categories}
            resolutions={data.resolutions}
            steps={data.steps}
          />
        </div>

        <ConsistencyCard workspace={workspace} today={today} />
      </div>

      <section className="two-col">
        <div className="card upnext" data-tour="upnext">
          <div className="card-head">
            <h2>Up next</h2>
            <span className="muted">One small step today</span>
          </div>
          {upNext.length === 0 ? (
            <div className="mini-empty">
              <p>
                {data.resolutions.length === 0
                  ? 'No resolutions yet. Pick an area and set your first one.'
                  : 'All steps are done. Add a new resolution or a new step to keep going.'}
              </p>
            </div>
          ) : (
            <ul className="upnext-list">
              {upNext.map(({ step, resolutionTitle, category }) => (
                <li key={step.id} data-theme={category.theme}>
                  <span className="upnext-mark">
                    <ThemeMark theme={category.theme} size={18} />
                  </span>
                  <div className="upnext-text">
                    <strong>{step.title}</strong>
                    <small>
                      {resolutionTitle} · {category.name}
                      {step.target !== null
                        ? ` · ${formatNumber(step.current)}/${formatNumber(step.target)} ${step.unit}`
                        : ''}
                    </small>
                  </div>
                  {step.target !== null ? (
                    <span className="upnext-actions">
                      {step.current > 0 && (
                        <button
                          type="button"
                          className="quick undo-quick"
                          disabled={busyId === step.id}
                          aria-label={`Take back ${formatNumber(stepIncrement(step))} ${step.unit} from ${step.title}`}
                          onClick={() => void subtractOne(step.id)}
                        >
                          −{formatNumber(stepIncrement(step))} {step.unit}
                        </button>
                      )}
                      <button
                        type="button"
                        className="quick"
                        disabled={busyId === step.id}
                        onClick={() => void addOne(step.id)}
                      >
                        +{formatNumber(stepIncrement(step))} {step.unit}
                      </button>
                    </span>
                  ) : (
                    <button
                      className="check-btn"
                      disabled={busyId === step.id}
                      aria-label={`Complete step: ${step.title}`}
                      onClick={() => void completeStep(step.id)}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card badges-mini">
          <div className="card-head">
            <h2>League</h2>
            <a href="#/awards" className="muted link">
              {earned} of {badges.length} unlocked →
            </a>
          </div>
          <div className="badge-mini-grid">
            {badges.map((badge) => {
              const tier = streakFlameTier(badge.tier)
              return (
              <a
                key={badge.id}
                href="#/awards"
                className={`badge-mini ${badge.unlocked ? '' : 'locked'}`}
                style={{
                  ['--lg' as string]: tier.mid,
                  ['--lg-soft' as string]: tier.from,
                  ['--lg-deep' as string]: tier.to,
                }}
                title={`${badge.title}: ${badge.desc}`}
              >
                <span className="badge-art">
                  <BadgeArt id={badge.id} unlocked={badge.unlocked} />
                </span>
                <small>{badge.title}</small>
              </a>
              )
            })}
          </div>
          <p className="muted small-note">
            Finish steps, keep streaks and complete resolutions to unlock them all.
          </p>
        </div>
      </section>


    </div>
  )
}
