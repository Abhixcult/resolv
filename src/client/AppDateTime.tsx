import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function formatDateLabel(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 'Pick date'
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[(m ?? 1) - 1] ?? ''} ${y}`
}

function formatTimeLabel(hhmm: string): string {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return 'Set time'
  const [hRaw, m] = hhmm.split(':').map(Number)
  const h = hRaw ?? 0
  const ampm = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${pad2(h12)}:${pad2(m ?? 0)} ${ampm}`
}

export function AppDateInput({
  value,
  onChange,
  ariaLabel,
  placeholder = 'Pick date',
}: {
  value: string
  onChange: (iso: string) => void
  ariaLabel?: string
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ left: 0, top: 0 })
  const btnRef = useRef<HTMLButtonElement>(null)
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : new Date().toISOString().slice(0, 10)
  const [viewYear, setViewYear] = useState(() => Number(parsed.slice(0, 4)))
  const [viewMonth, setViewMonth] = useState(() => Number(parsed.slice(5, 7)) - 1)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('.app-dt-pop') || btnRef.current?.contains(el)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  function toggle() {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      const w = 264
      const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8))
      const top =
        window.innerHeight - r.bottom < 290 && r.top > 290
          ? Math.max(8, r.top - 284)
          : Math.min(window.innerHeight - 290, r.bottom + 6)
      setPos({ left, top })
      setViewYear(Number(parsed.slice(0, 4)))
      setViewMonth(Number(parsed.slice(5, 7)) - 1)
    }
    setOpen((v) => !v)
  }

  const firstDow = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells: Array<number | null> = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  const todayStr = new Date().toISOString().slice(0, 10)

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={ariaLabel}
        className={`app-dt-btn ${open ? 'is-open' : ''}`}
        onClick={toggle}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <span>{value ? formatDateLabel(value) : placeholder}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="app-dt-pop"
            style={{ left: pos.left, top: pos.top }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="app-dt-head">
              <button
                type="button"
                className="app-dt-nav"
                aria-label="Previous month"
                onClick={() => {
                  if (viewMonth === 0) {
                    setViewMonth(11)
                    setViewYear((y) => y - 1)
                  } else {
                    setViewMonth((m) => m - 1)
                  }
                }}
              >
                ‹
              </button>
              <strong>{MONTHS[viewMonth]} {viewYear}</strong>
              <button
                type="button"
                className="app-dt-nav"
                aria-label="Next month"
                onClick={() => {
                  if (viewMonth === 11) {
                    setViewMonth(0)
                    setViewYear((y) => y + 1)
                  } else {
                    setViewMonth((m) => m + 1)
                  }
                }}
              >
                ›
              </button>
            </div>
            <div className="app-dt-weekdays">
              {WEEKDAYS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            <div className="app-dt-days">
              {cells.map((day, idx) => {
                if (!day) return <span key={idx} />
                const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`
                const active = iso === value
                const isToday = iso === todayStr
                return (
                  <button
                    key={iso}
                    type="button"
                    className={`app-dt-day ${active ? 'active' : ''} ${isToday ? 'today' : ''}`}
                    onClick={() => {
                      onChange(iso)
                      setOpen(false)
                    }}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
            <div className="app-dt-foot">
              <button
                type="button"
                className="ghost small"
                onClick={() => {
                  onChange(todayStr)
                  setOpen(false)
                }}
              >
                Today
              </button>
              <button type="button" className="ghost small" onClick={() => setOpen(false)}>
                Done
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

export function AppTimeInput({
  value,
  onChange,
  ariaLabel,
  placeholder = 'Set time',
}: {
  value: string
  onChange: (hhmm: string) => void
  ariaLabel?: string
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ left: 0, top: 0 })
  const btnRef = useRef<HTMLButtonElement>(null)

  const parsedH = /^\d{2}:\d{2}$/.test(value) ? Number(value.slice(0, 2)) : 9
  const parsedM = /^\d{2}:\d{2}$/.test(value) ? Number(value.slice(3, 5)) : 0
  const isPM = parsedH >= 12
  const hour12 = parsedH % 12 === 0 ? 12 : parsedH % 12

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('.app-dt-pop') || btnRef.current?.contains(el)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  function setTime(nextH12: number, nextM: number, nextPM: boolean) {
    const h24 = (nextH12 % 12) + (nextPM ? 12 : 0)
    onChange(`${pad2(h24)}:${pad2(nextM)}`)
  }

  function toggle() {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      const w = 256
      const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8))
      const top =
        window.innerHeight - r.bottom < 260 && r.top > 260
          ? Math.max(8, r.top - 254)
          : Math.min(window.innerHeight - 260, r.bottom + 6)
      setPos({ left, top })
    }
    setOpen((v) => !v)
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={ariaLabel}
        className={`app-dt-btn ${open ? 'is-open' : ''}`}
        onClick={toggle}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span>{value ? formatTimeLabel(value) : placeholder}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="app-dt-pop app-time-pop"
            style={{ left: pos.left, top: pos.top }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="app-time-head">
              <strong>{formatTimeLabel(value || `${pad2(parsedH)}:${pad2(parsedM)}`)}</strong>
              <div className="app-ampm">
                <button
                  type="button"
                  className={!isPM ? 'active' : ''}
                  onClick={() => setTime(hour12, parsedM, false)}
                >
                  AM
                </button>
                <button
                  type="button"
                  className={isPM ? 'active' : ''}
                  onClick={() => setTime(hour12, parsedM, true)}
                >
                  PM
                </button>
              </div>
            </div>
            <div className="app-time-label">Hour</div>
            <div className="app-time-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`app-time-chip ${hour12 === h && value ? 'active' : ''}`}
                  onClick={() => setTime(h, parsedM, isPM)}
                >
                  {h}
                </button>
              ))}
            </div>
            <div className="app-time-label">Minute</div>
            <div className="app-time-grid">
              {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`app-time-chip ${parsedM === m && value ? 'active' : ''}`}
                  onClick={() => setTime(hour12, m, isPM)}
                >
                  :{pad2(m)}
                </button>
              ))}
            </div>
            <div className="app-dt-foot">
              {value ? (
                <button
                  type="button"
                  className="ghost small"
                  onClick={() => {
                    onChange('')
                    setOpen(false)
                  }}
                >
                  Clear
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="primary small" onClick={() => setOpen(false)}>
                Done
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
