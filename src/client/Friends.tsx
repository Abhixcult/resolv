import { useCallback, useEffect, useState } from 'react'
import type { User } from '../shared/types'
import { ProfileAvatar, StreakFlame } from './illustrations'
import { formatNumber } from './game'
import {
  MAX_FRIENDS,
  acceptFriendInvite,
  createGroup,
  getFriends,
  getGroupMembers,
  getGroups,
  getInvite,
  getOrCreateFriendInvite,
  inviteUrl,
  joinGroupByInvite,
  leaveGroup,
  parseInviteCode,
  profileForDateRange,
  rankProfiles,
  removeFriend,
  type FriendEntry,
  type GroupDoc,
  type PublicProfile,
} from './social'

function errorText(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Please try again.'
}

function LeaderRow({
  profile,
  rank,
  isMe,
  removeLabel,
  removeArmed,
  onRemove,
}: {
  profile: PublicProfile
  rank: number
  isMe?: boolean
  removeLabel?: string
  removeArmed?: boolean
  onRemove?: () => void
}) {
  return (
    <div className={`lb-row ${isMe ? 'is-me' : ''}`}>
      <span className={`lb-rank ${rank <= 3 ? `top top-${rank}` : ''}`}>{rank}</span>
      <ProfileAvatar picture={profile.picture} name={profile.name} size={34} />
      <div className="lb-who">
        <strong>
          {profile.name}
          {isMe && <em>You</em>}
        </strong>
        <span>
          Level {profile.level} · {formatNumber(profile.xp)} XP
        </span>
      </div>
      <div className="lb-nums">
        <span title="Resolutions completed / set">
          <strong>{profile.resolutionsCompleted}</strong>/{profile.resolutionsSet}
        </span>
        <span title="Day streak" className="lb-streak">
          <StreakFlame streak={profile.streakCurrent} size={14} /> {profile.streakCurrent}
        </span>
        <span title="Steps finished">{profile.stepsDone}</span>
      </div>
      {onRemove && (
        <button
          type="button"
          className={`lb-remove ${removeArmed ? 'armed' : ''}`}
          onClick={onRemove}
          title={removeLabel}
          aria-label={removeLabel}
        >
          {removeArmed ? 'Remove?' : '×'}
        </button>
      )}
    </div>
  )
}

function Leaderboard({
  profiles,
  meUid,
  armedUid,
  onRemove,
}: {
  profiles: PublicProfile[]
  meUid: string
  armedUid?: string
  onRemove?: (profile: PublicProfile) => void
}) {
  return (
    <div className="lb">
      <div className="lb-head">
        <span />
        <span>Member</span>
        <span className="lb-nums">
          <span>Done/Set</span>
          <span>Streak</span>
          <span>Steps</span>
        </span>
        <span />
      </div>
      {profiles.map((profile, index) => (
        <LeaderRow
          key={profile.uid}
          profile={profile}
          rank={index + 1}
          isMe={profile.uid === meUid}
          removeLabel={
            profile.uid === meUid || !onRemove
              ? undefined
              : armedUid === profile.uid
                ? 'Tap again to remove'
                : `Remove ${profile.name}`
          }
          removeArmed={armedUid === profile.uid}
          onRemove={profile.uid === meUid || !onRemove ? undefined : () => onRemove(profile)}
        />
      ))}
    </div>
  )
}

function LinkBox({
  url,
  copied,
  onCopy,
  onShare,
}: {
  url: string
  copied: boolean
  onCopy: () => void
  onShare: () => void
}) {
  return (
    <div className="invite-link-box">
      <input
        readOnly
        value={url}
        aria-label="Invite link"
        onFocus={(event) => event.currentTarget.select()}
      />
      <div className="invite-link-actions">
        <button type="button" className="primary small" onClick={onCopy}>
          {copied ? 'Copied' : 'Copy link'}
        </button>
        <button type="button" className="ghost small" onClick={onShare}>
          Share
        </button>
      </div>
    </div>
  )
}

