import { formatNumber, type Badge, type LevelInfo } from './game'
import { BadgeArt } from './illustrations'
import { Ring } from './Ring'
import { Friends } from './Friends'
import type { PublicProfile } from './social'
import type { AppData } from './store'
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
  }
  return (
    <div className="page awards-page">
      <div className="page-head">
        <span className="eyebrow">Achievements</span>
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
            <h2>Badges</h2>
            <p>
              {earned} of {badges.length} unlocked. Keep going to fill the shelf.
            </p>
          </div>
        </div>
        <div className="badge-grid">
          {badges.map((badge) => {
            const percent = Math.min(100, Math.round((badge.value / badge.target) * 100))
            return (
              <article key={badge.id} className={`badge-card ${badge.unlocked ? 'unlocked' : 'locked'}`}>
                <span className="badge-card-icon" aria-hidden="true">
                  <BadgeArt id={badge.id} unlocked={badge.unlocked} />
                </span>
                <div className="badge-card-text">
                  <strong>{badge.title}</strong>
                  <span>{badge.desc}</span>
                  {badge.unlocked ? (
                    <small className="badge-earned">Earned</small>
                  ) : (
                    <>
                      <div className="bar">
                        <i style={{ width: `${percent}%` }} />
                      </div>
                      <small>
                        {formatNumber(Math.min(badge.value, badge.target))} / {formatNumber(badge.target)}
                      </small>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
