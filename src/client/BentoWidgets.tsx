import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  Book,
  CalendarEvent,
  DailyTask,
  Habit,
  HabitColor,
  HabitIcon,
  LifePillar,
  Prefs,
  WorkspaceData,
} from '../shared/types'
import type { LevelInfo } from './game'
import { navigate } from './store'
import {
  addDaysISO,
  consistencyGrid,
  dateISO,
  habitStreak,
  habitValueOn,
  isHabitDoneOn,
  lifeBalanceStats,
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

function CardFlower({ flower, done }: { flower: Habit['flower']; done: boolean }) {
  const petal = FLOWER_COLORS[flower]
  if (!done) {
    return (
      <svg className="hab-flower" width="28" height="36" viewBox="0 0 28 36" aria-hidden="true">
        <path d="M14 34 V20" stroke="#4d8a45" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="9.5" cy="25" rx="4.5" ry="2.1" fill="#68ab5a" transform="rotate(-28 9.5 25)" />
        <ellipse cx="18.5" cy="22" rx="4.2" ry="2" fill="#7bbc69" transform="rotate(26 18.5 22)" />
        <circle cx="14" cy="18" r="2.6" fill="#d97f66" />
      </svg>
    )
  }
  return (
    <svg className="hab-flower bloomed" width="32" height="44" viewBox="0 0 32 44" aria-hidden="true">
      <path d="M16 42 V18" stroke="#4d8a45" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="11" cy="31" rx="5" ry="2.2" fill="#68ab5a" transform="rotate(-28 11 31)" />
      <ellipse cx="21" cy="27" rx="4.8" ry="2.1" fill="#7bbc69" transform="rotate(26 21 27)" />
      <g transform="translate(16 14)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} cx="0" cy="-6" rx="3.4" ry="5.6" fill={petal} transform={`rotate(${deg})`} />
        ))}
        <circle r="3.4" fill="#ffd45e" />
      </g>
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

