import type { ReactNode } from 'react'
import type { ProgressFactorRow } from './workspace'

export function ProgressTablePopover({
  rows,
  tip,
}: {
  rows?: ProgressFactorRow[]
  tip?: string
}) {
  if ((!rows || rows.length === 0) && !tip) return null
  return (
    <div className="progress-popover" role="tooltip">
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
  return (
    <div
      className={`ring${hasTip ? ' progress-tip' : ''}`}
      style={{ width: size, height: size }}
      tabIndex={hasTip ? 0 : undefined}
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
      {hasTip && <ProgressTablePopover rows={rows} tip={tip} />}
    </div>
  )
}
