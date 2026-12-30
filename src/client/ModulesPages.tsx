import { useState } from 'react'
import type { AlarmTone, Book, Category, FinanceEntry, Habit, JournalEntry, Prefs, Resolution, WorkspaceData } from '../shared/types'
import { ConsistencyCard } from './BentoWidgets'
import { bookCoverTheme, dateISO, habitScheduleText, habitStreak, isHabitDoneOn, pillarForTheme } from './workspace'

export function LibraryPage({
  workspace,
  prefs,
  onSaveWorkspace,
  onSavePrefs,
}: {
  workspace: WorkspaceData
  prefs: Prefs
  onSaveWorkspace: (next: WorkspaceData) => void
  onSavePrefs: (next: Prefs) => void
}) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [totalPages, setTotalPages] = useState('250')
  const [status, setStatus] = useState<Book['status']>('reading')
  const [tab, setTab] = useState<'all' | Book['status']>('all')
  const today = dateISO()

  function addBook(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const total = Math.max(1, Number(totalPages) || 200)
    const theme = bookCoverTheme(title.trim(), author.trim())
    const next: Book = {
      id: `book-${Date.now()}`,
      title: title.trim(),
      author: author.trim() || 'Unknown author',
      status,
      currentPage: status === 'finished' ? total : 0,
      totalPages: total,
      color: theme.bg,
      finishedAt: status === 'finished' ? today : null,
      createdAt: Date.now(),
    }
    onSaveWorkspace({ ...workspace, books: [next, ...workspace.books] })
    setTitle('')
    setAuthor('')
  }

  function updatePage(book: Book, delta: number) {
    const nextPage = Math.max(0, Math.min(book.totalPages, book.currentPage + delta))
    const done = nextPage >= book.totalPages
    const habits =
      delta > 0
        ? workspace.habits.map((h) =>
            h.icon === 'read' || h.id === 'hab-read'
              ? { ...h, logs: { ...h.logs, [today]: (h.logs[today] ?? 0) + delta } }
              : h,
          )
        : workspace.habits
    onSaveWorkspace({
      ...workspace,
      habits,
      books: workspace.books.map((b) =>
        b.id === book.id
          ? {
              ...b,
              currentPage: nextPage,
              status: done ? 'finished' : b.status,
              finishedAt: done ? b.finishedAt || today : b.finishedAt,
            }
          : b,
      ),
    })
  }

  const finishedCount = workspace.books.filter((b) => b.status === 'finished').length
  const goal = prefs.readingGoalYear ?? 24
  const filtered = tab === 'all' ? workspace.books : workspace.books.filter((b) => b.status === tab)

  return (
    <div className="page module-page">
      <div className="goals-top">
        <div>
          <span className="eyebrow">Library</span>
          <h1>Your bookshelf</h1>
          <p className="muted">{finishedCount} of {goal} books finished this year</p>
        </div>
        <div className="goals-top-actions">
          <label className="inline-goal-edit">
            <span>Goal</span>
            <input
              type="number"
              min={1}
              max={200}
              value={goal}
              onChange={(e) => onSavePrefs({ ...prefs, readingGoalYear: Math.max(1, Number(e.target.value) || 24) })}
            />
          </label>
        </div>
      </div>

      <form className="bento-card mod-form" onSubmit={addBook}>
        <input type="text" placeholder="Book title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="text" placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <input type="number" min={1} placeholder="Pages" value={totalPages} onChange={(e) => setTotalPages(e.target.value)} style={{ width: 90 }} />
        <select value={status} onChange={(e) => setStatus(e.target.value as Book['status'])}>
          <option value="reading">Reading</option>
          <option value="finished">Finished</option>
          <option value="want">Want to read</option>
        </select>
        <button type="submit" className="primary small">+ Add book</button>
      </form>

      <div className="cal-seg" style={{ width: 'fit-content' }}>
        {(['all', 'reading', 'finished', 'want'] as const).map((t) => (
          <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t[0]!.toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="book-list-grid">
        {filtered.map((b) => {
          const pct = Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100)
          const theme = bookCoverTheme(b.title, b.author)
          return (
            <div key={b.id} className="bento-card book-item-card">
              <div className="book-item-top">
                <div className="book-cover-thumb" style={{ background: theme.bg, color: theme.fg }}>
                  <span className="book-ribbon" />
                  <svg className="book-cover-art" viewBox="0 0 78 108" aria-hidden="true">
                    {theme.motif === 'waves' && (
                      <path d="M0 68 Q22 56 44 66 T78 62 L78 108 L0 108 Z" fill={theme.accent} opacity="0.48" />
                    )}
                    {theme.motif === 'sun' && (
                      <circle cx="39" cy="72" r="18" fill={theme.accent} opacity="0.52" />
                    )}
                    {theme.motif === 'leaves' && (
                      <ellipse cx="38" cy="74" rx="18" ry="8" fill={theme.accent} opacity="0.48" transform="rotate(-25 38 74)" />
                    )}
                    {theme.motif === 'arches' && (
                      <path d="M18 108 V68 A21 21 0 0 1 60 68 V108" fill="none" stroke={theme.accent} strokeWidth="5" opacity="0.58" />
                    )}
                    {(theme.motif === 'stars' || theme.motif === 'horizon' || theme.motif === 'stripes' || theme.motif === 'grid') && (
                      <circle cx="52" cy="80" r="12" fill={theme.accent} opacity="0.48" />
                    )}
                  </svg>
                  <div className="book-thumb-title">{b.title}</div>
                </div>
                <div className="book-item-info">
                  <div className="book-item-head-row">
                    <strong>{b.title}</strong>
                    <button
                      type="button"
                      className="icon-close-sm"
                      onClick={() => onSaveWorkspace({ ...workspace, books: workspace.books.filter((x) => x.id !== b.id) })}
                      aria-label={`Remove ${b.title}`}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <small className="muted">{b.author}</small>
                  <span className={`book-status-chip ${b.status}`}>{b.status === 'want' ? 'Want to read' : b.status === 'finished' ? 'Finished' : 'Reading'}</span>
                  <div className="bar" style={{ marginTop: 8 }}>
                    <i style={{ width: `${pct}%`, background: theme.accent }} />
                  </div>
                </div>
              </div>
              <div className="book-item-foot">
                <small>Page {b.currentPage} of {b.totalPages} ({pct}%)</small>
                <div className="goal-steppers">
                  <button type="button" onClick={() => updatePage(b, -10)}>−10p</button>
                  <button type="button" onClick={() => updatePage(b, 10)}>+10p</button>
                  {b.status !== 'finished' && (
                    <button
                      type="button"
                      className="finish-btn"
                      onClick={() => updatePage(b, b.totalPages - b.currentPage)}
                    >
                      Finish
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function JournalPage({
  workspace,
  onSaveWorkspace,
}: {
  workspace: WorkspaceData
  onSaveWorkspace: (next: WorkspaceData) => void
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [mood, setMood] = useState<JournalEntry['mood']>('good')
  const [search, setSearch] = useState('')
  const today = dateISO()

  function saveEntry(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    const next: JournalEntry = {
      id: `jr-${Date.now()}`,
      date: today,
      title: title.trim() || `Reflection · ${today}`,
      body: body.trim(),
      mood,
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    const habits = workspace.habits.map((h) =>
      h.icon === 'journal' || h.id === 'hab-journal'
        ? { ...h, logs: { ...h.logs, [today]: Math.max(h.logs[today] ?? 0, h.target) } }
        : h,
    )
    onSaveWorkspace({ ...workspace, habits, journal: [next, ...workspace.journal] })
    setTitle('')
    setBody('')
  }

  const entries = workspace.journal.filter((j) =>
    !search.trim() ||
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.body.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="page module-page">
      <div className="goals-top">
        <div>
          <span className="eyebrow">Journal & Notes</span>
          <h1>Daily reflections</h1>
        </div>
        <input
          type="search"
          className="mod-search"
          placeholder="Search entries..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <form className="bento-card journal-compose" onSubmit={saveEntry}>
        <div className="journal-mood-row">
          <input
            type="text"
            placeholder="Entry title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select value={mood} onChange={(e) => setMood(e.target.value as JournalEntry['mood'])}>
            <option value="great">😊 Great</option>
            <option value="good">🙂 Good</option>
            <option value="calm">😌 Calm</option>
            <option value="tired">😴 Tired</option>
            <option value="low">😔 Low</option>
          </select>
        </div>
        <textarea
          rows={4}
          placeholder="What happened today? What are you grateful for?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <button type="submit" className="primary small" style={{ width: 'fit-content' }}>Save entry</button>
      </form>

      <div className="journal-list">
        {entries.length === 0 ? (
          <div className="bento-card"><p className="muted">No journal entries yet.</p></div>
        ) : (
          entries.map((entry) => (
            <article key={entry.id} className="bento-card journal-card">
              <div className="bento-head">
                <div>
                  <h3>{entry.title}</h3>
                  <small className="muted">{entry.date} · Mood: {entry.mood}</small>
                </div>
                <button
                  type="button"
                  className="ghost small"
                  onClick={() => onSaveWorkspace({ ...workspace, journal: workspace.journal.filter((x) => x.id !== entry.id) })}
                >
                  ×
                </button>
              </div>
              <p className="journal-body">{entry.body}</p>
            </article>
          ))
        )}
      </div>
    </div>
  )
}

export function FinancePage({
  workspace,
  prefs,
  onSaveWorkspace,
  onSavePrefs,
}: {
  workspace: WorkspaceData
  prefs: Prefs
  onSaveWorkspace: (next: WorkspaceData) => void
  onSavePrefs: (next: Prefs) => void
}) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [kind, setKind] = useState<FinanceEntry['kind']>('expense')
  const [category, setCategory] = useState('General')
  const today = dateISO()

  function addEntry(e: React.FormEvent) {
    e.preventDefault()
    const num = Number(amount)
    if (!title.trim() || !Number.isFinite(num) || num <= 0) return
    const next: FinanceEntry = {
      id: `fin-${Date.now()}`,
      date: today,
      title: title.trim(),
      amount: num,
      kind,
      category: category.trim() || 'General',
      createdAt: Date.now(),
    }
    const habits =
      kind === 'expense'
        ? workspace.habits.map((h) =>
            h.icon === 'finance' || h.id === 'hab-nospend'
              ? { ...h, logs: { ...h.logs, [today]: 0 } }
              : h,
          )
        : workspace.habits
    onSaveWorkspace({ ...workspace, habits, finance: [next, ...workspace.finance] })
    setTitle('')
    setAmount('')
  }

  const monthPrefix = today.slice(0, 7)
  const monthEntries = workspace.finance.filter((f) => f.date.startsWith(monthPrefix))
  const spent = monthEntries.filter((f) => f.kind === 'expense').reduce((s, f) => s + f.amount, 0)
  const saved = monthEntries.filter((f) => f.kind === 'saving').reduce((s, f) => s + f.amount, 0)
  const budget = prefs.monthlyBudget ?? 1500
  const budgetPct = Math.min(100, Math.round((spent / Math.max(1, budget)) * 100))

  return (
    <div className="page module-page">
      <div className="goals-top">
        <div>
          <span className="eyebrow">Finance</span>
          <h1>Mindful money</h1>
        </div>
        <label className="inline-goal-edit">
          <span>Monthly budget</span>
          <input
            type="number"
            min={1}
            value={budget}
            onChange={(e) => onSavePrefs({ ...prefs, monthlyBudget: Math.max(1, Number(e.target.value) || 1500) })}
          />
        </label>
      </div>

      <div className="bento-row-two">
        <div className="bento-card">
          <h2>Spent this month</h2>
          <p className="fin-big">${spent.toLocaleString()} <small className="muted">of ${budget.toLocaleString()}</small></p>
          <div className="bar"><i style={{ width: `${budgetPct}%`, background: budgetPct > 90 ? '#c9425c' : '#b4532a' }} /></div>
        </div>
        <div className="bento-card">
          <h2>Saved this month</h2>
          <p className="fin-big">${saved.toLocaleString()}</p>
          <small className="muted">Keep logging no-spend days in Habits to build your streak.</small>
        </div>
      </div>

      <form className="bento-card mod-form" onSubmit={addEntry}>
        <input type="text" placeholder="Item (e.g. Coffee, Groceries)" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="number" min={0.01} step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 110 }} required />
        <select value={kind} onChange={(e) => setKind(e.target.value as FinanceEntry['kind'])}>
          <option value="expense">Expense</option>
          <option value="saving">Saving</option>
          <option value="income">Income</option>
        </select>
        <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: 120 }} />
        <button type="submit" className="primary small">+ Log</button>
      </form>

      <div className="bento-card">
        {workspace.finance.length === 0 ? (
          <p className="muted">No entries yet.</p>
        ) : (
          <ul className="fin-list">
            {workspace.finance.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <small className="muted">{item.date} · {item.category} · {item.kind}</small>
                </div>
                <div className="fin-right">
                  <strong>{item.kind === 'expense' ? '−' : '+'}${item.amount.toFixed(2)}</strong>
                  <button
                    type="button"
                    className="icon-close-sm"
                    onClick={() => onSaveWorkspace({ ...workspace, finance: workspace.finance.filter((x) => x.id !== item.id) })}
                    aria-label="Remove entry"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

function HistoryHabitModal({
  habit,
  categories,
  resolutions,
  today,
  onSave,
  onDelete,
  onClose,
}: {
  habit: Habit
  categories: Category[]
  resolutions: Resolution[]
  today: string
  onSave: (next: Habit) => void
  onDelete: () => void
  onClose: () => void
}) {
  const matchedCat =
    categories.find((c) => c.id === habit.categoryId) ??
    categories.find((c) => pillarForTheme(c.theme) === habit.pillar)
  const [title, setTitle] = useState(habit.title)
  const [target, setTarget] = useState(String(habit.target))
  const [unit, setUnit] = useState(habit.unit)
  const [categoryId, setCategoryId] = useState(matchedCat?.id ?? categories[0]?.id ?? '')
  const [occurrence, setOccurrence] = useState<'once' | 'daily' | 'weekly'>(habit.cadence)
  const [days, setDays] = useState<number[]>(
    habit.cadence === 'daily'
      ? ALL_DAYS
      : habit.cadence === 'weekly'
        ? habit.daysOfWeek?.length
          ? habit.daysOfWeek
          : ALL_DAYS
        : [],
  )
  const [time, setTime] = useState(habit.reminderTime ?? '')
  const [tone, setTone] = useState<AlarmTone>(habit.alarmTone ?? 'chime')
  const [resId, setResId] = useState(habit.linkedResolutionId ?? '')
  const todayDow = new Date(`${today}T12:00:00`).getDay()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const cat = categories.find((c) => c.id === categoryId)
    const finalDays =
      occurrence === 'daily'
        ? ALL_DAYS
        : occurrence === 'weekly'
          ? days.length > 0
            ? [...days].sort((a, b) => a - b)
            : [todayDow]
          : []
    onSave({
      ...habit,
      title: title.trim(),
      target: Math.max(1, Number(target) || 1),
      unit: unit.trim(),
      pillar: cat ? pillarForTheme(cat.theme) : habit.pillar,
      categoryId: categoryId || null,
      cadence: occurrence,
      daysOfWeek: finalDays,
      onceDate: occurrence === 'once' ? (habit.onceDate ?? today) : null,
      reminderTime: time || null,
      alarmTone: tone,
      linkedResolutionId: resId || null,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal habit-modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h2>Edit habit</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="modal-grid">
          <label className="modal-field full">
            <span>Habit name</span>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="modal-field">
            <span>Daily target</span>
            <input type="number" min={1} value={target} onChange={(e) => setTarget(e.target.value)} />
          </label>
          <label className="modal-field">
            <span>Unit (optional)</span>
            <input type="text" placeholder="m, pages, glasses" value={unit} onChange={(e) => setUnit(e.target.value)} />
          </label>
          <label className="modal-field">
            <span>Life area</span>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} disabled={categories.length === 0}>
              {categories.length === 0 && <option value="">Add an area in Settings first</option>}
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </label>
          <label className="modal-field">
            <span>Occurrence</span>
            <select
              value={occurrence}
              onChange={(e) => {
                const next = e.target.value as 'once' | 'daily' | 'weekly'
                setOccurrence(next)
                if (next === 'daily') setDays(ALL_DAYS)
                else if (next === 'weekly') setDays((prev) => (prev.length > 0 ? prev : ALL_DAYS))
                else setDays([])
              }}
            >
              <option value="once">One time</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </label>
          <label className="modal-field">
            <span>Reminder time (optional)</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
          <label className="modal-field">
            <span>Alarm tone</span>
            <select value={tone} onChange={(e) => setTone(e.target.value as AlarmTone)}>
              <option value="chime">Gentle Chime</option>
              <option value="bell">Classic Bell</option>
              <option value="sunrise">Morning Sunrise</option>
              <option value="urgent">Strong Alert</option>
            </select>
          </label>
          <label className="modal-field full">
            <span>Supports resolution</span>
            <select value={resId} onChange={(e) => setResId(e.target.value)}>
              <option value="">Individual habit (no link)</option>
              {resolutions.map((r) => (
                <option key={r.id} value={r.id}>{r.title}</option>
              ))}
            </select>
          </label>
          {occurrence === 'weekly' && (
            <div className="modal-field full">
              <span>Repeat on days</span>
              <div className="hab-days-picker" aria-label="Repeat on days">
                {DAY_SHORT.map((lbl, idx) => {
                  const active = days.includes(idx)
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={active ? 'active' : ''}
                      onClick={() =>
                        setDays((prev) =>
                          prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort((a, b) => a - b),
                        )
                      }
                      title={lbl}
                    >
                      {lbl.slice(0, 1)}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="ghost danger-text" onClick={onDelete}>
            Delete habit
          </button>
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary">
            Save changes
          </button>
        </div>
      </form>
    </div>
  )
}

export function HistoryPage({
  workspace,
  categories,
  resolutions,
  onSaveWorkspace,
}: {
  workspace: WorkspaceData
  categories: Category[]
  resolutions: Resolution[]
  onSaveWorkspace: (next: WorkspaceData) => void
}) {
  const today = dateISO()
  const doneToday = workspace.habits.filter((h) => isHabitDoneOn(h, today)).length
  const [editing, setEditing] = useState<Habit | null>(null)

  function toggleDoneToday(habitId: string) {
    onSaveWorkspace({
      ...workspace,
      habits: workspace.habits.map((h) => {
        if (h.id !== habitId) return h
        const done = isHabitDoneOn(h, today)
        return { ...h, logs: { ...h.logs, [today]: done ? 0 : h.target } }
      }),
    })
  }

  function toggleTask(taskId: string) {
    onSaveWorkspace({
      ...workspace,
      tasks: workspace.tasks.map((t) =>
        t.id === taskId ? { ...t, done: !t.done, googleSynced: false } : t,
      ),
    })
  }

  function deleteTask(taskId: string) {
    onSaveWorkspace({
      ...workspace,
      tasks: workspace.tasks.filter((t) => t.id !== taskId),
    })
  }

  const trackedTasks = workspace.tasks
    .slice()
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      return `${b.date}${b.timeSlot ?? ''}`.localeCompare(`${a.date}${a.timeSlot ?? ''}`)
    })
  const doneTaskCount = workspace.tasks.filter((t) => t.done).length

  return (
    <div className="page module-page">
      <div className="goals-top">
        <div>
          <span className="eyebrow">History &amp; Schedule</span>
          <h1>Consistency &amp; habit schedule</h1>
          <p className="muted">{doneToday} of {workspace.habits.length} habits complete today</p>
        </div>
      </div>

      <ConsistencyCard workspace={workspace} today={today} />

      <div className="bento-card">
        <div className="hist-head">
          <div>
            <h2>Habits, frequency &amp; streaks</h2>
            <p className="muted">Each row shows when the habit runs. Use Edit to change name, occurrence, days, time and alarm.</p>
          </div>
        </div>
        <div className="hist-list">
          {workspace.habits.map((h) => {
            const st = habitStreak(h, today)
            const totalDays = Object.values(h.logs).filter((v) => v >= h.target).length
            const done = isHabitDoneOn(h, today)
            const area = categories.find((c) => c.id === h.categoryId)
            const linked = resolutions.find((r) => r.id === h.linkedResolutionId || r.linkedHabitId === h.id)
            return (
              <div key={h.id} className="hist-row hist-row-rich">
                <div className="hist-main">
                  <strong>{h.title}</strong>
                  <small className="muted">
                    🔥 {st}{h.cadence === 'weekly' ? 'w' : 'd'} streak · {totalDays} completions
                    {area ? ` · ${area.name}` : ''}
                  </small>
                  <div className="hist-sched-row">
                    <span className="hist-chip">🔁 {habitScheduleText(h)}</span>
                    <span className="hist-chip">{h.reminderTime ? `⏰ ${h.reminderTime}` : 'No reminder'}</span>
                    {linked && <span className="hist-chip target">🎯 {linked.title}</span>}
                  </div>
                </div>
                <div className="hist-actions">
                  <button type="button" className={`ghost small ${done ? 'is-done-btn' : ''}`} onClick={() => toggleDoneToday(h.id)}>
                    {done ? '✓ Done' : 'Mark done'}
                  </button>
                  <button type="button" className="ghost small" onClick={() => setEditing(h)}>
                    ✎ Edit
                  </button>
                  <button
                    type="button"
                    className="ghost small danger-text"
                    onClick={() =>
                      onSaveWorkspace({
                        ...workspace,
                        habits: workspace.habits.filter((x) => x.id !== h.id),
                      })
                    }
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            )
          })}
          {workspace.habits.length === 0 && (
            <p className="muted">No habits yet. Create one on the Today page.</p>
          )}
        </div>
      </div>

      <div className="bento-card task-tracker-card">
        <div className="hist-head">
          <div>
            <h2>Tasks tracker</h2>
            <p className="muted">
              {doneTaskCount} of {workspace.tasks.length} tasks complete. Mark any task done or delete it here.
            </p>
          </div>
        </div>
        <div className="hist-list">
          {trackedTasks.map((task) => (
            <div key={task.id} className={`hist-row hist-row-rich task-track-row ${task.done ? 'is-done' : ''}`}>
              <div className="hist-main">
                <strong>{task.title}</strong>
                <div className="hist-sched-row">
                  <span className="hist-chip">📅 {task.date === today ? 'Today' : task.date}</span>
                  <span className="hist-chip">{task.timeSlot ? `⏰ ${task.timeSlot}` : 'Any time'}</span>
                  <span className={`hist-chip ${task.done ? 'target' : ''}`}>
                    {task.done ? '✓ Done' : 'Open'}
                  </span>
                </div>
              </div>
              <div className="hist-actions">
                <button
                  type="button"
                  className={`ghost small ${task.done ? 'is-done-btn' : ''}`}
                  onClick={() => toggleTask(task.id)}
                >
                  {task.done ? '↺ Reopen' : '✓ Mark done'}
                </button>
                <button
                  type="button"
                  className="ghost small danger-text"
                  onClick={() => deleteTask(task.id)}
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          ))}
          {workspace.tasks.length === 0 && (
            <p className="muted">No tasks yet. Add tasks in Today&apos;s tasks or in Calendar.</p>
          )}
        </div>
      </div>

      {editing && (
        <HistoryHabitModal
          key={editing.id}
          habit={editing}
          categories={categories}
          resolutions={resolutions}
          today={today}
          onClose={() => setEditing(null)}
          onDelete={() => {
            onSaveWorkspace({
              ...workspace,
              habits: workspace.habits.filter((x) => x.id !== editing.id),
            })
            setEditing(null)
          }}
          onSave={(next) => {
            onSaveWorkspace({
              ...workspace,
              habits: workspace.habits.map((x) => (x.id === next.id ? next : x)),
            })
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