export function HabitsCard({
  habits,
  today,
  onUpdateHabits,
}: {
  habits: Habit[]
  today: string
  onUpdateHabits: (next: Habit[]) => void
}) {
  const [xpPop, setXpPop] = useState<{ id: string; xp: number } | null>(null)
  const [timerId, setTimerId] = useState<string | null>(null)
  const [timerSecs, setTimerSecs] = useState(0)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newTarget, setNewTarget] = useState('1')
  const [newUnit, setNewUnit] = useState('')
  const [newPillar, setNewPillar] = useState<LifePillar>('body')
  const [newCadence, setNewCadence] = useState<'daily' | 'weekly'>('daily')
  const [newColor, setNewColor] = useState<HabitColor>('sage')

  useEffect(() => {
    if (!timerId) return
    const t = setInterval(() => setTimerSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [timerId])

  const doneCount = habits.filter((h) => isHabitDoneOn(h, today)).length

  function triggerPop(id: string, xp: number) {
    setXpPop({ id, xp })
    setTimeout(() => setXpPop((cur) => (cur?.id === id ? null : cur)), 1400)
  }

  function advanceHabit(habit: Habit) {
    const cur = habit.logs[today] ?? 0
    const wasDone = isHabitDoneOn(habit, today)
    let nextVal = cur
    if (habit.target <= 1) {
      nextVal = wasDone ? 0 : 1
    } else if (habit.unit === 'glasses' || habit.unit === 'hours') {
      nextVal = Math.min(habit.target, cur + 1)
    } else if (habit.unit === 'pages') {
      nextVal = Math.min(habit.target, cur + 5)
    } else if (habit.unit === 'steps') {
      nextVal = Math.min(habit.target, cur + 2000)
    } else if (habit.unit === 'm') {
      nextVal = Math.min(habit.target, cur + 15)
    } else {
      nextVal = habit.target
    }
    const nextHabits = habits.map((h) =>
      h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h,
    )
    onUpdateHabits(nextHabits)
    if (!wasDone && nextVal >= habit.target) {
      triggerPop(habit.id, habit.xp)
    }
  }

  function completeHabitNow(habit: Habit) {
    const wasDone = isHabitDoneOn(habit, today)
    const nextVal = wasDone ? 0 : habit.target
    onUpdateHabits(
      habits.map((h) => (h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h)),
    )
    if (!wasDone) triggerPop(habit.id, habit.xp)
  }

  function toggleTimer(habit: Habit) {
    if (timerId === habit.id) {
      const mins = Math.max(1, Math.round(timerSecs / 60))
      const cur = habit.logs[today] ?? 0
      const nextVal = habit.unit === 'm' ? cur + mins : habit.target
      const wasDone = isHabitDoneOn(habit, today)
      onUpdateHabits(
        habits.map((h) => (h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h)),
      )
      if (!wasDone && nextVal >= habit.target) triggerPop(habit.id, habit.xp)
      setTimerId(null)
      setTimerSecs(0)
    } else {
      setTimerId(habit.id)
      setTimerSecs(0)
    }
  }

  function addHabit(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    const target = Math.max(1, Number(newTarget) || 1)
    const flowers: Habit['flower'][] = ['daisy', 'cosmos', 'tulip', 'lavender', 'poppy', 'sunflower']
    const next: Habit = {
      id: `hab-${Date.now()}`,
      title: newTitle.trim(),
      icon: newPillar === 'mind' ? 'meditation' : newPillar === 'life' ? 'work' : 'fitness',
      pillar: newPillar,
      cadence: newCadence,
      target,
      unit: newUnit.trim(),
      color: newColor,
      xp: 15,
      flower: flowers[habits.length % flowers.length]!,
      logs: {},
      createdAt: Date.now(),
    }
    onUpdateHabits([...habits, next])
    setNewTitle('')
    setNewTarget('1')
    setNewUnit('')
    setShowAdd(false)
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
            {habits.map((h) => {
              const done = isHabitDoneOn(h, today)
              return (
                <span
                  key={h.id}
                  className={`hab-node ${done ? 'done' : ''}`}
                  style={{ ['--petal' as string]: FLOWER_COLORS[h.flower] }}
                  title={`${h.title}: ${done ? 'Done' : 'Not yet'}`}
                />
              )
            })}
          </div>
          <button type="button" className="icon-circle-btn" onClick={() => setShowAdd((v) => !v)} aria-label="Add habit" title="Add habit">
            +
          </button>
        </div>
      </div>

      {showAdd && (
        <form className="hab-add-form" onSubmit={addHabit}>
          <input
            type="text"
            placeholder="Habit name (e.g. Stretch, Read)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />
          <input
            type="number"
            min={1}
            placeholder="Target"
            value={newTarget}
            onChange={(e) => setNewTarget(e.target.value)}
            style={{ width: 76 }}
          />
          <input
            type="text"
            placeholder="Unit (m, pages)"
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
            style={{ width: 110 }}
          />
          <select value={newPillar} onChange={(e) => setNewPillar(e.target.value as LifePillar)}>
            <option value="body">Body</option>
            <option value="mind">Mind</option>
            <option value="life">Life</option>
          </select>
          <select value={newCadence} onChange={(e) => setNewCadence(e.target.value as 'daily' | 'weekly')}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <select value={newColor} onChange={(e) => setNewColor(e.target.value as HabitColor)}>
            {COLOR_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <button type="submit" className="primary small">Add</button>
          <button type="button" className="ghost small" onClick={() => setShowAdd(false)}>Cancel</button>
        </form>
      )}

      <div className="hab-grid">
        {habits.map((habit) => {
          const val = habitValueOn(habit, today)
          const done = val >= habit.target
          const pct = Math.min(100, Math.round((val / Math.max(1, habit.target)) * 100))
          const streak = habitStreak(habit, today)
          const isTimed = habit.unit === 'm'
          const timing = timerId === habit.id
          return (
            <div
              key={habit.id}
              className={`hab-card tone-${habit.color} ${done ? 'is-done' : ''}`}
              onClick={() => advanceHabit(habit)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  advanceHabit(habit)
                }
              }}
            >
              {!done && pct > 0 && (
                <div className="hab-liquid" style={{ height: `${Math.max(24, pct * 0.72)}%` }} aria-hidden="true">
                  <svg viewBox="0 0 200 24" preserveAspectRatio="none" className="hab-wave">
                    <path d="M0 12 Q 25 2 50 12 T 100 12 T 150 12 T 200 12 L 200 24 L 0 24 Z" fill="currentColor" />
                  </svg>
                </div>
              )}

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
                    className="hab-more"
                    onClick={() => setMenuId(menuId === habit.id ? null : habit.id)}
                    aria-label="Habit options"
                  >
                    ···
                  </button>
                  {menuId === habit.id && (
                    <div className="hab-menu">
                      <button type="button" onClick={() => { completeHabitNow(habit); setMenuId(null) }}>
                        {done ? 'Reset today' : 'Mark done'}
                      </button>
                      <button
                        type="button"
                        className="danger-text"
                        onClick={() => {
                          onUpdateHabits(habits.filter((h) => h.id !== habit.id))
                          setMenuId(null)
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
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
                      : formatHabitValue(habit, val)}
                  </small>
                </div>
                <CardFlower flower={habit.flower} done={done} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function HydrationCard({
  habits,
  today,
  prefs,
  onUpdateHabits,
  onSavePrefs,
}: {
  habits: Habit[]
  today: string
  prefs: Prefs
  onUpdateHabits: (next: Habit[]) => void
  onSavePrefs: (next: Prefs) => void
}) {
  const [pouring, setPouring] = useState(false)
  const waterHabit = habits.find((h) => h.icon === 'water' || h.id === 'hab-water')
  const goal = waterHabit?.target ?? prefs.waterGoalGlasses ?? 8
  const current = waterHabit ? (waterHabit.logs[today] ?? 0) : 0
  const glassMl = prefs.waterGlassMl ?? 250
  const pct = Math.min(100, Math.round((current / Math.max(1, goal)) * 100))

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
    setPouring(true)
    setWater(current + 1)
    setTimeout(() => setPouring(false), 900)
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
        <svg className="water-pitcher" width="68" height="68" viewBox="0 0 80 80" aria-hidden="true">
          <path d="M22 22 L52 22 L48 60 Q47 64 42 64 L30 64 Q25 64 24 60 Z" fill="#dcebf7" stroke="#7aaad4" strokeWidth="2.2" />
          <path d="M52 28 C64 28 64 48 50 48" fill="none" stroke="#7aaad4" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 38 L50 38 L48 60 Q47 63 42 63 L30 63 Q25 63 24 60 Z" fill="#639cd0" opacity="0.7" />
        </svg>

        <svg className="water-glass-svg" viewBox="0 0 180 200" aria-hidden="true">
          <defs>
            <clipPath id="glass-clip">
              <path d="M36 26 L144 26 L130 182 Q128 188 120 188 L60 188 Q52 188 50 182 Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#glass-clip)">
            <rect x="30" y="20" width="120" height="175" fill="#f3f7fb" />
            <g style={{ transform: `translateY(${162 - pct * 1.48}px)`, transition: 'transform 0.55s cubic-bezier(.22,.9,.32,1)' }}>
              <path d="M20 8 Q 55 0 90 8 T 160 8 L 160 200 L 20 200 Z" fill="#629ad0" opacity="0.88" />
              <rect x="48" y="10" width="22" height="20" rx="5" fill="#cde4f7" opacity="0.78" transform="rotate(-8 59 20)" />
              <rect x="78" y="8" width="22" height="20" rx="5" fill="#d9ecfa" opacity="0.84" transform="rotate(6 89 18)" />
              <rect x="106" y="11" width="20" height="18" rx="5" fill="#cde4f7" opacity="0.75" transform="rotate(-5 116 20)" />
            </g>
            {pouring && (
              <rect x="86" y="0" width="7" height="145" rx="3" fill="#7ab5e8" opacity="0.75" className="water-stream" />
            )}
          </g>
          <path d="M36 26 L144 26 L130 182 Q128 188 120 188 L60 188 Q52 188 50 182 Z" fill="none" stroke="#9db2c6" strokeWidth="2.4" />
          {[55, 80, 105, 130, 155].map((y, i) => (
            <line key={y} x1={i % 2 === 0 ? 114 : 120} y1={y} x2="128" y2={y} stroke="#8ba3b8" strokeWidth="1.6" strokeLinecap="round" />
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
        <button type="button" className="water-pour-btn" onClick={pour}>
          + Pour a glass
        </button>
      </div>
    </section>
  )
}

export function TasksTimelineCard({
  tasks,
  events,
  today,
  onUpdateTasks,
}: {
  tasks: DailyTask[]
  events: CalendarEvent[]
  today: string
  onUpdateTasks: (next: DailyTask[]) => void
}) {
  const [draft, setDraft] = useState('')
  const todayTasks = tasks.filter((t) => t.date === today)
  const todayEvents = events
    .filter((e) => e.date === today && !e.allDay && e.startTime)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const startMin = 8 * 60
  const endMin = 22 * 60
  const nowPct = Math.max(0, Math.min(100, ((nowMinutes - startMin) / (endMin - startMin)) * 100))

  function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    onUpdateTasks([
      ...tasks,
      { id: `task-${Date.now()}`, title: draft.trim(), date: today, done: false },
    ])
    setDraft('')
  }

  return (
    <section className="bento-row-two">
      <div className="bento-card bento-tasks">
        <div className="bento-head">
          <div>
            <h2>Today&apos;s tasks</h2>
            <span className="bento-sub">{todayTasks.filter((t) => t.done).length} of {todayTasks.length} complete</span>
          </div>
        </div>
        <ul className="task-quick-list">
          {todayTasks.map((task, idx) => (
            <li key={task.id} className={task.done ? 'done' : ''}>
              <button
                type="button"
                className="task-check"
                onClick={() =>
                  onUpdateTasks(tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))
                }
                aria-label={task.done ? 'Uncheck task' : 'Complete task'}
              >
                {task.done ? '✓' : idx + 1}
              </button>
              <span className="task-title">{task.title}</span>
              <button
                type="button"
                className="task-del"
                onClick={() => onUpdateTasks(tasks.filter((t) => t.id !== task.id))}
                aria-label="Delete task"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <form className="task-quick-add" onSubmit={addTask}>
          <input
            type="text"
            placeholder="Add a quick task for today..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="ghost small">+ Add</button>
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
          <button type="button" className="icon-circle-btn dark-glass" onClick={() => navigate('/library')} aria-label="Add book" title="Open Library">
            +
          </button>
          <button type="button" className="icon-circle-btn dark-glass" onClick={() => navigate('/library')} aria-label="Expand Library" title="Expand Library">
            ↗
          </button>
        </div>
      </div>

      <div className="shelf-row">
        <div className="shelf-reading">
          {reading.map((b) => (
            <div key={b.id} className="shelf-book-cover" onClick={() => navigate('/library')}>
              <div className="book-cover-box" style={{ background: b.color || '#d59a45' }}>
                <span className="book-ribbon" />
                <strong>{b.title}</strong>
                <small>{b.author}</small>
              </div>
              <div className="book-cover-meta">
                <strong>{b.title}</strong>
                <small>Page {b.currentPage} of {b.totalPages}</small>
              </div>
            </div>
          ))}
        </div>
        <div className="shelf-spines">
          {finished.slice(0, 6).map((b, i) => (
            <div
              key={b.id}
              className="book-spine"
              style={{ background: b.color || '#4f6d5a', height: `${104 + (i % 3) * 10}px` }}
              title={`${b.title} — ${b.author}`}
              onClick={() => navigate('/library')}
            >
              <span>{b.title}</span>
            </div>
          ))}
          <div className="shelf-plant" aria-hidden="true">🌿</div>
        </div>
      </div>
      <div className="wooden-plank" />

      <div className="shelf-row bottom">
        <div className="shelf-spines">
          {finished.slice(6, 15).map((b, i) => (
            <div
              key={b.id}
              className="book-spine"
              style={{ background: b.color || '#5d4a66', height: `${96 + (i % 4) * 8}px` }}
              title={`${b.title} — ${b.author}`}
              onClick={() => navigate('/library')}
            >
              <span>{b.title}</span>
            </div>
          ))}
        </div>
        <div className="shelf-decor">
          <div className="shelf-frame" title={`${finished.length} of ${readingGoal} books in ${year}`}>
            <svg width="44" height="44" viewBox="0 0 44 44">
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
              <text x="22" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2b2622">
                {finished.length}
              </text>
            </svg>
            <small>of {readingGoal} in {year}</small>
          </div>
          <span className="shelf-candle" aria-hidden="true">🕯️</span>
          <span className="shelf-cat" aria-hidden="true">🐈‍⬛</span>
        </div>
      </div>
      <div className="wooden-plank" />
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

      <svg className="orchard-tree" viewBox="0 0 240 190" aria-hidden="true">
        <ellipse cx="120" cy="172" rx="78" ry="12" fill="#8dbb88" opacity="0.55" />
        <path d="M112 170 Q116 130 113 102 L127 102 Q124 130 128 170 Z" fill="#6b4b38" />
        <path d="M116 122 L84 95 M123 116 L154 90 M120 108 L120 74" stroke="#6b4b38" strokeWidth="5" strokeLinecap="round" />
        <circle cx="84" cy="86" r="28" fill="#5da062" />
        <circle cx="154" cy="84" r="30" fill="#4f9156" />
        <circle cx="120" cy="64" r="36" fill="#6eb171" />
        <circle cx="96" cy="68" r="24" fill="#7fc280" opacity="0.8" />
        <circle cx="142" cy="66" r="24" fill="#7fc280" opacity="0.8" />
        {Array.from({ length: blossomCount }).map((_, i) => {
          const bx = 66 + ((i * 29) % 108)
          const by = 40 + ((i * 19) % 58)
          return <circle key={i} cx={bx} cy={by} r={i % 2 === 0 ? 5.5 : 4.2} fill={i % 3 === 0 ? '#f6b2c6' : '#ffd8e4'} />
        })}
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
  const rings: Array<{ key: LifePillar; label: string; color: string; r: number }> = [
    { key: 'body', label: 'Body', color: '#c47b4e', r: 62 },
    { key: 'mind', label: 'Mind', color: '#8a73ba', r: 49 },
    { key: 'life', label: 'Life', color: '#c7a455', r: 36 },
  ]

  return (
    <section className="bento-card bento-balance" aria-label="Life balance">
      <div className="bento-head">
        <h2>Life balance</h2>
      </div>
      <div className="balance-body">
        <svg width="150" height="150" viewBox="0 0 150 150">
          {rings.map((ring) => {
            const circ = 2 * Math.PI * ring.r
            const dash = (pillars[ring.key] / 100) * circ
            return (
              <g key={ring.key}>
                <circle cx="75" cy="75" r={ring.r} fill="none" stroke="rgba(43,38,34,0.08)" strokeWidth="9" />
                <circle
                  cx="75"
                  cy="75"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth="9"
                  strokeDasharray={`${dash} ${circ}`}
                  strokeLinecap="round"
                  transform="rotate(-90 75 75)"
                />
              </g>
            )
          })}
          <text x="75" y="81" textAnchor="middle" fontSize="24" fontFamily="var(--display)" fill="var(--ink)">
            {overall}%
          </text>
        </svg>
        <div className="balance-legend">
          {rings.map((ring) => (
            <div key={ring.key} className="balance-row">
              <span className="dot" style={{ background: ring.color }} />
              <span>{ring.label}</span>
              <strong>{pillars[ring.key]}%</strong>
            </div>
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
