import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { ProgressFactorRow } from './workspace'

function ProgressTablePortal({
  rows,
  tip,
  anchor,
  preferBelow,
  onClose,
}: {
  rows?: ProgressFactorRow[]
  tip?: string
  anchor: DOMRect | null
  preferBelow?: boolean
  onClose: () => void
}) {
  useEffect(() => {
    const onScroll = () => onClose()
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => window.removeEventListener('scroll', onScroll, { capture: true })
  }, [onClose])

  if ((!rows || rows.length === 0) && !tip) return null

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 640
  const style: CSSProperties = isMobile || !anchor
    ? {}
    : (() => {
        const vw = window.innerWidth
        const maxW = Math.min(330, vw - 24)
        const left = Math.max(12, Math.min(anchor.left, vw - maxW - 12))
        if (preferBelow) {
          return {
            position: 'fixed',
            top: Math.min(window.innerHeight - 160, anchor.bottom + 8),
            left: Math.max(12, Math.min(anchor.right - maxW, vw - maxW - 12)),
            width: maxW,
          }
        }
        return {
          position: 'fixed',
          bottom: Math.max(12, window.innerHeight - anchor.top + 8),
          left,
          width: maxW,
        }
      })()

  return createPortal(
    <div className="progress-popover-portal" role="tooltip" style={style}>
      {rows && rows.length > 0 ? (
        <table className="progress-table">
          <thead>
            <tr>
              <th>Step / Factor</th>
              <th>Progress</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className={row.done ? 'done' : undefined}>
                <td>{row.label}</td>
                <td>{row.progress}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <span className="progress-popover-text">{tip}</span>
      )}
    </div>,
    document.body,
  )
}

function useProgressPopover(enabled: boolean) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [anchor, setAnchor] = useState<DOMRect | null>(null)

  useEffect(() => {
    if (!anchor) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAnchor(null)
      }
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [anchor])

  const open = () => {
    if (!enabled || !ref.current) return
    setAnchor(ref.current.getBoundingClientRect())
  }
  const close = () => setAnchor(null)
  const toggle = () => {
    if (!enabled) return
    if (anchor) setAnchor(null)
    else open()
  }

  return { ref, anchor, open, close, toggle }
}

export function ProgressBar({
  className = 'bar',
  widthPercent,
  color,
  label,
  rows,
}: {
  className?: string
  widthPercent: number
  color?: string
  label?: string
  rows?: ProgressFactorRow[]
}) {
  const hasTip = Boolean(label || (rows && rows.length > 0))
  const pop = useProgressPopover(hasTip)
  return (
    <div
      ref={pop.ref}
      className={`${className}${hasTip ? ' progress-tip' : ''}`}
      tabIndex={hasTip ? 0 : undefined}
      aria-label={label}
      onMouseEnter={pop.open}
      onMouseLeave={pop.close}
      onFocus={pop.open}
      onBlur={pop.close}
      onClick={pop.toggle}
    >
      <i style={{ width: `${widthPercent}%`, ...(color ? { background: color } : {}) }} />
      {pop.anchor && <ProgressTablePortal rows={rows} tip={label} anchor={pop.anchor} onClose={pop.close} />}
    </div>
  )
}

export function Ring({
  percent,
  color,
  size = 96,
  stroke = 10,
  track = 'rgba(43,38,34,0.08)',
  tip,
  rows,
  children,
}: {
  percent: number
  color: string
  size?: number
  stroke?: number
  track?: string
  /** Text shown on hover to explain what moves this ring. */
  tip?: string
  /** Optional tabular breakdown rows shown on hover. */
  rows?: ProgressFactorRow[]
  children?: ReactNode
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(100, Math.max(0, percent))
  const dash = (circumference * clamped) / 100
  const hasTip = Boolean(tip || (rows && rows.length > 0))
  const pop = useProgressPopover(hasTip)
  return (
    <div
      ref={pop.ref}
      className={`ring${hasTip ? ' progress-tip' : ''}`}
      style={{ width: size, height: size }}
      tabIndex={hasTip ? 0 : undefined}
      aria-label={tip ? `${percent}%. ${tip}` : undefined}
      onMouseEnter={pop.open}
      onMouseLeave={pop.close}
      onFocus={pop.open}
      onBlur={pop.close}
      onClick={pop.toggle}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="ring-fill"
        />
      </svg>
      <div className="ring-center">{children}</div>
      {pop.anchor && (
        <ProgressTablePortal rows={rows} tip={tip} anchor={pop.anchor} preferBelow onClose={pop.close} />
      )}
    </div>
  )
}
