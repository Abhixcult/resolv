import { useEffect, useRef, useState } from 'react'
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
  const [pos, setPos] = useState<{ left: number; top: number; width: number; maxH: number }>({
    left: 0,
    top: 0,
    width: 180,
    maxH: 240,
  })
  const btnRef = useRef<HTMLButtonElement>(null)
  const current = options.find((o) => o.value === value)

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
    const onScroll = () => setOpen(false)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])

  function toggle() {
    if (disabled) return
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      const width = Math.max(168, Math.min(280, r.width))
      const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8))
      const spaceBelow = window.innerHeight - r.bottom - 12
      const spaceAbove = r.top - 12
      const openUp = spaceBelow < 160 && spaceAbove > spaceBelow
      const maxH = Math.max(120, Math.min(250, openUp ? spaceAbove : spaceBelow))
      const top = openUp ? Math.max(8, r.top - Math.min(maxH, options.length * 36 + 12) - 4) : r.bottom + 4
      setPos({ left, top, width, maxH })
    }
    setOpen((v) => !v)
  }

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
            style={{ left: pos.left, top: pos.top, minWidth: pos.width, maxHeight: pos.maxH }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {options.map((opt) => {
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
            })}
          </div>,
          document.body,
        )}
    </>
  )
}
