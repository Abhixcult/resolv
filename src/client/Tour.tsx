import { useState } from 'react'
import type { AppData } from './store'
import type { Actions } from './store'

const STEPS: Array<{ title: string; body: string; target: string }> = [
  {
    title: 'Welcome to Resolv',
    body: 'Resolv helps you plan your year, one small step at a time. This quick tour shows you the main parts.',
    target: 'hero',
  },
  {
    title: 'Your progress',
    body: 'These tiles show your level, streak, resolutions and completed steps. Earn XP by finishing steps.',
    target: 'tiles',
  },
  {
    title: 'Your areas',
    body: 'Add a resolution in an area. Each area has its own colour and animated banner.',
    target: 'areas',
  },
  {
    title: 'Up next',
    body: 'Your next step shows here every day. Tap +1 or the check to move forward.',
    target: 'upnext',
  },
  {
    title: 'Settings',
    body: 'Change your name, photo, theme, reminders and alarms from the Settings tab.',
    target: 'settings',
  },
]

export function Tour({
  data,
  actions,
  onClose,
}: {
  data: AppData
  actions: Actions
  onClose: () => void
}) {
  const [index, setIndex] = useState(0)
  const step = STEPS[index]!
  const isLast = index === STEPS.length - 1

  async function finish() {
    try {
      await actions.savePrefs({ ...data.prefs, tourDone: true })
    } catch {
      // Ignore save errors; the tour still closes.
    }
    onClose()
  }

  return (
    <div className="tour-backdrop" role="dialog" aria-modal="true" aria-label="Welcome tour">
      <div className="tour-card">
        <span className="tour-step">
          Step {index + 1} of {STEPS.length}
        </span>
        <h2>{step.title}</h2>
        <p>{step.body}</p>
        <div className="tour-actions">
          <button type="button" className="ghost" onClick={() => void finish()}>
            Skip
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              if (isLast) void finish()
              else setIndex(index + 1)
            }}
          >
            {isLast ? 'Get started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}
