import type { Category, Resolution, Step } from '../shared/types'
import {
  THEME_META,
  daysBetween,
  formatNumber,
  resolutionStats,
  toISO,
  type Badge,
  type LevelInfo,
} from './game'
import { BadgeArt, Confetti, Medal } from './illustrations'
import { Ring } from './Ring'
import { navigate, useSwipeBack } from './store'

export function Completion({
  resolution,
  category,
  steps,
  level,
  badges,
}: {
  resolution: Resolution
  category: Category
  steps: Step[]
  level: LevelInfo
  badges: Badge[]
}) {
  useSwipeBack(() => navigate(`/c/${category.id}`))
  const meta = THEME_META[category.theme]
  const stats = resolutionStats(resolution, steps)
  const finished = resolution.completedAt ? new Date(resolution.completedAt) : new Date()
  const daysTaken = Math.max(1, daysBetween(resolution.startDate, toISO(finished)) + 1)
  const unlocked = badges.filter((badge) => badge.unlocked)
  const cheers = [
    'The year is yours.',
    'You set it. You did it.',
    'Big win. Well earned.',
    'That is how resolutions get done.',
  ]
  const cheer = cheers[resolution.id.charCodeAt(0) % cheers.length]!
  const confettiColors = [meta.accent, meta.deep, meta.soft, '#f2b84b', '#f2725c', '#7355ad', '#238d7c']
  const stepsTotal = stats.stepsTotal
  const stepsDone = stats.stepsDone

  return (
    <div className="complete-page" data-theme={category.theme}>
      <div className="complete-bg" aria-hidden="true">
        <span className="complete-blob b1" />
        <span className="complete-blob b2" />
        <span className="complete-blob b3" />
      </div>
      <Confetti colors={confettiColors} />

      <section className="complete-card">
        <p className="complete-eyebrow">
          <span /> Resolution complete <span />
        </p>
        <div className="complete-medal">
          <Medal />
        </div>
        <h1>
          {cheer}
          <br />
          <em>{resolution.title}</em>
        </h1>
        <p className="complete-sub">
          {category.name} · {resolution.why || 'A promise you made to yourself this year.'}
        </p>

        <div className="complete-stats">
          <div className="complete-stat">
            <strong>+100 XP</strong>
            <span>Resolution bonus</span>
          </div>
          <div className="complete-stat">
            <strong>{daysTaken} day{daysTaken === 1 ? '' : 's'}</strong>
            <span>From start to finish</span>
          </div>
          <div className="complete-stat">
            <strong>
              {stepsTotal === 0 ? 'Done' : `${stepsDone}/${stepsTotal}`}
            </strong>
            <span>Steps finished</span>
          </div>
          <div className="complete-stat complete-level">
            <Ring percent={level.percent} color={meta.accent} track="var(--line)" size={64} stroke={7}>
              <span className="ring-percent small">{level.level}</span>
            </Ring>
            <div>
              <strong>Level {level.level}</strong>
              <span>{formatNumber(level.xp)} XP · {level.toNext} XP to level {level.level + 1}</span>
            </div>
          </div>
        </div>

        <div className="level-dress">
          <div className="level-dress-bar">
            <i style={{ width: `${level.percent}%`, background: meta.accent }} />
          </div>
          <small>{level.percent}% of the way through level {level.level}</small>
        </div>

        {unlocked.length > 0 && (
          <div className="complete-badges">
            <h2>League cards unlocked</h2>
            <div className="complete-badge-row">
              {unlocked.map((badge) => (
                <span key={badge.id} className="complete-badge" title={badge.desc}>
                  <span className="badge-art" aria-hidden="true">
                    <BadgeArt id={badge.id} />
                  </span>
                  {badge.title}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="complete-actions">
          <a className="primary big" href={`#/c/${category.id}`}>
            Back to {category.name}
          </a>
          <a className="ghost big" href="#/">
            Plan the next win
          </a>
        </div>
      </section>
    </div>
  )
}
