import { useState } from 'react'
import { formatNumber, type Badge, type LevelInfo } from './game'
import { BadgeArt, streakFlameTier } from './illustrations'
import { Ring } from './Ring'
import { Friends } from './Friends'
import { buildDailyLog, type PublicProfile } from './social'
import type { AppData } from './store'
import { computeYearSnapshot } from './workspace'
import type { User } from '../shared/types'

export function Awards({
  data,
  user,
  level,
  streak,
  badges,
  stepsDone,
  completed,
}: {
  data: AppData
  user: User
  level: LevelInfo
  streak: { current: number; best: number }
  badges: Badge[]
  stepsDone: number
  completed: number
}) {
  const [selectedBadge, setSelectedBadge] = useState<{ badge: Badge; index: number } | null>(null)
  const earned = badges.filter((badge) => badge.unlocked).length
  const me: PublicProfile = {
    uid: user.sub,
    name: user.name || user.email || 'friend',
    picture: user.picture ?? '',
    level: level.level,
    xp: level.xp,
    streakCurrent: streak.current,
    streakBest: streak.best,
    areas: new Set(data.resolutions.map((resolution) => resolution.categoryId)).size,
    resolutionsSet: data.resolutions.length,
    resolutionsCompleted: completed,
    stepsDone,
    updatedAt: 0,
    dailyLog: buildDailyLog(data),
  }
  return (
    <div className="page awards-page">
      <div className="page-head">
        <span className="eyebrow">League</span>
        <h1>The trophy shelf</h1>
        <p>Every step, streak and finished resolution adds up. Here is your year so far.</p>
      </div>

      <section className="level-hero" data-tour="achievements">
        <div className="level-hero-art" aria-hidden="true">
          <span className="lh-blob b1" />
          <span className="lh-blob b2" />
          <Ring percent={level.percent} color="#ffffff" track="rgba(255,255,255,0.25)" size={170} stroke={13}>
            <div className="year-dial-label">
              <span>LEVEL</span>
              <strong>{level.level}</strong>
              <small>{level.percent}%</small>
            </div>
          </Ring>
        </div>
        <div className="level-hero-text">
          <h2>Level {level.level}</h2>
          <p>
            {formatNumber(level.xp)} XP earned. {level.toNext} XP more to reach level {level.level + 1}.
          </p>
          <div className="bar light">
            <i style={{ width: `${level.percent}%` }} />
          </div>
          <div className="level-hero-stats">
            <div>
              <strong>{formatNumber(level.xp)}</strong>
              <span>Total XP</span>
            </div>
            <div>
              <strong>{streak.current}</strong>
              <span>Day streak</span>
            </div>
            <div>
              <strong>{streak.best}</strong>
              <span>Best streak</span>
            </div>
            <div>
              <strong>{stepsDone}</strong>
              <span>Steps finished</span>
            </div>
            <div>
              <strong>{completed}</strong>
              <span>Resolutions complete</span>
            </div>
            <div>
              <strong>{data.resolutions.length}</strong>
              <span>Resolutions set</span>
            </div>
          </div>
        </div>
      </section>

      <Friends user={user} me={me} />

      {(() => {
        const prevYear = new Date().getFullYear() - 1
        const snap = computeYearSnapshot(data.workspace, data.resolutions, prevYear)
        const hasHistory =
          snap.habitsCompleted > 0 ||
          snap.stepsTaken > 0 ||
          snap.booksFinished > 0 ||
          snap.resolutionsTotal > 0 ||
          snap.journalCount > 0 ||
          snap.breatheMinutes > 0
        return (
          <section className="section year-archive-section" aria-label={`${prevYear} year snapshot`}>
            <div className="section-head">
              <div>
                <h2>{prevYear} Year in Review</h2>
                <p>
                  {hasHistory
                    ? `Your recorded achievements, books, steps and habits from ${prevYear}.`
                    : `No ${prevYear} traces were recorded yet — future years will be archived here automatically.`}
                </p>
              </div>
            </div>
            {hasHistory && (
              <div className="year-archive-grid">
                <div className="year-archive-stat">
                  <strong>{formatNumber(snap.habitsCompleted)}</strong>
                  <span>Habits completed</span>
                </div>
                <div className="year-archive-stat">
                  <strong>{formatNumber(snap.stepsTaken)}</strong>
                  <span>Steps taken</span>
                </div>
                <div className="year-archive-stat">
                  <strong>{snap.booksFinished}</strong>
                  <span>Books finished</span>
                </div>
                <div className="year-archive-stat">
                  <strong>{snap.resolutionsAchieved} / {snap.resolutionsTotal}</strong>
                  <span>Resolutions achieved</span>
                </div>
                <div className="year-archive-stat">
                  <strong>{snap.sleepAvgHours !== null ? `${snap.sleepAvgHours}h` : '—'}</strong>
                  <span>Avg sleep</span>
                </div>
                <div className="year-archive-stat">
                  <strong>{snap.journalCount}</strong>
                  <span>Journal entries</span>
                </div>
              </div>
            )}
          </section>
        )
      })()}

      {data.resolutions.length === 0 && (
        <section className="section">
          <div className="mini-empty awards-empty">
            <p>
              Your shelf is still empty. Add your first resolution and finish one step to unlock
              your first badge.
            </p>
            <a className="primary" href="#/">
              Add a resolution
            </a>
          </div>
        </section>
      )}

      <section className="section" data-tour="badges">
        <div className="section-head">
          <div>
            <h2>League</h2>
            <p>
              {earned} of {badges.length} unlocked. Each league card takes a flame colour and a harder goal.
            </p>
          </div>
        </div>
        <div className="badge-grid">
          {badges.map((badge, idx) => {
            const percent = Math.min(100, Math.round((badge.value / badge.target) * 100))
            const tier = streakFlameTier(badge.tier)
            const metLayers = badge.layers.filter((l) => l.value >= l.target).length
            return (
              <button
                key={badge.id}
                type="button"
                className={`badge-card badge-btn ${badge.unlocked ? 'unlocked' : 'locked'}`}
                style={{
                  ['--lg' as string]: tier.mid,
                  ['--lg-soft' as string]: tier.from,
                  ['--lg-deep' as string]: tier.to,
                  ['--lg-glow' as string]: tier.glow,
                }}
                onClick={() => setSelectedBadge({ badge, index: idx + 1 })}
              >
                <div className="badge-card-top">
                  <span className="badge-seq-num">#{idx + 1}</span>
                  <span className={`badge-status-pill ${badge.unlocked ? 'earned' : ''}`}>
                    {badge.unlocked ? '✓ Earned' : `${metLayers}/${badge.layers.length} layers`}
                  </span>
                </div>
                <div className="badge-card-body">
                  <span className="badge-card-icon" aria-hidden="true">
                    <BadgeArt id={badge.id} unlocked={badge.unlocked} />
                  </span>
                  <div className="badge-card-text">
                    <strong>{badge.title}</strong>
                    <span>{badge.desc}</span>
                  </div>
                </div>
                <div className="badge-layers">
                  {badge.layers.map((layer) => {
                    const done = layer.value >= layer.target
                    return (
                      <span key={layer.label} className={`badge-layer-chip ${done ? 'met' : ''}`}>
                        {done ? '✓ ' : ''}
                        {formatNumber(Math.min(layer.value, layer.target))}/{formatNumber(layer.target)} {layer.label}
                      </span>
                    )
                  })}
                </div>
                <div className="bar">
                  <i style={{ width: `${badge.unlocked ? 100 : percent}%` }} />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {selectedBadge && (
        <div className="modal-backdrop" onClick={() => setSelectedBadge(null)}>
          <div className="modal badge-guide-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <span className="eyebrow">League #{selectedBadge.index} of {badges.length}</span>
              <button type="button" className="modal-close-btn" onClick={() => setSelectedBadge(null)} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="badge-guide-hero">
              <div className="badge-guide-emblem">
                <BadgeArt id={selectedBadge.badge.id} unlocked={selectedBadge.badge.unlocked} />
              </div>
              <div className="badge-guide-title">
                <h2>{selectedBadge.badge.title}</h2>
                <span
                  className={`badge-status-pill ${selectedBadge.badge.unlocked ? 'earned' : ''}`}
                  style={{
                    ['--lg' as string]: streakFlameTier(selectedBadge.badge.tier).mid,
                  }}
                >
                  {selectedBadge.badge.unlocked ? '✓ Unlocked' : 'Locked · In progress'}
                </span>
              </div>
            </div>
            <div className="badge-guide-box">
              <strong>Conditioned layers required</strong>
              <ul className="badge-layer-list">
                {selectedBadge.badge.layers.map((layer) => {
                  const done = layer.value >= layer.target
                  return (
                    <li key={layer.label} className={done ? 'met' : ''}>
                      <span>{done ? '✓' : '○'} {layer.label}</span>
                      <strong>
                        {formatNumber(Math.min(layer.value, layer.target))} / {formatNumber(layer.target)}
                      </strong>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div className="badge-guide-prog">
              <div className="badge-guide-prog-head">
                <small className="muted">Progress</small>
                <small>
                  <strong>{formatNumber(Math.min(selectedBadge.badge.value, selectedBadge.badge.target))}</strong> / {formatNumber(selectedBadge.badge.target)}
                </small>
              </div>
              <div className="bar">
                <i
                  style={{
                    width: `${Math.min(100, Math.round((selectedBadge.badge.value / selectedBadge.badge.target) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
