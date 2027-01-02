import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AppSelect } from './AppSelect'
import { AppDateInput, AppTimeInput } from './AppDateTime'
import type { BannerId, Category, Habit, Resolution, Step, Theme } from '../shared/types'
import { THEMES } from '../shared/types'
import {
  BANNER_TEMPLATES,
  CATEGORY_TEMPLATES,
  THEME_META,
  addDaysISO,
  daysBetween,
  sortStepsForDisplay,
  suggestStepSize,
  whyIdeas,
  todayISO,
  yearEndISO,
  type Template,
} from './game'
import { ThemeMark, ThemeScene } from './illustrations'
import { useBackClose, type CategoryDraft, type NewHabitDraft, type ResolutionDraft, type StepDraft } from './store'

export function Modal({
  title,
  subtitle,
  onClose,
  wide = false,
  children,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  wide?: boolean
  children: ReactNode
}) {
  // Back closes this pop-up only; the page behind it stays where it is.
  useBackClose(true, onClose)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function ResolutionModal({
  resolution,
  preset,
  categories,
  habits = [],
  steps: existingSteps = [],
  onClose,
  onSave,
}: {
  resolution: Resolution | null
  preset?: { categoryId?: string; template?: Template | null }
  categories: Category[]
  habits?: Habit[]
  steps?: Step[]
  onClose: () => void
  onSave: (draft: ResolutionDraft) => Promise<void>
}) {
  const template = preset?.template ?? null
  const [categoryId, setCategoryId] = useState(
    resolution?.categoryId ?? preset?.categoryId ?? categories[0]?.id ?? '',
  )
  const [title, setTitle] = useState(resolution?.title ?? template?.title ?? '')
  const [why, setWhy] = useState(resolution?.why ?? template?.why ?? '')
  const [startDate, setStartDate] = useState(resolution?.startDate ?? todayISO())
  const [endDate, setEndDate] = useState(resolution?.endDate ?? yearEndISO())
  const [reminder, setReminder] = useState(resolution?.reminderTime ?? '')
  type ModalStepRow = StepDraft & { customStepSize?: boolean }
  const [steps, setSteps] = useState<ModalStepRow[]>(() => {
    if (resolution) {
      return sortStepsForDisplay(existingSteps).map((s) => ({
        id: s.id,
        title: s.title,
        unit: s.unit,
        target: s.target,
        stepSize: s.stepSize ?? null,
        customStepSize: s.stepSize !== undefined && s.stepSize !== null,
      }))
    }
    return template
      ? template.steps.map((s) => ({
          title: s.title,
          unit: s.unit,
          target: s.target,
          stepSize: s.target !== null ? suggestStepSize(s.target) : null,
          customStepSize: false,
        }))
      : []
  })
  const [linkedHabitIds, setLinkedHabitIds] = useState<string[]>(() =>
    resolution
      ? habits.filter((h) => h.linkedResolutionId === resolution.id).map((h) => h.id)
      : [],
  )
  const [newHabits, setNewHabits] = useState<NewHabitDraft[]>([])
  const [nhTitle, setNhTitle] = useState('')
  const [nhTarget, setNhTarget] = useState('1')
  const [nhUnit, setNhUnit] = useState('')
  const [nhCadence, setNhCadence] = useState<'once' | 'daily' | 'weekly'>('daily')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mobileTab, setMobileTab] = useState<'details' | 'steps'>('details')
  const category = categories.find((item) => item.id === categoryId)
  const theme: Theme = category?.theme ?? 'other'
  const meta = THEME_META[theme]
  const year = new Date().getFullYear()

  function updateStepRow(index: number, patch: Partial<ModalStepRow>) {
    setSteps((previous) =>
      previous.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    )
  }

  function period(label: string, endDateValue: string) {
    setStartDate(todayISO())
    setEndDate(endDateValue)
    void label
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!title.trim()) {
      setMobileTab('details')
      return setError('Add a title for your resolution.')
    }
    if (!categoryId) {
      setMobileTab('details')
      return setError('Pick an area for this resolution.')
    }
    if (!startDate || !endDate) {
      setMobileTab('details')
      return setError('Pick a start date and an end date.')
    }
    if (endDate < startDate) {
      setMobileTab('details')
      return setError('The end date must be on or after the start date.')
    }
    if (why.trim().length > 300) {
      setMobileTab('details')
      return setError('Keep the note under 300 characters.')
    }
    const cleanSteps: StepDraft[] = []
    for (const step of steps) {
      if (!step.title.trim() && step.target === null && !step.unit.trim()) continue
      if (!step.title.trim()) {
        setMobileTab('steps')
        return setError('Every step needs a short title.')
      }
      let target: number | null = null
      let stepSize: number | null = null
      if (step.target !== null) {
        if (!Number.isFinite(step.target) || step.target <= 0) {
          setMobileTab('steps')
          return setError('A step target must be more than 0.')
        }
        target = step.target
        if (step.stepSize !== undefined && step.stepSize !== null) {
          if (!Number.isFinite(step.stepSize) || step.stepSize <= 0) {
            setMobileTab('steps')
            return setError('Each-tap amount must be more than 0.')
          }
          if (step.stepSize > target) {
            setMobileTab('steps')
            return setError('Each-tap amount must not be more than the target.')
          }
          stepSize = step.stepSize
        } else {
          stepSize = suggestStepSize(target)
        }
      }
      cleanSteps.push({
        ...(step.id ? { id: step.id } : {}),
        title: step.title.trim(),
        unit: target !== null ? step.unit.trim() || meta.unit : step.unit.trim(),
        target,
        stepSize,
      })
    }
    setBusy(true)
    setError('')
    try {
      await onSave({
        categoryId,
        title: title.trim(),
        why: why.trim(),
        startDate,
        endDate,
        reminderTime: reminder || null,
        steps: cleanSteps,
        linkedHabitIds,
        newHabits,
      })
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the resolution.')
      setBusy(false)
    }
  }

  return (
    <Modal
      wide
      title={resolution ? 'Edit resolution' : 'New resolution'}
      subtitle="Create a clear goal for this year and link the habits that power it."
      onClose={onClose}
    >
      <form className="form res-form" onSubmit={submit}>
        <div className="res-modal-tabs" role="tablist" aria-label="Resolution sections">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'details'}
            className={mobileTab === 'details' ? 'active' : ''}
            onClick={() => setMobileTab('details')}
          >
            Details
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'steps'}
            className={mobileTab === 'steps' ? 'active' : ''}
            onClick={() => setMobileTab('steps')}
          >
            Steps &amp; Habits ({steps.length})
          </button>
        </div>
        <div className="res-form-grid">
        <div className={`res-form-col ${mobileTab === 'details' ? 'res-col-active' : 'res-col-inactive'}`}>
        <label className="field">
          <span>What do you want to achieve?</span>
          <input
            required
            maxLength={100}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Read 12 books this year"
            autoFocus
          />
        </label>
        <div className="two">
          <div className="field">
            <span>Area</span>
            <AppSelect
              value={categoryId}
              onChange={(v) => setCategoryId(v)}
              options={categories
                .filter((c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i)
                .map((item) => ({
                  value: item.id,
                  label: item.name,
                  dotColor: THEME_META[item.theme]?.accent,
                }))}
            />
          </div>
          <label className="field">
            <span>Why does it matter? (optional)</span>
            <input
              maxLength={300}
              value={why}
              onChange={(event) => setWhy(event.target.value)}
              placeholder="A line that keeps you going"
            />
          </label>
        </div>

        <div className="field">
          <span>Time period</span>
          <div className="chips-row">
            <button type="button" className="chip-btn" onClick={() => period('rest', yearEndISO(year))}>
              Rest of {year}
            </button>
            <button type="button" className="chip-btn" onClick={() => period('1m', addDaysISO(startDate || todayISO(), 30))}>
              30 days
            </button>
            <button type="button" className="chip-btn" onClick={() => period('3m', addDaysISO(startDate || todayISO(), 90))}>
              90 days
            </button>
            <button type="button" className="chip-btn" onClick={() => period('6m', addDaysISO(startDate || todayISO(), 180))}>
              6 months
            </button>
          </div>
          <div className="two">
            <div className="field">
              <span>Start date</span>
              <AppDateInput value={startDate} onChange={setStartDate} ariaLabel="Start date" />
            </div>
            <div className="field">
              <span>End date</span>
              <AppDateInput value={endDate} onChange={setEndDate} ariaLabel="End date" />
            </div>
          </div>
          <small className="hint">
            {startDate && endDate && endDate >= startDate
              ? `${daysBetween(startDate, endDate) + 1} days to make it happen.`
              : 'Pick a valid time period.'}
          </small>
        </div>

        <div className="field">
          <span>Daily reminder time (optional)</span>
          <div className="reminder-row">
            <AppTimeInput value={reminder} onChange={setReminder} ariaLabel="Daily reminder time" />
            <small className="hint">Set an alarm to work on this resolution each day.</small>
          </div>
        </div>
        </div>

        <div className={`res-form-col res-form-steps ${mobileTab === 'steps' ? 'res-col-active' : 'res-col-inactive'}`}>
          <div className="field">
            <span>Steps to get there ({steps.length})</span>
            <div className="step-editor">
              {steps.map((step, index) => (
                <div className="step-edit-row" key={step.id ?? `new-${index}`}>
                  <input
                    className="step-title-input"
                    maxLength={100}
                    value={step.title}
                    onChange={(event) => updateStepRow(index, { title: event.target.value })}
                    placeholder="Step title, like 'Read 15 books'"
                  />
                  <input
                    className="step-num-input"
                    type="number"
                    min="1"
                    step="any"
                    value={step.target ?? ''}
                    onChange={(event) => {
                      const raw = event.target.value
                      const num = raw === '' ? null : Number(raw)
                      updateStepRow(index, {
                        target: num,
                        unit: num !== null && !step.unit ? meta.unit : step.unit,
                        stepSize:
                          num !== null && Number.isFinite(num) && num > 0
                            ? step.customStepSize
                              ? step.stepSize ?? null
                              : suggestStepSize(num)
                            : null,
                      })
                    }}
                    placeholder="Target"
                    aria-label="Step target (optional)"
                  />
                  <input
                    className="step-unit-input"
                    maxLength={20}
                    value={step.unit}
                    onChange={(event) => updateStepRow(index, { unit: event.target.value })}
                    placeholder="Unit"
                    aria-label="Step unit"
                  />
                  {step.target !== null && (
                    <input
                      className="step-size-input"
                      type="number"
                      min="0.01"
                      step="any"
                      value={step.stepSize ?? ''}
                      onChange={(event) => {
                        const raw = event.target.value
                        updateStepRow(index, {
                          stepSize: raw === '' ? null : Number(raw),
                          customStepSize: raw !== '',
                        })
                      }}
                      placeholder="Each tap"
                      aria-label="Each-tap amount"
                      title="Amount added or removed per tap (e.g. 5000 out of 50000)"
                    />
                  )}
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove step"
                    onClick={() => setSteps((previous) => previous.filter((_, i) => i !== index))}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="ghost small add-step-btn"
                onClick={() =>
                  setSteps((previous) => [
                    ...previous,
                    { title: '', unit: '', target: null, stepSize: null },
                  ])
                }
              >
                + Add a step
              </button>
              <small className="hint">
                Add a target, unit, and each-tap amount (e.g. target 40000, tap 5000), or leave target blank for a check-off step.
              </small>
            </div>
          </div>

          {steps.length > 0 ? (
            <small className="hint">
              This resolution has steps, so progress comes from steps only. Remove all steps if you want to link a habit instead.
            </small>
          ) : (
            <div className="field">
              <span>Habits for this resolution ({linkedHabitIds.length + newHabits.length})</span>
            <div className="res-new-habit-box">
              <div className="res-new-habit-row">
                <input
                  type="text"
                  placeholder="New habit (e.g. Read 10 pages, Watch 1 video)"
                  value={nhTitle}
                  onChange={(e) => setNhTitle(e.target.value)}
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Target"
                  value={nhTarget}
                  onChange={(e) => setNhTarget(e.target.value)}
                  style={{ width: 68 }}
                />
                <input
                  type="text"
                  placeholder="Unit"
                  value={nhUnit}
                  onChange={(e) => setNhUnit(e.target.value)}
                  style={{ width: 82 }}
                />
                <AppSelect
                  value={nhCadence}
                  onChange={(v) => setNhCadence(v as 'once' | 'daily' | 'weekly')}
                  options={[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'once', label: 'One time' },
                  ]}
                />
                <button
                  type="button"
                  className="primary small"
                  onClick={() => {
                    if (!nhTitle.trim()) return
                    setNewHabits((prev) => [
                      ...prev,
                      {
                        title: nhTitle.trim(),
                        target: Math.max(1, Number(nhTarget) || 1),
                        unit: nhUnit.trim(),
                        cadence: nhCadence,
                      },
                    ])
                    setNhTitle('')
                    setNhTarget('1')
                    setNhUnit('')
                  }}
                >
                  + Add habit
                </button>
              </div>
              {newHabits.length > 0 && (
                <div className="res-new-habit-list">
                  {newHabits.map((nh, idx) => (
                    <div key={idx} className="res-new-habit-item">
                      <span>
                        <strong>{nh.title}</strong> · {nh.target}{nh.unit ? ` ${nh.unit}` : ''} ({nh.cadence})
                      </span>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Remove new habit"
                        onClick={() => setNewHabits((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {habits.length > 0 && (
              <>
                <small className="hint" style={{ marginTop: 6 }}>Or link existing habits:</small>
                <div className="res-habit-picker">
                  {habits.map((h) => {
                    const checked = linkedHabitIds.includes(h.id)
                    return (
                      <button
                        key={h.id}
                        type="button"
                        className={`res-habit-chip ${checked ? 'active' : ''}`}
                        onClick={() =>
                          setLinkedHabitIds((prev) =>
                            prev.includes(h.id) ? prev.filter((x) => x !== h.id) : [...prev, h.id],
                          )
                        }
                      >
                        <span className="res-habit-check" aria-hidden="true">{checked ? '✓' : '+'}</span>
                        <span>{h.title}</span>
                      </button>
                    )
                  })}
                </div>
              </>
            )}
            <small className="hint">
              Linked habits decide resolution progress when no steps are attached.
            </small>
          </div>
          )}
        </div>
        </div>

        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Saving…' : resolution ? 'Save changes' : 'Add resolution'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function CategoryModal({
  category,
  onClose,
  onSave,
}: {
  category: Category | null
  onClose: () => void
  onSave: (draft: CategoryDraft) => Promise<void>
}) {
  const [name, setName] = useState(category?.name ?? '')
  const [theme, setTheme] = useState<Theme>(category?.theme ?? 'education')
  const [banner, setBanner] = useState<BannerId>(category?.banner ?? 'theme')
  const [previewBanner, setPreviewBanner] = useState<BannerId | null>(null)
  const [showAllPreview, setShowAllPreview] = useState(false)
  useBackClose(showAllPreview, () => setShowAllPreview(false))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mobileTab, setMobileTab] = useState<'details' | 'steps'>('details')
  const meta = THEME_META[theme]
  const activePreviewId = previewBanner ?? banner
  const activePreviewMeta = BANNER_TEMPLATES.find((item) => item.id === activePreviewId) ?? BANNER_TEMPLATES[0]!

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) return setError('Add a name for this area.')
    setBusy(true)
    setError('')
    try {
      await onSave({ name: name.trim(), theme, banner })
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the area.')
      setBusy(false)
    }
  }

  return (
    <Modal
      wide
      title={category ? 'Edit area' : 'New area'}
      subtitle="An area is a part of your life, like Reading, Research or Fitness. Each one gets its own themed page."
      onClose={onClose}
    >
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Area name</span>
          <input
            required
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Research, Music, Family"
            autoFocus
          />
        </label>
        <div className="field">
          <span>Pick a colour theme</span>
          <div className="theme-grid compact">
            {THEMES.map((item) => {
              const itemMeta = THEME_META[item]
              return (
                <button
                  type="button"
                  key={item}
                  className={`theme-opt ${theme === item ? 'active' : ''}`}
                  data-theme={item}
                  onClick={() => setTheme(item)}
                >
                  <span className="theme-opt-mark">
                    <ThemeMark theme={item} size={22} />
                  </span>
                  <span className="theme-opt-text">
                    <strong>{itemMeta.label}</strong>
                    <small>{itemMeta.tagline}</small>
                  </span>
                </button>
              )
            })}
          </div>
          <small className="hint">{meta.hint}. Reminders for this area use this colour.</small>
        </div>
        <div className="field">
          <div className="banner-field-head">
            <span>Choose an animated banner</span>
            <button
              type="button"
              className="chip-btn"
              onClick={() => setShowAllPreview(true)}
            >
              Preview all banners
            </button>
          </div>
          <div
            className="banner-live-preview"
            data-theme={theme}
          >
            <div className="banner-live-art" aria-hidden="true">
              <ThemeScene theme={theme} banner={activePreviewId} name={name} />
            </div>
            <div className="banner-live-meta">
              <span className="banner-live-tag">
                {previewBanner && previewBanner !== banner ? 'Previewing' : 'Selected'}
              </span>
              <strong>{activePreviewId === 'theme' ? `${meta.label} art` : activePreviewMeta.label}</strong>
              <p>
                {activePreviewId === 'theme'
                  ? `Serves ${meta.label} areas: ${meta.tagline.toLowerCase()}.`
                  : activePreviewMeta.hint}
              </p>
              {activePreviewId !== 'theme' && (
                <small className="banner-opt-for">Best for: {activePreviewMeta.bestFor}</small>
              )}
            </div>
          </div>
          <div className="banner-grid">
            {BANNER_TEMPLATES.map((item) => {
              const label = item.id === 'theme' ? `${meta.label} art` : item.label
              return (
                <button
                  type="button"
                  key={item.id}
                  className={`banner-opt ${banner === item.id ? 'active' : ''}`}
                  aria-pressed={banner === item.id}
                  data-theme={theme}
                  onMouseEnter={() => setPreviewBanner(item.id)}
                  onMouseLeave={() => setPreviewBanner(null)}
                  onFocus={() => setPreviewBanner(item.id)}
                  onBlur={() => setPreviewBanner(null)}
                  onClick={() => setBanner(item.id)}
                >
                  <span className="banner-opt-art" aria-hidden="true">
                    <ThemeScene theme={theme} banner={item.id} name={name} />
                  </span>
                  <span className="banner-opt-text">
                    <strong>{label}</strong>
                    <small>{item.id === 'theme' ? `Serves ${meta.label} areas` : item.hint}</small>
                    {item.id !== 'theme' && <em className="banner-opt-for">Best for: {item.bestFor}</em>}
                  </span>
                </button>
              )
            })}
          </div>
          <small className="hint">
            Hover or tap any banner to preview it live above before saving.
          </small>
        </div>
        {showAllPreview && (
          <div
            className="banner-gallery-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="All banners preview"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShowAllPreview(false)
            }}
          >
            <div className="banner-gallery">
              <div className="banner-gallery-head">
                <div>
                  <h3>All banners preview</h3>
                  <p>Showing every banner live in your selected <strong>{meta.label}</strong> colour theme. Click any card to select it.</p>
                </div>
                <button type="button" className="icon-btn" onClick={() => setShowAllPreview(false)} aria-label="Close banner gallery">
                  ✕
                </button>
              </div>
              <div className="banner-gallery-grid">
                {BANNER_TEMPLATES.map((item) => {
                  const label = item.id === 'theme' ? `${meta.label} art` : item.label
                  const selected = banner === item.id
                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={`banner-gallery-card ${selected ? 'active' : ''}`}
                      data-theme={theme}
                      onClick={() => {
                        setBanner(item.id)
                        setShowAllPreview(false)
                      }}
                    >
                      <span className="banner-gallery-art" aria-hidden="true">
                        <ThemeScene theme={theme} banner={item.id} name={name} />
                      </span>
                      <span className="banner-gallery-info">
                        <strong>
                          {label}
                          {selected && <span className="banner-picked-badge">Selected</span>}
                        </strong>
                        <small>{item.id === 'theme' ? `Signature art for ${meta.label} areas.` : item.hint}</small>
                        <em className="banner-opt-for">Best for: {item.bestFor}</em>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Saving…' : category ? 'Save changes' : 'Create area'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/** Choose an area, then pick the kind of resolution to add. */
export function AddGoalModal({
  categories,
  onClose,
  onPick,
  onNewArea,
}: {
  categories: Category[]
  onClose: () => void
  onPick: (categoryId: string, template: Template | null) => void
  onNewArea: () => void
}) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '')
  const category = categories.find((item) => item.id === categoryId) ?? categories[0]
  const theme: Theme = category?.theme ?? 'education'
  const meta = THEME_META[theme]
  const templates = CATEGORY_TEMPLATES[theme]
  return (
    <Modal
      wide
      title="Add a resolution"
      subtitle="Pick the area, then pick the kind of resolution you want to start."
      onClose={onClose}
    >
      <div className="add-goal">
        <div className="field">
          <span>Which area is it for?</span>
          <div className="add-goal-areas">
            {categories.map((item) => {
              const itemMeta = THEME_META[item.theme]
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`add-goal-area ${item.id === category?.id ? 'active' : ''}`}
                  data-theme={item.theme}
                  onClick={() => setCategoryId(item.id)}
                >
                  <ThemeMark theme={item.theme} size={20} />
                  <span>{item.name}</span>
                </button>
              )
            })}
          </div>
        </div>
        {category && (
          <div className="field">
            <span>
              What kind of resolution in {category.name}? {meta.hint}.
            </span>
            <div className="add-goal-kinds">
              {templates.map((template) => (
                <button
                  key={template.title}
                  type="button"
                  className="add-goal-kind"
                  data-theme={theme}
                  onClick={() => onPick(category.id, template)}
                >
                  <strong>{template.title}</strong>
                  <small>{template.why}</small>
                  <em>{template.steps.length} step{template.steps.length === 1 ? '' : 's'} · use this plan</em>
                </button>
              ))}
              <button
                type="button"
                className="add-goal-kind blank"
                data-theme={theme}
                onClick={() => onPick(category.id, null)}
              >
                <strong>Write my own</strong>
                <small>Start from a blank resolution and shape it your way.</small>
                <em>Blank resolution</em>
              </button>
            </div>
          </div>
        )}
        <div className="modal-actions add-goal-actions">
          <button type="button" className="ghost" onClick={onNewArea}>
            New area
          </button>
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  )
}
