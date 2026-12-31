import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Theme } from '../shared/types'
import { THEME_META, type Badge } from './game'
import { BadgeArt, CheerEmblem, Confetti, Medal } from './illustrations'
import { buzz, playCelebration, type CelebrationSound } from './notify'

export type CelebrationKind = 'progress' | 'step' | 'badge' | 'level' | 'resolution'

export type CelebrationData = {
  key: number
  kind: CelebrationKind
  eyebrow: string
  title: string
  subtitle: string
  xp: string
  theme: Theme
  badges: Badge[]
  levelUp?: { from: number; to: number }
}

const CONFETTI_EXTRA = ['#f2b84b', '#f2725c', '#7355ad', '#238d7c', '#e87a9a']

export function CelebrationOverlay({
  data,
  onClose,
}: {
  data: CelebrationData
  onClose: () => void
}) {
  const meta = THEME_META[data.theme]
  const sound: CelebrationSound = data.levelUp
    ? 'level'
    : data.badges.length > 0
      ? 'badge'
      : data.kind === 'progress'
        ? 'progress'
        : data.kind

  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    playCelebration(sound)
    buzz(
      sound === 'progress'
        ? 180
        : sound === 'resolution'
          ? [120, 60, 140, 60, 200]
          : sound === 'step'
            ? [120, 50, 140]
            : [120, 60, 160],
    )
  }, [sound, data.key])

  // Stay visible for 4 seconds, then auto-dismiss cleanly without flickering.
  useEffect(() => {
    const timer = window.setTimeout(() => closeRef.current(), 4000)
    return () => window.clearTimeout(timer)
  }, [data.key])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function handleContinue() {
    if (window.location.hash && window.location.hash !== '#/' && window.location.hash !== '#') {
      window.location.hash = '#/'
    }
    closeRef.current()
  }

  const colors = [meta.accent, meta.deep, meta.soft, ...CONFETTI_EXTRA]
  const count = data.kind === 'resolution' ? 130 : data.kind === 'progress' ? 34 : 70

  return createPortal(
    <div
      className="cheer"
      role="dialog"
      aria-modal="true"
      aria-label={data.eyebrow}
      data-theme={data.theme}
      data-kind={data.kind}
      onClick={onClose}
    >
      <Confetti colors={colors} count={count} />
      <section className="cheer-card" onClick={(event) => event.stopPropagation()}>
        {data.kind === 'resolution' ? (
          <div className="cheer-medal">
            <Medal />
          </div>
        ) : (
          <CheerEmblem kind={data.kind} />
        )}
        <p className="cheer-congrats">Congratulations!</p>
        <p className="cheer-eyebrow">{data.eyebrow}</p>
        <h2 className="cheer-title">{data.title}</h2>
        {data.subtitle && <p className="cheer-sub">{data.subtitle}</p>}
        <div className="cheer-rewards">
          <span className="cheer-xp">{data.xp}</span>
          {data.levelUp && (
            <span className="cheer-pill level">Level {data.levelUp.to} unlocked!</span>
          )}
          {data.badges.map((badge) => (
            <span key={badge.id} className="cheer-pill">
              <span className="badge-art" aria-hidden="true">
                <BadgeArt id={badge.id} />
              </span>
              {badge.title}
            </span>
          ))}
        </div>
        <button className="cheer-dismiss" onClick={handleContinue}>
          Continue
        </button>
      </section>
    </div>,
    document.body,
  )
}
