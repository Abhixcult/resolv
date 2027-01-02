import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import type { AppData } from './store'
import type { User } from '../shared/types'
import { db } from './firebase'

export const WEB_APP_URL = 'https://abhixcult.github.io/resolv/'
export const INVITE_BASE_URL = 'https://abhixcult.github.io/resolv/#/invite/'
export const APK_URL = 'https://github.com/Abhixcult/resolv/releases/download/latest/Resolv.apk'
export const MAX_FRIENDS = 12

/** Per-day activity snapshot so friends & groups can compare any timeline. */
export type DailyActivity = {
  xp: number
  steps: number
  habits: number
  completed: number
}

/** The shared progress counts. Resolution titles are never shared. */
export type PublicProfile = {
  uid: string
  name: string
  picture: string
  level: number
  xp: number
  streakCurrent: number
  streakBest: number
  areas: number
  resolutionsSet: number
  resolutionsCompleted: number
  stepsDone: number
  updatedAt: number
  dailyLog?: Record<string, DailyActivity>
}

export function profileForDateRange(
  profile: PublicProfile,
  fromISO: string,
  toISO: string,
): PublicProfile {
  const log = profile.dailyLog
  if (!log) {
    return {
      ...profile,
      xp: 0,
      stepsDone: 0,
      resolutionsCompleted: 0,
    }
  }
  let xp = 0
  let steps = 0
  let completed = 0
  for (const [day, entry] of Object.entries(log)) {
    if (day >= fromISO && day <= toISO) {
      xp += entry.xp ?? 0
      steps += entry.steps ?? 0
      completed += entry.completed ?? 0
    }
  }
  return {
    ...profile,
    xp,
    stepsDone: steps,
    resolutionsCompleted: completed,
  }
}

/** Build a compact 185-day activity log for timeline comparisons in Friends & Groups. */
export function buildDailyLog(data: AppData): Record<string, DailyActivity> {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 185)
  const minDay = `${cutoff.getFullYear()}-${String(cutoff.getMonth() + 1).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`
  const log: Record<string, DailyActivity> = {}
  const ensure = (day: string) => {
    if (!log[day]) log[day] = { xp: 0, steps: 0, habits: 0, completed: 0 }
    return log[day]!
  }
  const isoDay = (ms: number | null) => {
    if (!ms) return null
    const d = new Date(ms)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  for (const step of data.steps) {
    if (step.done) {
      const day = isoDay(step.doneAt)
      if (day && day >= minDay) {
        const entry = ensure(day)
        entry.steps += 1
        entry.xp += 20
      }
    } else if (step.current > 0) {
      const day = isoDay(step.updatedAt)
      if (day && day >= minDay) {
        const entry = ensure(day)
        entry.xp += 5
      }
    }
  }
  for (const res of data.resolutions) {
    const day = isoDay(res.completedAt)
    if (day && day >= minDay) {
      const entry = ensure(day)
      entry.completed += 1
      entry.xp += 50
    }
  }
  for (const habit of data.workspace.habits) {
    for (const [day, val] of Object.entries(habit.logs)) {
      if (day >= minDay && val >= habit.target) {
        const entry = ensure(day)
        entry.habits += 1
        entry.xp += 10
      } else if (day >= minDay && val > 0) {
        const entry = ensure(day)
        entry.xp += Math.max(2, Math.round(((10 * val) / Math.max(1, habit.target)) * 0.5))
      }
    }
  }
  for (const j of data.workspace.journal) {
    if (j.date && j.date >= minDay) {
      const entry = ensure(j.date)
      entry.xp += 10
    }
  }
  for (const f of data.workspace.finance) {
    if (f.date && f.date >= minDay) {
      const entry = ensure(f.date)
      entry.xp += 5
    }
  }
  for (const b of data.workspace.books) {
    const day = b.finishedAt ?? (b.currentPage > 0 ? isoDay(b.createdAt) : null)
    if (day && day >= minDay) {
      const entry = ensure(day)
      entry.xp += b.status === 'finished' ? 15 : 5
    }
  }
  return log
}

export type InviteDoc = {
  code: string
  type: 'friend' | 'group'
  ownerUid: string
  ownerName: string
  ownerPicture: string
  groupId?: string
  groupName?: string
  createdAt: number
}

