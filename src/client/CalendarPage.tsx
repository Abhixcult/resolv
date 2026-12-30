import { useEffect, useMemo, useState } from 'react'
import type { CalendarEvent, DailyTask, Habit, Prefs, WorkspaceData } from '../shared/types'
import { clearGcalToken, connectGoogleCalendar, getGcalToken } from './gcal'
import {
  addDaysISO,
  buildGoogleCalendarLink,
  dateISO,
  downloadIcsFile,
  habitOccurrence,
  isHabitDoneOn,
  isHabitScheduledOn,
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
  const [dragOverKey, setDragOverKey] = useState<string | null>(null)
  const [touchDrag, setTouchDrag] = useState<{ kind: 'habit' | 'event'; id: string; fromDate: string } | null>(null)
  const [syncNote, setSyncNote] = useState('')
  const [, setGcalTick] = useState(0)
  useEffect(() => {
    const refresh = () => setGcalTick((t) => t + 1)
    window.addEventListener('resolv:gcal', refresh)
    return () => window.removeEventListener('resolv:gcal', refresh)
  }, [])
  const gcalEnabled = Boolean(prefs.googleCalendarSync)
  const gcalConnected = Boolean(getGcalToken())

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
      // The app-level auto-sync pushes this item to Google Calendar and marks it.
      googleSynced: false,
      googleEventId: editing?.googleEventId ?? null,
    }
    const nextEvents = editing
      ? workspace.events.map((item) => (item.id === editing.id ? nextEv : item))
      : [...workspace.events, nextEv]
    onSaveWorkspace({ ...workspace, events: nextEvents })
    setModalOpen(false)
  }

  function moveEventTo(evId: string, targetDate: string, targetHour?: number) {
    const ev = workspace.events.find((item) => item.id === evId)
    if (!ev) return
    let nextStart = ev.startTime
    let nextEnd = ev.endTime
    if (typeof targetHour === 'number' && !ev.allDay) {
      const [sh, sm] = (ev.startTime || '09:00').split(':').map(Number)
      const [eh, em] = (ev.endTime || '10:00').split(':').map(Number)
      const dur = Math.max(30, ((eh ?? 10) * 60 + (em ?? 0)) - ((sh ?? 9) * 60 + (sm ?? 0)))
      const newStartMin = targetHour * 60
      const newEndMin = Math.min(23 * 60, newStartMin + dur)
      nextStart = `${String(Math.floor(newStartMin / 60)).padStart(2, '0')}:00`
      nextEnd = `${String(Math.floor(newEndMin / 60)).padStart(2, '0')}:${String(newEndMin % 60).padStart(2, '0')}`
    }
    const updated: CalendarEvent = {
      ...ev,
      date: targetDate,
      startTime: nextStart,
      endTime: nextEnd,
      googleSynced: false,
      googleEventId: ev.googleEventId ?? null,
    }
    onSaveWorkspace({
      ...workspace,
      events: workspace.events.map((item) => (item.id === evId ? updated : item)),
    })
  }

  function moveHabitToDate(habitId: string, fromDate: string, toDate: string, targetHour?: number) {
    const habit = workspace.habits.find((h) => h.id === habitId)
    if (!habit) return
    const fromVal = habit.logs[fromDate] ?? 0
    const nextLogs = { ...habit.logs }
    if (fromDate !== toDate && fromVal > 0) {
      delete nextLogs[fromDate]
      nextLogs[toDate] = Math.max(nextLogs[toDate] ?? 0, fromVal)
    }
    let nextDays = habit.daysOfWeek
    let nextOnceDate = habit.onceDate
    if (fromDate !== toDate) {
      const fromDow = new Date(`${fromDate}T12:00:00`).getDay()
      const toDow = new Date(`${toDate}T12:00:00`).getDay()
      if (habitOccurrence(habit) === 'once') {
        nextOnceDate = toDate
      } else if (habit.daysOfWeek && habit.daysOfWeek.length > 0) {
        const filtered = habit.daysOfWeek.filter((d) => d !== fromDow)
        if (!filtered.includes(toDow)) filtered.push(toDow)
        nextDays = filtered.sort()
      } else {
        nextDays = [toDow]
      }
    }
    const nextTime =
      typeof targetHour === 'number'
        ? `${String(targetHour).padStart(2, '0')}:00`
        : habit.reminderTime
    onSaveWorkspace({
      ...workspace,
      habits: workspace.habits.map((h) =>
        h.id === habitId
          ? {
              ...h,
              logs: nextLogs,
              daysOfWeek: nextDays,
              onceDate: nextOnceDate,
              reminderTime: nextTime,
            }
          : h,
      ),
    })
  }

  useEffect(() => {
    if (!touchDrag) return
    const onMove = (e: PointerEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cal-date]') as HTMLElement | null
      if (el?.dataset.calDate) {
        const hourPart = el.dataset.calHour !== undefined ? `-${el.dataset.calHour}` : ''
        setDragOverKey(`touch-${el.dataset.calDate}${hourPart}`)
      } else {
        setDragOverKey(null)
      }
    }
    const onUp = (e: PointerEvent) => {
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cal-date]') as HTMLElement | null
      const toDate = target?.dataset.calDate
      const hourAttr = target?.dataset.calHour
      const toHour = hourAttr !== undefined ? Number(hourAttr) : undefined
      if (toDate) {
        if (touchDrag.kind === 'habit') moveHabitToDate(touchDrag.id, touchDrag.fromDate, toDate, toHour)
        else moveEventTo(touchDrag.id, toDate, toHour)
      }
      setTouchDrag(null)
      setDragOverKey(null)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [touchDrag])

  function handleDropOnDate(e: React.DragEvent, targetDate: string, targetHour?: number) {
    e.preventDefault()
    setDragOverKey(null)
    const raw = e.dataTransfer.getData('text/plain')
    if (!raw) return
    if (raw.startsWith('event:')) {
      moveEventTo(raw.slice(6), targetDate, targetHour)
    } else if (raw.startsWith('habit:')) {
      const [, habitId, fromDate] = raw.split(':')
      if (habitId && fromDate) moveHabitToDate(habitId, fromDate, targetDate, targetHour)
    }
  }

  function startTouchDrag(kind: 'habit' | 'event', id: string, fromDate: string, e: React.PointerEvent) {
    if (e.pointerType !== 'touch') return
    setTouchDrag({ kind, id, fromDate })
  }

  function endTouchDrag(e: React.PointerEvent) {
    if (!touchDrag) return
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cal-date]') as HTMLElement | null
    const toDate = target?.dataset.calDate
    const hourAttr = target?.dataset.calHour
    const toHour = hourAttr !== undefined ? Number(hourAttr) : undefined
    if (toDate) {
      if (touchDrag.kind === 'habit') moveHabitToDate(touchDrag.id, touchDrag.fromDate, toDate, toHour)
      else moveEventTo(touchDrag.id, toDate, toHour)
    }
    setTouchDrag(null)
    setDragOverKey(null)
  }

  function deleteEvent(id: string) {
    onSaveWorkspace({
      ...workspace,
      events: workspace.events.filter((e) => e.id !== id),
    })
    setModalOpen(false)
  }

  function toggleTaskDone(taskId: string) {
    onSaveWorkspace({
      ...workspace,
      tasks: workspace.tasks.map((t) =>
        t.id === taskId ? { ...t, done: !t.done, googleSynced: false } : t,
      ),
    })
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

          <button
            type="button"
            className={`cal-gcal-pill ${gcalEnabled ? 'active' : ''} ${gcalEnabled && !gcalConnected ? 'needs-auth' : ''}`}
            onClick={async () => {
              if (gcalEnabled) {
                if (!getGcalToken()) {
                  const ok = await connectGoogleCalendar()
                  setSyncNote(
                    ok
                      ? 'Google Calendar reconnected. Your timed events and tasks will sync now.'
                      : 'Could not connect Google Calendar. Allow the permission in the popup and try again.',
                  )
                  return
                }
                clearGcalToken()
                setSyncNote('Google Calendar sync turned off.')
                onSavePrefs({ ...prefs, googleCalendarSync: false })
                return
              }
              const ok = getGcalToken() ? true : await connectGoogleCalendar()
              if (!ok) {
                setSyncNote('Could not connect Google Calendar. Allow the permission in the popup and try again.')
                return
              }
              setSyncNote('Google Calendar connected. All timed events and tasks will sync automatically.')
              onSavePrefs({ ...prefs, googleCalendarSync: true })
            }}
            title="One-click universal sync: timed tasks and events automatically sync to Google Calendar"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 0 1-15.3 6.4L3 16M3 12a9 9 0 0 1 15.3-6.4L21 8" />
              <path d="M3 20v-4h4M21 4v4h-4" />
            </svg>
            <span>
              {gcalEnabled
                ? gcalConnected
                  ? 'Google Sync: On'
                  : 'Reconnect Google Calendar'
                : 'Sync Google Calendar'}
            </span>
          </button>

          <button
            type="button"
            className="ghost small"
            onClick={() => downloadIcsFile(workspace.events)}
            title="Download .ics file for Google / Apple / Android Calendar"
          >
            Export .ics
          </button>

          <button type="button" className="primary small btn-with-icon" onClick={() => openNew()}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Event</span>
          </button>
        </div>
      </div>

      {syncNote && (
        <p className={`cal-sync-note ${gcalEnabled && !gcalConnected ? 'warn' : ''}`} role="status">
          {syncNote}
        </p>
      )}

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
                <div
                  key={d}
                  data-cal-date={d}
                  className={`cal-day-head ${isToday ? 'is-today' : ''} ${dragOverKey === `head-${d}` || dragOverKey === `touch-${d}` ? 'cal-drag-over' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragOverKey(`head-${d}`)
                  }}
                  onDragLeave={() => setDragOverKey(null)}
                  onDrop={(e) => handleDropOnDate(e, d)}
                  onPointerUp={endTouchDrag}
                >
                  <small>{dow}</small>
                  <span className="cal-day-num">{dt.getDate()}</span>
                  <div className="cal-habit-dots">
                    {dots.map((dot) => (
                      <span
                        key={dot.id}
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation()
                          e.dataTransfer.setData('text/plain', `habit:${dot.id}:${d}`)
                        }}
                        onPointerDown={(e) => startTouchDrag('habit', dot.id, d, e)}
                        onPointerUp={endTouchDrag}
                        className="cal-habit-dot-wrap draggable"
                        title={`${dot.title} (drag to another date)`}
                      >
                        <i className={dot.done ? 'done' : ''} />
                      </span>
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
              const timedHabits = workspace.habits.filter((h) => h.reminderTime && isHabitScheduledOn(h, d))
              return (
                <div key={d} className="cal-day-col">
                  {HOURS.map((h) => (
                    <div
                      key={h}
                      data-cal-date={d}
                      data-cal-hour={h}
                      className={`cal-slot ${dragOverKey === `slot-${d}-${h}` || dragOverKey === `touch-${d}-${h}` ? 'cal-drag-over' : ''}`}
                      onClick={() => openNew(d, h)}
                      onDragOver={(e) => {
                        e.preventDefault()
                        setDragOverKey(`slot-${d}-${h}`)
                      }}
                      onDragLeave={() => setDragOverKey(null)}
                      onDrop={(e) => handleDropOnDate(e, d, h)}
                      onPointerUp={endTouchDrag}
                    />
                  ))}
                  {d === today && nowMinutes >= 7 * 60 && nowMinutes <= 22 * 60 && (
                    <div className="cal-now-line" style={{ top: `${nowTopPx}px` }}>
                      <i />
                    </div>
                  )}
                  {timedHabits.map((hb) => {
                    const [hh, hm] = (hb.reminderTime || '08:00').split(':').map(Number)
                    const startM = (hh ?? 8) * 60 + (hm ?? 0)
                    const top = Math.max(0, ((startM - 7 * 60) / 60) * 56)
                    const done = isHabitDoneOn(hb, d)
                    return (
                      <button
                        key={`hb-${hb.id}-${d}`}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation()
                          e.dataTransfer.setData('text/plain', `habit:${hb.id}:${d}`)
                        }}
                        onPointerDown={(e) => startTouchDrag('habit', hb.id, d, e)}
                        onPointerUp={endTouchDrag}
                        className={`cal-event cal-habit-block ${done ? 'is-done' : ''}`}
                        style={{ top: `${top}px`, height: '32px' }}
                        title={`${hb.title} · ${hb.reminderTime} (drag to reschedule)`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <strong>{done ? '✓ ' : ''}{hb.title}</strong>
                        <small>{hb.reminderTime}</small>
                      </button>
                    )
                  })}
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
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation()
                          e.dataTransfer.setData('text/plain', `event:${ev.id}`)
                        }}
                        className={`cal-event c-${ev.color}`}
                        style={{ top: `${top}px`, height: `${height}px` }}
                        onClick={(e) => {
                          e.stopPropagation()
                          openEdit(ev)
                        }}
                        title="Click to edit or drag to reschedule"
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
            const hbs = workspace.habits.filter((h) => h.reminderTime && isHabitScheduledOn(h, d))
            const outside = d.slice(0, 7) !== cursor.slice(0, 7)
            return (
              <div
                key={d}
                data-cal-date={d}
                className={`cal-month-cell ${d === today ? 'is-today' : ''} ${outside ? 'is-outside' : ''} ${dragOverKey === `month-${d}` || dragOverKey === `touch-${d}` ? 'cal-drag-over' : ''}`}
                onClick={() => openNew(d, 9)}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOverKey(`month-${d}`)
                }}
                onDragLeave={() => setDragOverKey(null)}
                onDrop={(e) => handleDropOnDate(e, d)}
                onPointerUp={endTouchDrag}
              >
                <div className="cal-month-num">{dt.getDate()}</div>
                {evs.slice(0, 2).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.stopPropagation()
                      e.dataTransfer.setData('text/plain', `event:${ev.id}`)
                    }}
                    className={`cal-ev-pill c-${ev.color}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      openEdit(ev)
                    }}
                  >
                    {ev.title}
                  </button>
                ))}
                {hbs.slice(0, 2).map((hb) => (
                  <button
                    key={`mh-${hb.id}-${d}`}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.stopPropagation()
                      e.dataTransfer.setData('text/plain', `habit:${hb.id}:${d}`)
                    }}
                    onPointerDown={(e) => startTouchDrag('habit', hb.id, d, e)}
                    onPointerUp={endTouchDrag}
                    className="cal-ev-pill c-sage"
                    onClick={(e) => e.stopPropagation()}
                    title="Drag habit to another date"
                  >
                    {hb.reminderTime} {hb.title}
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
          workspace.tasks.filter((t) => t.date === cursor).length === 0 ? (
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
                .filter((t) => t.date === cursor)
                .map((t) => (
                  <div key={t.id} className={`cal-agenda-row c-slate ${t.done ? 'is-done' : ''}`}>
                    <div>
                      <strong>Task: {t.title}</strong>
                      <small>{t.timeSlot || 'Any time'}{t.done ? ' · done' : ''}</small>
                    </div>
                    <div className="cal-task-actions">
                      <button
                        type="button"
                        className={`ghost small ${t.done ? 'is-done-btn' : ''}`}
                        onClick={() => toggleTaskDone(t.id)}
                      >
                        {t.done ? '✓ Done' : 'Mark done'}
                      </button>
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
                .slice()
                .sort((a, b) => `${a.date}${a.timeSlot ?? ''}`.localeCompare(`${b.date}${b.timeSlot ?? ''}`))
                .map((t) => (
                  <div key={t.id} className={`cal-agenda-row c-slate ${t.done ? 'is-done' : ''}`}>
                    <div>
                      <strong>Task: {t.title}</strong>
                      <small>{t.date} · {t.timeSlot || 'Any time'}{t.done ? ' · done' : ''}</small>
                    </div>
                    <div className="cal-task-actions">
                      <button
                        type="button"
                        className={`ghost small ${t.done ? 'is-done-btn' : ''}`}
                        onClick={() => toggleTaskDone(t.id)}
                      >
                        {t.done ? '✓ Done' : 'Mark done'}
                      </button>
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
                  </div>
                ))}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <form className="modal event-modal" onClick={(e) => e.stopPropagation()} onSubmit={saveEvent}>
            <div className="modal-head">
              <h2>{editing ? 'Edit event' : 'New event'}</h2>
              <button type="button" className="modal-close-btn" onClick={() => setModalOpen(false)} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="modal-grid">
              <label className="modal-field full">
                <span>Title</span>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Team stand-up, Deep work..." />
              </label>
              <label className="modal-field">
                <span>Date</span>
                <input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} required />
              </label>
              <div className="modal-field">
                <span>Schedule</span>
                <label className="check-pill">
                  <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
                  <span>All day (Resolv only)</span>
                </label>
              </div>
              {!allDay && (
                <>
                  <label className="modal-field">
                    <span>Start time</span>
                    <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                  </label>
                  <label className="modal-field">
                    <span>End time</span>
                    <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                  </label>
                </>
              )}
              <label className="modal-field">
                <span>Color</span>
                <select value={color} onChange={(e) => setColor(e.target.value as CalendarEvent['color'])}>
                  <option value="slate">Slate Blue</option>
                  <option value="clay">Warm Clay</option>
                  <option value="plum">Plum</option>
                  <option value="olive">Olive</option>
                  <option value="sage">Sage</option>
                </select>
              </label>
              <label className="modal-field">
                <span>Notes</span>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional details" />
              </label>
            </div>
            {gcalEnabled && !allDay && (
              <p className="modal-sync-note">
                Google Calendar Sync is On — this timed event will sync automatically on save.
              </p>
            )}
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
