import type { CalendarEvent } from '../shared/types'

const GCAL_TOKEN_KEY = 'resolv:gcal-token'
const GCAL_TOKEN_KEY_OLD = 'resolv:gcal-token-old'
const GCAL_LOGIN_FLAG_KEY = 'resolv:gcal-login'
const GCAL_EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events'

/** Calendar events scope. Asked during Google sign-in only. */
export const GCAL_SCOPE = 'https://www.googleapis.com/auth/calendar.events'

type StoredToken = {
  token: string
  expiresAt: number
  scope?: string
}

export type GcalSyncResult = {
  status: 'synced' | 'needs-auth' | 'error'
  eventId?: string
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveGcalToken(token: string, expiresInSec = 3400, fromLogin = false): void {
  if (!token) return
  try {
    const data: StoredToken = {
      token,
      expiresAt: Date.now() + expiresInSec * 1000,
      scope: GCAL_SCOPE,
    }
    // localStorage keeps the sync alive after a reload, tab close or app restart.
    window.localStorage.setItem(GCAL_TOKEN_KEY, JSON.stringify(data))
    if (fromLogin) window.localStorage.setItem(GCAL_LOGIN_FLAG_KEY, '1')
    window.dispatchEvent(new Event('resolv:gcal'))
  } catch {
    // Ignore storage errors.
  }
}

export function consumeGcalLoginFlag(): boolean {
  try {
    if (window.localStorage.getItem(GCAL_LOGIN_FLAG_KEY) !== '1') return false
    window.localStorage.removeItem(GCAL_LOGIN_FLAG_KEY)
    return true
  } catch {
    return false
  }
}

export function getGcalToken(): string | null {
  try {
    const raw = readStorage(GCAL_TOKEN_KEY) ?? readStorage(GCAL_TOKEN_KEY_OLD)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredToken
    if (!parsed?.token) return null
    if (Date.now() > parsed.expiresAt) {
      clearGcalToken()
      return null
    }
    return parsed.token
  } catch {
    return null
  }
}

export function clearGcalToken(): void {
  try {
    window.localStorage.removeItem(GCAL_TOKEN_KEY)
    window.sessionStorage.removeItem(GCAL_TOKEN_KEY)
    window.sessionStorage.removeItem(GCAL_TOKEN_KEY_OLD)
    window.dispatchEvent(new Event('resolv:gcal'))
  } catch {
    // Ignore storage errors.
  }
}

export function isGcalConnected(): boolean {
  return Boolean(getGcalToken())
}

function toLocalDateTime(dateStr: string, timeStr: string): string {
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number)
  const h = String(hh ?? 9).padStart(2, '0')
  const m = String(mm ?? 0).padStart(2, '0')
  const d = new Date(`${dateStr}T${h}:${m}:00`)
  const tzOffsetMin = -d.getTimezoneOffset()
  const sign = tzOffsetMin >= 0 ? '+' : '-'
  const absMin = Math.abs(tzOffsetMin)
  const offH = String(Math.floor(absMin / 60)).padStart(2, '0')
  const offM = String(absMin % 60).padStart(2, '0')
  return `${dateStr}T${h}:${m}:00${sign}${offH}:${offM}`
}

function addMinutesToTime(timeStr: string, minsToAdd: number): string {
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number)
  const total = Math.min(23 * 60 + 59, (hh ?? 9) * 60 + (mm ?? 0) + minsToAdd)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

type PushInput = {
  title: string
  description?: string
  date: string
  startTime: string
  endTime?: string
  googleEventId?: string | null
}

async function requestCalendar(
  token: string,
  url: string,
  method: 'POST' | 'PATCH',
  body: unknown,
): Promise<Response> {
  return fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

/**
 * Create or update one timed event in Google Calendar.
 * Uses PATCH when the event already has a Google event id, so edits never duplicate.
 */
export async function pushToGoogleCalendar(input: PushInput): Promise<GcalSyncResult> {
  const token = getGcalToken()
  if (!token) return { status: 'needs-auth' }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const endStr =
    input.endTime && input.endTime > input.startTime
      ? input.endTime
      : addMinutesToTime(input.startTime, 30)
  const payload = {
    summary: input.title,
    description: input.description || 'Synced automatically from Resolv',
    start: { dateTime: toLocalDateTime(input.date, input.startTime), timeZone },
    end: { dateTime: toLocalDateTime(input.date, endStr), timeZone },
  }

  try {
    let res: Response
    if (input.googleEventId) {
      res = await requestCalendar(token, `${GCAL_EVENTS_URL}/${encodeURIComponent(input.googleEventId)}`, 'PATCH', payload)
      if (res.status === 404 || res.status === 410) {
        // The event was removed in Google Calendar. Add it again.
        res = await requestCalendar(token, GCAL_EVENTS_URL, 'POST', payload)
      }
    } else {
      res = await requestCalendar(token, GCAL_EVENTS_URL, 'POST', payload)
    }
    if (res.status === 401 || res.status === 403) {
      clearGcalToken()
      return { status: 'needs-auth' }
    }
    if (!res.ok) return { status: 'error' }
    const data = (await res.json().catch(() => null)) as { id?: string } | null
    return { status: 'synced', eventId: data?.id }
  } catch {
    return { status: 'error' }
  }
}

export async function syncEventToGoogleCalendar(ev: CalendarEvent): Promise<GcalSyncResult> {
  if (ev.allDay || !ev.startTime) return { status: 'synced', eventId: ev.googleEventId ?? undefined }
  return pushToGoogleCalendar({
    title: ev.title,
    description: ev.notes || 'Synced automatically from Resolv',
    date: ev.date,
    startTime: ev.startTime,
    endTime: ev.endTime,
    googleEventId: ev.googleEventId,
  })
}
