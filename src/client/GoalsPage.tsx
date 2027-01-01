import { useState } from 'react'
import { AppSelect } from './AppSelect'
import type { Resolution } from '../shared/types'
import {
  THEME_META,
  formatDate,
  formatNumber,
  resolutionStats,
  sortStepsForDisplay,
  stepIncrement,
} from './game'
import { Ring } from './Ring'
import type { Actions, AppData } from './store'
import { resolutionProgress, resolutionProgressFactors } from './workspace'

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
      <div className="goals-top">
        <div>
          <span className="eyebrow">Resolutions</span>
          <h1>Your {year} resolutions</h1>
          <p className="muted">{activeCount} active · {doneCount} achieved</p>
        </div>

        <div className="goals-top-actions">
          <button type="button" className="primary small" onClick={onNewResolution}>
            + Resolution
          </button>
        </div>
      </div>

      {data.resolutions.length === 0 ? (
        <div className="bento-card">
          <p className="muted">No resolutions yet. Add your first resolution to track steps and auto-link habits.</p>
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
                const progress = resolutionProgress(res, data.steps, data.workspace.habits)
                const factors = resolutionProgressFactors(res, data.steps, data.workspace.habits)
                const resSteps = sortStepsForDisplay(
                  data.steps.filter((s) => s.resolutionId === res.id),
                )
                const linkedHabit = data.workspace.habits.find(
                  (h) => h.id === res.linkedHabitId || h.linkedResolutionId === res.id,
                )
                const numericStep =
                  resSteps.find((s) => s.target !== null && !s.done) ??
                  resSteps.find((s) => s.target !== null)
                const displayPct = progress.percent
                const usesHabits = resSteps.length === 0 && linkedHabit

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
                        <Ring percent={displayPct} color={meta.accent} track="var(--line)" size={68} stroke={7} tip={factors}>
                          <strong style={{ fontSize: 13 }}>{displayPct}%</strong>
                        </Ring>
                        <button type="button" className="ghost small" onClick={() => onEditResolution(res)}>
                          ···
                        </button>
                      </div>
                    </div>

                    {numericStep && (() => {
                      const inc = stepIncrement(numericStep)
                      const incLabel = formatNumber(inc)
                      return (
                        <div className="goal-numeric-row">
                          <span>
                            <strong>{numericStep.current}</strong>{' '}
                            <small>of {formatNumber(numericStep.target ?? 0)} {numericStep.unit}</small>
                          </span>
                          <div className="goal-steppers">
                            <button
                              type="button"
                              aria-label={`Take back ${incLabel} ${numericStep.unit}`}
                              onClick={() => void actions.logStep(numericStep.id, -inc)}
                              disabled={numericStep.current <= 0}
                            >
                              −{incLabel} {numericStep.unit}
                            </button>
                            <button
                              type="button"
                              aria-label={`Add ${incLabel} ${numericStep.unit}`}
                              onClick={() => void actions.logStep(numericStep.id, inc)}
                            >
                              +{incLabel} {numericStep.unit}
                            </button>
                          </div>
                        </div>
                      )
                    })()}

                    <div className="bar progress-tip" data-tip={factors} tabIndex={0} aria-label={factors}>
                      <i style={{ width: `${displayPct}%`, background: meta.accent }} />
                    </div>

                    {resSteps.length > 0 && (
                      <div className="goal-milestones">
                        {resSteps.map((step) => {
                          const inc = stepIncrement(step)
                          const incLabel = formatNumber(inc)
                          return (
                            <div key={step.id} className={`goal-ms-row ${step.done ? 'done' : ''}`}>
                              <button
                                type="button"
                                className="step-check"
                                aria-label={step.done ? `Reopen step: ${step.title}` : `Complete step: ${step.title}`}
                                aria-pressed={step.done}
                                onClick={() => void actions.setStepDone(step.id, !step.done)}
                              >
                                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                                </svg>
                              </button>
                              <div className="goal-ms-main">
                                <span className="goal-ms-title">{step.title}</span>
                                {step.target !== null && (
                                  <small className="goal-ms-count">
                                    {formatNumber(step.current)}/{formatNumber(step.target)} {step.unit}
                                  </small>
                                )}
                              </div>
                              {step.target !== null ? (
                                <span className="step-steppers">
                                  <button
                                    type="button"
                                    className="quick undo-quick"
                                    aria-label={`Take back ${incLabel} ${step.unit} from ${step.title}`}
                                    disabled={step.current <= 0}
                                    onClick={() => void actions.logStep(step.id, -inc)}
                                  >
                                    −{incLabel} {step.unit}
                                  </button>
                                  {!step.done && (
                                    <button
                                      type="button"
                                      className="quick"
                                      aria-label={`Add ${incLabel} ${step.unit} to ${step.title}`}
                                      onClick={() => void actions.logStep(step.id, inc)}
                                    >
                                      +{incLabel} {step.unit}
                                    </button>
                                  )}
                                </span>
                              ) : (
                                step.done && (
                                  <button
                                    type="button"
                                    className="quick undo-quick"
                                    onClick={() => void actions.setStepDone(step.id, false)}
                                  >
                                    Undo
                                  </button>
                                )
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}

                    <div className="goal-link-row">
                      <span>🔗</span>
                      <AppSelect
                        value={linkedHabit?.id ?? ''}
                        onChange={(v) => linkHabit(res, v)}
                        ariaLabel="Link habit for automatic counting"
                        options={[
                          { value: '', label: 'Link a habit...' },
                          ...data.workspace.habits.map((h) => ({
                            value: h.id,
                            label: `Linked habit: ${h.title}`,
                          })),
                        ]}
                      />
                    </div>
                    {linkedHabit && (
                      <small className="hint goal-link-hint">
                        {usesHabits
                          ? `Progress comes from “${linkedHabit.title}” because this resolution has no steps.`
                          : 'This resolution has steps, so progress comes from the steps only.'}
                      </small>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
