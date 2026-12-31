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
    body: 'Resolv helps you plan your year, one small step at a time. The hero banner follows the time of day and your chosen season or festival theme. It shows real animated elements - sun or moon, clouds, birds, a hot-air balloon, trees, flowers, houses, shops and people - without random crossings. Your meadow blooms as you finish habits.',
    target: 'hero',
    route: '/',
  },
  {
    title: 'Habits, one-time tasks & widgets',
    body: 'New habits default to one-time tasks for today, with today\'s date. Switch a habit to daily or weekly when you need a routine. Tap to fill your water glass, breathe, grow your orchard, and check your 37-week consistency. The Sleep graph beside the library bookshelves follows the Sleep daily habit hours and target, and dragging the moon updates both the graph and that habit.',
    target: 'bento',
    route: '/',
  },
  {
    title: 'Glossy floating navigation dock',
    body: 'On phones and Android the floating bottom dock is glassy with a soft float and an active route. It gives one-tap access to Today, Calendar, Add, Resolutions and More.',
    target: 'mobile-dock',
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
    body: 'Add a resolution in an area. Each area card shows its progress and the habits, books, journal entries and money entries linked to it. Open an area to see all connected items in one place.',
    target: 'areas',
    route: '/',
  },
  {
    title: 'Calendar & Google sync',
    body: 'Plan your week, month, or day with time blocks and habit dots. Google Calendar access is asked once at sign-in, and timed events sync automatically. You can also turn sync off or export an .ics file.',
    target: 'calendar',
    route: '/calendar',
  },
  {
    title: 'Resolutions',
    body: 'See all your yearly resolutions in one place, link habits to count automatically, and track milestones.',
    target: 'goals',
    route: '/resolutions',
  },
  {
    title: 'Vision Board',
    body: 'Your Vision Board shows every resolution as a visual card with progress, linked habits and notes, so you can see your whole year at a glance.',
    target: 'vision',
    route: '/vision',
  },
  {
    title: 'Journal & Notes',
    body: 'Write daily reflections under the journal banner. Each entry gets its own cover colour from its title and story, and you can link it to an area so it appears on that area page.',
    target: 'journal',
    route: '/journal',
  },
  {
    title: 'Library',
    body: 'Track books you are reading, want to read or finished. Link a book to an area and it shows on the area page and in the area card counts.',
    target: 'library',
    route: '/library',
  },
  {
    title: 'Finance',
    body: 'Log expenses, savings and income with a monthly budget. Link a money entry to an area so it appears on that area page and in the area card counts.',
    target: 'finance',
    route: '/finance',
  },
  {
    title: 'History & Schedule',
    body: 'Every habit and one-time task lives here with streaks, area tags, linked resolutions and a heatmap. Mark a habit done, then use Reset to clear today if you need to.',
    target: 'history',
    route: '/history',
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
    body: 'Change your name, photo and account from Settings. The next steps show themes, hero banner themes, notifications, and alarms.',
    target: 'settings',
    route: '/settings',
    settingsTab: 'profile',
  },
  {
    title: 'App theme',
    body: 'Pick an app theme. It changes the colours of the whole app, including the check-in banner and reminders.',
    target: 'theme',
    route: '/settings',
    settingsTab: 'look',
  },
  {
    title: 'Hero banner theme',
    body: 'Pick a hero banner theme for your Today page. Auto follows the current season. You can also pick Spring, Summer, Rain, Autumn, Winter, Diwali, Dussehra, Halloween or Christmas. The live preview shows the chosen theme with the current time-of-day scene.',
    target: 'heroTheme',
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