function toISO(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

type TimelinePreset =
  | 'today'
  | 'this-week'
  | 'last-week'
  | 'this-month'
  | 'last-month'
  | '3-months'
  | '6-months'
  | 'custom'

const TIMELINE_OPTIONS: Array<{ id: TimelinePreset; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'this-week', label: 'This week' },
  { id: 'last-week', label: 'Last week' },
  { id: 'this-month', label: 'This month' },
  { id: 'last-month', label: 'Last month' },
  { id: '3-months', label: 'Last 3 months' },
  { id: '6-months', label: 'Last 6 months' },
  { id: 'custom', label: 'Custom' },
]

function timelineRange(preset: TimelinePreset, customFrom: string, customTo: string): { from: string; to: string; label: string } {
  const now = new Date()
  const todayISO = toISO(now)
  if (preset === 'today') return { from: todayISO, to: todayISO, label: todayISO }
  if (preset === 'this-week') {
    const start = new Date(now)
    const day = start.getDay()
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1))
    const from = toISO(start)
    return { from, to: todayISO, label: `${from} – ${todayISO}` }
  }
  if (preset === 'last-week') {
    const end = new Date(now)
    const day = end.getDay()
    end.setDate(end.getDate() - (day === 0 ? 7 : day))
    const start = new Date(end)
    start.setDate(end.getDate() - 6)
    const from = toISO(start)
    const to = toISO(end)
    return { from, to, label: `${from} – ${to}` }
  }
  if (preset === 'this-month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const from = toISO(start)
    return { from, to: todayISO, label: `${from} – ${todayISO}` }
  }
  if (preset === 'last-month') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const end = new Date(now.getFullYear(), now.getMonth(), 0)
    const from = toISO(start)
    const to = toISO(end)
    return { from, to, label: `${from} – ${to}` }
  }
  if (preset === '3-months') {
    const start = new Date(now)
    start.setMonth(start.getMonth() - 3)
    const from = toISO(start)
    return { from, to: todayISO, label: `${from} – ${todayISO}` }
  }
  if (preset === '6-months') {
    const start = new Date(now)
    start.setMonth(start.getMonth() - 6)
    const from = toISO(start)
    return { from, to: todayISO, label: `${from} – ${todayISO}` }
  }
  const from = customFrom || todayISO
  const to = customTo || todayISO
  return from <= to
    ? { from, to, label: `${from} – ${to}` }
    : { from: to, to: from, label: `${to} – ${from}` }
}

