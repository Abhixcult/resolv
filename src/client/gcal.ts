import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { GoogleAuthProvider, reauthenticateWithPopup, signInWithPopup } from 'firebase/auth'
import type { CalendarEvent, DailyTask } from '../shared/types'
import { auth } from './firebase'

const GCAL_TOKEN_KEY = 'resolv:gcal-token'
const GCAL_TOKEN_KEY_OLD = 'resolv:gcal-token-old'
const GCAL_EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events'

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

export function saveGcalToken(token: string, expiresInSec = 3400): void {
  if (!token) return
  try {
    const data: StoredToken = {
      token,
      expiresAt: Date.now() + expiresInSec * 1000,
      scope: 'https://www.googleapis.com/auth/calendar.events',
    }
    // localStorage keeps the sync alive after a reload, tab close or app restart.
    window.localStorage.setItem(GCAL_TOKEN_KEY, JSON.stringify(data))
    window.dispatchEvent(new Event('resolv:gcal'))
  } catch {
    // Ignore storage errors.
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

const GCAL_SCOPE = 'https://www.googleapis.com/auth/calendar.events'

export async function connectGoogleCalendar(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    // Android: ask Google for the Calendar scope through the native account picker.
    // The plugin returns the Google access token after the user allows access.
    try {
      const result = await FirebaseAuthentication.signInWithGoogle({
        scopes: [GCAL_SCOPE],
      })
      const token = result.credential?.accessToken
      if (token) {
        saveGcalToken(token)
        return true
      }
    } catch {
      // User closed the account picker or denied the Calendar permission.
    }
    return false
  }
  const provider = new GoogleAuthProvider()
  provider.addScope('https://www.googleapis.com/auth/calendar.events')
  provider.setCustomParameters({ prompt: 'consent', access_type: 'offline' })
  try {
    const res = auth.currentUser
      ? await reauthenticateWithPopup(auth.currentUser, provider)
      : await signInWithPopup(auth, provider)
    const cred = GoogleAuthProvider.credentialFromResult(res)
    if (cred?.accessToken) {
      saveGcalToken(cred.accessToken)
      return true
    }
  } catch {
    // User closed the popup or denied the scope.
  }
  return false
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
 * Create or update one timed item in Google Calendar.
 * Uses PATCH when the item already has a Google event id, so edits never duplicate.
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

export async function syncTaskToGoogleCalendar(task: DailyTask): Promise<GcalSyncResult> {
  if (!task.timeSlot) return { status: 'synced', eventId: task.googleEventId ?? undefined }
  return pushToGoogleCalendar({
    title: task.title,
    description: 'Task from Resolv',
    date: task.date,
    startTime: task.timeSlot,
    googleEventId: task.googleEventId,
  })
}
