import type { Resolution } from '../shared/types'
import { THEME_META, formatDate, formatNumber } from './game'
import { ProgressBar, Ring } from './Ring'
import type { AppData } from './store'
import { computeYearSnapshot, dateISO, habitScheduleText, resolutionProgress, resolutionProgressFactorRows, resolutionProgressFactors } from './workspace'

export function VisionPage({
  data,
  userName = '',
  onNewResolution,
}: {
  data: AppData
  userName?: string
  onNewResolution: () => void
}) {
  const year = new Date().getFullYear()
  const today = dateISO()
  const rows = data.resolutions.map((resolution: Resolution) => {
    const category = data.categories.find((c) => c.id === resolution.categoryId)
    const meta = THEME_META[category?.theme ?? 'other']
    const stats = resolutionProgress(resolution, data.steps, data.workspace.habits, today)
    const factors = resolutionProgressFactors(resolution, data.steps, data.workspace.habits, today)
    const factorRows = resolutionProgressFactorRows(resolution, data.steps, data.workspace.habits, today)
    const linkedHabits = data.workspace.habits.filter(
      (h) => h.id === resolution.linkedHabitId || h.linkedResolutionId === resolution.id,
    )
    return { resolution, category, meta, stats, factors, factorRows, linkedHabits }
  })
  const achieved = rows.filter((row) => row.stats.done).length
  const inProgress = rows.filter(
    (row) => !row.stats.done && (row.stats.stepsDone > 0 || row.stats.percent > 0),
  ).length
  const notStarted = rows.length - achieved - inProgress
  const totalSteps = data.steps.length
  const stepsDone = data.steps.filter((step) => step.done).length
  const overall = rows.length > 0 ? Math.round(rows.reduce((sum, row) => sum + row.stats.percent, 0) / rows.length) : 0
  const habitsLinked = new Set(
    rows.flatMap((row) => row.linkedHabits.map((habit) => habit.id)),
  ).size
  const visionNotes = data.workspace.vision ?? []

  return (
    <div className="page vision-page" data-tour="vision">
      <div className="page-banner banner-vision">
        <div className="page-banner-copy">
          <span className="eyebrow">Year Vision Board</span>
          <h1>Your {year} year at a glance</h1>
          <p>
            See every goal you decided to pursue, your overall progress, and the habits pushing them forward.
          </p>
        </div>
        <div className="page-banner-actions">
          <button type="button" className="primary small" onClick={onNewResolution}>
            + Resolution
          </button>
        </div>
      </div>

      <section className="vision-stats" aria-label="Year snapshot">
        <div className="vision-stat">
          <span>Decided to do</span>
          <strong>{rows.length}</strong>
          <small>{achieved} achieved · {inProgress} in progress · {notStarted} to start</small>
        </div>
        <div className="vision-stat">
          <span>Overall progress</span>
          <strong>{overall}%</strong>
          <small>Average across all resolutions</small>
        </div>
        <div className="vision-stat">
          <span>Steps done</span>
          <strong>{stepsDone} / {totalSteps}</strong>
          <small>{Math.max(0, totalSteps - stepsDone)} steps left</small>
        </div>
        <div className="vision-stat">
          <span>Linked habits</span>
          <strong>{habitsLinked}</strong>
          <small>Habits that push your goals forward</small>
        </div>
      </section>

      {(rows.length > 0 || visionNotes.length > 0) && (
        <section className="bento-card vision-notes-card" aria-label="Vision notes">
          <div className="hist-head">
            <div>
              <h2>Your vision in words</h2>
              <p className="muted">
                {rows.length > 0
                  ? 'A personal summary of who you are becoming this year.'
                  : 'The feeling you want from this year.'}
              </p>
            </div>
          </div>
          {rows.length > 0 ? (
            (() => {
              const firstName = userName.trim().split(/\s+/)[0] || 'You'
              const isYou = firstName === 'You'
              const areaNames = [...new Set(rows.map((r) => r.category?.name).filter(Boolean))] as string[]
              const areaList =
                areaNames.length <= 2
                  ? areaNames.join(' and ')
                  : `${areaNames.slice(0, -1).join(', ')}, and ${areaNames[areaNames.length - 1]}`
              const whys = rows
                .map((r) => r.resolution.why.trim().replace(/[.]+$/, ''))
                .filter(Boolean)
                .slice(0, 4)
              const habitTitles = [...new Set(rows.flatMap((r) => r.linkedHabits.map((h) => h.title)))]
              return (
                <div className="vision-summary">
                  <p>
                    {isYou ? 'This year, you are' : `${firstName} is`} intentionally growing across{' '}
                    <strong>{areaList || 'every key area of life'}</strong> — committing to{' '}
                    <strong>{rows.length}</strong> resolution{rows.length === 1 ? '' : 's'} with{' '}
                    <strong>{overall}%</strong> overall momentum so far.
                  </p>
                  {whys.length > 0 && (
                    <p>
                      At the heart of {isYou ? 'your' : `${firstName}’s`} year:{' '}
                      <em>{whys.join(' · ')}</em>.
                    </p>
                  )}
                  <p className="muted">
                    {achieved > 0
                      ? `${achieved} resolution${achieved === 1 ? '' : 's'} already achieved, ${inProgress} actively in motion`
                      : `${inProgress} in motion and ${notStarted} ready to begin`}
                    {habitTitles.length > 0
                      ? `, supported daily by ${habitTitles.slice(0, 3).join(', ')}.`
                      : '.'}
                  </p>
                </div>
              )
            })()
          ) : (
            <div className="vision-notes-grid">
              {visionNotes.map((note) => (
                <div key={note.id} className="vision-note" data-theme={note.pillar === 'body' ? 'health' : note.pillar === 'mind' ? 'mind' : 'other'}>
                  <strong>{note.title}</strong>
                  {note.subtitle && <span>{note.subtitle}</span>}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {(() => {
        const prevYear = year - 1
        const snap = computeYearSnapshot(data.workspace, data.resolutions, prevYear)
        const hasHistory =
          snap.habitsCompleted > 0 ||
          snap.stepsTaken > 0 ||
          snap.booksFinished > 0 ||
          snap.resolutionsTotal > 0 ||
          snap.journalCount > 0 ||
          snap.breatheMinutes > 0
        if (!hasHistory) return null
        return (
          <section className="bento-card year-archive-section" aria-label={`${prevYear} snapshot`}>
            <div className="hist-head">
              <div>
                <h2>{prevYear} Snapshot</h2>
                <p className="muted">
                  A saved trace of your {prevYear} books, steps, habits, and resolutions.
                </p>
              </div>
            </div>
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
            </div>
          </section>
        )
      })()}

      <section aria-label="Resolutions snapshot">
        <div className="section-head vision-grid-head">
          <div>
            <h2>Decided to be done</h2>
            <p>One card for each resolution. Open it to edit steps or mark progress.</p>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="bento-card vision-empty">
            <p className="muted">
              Nothing on your vision board yet. Add your first resolution and watch your progress grow here.
            </p>
            <button type="button" className="primary" onClick={onNewResolution}>
              Add your first resolution
            </button>
          </div>
        ) : (
          <div className="vision-grid">
            {rows.map(({ resolution, category, meta, stats, factors, factorRows, linkedHabits }) => {
              const started = stats.stepsDone > 0 || stats.percent > 0
              const statusLabel = stats.done ? '✓ Achieved' : started ? 'In progress' : 'To start'
              const statusClass = stats.done ? 'done' : started ? 'progress' : 'idle'
              const previewSteps = stats.steps.slice(0, 3)
              return (
                <article
                  key={resolution.id}
                  className="vision-card"
                  data-theme={category?.theme ?? 'other'}
                >
                  <div className="vision-card-top">
                    <span className="goal-meta-pill" style={{ color: meta.deep, background: meta.soft }}>
                      {category?.name ?? 'Goal'}
                    </span>
                    <span className={`vision-status ${statusClass}`}>{statusLabel}</span>
                  </div>
                  <a href={`#/c/${resolution.categoryId}`} className="vision-title">
                    {resolution.title}
                  </a>
                  {resolution.why && <p className="vision-why">“{resolution.why}”</p>}

                  <div className="vision-progress-row">
                    <Ring percent={stats.percent} color={meta.accent} track="var(--line)" size={56} stroke={6} tip={factors} rows={factorRows}>
                      <small style={{ fontSize: 11, fontWeight: 800 }}>{stats.percent}%</small>
                    </Ring>
                    <div className="vision-progress-info">
                      <strong>
                        {stats.stepsTotal > 0
                          ? `${stats.stepsDone} of ${stats.stepsTotal} steps done`
                          : linkedHabits.length > 0
                            ? `From habit: ${linkedHabits[0]!.title}`
                            : 'No steps yet'}
                      </strong>
                      <ProgressBar className="bar" widthPercent={stats.percent} color={meta.accent} label={factors} rows={factorRows} />
                      <small>
                        {resolution.startDate === resolution.endDate
                          ? formatDate(resolution.startDate)
                          : `${formatDate(resolution.startDate)} – ${formatDate(resolution.endDate)}`}
                        {!stats.done && !stats.ended && stats.daysLeft > 0
                          ? ` · ${stats.daysLeft} day${stats.daysLeft === 1 ? '' : 's'} left`
                          : ''}
                        {stats.done ? ' · complete' : stats.ended ? ' · date passed' : ''}
                      </small>
                    </div>
                  </div>

                  {previewSteps.length > 0 && (
                    <ul className="vision-steps">
                      {previewSteps.map((step) => (
                        <li key={step.id} className={step.done ? 'done' : ''}>
                          <i aria-hidden="true">{step.done ? '✓' : '○'}</i>
                          <span>{step.title}</span>
                        </li>
                      ))}
                      {stats.stepsTotal > previewSteps.length && (
                        <li className="more">+{stats.stepsTotal - previewSteps.length} more steps</li>
                      )}
                    </ul>
                  )}

                  {linkedHabits.length > 0 && (
                    <div className="vision-habits">
                      {linkedHabits.map((habit) => (
                        <span key={habit.id} className="hist-chip">
                          🌱 {habit.title} · {habitScheduleText(habit)}
                        </span>
                      ))}
                    </div>
                  )}

                  <a className="ghost small vision-open" href={`#/c/${resolution.categoryId}`}>
                    Open area →
                  </a>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
