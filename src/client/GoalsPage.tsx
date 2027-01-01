import { useState } from 'react'
import { AppSelect } from './AppSelect'
import type { Resolution } from '../shared/types'
import { THEME_META, formatDate, resolutionStats } from './game'
import { Ring } from './Ring'
import type { Actions, AppData } from './store'
import { habitTotalCount } from './workspace'

export function GoalsPage({
  data,
  actions,
  onNewResolution,
  onEditResolution,
}: {
  data: AppData
  actions: Actions
  onNewResolution: () => void
  onEditResolution: (r: Resolution) => void
}) {
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')

  const year = new Date().getFullYear()
  const query = search.trim().toLowerCase()
  const visibleResolutions = data.resolutions.filter((res) => {
    if (!query) return true
    const cat = data.categories.find((c) => c.id === res.categoryId)
    return (
      res.title.toLowerCase().includes(query) ||
      res.why.toLowerCase().includes(query) ||
      (cat?.name ?? '').toLowerCase().includes(query)
    )
  })
  const activeCount = data.resolutions.filter((r) => !resolutionStats(r, data.steps).done).length
  const doneCount = data.resolutions.length - activeCount

  function addMilestone(resolutionId: string) {
    const title = (milestoneInputs[resolutionId] ?? '').trim()
    if (!title) return
    void actions.addStep(resolutionId, { title, unit: '', target: null })
    setMilestoneInputs((prev) => ({ ...prev, [resolutionId]: '' }))
  }

  function linkHabit(res: Resolution, habitId: string) {
    void actions.saveResolution(
      {
        categoryId: res.categoryId,
        title: res.title,
        why: res.why,
        startDate: res.startDate,
        endDate: res.endDate,
        reminderTime: res.reminderTime,
        linkedHabitId: habitId || null,
      },
      res.id,
    )
    const nextHabits = data.workspace.habits.map((h) => {
      if (h.id === habitId) return { ...h, linkedResolutionId: res.id }
      if (h.linkedResolutionId === res.id) return { ...h, linkedResolutionId: null }
      return h
    })
    void actions.saveWorkspace({ ...data.workspace, habits: nextHabits })
  }

  return (
    <div className="page goals-page" data-tour="goals">
      <div className="page-banner banner-resolutions">
        <div className="page-banner-copy">
          <span className="eyebrow">Resolutions</span>
          <h1>Your {year} resolutions</h1>
          <p>
            Set meaningful goals, break them into milestones, and link daily habits so every check-in moves your year forward.
          </p>
          <span className="page-banner-meta">{activeCount} active · {doneCount} achieved</span>
        </div>
        <div className="page-banner-actions">
          <button type="button" className="primary small" onClick={onNewResolution}>
            + Resolution
          </button>
        </div>
      </div>

      {data.resolutions.length === 0 ? (
          <div className="bento-card">
            <p className="muted">No resolutions yet. Add your first resolution to track milestones and auto-link habits.</p>
          </div>
        ) : (
          <>
          {data.resolutions.length > 3 && (
            <div className="list-search">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resolutions, notes or areas…"
                aria-label="Search resolutions"
              />
            </div>
          )}
          {visibleResolutions.length === 0 ? (
            <div className="bento-card">
              <p className="muted">No resolutions match “{search.trim()}”.</p>
            </div>
          ) : (
          <div className="goals-grid">
            {visibleResolutions.map((res) => {
              const cat = data.categories.find((c) => c.id === res.categoryId)
              const meta = THEME_META[cat?.theme ?? 'other']
              const stats = resolutionStats(res, data.steps)
              const resSteps = data.steps
                .filter((s) => s.resolutionId === res.id)
                .sort((a, b) => a.position - b.position)
              const linkedHabit = data.workspace.habits.find(
                (h) => h.id === res.linkedHabitId || h.linkedResolutionId === res.id,
              )
              const linkedTotal = linkedHabit ? habitTotalCount(linkedHabit) : 0
              const numericStep = resSteps.find((s) => s.target !== null)
              const displayPct = linkedHabit && numericStep?.target
                ? Math.min(100, Math.round((linkedTotal / numericStep.target) * 100))
                : stats.percent

              return (
                <article key={res.id} className="bento-card goal-card">
                  <div className="goal-card-head">
                    <div className="goal-card-title">
                      <span className="goal-meta-pill" style={{ color: meta.deep, background: meta.soft }}>
                        {cat?.name ?? 'Goal'} · by {formatDate(res.endDate)}
                      </span>
                      <h2>{res.title}</h2>
                      {res.why && <p className="goal-quote">&ldquo;{res.why}&rdquo;</p>}
                    </div>
                    <div className="goal-card-ring">
                      <Ring percent={displayPct} color={meta.accent} track="var(--line)" size={68} stroke={7}>
                        <strong style={{ fontSize: 13 }}>{displayPct}%</strong>
                      </Ring>
                      <button type="button" className="ghost small" onClick={() => onEditResolution(res)}>
                        ···
                      </button>
                    </div>
                  </div>

                  {numericStep && (
                    <div className="goal-numeric-row">
                      <span>
                        <strong>{linkedHabit ? linkedTotal : numericStep.current}</strong>{' '}
                        <small>of {numericStep.target} {numericStep.unit}</small>
                      </span>
                      <div className="goal-steppers">
                        <button
                          type="button"
                          onClick={() => void actions.logStep(numericStep.id, -1)}
                          disabled={numericStep.current <= 0}
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => void actions.logStep(numericStep.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="bar">
                    <i style={{ width: `${displayPct}%`, background: meta.accent }} />
                  </div>

                  <div className="goal-milestones">
                    {resSteps.map((step) => (
                      <label key={step.id} className={`goal-ms-row ${step.done ? 'done' : ''}`}>
                        <input
                          type="checkbox"
                          checked={step.done}
                          onChange={(e) => void actions.setStepDone(step.id, e.target.checked)}
                        />
                        <span>{step.title}</span>
                      </label>
                    ))}
                    <div className="goal-ms-add">
                      <input
                        type="text"
                        placeholder="+ Add a milestone"
                        value={milestoneInputs[res.id] ?? ''}
                        onChange={(e) =>
                          setMilestoneInputs((prev) => ({ ...prev, [res.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addMilestone(res.id)
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div className="goal-link-row">
                    <span>🔗</span>
                    <AppSelect
                      value={linkedHabit?.id ?? ''}
                      onChange={(v) => linkHabit(res, v)}
                      ariaLabel="Link habit for automatic counting"
                      options={[
                        { value: '', label: 'Link a habit to count automatically...' },
                        ...data.workspace.habits.map((h) => ({
                          value: h.id,
                          label: `Counting ${h.title} automatically`,
                        })),
                      ]}
                    />
                  </div>
                </article>
              )
            })}
          </div>
          )}
          </>
        )
      }
    </div>
  )
}
