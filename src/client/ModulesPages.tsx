import { useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AppSelect } from './AppSelect'
import { AppDateInput, AppTimeInput } from './AppDateTime'
import { Modal } from './Modals'
import type { AlarmTone, Book, Category, FinanceEntry, Habit, JournalEntry, Prefs, Resolution, Step, WorkspaceData } from '../shared/types'
import { ConsistencyCard } from './BentoWidgets'
import { StreakFlame } from './illustrations'
import { THEME_META } from './game'
import { useBackClose } from './store'
import { addDaysISO, bookCoverTheme, dateISO, habitScheduleText, habitStreak, isHabitDoneOn, journalCoverTheme, pillarForTheme, resolvedHabitColor, startOfWeekISO } from './workspace'

const THEME_DOT = Object.fromEntries(
  Object.entries(THEME_META).map(([key, value]) => [key, value.accent]),
) as Record<string, string>

const HABIT_ACCENTS: Record<string, string> = {
  sage: '#6f9a7a',
  coral: '#c06a45',
  sky: '#5b8fb5',
  lavender: '#8a76b8',
  sand: '#c79a3b',
  peach: '#d98b6a',
  plum: '#b9428b',
  mint: '#238d7c',
  rose: '#c9425c',
  butter: '#b98a12',
}


function goalFromResolutions(
  resolutions: Resolution[],
  steps: Step[],
  pattern: RegExp,
): number | null {
  for (const res of resolutions) {
    if (!pattern.test(res.title)) continue
    const rSteps = steps.filter((s) => s.resolutionId === res.id && s.target !== null)
    const sum = rSteps.reduce((acc, s) => acc + (s.target ?? 0), 0)
    if (sum > 0) return sum
    const numMatch = res.title.match(/(\d+)/)
    if (numMatch) return Number(numMatch[1])
  }
  return null
}

