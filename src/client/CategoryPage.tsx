import { useState, type CSSProperties, type FormEvent } from 'react'
import type { Category, Habit, Resolution, Step, WorkspaceData } from '../shared/types'
import {
  CATEGORY_TEMPLATES,
  THEME_META,
  formatDate,
  formatNumber,
  stepIncrement,
  stepPercent,
  suggestStepSize,
  type Template,
} from './game'
import { resolutionProgress, resolutionProgressFactorRows, resolutionProgressFactors } from './workspace'
import { ThemeMark, ThemeScene } from './illustrations'
import { Ring } from './Ring'
import { navigate, useSwipeBack, type Actions } from './store'
import { dateISO, habitScheduleText, isHabitDoneOn } from './workspace'

function ResolutionCard({
  resolution,
  category,
  allSteps,
  habits,
  actions,
  onEdit,
}: {
  resolution: Resolution
  category: Category
  allSteps: Step[]
  habits: Habit[]
  actions: Actions
  onEdit: () => void
}) {
  const meta = THEME_META[category.theme]
  const stats = resolutionProgress(resolution, allSteps, habits)
  const factors = resolutionProgressFactors(resolution, allSteps, habits)
  const factorRows = resolutionProgressFactorRows(resolution, allSteps, habits)
  const [busyStep, setBusyStep] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newTarget, setNewTarget] = useState('')
  const [newUnit, setNewUnit] = useState('')
  const [newStepSize, setNewStepSize] = useState('')
  const [showAddStep, setShowAddStep] = useState(false)
  const [adding, setAdding] = useState(false)

  async function run(id: string, work: () => Promise<void>) {
    if (busyStep) return
    setBusyStep(id)
    setError('')
    try {
      await work()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the change.')
    } finally {
      setBusyStep(null)
    }
  }

  async function addStep(event: FormEvent) {
    event.preventDefault()
    if (!newTitle.trim()) return setError('Add a title for the step.')
    let target: number | null = null
    let stepSize: number | null = null
    if (newTarget.trim() !== '') {
      target = Number(newTarget)
      if (!Number.isFinite(target) || target <= 0)
        return setError('The step target must be more than 0.')
      if (newStepSize.trim() !== '') {
        stepSize = Number(newStepSize)
        if (!Number.isFinite(stepSize) || stepSize <= 0)
          return setError('The each-tap amount must be more than 0.')
        if (stepSize > target)
          return setError('The each-tap amount must not be more than the target.')
      } else {
        stepSize = suggestStepSize(target)
      }
    }
    setAdding(true)
    setError('')
    try {
      await actions.addStep(resolution.id, {
        title: newTitle.trim(),
        unit: target !== null ? newUnit.trim() || meta.unit : newUnit.trim(),
        target,
        stepSize,
      })
      setNewTitle('')
      setNewTarget('')
      setNewUnit('')
      setNewStepSize('')
      setShowAddStep(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the step.')
    } finally {
      setAdding(false)
    }
  }

  async function remove() {
    if (!window.confirm('Delete this resolution and all its steps? This cannot be undone.')) return
    setError('')
    try {
      await actions.deleteResolution(resolution.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete the resolution.')
    }
  }

  return (
    <article
      className={`res-card ${stats.done ? 'done' : ''}`}
      data-theme={category.theme}
      style={{ ['--tone' as string]: meta.accent } as CSSProperties}
    >
      <div className="res-head">
        <div className="res-title">
          <span className="res-status">
            {stats.done
              ? 'Complete'
              : stats.ended
                ? 'Time is up'
                : stats.daysLeft === 0
                  ? 'Last day'
                  : `${stats.daysLeft} day${stats.daysLeft === 1 ? '' : 's'} left`}
            <span className="dot">·</span>
            {formatDate(resolution.startDate)} – {formatDate(resolution.endDate)}
          </span>
          <h3>{resolution.title}</h3>
          {resolution.why && <p className="res-why">{resolution.why}</p>}
          <div className="res-chips">
            {resolution.reminderTime && (
              <span className="res-chip">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="13" r="7.5" />
                  <path d="M12 9.5V13l2.4 1.6M5 4.5 2.8 6.6M19 4.5l2.2 2.1" />
                </svg>
                Daily reminder at {resolution.reminderTime}
              </span>
            )}
            <span className="res-chip">
              {stats.stepsTotal === 0
                ? stats.linkedHabits.length > 0
                  ? `From habit: ${stats.linkedHabits[0]!.title} (${stats.habitPercent ?? 0}%)`
                  : 'No steps yet'
                : `${stats.stepsDone} of ${stats.stepsTotal} steps done`}
            </span>
          </div>
        </div>
        <div className="res-side">
          <Ring percent={stats.percent} color={meta.accent} track="rgba(43,38,34,0.08)" size={92} stroke={10} tip={factors} rows={factorRows}>
            <span className="ring-percent">{stats.percent}%</span>
          </Ring>
          <div className="res-buttons">
            <button className="ghost small" onClick={onEdit}>
              Edit
            </button>
            <button className="ghost small danger-text" onClick={() => void remove()}>
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="time-meter" title={`${stats.timePercent}% of the time period used`}>
        <i style={{ width: `${stats.timePercent}%`, background: meta.accent }} />
      </div>

      {stats.done && resolution.completedAt !== null && (
        <div className="done-strip">
          <span>
            <strong>You did it!</strong> Finished on {formatDate(new Date(resolution.completedAt).toISOString().slice(0, 10))}.
          </span>
          <span className="done-strip-actions">
            <a className="primary small" href={`#/complete/${resolution.id}`}>
              See your celebration →
            </a>
            <button
              className="ghost small"
              disabled={busyStep !== null}
              onClick={() =>
                void run('reopen', async () => {
                  await actions.reopenResolution(resolution.id)
                })
              }
            >
              Reopen
            </button>
          </span>
        </div>
      )}

      {stats.steps.length > 0 && (
        <ul className="steps">
          {stats.steps.map((step) => {
            const percent = stepPercent(step)
            const inc = stepIncrement(step)
            const incLabel = formatNumber(inc)
            return (
              <li key={step.id} className={`step ${step.done ? 'done' : ''}`}>
                <button
                  className="step-check"
                  aria-label={step.done ? `Reopen step: ${step.title}` : `Complete step: ${step.title}`}
                  aria-pressed={step.done}
                  disabled={busyStep !== null}
                  onClick={() =>
                    void run(step.id, async () => {
                      await actions.setStepDone(step.id, !step.done)
                    })
                  }
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </button>
                <div className="step-body">
                  <span className="step-title">{step.title}</span>
                  {step.target !== null && (
                    <div className="step-meter">
                      <div className="step-bar">
                        <i style={{ width: `${percent}%` }} />
                      </div>
                      <small>
                        {formatNumber(step.current)} / {formatNumber(step.target)} {step.unit}
                      </small>
                    </div>
                  )}
                </div>
                {step.target !== null && (
                  <span className="step-steppers">
                    <button
                      className="quick undo-quick"
                      aria-label={`Take back ${incLabel} ${step.unit} from ${step.title}`}
                      disabled={busyStep !== null || step.current <= 0}
                      onClick={() =>
                        void run(step.id, async () => {
                          await actions.logStep(step.id, -inc)
                        })
                      }
                    >
                      −{incLabel} {step.unit}
                    </button>
                    {!step.done && (
                      <button
                        className="quick"
                        disabled={busyStep !== null}
                        onClick={() =>
                          void run(step.id, async () => {
                            await actions.logStep(step.id, inc)
                          })
                        }
                      >
                        +{incLabel} {step.unit}
                      </button>
                    )}
                  </span>
                )}
                {step.done && step.target === null && (
                  <button
                    className="quick undo-quick"
                    disabled={busyStep !== null}
                    onClick={() =>
                      void run(step.id, async () => {
                        await actions.setStepDone(step.id, false)
                      })
                    }
                  >
                    Undo
                  </button>
                )}
                <button
                  className="icon-btn"
                  aria-label={`Remove step: ${step.title}`}
                  disabled={busyStep !== null}
                  onClick={() =>
                    void run(step.id, async () => {
                      await actions.deleteStep(step.id)
                    })
                  }
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {!stats.done && stats.steps.length === 0 && (
        <div className="manual-done">
          <button
            className="primary"
            disabled={busyStep !== null}
            onClick={() =>
              void run('complete', async () => {
                await actions.completeResolution(resolution.id)
              })
            }
          >
            Mark resolution complete (+100 XP)
          </button>
          <small className="hint">Or add steps below to break it into smaller wins.</small>
        </div>
      )}

      {!stats.done && !showAddStep && (
        <button
          type="button"
          className="ghost small add-step-toggle"
          onClick={() => setShowAddStep(true)}
        >
          + Add step
        </button>
      )}

      {!stats.done && showAddStep && (
        <form className="add-step add-step-open" onSubmit={addStep}>
          <input
            className="add-step-title"
            maxLength={100}
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="Add a step, like 'Save 40k'"
            aria-label="New step title"
            autoFocus
          />
          <input
            className="add-step-num"
            type="number"
            min="1"
            step="any"
            value={newTarget}
            onChange={(event) => {
              const value = event.target.value
              setNewTarget(value)
              if (value !== '' && !newUnit) setNewUnit(meta.unit)
              const numberValue = Number(value)
              if (Number.isFinite(numberValue) && numberValue > 0) {
                setNewStepSize(String(suggestStepSize(numberValue)))
              } else {
                setNewStepSize('')
              }
            }}
            placeholder="Target"
            aria-label="New step target (optional)"
          />
          <input
            className="add-step-unit"
            maxLength={20}
            value={newUnit}
            onChange={(event) => setNewUnit(event.target.value)}
            placeholder="Unit"
            aria-label="New step unit"
          />
          <input
            className="add-step-size"
            type="number"
            min="1"
            step="any"
            value={newStepSize}
            onChange={(event) => setNewStepSize(event.target.value)}
            placeholder="Each tap"
            aria-label="Amount added per tap (optional)"
            title="Amount added with one tap, for example 5000"
          />
          <div className="add-step-actions">
            <button type="submit" className="primary small" disabled={adding}>
              {adding ? 'Adding…' : 'Add step'}
            </button>
            <button
              type="button"
              className="ghost small"
              disabled={adding}
              onClick={() => {
                setShowAddStep(false)
                setError('')
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </article>
  )
}

function AreaConnections({
  category,
  workspace,
  resolutions,
}: {
  category: Category
  workspace: WorkspaceData
  resolutions: Resolution[]
}) {
  const today = dateISO()
  const areaResIds = new Set(resolutions.map((r) => r.id))
  const habits = workspace.habits.filter(
    (h) =>
      h.categoryId === category.id ||
      (h.linkedResolutionId ? areaResIds.has(h.linkedResolutionId) : false),
  )
  const books = workspace.books.filter((b) => b.categoryId === category.id)
  const journal = workspace.journal.filter((j) => j.categoryId === category.id)
  const finance = workspace.finance.filter((f) => f.categoryId === category.id)

  return (
    <section className="area-links">
      <div className="section-head">
        <div>
          <h2>Connected to {category.name}</h2>
          <p>Habits, books, journal and money linked to this area stay in one place.</p>
        </div>
      </div>
      <div className="area-link-grid">
        <div className="area-link-card">
          <div className="area-link-head">
            <h3>Habits <span>{habits.length}</span></h3>
            <a href="#/history">Open history</a>
          </div>
          {habits.length === 0 ? (
            <p className="muted small">No habits yet. <a href="#/">Add one on Today</a>.</p>
          ) : (
            <ul className="area-link-list">
              {habits.map((h) => {
                const done = isHabitDoneOn(h, today)
                return (
                  <li key={h.id}>
                    <a href="#/history" className={`area-link-row ${done ? 'is-done' : ''}`}>
                      <span className="area-dot" aria-hidden="true">{done ? '✓' : ''}</span>
                      <span className="area-row-text">
                        <strong>{h.title}</strong>
                        <small>{habitScheduleText(h)}</small>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="area-link-card">
          <div className="area-link-head">
            <h3>Library <span>{books.length}</span></h3>
            <a href="#/library">Open library</a>
          </div>
          {books.length === 0 ? (
            <p className="muted small">No books linked. <a href="#/library">Add a book</a> and pick {category.name}.</p>
          ) : (
            <ul className="area-link-list">
              {books.slice(0, 5).map((b) => (
                <li key={b.id}>
                  <a href="#/library" className={`area-link-row ${b.status === 'finished' ? 'is-done' : ''}`}>
                    <span className="area-dot" aria-hidden="true">{b.status === 'finished' ? '✓' : ''}</span>
                    <span className="area-row-text">
                      <strong>{b.title}</strong>
                      <small>{b.status === 'finished' ? 'Finished' : `Page ${b.currentPage} of ${b.totalPages}`}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="area-link-card">
          <div className="area-link-head">
            <h3>Journal <span>{journal.length}</span></h3>
            <a href="#/journal">Open journal</a>
          </div>
          {journal.length === 0 ? (
            <p className="muted small">No entries linked. <a href="#/journal">Write an entry</a> for {category.name}.</p>
          ) : (
            <ul className="area-link-list">
              {journal.slice(0, 5).map((j) => (
                <li key={j.id}>
                  <a href="#/journal" className="area-link-row">
                    <span className="area-dot" aria-hidden="true">{j.mood === 'great' ? '★' : ''}</span>
                    <span className="area-row-text">
                      <strong>{j.title}</strong>
                      <small>{j.date} · {j.mood}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="area-link-card">
          <div className="area-link-head">
            <h3>Money <span>{finance.length}</span></h3>
            <a href="#/finance">Open finance</a>
          </div>
          {finance.length === 0 ? (
            <p className="muted small">No money entries linked. <a href="#/finance">Log one</a> for {category.name}.</p>
          ) : (
            <ul className="area-link-list">
              {finance.slice(0, 5).map((f) => (
                <li key={f.id}>
                  <a href="#/finance" className="area-link-row">
                    <span className="area-dot" aria-hidden="true">{f.kind === 'saving' ? '+' : ''}</span>
                    <span className="area-row-text">
                      <strong>{f.title}</strong>
                      <small>{f.kind === 'expense' ? '−' : '+'}${f.amount.toFixed(2)} · {f.date}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

export function CategoryPage({
  category,
  workspace,
  resolutions,
  steps,
  actions,
  onNewResolution,
  onEditResolution,
  onEditCategory,
}: {
  category: Category
  workspace: WorkspaceData
  resolutions: Resolution[]
  steps: Step[]
  actions: Actions
  onNewResolution: (template?: Template | null) => void
  onEditResolution: (resolution: Resolution) => void
  onEditCategory: () => void
}) {
  const meta = THEME_META[category.theme]
  const templates = CATEGORY_TEMPLATES[category.theme]
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  useSwipeBack(() => navigate('/'))
  const statsList = resolutions.map((resolution) =>
    resolutionProgress(resolution, steps, workspace.habits),
  )
  const avg =
    statsList.length === 0
      ? 0
      : Math.round(statsList.reduce((sum, item) => sum + item.percent, 0) / statsList.length)
  const doneCount = statsList.filter((item) => item.done).length

  async function deleteArea() {
    if (
      !window.confirm(
        `Delete the area "${category.name}" and all of its resolutions? This cannot be undone.`,
      )
    )
      return
    setDeleting(true)
    setError('')
    try {
      await actions.deleteCategory(category.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete the area.')
      setDeleting(false)
    }
  }

  return (
    <div className="page category-page" data-theme={category.theme}>
      <button type="button" className="back-btn" onClick={() => navigate('/')}>
        Back
      </button>
      <section className="cat-banner" data-theme={category.theme} data-banner={category.banner}>
        <span className="cat-glow g2" aria-hidden="true" />
        <div className="cat-banner-text">
          <span className="eyebrow">
            <ThemeMark theme={category.theme} size={16} /> Area
          </span>
          <h1>{category.name}</h1>
          <p className="cat-tagline">{meta.tagline}</p>
          <div className="cat-stats">
            <span><strong>{resolutions.length}</strong> resolution{resolutions.length === 1 ? '' : 's'}</span>
            <span><strong>{doneCount}</strong> complete</span>
            <span><strong>{avg}%</strong> average progress</span>
          </div>
          <div className="cat-actions">
            <button className="primary big" onClick={() => onNewResolution()}>
              Add resolution
            </button>
            <button className="ghost" onClick={onEditCategory}>
              Edit area
            </button>
            <button className="ghost danger-text" disabled={deleting} onClick={() => void deleteArea()}>
              {deleting ? 'Deleting…' : 'Delete area'}
            </button>
          </div>
        </div>
        <div className="cat-art">
          <ThemeScene theme={category.theme} banner={category.banner} name={category.name} />
        </div>
      </section>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <AreaConnections category={category} workspace={workspace} resolutions={resolutions} />

      {resolutions.length === 0 && (
        <section className="starter-section">
          <div className="section-head">
            <div>
              <h2>Starter ideas for {category.name}</h2>
              <p>Pick a plan and make it yours. {meta.hint}.</p>
            </div>
          </div>
          <div className="template-grid">
            {templates.map((template) => (
              <article key={template.title} className="template-card">
                <span className="template-mark">
                  <ThemeMark theme={category.theme} size={22} />
                </span>
                <h3>{template.title}</h3>
                <p>{template.why}</p>
                <ul>
                  {template.steps.map((step) => (
                    <li key={step.title}>
                      {step.title}
                      {step.target !== null && (
                        <span className="template-target">
                          {formatNumber(step.target)} {step.unit}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <button className="primary" onClick={() => onNewResolution(template)}>
                  Use this plan
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {resolutions.length > 0 && (
        <>
          <section className="res-list">
            <div className="section-head">
              <div>
                <h2>Your resolutions</h2>
                <p>Break each one into steps. Finish every step to complete it.</p>
              </div>
            </div>
            {resolutions.map((resolution) => (
              <ResolutionCard
                key={resolution.id}
                resolution={resolution}
                category={category}
                allSteps={steps}
                habits={workspace.habits}
                actions={actions}
                onEdit={() => onEditResolution(resolution)}
              />
            ))}
          </section>
          <section className="idea-row-section">
            <h2>Need another idea?</h2>
            <div className="idea-row">
              {templates.map((template) => (
                <button key={template.title} className="idea-chip" onClick={() => onNewResolution(template)}>
                  + {template.title}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
