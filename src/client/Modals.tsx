import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { BannerId, Category, Resolution, Theme } from '../shared/types'
import { THEMES } from '../shared/types'
import {
  BANNER_TEMPLATES,
  CATEGORY_TEMPLATES,
  THEME_META,
  addDaysISO,
  daysBetween,
  whyIdeas,
  todayISO,
  yearEndISO,
  type Template,
  type TemplateStep,
} from './game'
import { ThemeMark, ThemeScene } from './illustrations'
import type { CategoryDraft, ResolutionDraft } from './store'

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

  return (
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
    </div>
  )
}

export function ResolutionModal({
  resolution,
  preset,
  categories,
  onClose,
  onSave,
}: {
  resolution: Resolution | null
  preset?: { categoryId?: string; template?: Template | null }
  categories: Category[]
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
  const [steps, setSteps] = useState<TemplateStep[]>(
    template ? template.steps.map((step) => ({ ...step })) : [],
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const category = categories.find((item) => item.id === categoryId)
  const theme: Theme = category?.theme ?? 'other'
  const meta = THEME_META[theme]
  const year = new Date().getFullYear()

  function period(label: string, endDateValue: string) {
    setStartDate(todayISO())
    setEndDate(endDateValue)
    void label
  }

  function updateStep(index: number, patch: Partial<TemplateStep>) {
    setSteps((previous) =>
      previous.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    )
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!title.trim()) return setError('Add a title for your resolution.')
    if (!categoryId) return setError('Pick an area for this resolution.')
    if (!startDate || !endDate) return setError('Pick a start date and an end date.')
    if (endDate < startDate)
      return setError('The end date must be on or after the start date.')
    if (why.trim().length > 300) return setError('Keep the note under 300 characters.')
    const cleanSteps: TemplateStep[] = []
    if (!resolution) {
      for (const step of steps) {
        if (!step.title.trim() && step.target === null && !step.unit.trim()) continue
        if (!step.title.trim()) return setError('Every step needs a short title.')
        let target: number | null = null
        if (step.target !== null) {
          if (!Number.isFinite(step.target) || step.target <= 0)
            return setError('A step target must be more than 0.')
          target = step.target
        }
        cleanSteps.push({
          title: step.title.trim(),
          unit: target !== null ? step.unit.trim() || meta.unit : step.unit.trim(),
          target,
        })
      }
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
        ...(resolution ? {} : { steps: cleanSteps }),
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
      subtitle="One clear outcome for this year. Break it into small steps below."
      onClose={onClose}
    >
      <form className="form res-form" onSubmit={submit}>
        <div className="res-form-grid">
        <div className="res-form-col">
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
          <label className="field">
            <span>Area</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              style={{ borderColor: meta.accent }}
            >
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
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
        <div className="why-ideas">
          <small className="hint">Need a line? Tap one to use it.</small>
          {whyIdeas(theme, title).map((line) => (
            <button
              key={line}
              type="button"
              className={`chip-btn ${why === line ? 'active' : ''}`}
              onClick={() => setWhy(line)}
            >
              {line}
            </button>
          ))}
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
            <label className="field">
              <span>Start date</span>
              <input
                required
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </label>
            <label className="field">
              <span>End date</span>
              <input
                required
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </label>
          </div>
          <small className="hint">
            {startDate && endDate && endDate >= startDate
              ? `${daysBetween(startDate, endDate) + 1} days to make it happen.`
              : 'Pick a valid time period.'}
          </small>
        </div>

        <label className="field">
          <span>Daily reminder time (optional)</span>
          <div className="reminder-row">
            <input
              type="time"
              value={reminder}
              onChange={(event) => setReminder(event.target.value)}
            />
            {reminder && (
              <button type="button" className="ghost small" onClick={() => setReminder('')}>
                Clear
              </button>
            )}
            <small className="hint">Set an alarm to work on this resolution each day.</small>
          </div>
        </label>
        </div>

        <div className="res-form-col res-form-steps">
        {!resolution && (
          <div className="field">
            <span>Steps to get there ({steps.length})</span>
            <div className="step-editor">
              {steps.map((step, index) => (
                <div className="step-edit-row" key={index}>
                  <input
                    className="step-title-input"
                    maxLength={100}
                    value={step.title}
                    onChange={(event) => updateStep(index, { title: event.target.value })}
                    placeholder="Step title, like 'Read 10 pages'"
                  />
                  <input
                    className="step-num-input"
                    type="number"
                    min="1"
                    step="any"
                    value={step.target ?? ''}
                    onChange={(event) => {
                      const raw = event.target.value
                      updateStep(index, {
                        target: raw === '' ? null : Number(raw),
                        unit: raw !== '' && !step.unit ? meta.unit : step.unit,
                      })
                    }}
                    placeholder="Target"
                    aria-label="Step target (optional)"
                  />
                  <input
                    className="step-unit-input"
                    maxLength={20}
                    value={step.unit}
                    onChange={(event) => updateStep(index, { unit: event.target.value })}
                    placeholder="Unit"
                    aria-label="Step unit"
                  />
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
                onClick={() => setSteps((previous) => [...previous, { title: '', unit: '', target: null }])}
              >
                + Add a step
              </button>
              <small className="hint">
                Write the step, then a unit and a target, like "Read pages" with unit "pages" and target 10. A step without a target is a simple check-off.
              </small>
            </div>
          </div>
        )}
        {resolution && (
          <p className="res-form-tip">
            Steps stay on the area page. Add or tick them there to break this resolution into
            small wins.
          </p>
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
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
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
                  style={{ ['--tone' as string]: itemMeta.accent, ['--tone-soft' as string]: itemMeta.soft }}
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
            style={{ ['--tone' as string]: meta.accent, ['--tone-soft' as string]: meta.soft, ['--tone-light' as string]: meta.light } as CSSProperties}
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
                  style={{ ['--tone' as string]: meta.accent, ['--tone-soft' as string]: meta.soft, ['--tone-light' as string]: meta.light } as CSSProperties}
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
                      style={{ ['--tone' as string]: meta.accent, ['--tone-soft' as string]: meta.soft, ['--tone-light' as string]: meta.light } as CSSProperties}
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
                  style={{ ['--tone' as string]: itemMeta.accent, ['--tone-soft' as string]: itemMeta.soft } as CSSProperties}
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
                  style={{ ['--tone' as string]: meta.accent, ['--tone-soft' as string]: meta.soft } as CSSProperties}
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
                style={{ ['--tone' as string]: meta.accent, ['--tone-soft' as string]: meta.soft } as CSSProperties}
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