export function LibraryPage({
  workspace,
  prefs,
  categories,
  resolutions = [],
  steps = [],
  onSaveWorkspace,
  onSavePrefs,
}: {
  workspace: WorkspaceData
  prefs: Prefs
  categories: Category[]
  resolutions?: Resolution[]
  steps?: Step[]
  onSaveWorkspace: (next: WorkspaceData | ((prev: WorkspaceData) => WorkspaceData)) => void
  onSavePrefs: (next: Prefs) => void
}) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [kind, setKind] = useState<'book' | 'article' | 'video'>('book')
  const [url, setUrl] = useState('')
  const [totalPages, setTotalPages] = useState('250')
  const [status, setStatus] = useState<Book['status']>('reading')
  const [areaId, setAreaId] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'all' | Book['status']>('all')
  const today = dateISO()
  const dedupCategories = categories.filter(
    (c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i,
  )
  const areaOptions = [
    { value: '', label: 'No area' },
    ...dedupCategories.map((c) => ({
      value: c.id,
      label: c.name,
      dotColor: THEME_DOT[c.theme] ?? '#7355ad',
    })),
  ]

  function addBook(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const total = Math.max(1, Number(totalPages) || (kind === 'book' ? 200 : 1))
    const theme = bookCoverTheme(title.trim(), author.trim())
    const cleanUrl = url.trim()
    const next: Book = {
      id: `book-${Date.now()}`,
      title: title.trim(),
      author: author.trim() || (kind === 'article' ? 'Web article' : 'Unknown author'),
      kind,
      ...(cleanUrl ? { url: /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}` } : {}),
      status,
      currentPage: status === 'finished' ? total : 0,
      totalPages: total,
      color: theme.bg,
      categoryId: areaId || null,
      finishedAt: status === 'finished' ? today : null,
      createdAt: Date.now(),
    }
    onSaveWorkspace((prev) => ({ ...prev, books: [next, ...prev.books] }))
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  function updatePage(book: Book, delta: number) {
    onSaveWorkspace((prev) => {
      const currentBook = prev.books.find((b) => b.id === book.id) ?? book
      const nextPage = Math.max(0, Math.min(currentBook.totalPages, currentBook.currentPage + delta))
      const done = nextPage >= currentBook.totalPages
      const habits =
        delta > 0
          ? prev.habits.map((h) =>
              h.icon === 'read' || h.id === 'hab-read'
                ? { ...h, logs: { ...h.logs, [today]: (h.logs[today] ?? 0) + delta } }
                : h,
            )
          : prev.habits
      return {
        ...prev,
        habits,
        books: prev.books.map((b) =>
          b.id === book.id
            ? {
                ...b,
                currentPage: nextPage,
                status: done ? 'finished' : b.status,
                finishedAt: done ? b.finishedAt || today : b.finishedAt,
              }
            : b,
        ),
      }
    })
  }

  const finishedBooks = workspace.books.filter((b) => (b.kind ?? 'book') === 'book' && b.status === 'finished').length
  const finishedArticles = workspace.books.filter((b) => b.kind === 'article' && b.status === 'finished').length
  const finishedVideos = workspace.books.filter((b) => b.kind === 'video' && b.status === 'finished').length
  const bookGoal = prefs.readingGoalYear ?? goalFromResolutions(resolutions, steps, /\bbooks?\b/i) ?? 24
  const articleGoal = prefs.articleGoalYear ?? goalFromResolutions(resolutions, steps, /\barticles?\b/i) ?? 24
  const videoGoal = prefs.videoGoalYear ?? goalFromResolutions(resolutions, steps, /\b(videos?|courses?|podcasts?)\b/i) ?? 12
  const activeGoal = kind === 'article' ? articleGoal : kind === 'video' ? videoGoal : bookGoal
  const activeFinished = kind === 'article' ? finishedArticles : kind === 'video' ? finishedVideos : finishedBooks
  const activeLabel = kind === 'article' ? 'articles' : kind === 'video' ? 'videos / courses' : 'books'
  const query = search.trim().toLowerCase()
  const filtered = workspace.books
    .filter((b) => tab === 'all' || b.status === tab)
    .filter((b) => !areaFilter || (areaFilter === 'none' ? !b.categoryId : b.categoryId === areaFilter))
    .filter(
      (b) =>
        !query ||
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query),
    )

  return (
    <div className="page module-page" data-tour="library">
      <div className="page-banner banner-library">
        <div className="page-banner-copy">
          <span className="eyebrow">Library</span>
          <h1>Your bookshelf</h1>
          <p>
            Track books, articles, and video courses separately. Link each item to an area and log progress as you go.
          </p>
          <span className="page-banner-meta">
            {activeFinished} of {activeGoal} {activeLabel} finished in {new Date().getFullYear()} · Books {finishedBooks}/{bookGoal} · Articles {finishedArticles}/{articleGoal} · Videos {finishedVideos}/{videoGoal}
          </span>
        </div>
        <div className="page-banner-actions">
          <label className="inline-goal-edit">
            <span>{kind === 'article' ? 'Article goal' : kind === 'video' ? 'Video goal' : 'Book goal'}</span>
            <input
              type="number"
              min={1}
              max={500}
              value={activeGoal}
              onChange={(e) => {
                const nextVal = Math.max(1, Number(e.target.value) || 1)
                if (kind === 'article') onSavePrefs({ ...prefs, articleGoalYear: nextVal })
                else if (kind === 'video') onSavePrefs({ ...prefs, videoGoalYear: nextVal })
                else onSavePrefs({ ...prefs, readingGoalYear: nextVal })
              }}
            />
          </label>
        </div>
      </div>

      <form className="bento-card mod-form" onSubmit={addBook}>
        <div className="lib-pill-picker" role="radiogroup" aria-label="Reading type">
          {(
            [
              ['book', 'Book'],
              ['article', 'Article'],
              ['video', 'Video / Course'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`lib-pill-btn ${kind === id ? 'active' : ''}`}
              onClick={() => setKind(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <input type="text" placeholder={kind === 'book' ? 'Book title' : kind === 'article' ? 'Article title' : 'Video / course title'} value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="text" placeholder={kind === 'article' ? 'Source / author' : kind === 'video' ? 'Creator / channel' : 'Author'} value={author} onChange={(e) => setAuthor(e.target.value)} />
        <input type="url" placeholder="Reading / video link (optional URL)" value={url} onChange={(e) => setUrl(e.target.value)} />
        <input type="number" min={1} placeholder="Pages / lessons" value={totalPages} onChange={(e) => setTotalPages(e.target.value)} style={{ width: 96 }} />
        <div className="lib-pill-picker" role="radiogroup" aria-label="Status">
          {(
            [
              ['reading', 'In progress'],
              ['finished', 'Finished'],
              ['want', 'Saved'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`lib-pill-btn ${status === id ? 'active' : ''}`}
              onClick={() => setStatus(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <AppSelect
          value={areaId}
          onChange={(v) => setAreaId(v)}
          title="Link to an area"
          options={areaOptions}
        />
        <button type="submit" className="primary small">+ Add {kind === 'video' ? 'video' : kind}</button>
      </form>

      <div className="mod-filter-row">
        <div className="cal-seg" style={{ width: 'fit-content' }}>
          {(['all', 'reading', 'finished', 'want'] as const).map((t) => (
            <button key={t} type="button" className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
              {t[0]!.toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="list-search list-search-inline">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library…"
            aria-label="Search books, articles and courses"
          />
        </div>
        {dedupCategories.length > 0 && (
          <AppSelect
            className="area-filter-select"
            value={areaFilter}
            onChange={(v) => setAreaFilter(v)}
            ariaLabel="Filter by area"
            options={[
              { value: '', label: 'All areas' },
              ...dedupCategories.map((c) => ({ value: c.id, label: c.name, dotColor: THEME_DOT[c.theme] })),
              { value: 'none', label: 'No area' },
            ]}
          />
        )}
      </div>

      <div className="book-list-grid">
        {filtered.map((b) => {
          const pct = Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100)
          const areaTheme = categories.find((c) => c.id === b.categoryId)?.theme ?? null
          const theme = bookCoverTheme(b.title, b.author, areaTheme)
          const kindClass = b.kind === 'video' ? 'is-video' : b.kind === 'article' ? 'is-article' : ''
          return (
            <div key={b.id} className="bento-card book-item-card">
              <div className="book-item-top">
                <div className={`book-cover-thumb ${kindClass}`} style={{ background: theme.bg, color: theme.fg }}>
                  {b.kind === 'video' ? (
                    <span className="book-video-play" aria-hidden="true">▶</span>
                  ) : b.kind === 'article' ? (
                    <span className="book-article-mast" aria-hidden="true">ARTICLE</span>
                  ) : (
                    <span className="book-ribbon" />
                  )}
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
                      onClick={() => onSaveWorkspace((prev) => ({ ...prev, books: prev.books.filter((x) => x.id !== b.id) }))}
                      aria-label={`Remove ${b.title}`}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <small className="muted">{b.author}</small>
                  <div className="mod-chip-row">
                    {b.kind && b.kind !== 'book' && (
                      <span className="book-kind-chip">{b.kind === 'article' ? 'Article' : 'Video / Course'}</span>
                    )}
                    <span className={`book-status-chip ${b.status}`}>{b.status === 'want' ? 'Want to read' : b.status === 'finished' ? 'Finished' : 'Reading'}</span>
                    {b.url && (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" className="book-link-pill">
                        Open link ↗
                      </a>
                    )}
                    {b.categoryId && (
                      <span className="area-link-chip">
                        <i style={{ background: THEME_DOT[categories.find((c) => c.id === b.categoryId)?.theme ?? 'mind'] }} />
                        {categories.find((c) => c.id === b.categoryId)?.name ?? 'Area'}
                      </span>
                    )}
                  </div>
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

function renderInlineJournal(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  const token = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|~~[^~]+~~)/g
  let last = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = token.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index))
    }
    const raw = match[0]
    if (raw.startsWith('**')) {
      parts.push(<strong key={`b-${key++}`}>{raw.slice(2, -2)}</strong>)
    } else if (raw.startsWith('__')) {
      parts.push(<u key={`u-${key++}`}>{raw.slice(2, -2)}</u>)
    } else if (raw.startsWith('~~')) {
      parts.push(<s key={`s-${key++}`}>{raw.slice(2, -2)}</s>)
    } else {
      parts.push(<em key={`i-${key++}`}>{raw.slice(1, -1)}</em>)
    }
    last = match.index + raw.length
  }
  if (last < text.length) {
    parts.push(text.slice(last))
  }
  return parts
}

function renderJournalBody(body: string): ReactNode {
  const lines = body.split('\n')
  return lines.map((line, idx) => {
    const trimmed = line.trimStart()
    if (trimmed.startsWith('## ')) {
      return (
        <h4 key={idx} className="journal-h">
          {renderInlineJournal(trimmed.slice(3))}
        </h4>
      )
    }
    if (trimmed.startsWith('> ')) {
      return (
        <blockquote key={idx} className="journal-quote">
          {renderInlineJournal(trimmed.slice(2))}
        </blockquote>
      )
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div key={idx} className="journal-li">
          <span aria-hidden="true">•</span>
          <span>{renderInlineJournal(trimmed.slice(2))}</span>
        </div>
      )
    }
    const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/)
    if (numMatch) {
      return (
        <div key={idx} className="journal-li">
          <span className="journal-li-num">{numMatch[1]}</span>
          <span>{renderInlineJournal(numMatch[2] ?? '')}</span>
        </div>
      )
    }
    if (line === '') {
      return <div key={idx} className="journal-blank" />
    }
    return (
      <p key={idx} className="journal-p">
        {renderInlineJournal(line)}
      </p>
    )
  })
}

export function JournalPage({
  workspace,
  categories,
  onSaveWorkspace,
}: {
  workspace: WorkspaceData
  categories: Category[]
  onSaveWorkspace: (next: WorkspaceData | ((prev: WorkspaceData) => WorkspaceData)) => void
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [mood, setMood] = useState<JournalEntry['mood']>('good')
  const [areaId, setAreaId] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showCompose, setShowCompose] = useState(false)
  const [search, setSearch] = useState('')
  const bodyRef = useRef<HTMLTextAreaElement | null>(null)
  const today = dateISO()

  function applyFormat(prefix: string, suffix = '', placeholder = 'text') {
    const el = bodyRef.current
    if (!el) {
      setBody((prev) => `${prev}${prefix}${placeholder}${suffix}`)
      return
    }
    const start = el.selectionStart ?? body.length
    const end = el.selectionEnd ?? body.length
    const selected = body.slice(start, end)
    const inner = selected || placeholder
    const next = body.slice(0, start) + prefix + inner + suffix + body.slice(end)
    setBody(next)
    requestAnimationFrame(() => {
      el.focus()
      const cursorStart = start + prefix.length
      el.setSelectionRange(cursorStart, cursorStart + inner.length)
    })
  }

  function applyLinePrefix(prefix: string) {
    const el = bodyRef.current
    if (!el) {
      setBody((prev) => `${prev}${prev && !prev.endsWith('\n') ? '\n' : ''}${prefix}`)
      return
    }
    const start = el.selectionStart ?? body.length
    const lineStart = body.lastIndexOf('\n', Math.max(0, start - 1)) + 1
    const next = body.slice(0, lineStart) + prefix + body.slice(lineStart)
    setBody(next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + prefix.length
      el.setSelectionRange(pos, pos)
    })
  }

  function insertIcon(icon: string) {
    const el = bodyRef.current
    if (!el) {
      setBody((prev) => `${prev}${icon}`)
      return
    }
    const start = el.selectionStart ?? body.length
    const end = el.selectionEnd ?? body.length
    const next = body.slice(0, start) + icon + body.slice(end)
    setBody(next)
    requestAnimationFrame(() => {
      el.focus()
      const pos = start + icon.length
      el.setSelectionRange(pos, pos)
    })
  }
  const dedupCategories = categories.filter(
    (c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i,
  )
  const areaOptions = [
    { value: '', label: 'No area' },
    ...dedupCategories.map((c) => ({
      value: c.id,
      label: c.name,
      dotColor: THEME_DOT[c.theme] ?? '#7355ad',
    })),
  ]

  function saveEntry(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    const now = Date.now()
    if (editingId) {
      const targetId = editingId
      onSaveWorkspace((prev) => ({
        ...prev,
        journal: prev.journal.map((item) =>
          item.id === targetId
            ? {
                ...item,
                title: title.trim() || `Reflection · ${item.date}`,
                body: body.trim(),
                mood,
                categoryId: areaId || null,
                updatedAt: now,
              }
            : item,
        ),
      }))
      setEditingId(null)
      setShowCompose(false)
      setTitle('')
      setBody('')
      setAreaId('')
      setMood('good')
      return
    }
    const next: JournalEntry = {
      id: `jr-${now}`,
      date: today,
      title: title.trim() || `Reflection · ${today}`,
      body: body.trim(),
      mood,
      tags: [],
      categoryId: areaId || null,
      createdAt: now,
      updatedAt: now,
    }
    onSaveWorkspace((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        (h.icon === 'journal' || h.id === 'hab-journal') &&
        (!areaId || !h.categoryId || h.categoryId === areaId)
          ? { ...h, logs: { ...h.logs, [today]: Math.max(h.logs[today] ?? 0, h.target) } }
          : h,
      ),
      journal: [next, ...prev.journal],
    }))
    setShowCompose(false)
    setTitle('')
    setBody('')
  }

  function openNewCompose() {
    setEditingId(null)
    setTitle('')
    setBody('')
    setMood('good')
    setAreaId('')
    setShowCompose(true)
    requestAnimationFrame(() => bodyRef.current?.focus())
  }

  function startEdit(entry: JournalEntry) {
    setEditingId(entry.id)
    setTitle(entry.title)
    setBody(entry.body)
    setMood(entry.mood)
    setAreaId(entry.categoryId ?? '')
    setShowCompose(true)
    requestAnimationFrame(() => {
      bodyRef.current?.focus()
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setShowCompose(false)
    setTitle('')
    setBody('')
    setMood('good')
    setAreaId('')
  }

  function handleBodyKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(e.ctrlKey || e.metaKey)) return
    const key = e.key.toLowerCase()
    if (key === 'b') {
      e.preventDefault()
      applyFormat('**', '**', 'bold')
    } else if (key === 'i') {
      e.preventDefault()
      applyFormat('*', '*', 'italic')
    } else if (key === 'u') {
      e.preventDefault()
      applyFormat('__', '__', 'underline')
    } else if (key === 's' && e.shiftKey) {
      e.preventDefault()
      applyFormat('~~', '~~', 'text')
    }
  }

  const entries = workspace.journal.filter((j) =>
    !search.trim() ||
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.body.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="page module-page" data-tour="journal">
      <section className="journal-banner">
        <span className="journal-banner-orb jb-1" aria-hidden="true" />
        <span className="journal-banner-orb jb-2" aria-hidden="true" />
        <div className="journal-banner-art" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="104" height="104" fill="none">
            <rect x="24" y="16" width="72" height="90" rx="10" fill="#fff8ec" stroke="#b4532a" strokeWidth="3" />
            <rect x="24" y="16" width="14" height="90" rx="7" fill="#b4532a" />
            <path d="M48 40h34M48 54h34M48 68h22" stroke="#8a3d1e" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M74 86l12-12 6 6-12 12-8 2 2-8Z" fill="#f0b56b" stroke="#8a3d1e" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="journal-banner-text">
          <span className="eyebrow">Journal &amp; Notes</span>
          <h1>Daily reflections</h1>
          <p>Write a few lines each day. Each entry takes its cover colour from its own title and story.</p>
          <div className="journal-banner-chips">
            <span>📓 {workspace.journal.length} entr{workspace.journal.length === 1 ? 'y' : 'ies'}</span>
            <span>🎨 Cover colours from your words</span>
            <span>🔗 Link entries to areas</span>
          </div>
        </div>
        <div className="journal-banner-side">
          <button type="button" className="primary small" onClick={openNewCompose}>
            + New entry
          </button>
          <input
            type="search"
            className="mod-search"
            placeholder="Search entries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {showCompose && (
        <Modal
          wide
          title={editingId ? 'Edit journal entry' : 'New journal entry'}
          subtitle="Ctrl+B · Ctrl+I · Ctrl+U"
          onClose={cancelEdit}
        >
          <form className="journal-compose journal-modal-form" onSubmit={saveEntry}>
            <div className="journal-mood-row">
              <input
                type="text"
                placeholder="Entry title (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <AppSelect
                value={mood}
                onChange={(v) => setMood(v as JournalEntry['mood'])}
                options={[
                  { value: 'great', label: '😊 Great' },
                  { value: 'good', label: '🙂 Good' },
                  { value: 'calm', label: '😌 Calm' },
                  { value: 'tired', label: '😴 Tired' },
                  { value: 'low', label: '😔 Low' },
                ]}
              />
              <AppSelect
                value={areaId}
                onChange={(v) => setAreaId(v)}
                title="Link to an area"
                options={[
                  { value: '', label: 'No area' },
                  ...categories
                    .filter((c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i)
                    .map((c) => ({ value: c.id, label: c.name, dotColor: THEME_DOT[c.theme] })),
                ]}
              />
            </div>
            <div className="journal-toolbar" role="toolbar" aria-label="Text formatting and icons">
              <div className="journal-format-btns">
                <button type="button" className="j-tool-btn" title="Bold (Ctrl+B)" onClick={() => applyFormat('**', '**', 'bold')}>
                  <strong>B</strong>
                </button>
                <button type="button" className="j-tool-btn" title="Italic (Ctrl+I)" onClick={() => applyFormat('*', '*', 'italic')}>
                  <em>I</em>
                </button>
                <button type="button" className="j-tool-btn" title="Underline (Ctrl+U)" onClick={() => applyFormat('__', '__', 'underline')}>
                  <u>U</u>
                </button>
                <button type="button" className="j-tool-btn" title="Strikethrough (Ctrl+Shift+S)" onClick={() => applyFormat('~~', '~~', 'text')}>
                  <s>S</s>
                </button>
                <button type="button" className="j-tool-btn" title="Heading" onClick={() => applyLinePrefix('## ')}>
                  H
                </button>
                <button type="button" className="j-tool-btn" title="Bullet list" onClick={() => applyLinePrefix('- ')}>
                  • List
                </button>
                <button type="button" className="j-tool-btn" title="Numbered list" onClick={() => applyLinePrefix('1. ')}>
                  1. List
                </button>
                <button type="button" className="j-tool-btn" title="Quote" onClick={() => applyLinePrefix('> ')}>
                  ❝
                </button>
              </div>
              <div className="journal-icon-strip" aria-label="Insert icon">
                {['✨', '💡', '🌿', '🔥', '❤️', '🎯', '📚', '🙏', '⚡', '☀️', '🌙', '💪'].map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    className="j-icon-btn"
                    title={`Insert ${icon}`}
                    onClick={() => insertIcon(icon)}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              ref={bodyRef}
              rows={3}
              placeholder="What happened today? What are you grateful for?"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={handleBodyKeyDown}
              required
              autoFocus
            />
            <div className="journal-compose-actions">
              <button type="submit" className="primary small" style={{ width: 'fit-content' }}>
                {editingId ? 'Update entry' : 'Save entry'}
              </button>
              <button type="button" className="ghost small" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      <div className="journal-list">
        {entries.length === 0 ? (
          <div className="bento-card"><p className="muted">No journal entries yet.</p></div>
        ) : (
          entries.map((entry) => {
            const cover = journalCoverTheme(entry.title, entry.body)
            return (
            <article
              key={entry.id}
              className="bento-card journal-card"
              style={{
                background: `linear-gradient(135deg, ${cover.bg1}, ${cover.bg2})`,
                color: cover.ink,
                ['--jc' as string]: cover.accent,
              }}
            >
              <span className="journal-cover-mark" aria-hidden="true">
                {cover.motif === 'sun' && <svg viewBox="0 0 60 60" width="52" height="52"><circle cx="30" cy="30" r="18" fill={cover.accent} opacity="0.35" /><path d="M30 4v8M30 48v8M4 30h8M48 30h8" stroke={cover.accent} strokeWidth="3" strokeLinecap="round" opacity="0.55" /></svg>}
                {cover.motif === 'waves' && <svg viewBox="0 0 60 60" width="52" height="52"><path d="M2 38 Q15 28 30 36 T58 34" fill="none" stroke={cover.accent} strokeWidth="4" strokeLinecap="round" opacity="0.45" /><path d="M2 48 Q15 38 30 46 T58 44" fill="none" stroke={cover.accent} strokeWidth="4" strokeLinecap="round" opacity="0.3" /></svg>}
                {cover.motif === 'leaves' && <svg viewBox="0 0 60 60" width="52" height="52"><ellipse cx="30" cy="32" rx="22" ry="10" fill={cover.accent} opacity="0.35" transform="rotate(-25 30 32)" /><path d="M10 44 Q28 26 50 20" fill="none" stroke={cover.accent} strokeWidth="3" strokeLinecap="round" opacity="0.55" /></svg>}
                {cover.motif === 'stars' && <svg viewBox="0 0 60 60" width="52" height="52"><path d="M30 8l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1Z" fill={cover.accent} opacity="0.35" /></svg>}
                {cover.motif === 'arches' && <svg viewBox="0 0 60 60" width="52" height="52"><path d="M12 52V30a18 18 0 0 1 36 0v22" fill="none" stroke={cover.accent} strokeWidth="5" opacity="0.35" /></svg>}
                {cover.motif === 'lines' && <svg viewBox="0 0 60 60" width="52" height="52"><path d="M8 20h44M8 32h44M8 44h28" stroke={cover.accent} strokeWidth="4" strokeLinecap="round" opacity="0.35" /></svg>}
              </span>
              <div className="bento-head">
                <div className="journal-head-copy">
                  <h3>{entry.title}</h3>
                  <div className="journal-meta-line">
                    <small className="muted">{entry.date} · Mood: {entry.mood}</small>
                    {entry.categoryId && (
                      <span className="area-link-chip">
                        <i style={{ background: THEME_DOT[categories.find((c) => c.id === entry.categoryId)?.theme ?? 'mind'] }} />
                        {categories.find((c) => c.id === entry.categoryId)?.name ?? 'Area'}
                      </span>
                    )}
                  </div>
                </div>
                <div className="journal-card-actions">
                  <button
                    type="button"
                    className="ghost small"
                    onClick={() => startEdit(entry)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ghost small journal-del-btn"
                    aria-label="Delete entry"
                    onClick={() => {
                      if (editingId === entry.id) cancelEdit()
                      onSaveWorkspace((prev) => ({ ...prev, journal: prev.journal.filter((x) => x.id !== entry.id) }))
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className="journal-body">{renderJournalBody(entry.body)}</div>
            </article>
            )
          })
        )}
      </div>
    </div>
  )
}

export function FinancePage({
  workspace,
  prefs,
  categories,
  onSaveWorkspace,
  onSavePrefs,
}: {
  workspace: WorkspaceData
  prefs: Prefs
  categories: Category[]
  onSaveWorkspace: (next: WorkspaceData | ((prev: WorkspaceData) => WorkspaceData)) => void
  onSavePrefs: (next: Prefs) => void
}) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [kind, setKind] = useState<FinanceEntry['kind']>('expense')
  const today = dateISO()
  const [entryDate, setEntryDate] = useState(today)
  const [areaId, setAreaId] = useState('')
  const [period, setPeriod] = useState<'month' | 'week' | 'last-month' | 'all' | 'custom'>('month')
  const [customFrom, setCustomFrom] = useState(() => `${today.slice(0, 7)}-01`)
  const [customTo, setCustomTo] = useState(today)
  const dedupCategories = categories.filter(
    (c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i,
  )
  const areaOptions = [
    { value: '', label: 'No area' },
    ...dedupCategories.map((c) => ({
      value: c.id,
      label: c.name,
      dotColor: THEME_DOT[c.theme] ?? '#7355ad',
    })),
  ]

  function addEntry(e: React.FormEvent) {
    e.preventDefault()
    const num = Number(amount)
    if (!title.trim() || !Number.isFinite(num) || num <= 0) return
    const dateVal = entryDate || today
    const next: FinanceEntry = {
      id: `fin-${Date.now()}`,
      date: dateVal,
      title: title.trim(),
      amount: num,
      kind,
      category: kind === 'income' ? 'Income' : kind === 'saving' ? 'Saving' : 'Expense',
      categoryId: areaId || null,
      createdAt: Date.now(),
    }
    onSaveWorkspace((prev) => ({
      ...prev,
      habits:
        kind === 'expense'
          ? prev.habits.map((h) =>
              (h.icon === 'finance' || h.id === 'hab-nospend') &&
              (!areaId || !h.categoryId || h.categoryId === areaId)
                ? { ...h, logs: { ...h.logs, [dateVal]: 0 } }
                : h,
            )
          : prev.habits,
      finance: [next, ...prev.finance],
    }))
    setTitle('')
    setAmount('')
  }

  const weekStart = startOfWeekISO(today)
  const weekEnd = addDaysISO(weekStart, 6)
  const monthPrefix = today.slice(0, 7)
  const lastMonthDate = new Date(`${today.slice(0, 7)}-01T12:00:00`)
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1)
  const lastMonthPrefix = dateISO(lastMonthDate).slice(0, 7)

  const filteredEntries = workspace.finance.filter((f) => {
    if (period === 'all') return true
    if (period === 'month') return f.date.startsWith(monthPrefix)
    if (period === 'last-month') return f.date.startsWith(lastMonthPrefix)
    if (period === 'week') return f.date >= weekStart && f.date <= weekEnd
    return f.date >= customFrom && f.date <= customTo
  })
  const spent = filteredEntries.filter((f) => f.kind === 'expense').reduce((s, f) => s + f.amount, 0)
  const saved = filteredEntries.filter((f) => f.kind === 'saving').reduce((s, f) => s + f.amount, 0)
  const income = filteredEntries.filter((f) => f.kind === 'income').reduce((s, f) => s + f.amount, 0)
  const budget = prefs.monthlyBudget ?? 1500
  const budgetPct = Math.min(100, Math.round((spent / Math.max(1, budget)) * 100))
  const periodLabel =
    period === 'month'
      ? 'this month'
      : period === 'week'
        ? 'this week'
        : period === 'last-month'
          ? 'last month'
          : period === 'all'
            ? 'all time'
            : `${customFrom} – ${customTo}`

  return (
    <div className="page module-page" data-tour="finance">
      <div className="page-banner banner-finance">
        <div className="page-banner-copy">
          <span className="eyebrow">Finance</span>
          <h1>Mindful money</h1>
          <p>
            Log spending, income, and savings with dates, filter by any timeline, and connect entries to your life areas.
          </p>
        </div>
        <div className="page-banner-actions">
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
      </div>

      <div className="bento-card fin-filter-card">
        <div className="fin-filter-bar">
          <div className="cal-seg" role="tablist" aria-label="Finance timeline">
            {(
              [
                ['month', 'This month'],
                ['week', 'This week'],
                ['last-month', 'Last month'],
                ['all', 'All time'],
                ['custom', 'Custom'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" className={period === id ? 'active' : ''} onClick={() => setPeriod(id)}>
                {label}
              </button>
            ))}
          </div>
          {period === 'custom' && (
            <div className="fin-custom-dates">
              <AppDateInput value={customFrom} onChange={setCustomFrom} ariaLabel="From date" />
              <span>to</span>
              <AppDateInput value={customTo} onChange={setCustomTo} ariaLabel="To date" />
            </div>
          )}
        </div>
      </div>

      <div className="bento-row-two">
        <div className="bento-card">
          <h2>Spent ({periodLabel})</h2>
          <p className="fin-big">${spent.toLocaleString()} <small className="muted">of ${budget.toLocaleString()}</small></p>
          <div className="bar"><i style={{ width: `${budgetPct}%`, background: budgetPct > 90 ? '#c9425c' : '#b4532a' }} /></div>
        </div>
        <div className="bento-card">
          <h2>Saved &amp; Income ({periodLabel})</h2>
          <p className="fin-big">${saved.toLocaleString()} <small className="muted">saved · ${income.toLocaleString()} income</small></p>
          <small className="muted">Keep logging no-spend days in Habits to build your streak.</small>
        </div>
      </div>

      <form className="bento-card mod-form" onSubmit={addEntry}>
        <input type="text" placeholder="Item (e.g. Coffee, Groceries)" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="number" min={0.01} step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 110 }} required />
        <AppSelect
          value={kind}
          onChange={(v) => setKind(v as FinanceEntry['kind'])}
          options={[
            { value: 'expense', label: 'Expense' },
            { value: 'saving', label: 'Saving' },
            { value: 'income', label: 'Income' },
          ]}
        />
        <AppDateInput value={entryDate} onChange={setEntryDate} ariaLabel="Transaction date" />
        <AppSelect
          value={areaId}
          onChange={(v) => setAreaId(v)}
          title="Link to an area"
          options={areaOptions}
        />
        <button type="submit" className="primary small">+ Log</button>
      </form>

      <div className="bento-card">
        {filteredEntries.length === 0 ? (
          <p className="muted">No entries in this period.</p>
        ) : (
          <ul className="fin-list">
            {filteredEntries.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <small className="muted">{item.date} · {item.kind}</small>
                  {item.categoryId && (
                    <span className="area-link-chip">
                      <i style={{ background: THEME_DOT[categories.find((c) => c.id === item.categoryId)?.theme ?? 'mind'] }} />
                      {categories.find((c) => c.id === item.categoryId)?.name ?? 'Area'}
                    </span>
                  )}
                </div>
                <div className="fin-right">
                  <strong>{item.kind === 'expense' ? '−' : '+'}${item.amount.toFixed(2)}</strong>
                  <button
                    type="button"
                    className="icon-close-sm"
                    onClick={() => onSaveWorkspace((prev) => ({ ...prev, finance: prev.finance.filter((x) => x.id !== item.id) }))}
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
  steps = [],
  today,
  onSave,
  onDelete,
  onClose,
}: {
  habit: Habit
  categories: Category[]
  resolutions: Resolution[]
  steps?: Step[]
  today: string
  onSave: (next: Habit) => void
  onDelete: () => void
  onClose: () => void
}) {
  useBackClose(true, onClose)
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
  const [onceDate, setOnceDate] = useState(habit.onceDate ?? today)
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
      onceDate: occurrence === 'once' ? (onceDate || today) : null,
      reminderTime: time || null,
      alarmTone: tone,
      linkedResolutionId: resId || null,
    })
  }

  return createPortal(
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
          <div className="modal-field">
            <span>Life area</span>
            <AppSelect
              value={categoryId}
              onChange={(v) => setCategoryId(v)}
              disabled={categories.length === 0}
              options={categories
                .filter((c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i)
                .map((cat) => ({ value: cat.id, label: cat.name, dotColor: THEME_DOT[cat.theme] }))}
            />
          </div>
          <div className="modal-field">
            <span>Occurrence</span>
            <AppSelect
              value={occurrence}
              onChange={(v) => {
                const next = v as 'once' | 'daily' | 'weekly'
                setOccurrence(next)
                if (next === 'daily') setDays(ALL_DAYS)
                else if (next === 'weekly') setDays((prev) => (prev.length > 0 ? prev : ALL_DAYS))
                else setDays([])
              }}
              options={[
                { value: 'once', label: 'One time' },
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
              ]}
            />
          </div>
          {occurrence === 'once' && (
            <div className="modal-field">
              <span>Date (default today)</span>
              <AppDateInput value={onceDate || today} onChange={(iso) => setOnceDate(iso || today)} ariaLabel="Habit date" />
            </div>
          )}
          <div className="modal-field">
            <span>Reminder time (optional)</span>
            <AppTimeInput value={time} onChange={setTime} ariaLabel="Reminder time" />
          </div>
          {(() => {
            const steplessResolutions = resolutions.filter(
              (r) => !steps.some((s) => s.resolutionId === r.id),
            )
            if (steplessResolutions.length === 0) return null
            return (
              <div className="modal-field full">
                <span>Supports resolution</span>
                <AppSelect
                  value={resId}
                  onChange={(v) => setResId(v)}
                  options={[
                    { value: '', label: 'Individual habit (no link)' },
                    ...steplessResolutions.map((r) => ({ value: r.id, label: r.title })),
                  ]}
                />
              </div>
            )
          })()}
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
    </div>,
    document.body,
  )
}

export function HistoryPage({
  workspace,
  categories,
  resolutions,
  steps = [],
  onSaveWorkspace,
}: {
  workspace: WorkspaceData
  categories: Category[]
  resolutions: Resolution[]
  steps?: Step[]
  onSaveWorkspace: (next: WorkspaceData | ((prev: WorkspaceData) => WorkspaceData)) => void
}) {
  const today = dateISO()
  const dedupCategories = categories.filter(
    (c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i,
  )
  const areaOptions = [
    { value: '', label: 'No area' },
    ...dedupCategories.map((c) => ({
      value: c.id,
      label: c.name,
      dotColor: THEME_DOT[c.theme] ?? '#7355ad',
    })),
  ]
  const [editing, setEditing] = useState<Habit | null>(null)
  const [deleteConfirmHabit, setDeleteConfirmHabit] = useState<Habit | null>(null)
  useBackClose(Boolean(deleteConfirmHabit), () => setDeleteConfirmHabit(null))
  const [filter, setFilter] = useState<'all' | 'done' | 'open'>('all')
  const [areaFilter, setAreaFilter] = useState('')
  const [search, setSearch] = useState('')

  const doneToday = workspace.habits.filter((h) => isHabitDoneOn(h, today)).length
  const streaks = workspace.habits.map((h) => habitStreak(h, today))
  const bestStreak = streaks.length > 0 ? Math.max(...streaks) : 0
  const areaCount = new Set(
    workspace.habits.map((h) => h.categoryId).filter(Boolean),
  ).size
  const linkedResolutions = new Set(
    workspace.habits
      .map(
        (h) =>
          resolutions.find((r) => r.id === h.linkedResolutionId || r.linkedHabitId === h.id)?.id,
      )
      .filter(Boolean),
  ).size

  function toggleDoneToday(habitId: string) {
    onSaveWorkspace((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h
        const done = isHabitDoneOn(h, today)
        return { ...h, logs: { ...h.logs, [today]: done ? 0 : h.target } }
      }),
    }))
  }

  function requestDeleteHabit(habit: Habit) {
    if (habit.cadence === 'once') {
      onSaveWorkspace((prev) => ({
        ...prev,
        habits: prev.habits.filter((x) => x.id !== habit.id),
      }))
      return
    }
    setDeleteConfirmHabit(habit)
  }

  const query = search.trim().toLowerCase()
  const visibleHabits = workspace.habits
    .filter((h) => {
      if (h.excludedDates?.includes(today)) return false
      if (query && !h.title.toLowerCase().includes(query)) return false
      const done = isHabitDoneOn(h, today)
      if (filter === 'done' && !done) return false
      if (filter === 'open' && done) return false
      if (areaFilter && (areaFilter === 'none' ? Boolean(h.categoryId) : h.categoryId !== areaFilter))
        return false
      return true
    })

  return (
    <div className="page module-page history-page" data-tour="history">
      <div className="history-head">
        <div className="history-head-text">
          <span className="eyebrow">History &amp; Schedule</span>
          <h1>Your habit story</h1>
          <p className="muted">
            One-time tasks, daily and weekly habits — linked to your areas and resolutions.
          </p>
        </div>
        <div className="history-stats">
          <div className="history-stat">
            <span>Done today</span>
            <strong>{doneToday}<small>/{workspace.habits.length}</small></strong>
          </div>
          <div className="history-stat">
            <span>Best streak</span>
            <strong>{bestStreak}<small> days</small></strong>
          </div>
          <div className="history-stat">
            <span>Active areas</span>
            <strong>{areaCount}</strong>
          </div>
          <div className="history-stat">
            <span>Resolutions linked</span>
            <strong>{linkedResolutions}</strong>
          </div>
        </div>
      </div>

      <section className="history-heat">
        <ConsistencyCard workspace={workspace} steps={steps} today={today} />
      </section>

      <section className="history-section">
        <div className="history-sec-head">
          <div>
            <h2>Habits &amp; schedules</h2>
            <p className="muted">Edit a habit to change its date, occurrence, days, time or alarm.</p>
          </div>
          <div className="history-filters">
            <div className="list-search list-search-inline">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search habits…"
                aria-label="Search habits"
              />
            </div>
            <div className="cal-seg">
              {(['all', 'done', 'open'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={filter === f ? 'active' : ''}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? 'All' : f === 'done' ? 'Done today' : 'Open today'}
                </button>
              ))}
            </div>
            {categories.length > 0 && (
              <AppSelect
                className="area-filter-select"
                value={areaFilter}
                onChange={(v) => setAreaFilter(v)}
                ariaLabel="Filter habits by area"
                options={[
                  { value: '', label: 'All areas' },
                  ...categories
                    .filter((c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i)
                    .map((c) => ({ value: c.id, label: c.name, dotColor: THEME_DOT[c.theme] })),
                  { value: 'none', label: 'No area' },
                ]}
              />
            )}
          </div>
        </div>

        {visibleHabits.length === 0 ? (
          <div className="history-empty">
            <strong>No habits to show</strong>
            <p className="muted">
              {workspace.habits.length === 0
                ? 'Add a one-time task or habit on the Today page.'
                : 'Try another filter or area.'}
            </p>
          </div>
        ) : (
          <div className="history-grid">
            {visibleHabits.map((h) => {
              const st = habitStreak(h, today)
              const todayValue = h.logs[today] ?? 0
              const totalDays = Object.values(h.logs).filter((v) => v >= h.target).length
              const done = isHabitDoneOn(h, today)
              const area = categories.find((c) => c.id === h.categoryId)
              const linked = resolutions.find(
                (r) => r.id === h.linkedResolutionId || r.linkedHabitId === h.id,
              )
              const pct = Math.min(100, Math.round((todayValue / Math.max(1, h.target)) * 100))
              const accent = HABIT_ACCENTS[resolvedHabitColor(h, categories)] ?? '#b4532a'
              return (
                <article
                  key={h.id}
                  className={`history-card ${done ? 'is-done' : ''}`}
                  style={{ ['--hc' as string]: accent }}
                >
                  <div className="history-card-top">
                    {area ? (
                      <span className="history-area" data-theme={area.theme}>{area.name}</span>
                    ) : (
                      <span className="history-area is-none">No area</span>
                    )}
                    <span className="history-streak" title="Current streak">
                      <StreakFlame streak={st} size={14} /> {st}{h.cadence === 'weekly' ? 'w' : 'd'}
                    </span>
                  </div>
                  <h3>{h.title}</h3>
                  <div className="history-pills">
                    <span className="hist-chip">🔁 {habitScheduleText(h)}</span>
                    <span className="hist-chip">{h.reminderTime ? `⏰ ${h.reminderTime}` : 'No reminder'}</span>
                    {h.cadence === 'once' && <span className="hist-chip once">One-time task</span>}
                    {linked && <span className="hist-chip target">🎯 {linked.title}</span>}
                  </div>
                  <div className="history-progress">
                    <div className="bar">
                      <i style={{ width: `${pct}%`, background: accent }} />
                    </div>
                    <small>
                      {Math.min(todayValue, h.target)}/{h.target} {h.unit || 'today'} · {totalDays} done
                    </small>
                  </div>
                  <div className="history-card-actions">
                    <button
                      type="button"
                      className={`small ${done ? 'ghost is-done-btn' : 'primary'}`}
                      onClick={() => toggleDoneToday(h.id)}
                      title={done ? 'Clear today and reset this habit' : 'Mark this habit done for today'}
                    >
                      {done ? '↺ Reset' : 'Mark done'}
                    </button>
                    <button type="button" className="ghost small" onClick={() => setEditing(h)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="ghost small danger-text"
                      aria-label={`Delete ${h.title}`}
                      onClick={() => requestDeleteHabit(h)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {editing && (
        <HistoryHabitModal
          key={editing.id}
          habit={editing}
          categories={categories}
          resolutions={resolutions}
          steps={steps}
          today={today}
          onClose={() => setEditing(null)}
          onDelete={() => {
            const target = editing
            setEditing(null)
            requestDeleteHabit(target)
          }}
          onSave={(next) => {
            onSaveWorkspace((prev) => ({
              ...prev,
              habits: prev.habits.map((x) => (x.id === next.id ? next : x)),
            }))
            setEditing(null)
          }}
        />
      )}

      {deleteConfirmHabit &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setDeleteConfirmHabit(null)}>
            <div className="modal delete-recur-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h2>Delete recurring habit?</h2>
                <button type="button" className="modal-close-btn" onClick={() => setDeleteConfirmHabit(null)} aria-label="Close">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="muted">
                <strong>{deleteConfirmHabit.title}</strong> repeats {deleteConfirmHabit.cadence === 'weekly' ? 'weekly' : 'daily'}. Remove only today&apos;s occurrence or delete all recurring occurrences?
              </p>
              <div className="delete-recur-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    const targetId = deleteConfirmHabit.id
                    onSaveWorkspace((prev) => ({
                      ...prev,
                      habits: prev.habits.map((h) =>
                        h.id === targetId
                          ? { ...h, excludedDates: [...(h.excludedDates ?? []), today] }
                          : h,
                      ),
                    }))
                    setDeleteConfirmHabit(null)
                  }}
                >
                  Delete only today
                </button>
                <button
                  type="button"
                  className="primary danger-btn"
                  onClick={() => {
                    const targetId = deleteConfirmHabit.id
                    onSaveWorkspace((prev) => ({
                      ...prev,
                      habits: prev.habits.filter((h) => h.id !== targetId),
                    }))
                    setDeleteConfirmHabit(null)
                  }}
                >
                  Delete all recurring
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
