import { Capacitor } from '@capacitor/core'
import { GoogleAuthProvider, reauthenticateWithPopup, signInWithPopup } from 'firebase/auth'
import type { CalendarEvent } from '../shared/types'
import { auth } from './firebase'

const GCAL_TOKEN_KEY = 'resolv:gcal-token'

type StoredToken = {
  token: string
  expiresAt: number
}

export function saveGcalToken(token: string, expiresInSec = 3500): void {
  if (!token) return
  try {
    const data: StoredToken = {
      token,
      expiresAt: Date.now() + expiresInSec * 1000,
    }
    window.sessionStorage.setItem(GCAL_TOKEN_KEY, JSON.stringify(data))
  } catch {
    // ignore storage errors
  }
}

export function getGcalToken(): string | null {
  try {
    const raw = window.sessionStorage.getItem(GCAL_TOKEN_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredToken
    if (!parsed?.token || Date.now() > parsed.expiresAt) return null
    return parsed.token
  } catch {
    return null
  }
}

export async function connectGoogleCalendar(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    return false
  }
  const provider = new GoogleAuthProvider()
  provider.addScope('https://www.googleapis.com/auth/calendar.events')
  provider.setCustomParameters({ prompt: 'consent' })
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
    // user closed popup or denied scope
  }
  return false
}

function toLocalDateTime(dateStr: string, timeStr: string): string {
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number)
  const d = new Date(`${dateStr}T${String(hh ?? 9).padStart(2, '0')}:${String(mm ?? 0).padStart(2, '0')}:00`)
  const tzOffsetMin = -d.getTimezoneOffset()
  const sign = tzOffsetMin >= 0 ? '+' : '-'
  const absMin = Math.abs(tzOffsetMin)
  const offH = String(Math.floor(absMin / 60)).padStart(2, '0')
  const offM = String(absMin % 60).padStart(2, '0')
  return `${dateStr}T${String(hh ?? 9).padStart(2, '0')}:${String(mm ?? 0).padStart(2, '0')}:00${sign}${offH}:${offM}`
}

function addMinutesToTime(timeStr: string, minsToAdd: number): string {
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number)
  const total = Math.min(23 * 60 + 59, (hh ?? 9) * 60 + (mm ?? 0) + minsToAdd)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export async function syncEventToGoogleCalendar(
  ev: CalendarEvent,
): Promise<'synced' | 'needs-auth' | 'error'> {
  if (ev.allDay || !ev.startTime) return 'synced'
  const token = getGcalToken()
  if (!token) return 'needs-auth'

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const endStr = ev.endTime && ev.endTime > ev.startTime ? ev.endTime : addMinutesToTime(ev.startTime, 30)

  try {
    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary: ev.title,
        description: ev.notes || 'Synced automatically from Resolv',
        start: { dateTime: toLocalDateTime(ev.date, ev.startTime), timeZone },
        end: { dateTime: toLocalDateTime(ev.date, endStr), timeZone },
      }),
    })
    if (res.status === 401 || res.status === 403) {
      window.sessionStorage.removeItem(GCAL_TOKEN_KEY)
      return 'needs-auth'
    }
    return res.ok ? 'synced' : 'error'
  } catch {
    return 'error'
  }
}
