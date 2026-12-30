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
  Resolution,
  Step,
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
  resolutions,
  steps,
  today,
  onUpdateHabits,
  onSyncResolutionStep,
}: {
  habits: Habit[]
  resolutions: Resolution[]
  steps: Step[]
  today: string
  onUpdateHabits: (next: Habit[]) => void
  onSyncResolutionStep?: (stepId: string, delta: number) => void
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
  const [newResId, setNewResId] = useState('')

  useEffect(() => {
    if (!timerId) return
    const t = setInterval(() => setTimerSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [timerId])

  const doneCount = habits.filter((h) => isHabitDoneOn(h, today)).length

  function syncLinkedResolution(habit: Habit, delta: number) {
    const linkedRes = resolutions.find(
      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
    )
    if (!linkedRes || !onSyncResolutionStep || delta <= 0) return
    const targetStep =
      steps.find((s) => s.resolutionId === linkedRes.id && s.target !== null && !s.done) ??
      steps.find((s) => s.resolutionId === linkedRes.id && !s.done)
    if (targetStep) onSyncResolutionStep(targetStep.id, delta)
  }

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
      syncLinkedResolution(habit, 1)
    }
  }

  function completeHabitNow(habit: Habit) {
    const wasDone = isHabitDoneOn(habit, today)
    const nextVal = wasDone ? 0 : habit.target
    onUpdateHabits(
      habits.map((h) => (h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h)),
    )
    if (!wasDone) {
      triggerPop(habit.id, habit.xp)
      syncLinkedResolution(habit, 1)
    }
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
      if (!wasDone && nextVal >= habit.target) {
        triggerPop(habit.id, habit.xp)
        syncLinkedResolution(habit, 1)
      }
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
      linkedResolutionId: newResId || null,
      createdAt: Date.now(),
    }
    onUpdateHabits([...habits, next])
    setNewTitle('')
    setNewTarget('1')
    setNewUnit('')
    setNewResId('')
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
            <span className="hab-bloom-stem" aria-hidden="true" />
            {habits.map((h) => {
              const done = isHabitDoneOn(h, today)
              const petal = FLOWER_COLORS[h.flower]
              return (
                <span
                  key={h.id}
                  className={`hab-node-flower ${done ? 'done' : ''}`}
                  title={`${h.title}: ${done ? 'Bloomed' : 'Bud'}`}
                >
                  {done ? (
                    <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse key={deg} cx="14" cy="5.8" rx="3.4" ry="5.2" fill={petal} stroke="rgba(43,38,34,0.16)" strokeWidth="0.6" transform={`rotate(${deg} 14 14)`} />
                      ))}
                      <circle cx="14" cy="14" r="3.6" fill="#ffd45e" stroke="#d49e2a" strokeWidth="0.7" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <circle cx="7" cy="7" r="3.5" fill="#739c64" stroke="#4d7340" strokeWidth="0.8" />
                    </svg>
                  )}
                </span>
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
            placeholder="Habit name (e.g. Read 10 pages)"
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
          {resolutions.length > 0 && (
            <select value={newResId} onChange={(e) => setNewResId(e.target.value)} aria-label="Supports resolution">
              <option value="">Link to a resolution (optional)...</option>
              {resolutions.map((r) => (
                <option key={r.id} value={r.id}>🎯 {r.title}</option>
              ))}
            </select>
          )}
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
              className={`hab-card tone-${habit.color} ${done ? 'is-done' : ''} ${menuId === habit.id ? 'menu-open' : ''}`}
              onClick={() => {
                if (menuId) {
                  setMenuId(null)
                  return
                }
                advanceHabit(habit)
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  advanceHabit(habit)
                }
              }}
            >
              <div className="hab-card-bg" aria-hidden="true">
                {!done && pct > 0 && (
                  <div className="hab-liquid" style={{ height: `${Math.max(24, pct * 0.72)}%` }}>
                    <svg viewBox="0 0 200 24" preserveAspectRatio="none" className="hab-wave">
                      <path d="M0 12 Q 25 2 50 12 T 100 12 T 150 12 T 200 12 L 200 24 L 0 24 Z" fill="currentColor" />
                    </svg>
                  </div>
                )}
              </div>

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
                    <div className="hab-menu" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          completeHabitNow(habit)
                          setMenuId(null)
                        }}
                      >
                        {done ? 'Reset today' : 'Mark done'}
                      </button>
                      {!done && val > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateHabits(
                              habits.map((h) =>
                                h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: 0 } } : h,
                              ),
                            )
                            setMenuId(null)
                          }}
                        >
                          Reset today
                        </button>
                      )}
                      {resolutions.length > 0 && (
                        <select
                          className="hab-menu-select"
                          value={
                            resolutions.find(
                              (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
                            )?.id ?? ''
                          }
                          onChange={(e) => {
                            const nextResId = e.target.value || null
                            onUpdateHabits(
                              habits.map((h) =>
                                h.id === habit.id ? { ...h, linkedResolutionId: nextResId } : h,
                              ),
                            )
                            setMenuId(null)
                          }}
                          aria-label="Link habit to resolution"
                        >
                          <option value="">No resolution link</option>
                          {resolutions.map((r) => (
                            <option key={r.id} value={r.id}>
                              🎯 {r.title}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        className="danger-text"
                        onClick={() => {
                          onUpdateHabits(habits.filter((h) => h.id !== habit.id))
                          setMenuId(null)
                        }}
                      >
                        Delete habit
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
                  {(() => {
                    const res = resolutions.find(
                      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
                    )
                    return res ? <span className="hab-res-link">🎯 {res.title}</span> : null
                  })()}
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
        <svg className="water-pitcher" width="76" height="76" viewBox="0 0 84 84" aria-hidden="true">
          <defs>
            <linearGradient id="pitcherGlass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#b9d8f2" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="pitcherWater" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86bce8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#4683be" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path d="M18 22 L54 22 L50 62 Q48 68 42 68 L30 68 Q24 68 22 62 Z" fill="url(#pitcherGlass)" stroke="#7faed6" strokeWidth="2" />
          <path d="M22 40 Q36 37 51 40 L50 62 Q48 67 42 67 L30 67 Q24 67 22 62 Z" fill="url(#pitcherWater)" />
          <path d="M54 28 C68 28 68 50 51 50" fill="none" stroke="#7faed6" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 22 L12 18 L24 22" fill="#e6f2fc" stroke="#7faed6" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>

        <svg className="water-glass-svg" viewBox="0 0 190 215" aria-hidden="true">
          <defs>
            <clipPath id="glass-clip-real">
              <path d="M36 26 L154 26 L138 188 Q136 196 126 196 L64 196 Q54 196 52 188 Z" />
            </clipPath>
            <linearGradient id="glassBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="22%" stopColor="#e8f3fc" stopOpacity="0.28" />
              <stop offset="78%" stopColor="#d9ebf9" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="waterFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7bb8ea" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#4f90cc" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3572ad" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="iceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#b5dbf7" stopOpacity="0.48" />
            </linearGradient>
          </defs>

          {/* Back glass interior */}
          <path d="M36 26 L154 26 L138 188 Q136 196 126 196 L64 196 Q54 196 52 188 Z" fill="url(#glassBodyGrad)" />

          <g clipPath="url(#glass-clip-real)">
            {/* Rising water level */}
            <g style={{ transform: `translateY(${174 - pct * 1.54}px)`, transition: 'transform 0.6s cubic-bezier(.22,.9,.32,1)' }}>
              {/* Back meniscus wave */}
              <path className="water-wave-back" d="M-20 8 Q 25 0 70 8 T 160 8 T 250 8 L 250 210 L -20 210 Z" fill="#89c3f0" opacity="0.55" />
              {/* Front water body */}
              <path className="water-wave-front" d="M-20 10 Q 30 17 80 10 T 180 10 T 260 10 L 260 210 L -20 210 Z" fill="url(#waterFillGrad)" />
              {/* Meniscus highlight line */}
              <path className="water-wave-front" d="M-20 10 Q 30 17 80 10 T 180 10" fill="none" stroke="#d9f0ff" strokeWidth="1.8" opacity="0.85" />

              {/* Floating translucent ice cubes */}
              {pct > 8 && (
                <g className="water-ice-group">
                  <g transform="translate(54 6) rotate(-11)">
                    <rect width="24" height="22" rx="5" fill="url(#iceGrad)" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.1" />
                    <path d="M4 5 L18 5" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.6" strokeLinecap="round" />
                  </g>
                  <g transform="translate(86 3) rotate(8)">
                    <rect width="25" height="23" rx="5.5" fill="url(#iceGrad)" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.1" />
                    <path d="M4 5 L19 5" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
                  </g>
                  <g transform="translate(115 8) rotate(-6)">
                    <rect width="22" height="20" rx="5" fill="url(#iceGrad)" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.1" />
                    <path d="M4 4.5 L16 4.5" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.4" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {/* Rising effervescent bubbles */}
              {pct > 10 && (
                <g fill="#e6f5ff" opacity="0.75">
                  <circle className="water-bubble b1" cx="68" cy="110" r="2.2" />
                  <circle className="water-bubble b2" cx="96" cy="135" r="3" />
                  <circle className="water-bubble b3" cx="118" cy="95" r="1.9" />
                  <circle className="water-bubble b4" cx="82" cy="150" r="2.5" />
                </g>
              )}
            </g>

            {/* Pouring stream & splash droplets */}
            {pouring && (
              <g>
                <rect x="91" y="0" width="8" height="165" rx="4" fill="#8cc7f5" opacity="0.82" className="water-stream" />
                <circle cx="84" cy="65" r="2.8" fill="#bfe3ff" className="water-splash s1" />
                <circle cx="105" cy="72" r="2.4" fill="#bfe3ff" className="water-splash s2" />
              </g>
            )}
          </g>

          {/* Specular glass reflections */}
          <path d="M45 36 L58 184" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
          <path d="M52 44 L61 140" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
          <path d="M144 36 L131 184" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.4" />

          {/* Glass outer rim & thick bottom */}
          <ellipse cx="95" cy="26" rx="59" ry="7.5" fill="none" stroke="#9eb5c9" strokeWidth="2" />
          <path d="M36 26 L52 188 Q54 198 64 198 L126 198 Q136 198 138 188 L154 26" fill="none" stroke="#9eb5c9" strokeWidth="2.2" />
          <path d="M54 190 Q95 196 136 190" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.7" />
          {[56, 82, 108, 134, 160].map((y, i) => (
            <line key={y} x1={i % 2 === 0 ? 120 : 126} y1={y} x2="135" y2={y} stroke="#88a2b8" strokeWidth="1.6" strokeLinecap="round" />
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
          <button type="button" className="icon-circle-btn dark-glass" onClick={() => navigate('/library')} aria-label="Add book" title="Add book in Library">
            +
          </button>
          <button type="button" className="icon-circle-btn dark-glass" onClick={() => navigate('/library')} aria-label="Open Library" title="Open Library">
            ↗
          </button>
        </div>
      </div>

      <div className="shelf-stage">
        <div className="shelf-row">
          <div className="shelf-reading">
            {reading.length === 0 ? (
              <button type="button" className="shelf-empty-btn" onClick={() => navigate('/library')}>
                + Add a book you&apos;re reading
              </button>
            ) : (
              reading.map((b, idx) => (
                <div key={b.id} className="shelf-book-cover" onClick={() => navigate('/library')}>
                  <div className="book-cover-box" style={{ background: b.color || '#d59a45' }}>
                    <span className="book-ribbon" />
                    <svg className="book-cover-art" viewBox="0 0 76 106" aria-hidden="true">
                      {idx % 2 === 0 ? (
                        <>
                          <path d="M0 64 Q22 52 44 62 T76 58 L76 106 L0 106 Z" fill="rgba(255,255,255,0.22)" />
                          <path d="M0 78 Q24 68 48 78 T76 74 L76 106 L0 106 Z" fill="rgba(0,0,0,0.16)" />
                        </>
                      ) : (
                        <>
                          <circle cx="38" cy="72" r="20" fill="rgba(255,255,255,0.22)" />
                          <line x1="16" y1="74" x2="60" y2="74" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
                        </>
                      )}
                    </svg>
                    <div className="book-cover-text">
                      <strong>{b.title}</strong>
                      <small>{b.author}</small>
                    </div>
                  </div>
                  <div className="book-cover-meta">
                    <strong>{b.title}</strong>
                    <small>Page {b.currentPage} of {b.totalPages}</small>
                    <span className="book-pct-pill">{Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100)}%</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="shelf-right-cluster">
            <div className="shelf-spines">
              {finished.slice(0, 6).map((b, i) => (
                <div
                  key={b.id}
                  className="book-spine"
                  style={{ background: b.color || '#4f6d5a', height: `${94 + (i % 3) * 10}px` }}
                  title={`${b.title} — ${b.author}`}
                  onClick={() => navigate('/library')}
                >
                  <i className="spine-band top" />
                  <span>{b.title}</span>
                  <i className="spine-band bot" />
                </div>
              ))}
            </div>
            {/* Potted plant sitting flush on the top shelf */}
            <svg className="shelf-plant-svg" width="38" height="48" viewBox="0 0 38 48" aria-hidden="true">
              <path d="M10 30 L28 30 L25 46 L13 46 Z" fill="#eae0d2" />
              <path d="M19 30 C16 20 8 18 6 12 C12 12 18 18 19 26 Z" fill="#5da65e" />
              <path d="M19 30 C22 18 30 16 32 10 C26 11 20 18 19 26 Z" fill="#70ba71" />
              <path d="M19 28 C18 16 19 10 19 6 C23 11 22 20 19 28 Z" fill="#4f9351" />
            </svg>
          </div>
        </div>
        <div className="wooden-plank" />

        <div className="shelf-row bottom">
          <div className="shelf-spines">
            {finished.slice(6, 16).map((b, i) => (
              <div
                key={b.id}
                className="book-spine"
                style={{ background: b.color || '#5d4a66', height: `${88 + (i % 4) * 8}px` }}
                title={`${b.title} — ${b.author}`}
                onClick={() => navigate('/library')}
              >
                <i className="spine-band top" />
                <span>{b.title}</span>
                <i className="spine-band bot" />
              </div>
            ))}
          </div>
          <div className="shelf-decor">
            <div className="shelf-frame" title={`${finished.length} of ${readingGoal} books in ${year}`}>
              <svg width="42" height="42" viewBox="0 0 44 44">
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
                <text x="22" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2b2622">
                  {finished.length}
                </text>
              </svg>
              <small>of {readingGoal} in {year}</small>
            </div>
            {/* Candle sitting flush on plank */}
            <svg width="24" height="40" viewBox="0 0 24 40" aria-hidden="true">
              <ellipse cx="12" cy="10" rx="5" ry="7" fill="#ffd97d" opacity="0.35" />
              <path d="M12 4 C14 8 14.5 11 12 13 C9.5 11 10 8 12 4 Z" fill="#ffb732" />
              <rect x="7" y="14" width="10" height="26" rx="2" fill="#f5eee4" />
              <rect x="7" y="19" width="10" height="4" fill="#d96b52" />
            </svg>
            {/* Black cat silhouette sitting flush on plank */}
            <svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true">
              <path d="M8 42 L8 22 C8 16 11 13 14 13 L11 6 L16 10 L20 10 L25 6 L22 13 C25 13 26 17 26 23 L26 42 Z" fill="#1e1c22" />
              <path d="M26 36 C32 36 33 28 30 24" fill="none" stroke="#1e1c22" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="15" cy="16" r="1.4" fill="#ffd45e" />
              <circle cx="21" cy="16" r="1.4" fill="#ffd45e" />
            </svg>
          </div>
        </div>
        <div className="wooden-plank" />
      </div>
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
        {[[28, 22], [54, 42], [96, 18], [148, 26], [192, 19], [216, 48]].map(([sx, sy], idx) => (
          <circle key={idx} cx={sx} cy={sy} r={idx % 2 === 0 ? 1.4 : 1} fill="#fff" className="sleep-star" style={{ animationDelay: `${-idx * 0.6}s` }} />
        ))}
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

      <svg className="orchard-tree" viewBox="0 0 260 205" aria-hidden="true">
        <defs>
          <radialGradient id="orchardLawn" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6ea86b" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8dbb88" stopOpacity="0.15" />
          </radialGradient>
          <linearGradient id="orchardBark" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5a3b2a" />
            <stop offset="50%" stopColor="#7a533c" />
            <stop offset="100%" stopColor="#4f3324" />
          </linearGradient>
        </defs>
        <ellipse cx="130" cy="186" rx="92" ry="13" fill="url(#orchardLawn)" />
        {/* Organic trunk and roots */}
        <path
          d="M114 186 C121 174 123 152 121 124 C119 108 112 96 102 88 L112 85 C120 93 125 103 129 114 C134 100 142 90 154 83 L161 88 C148 97 141 108 139 124 C137 152 140 174 148 186 Z"
          fill="url(#orchardBark)"
        />
        <path d="M128 118 L128 72" stroke="#684532" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M121 114 L82 90 M137 108 L175 88" stroke="#684532" strokeWidth="4.8" strokeLinecap="round" />

        {/* Layered lush canopy */}
        <g className="orchard-canopy">
          <circle cx="76" cy="96" r="28" fill="#46844d" />
          <circle cx="182" cy="94" r="30" fill="#427e49" />
          <circle cx="102" cy="70" r="34" fill="#529459" />
          <circle cx="158" cy="72" r="33" fill="#4c8c53" />
          <circle cx="130" cy="56" r="38" fill="#60a667" />
          <circle cx="94" cy="90" r="26" fill="#68ae6f" opacity="0.85" />
          <circle cx="164" cy="92" r="26" fill="#5ea365" opacity="0.85" />
          <circle cx="130" cy="78" r="32" fill="#73ba7a" opacity="0.72" />

          {/* Cherry / orchard blossom clusters */}
          {Array.from({ length: blossomCount }).map((_, i) => {
            const bx = 60 + ((i * 37) % 140)
            const by = 36 + ((i * 23) % 68)
            const s = 0.65 + (i % 3) * 0.16
            return (
              <g key={i} transform={`translate(${bx} ${by}) scale(${s})`} className="orchard-blossom" style={{ animationDelay: `${-(i * 0.4)}s` }}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-4.5" rx="2.7" ry="4.2" fill={i % 2 === 0 ? '#f8bfd0' : '#ffe6ee'} transform={`rotate(${deg})`} />
                ))}
                <circle r="2.1" fill="#ffd66b" />
              </g>
            )
          })}
        </g>

        {/* Falling petals */}
        <ellipse className="orchard-petal p1" cx="92" cy="128" rx="3" ry="1.8" fill="#f7bdd0" />
        <ellipse className="orchard-petal p2" cx="168" cy="136" rx="2.8" ry="1.7" fill="#ffe2ec" />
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
                <circle cx="75" cy="75" r={ring.r} fill="none" stroke="var(--line)" strokeWidth="9" />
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
