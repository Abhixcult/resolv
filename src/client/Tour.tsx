import { useEffect, useState } from 'react'
import type { AppData } from './store'
import type { Actions } from './store'
import { navigate } from './store'

const STEPS: Array<{ title: string; body: string; target: string; route: string }> = [
  {
    title: 'Welcome to Resolv',
    body: 'Resolv helps you plan your year, one small step at a time. This quick tour shows you the main parts.',
    target: 'hero',
    route: '/',
  },
  {
    title: 'Your progress',
    body: 'These tiles show your level, streak, resolutions and completed steps. Earn XP by finishing steps.',
    target: 'tiles',
    route: '/',
  },
  {
    title: 'Your areas',
    body: 'Add a resolution in an area. Each area has its own colour and animated banner.',
    target: 'areas',
    route: '/',
  },
  {
    title: 'Up next',
    body: 'Your next step shows here every day. Tap +1 or the check to move forward.',
    target: 'upnext',
    route: '/',
  },
  {
    title: 'Settings',
    body: 'Change your name, photo, theme, reminders and alarms from the Settings tab at the bottom.',
    target: 'settings',
    route: '/settings',
  },
]

export function Tour({
  data,
  actions,
}: {
  data: AppData
  actions: Actions
}) {
  const [index, setIndex] = useState(0)
  const step = STEPS[index]!
  const isLast = index === STEPS.length - 1

  useEffect(() => {
    // Move to the page that holds the section being described.
    navigate(step.route)
    // Wait for the new page to render, then highlight and scroll to the section.
    const timer = window.setTimeout(() => {
      document.querySelectorAll('.tour-highlight').forEach((el) => {
        el.classList.remove('tour-highlight')
      })
      const el = document.querySelector(`[data-tour="${step.target}"]`)
      if (el) {
        el.classList.add('tour-highlight')
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 120)
    return () => window.clearTimeout(timer)
  }, [index, step.target, step.route])

  async function finish() {
    try {
      await actions.savePrefs({ ...data.prefs, tourDone: true })
    } catch {
      // Ignore save errors; the tour still closes.
    }
    document.querySelectorAll('.tour-highlight').forEach((el) => {
      el.classList.remove('tour-highlight')
    })
  }

  return (
    <div className="tour-backdrop" aria-live="polite">
      <div className="tour-card">
        <span className="tour-step">
          Step {index + 1} of {STEPS.length}
        </span>
        <h2>{step.title}</h2>
        <p>{step.body}</p>
        <div className="tour-actions">
          <button
            type="button"
            className="ghost"
            onClick={() => void finish()}
          >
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