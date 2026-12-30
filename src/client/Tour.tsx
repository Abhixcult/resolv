import { useEffect, useState } from 'react'
import type { AppData } from './store'
import type { Actions } from './store'
import { navigate } from './store'

type SettingsTabId = 'profile' | 'look' | 'areas' | 'alerts' | 'alarms' | 'account'

type TourStep = {
  title: string
  body: string
  target: string
  route: string
  settingsTab?: SettingsTabId
  socialTab?: 'friends' | 'groups'
}

const STEPS: TourStep[] = [
  {
    title: 'Welcome to Resolv',
    body: 'Resolv helps you plan your year, one small step at a time. Switch the time of day on the hero banner and watch your meadow bloom as you finish habits.',
    target: 'hero',
    route: '/',
  },
  {
    title: 'Daily habits & widgets',
    body: 'Track daily and weekly habits, pour water, log sleep by dragging the moon, breathe, grow your orchard, and check your 37-week consistency.',
    target: 'bento',
    route: '/',
  },
  {
    title: 'Your progress',
    body: 'These tiles show your level, streak, resolutions and completed steps. Earn XP by finishing habits and steps.',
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
    title: 'Calendar & Google sync',
    body: 'Plan your week, month, or day with time blocks and habit dots. You can also sync events to Google Calendar or export an .ics file.',
    target: 'calendar',
    route: '/calendar',
  },
  {
    title: 'Goals & Vision Board',
    body: 'See all your goals in one place, link habits to count automatically, and pin ideas to your yearly vision board.',
    target: 'goals',
    route: '/goals',
  },
  {
    title: 'Achievements',
    body: 'The Achievements tab shows your level, streak and total XP. Every finished step adds up here.',
    target: 'achievements',
    route: '/awards',
  },
  {
    title: 'Friends',
    body: 'Tap Invite a friend to get a link. Send it to a friend. They can install the app or open it in the browser. Each friend sees only your counts, and your friend list stays private. You can add up to 12 friends.',
    target: 'friends',
    route: '/awards',
    socialTab: 'friends',
  },
  {
    title: 'Groups',
    body: 'Create a group and share its link, or join with a link or code. Join anytime, with any number of members. Everyone in a group sees all members’ counts.',
    target: 'groups',
    route: '/awards',
    socialTab: 'groups',
  },
  {
    title: 'Settings',
    body: 'Change your name, photo and account from Settings. The next steps show themes, notifications, and alarms.',
    target: 'settings',
    route: '/settings',
    settingsTab: 'profile',
  },
  {
    title: 'Theme',
    body: 'Pick an app theme. It changes the colours of the whole app, including the check-in banner and reminders.',
    target: 'theme',
    route: '/settings',
    settingsTab: 'look',
  },
  {
    title: 'Notifications & Alarms',
    body: 'Choose reminder banners, browser alerts, and your daily check-in alarm time.',
    target: 'alarms',
    route: '/settings',
    settingsTab: 'alarms',
  },
]

export function Tour({
  data,
  actions,
  onClose,
}: {
  data: AppData
  actions: Actions
  onClose?: () => void
}) {
  const [index, setIndex] = useState(0)
  const step = STEPS[index]!
  const isLast = index === STEPS.length - 1

  useEffect(() => {
    // Move to the page that holds the section being described.
    navigate(step.route)
    let highlightTimer = 0
    const tabTimer = window.setTimeout(() => {
      // Open the right tab inside Settings or the Friends & groups section.
      if (step.settingsTab)
        window.dispatchEvent(
          new CustomEvent('resolv-tour-settings-tab', { detail: step.settingsTab }),
        )
      if (step.socialTab)
        window.dispatchEvent(
          new CustomEvent('resolv-tour-social-tab', { detail: step.socialTab }),
        )
      // Wait for the tab and page to render, then highlight and scroll to the section.
      highlightTimer = window.setTimeout(() => {
        document.querySelectorAll('.tour-highlight').forEach((el) => {
          el.classList.remove('tour-highlight')
        })
        const el = document.querySelector(`[data-tour="${step.target}"]`)
        if (el) {
          el.classList.add('tour-highlight')
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 160)
    }, 90)
    return () => {
      window.clearTimeout(tabTimer)
      window.clearTimeout(highlightTimer)
    }
  }, [index, step.target, step.route, step.settingsTab, step.socialTab])

  async function finish() {
    try {
      await actions.savePrefs({ ...data.prefs, tourDone: true })
    } catch {
      // Ignore save errors; the tour still closes.
    }
    document.querySelectorAll('.tour-highlight').forEach((el) => {
      el.classList.remove('tour-highlight')
    })
    onClose?.()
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
