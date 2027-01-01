import type { ReactNode } from 'react'

export function Ring({
  percent,
  color,
  size = 96,
  stroke = 10,
  track = 'rgba(43,38,34,0.08)',
  tip,
  children,
}: {
  percent: number
  color: string
  size?: number
  stroke?: number
  track?: string
  /** Text shown on hover to explain what moves this ring. */
  tip?: string
  children?: ReactNode
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(100, Math.max(0, percent))
  const dash = (circumference * clamped) / 100
  return (
    <div
      className={`ring${tip ? ' progress-tip' : ''}`}
      style={{ width: size, height: size }}
      data-tip={tip}
      tabIndex={tip ? 0 : undefined}
      aria-label={tip ? `${percent}%. ${tip}` : undefined}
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
    </div>
  )
}
