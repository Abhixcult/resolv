import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import type { User } from '../shared/types'
import { ResolvLogo } from './ResolvLogo'
import { ProfileAvatar } from './illustrations'
import { navigate } from './store'
import {
  APK_URL,
  acceptFriendInvite,
  getInvite,
  joinGroupByInvite,
  type InviteDoc,
} from './social'

function errorText(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong. Please try again.'
}

export function InvitePage({ code, user }: { code: string; user: User }) {
  const [invite, setInvite] = useState<InviteDoc | null | undefined>(undefined)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const native = Capacitor.isNativePlatform()
  const android =
    !native && typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent)

  useEffect(() => {
    let cancelled = false
    setInvite(undefined)
    setError('')
    getInvite(code)
      .then((found) => {
        if (!cancelled) setInvite(found)
      })
      .catch(() => {
        if (!cancelled) {
          setInvite(null)
          setError('Could not open this invite. Check your internet connection and try again.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [code])

  async function accept() {
    if (!invite) return
    setBusy(true)
    setError('')
    try {
      if (invite.ownerUid === user.sub) {
        throw new Error('This is your own invite link. Share it with a friend from Achievements.')
      }
      if (invite.type === 'friend') await acceptFriendInvite(user, invite)
      else await joinGroupByInvite(user, invite)
      setDone(true)
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  const isFriend = invite?.type === 'friend'
  const ownInvite = Boolean(invite && invite.ownerUid === user.sub)

  return (
    <div className="page invite-page">
      <div className="invite-card">
        <div className="invite-brand">
          <ResolvLogo size={54} variant="icon" />
          <span>RESOLV</span>
        </div>

        {invite === undefined && (
          <div className="invite-loading">
            <div className="spinner" aria-label="Loading invite" />
            <p>Opening invite…</p>
          </div>
        )}

        {invite === null && (
          <>
            <h1>Invite not found</h1>
            <p className="invite-text">
              This invite link is not valid or has expired. Ask your friend to send a new link.
            </p>
            {error && <p className="social-error" role="alert">{error}</p>}
            <div className="invite-actions">
              <button type="button" className="primary" onClick={() => navigate('/')}>
                Go to home
              </button>
            </div>
          </>
        )}

        {invite && done && (
          <>
            <span className="invite-badge">Connected</span>
            <h1>{isFriend ? 'You are now friends' : 'You joined the group'}</h1>
            <p className="invite-text">
              {isFriend
                ? `You and ${invite.ownerName} can now see each other's progress counts.`
                : `You are now a member of ${invite.groupName ?? 'the group'}. Everyone in the group can compare progress.`}
            </p>
            <div className="invite-actions">
              <button type="button" className="primary" onClick={() => navigate('/awards')}>
                See the leaderboard
              </button>
            </div>
          </>
        )}

        {invite && !done && ownInvite && (
          <>
            <h1>This is your invite link</h1>
            <p className="invite-text">Share this link with a friend from the Achievements page.</p>
            <div className="invite-actions">
              <button type="button" className="primary" onClick={() => navigate('/awards')}>
                Go to Achievements
              </button>
            </div>
          </>
        )}

        {invite && !done && !ownInvite && (
          <>
            <span className="invite-badge">
              {isFriend ? 'Friend invite' : `Group invite · ${invite.groupName ?? 'Group'}`}
            </span>
            <div className="invite-from">
              <ProfileAvatar picture={invite.ownerPicture} name={invite.ownerName} size={56} />
              <div>
                <strong>{invite.ownerName}</strong>
                <span>
                  {isFriend
                    ? 'wants to compare progress with you'
                    : `invited you to join ${invite.groupName ?? 'a group'}`}
                </span>
              </div>
            </div>
            <h1>{isFriend ? 'Compare progress together' : 'Join the group'}</h1>
            <p className="invite-text">
              {isFriend
                ? 'You will see each other’s level, XP, streak, areas, resolutions and steps. Your resolution titles stay private.'
                : 'Every member sees the group leaderboard: level, XP, streak, areas, resolutions and steps. Resolution titles stay private.'}
            </p>

            {android && (
              <div className="invite-app">
                <a className="primary invite-btn" href={`resolv://invite/${invite.code}`}>
                  Open in the Resolv app
                </a>
                <a className="ghost invite-btn" href={APK_URL}>
                  Download the Android app
                </a>
                <p className="invite-or">or continue in the browser</p>
              </div>
            )}

            {error && <p className="social-error" role="alert">{error}</p>}

            <div className="invite-actions">
              <button type="button" className="primary invite-btn" onClick={() => void accept()} disabled={busy}>
                {busy ? 'Connecting…' : android ? 'Continue in browser & accept' : 'Accept invite'}
              </button>
            </div>
            <p className="invite-legal">
              Only your progress counts are shared. Your resolution names, notes and areas stay private.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