export type GroupDoc = {
  id: string
  name: string
  ownerUid: string
  inviteCode: string
  memberUids: string[]
  createdAt: number
}

export type FriendEntry = {
  uid: string
  profile: PublicProfile | null
  since: number
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function makeCode(len = 8): string {
  let out = ''
  const bytes = new Uint8Array(len)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes)
  else for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256)
  for (let i = 0; i < len; i++) out += CODE_CHARS[bytes[i]! % CODE_CHARS.length]
  return out
}

export function inviteUrl(code: string): string {
  return INVITE_BASE_URL + code
}

/** Pull an invite code out of a full link, a custom link, or a plain code. */
export function parseInviteCode(input: string): string {
  const text = input.trim()
  if (!text) return ''
  const idx = text.lastIndexOf('/invite/')
  if (idx >= 0) {
    return text.slice(idx + 8).split(/[?#/\s]/)[0]!.toUpperCase()
  }
  if (/^[A-Za-z0-9]{4,12}$/.test(text)) return text.toUpperCase()
  return text.split('/').pop()!.split(/[?#\s]/)[0]!.toUpperCase()
}

/** Read an invite code passed from the Android app (deep link). Use once. */
export function readNativeInviteCode(): string {
  try {
    const native = (
      window as unknown as {
        ResolvNative?: { consumeInviteCode?: () => string; getInviteCode?: () => string }
      }
    ).ResolvNative
    if (!native) return ''
    const code = native.consumeInviteCode?.() ?? ''
    return typeof code === 'string' ? code.trim().toUpperCase() : ''
  } catch {
    return ''
  }
}

const uid = (user: User) => user.sub

// --- Shared profile ---

export async function saveProfile(
  user: User,
  stats: Omit<PublicProfile, 'uid' | 'updatedAt'>,
): Promise<void> {
  await setDoc(
    doc(db, 'profiles', uid(user)),
    { uid: uid(user), ...stats, updatedAt: Date.now() },
    { merge: true },
  )
}

export async function getProfile(userId: string): Promise<PublicProfile | null> {
  const snap = await getDoc(doc(db, 'profiles', userId))
  if (!snap.exists()) return null
  return { ...(snap.data() as PublicProfile), uid: snap.id }
}

// --- Invite links ---

export async function getInvite(code: string): Promise<InviteDoc | null> {
  const clean = code.trim().toUpperCase()
  if (!clean) return null
  const snap = await getDoc(doc(db, 'invites', clean))
  if (!snap.exists()) return null
  return { ...(snap.data() as InviteDoc), code: snap.id }
}

async function freshCode(): Promise<string> {
  for (let i = 0; i < 6; i++) {
    const candidate = makeCode()
    const snap = await getDoc(doc(db, 'invites', candidate))
    if (!snap.exists()) return candidate
  }
  return makeCode(12)
}

export async function getOrCreateFriendInvite(user: User): Promise<InviteDoc> {
  const socialRef = doc(db, 'users', uid(user), 'social', 'friendInvite')
  const socialSnap = await getDoc(socialRef)
  const oldCode = socialSnap.exists() ? (socialSnap.data() as { code?: string }).code : undefined
  if (oldCode) {
    const existing = await getDoc(doc(db, 'invites', oldCode))
    if (existing.exists()) {
      return { ...(existing.data() as InviteDoc), code: oldCode }
    }
  }
  const code = await freshCode()
  const invite: InviteDoc = {
    code,
    type: 'friend',
    ownerUid: uid(user),
    ownerName: user.name || user.email || 'A friend',
    ownerPicture: user.picture || '',
    createdAt: Date.now(),
  }
  await setDoc(doc(db, 'invites', code), invite)
  await setDoc(socialRef, { code }, { merge: true })
  return invite
}

// --- Friends (one-to-one) ---

function friendshipId(a: string, b: string): string {
  return [a, b].sort().join('_')
}

export async function acceptFriendInvite(user: User, invite: InviteDoc): Promise<void> {
  if (invite.type !== 'friend') throw new Error('This is not a friend invite.')
  if (invite.ownerUid === uid(user)) throw new Error('This is your own invite link. Share it with a friend.')
  await setDoc(doc(db, 'friendships', friendshipId(uid(user), invite.ownerUid)), {
    members: [uid(user), invite.ownerUid].sort(),
    createdAt: Date.now(),
  })
}

export async function getFriends(user: User): Promise<FriendEntry[]> {
  const snap = await getDocs(
    query(collection(db, 'friendships'), where('members', 'array-contains', uid(user))),
  )
  const rows = await Promise.all(
    snap.docs.map(async (item) => {
      const data = item.data() as { members: string[]; createdAt?: number }
      const other = data.members.find((member) => member !== uid(user))
      if (!other) return null
      return { uid: other, profile: await getProfile(other), since: data.createdAt ?? 0 }
    }),
  )
  return rows.filter((row): row is FriendEntry => row !== null)
}

export async function removeFriend(user: User, friendUid: string): Promise<void> {
  await deleteDoc(doc(db, 'friendships', friendshipId(uid(user), friendUid)))
}

// --- Groups ---

export async function createGroup(user: User, name: string): Promise<GroupDoc> {
  const trimmed = name.trim().slice(0, 40)
  if (!trimmed) throw new Error('Give your group a name.')
  const ref = doc(collection(db, 'groups'))
  const code = await freshCode()
  const now = Date.now()
  const group: GroupDoc = {
    id: ref.id,
    name: trimmed,
    ownerUid: uid(user),
    inviteCode: code,
    memberUids: [uid(user)],
    createdAt: now,
  }
  await setDoc(ref, {
    name: group.name,
    ownerUid: group.ownerUid,
    inviteCode: group.inviteCode,
    memberUids: group.memberUids,
    createdAt: now,
  })
  const invite: InviteDoc = {
    code,
    type: 'group',
    ownerUid: uid(user),
    ownerName: user.name || user.email || 'A friend',
    ownerPicture: user.picture || '',
    groupId: ref.id,
    groupName: group.name,
    createdAt: now,
  }
  await setDoc(doc(db, 'invites', code), invite)
  return group
}

export async function getGroups(user: User): Promise<GroupDoc[]> {
  const snap = await getDocs(
    query(collection(db, 'groups'), where('memberUids', 'array-contains', uid(user))),
  )
  return snap.docs
    .map((item) => ({ ...(item.data() as Omit<GroupDoc, 'id'>), id: item.id }))
    .sort((a, b) => a.createdAt - b.createdAt)
}

export async function joinGroupByInvite(user: User, invite: InviteDoc): Promise<void> {
  if (invite.type !== 'group' || !invite.groupId) throw new Error('This is not a group invite.')
  const ref = doc(db, 'groups', invite.groupId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('This group no longer exists.')
  const data = snap.data() as Omit<GroupDoc, 'id'>
  if (!(data.memberUids ?? []).includes(uid(user))) {
    await updateDoc(ref, { memberUids: arrayUnion(uid(user)) })
  }
}

export async function leaveGroup(user: User, group: GroupDoc): Promise<void> {
  if (group.ownerUid === uid(user)) {
    await deleteDoc(doc(db, 'groups', group.id))
    try {
      await deleteDoc(doc(db, 'invites', group.inviteCode))
    } catch {
      // The invite may already be gone.
    }
    return
  }
  await updateDoc(doc(db, 'groups', group.id), { memberUids: arrayRemove(uid(user)) })
}

export async function getGroupMembers(group: GroupDoc): Promise<PublicProfile[]> {
  const ids = group.memberUids
  if (ids.length === 0) return []
  // Fetch member profiles in batches of 30 instead of one request per member.
  const chunks: string[][] = []
  for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30))
  const batches = await Promise.all(
    chunks.map(async (chunk) => {
      const snap = await getDocs(query(collection(db, 'profiles'), where(documentId(), 'in', chunk)))
      return snap.docs.map((item) => ({ ...(item.data() as PublicProfile), uid: item.id }))
    }),
  )
  return batches.flat()
}

/** Turn a list of profiles into a sorted leaderboard, highest XP first. */
export function rankProfiles(profiles: PublicProfile[]): PublicProfile[] {
  return [...profiles].sort(
    (a, b) =>
      b.xp - a.xp ||
      b.resolutionsCompleted - a.resolutionsCompleted ||
      b.stepsDone - a.stepsDone ||
      a.name.localeCompare(b.name),
  )
}
