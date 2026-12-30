import { useState } from 'react'
import type { Book, FinanceEntry, JournalEntry, Prefs, WorkspaceData } from '../shared/types'
import { ConsistencyCard } from './BentoWidgets'
import { bookCoverTheme, dateISO, habitStreak, isHabitDoneOn } from './workspace'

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

export function HistoryPage({
  workspace,
  onSaveWorkspace,
}: {
  workspace: WorkspaceData
  onSaveWorkspace: (next: WorkspaceData) => void
}) {
  const today = dateISO()
  const doneToday = workspace.habits.filter((h) => isHabitDoneOn(h, today)).length

  function toggleDay(habitId: string, dayIdx: number) {
    const nextHabits = workspace.habits.map((h) => {
      if (h.id !== habitId) return h
      const cur = h.daysOfWeek ?? []
      const nextDays = cur.includes(dayIdx)
        ? cur.filter((d) => d !== dayIdx)
        : [...cur, dayIdx].sort()
      return { ...h, daysOfWeek: nextDays }
    })
    onSaveWorkspace({ ...workspace, habits: nextHabits })
  }

  function setTime(habitId: string, time: string) {
    onSaveWorkspace({
      ...workspace,
      habits: workspace.habits.map((h) =>
        h.id === habitId ? { ...h, reminderTime: time || null } : h,
      ),
    })
  }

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
        <h2>Habits, frequency &amp; streaks</h2>
        <div className="hist-list">
          {workspace.habits.map((h) => {
            const st = habitStreak(h, today)
            const totalDays = Object.values(h.logs).filter((v) => v >= h.target).length
            const done = isHabitDoneOn(h, today)
            const days = h.daysOfWeek ?? []
            return (
              <div key={h.id} className="hist-row hist-row-rich">
                <div className="hist-main">
                  <strong>{h.title}</strong>
                  <small className="muted">
                    🔥 {st}{h.cadence === 'weekly' ? 'w' : 'd'} streak · {totalDays} completions
                  </small>
                </div>
                <div className="hab-days-picker">
                  {DAY_SHORT.map((lbl, idx) => (
                    <button
                      key={lbl}
                      type="button"
                      className={days.includes(idx) ? 'active' : ''}
                      onClick={() => toggleDay(h.id, idx)}
                      title={`Repeat on ${lbl}`}
                    >
                      {lbl[0]}
                    </button>
                  ))}
                  <input
                    type="time"
                    value={h.reminderTime ?? ''}
                    onChange={(e) => setTime(h.id, e.target.value)}
                    title="Scheduled time"
                  />
                </div>
                <div className="goal-steppers">
                  <button type="button" onClick={() => toggleDoneToday(h.id)}>
                    {done ? '✓ Done' : 'Mark done'}
                  </button>
                  <button
                    type="button"
                    className="danger-text"
                    onClick={() =>
                      onSaveWorkspace({
                        ...workspace,
                        habits: workspace.habits.filter((x) => x.id !== h.id),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
