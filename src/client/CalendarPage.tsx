import { useMemo, useState } from 'react'
import type { CalendarEvent, DailyTask, Habit, Prefs, WorkspaceData } from '../shared/types'
import {
  addDaysISO,
  buildGoogleCalendarLink,
  dateISO,
  downloadIcsFile,
  isHabitDoneOn,
  startOfWeekISO,
} from './workspace'

type CalView = 'month' | 'week' | 'day' | 'plan'

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7) // 7 am .. 9 pm

function fmtHour(h: number): string {
  if (h === 12) return '12 pm'
  return h > 12 ? `${h - 12} pm` : `${h} am`
}

function fmtShortRange(startIso: string, endIso: string): string {
  const s = new Date(`${startIso}T12:00:00`)
  const e = new Date(`${endIso}T12:00:00`)
  const m1 = s.toLocaleDateString(undefined, { month: 'short' })
  const m2 = e.toLocaleDateString(undefined, { month: 'short' })
  return `${s.getDate()} ${m1} – ${e.getDate()} ${m2}`
}

export function CalendarPage({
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
  const today = dateISO()
  const [cursor, setCursor] = useState(today)
  const [view, setView] = useState<CalView>('week')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CalendarEvent | null>(null)

  const [title, setTitle] = useState('')
  const [evDate, setEvDate] = useState(today)
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')
  const [allDay, setAllDay] = useState(false)
  const [color, setColor] = useState<CalendarEvent['color']>('slate')
  const [notes, setNotes] = useState('')
  const [syncGoogle, setSyncGoogle] = useState(Boolean(prefs.googleCalendarSync))

  const weekStart = startOfWeekISO(cursor)
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i)),
    [weekStart],
  )

  const monthDays = useMemo(() => {
    const [y, m] = cursor.split('-').map(Number)
    const first = new Date(y!, (m ?? 1) - 1, 1)
    const startOffset = (first.getDay() + 6) % 7
    const gridStart = addDaysISO(dateISO(first), -startOffset)
    return Array.from({ length: 42 }, (_, i) => addDaysISO(gridStart, i))
  }, [cursor])

  function openNew(dateStr = cursor, hour = 9) {
    setEditing(null)
    setTitle('')
    setEvDate(dateStr)
    setStartTime(`${String(hour).padStart(2, '0')}:00`)
    setEndTime(`${String(Math.min(22, hour + 1)).padStart(2, '0')}:00`)
    setAllDay(false)
    setColor('slate')
    setNotes('')
    setSyncGoogle(Boolean(prefs.googleCalendarSync))
    setModalOpen(true)
  }

  function openEdit(ev: CalendarEvent) {
    setEditing(ev)
    setTitle(ev.title)
    setEvDate(ev.date)
    setStartTime(ev.startTime || '09:00')
    setEndTime(ev.endTime || '10:00')
    setAllDay(ev.allDay)
    setColor(ev.color)
    setNotes(ev.notes || '')
    setSyncGoogle(Boolean(ev.googleSynced || prefs.googleCalendarSync))
    setModalOpen(true)
  }

  function saveEvent(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const nextEv: CalendarEvent = {
      id: editing ? editing.id : `ev-${Date.now()}`,
      title: title.trim(),
      date: evDate,
      startTime: allDay ? '' : startTime,
      endTime: allDay ? '' : endTime,
      allDay,
      color,
      notes: notes.trim(),
      googleSynced: syncGoogle,
    }
    const nextEvents = editing
      ? workspace.events.map((item) => (item.id === editing.id ? nextEv : item))
      : [...workspace.events, nextEv]
    onSaveWorkspace({ ...workspace, events: nextEvents })
    setModalOpen(false)
    if (syncGoogle) {
      window.open(buildGoogleCalendarLink(nextEv), '_blank', 'noopener,noreferrer')
    }
  }

  function deleteEvent(id: string) {
    onSaveWorkspace({
      ...workspace,
      events: workspace.events.filter((e) => e.id !== id),
    })
    setModalOpen(false)
  }

  function shift(dir: -1 | 1) {
    if (view === 'day') setCursor(addDaysISO(cursor, dir))
    else if (view === 'month') setCursor(addDaysISO(cursor, dir * 28))
    else setCursor(addDaysISO(cursor, dir * 7))
  }

  function habitDotsFor(d: string, habits: Habit[]) {
    return habits.slice(0, 6).map((h) => ({
      id: h.id,
      done: isHabitDoneOn(h, d),
      title: h.title,
    }))
  }

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const nowTopPx = Math.max(0, ((nowMinutes - 7 * 60) / 60) * 56)

  const headerTitle =
    view === 'month'
      ? new Date(`${cursor}T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
      : view === 'day'
        ? new Date(`${cursor}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })
        : fmtShortRange(weekDays[0]!, weekDays[6]!)

  return (
    <div className="page calendar-page" data-tour="calendar">
      <div className="cal-top">
        <div>
          <span className="eyebrow">Calendar</span>
          <h1>{headerTitle}</h1>
        </div>

        <div className="cal-controls">
          <div className="cal-nav-group">
            <button type="button" className="ghost small" onClick={() => shift(-1)} aria-label="Previous">‹</button>
            <button type="button" className="ghost small" onClick={() => setCursor(today)}>Today</button>
            <button type="button" className="ghost small" onClick={() => shift(1)} aria-label="Next">›</button>
          </div>

          <div className="cal-seg" role="tablist">
            {(['month', 'week', 'day', 'plan'] as CalView[]).map((v) => (
              <button
                key={v}
                type="button"
                className={view === v ? 'active' : ''}
                onClick={() => setView(v)}
              >
                {v[0]!.toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>

          <label className="cal-gcal-toggle" title="Optional: open Google Calendar when adding events">
            <input
              type="checkbox"
              checked={Boolean(prefs.googleCalendarSync)}
              onChange={(e) => onSavePrefs({ ...prefs, googleCalendarSync: e.target.checked })}
            />
            <span>Google Calendar sync</span>
          </label>

          <button
            type="button"
            className="ghost small"
            onClick={() => downloadIcsFile(workspace.events)}
            title="Download .ics file for Google / Apple / Android Calendar"
          >
            Export .ics
          </button>

          <button type="button" className="primary small" onClick={() => openNew()}>
            + Event
          </button>
        </div>
      </div>

      {view === 'week' && (
        <div className="cal-week-wrap">
          <div className="cal-week-head">
            <div className="cal-time-col" />
            {weekDays.map((d) => {
              const dt = new Date(`${d}T12:00:00`)
              const dow = dt.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase()
              const isToday = d === today
              const dots = habitDotsFor(d, workspace.habits)
              return (
                <div key={d} className={`cal-day-head ${isToday ? 'is-today' : ''}`}>
                  <small>{dow}</small>
                  <span className="cal-day-num">{dt.getDate()}</span>
                  <div className="cal-habit-dots">
                    {dots.map((dot) => (
                      <i key={dot.id} className={dot.done ? 'done' : ''} title={dot.title} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="cal-allday-row">
            <div className="cal-time-col"><small>all day</small></div>
            {weekDays.map((d) => {
              const allDays = workspace.events.filter((e) => e.date === d && e.allDay)
              return (
                <div key={d} className="cal-allday-cell">
                  {allDays.map((ev) => (
                    <button key={ev.id} type="button" className={`cal-ev-pill c-${ev.color}`} onClick={() => openEdit(ev)}>
                      {ev.title}
                    </button>
                  ))}
                </div>
              )
            })}
          </div>

          <div className="cal-grid-body">
            <div className="cal-hours-col">
              {HOURS.map((h) => (
                <div key={h} className="cal-hour-label">{fmtHour(h)}</div>
              ))}
            </div>
            {weekDays.map((d) => {
              const dayEvents = workspace.events.filter((e) => e.date === d && !e.allDay && e.startTime)
              const dayTasks: DailyTask[] = workspace.tasks.filter((t) => t.date === d && !t.done)
              return (
                <div key={d} className="cal-day-col">
                  {HOURS.map((h) => (
                    <div key={h} className="cal-slot" onClick={() => openNew(d, h)} />
                  ))}
                  {d === today && nowMinutes >= 7 * 60 && nowMinutes <= 22 * 60 && (
                    <div className="cal-now-line" style={{ top: `${nowTopPx}px` }}>
                      <i />
                    </div>
                  )}
                  {dayEvents.map((ev) => {
                    const [sh, sm] = ev.startTime.split(':').map(Number)
                    const [eh, em] = (ev.endTime || ev.startTime).split(':').map(Number)
                    const startM = (sh ?? 9) * 60 + (sm ?? 0)
                    const endM = Math.max(startM + 30, (eh ?? 10) * 60 + (em ?? 0))
                    const top = ((startM - 7 * 60) / 60) * 56
                    const height = Math.max(28, ((endM - startM) / 60) * 56)
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        className={`cal-event c-${ev.color}`}
                        style={{ top: `${top}px`, height: `${height}px` }}
                        onClick={(e) => {
                          e.stopPropagation()
                          openEdit(ev)
                        }}
                      >
                        <strong>{ev.title}</strong>
                        <small>{ev.startTime} – {ev.endTime}</small>
                      </button>
                    )
                  })}
                  {dayTasks.slice(0, 3).map((t, i) => (
                    <a
                      key={t.id}
                      href={buildGoogleCalendarLink({
                        id: t.id,
                        title: t.title,
                        date: t.date,
                        startTime: t.timeSlot || '09:00',
                        endTime: t.timeSlot || '09:30',
                        allDay: !t.timeSlot,
                        color: 'slate',
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cal-task-chip"
                      style={{ bottom: `${8 + i * 32}px` }}
                      title="Click to add task to Google Calendar"
                    >
                      {t.timeSlot ? `${t.timeSlot} ` : ''}{t.title} ↗
                    </a>
                  ))}
                </div>
              )
            })}
              {workspace.tasks
                .filter((t) => t.timeSlot)
                .map((t) => (
                  <div key={t.id} className="cal-agenda-row c-slate">
                    <div>
                      <strong>Task: {t.title}</strong>
                      <small>{t.date} · {t.timeSlot}</small>
                    </div>
                    <a
                      href={buildGoogleCalendarLink({
                        id: t.id,
                        title: t.title,
                        date: t.date,
                        startTime: t.timeSlot || '09:00',
                        endTime: t.timeSlot || '09:30',
                        allDay: false,
                        color: 'slate',
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ghost small"
                    >
                      Google Calendar ↗
                    </a>
                  </div>
                ))}
          </div>
        </div>
      )}

      {view === 'month' && (
        <div className="cal-month-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="cal-month-dow">{d}</div>
          ))}
          {monthDays.map((d) => {
            const dt = new Date(`${d}T12:00:00`)
            const evs = workspace.events.filter((e) => e.date === d)
            const tks = workspace.tasks.filter((t) => t.date === d && t.timeSlot)
            const outside = d.slice(0, 7) !== cursor.slice(0, 7)
            return (
              <div
                key={d}
                className={`cal-month-cell ${d === today ? 'is-today' : ''} ${outside ? 'is-outside' : ''}`}
                onClick={() => openNew(d, 9)}
              >
                <div className="cal-month-num">{dt.getDate()}</div>
                {evs.slice(0, 2).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    className={`cal-ev-pill c-${ev.color}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      openEdit(ev)
                    }}
                  >
                    {ev.title}
                  </button>
                ))}
                {tks.slice(0, 2).map((t) => (
                  <a
                    key={t.id}
                    href={buildGoogleCalendarLink({
                      id: t.id,
                      title: t.title,
                      date: t.date,
                      startTime: t.timeSlot || '09:00',
                      endTime: t.timeSlot || '09:30',
                      allDay: false,
                      color: 'slate',
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cal-ev-pill c-slate"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {t.timeSlot} {t.title} ↗
                  </a>
                ))}
              </div>
            )
          })}
        </div>
      )}

      {view === 'day' && (
        <div className="bento-card cal-day-detail">
          <div className="bento-head">
            <h2>Schedule for {cursor}</h2>
            <button type="button" className="primary small" onClick={() => openNew(cursor, 9)}>+ Add event</button>
          </div>
          {workspace.events.filter((e) => e.date === cursor).length === 0 &&
          workspace.tasks.filter((t) => t.date === cursor && t.timeSlot).length === 0 ? (
            <p className="muted">No events scheduled for this day.</p>
          ) : (
            <div className="cal-agenda-list">
              {workspace.events
                .filter((e) => e.date === cursor)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((ev) => (
                  <div key={ev.id} className={`cal-agenda-row c-${ev.color}`} onClick={() => openEdit(ev)}>
                    <div>
                      <strong>{ev.title}</strong>
                      <small>{ev.allDay ? 'All day' : `${ev.startTime} – ${ev.endTime}`}</small>
                    </div>
                    <a
                      href={buildGoogleCalendarLink(ev)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ghost small"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Add to Google Calendar ↗
                    </a>
                  </div>
                ))}
              {workspace.tasks
                .filter((t) => t.date === cursor && t.timeSlot)
                .map((t) => (
                  <div key={t.id} className="cal-agenda-row c-slate">
                    <div>
                      <strong>Task: {t.title}</strong>
                      <small>{t.timeSlot}</small>
                    </div>
                    <a
                      href={buildGoogleCalendarLink({
                        id: t.id,
                        title: t.title,
                        date: t.date,
                        startTime: t.timeSlot || '09:00',
                        endTime: t.timeSlot || '09:30',
                        allDay: false,
                        color: 'slate',
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ghost small"
                    >
                      Add to Google Calendar ↗
                    </a>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {view === 'plan' && (
        <div className="bento-card cal-plan-view">
          <h2>Upcoming plan</h2>
          <div className="cal-agenda-list">
            {workspace.events
              .slice()
              .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
              .map((ev) => (
                <div key={ev.id} className={`cal-agenda-row c-${ev.color}`} onClick={() => openEdit(ev)}>
                  <div>
                    <strong>{ev.title}</strong>
                    <small>{ev.date} · {ev.allDay ? 'All day' : `${ev.startTime} – ${ev.endTime}`}</small>
                  </div>
                  <a
                    href={buildGoogleCalendarLink(ev)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ghost small"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Google Calendar ↗
                  </a>
                </div>
              ))}
              {workspace.tasks
                .filter((t) => t.timeSlot)
                .map((t) => (
                  <div key={t.id} className="cal-agenda-row c-slate">
                    <div>
                      <strong>Task: {t.title}</strong>
                      <small>{t.date} · {t.timeSlot}</small>
                    </div>
                    <a
                      href={buildGoogleCalendarLink({
                        id: t.id,
                        title: t.title,
                        date: t.date,
                        startTime: t.timeSlot || '09:00',
                        endTime: t.timeSlot || '09:30',
                        allDay: false,
                        color: 'slate',
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ghost small"
                    >
                      Google Calendar ↗
                    </a>
                  </div>
                ))}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={saveEvent}>
            <div className="modal-head">
              <h2>{editing ? 'Edit event' : 'New event'}</h2>
              <button type="button" className="ghost small" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <label>
              <span>Title</span>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Team stand-up, Deep work..." />
            </label>
            <div className="modal-row">
              <label>
                <span>Date</span>
                <input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} required />
              </label>
              <label className="check-inline">
                <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
                <span>All day</span>
              </label>
            </div>
            {!allDay && (
              <div className="modal-row">
                <label>
                  <span>Start</span>
                  <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                </label>
                <label>
                  <span>End</span>
                  <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </label>
              </div>
            )}
            <label>
              <span>Color</span>
              <select value={color} onChange={(e) => setColor(e.target.value as CalendarEvent['color'])}>
                <option value="slate">Slate Blue</option>
                <option value="clay">Warm Clay</option>
                <option value="plum">Plum</option>
                <option value="olive">Olive</option>
                <option value="sage">Sage</option>
              </select>
            </label>
            <label>
              <span>Notes</span>
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional details" />
            </label>
            <label className="check-inline">
              <input type="checkbox" checked={syncGoogle} onChange={(e) => setSyncGoogle(e.target.checked)} />
              <span>Also open in Google Calendar on save</span>
            </label>
            <div className="modal-actions">
              {editing && (
                <button type="button" className="ghost danger-text" onClick={() => deleteEvent(editing.id)}>
                  Delete
                </button>
              )}
              <button type="submit" className="primary">Save event</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
