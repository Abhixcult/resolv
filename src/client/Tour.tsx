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
    body: 'Resolv helps you plan your year, one small step at a time. The hero banner follows the time of day (dawn, morning, afternoon, dusk, and dark night) and your local weather or chosen season/festival theme — with storm clouds in Rain, 3D bats in Halloween, and calm still skies in Summer.',
    target: 'hero',
    route: '/',
  },
  {
    title: 'Habits, widgets & instant cloud sync',
    body: 'Create one-time, daily, or weekly habits synced to your Life Area colours, with custom in-app date and time pickers. Drag the Sleep moon, tap your Orchard tree to shed leaves in all directions, breathe, and stay synced live with offline cache across Web and Android APK.',
    target: 'bento',
    route: '/',
  },
  {
    title: 'Glossy floating navigation dock',
    body: 'On phones and Android, the floating bottom dock gives one-tap access to Today, Calendar, Add resolution, Resolutions, and More.',
    target: 'mobile-dock',
    route: '/',
  },
  {
    title: 'Your progress',
    body: 'These tiles show your level, streak, resolutions, and completed steps. Every habit or step tap gives tactile feedback, and completions trigger a 4-second celebration.',
    target: 'tiles',
    route: '/',
  },
  {
    title: 'Your areas',
    body: 'Each area card tracks its progress along with the habits, books, articles, videos, journal entries, and finance entries linked to it.',
    target: 'areas',
    route: '/',
  },
  {
    title: 'Calendar & Google sync',
    body: 'Plan your week, month, or day with custom date/time pickers and habit dots. Google Calendar access is asked once at sign-in, and timed events sync automatically.',
    target: 'calendar',
    route: '/calendar',
  },
  {
    title: 'Resolutions',
    body: 'Create or edit resolutions with Details and Steps & Habits tabs on mobile. Add numeric steps with custom each-tap amounts (like 5,000 at a time), tap any progress bar or ring for a tabular breakdown, and link habits when a resolution has no steps.',
    target: 'goals',
    route: '/resolutions',
  },
  {
    title: 'Vision Board',
    body: 'Your Vision Board shows every resolution at a glance alongside dynamic “Your vision in words” cards built from your goals and your saved previous-year snapshot.',
    target: 'vision',
    route: '/vision',
  },
  {
    title: 'Journal & Notes',
    body: 'Tap + New entry or Edit on any card to write in a compact pop-up with rich formatting (Ctrl+B, Ctrl+I, Ctrl+U), quick icons, per-entry cover colours, and Life Area links.',
    target: 'journal',
    route: '/journal',
  },
  {
    title: 'Library',
    body: 'Track Books, Articles, and Videos / Courses with reading links and area-matched covers. Tap any item on your Home bookshelf to open its snapshot card.',
    target: 'library',
    route: '/library',
  },
  {
    title: 'Finance',
    body: 'Log expenses, savings, and income with a monthly budget and link entries to your Life Areas.',
    target: 'finance',
    route: '/finance',
  },
  {
    title: 'History & Schedule',
    body: 'Every habit and one-time task lives here with 15-tier streak flames, area tags, and recurring delete options (today only or all recurring).',
    target: 'history',
    route: '/history',
  },
  {
    title: 'League & Year in Review',
    body: 'Track your level, flame-synced League tiers, and your automatic Year in Review archive for past years.',
    target: 'achievements',
    route: '/awards',
  },
  {
    title: 'Friends',
    body: 'Invite friends with a link and compare progress across custom date ranges (Today, This week, Last month, and more).',
    target: 'friends',
    route: '/awards',
    socialTab: 'friends',
  },
  {
    title: 'Groups',
    body: 'Create a group and share its link, or join with a link or code to stay accountable together.',
    target: 'groups',
    route: '/awards',
    socialTab: 'groups',
  },
  {
    title: 'Settings',
    body: 'Manage your profile, app theme, hero themes, universal alarm tone, notifications, and Share Resolv.',
    target: 'settings',
    route: '/settings',
    settingsTab: 'profile',
  },
  {
    title: 'App theme',
    body: 'Pick an app theme to style the whole app, including standalone habits and check-in banners.',
    target: 'theme',
    route: '/settings',
    settingsTab: 'look',
  },
  {
    title: 'Hero banner theme',
    body: 'Pick Auto (follows the current season) or preview Spring, Summer, Rain, Autumn, Winter, Diwali, Dussehra, Halloween, and Christmas.',
    target: 'heroTheme',
    route: '/settings',
    settingsTab: 'look',
  },
  {
    title: 'Notifications & Alarms',
    body: 'Choose your universal alarm tone, reminder banner style, and daily check-in time.',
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