export function Friends({ user, me }: { user: User; me: PublicProfile }) {
  const [tab, setTab] = useState<'friends' | 'groups'>('friends')
  const [timeline, setTimeline] = useState<TimelinePreset>('today')
  const [customFrom, setCustomFrom] = useState(() => toISO(new Date()))
  const [customTo, setCustomTo] = useState(() => toISO(new Date()))

  const [friends, setFriends] = useState<FriendEntry[] | null>(null)
  const [friendsError, setFriendsError] = useState('')
  const [friendLink, setFriendLink] = useState('')
  const [friendNote, setFriendNote] = useState('')
  const [friendBusy, setFriendBusy] = useState('')
  const [confirmKey, setConfirmKey] = useState('')
  const [copiedKey, setCopiedKey] = useState('')

  const [groups, setGroups] = useState<{ group: GroupDoc; members: PublicProfile[] }[] | null>(null)
  const [groupsError, setGroupsError] = useState('')
  const [groupName, setGroupName] = useState('')
  const [joinText, setJoinText] = useState('')
  const [groupNote, setGroupNote] = useState('')
  const [groupBusy, setGroupBusy] = useState('')

  const loadFriends = useCallback(async () => {
    setFriendsError('')
    try {
      setFriends(await getFriends(user))
    } catch (error) {
      setFriendsError(errorText(error))
      setFriends([])
    }
  }, [user])

  const loadGroups = useCallback(async () => {
    setGroupsError('')
    try {
      const list = await getGroups(user)
      const loaded = await Promise.all(
        list.map(async (group) => ({ group, members: await getGroupMembers(group) })),
      )
      setGroups(loaded)
    } catch (error) {
      setGroupsError(errorText(error))
      setGroups([])
    }
  }, [user])

  useEffect(() => {
    void loadFriends()
    void loadGroups()
  }, [loadFriends, loadGroups])

  // The welcome tour can open the Friends or Groups tab to show it.
  useEffect(() => {
    const onTourTab = (event: Event) => {
      const next = (event as CustomEvent<'friends' | 'groups'>).detail
      if (next === 'friends' || next === 'groups') setTab(next)
    }
    window.addEventListener('resolv-tour-social-tab', onTourTab)
    return () => window.removeEventListener('resolv-tour-social-tab', onTourTab)
  }, [])

  function flashCopied(key: string) {
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((current) => (current === key ? '' : current)), 1800)
  }

  async function copyLink(url: string, key: string) {
    try {
      await navigator.clipboard.writeText(url)
      flashCopied(key)
    } catch {
      setFriendNote('Copy the link above and send it to your friend.')
    }
  }

  async function shareLink(url: string, title: string, key: string) {
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url })
        return
      }
    } catch {
      // The share sheet was closed; fall back to copy.
    }
    await copyLink(url, key)
  }

  async function inviteFriend() {
    setFriendBusy('invite')
    setFriendsError('')
    setFriendNote('')
    try {
      const invite = await getOrCreateFriendInvite(user)
      setFriendLink(inviteUrl(invite.code))
    } catch (error) {
      setFriendsError(errorText(error))
    } finally {
      setFriendBusy('')
    }
  }

  async function handleRemove(profile: PublicProfile) {
    const key = `friend:${profile.uid}`
    if (confirmKey !== key) {
      setConfirmKey(key)
      window.setTimeout(() => setConfirmKey((current) => (current === key ? '' : current)), 3500)
      return
    }
    setConfirmKey('')
    setFriendBusy(profile.uid)
    try {
      await removeFriend(user, profile.uid)
      await loadFriends()
      setFriendNote(`${profile.name} was removed from your friends.`)
    } catch (error) {
      setFriendsError(errorText(error))
    } finally {
      setFriendBusy('')
    }
  }

  async function handleCreateGroup() {
    if (!groupName.trim()) {
      setGroupsError('Give your group a name.')
      return
    }
    setGroupBusy('create')
    setGroupsError('')
    setGroupNote('')
    try {
      const group = await createGroup(user, groupName)
      setGroupName('')
      await loadGroups()
      setGroupNote(`${group.name} is ready. Share the link so friends can join.`)
    } catch (error) {
      setGroupsError(errorText(error))
    } finally {
      setGroupBusy('')
    }
  }

  async function handleJoin() {
    const code = parseInviteCode(joinText)
    if (!code) {
      setGroupsError('Paste an invite link or code first.')
      return
    }
    setGroupBusy('join')
    setGroupsError('')
    setGroupNote('')
    try {
      const invite = await getInvite(code)
      if (!invite) throw new Error('This invite link is not valid or has expired.')
      if (invite.ownerUid === user.sub) throw new Error('This is your own invite link. Share it with a friend.')
      if (invite.type === 'friend') {
        await acceptFriendInvite(user, invite)
        setJoinText('')
        await loadFriends()
        setTab('friends')
        setFriendNote(`You are now connected with ${invite.ownerName}.`)
      } else {
        await joinGroupByInvite(user, invite)
        setJoinText('')
        await loadGroups()
        setGroupNote(`You joined ${invite.groupName ?? 'the group'}.`)
      }
    } catch (error) {
      setGroupsError(errorText(error))
    } finally {
      setGroupBusy('')
    }
  }

  async function handleGroupAction(group: GroupDoc) {
    const key = `group:${group.id}`
    if (confirmKey !== key) {
      setConfirmKey(key)
      window.setTimeout(() => setConfirmKey((current) => (current === key ? '' : current)), 3500)
      return
    }
    setConfirmKey('')
    setGroupBusy(group.id)
    try {
      await leaveGroup(user, group)
      await loadGroups()
      setGroupNote(group.ownerUid === user.sub ? `${group.name} was deleted.` : `You left ${group.name}.`)
    } catch (error) {
      setGroupsError(errorText(error))
    } finally {
      setGroupBusy('')
    }
  }

  const meProfile = { ...me, uid: user.sub }
  const range = timelineRange(timeline, customFrom, customTo)
  const applyRange = (list: PublicProfile[]) =>
    list.map((p) => profileForDateRange(p, range.from, range.to))

  // Friends leaderboard: me + every friend with a shared profile, filtered by timeline.
  const friendProfiles: PublicProfile[] = applyRange([
    meProfile,
    ...(friends ?? [])
      .map((entry) => entry.profile)
      .filter((profile): profile is PublicProfile => profile !== null),
  ])
  const rankedFriends = rankProfiles(friendProfiles)
  const friendCount = friends?.length ?? 0
  const waitingFriends = (friends ?? []).filter((entry) => entry.profile === null).length

  return (
    <section className="section social-section" id="social">
      <div className="section-head">
        <div>
          <h2>Friends &amp; groups</h2>
          <p>Compare progress with friends one to one, or with everyone in a group.</p>
        </div>
        <span className="social-range-badge">{range.label}</span>
      </div>

      <div className="social-timeline" role="group" aria-label="Timeline filter">
        <div className="social-timeline-pills">
          {TIMELINE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`social-tl-btn ${timeline === opt.id ? 'active' : ''}`}
              onClick={() => setTimeline(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {timeline === 'custom' && (
          <div className="social-custom-dates">
            <label>
              <span>From</span>
              <input
                type="date"
                value={customFrom}
                max={customTo || undefined}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </label>
            <label>
              <span>To</span>
              <input
                type="date"
                value={customTo}
                min={customFrom || undefined}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </label>
          </div>
        )}
      </div>

      <div className="social-tabs" role="tablist" aria-label="Friends and groups">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'friends'}
          className={`social-tab ${tab === 'friends' ? 'active' : ''}`}
          onClick={() => setTab('friends')}
        >
          Friends <small>{friendCount}/{MAX_FRIENDS}</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'groups'}
          className={`social-tab ${tab === 'groups' ? 'active' : ''}`}
          onClick={() => setTab('groups')}
        >
          Groups <small>{groups?.length ?? 0}</small>
        </button>
      </div>

      {tab === 'friends' && (
        <div className="social-card" data-tour="friends">
          <div className="social-card-head">
            <div>
              <h3>Your friends</h3>
              <p>
                One-to-one comparison. Your friends see only your counts, and never see who else is
                on your list.
              </p>
            </div>
            <button
              type="button"
              className="primary small"
              onClick={() => void inviteFriend()}
              disabled={friendBusy === 'invite' || friendCount >= MAX_FRIENDS}
            >
              {friendBusy === 'invite' ? 'Creating link…' : friendCount >= MAX_FRIENDS ? 'Friend list full' : 'Invite a friend'}
            </button>
          </div>

          {friendLink && (
            <div className="invite-box">
              <strong>Share this link with your friend</strong>
              <p>
                They can install the app or continue in the browser. After they accept, you can see
                each other&apos;s progress.
              </p>
              <LinkBox
                url={friendLink}
                copied={copiedKey === 'friendlink'}
                onCopy={() => void copyLink(friendLink, 'friendlink')}
                onShare={() => void shareLink(friendLink, 'Compare progress with me on Resolv', 'friendlink')}
              />
            </div>
          )}

          {friendNote && <p className="social-note" role="status">{friendNote}</p>}
          {friendsError && <p className="social-error" role="alert">{friendsError}</p>}

          {friends === null ? (
            <p className="muted social-loading">Loading your friends…</p>
          ) : (
            <>
              <Leaderboard
                profiles={rankedFriends}
                meUid={user.sub}
                armedUid={confirmKey.startsWith('friend:') ? confirmKey.slice(7) : undefined}
                onRemove={(profile) => void handleRemove(profile)}
              />
              {friendCount === 0 && (
                <p className="mini-empty social-empty">
                  No friends yet. Invite a friend with a link to start a friendly challenge.
                </p>
              )}
              {waitingFriends > 0 && (
                <p className="muted social-hint">
                  {waitingFriends} friend{waitingFriends > 1 ? 's have' : ' has'} not opened Resolv yet.
                  Their stats will show after they sign in.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'groups' && (
        <div className="social-card" data-tour="groups">
          <div className="social-card-head">
            <div>
              <h3>Your groups</h3>
              <p>
                Everyone in a group sees all members&apos; progress. Create a group and share its
                link, or join one with a link.
              </p>
            </div>
          </div>

          <div className="social-create">
            <input
              type="text"
              value={groupName}
              maxLength={40}
              placeholder="Group name, for example College friends"
              aria-label="Group name"
              onChange={(event) => setGroupName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void handleCreateGroup()
                }
              }}
            />
            <button type="button" className="primary small" onClick={() => void handleCreateGroup()} disabled={groupBusy === 'create'}>
              {groupBusy === 'create' ? 'Creating…' : 'Create group'}
            </button>
          </div>

          <div className="social-create">
            <input
              type="text"
              value={joinText}
              placeholder="Paste a group invite link or code"
              aria-label="Invite link or code"
              onChange={(event) => setJoinText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void handleJoin()
                }
              }}
            />
            <button type="button" className="ghost small" onClick={() => void handleJoin()} disabled={groupBusy === 'join'}>
              {groupBusy === 'join' ? 'Joining…' : 'Join'}
            </button>
          </div>

          {groupNote && <p className="social-note" role="status">{groupNote}</p>}
          {groupsError && <p className="social-error" role="alert">{groupsError}</p>}

          {groups === null ? (
            <p className="muted social-loading">Loading your groups…</p>
          ) : groups.length === 0 ? (
            <p className="mini-empty social-empty">
              You are not in a group yet. Create one above, or paste an invite link to join.
            </p>
          ) : (
            groups.map(({ group, members }) => {
              const link = inviteUrl(group.inviteCode)
              const memberProfiles = members.filter((profile) => profile.uid !== user.sub)
              const ranked = rankProfiles(applyRange([meProfile, ...memberProfiles]))
              const isOwner = group.ownerUid === user.sub
              const key = `group:${group.id}`
              const confirming = confirmKey === key
              const keyLink = `g:${group.id}`
              return (
                <article key={group.id} className="group-card">
                  <div className="group-head">
                    <div>
                      <h4>{group.name}</h4>
                      <span className="muted">
                        {ranked.length} member{ranked.length > 1 ? 's' : ''} · {isOwner ? 'You are the group owner' : 'Group'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`ghost small ${confirming ? 'danger-armed' : ''}`}
                      onClick={() => void handleGroupAction(group)}
                      disabled={groupBusy === group.id}
                    >
                      {confirming
                        ? isOwner
                          ? 'Tap again to delete'
                          : 'Tap again to leave'
                        : isOwner
                          ? 'Delete group'
                          : 'Leave group'}
                    </button>
                  </div>
                  <Leaderboard profiles={ranked} meUid={user.sub} />
                  <div className="invite-box compact">
                    <strong>Invite link</strong>
                    <LinkBox
                      url={link}
                      copied={copiedKey === keyLink}
                      onCopy={() => void copyLink(link, keyLink)}
                      onShare={() => void shareLink(link, `Join ${group.name} on Resolv`, keyLink)}
                    />
                  </div>
                </article>
              )
            })
          )}
        </div>
      )}
    </section>
  )
}
