import { useState } from 'react'
import type { HabitColor, LifePillar, Resolution, VisionItem } from '../shared/types'
import { THEME_META, formatDate, resolutionStats } from './game'
import { Ring } from './Ring'
import type { Actions, AppData } from './store'
import { habitTotalCount } from './workspace'

export function GoalsPage({
  data,
  actions,
  onNewResolution,
  onEditResolution,
  initialTab = 'goals',
}: {
  data: AppData
  actions: Actions
  onNewResolution: () => void
  onEditResolution: (r: Resolution) => void
  initialTab?: 'goals' | 'board'
}) {
  const [tab, setTab] = useState<'goals' | 'board'>(initialTab)
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({})
  const [visionTitle, setVisionTitle] = useState('')
  const [visionSub, setVisionSub] = useState('')
  const [visionPillar, setVisionPillar] = useState<LifePillar>('mind')
  const [visionColor, setVisionColor] = useState<HabitColor>('lavender')
  const [showAddVision, setShowAddVision] = useState(false)

  const year = new Date().getFullYear()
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

  function addVision(e: React.FormEvent) {
    e.preventDefault()
    if (!visionTitle.trim()) return
    const next: VisionItem = {
      id: `vis-${Date.now()}`,
      title: visionTitle.trim(),
      subtitle: visionSub.trim(),
      pillar: visionPillar,
      color: visionColor,
      year,
      createdAt: Date.now(),
    }
    void actions.saveWorkspace({
      ...data.workspace,
      vision: [next, ...data.workspace.vision],
    })
    setVisionTitle('')
    setVisionSub('')
    setShowAddVision(false)
  }

  return (
    <div className="page goals-page" data-tour="goals">
      <div className="goals-top">
        <div>
          <span className="eyebrow">Goals</span>
          <h1>Where you&apos;re headed</h1>
          <p className="muted">{activeCount} active, {doneCount} achieved</p>
        </div>

        <div className="goals-top-actions">
          <div className="cal-seg" role="tablist">
            <button type="button" className={tab === 'goals' ? 'active' : ''} onClick={() => setTab('goals')}>
              Goals
            </button>
            <button type="button" className={tab === 'board' ? 'active' : ''} onClick={() => setTab('board')}>
              {year} board
            </button>
          </div>
          {tab === 'goals' ? (
            <button type="button" className="primary small" onClick={onNewResolution}>
              + Goal
            </button>
          ) : (
            <button type="button" className="primary small" onClick={() => setShowAddVision((v) => !v)}>
              + Vision card
            </button>
          )}
        </div>
      </div>

      {tab === 'goals' ? (
        data.resolutions.length === 0 ? (
          <div className="bento-card">
            <p className="muted">No goals yet. Add your first goal to track milestones and auto-link habits.</p>
          </div>
        ) : (
          <div className="goals-grid">
            {data.resolutions.map((res) => {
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
                    <select
                      value={linkedHabit?.id ?? ''}
                      onChange={(e) => linkHabit(res, e.target.value)}
                      aria-label="Link habit for automatic counting"
                    >
                      <option value="">Link a habit to count automatically...</option>
                      {data.workspace.habits.map((h) => (
                        <option key={h.id} value={h.id}>
                          Counting {h.title} automatically
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              )
            })}
          </div>
        )
      ) : (
        <div className="vision-section">
          {showAddVision && (
            <form className="bento-card vision-add-form" onSubmit={addVision}>
              <input
                type="text"
                placeholder="Vision title (e.g. Run a half marathon)"
                value={visionTitle}
                onChange={(e) => setVisionTitle(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Short note or mantra"
                value={visionSub}
                onChange={(e) => setVisionSub(e.target.value)}
              />
              <select value={visionPillar} onChange={(e) => setVisionPillar(e.target.value as LifePillar)}>
                <option value="body">Body</option>
                <option value="mind">Mind</option>
                <option value="life">Life</option>
              </select>
              <select value={visionColor} onChange={(e) => setVisionColor(e.target.value as HabitColor)}>
                <option value="lavender">Lavender</option>
                <option value="sage">Sage</option>
                <option value="coral">Coral</option>
                <option value="sky">Sky</option>
                <option value="sand">Sand</option>
              </select>
              <button type="submit" className="primary small">Pin to board</button>
            </form>
          )}
          <div className="vision-grid">
            {data.workspace.vision.map((item) => (
              <div key={item.id} className={`bento-card vision-card tone-${item.color}`}>
                <div className="vision-card-top">
                  <span className="eyebrow">{item.pillar}</span>
                  <button
                    type="button"
                    className="ghost small"
                    onClick={() =>
                      void actions.saveWorkspace({
                        ...data.workspace,
                        vision: data.workspace.vision.filter((v) => v.id !== item.id),
                      })
                    }
                  >
                    ×
                  </button>
                </div>
                <h3>{item.title}</h3>
                {item.subtitle && <p className="muted">{item.subtitle}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
