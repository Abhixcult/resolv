import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type AppSelectOption = {
  value: string
  label: string
  dotColor?: string
}

export function AppSelect({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  disabled = false,
  className = '',
  ariaLabel,
  title,
}: {
  value: string
  onChange: (value: string) => void
  options: AppSelectOption[]
  placeholder?: string
  disabled?: boolean
  className?: string
  ariaLabel?: string
  title?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [pos, setPos] = useState<{
    left: number
    top?: number
    bottom?: number
    width: number
    maxH: number
  }>({ left: 0, top: 0, width: 180, maxH: 240 })
  const btnRef = useRef<HTMLButtonElement>(null)
  const current = options.find((o) => o.value === value)
  const showSearch = options.length > 6
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) => o.label.toLowerCase().includes(q))
  }, [options, query])

  function place() {
    if (!btnRef.current) return
    const r = btnRef.current.getBoundingClientRect()
    const vw = window.innerWidth
    // Use the visual viewport so an open keyboard does not squeeze the list.
    const vv = window.visualViewport
    const vh = vv ? vv.height : window.innerHeight
    const topLimit = vv ? vv.offsetTop : 0
    const needed = Math.min(480, options.length * 38 + (showSearch ? 52 : 0) + 18)
    const spaceBelow = topLimit + vh - r.bottom - 10
    const spaceAbove = r.top - topLimit - 10
    const best = Math.max(spaceBelow, spaceAbove)
    // If the list cannot fit beside the button, open a tall sheet over most of the screen.
    if (needed > best && vh - 16 > best + 30) {
      const width = Math.min(360, vw - 16)
      setPos({
        left: Math.max(8, (vw - width) / 2),
        top: topLimit + 8,
        width,
        maxH: vh - 16,
      })
    } else if (spaceBelow >= spaceAbove) {
      const width = Math.max(180, Math.min(340, Math.max(r.width, 200)))
      setPos({
        left: Math.max(8, Math.min(r.left, vw - width - 8)),
        top: r.bottom + 4,
        width,
        maxH: Math.max(140, Math.min(needed, spaceBelow)),
      })
    } else {
      const width = Math.max(180, Math.min(340, Math.max(r.width, 200)))
      setPos({
        left: Math.max(8, Math.min(r.left, vw - width - 8)),
        bottom: window.innerHeight - r.top + 4,
        width,
        maxH: Math.max(140, Math.min(needed, spaceAbove)),
      })
    }
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('.app-select-menu') || btnRef.current?.contains(el)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    // Keep the list anchored to its button. Do NOT close it on resize: an
    // Android keyboard opening fires resize and used to collapse the list.
    const onMove = () => requestAnimationFrame(place)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    window.visualViewport?.addEventListener('resize', onMove)
    window.visualViewport?.addEventListener('scroll', onMove)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onMove)
      window.removeEventListener('scroll', onMove, true)
      window.visualViewport?.removeEventListener('resize', onMove)
      window.visualViewport?.removeEventListener('scroll', onMove)
    }
  }, [open])

  function toggle() {
    if (disabled) return
    if (!open) {
      place()
      setQuery('')
    }
    setOpen((v) => !v)
  }

  const autoFocusSearch =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        title={title}
        className={`app-select-btn ${open ? 'is-open' : ''} ${className}`.trim()}
        onClick={toggle}
      >
        <span className="app-select-val">
          {current?.dotColor && (
            <i className="app-select-dot" style={{ background: current.dotColor }} />
          )}
          <span>{current?.label ?? placeholder}</span>
        </span>
        <svg className="app-select-chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            className="app-select-menu"
            role="listbox"
            style={{
              left: pos.left,
              top: pos.top,
              bottom: pos.bottom,
              minWidth: pos.width,
              width: pos.width,
              maxWidth: 'calc(100vw - 16px)',
              maxHeight: pos.maxH,
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {showSearch && (
              <div className="app-select-search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  value={query}
                  placeholder="Search…"
                  aria-label="Search options"
                  autoFocus={autoFocusSearch}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            )}
            <div className="app-select-list">
              {filtered.length === 0 ? (
                <div className="app-select-empty">No matches</div>
              ) : (
                filtered.map((opt) => {
                  const active = opt.value === value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`app-select-opt ${active ? 'active' : ''}`}
                      onClick={() => {
                        onChange(opt.value)
                        setOpen(false)
                      }}
                    >
                      <span className="app-select-val">
                        {opt.dotColor && (
                          <i className="app-select-dot" style={{ background: opt.dotColor }} />
                        )}
                        <span>{opt.label}</span>
                      </span>
                      {active && (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
