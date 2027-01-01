import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AppSelect } from './AppSelect'
import { AppDateInput, AppTimeInput } from './AppDateTime'
import type {
  AppTheme,
  Book,
  Category,
  Habit,
  HabitColor,
  HabitIcon,
  LifePillar,
  Resolution,
  Step,
  WorkspaceData,
} from '../shared/types'
import type { LevelInfo } from './game'
import { StreakFlame } from './illustrations'
import { tapFeedback } from './notify'
import {
  isAutoStepsActive,
  isMotionSupported,
  startAutoSteps,
  stopAutoSteps,
} from './steps'
import { navigate, useBackClose } from './store'
import {
  addDaysISO,
  bookCoverTheme,
  consistencyGrid,
  dateISO,
  HABIT_XP,
  habitColorForTheme,
  habitScheduleText,
  habitStreak,
  habitValueOn,
  isHabitDoneOn,
  lifeBalanceStats,
  pillarForTheme,
  nextOrchardStageName,
  orchardStageName,
  resolvedHabitColor,
  xpEarnedOnDay,
} from './workspace'

const COLOR_OPTIONS: Array<{ id: HabitColor; label: string; bg: string }> = [
  { id: 'sky', label: 'Sky', bg: '#d7e8f5' },
  { id: 'coral', label: 'Coral', bg: '#f5d7ce' },
  { id: 'lavender', label: 'Lavender', bg: '#dfd8f2' },
  { id: 'sage', label: 'Sage', bg: '#d7e8dc' },
  { id: 'sand', label: 'Sand', bg: '#f2e4d2' },
  { id: 'peach', label: 'Peach', bg: '#f7dfd0' },
  { id: 'plum', label: 'Plum', bg: '#ebd7ea' },
  { id: 'mint', label: 'Mint', bg: '#dcebe2' },
  { id: 'rose', label: 'Rose', bg: '#f5dce4' },
  { id: 'butter', label: 'Butter', bg: '#f5ecd2' },
]

const FLOWER_COLORS: Record<Habit['flower'], string> = {
  daisy: '#f3d46b',
  cosmos: '#e88b76',
  tulip: '#f2a498',
  lavender: '#8c9e7e',
  poppy: '#d98ad0',
  sunflower: '#e8b948',
}

function HabitSvgIcon({ icon }: { icon: HabitIcon }) {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (icon) {
    case 'water':
      return <svg {...props}><path d="M12 3.5C12 3.5 6 10.5 6 14.5a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5Z" /></svg>
    case 'fitness':
      return <svg {...props}><path d="M6.5 9.5v5M17.5 9.5v5M4 10.5v3M20 10.5v3M6.5 12h11" /></svg>
    case 'sleep':
      return <svg {...props}><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a6.8 6.8 0 1 0 9.5 9.5Z" /></svg>
    case 'meditation':
      return <svg {...props}><circle cx="12" cy="7" r="2.2" /><path d="M6 18c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5" /></svg>
    case 'read':
      return <svg {...props}><path d="M4 5.5h6.5a2.5 2.5 0 0 1 2.5 2.5v11a2 2 0 0 0-2-2H4V5.5ZM20 5.5h-6.5A2.5 2.5 0 0 0 11 8v11a2 2 0 0 1 2-2H20V5.5Z" /></svg>
    case 'work':
      return <svg {...props}><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 19h20" /></svg>
    case 'skincare':
      return <svg {...props}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" /></svg>
    case 'finance':
      return <svg {...props}><rect x="4" y="7" width="16" height="11" rx="2" /><path d="M15 12.5h5" /></svg>
    case 'phone':
      return <svg {...props}><path d="M6.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.7 2 2 0 0 1 6.5 4.5Z" /></svg>
    case 'steps':
      return <svg {...props}><path d="M3 12h4l2.5-6 4 12 2.5-6h5" /></svg>
    case 'journal':
      return <svg {...props}><path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L12 16l-4 1 1-4 9.5-9.5Z" /></svg>
    default:
      return <svg {...props}><circle cx="12" cy="12" r="7" /><path d="M12 8v8M8 12h8" /></svg>
  }
}

function CardFlower({
  flower,
  progress,
}: {
  flower: Habit['flower']
  progress: number
}) {
  const petal = FLOWER_COLORS[flower]
  // Stage 1: Seed (0%)
  if (progress <= 0) {
    return (
      <svg className="hab-flower stage-seed" width="28" height="32" viewBox="0 0 28 32" aria-hidden="true">
        <ellipse cx="14" cy="27" rx="8" ry="2.6" fill="#8b6b4c" opacity="0.45" />
        <path d="M14 20 C17 20 18.5 23.5 14 26.5 C9.5 23.5 11 20 14 20 Z" fill="#a67c52" stroke="#7d5935" strokeWidth="1" />
      </svg>
    )
  }
  // Stage 2: Tiny Sprout (1-39%)
  if (progress < 0.4) {
    return (
      <svg className="hab-flower stage-sprout" width="28" height="36" viewBox="0 0 28 36" aria-hidden="true">
        <ellipse cx="14" cy="33" rx="7" ry="2" fill="#8b6b4c" opacity="0.35" />
        <path d="M14 33 Q13.5 26 14 21" fill="none" stroke="#4d8a45" strokeWidth="2.1" strokeLinecap="round" />
        <ellipse cx="10.2" cy="24" rx="4.2" ry="2" fill="#73b865" transform="rotate(-30 10.2 24)" />
        <ellipse cx="17.8" cy="22" rx="4" ry="1.9" fill="#84c975" transform="rotate(28 17.8 22)" />
      </svg>
    )
  }
  // Stage 3: Sapling with colored bud (40-79%)
  if (progress < 0.8) {
    return (
      <svg className="hab-flower stage-sapling" width="30" height="40" viewBox="0 0 30 40" aria-hidden="true">
        <path d="M15 38 Q13.5 26 15 15" fill="none" stroke="#4d8a45" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="10" cy="29" rx="4.8" ry="2.2" fill="#63a656" transform="rotate(-28 10 29)" />
        <ellipse cx="20" cy="24" rx="4.5" ry="2.1" fill="#76b868" transform="rotate(26 20 24)" />
        <path d="M15 10 C18.5 11.5 18.5 16 15 17 C11.5 16 11.5 11.5 15 10 Z" fill={petal} stroke="#4d8a45" strokeWidth="1" />
      </svg>
    )
  }
  // Stage 4: Opening bud (80-99%)
  if (progress < 1) {
    return (
      <svg className="hab-flower stage-bud" width="32" height="42" viewBox="0 0 32 42" aria-hidden="true">
        <path d="M16 40 Q14.5 28 16 16" fill="none" stroke="#4d8a45" strokeWidth="2.3" strokeLinecap="round" />
        <ellipse cx="11" cy="30" rx="5" ry="2.2" fill="#63a656" transform="rotate(-28 11 30)" />
        <ellipse cx="21" cy="25" rx="4.8" ry="2.1" fill="#76b868" transform="rotate(26 21 25)" />
        <g transform="translate(16 13)">
          <ellipse cx="-3" cy="0" rx="3" ry="5.5" fill={petal} transform="rotate(-22)" />
          <ellipse cx="3" cy="0" rx="3" ry="5.5" fill={petal} transform="rotate(22)" />
          <ellipse cx="0" cy="-1" rx="3" ry="6" fill={petal} />
          <circle cy="1" r="2.2" fill="#ffd45e" />
        </g>
      </svg>
    )
  }
  // Stage 5: Full distinct botanical species (100%)
  return (
    <svg className="hab-flower bloomed" width="34" height="46" viewBox="0 0 34 46" aria-hidden="true">
      <path d="M17 44 Q15.5 30 17 17" fill="none" stroke="#4d8a45" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="11.5" cy="33" rx="5.2" ry="2.3" fill="#63a656" transform="rotate(-28 11.5 33)" />
      <ellipse cx="22.5" cy="28" rx="5" ry="2.2" fill="#76b868" transform="rotate(26 22.5 28)" />
      {flower === 'tulip' && (
        <g transform="translate(17 13)">
          <path d="M-6 -4 C-6 5 0 7 0 7 C0 7 6 5 6 -4 C4 -1 2 -6 0 -7 C-2 -6 -4 -1 -6 -4 Z" fill={petal} stroke="rgba(43,38,34,0.16)" strokeWidth="0.8" />
          <path d="M-3 -3 C-1 2 1 2 3 -3" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
        </g>
      )}
      {flower === 'lavender' && (
        <g transform="translate(17 12)">
          {[-7, -3, 1, 5].map((yy, i) => (
            <g key={yy} transform={`translate(0 ${yy})`}>
              <ellipse cx="-2.4" cy="0" rx="2.1" ry="2.8" fill={i % 2 === 0 ? '#9278c9' : '#a78ee0'} transform="rotate(-25 -2.4 0)" />
              <ellipse cx="2.4" cy="0" rx="2.1" ry="2.8" fill={i % 2 === 0 ? '#a78ee0' : '#9278c9'} transform="rotate(25 2.4 0)" />
            </g>
          ))}
        </g>
      )}
      {flower === 'sunflower' && (
        <g transform="translate(17 14)">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse key={deg} cx="0" cy="-7.2" rx="2.2" ry="4.6" fill="#f3c13a" transform={`rotate(${deg})`} />
          ))}
          <circle r="4.5" fill="#6b4423" />
          <circle r="2.2" fill="#8c5b32" />
        </g>
      )}
      {flower === 'poppy' && (
        <g transform="translate(17 14)">
          {[0, 90, 180, 270].map((deg) => (
            <circle key={deg} cx="0" cy="-4.5" r="4.8" fill="#e56b6f" opacity="0.92" transform={`rotate(${deg})`} />
          ))}
          <circle r="2.8" fill="#2d2622" />
          <circle r="1.2" fill="#ffd45e" />
        </g>
      )}
      {(flower === 'daisy' || flower === 'cosmos') && (
        <g transform="translate(17 14)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-6.5"
              rx={flower === 'daisy' ? 2.2 : 2.9}
              ry="5.2"
              fill={flower === 'daisy' ? '#fffdf8' : petal}
              stroke="rgba(43,38,34,0.14)"
              strokeWidth="0.6"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle r="3.4" fill="#ffd45e" />
        </g>
      )}
    </svg>
  )
}

function isMinuteUnit(unit: string): boolean {
  return /^(m|min|mins|minute|minutes)$/i.test(unit.trim())
}

function formatHabitValue(habit: Habit, val: number): string {
  if (habit.target <= 1 && !habit.unit) return val >= 1 ? 'Done' : 'Not yet'
  if (isMinuteUnit(habit.unit) && habit.target >= 60) {
    const fmt = (m: number) => (m >= 60 ? `${(m / 60).toFixed(m % 60 === 0 ? 0 : 1)}h` : `${m}m`)
    return val >= habit.target ? fmt(val) : `${fmt(val)} / ${fmt(habit.target)}`
  }
  if (val >= habit.target) return `${val.toLocaleString()} ${habit.unit}`.trim()
  return `${val.toLocaleString()} / ${habit.target.toLocaleString()} ${habit.unit}`.trim()
}

type TimerSceneKind = 'meditation' | 'gym' | 'study' | 'reading' | 'walk' | 'music' | 'cooking' | 'art'

const HABIT_TONE_VARS: Record<HabitColor, { tone: string; soft: string; deep: string; light: string }> = {
  sky: { tone: '#3f77a8', soft: '#d3e6f6', deep: '#234b6e', light: '#eef6fc' },
  coral: { tone: '#a9533b', soft: '#f6ddd2', deep: '#6b2f1f', light: '#fcf1ec' },
  lavender: { tone: '#5e4a9c', soft: '#e6def7', deep: '#392b67', light: '#f4f0fc' },
  sage: { tone: '#3f6e4f', soft: '#d8eadc', deep: '#23452f', light: '#eff7f1' },
  sand: { tone: '#9a7449', soft: '#f2e4d2', deep: '#5d4326', light: '#fbf5ec' },
  peach: { tone: '#c06a45', soft: '#f7dfd0', deep: '#7a3a20', light: '#fdf3ec' },
  plum: { tone: '#88548a', soft: '#ebd7ea', deep: '#532c55', light: '#f8f0f8' },
  mint: { tone: '#238d7c', soft: '#dcebe2', deep: '#0f5348', light: '#eef8f5' },
  rose: { tone: '#a65474', soft: '#f5dce4', deep: '#672b43', light: '#fcf1f5' },
  butter: { tone: '#9d8236', soft: '#f5ecd2', deep: '#5f4c14', light: '#fbf7e8' },
}

function timerSceneKind(habit: Habit): TimerSceneKind {
  const t = `${habit.title} ${habit.icon}`.toLowerCase()
  if (habit.icon === 'meditation' || /meditat|breath|yoga|calm|mind|pray/.test(t)) return 'meditation'
  if (habit.icon === 'fitness' || /gym|workout|exercise|stretch|fit|cardio|lift|pushup/.test(t)) return 'gym'
  if (habit.icon === 'steps' || /walk|run|jog|hike|cycling|bike/.test(t)) return 'walk'
  if (habit.icon === 'read' || /read|book|novel|pages/.test(t)) return 'reading'
  if (/music|guitar|piano|sing|practice|violin|drum/.test(t)) return 'music'
  if (/cook|bake|meal|kitchen|tea|coffee/.test(t)) return 'cooking'
  if (/draw|paint|sketch|art|design|craft/.test(t)) return 'art'
  return 'study'
}

/** Realistic grounded scene art shown in the focus timer card (no hovering background circles). */
function TimerScene({ kind }: { kind: TimerSceneKind; pct?: number }) {
  if (kind === 'meditation') {
    return (
      <svg className="focus-art focus-art-meditation" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="26" y="138" width="228" height="14" rx="7" fill="currentColor" opacity="0.16" />
        <ellipse cx="140" cy="141" rx="74" ry="8" fill="currentColor" opacity="0.18" />
        <ellipse cx="140" cy="133" rx="46" ry="11" fill="currentColor" opacity="0.34" />
        <ellipse cx="140" cy="129" rx="44" ry="9" fill="currentColor" opacity="0.22" />
        <g className="tm-meditator" fill="currentColor">
          <circle cx="140" cy="64" r="12" />
          <path d="M120 105c0-16 9-26 20-26s20 10 20 26c0 6-9 10-20 10s-20-4-20-10Z" />
          <path d="M104 123c9-11 21-14 36-14s27 3 36 14c-8 7-22 9-36 9s-28-2-36-9Z" opacity="0.88" />
        </g>
        <g transform="translate(56 116)">
          <rect x="0" y="10" width="14" height="16" rx="3" fill="currentColor" opacity="0.65" />
          <path className="tm-steam" d="M7 6c-2-4 2-7 0-11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        </g>
        <g transform="translate(216 108)">
          <rect x="-8" y="16" width="16" height="16" rx="3" fill="currentColor" opacity="0.5" />
          <path d="M0 16V0M0 10l-7-6M0 6l7-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.72" />
        </g>
      </svg>
    )
  }
  if (kind === 'gym') {
    return (
      <svg className="focus-art focus-art-gym" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="20" y="136" width="240" height="14" rx="5" fill="currentColor" opacity="0.2" />
        <g className="tm-dumbbell" fill="currentColor">
          <rect x="84" y="78" width="112" height="9" rx="4.5" opacity="0.78" />
          <rect x="70" y="58" width="16" height="48" rx="5" />
          <rect x="56" y="65" width="11" height="34" rx="4" opacity="0.85" />
          <rect x="194" y="58" width="16" height="48" rx="5" />
          <rect x="213" y="65" width="11" height="34" rx="4" opacity="0.85" />
        </g>
        <g className="tm-kettlebell">
          <path d="M38 102a12 12 0 0 1 24 0" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M34 114c0-9 7-14 16-14s16 5 16 14l-3 18c-1 4-5 6-13 6s-12-2-13-6l-3-18Z" fill="currentColor" />
        </g>
        <g className="tm-bottle">
          <rect x="226" y="90" width="20" height="46" rx="5" fill="currentColor" opacity="0.86" />
          <rect x="231" y="80" width="10" height="11" rx="2.5" fill="currentColor" />
          <path d="M230 104h6M230 112h8M230 120h6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </g>
        <g className="tm-towel">
          <rect x="96" y="118" width="88" height="8" rx="4" fill="currentColor" opacity="0.38" />
          <rect x="104" y="127" width="72" height="8" rx="4" fill="currentColor" opacity="0.28" />
        </g>
      </svg>
    )
  }
  if (kind === 'reading') {
    return (
      <svg className="focus-art focus-art-reading" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="24" y="132" width="232" height="10" rx="4" fill="currentColor" opacity="0.28" />
        <path d="M62 126 C88 118 116 118 140 128 C164 118 192 118 218 126 L218 70 C192 62 164 62 140 72 C116 62 88 62 62 70 Z" fill="currentColor" opacity="0.22" />
        <path d="M66 122 C90 115 116 115 140 125 L140 72 C116 63 90 63 66 71 Z" fill="currentColor" opacity="0.52" />
        <path d="M214 122 C190 115 164 115 140 125 L140 72 C164 63 190 63 214 71 Z" fill="currentColor" opacity="0.68" />
        <path d="M78 82h44M78 92h40M78 102h46M156 82h44M156 92h40M156 102h42" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        <g className="tm-mug">
          <rect x="226" y="110" width="20" height="22" rx="4" fill="currentColor" opacity="0.72" />
          <path d="M246 115h5a5 5 0 0 1 0 10h-5" fill="none" stroke="currentColor" strokeWidth="2.8" />
          <path className="tm-steam" d="M233 104c-2-4 2-7 0-11M240 104c-2-4 2-7 0-11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        </g>
      </svg>
    )
  }
  if (kind === 'walk') {
    return (
      <svg className="focus-art focus-art-walk" viewBox="0 0 280 170" aria-hidden="true">
        <path d="M18 140 Q140 124 262 140" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" opacity="0.22" />
        <g className="tm-meditator" fill="currentColor">
          <path d="M84 128 L128 128 L124 114 L98 110 L86 118 Z" opacity="0.82" />
          <rect x="82" y="128" width="48" height="7" rx="3.5" opacity="0.45" />
          <path d="M150 128 L196 128 L192 114 L166 110 L152 118 Z" opacity="0.68" />
          <rect x="148" y="128" width="50" height="7" rx="3.5" opacity="0.38" />
        </g>
        <g transform="translate(216 58)" fill="currentColor" opacity="0.55">
          <rect x="6" y="34" width="6" height="44" rx="2" />
          <path d="M9 12 C-8 20 -12 42 9 42 C30 42 26 20 9 12 Z" />
        </g>
      </svg>
    )
  }
  if (kind === 'music') {
    return (
      <svg className="focus-art focus-art-music" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="26" y="132" width="228" height="10" rx="4" fill="currentColor" opacity="0.25" />
        <rect x="64" y="92" width="152" height="40" rx="5" fill="currentColor" opacity="0.72" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={72 + i * 17} y="96" width="14" height="32" rx="2" fill="#fff" opacity="0.78" />
        ))}
        {[0, 1, 3, 4, 5].map((i) => (
          <rect key={i} x={82 + i * 17} y="96" width="8" height="20" rx="1.5" fill="currentColor" />
        ))}
        <path className="tm-steam" d="M126 76V52l22-5v24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
        <ellipse cx="122" cy="77" rx="5" ry="3.6" fill="currentColor" opacity="0.7" />
        <ellipse cx="144" cy="72" rx="5" ry="3.6" fill="currentColor" opacity="0.7" />
      </svg>
    )
  }
  if (kind === 'cooking') {
    return (
      <svg className="focus-art focus-art-cooking" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="26" y="132" width="228" height="10" rx="4" fill="currentColor" opacity="0.28" />
        <rect x="86" y="88" width="108" height="44" rx="10" fill="currentColor" opacity="0.78" />
        <rect x="74" y="96" width="14" height="8" rx="4" fill="currentColor" opacity="0.6" />
        <rect x="192" y="96" width="14" height="8" rx="4" fill="currentColor" opacity="0.6" />
        <path d="M92 84 H188 L178 74 H102 Z" fill="currentColor" opacity="0.55" />
        <rect x="132" y="66" width="16" height="8" rx="3" fill="currentColor" opacity="0.75" />
        <path className="tm-steam" d="M118 58c-3-6 3-10 0-16M140 56c-3-6 3-10 0-16M162 58c-3-6 3-10 0-16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
      </svg>
    )
  }
  if (kind === 'art') {
    return (
      <svg className="focus-art focus-art-art" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="26" y="132" width="228" height="10" rx="4" fill="currentColor" opacity="0.26" />
        <path d="M96 132 L140 44 L184 132" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <rect x="96" y="60" width="88" height="58" rx="4" fill="currentColor" opacity="0.2" />
        <rect x="102" y="66" width="76" height="46" rx="3" fill="currentColor" opacity="0.65" />
        <path d="M108 102 L128 82 L146 96 L160 80 L172 102 Z" fill="#fff" opacity="0.55" />
      </svg>
    )
  }
  return (
    <svg className="focus-art focus-art-study" viewBox="0 0 280 170" aria-hidden="true">
      <rect x="24" y="130" width="232" height="10" rx="4" fill="currentColor" opacity="0.32" />
      <rect x="46" y="140" width="9" height="22" rx="3" fill="currentColor" opacity="0.22" />
      <rect x="225" y="140" width="9" height="22" rx="3" fill="currentColor" opacity="0.22" />
      <g className="tm-lamp">
        <rect x="48" y="125" width="24" height="5" rx="2.5" fill="currentColor" opacity="0.7" />
        <path d="M60 125V84l24-20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M74 56l28 10-14 20-26-11Z" fill="currentColor" />
        <polygon points="86,78 64,130 122,130" fill="currentColor" opacity="0.09" />
      </g>
      <g className="tm-laptop">
        <rect x="100" y="64" width="96" height="58" rx="6" fill="currentColor" />
        <rect x="107" y="71" width="82" height="42" rx="3" fill="#fff" opacity="0.78" />
        <rect x="86" y="122" width="124" height="8" rx="3" fill="currentColor" opacity="0.76" />
        <path d="M118 84h34M118 94h52M118 104h24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.48" />
      </g>
      <g className="tm-books">
        <rect x="206" y="112" width="38" height="9" rx="2.5" fill="currentColor" opacity="0.58" />
        <rect x="210" y="121" width="32" height="9" rx="2.5" fill="currentColor" opacity="0.44" />
        <rect x="214" y="103" width="28" height="9" rx="2.5" fill="currentColor" opacity="0.74" />
      </g>
      <g className="tm-mug">
        <rect x="44" y="108" width="22" height="22" rx="4" fill="currentColor" opacity="0.74" />
        <path d="M66 113h6a5.5 5.5 0 0 1 0 11h-6" fill="none" stroke="currentColor" strokeWidth="3" />
        <path className="tm-steam" d="M51 102c-2.5-4.5 2.5-7.5 0-12M59 102c-2.5-4.5 2.5-7.5 0-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  )
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const PRESET_HABITS: Array<{
  title: string
  icon: HabitIcon
  pillar: LifePillar
  target: number
  unit: string
  color: HabitColor
  flower: Habit['flower']
}> = [
  { title: 'Drink water', icon: 'water', pillar: 'body', target: 8, unit: 'glasses', color: 'sky', flower: 'daisy' },
  { title: 'Meditation', icon: 'meditation', pillar: 'mind', target: 10, unit: 'm', color: 'sage', flower: 'lavender' },
  { title: 'Read', icon: 'read', pillar: 'mind', target: 20, unit: 'pages', color: 'sand', flower: 'poppy' },
  { title: 'Deep work', icon: 'work', pillar: 'life', target: 120, unit: 'm', color: 'sky', flower: 'sunflower' },
  { title: 'Gym / workout', icon: 'fitness', pillar: 'body', target: 45, unit: 'm', color: 'coral', flower: 'cosmos' },
  { title: 'Journaling', icon: 'journal', pillar: 'mind', target: 1, unit: '', color: 'sand', flower: 'lavender' },
  { title: 'Steps', icon: 'steps', pillar: 'body', target: 8000, unit: 'steps', color: 'butter', flower: 'sunflower' },
  { title: 'No-spend day', icon: 'finance', pillar: 'life', target: 1, unit: '', color: 'mint', flower: 'daisy' },
  { title: 'Stretching', icon: 'fitness', pillar: 'body', target: 15, unit: 'm', color: 'peach', flower: 'tulip' },
]

const STANDALONE_THEME_COLOR: Record<AppTheme, HabitColor> = {
  paper: 'sand',
  sage: 'sage',
  ocean: 'sky',
  plum: 'lavender',
  rose: 'rose',
  sunset: 'peach',
}

export function HabitsCard({
  habits,
  resolutions,
  categories,
  steps,
  today,
  appTheme = 'paper',
  onUpdateHabits,
  onSyncResolutionStep,
  onHabitComplete,
}: {
  habits: Habit[]
  resolutions: Resolution[]
  categories: Category[]
  steps: Step[]
  today: string
  appTheme?: AppTheme
  onUpdateHabits: (next: Habit[]) => void
  onSyncResolutionStep?: (stepId: string, delta: number) => void
  onHabitComplete?: (habit: Habit) => void
}) {
  const uniqueCategories = categories.filter(
    (c, idx, arr) =>
      arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === idx,
  )
  const [xpPop, setXpPop] = useState<{ id: string; xp: number } | null>(null)
  const [timerId, setTimerId] = useState<string | null>(null)
  const [timerSecs, setTimerSecs] = useState(0)
  const [timerPaused, setTimerPaused] = useState(false)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [menuAnchor, setMenuAnchor] = useState({ x: 0, y: 0 })
  const [editHabit, setEditHabit] = useState<Habit | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  useBackClose(showAdd, () => {
    setShowAdd(false)
    setEditHabit(null)
  })
  const [newTitle, setNewTitle] = useState('')
  const [newTarget, setNewTarget] = useState('1')
  const [newUnit, setNewUnit] = useState('')
  const [newPillar, setNewPillar] = useState<LifePillar>('body')
  const [newCategoryId, setNewCategoryId] = useState('')
  const [newCadence, setNewCadence] = useState<'once' | 'daily' | 'weekly'>('once')
  const [newOnceDate, setNewOnceDate] = useState(today)
  const [newColor, setNewColor] = useState<HabitColor>('sage')
  const [newDays, setNewDays] = useState<number[]>([])
  const [newTime, setNewTime] = useState('')
  const [newResId, setNewResId] = useState('')
  const [stepsModalHabit, setStepsModalHabit] = useState<Habit | null>(null)
  const [deleteConfirmHabit, setDeleteConfirmHabit] = useState<Habit | null>(null)

  function requestDeleteHabit(habit: Habit) {
    if (habit.cadence === 'once') {
      onUpdateHabits(habits.filter((h) => h.id !== habit.id))
      return
    }
    setDeleteConfirmHabit(habit)
  }
  const [customSteps, setCustomSteps] = useState('')
  const [autoStepsOn, setAutoStepsOn] = useState(() => {
    if (isAutoStepsActive()) return true
    try {
      return window.localStorage.getItem('resolv:auto-steps') === '1'
    } catch {
      return false
    }
  })
  const [pendingSteps, setPendingSteps] = useState(0)
  const pendingStepsRef = useRef<{ habitId: string; delta: number }>({ habitId: '', delta: 0 })
  const [habitFilter, setHabitFilter] = useState<'all' | 'individual' | 'linked'>('all')
  const [habitSearch, setHabitSearch] = useState('')
  const habitsRef = useRef(habits)
  habitsRef.current = habits

  const flushPendingSteps = () => {
    const { habitId, delta } = pendingStepsRef.current
    if (!habitId || delta <= 0) return
    pendingStepsRef.current = { habitId: '', delta: 0 }
    setPendingSteps(0)
    addStepsAmountById(habitId, delta, true)
  }

  useEffect(() => {
    if (!autoStepsOn) return
    const t = setInterval(flushPendingSteps, 15000)
    return () => {
      clearInterval(t)
      flushPendingSteps()
    }
  }, [autoStepsOn])

  useEffect(() => {
    if (!timerId || timerPaused) return
    const t = setInterval(() => setTimerSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [timerId, timerPaused])

  const timerHabit = timerId ? habits.find((h) => h.id === timerId) ?? null : null

  // Finish the session automatically when the countdown reaches zero.
  useEffect(() => {
    if (!timerId || !timerHabit || !isMinuteUnit(timerHabit.unit)) return
    if (timerSecs >= Math.max(1, timerHabit.target) * 60) finishTimer(timerHabit, timerSecs)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerId, timerSecs, habits])

  // Close the portal habit menu on outside tap, Escape, scroll or resize.
  useEffect(() => {
    if (!menuId) return
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('.card-action-menu') || el?.closest('.app-select-menu') || el?.closest('.hab-more')) return
      setMenuId(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuId(null)
    }
    const onScroll = () => setMenuId(null)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onScroll)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [menuId])

  const doneCount = habits.filter((h) => isHabitDoneOn(h, today)).length

  function syncLinkedResolution(habit: Habit, delta: number) {
    const linkedRes = resolutions.find(
      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
    )
    if (!linkedRes || !onSyncResolutionStep || delta <= 0) return
    const targetStep =
      steps.find((s) => s.resolutionId === linkedRes.id && s.target !== null && !s.done) ??
      steps.find((s) => s.resolutionId === linkedRes.id && !s.done)
    if (targetStep) onSyncResolutionStep(targetStep.id, delta)
  }

  function triggerPop(id: string, xp: number) {
    setXpPop({ id, xp })
    setTimeout(() => setXpPop((cur) => (cur?.id === id ? null : cur)), 1400)
  }

  function isLinkedHabit(habit: Habit) {
    return resolutions.some(
      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
    )
  }

  function advanceHabit(habit: Habit) {
    if (habit.icon === 'steps' || habit.id === 'hab-steps') {
      setStepsModalHabit(habit)
      return
    }
    tapFeedback()
    const cur = habit.logs[today] ?? 0
    const wasDone = isHabitDoneOn(habit, today)
    let nextVal = cur
    const unitTrim = habit.unit.trim().toLowerCase()
    if (habit.target <= 1) {
      nextVal = wasDone ? 0 : 1
    } else if (isMinuteUnit(unitTrim)) {
      const step = habit.target >= 45 ? 15 : Math.max(1, Math.ceil(habit.target / 4))
      nextVal = Math.min(habit.target, cur + step)
    } else if (unitTrim === 'pages') {
      const step = Math.min(5, Math.max(1, Math.ceil(habit.target / 4)))
      nextVal = Math.min(habit.target, cur + step)
    } else if (unitTrim !== '') {
      const step = habit.target <= 12 ? 1 : Math.max(1, Math.ceil(habit.target / 4))
      nextVal = Math.min(habit.target, cur + step)
    } else {
      nextVal = Math.min(habit.target, cur + 1)
    }
    const nextHabits = habits.map((h) =>
      h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h,
    )
    onUpdateHabits(nextHabits)
    if (!wasDone && nextVal >= habit.target) {
      triggerPop(habit.id, HABIT_XP)
      if (isLinkedHabit(habit)) syncLinkedResolution(habit, 1)
      else onHabitComplete?.(habit)
    }
  }

  function addStepsAmountById(habitId: string, delta: number, silent = false) {
    const curHabits = habitsRef.current
    const targetHabit = curHabits.find((h) => h.id === habitId)
    if (!targetHabit) return
    if (!silent) tapFeedback()
    const cur = targetHabit.logs[today] ?? 0
    const wasDone = isHabitDoneOn(targetHabit, today)
    const nextVal = Math.max(0, cur + delta)
    const nextHabits = curHabits.map((h) =>
      h.id === habitId ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h,
    )
    habitsRef.current = nextHabits
    onUpdateHabits(nextHabits)
    if (!wasDone && nextVal >= targetHabit.target) {
      triggerPop(targetHabit.id, HABIT_XP)
      if (isLinkedHabit(targetHabit)) syncLinkedResolution(targetHabit, 1)
      else onHabitComplete?.(targetHabit)
      setAutoStepsOn(false)
      setStepsModalHabit(null)
    }
  }

  function addStepsAmount(habit: Habit, delta: number) {
    addStepsAmountById(habit.id, delta)
  }

  async function toggleAutoStepSync(habit: Habit) {
    if (autoStepsOn) {
      stopAutoSteps()
      setAutoStepsOn(false)
      try { window.localStorage.removeItem('resolv:auto-steps') } catch {}
      flushPendingSteps()
      return
    }
    const ok = await startAutoSteps((delta) => {
      pendingStepsRef.current = {
        habitId: habit.id,
        delta: pendingStepsRef.current.habitId === habit.id ? pendingStepsRef.current.delta + delta : delta,
      }
      setPendingSteps(pendingStepsRef.current.delta)
      if (pendingStepsRef.current.delta >= 5) {
        flushPendingSteps()
      }
    })
    setAutoStepsOn(ok)
    if (ok) {
      try { window.localStorage.setItem('resolv:auto-steps', '1') } catch {}
    }
  }

  useEffect(() => {
    if (!autoStepsOn || isAutoStepsActive()) return
    const stepHabit = habits.find((h) => h.icon === 'steps' || /step/i.test(h.title))
    if (!stepHabit) return
    void startAutoSteps((delta) => {
      pendingStepsRef.current = {
        habitId: stepHabit.id,
        delta: pendingStepsRef.current.habitId === stepHabit.id ? pendingStepsRef.current.delta + delta : delta,
      }
      setPendingSteps(pendingStepsRef.current.delta)
      if (pendingStepsRef.current.delta >= 5) {
        flushPendingSteps()
      }
    })
  }, [autoStepsOn, habits])

  function completeHabitNow(habit: Habit) {
    tapFeedback()
    const wasDone = isHabitDoneOn(habit, today)
    const nextVal = wasDone ? 0 : habit.target
    onUpdateHabits(
      habits.map((h) => (h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: nextVal } } : h)),
    )
    if (!wasDone) {
      triggerPop(habit.id, HABIT_XP)
      if (isLinkedHabit(habit)) syncLinkedResolution(habit, 1)
      else onHabitComplete?.(habit)
    }
  }

  function finishTimer(habit: Habit, secs: number) {
    const prevSecs = habit.timerSeconds?.[today] ?? 0
    const prevFullMins = Math.floor(prevSecs / 60)
    const nextFullMins = Math.floor(secs / 60)
    const addedMins = Math.max(0, nextFullMins - prevFullMins)
    const cur = habit.logs[today] ?? 0
    const nextVal = isMinuteUnit(habit.unit) ? cur + addedMins : nextFullMins >= 1 ? habit.target : cur
    const wasDone = isHabitDoneOn(habit, today)
    onUpdateHabits(
      habits.map((h) =>
        h.id === habit.id
          ? {
              ...h,
              logs: { ...h.logs, [today]: nextVal },
              timerSeconds: { ...(h.timerSeconds ?? {}), [today]: secs },
            }
          : h,
      ),
    )
    if (!wasDone && nextVal >= habit.target) {
      triggerPop(habit.id, HABIT_XP)
      if (isLinkedHabit(habit)) syncLinkedResolution(habit, 1)
      else onHabitComplete?.(habit)
    }
    setTimerId(null)
    setTimerSecs(0)
    setTimerPaused(false)
  }

  function toggleTimer(habit: Habit) {
    if (timerId === habit.id) {
      finishTimer(habit, timerSecs)
    } else {
      setTimerId(habit.id)
      setTimerSecs(habit.timerSeconds?.[today] ?? 0)
      setTimerPaused(false)
    }
  }

  const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]
  const todayDow = new Date(`${today}T12:00:00`).getDay()

  function resetForm() {
    const firstCat = uniqueCategories[0]
    setEditHabit(null)
    setNewTitle('')
    setNewTarget('1')
    setNewUnit('')
    setNewPillar(firstCat ? pillarForTheme(firstCat.theme) : 'body')
    setNewCategoryId(firstCat?.id ?? '')
    setNewCadence('once')
    setNewOnceDate(today)
    setNewColor(firstCat ? habitColorForTheme(firstCat.theme) : STANDALONE_THEME_COLOR[appTheme])
    setNewDays([])
    setNewTime('')
    setNewResId('')
  }

  function openEditHabit(h: Habit) {
    setEditHabit(h)
    setNewTitle(h.title)
    setNewTarget(String(h.target))
    setNewUnit(h.unit)
    const cat =
      uniqueCategories.find((c) => c.id === h.categoryId) ??
      uniqueCategories.find((c) => pillarForTheme(c.theme) === h.pillar)
    setNewCategoryId(cat?.id ?? '')
    setNewPillar(cat ? pillarForTheme(cat.theme) : h.pillar)
    setNewCadence(h.cadence)
    setNewOnceDate(h.onceDate ?? today)
    setNewColor(cat ? habitColorForTheme(cat.theme) : STANDALONE_THEME_COLOR[appTheme])
    setNewDays(h.cadence === 'daily' ? ALL_DAYS : (h.daysOfWeek ?? []))
    setNewTime(h.reminderTime ?? '')
    setNewResId(h.linkedResolutionId ?? '')
    setShowAdd(true)
    setMenuId(null)
  }

  function saveHabitForm(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    const isSleep = /\bsleep\b/i.test(newTitle)
    const rawTarget = Math.max(1, Number(newTarget) || (isSleep ? 8 : 1))
    const target = isSleep ? Math.min(8, rawTarget) : rawTarget
    const area = uniqueCategories.find((c) => c.id === newCategoryId)
    const pillar = area ? pillarForTheme(area.theme) : newPillar
    const finalDays =
      newCadence === 'daily'
        ? ALL_DAYS
        : newCadence === 'weekly'
          ? newDays.length > 0
            ? [...newDays].sort((a, b) => a - b)
            : [todayDow]
          : []
    const common = {
      title: newTitle.trim(),
      target,
      unit: isSleep ? (newUnit.trim() || 'hours') : newUnit.trim(),
      pillar,
      categoryId: newCategoryId || null,
      cadence: newCadence,
      color: area ? habitColorForTheme(area.theme) : STANDALONE_THEME_COLOR[appTheme],
      daysOfWeek: finalDays,
      onceDate: newCadence === 'once' ? newOnceDate || today : null,
      reminderTime: newTime || null,
      linkedResolutionId: newResId || null,
      ...(isSleep ? { icon: 'sleep' as const } : {}),
    }
    if (editHabit) {
      onUpdateHabits(
        habits.map((h) => (h.id === editHabit.id ? { ...h, ...common } : h)),
      )
    } else {
      const flowers: Habit['flower'][] = ['daisy', 'cosmos', 'tulip', 'lavender', 'poppy', 'sunflower']
      const next: Habit = {
        id: isSleep ? 'hab-sleep' : `hab-${Date.now()}`,
        title: common.title,
        icon: isSleep ? 'sleep' : pillar === 'mind' ? 'meditation' : pillar === 'life' ? 'work' : 'fitness',
        pillar,
        categoryId: common.categoryId,
        cadence: common.cadence,
        target: common.target,
        unit: common.unit,
        color: common.color,
        xp: HABIT_XP,
        flower: flowers[habits.length % flowers.length]!,
        logs: {},
        daysOfWeek: common.daysOfWeek,
        onceDate: common.onceDate,
        reminderTime: common.reminderTime,
        linkedResolutionId: common.linkedResolutionId,
        createdAt: Date.now(),
      }
      onUpdateHabits([...habits, next])
    }
    resetForm()
    setShowAdd(false)
  }

  function addPresetHabit(preset: (typeof PRESET_HABITS)[number]) {
    if (habits.some((h) => h.title.toLowerCase() === preset.title.toLowerCase())) return
    const area =
      categories.find((c) => pillarForTheme(c.theme) === preset.pillar) ?? categories[0]
    const next: Habit = {
      id: `hab-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: preset.title,
      icon: preset.icon,
      pillar: area ? pillarForTheme(area.theme) : preset.pillar,
      categoryId: area?.id ?? null,
      cadence: 'daily',
      target: preset.target,
      unit: preset.unit,
      color: area ? habitColorForTheme(area.theme) : preset.color,
      xp: HABIT_XP,
      flower: preset.flower,
      logs: {},
      daysOfWeek: ALL_DAYS,
      createdAt: Date.now(),
    }
    onUpdateHabits([...habits, next])
  }

  return (
    <section className="bento-card bento-habits" aria-label="Daily habits">
      <div className="bento-head">
        <div>
          <h2>Habits</h2>
          <span className="bento-sub">{doneCount} of {habits.length} done</span>
        </div>
        <div className="hab-head-right">
          <div className="hab-bloom-line" aria-label={`${doneCount} of ${habits.length} bloomed`}>
            <span className="hab-bloom-stem" aria-hidden="true" />
            {habits.map((h) => {
              const done = isHabitDoneOn(h, today)
              const petal = FLOWER_COLORS[h.flower]
              return (
                <span
                  key={h.id}
                  className={`hab-node-flower ${done ? 'done' : ''}`}
                  title={`${h.title}: ${done ? 'Bloomed' : 'Bud'}`}
                >
                  {done ? (
                    <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse key={deg} cx="14" cy="5.8" rx="3.4" ry="5.2" fill={petal} stroke="rgba(43,38,34,0.16)" strokeWidth="0.6" transform={`rotate(${deg} 14 14)`} />
                      ))}
                      <circle cx="14" cy="14" r="3.6" fill="#ffd45e" stroke="#d49e2a" strokeWidth="0.7" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <circle cx="7" cy="7" r="3.5" fill="#739c64" stroke="#4d7340" strokeWidth="0.8" />
                    </svg>
                  )}
                </span>
              )
            })}
          </div>
          <button
            type="button"
            className="primary small btn-with-icon"
            onClick={() => {
              resetForm()
              setShowAdd(true)
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>New habit</span>
          </button>
        </div>
      </div>

      <div className="hab-dual-bar">
        <div className="cal-seg" role="tablist" aria-label="Habit type">
          <button type="button" className={habitFilter === 'all' ? 'active' : ''} onClick={() => setHabitFilter('all')}>
            All ({habits.length})
          </button>
          <button type="button" className={habitFilter === 'individual' ? 'active' : ''} onClick={() => setHabitFilter('individual')}>
            Individual
          </button>
          <button type="button" className={habitFilter === 'linked' ? 'active' : ''} onClick={() => setHabitFilter('linked')}>
            Resolution-linked
          </button>
        </div>
        {habits.length > 3 && (
          <div className="list-search list-search-inline">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={habitSearch}
              onChange={(e) => setHabitSearch(e.target.value)}
              placeholder="Search habits…"
              aria-label="Search habits"
            />
          </div>
        )}
      </div>

      {showAdd &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={() => {
              setShowAdd(false)
              setEditHabit(null)
            }}
          >
            <form
              className="modal habit-modal"
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveHabitForm}
            >
            <div className="modal-head">
              <h2>{editHabit ? `Edit · ${editHabit.title}` : 'Create habit'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => {
                  setShowAdd(false)
                  setEditHabit(null)
                }}
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="modal-grid">
              <label className="modal-field full">
                <span>Habit name</span>
                <input
                  type="text"
                  placeholder="e.g. Read 10 pages, Morning walk"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </label>
              <label className="modal-field">
                <span>Daily target</span>
                <input
                  type="number"
                  min={1}
                  placeholder="1"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                />
              </label>
              <label className="modal-field">
                <span>Unit (optional)</span>
                <input
                  type="text"
                  placeholder="m, pages, glasses"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                />
              </label>
              <div className="modal-field full">
                <span>Life area</span>
                <div className="hab-area-picker" role="radiogroup" aria-label="Life area">
                  {uniqueCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      data-theme={cat.theme}
                      className={`hab-area-chip ${newCategoryId === cat.id ? 'active' : ''}`}
                      onClick={() => {
                        setNewCategoryId(cat.id)
                        setNewPillar(pillarForTheme(cat.theme))
                        setNewColor(habitColorForTheme(cat.theme))
                      }}
                    >
                      <i className="hab-area-dot" />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="modal-field">
                <span>Occurrence</span>
                <AppSelect
                  value={newCadence}
                  onChange={(nextVal) => {
                    const next = nextVal as 'once' | 'daily' | 'weekly'
                    setNewCadence(next)
                    if (next === 'daily') setNewDays(ALL_DAYS)
                    else if (next === 'weekly') setNewDays((prev) => (prev.length > 0 ? prev : ALL_DAYS))
                    else {
                      setNewDays([])
                      if (!newOnceDate) setNewOnceDate(today)
                    }
                  }}
                  options={[
                    { value: 'once', label: 'One time' },
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                  ]}
                />
              </div>
              {newCadence === 'once' && (
                <div className="modal-field">
                  <span>Date (default today)</span>
                  <AppDateInput
                    value={newOnceDate || today}
                    onChange={(iso) => setNewOnceDate(iso || today)}
                    ariaLabel="One-time habit date"
                  />
                </div>
              )}
              <div className="modal-field">
                <span>Reminder time (optional)</span>
                <AppTimeInput
                  value={newTime}
                  onChange={setNewTime}
                  ariaLabel="Habit reminder time"
                />
              </div>
              <div className="modal-field">
                <span>Supports resolution</span>
                <AppSelect
                  value={newResId}
                  onChange={(v) => setNewResId(v)}
                  ariaLabel="Supports resolution"
                  options={[
                    { value: '', label: 'Individual habit (no link)' },
                    ...resolutions.map((r) => ({ value: r.id, label: r.title })),
                  ]}
                />
              </div>
              {newCadence === 'weekly' && (
                <div className="modal-field full">
                  <span>Repeat on days (all days selected by default)</span>
                  <div className="hab-days-picker" aria-label="Repeat on days">
                    {DAY_LABELS.map((lbl, idx) => {
                      const active = newDays.includes(idx)
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={active ? 'active' : ''}
                          onClick={() =>
                            setNewDays((prev) =>
                              prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort(),
                            )
                          }
                        >
                          {lbl}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              {editHabit && (
                <button
                  type="button"
                  className="ghost danger-text"
                  onClick={() => {
                    const target = editHabit
                    setShowAdd(false)
                    setEditHabit(null)
                    requestDeleteHabit(target)
                  }}
                >
                  Delete habit
                </button>
              )}
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setShowAdd(false)
                  setEditHabit(null)
                }}
              >
                Cancel
              </button>
              <button type="submit" className="primary">
                {editHabit ? 'Save changes' : 'Create habit'}
              </button>
            </div>
          </form>
        </div>,
        document.body,
      )}

      <div className="hab-grid">
        {habits
          .filter((habit) => {
            if (habit.excludedDates?.includes(today)) return false
            const q = habitSearch.trim().toLowerCase()
            if (q && !habit.title.toLowerCase().includes(q)) return false
            const isLinked = resolutions.some(
              (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
            )
            if (habitFilter === 'linked') return isLinked
            if (habitFilter === 'individual') return !isLinked
            return true
          })
          .map((habit) => {
          const val = habitValueOn(habit, today)
          const done = val >= habit.target
          const pct = Math.min(100, Math.round((val / Math.max(1, habit.target)) * 100))
          const streak = habitStreak(habit, today)
          const isTimed = isMinuteUnit(habit.unit)
          const timing = timerId === habit.id
          return (
            <div
              key={habit.id}
              className={`hab-card tone-${resolvedHabitColor(habit, categories)} ${done ? 'is-done' : ''} ${menuId === habit.id ? 'menu-open' : ''}`}
              onClick={() => {
                if (menuId) {
                  setMenuId(null)
                  return
                }
                advanceHabit(habit)
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  advanceHabit(habit)
                }
              }}
            >
              <div className="hab-card-bg" aria-hidden="true">
                {!done && pct > 0 && (
                  <div className="hab-liquid" style={{ height: `${Math.max(24, pct * 0.72)}%` }}>
                    <svg viewBox="0 0 200 24" preserveAspectRatio="none" className="hab-wave">
                      <path d="M0 12 Q 25 2 50 12 T 100 12 T 150 12 T 200 12 L 200 24 L 0 24 Z" fill="currentColor" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="hab-top">
                <button
                  type="button"
                  className={`hab-circle ${done ? 'checked' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    completeHabitNow(habit)
                  }}
                  aria-label={done ? `Uncheck ${habit.title}` : `Complete ${habit.title}`}
                >
                  {done ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    <HabitSvgIcon icon={habit.icon} />
                  )}
                </button>

                {streak > 0 && (
                  <span className="hab-streak" title={`${streak} day streak`}>
                    <StreakFlame streak={streak} size={15} /> {streak}
                    {habit.cadence === 'weekly' ? 'w' : ''}
                  </span>
                )}

                <div className="hab-actions" onClick={(e) => e.stopPropagation()}>
                  {isTimed && !done && (
                    <button
                      type="button"
                      className={`hab-play ${timing ? 'active' : ''}`}
                      onClick={() => toggleTimer(habit)}
                      title={timing ? 'Stop & save time' : 'Start timer'}
                      aria-label={timing ? 'Stop timer' : 'Start timer'}
                    >
                      {timing ? '■' : '▶'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="hab-edit-btn"
                    onClick={() => openEditHabit(habit)}
                    title={`Edit ${habit.title}`}
                    aria-label={`Edit ${habit.title}`}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="hab-more"
                    onClick={(e) => {
                      if (menuId === habit.id) {
                        setMenuId(null)
                        return
                      }
                      const rect = e.currentTarget.getBoundingClientRect()
                      setMenuAnchor({ x: rect.right, y: rect.bottom })
                      setMenuId(habit.id)
                    }}
                    aria-label="Habit options"
                    aria-expanded={menuId === habit.id}
                  >
                    ···
                  </button>
                </div>
              </div>

              {xpPop?.id === habit.id && (
                <span className="hab-xp-pop">+{xpPop.xp} XP</span>
              )}

              <div className="hab-bottom">
                <div className="hab-meta">
                  <strong>{habit.title}</strong>
                  <small>
                    {timing
                      ? `${Math.floor(timerSecs / 60)}:${String(timerSecs % 60).padStart(2, '0')} running`
                      : isMinuteUnit(habit.unit) && (habit.timerSeconds?.[today] ?? 0) % 60 > 0
                        ? `${formatHabitValue(habit, val)} (+${(habit.timerSeconds?.[today] ?? 0) % 60}s)`
                        : formatHabitValue(habit, val)}
                  </small>
                  {(() => {
                    const res = resolutions.find(
                      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
                    )
                    return res ? <span className="hab-res-link">🎯 {res.title}</span> : null
                  })()}
                  <span className="hab-sched-badge" title={habitScheduleText(habit)}>
                    {habitScheduleText(habit)}
                    {habit.reminderTime ? ` · ${habit.reminderTime}` : ''}
                  </span>
                </div>
                <CardFlower flower={habit.flower} progress={pct / 100} />
              </div>
            </div>
          )
        })}
      </div>

      {timerHabit &&
        (() => {
          const totalSecs = isMinuteUnit(timerHabit.unit) ? Math.max(1, timerHabit.target) * 60 : 0
          const remaining = Math.max(0, totalSecs - timerSecs)
          const shown = totalSecs > 0 ? remaining : timerSecs
          const mm = Math.floor(shown / 60)
          const ss = shown % 60
          const donePct = totalSecs > 0 ? Math.min(100, Math.round((timerSecs / totalSecs) * 100)) : 0
          const sceneKind = timerSceneKind(timerHabit)
          const tone = HABIT_TONE_VARS[resolvedHabitColor(timerHabit, categories)]
          return createPortal(
            <div className="focus-pop" role="dialog" aria-modal="true" aria-label={`${timerHabit.title} timer`}>
              <div
                className={`focus-card ${timerPaused ? 'is-paused' : ''}`}
                style={{
                  ['--tone' as string]: tone.tone,
                  ['--tone-soft' as string]: tone.soft,
                  ['--tone-deep' as string]: tone.deep,
                  ['--tone-light' as string]: tone.light,
                }}
              >
                <div className="focus-head">
                  <div>
                    <span className="focus-eyebrow">{timerPaused ? 'Paused' : 'In session'}</span>
                    <h2>{timerHabit.title}</h2>
                  </div>
                  <span className="focus-target">
                    Goal · {Math.max(1, timerHabit.target)} {timerHabit.unit || 'min'}
                  </span>
                </div>
                <div className="focus-stage">
                  <TimerScene kind={sceneKind} pct={donePct} />
                </div>
                <div className="focus-time" aria-live="polite">
                  {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
                </div>
                <small className="focus-note">
                  {timerPaused
                    ? 'Timer is paused. Resume when you are ready.'
                    : totalSecs > 0
                      ? `${donePct}% complete · ${Math.floor(timerSecs / 60)} min logged this session`
                      : 'Timer running'}
                </small>
                <div className="focus-actions">
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => setTimerPaused((v) => !v)}
                  >
                    {timerPaused ? '▶ Resume' : '❚❚ Pause'}
                  </button>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => finishTimer(timerHabit, timerSecs)}
                  >
                    ✓ Finish &amp; save
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        })()}

      {stepsModalHabit &&
        createPortal(
          <div className="modal-backdrop" onClick={() => { flushPendingSteps(); setStepsModalHabit(null) }}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Log steps · {stepsModalHabit.title}</h2>
              <button type="button" className="modal-close-btn" onClick={() => { flushPendingSteps(); setStepsModalHabit(null) }} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="muted">
              Today: <strong>{((habits.find((h) => h.id === stepsModalHabit.id)?.logs[today] ?? 0) + pendingSteps).toLocaleString()}</strong> / {stepsModalHabit.target.toLocaleString()} steps
            </p>
            <div className="goal-steppers">
              {[500, 2000, 5000, 10000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => addStepsAmount(stepsModalHabit, amt)}
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
            </div>
            <div className="task-quick-add" style={{ marginTop: 8 }}>
              <input
                type="number"
                min={1}
                placeholder="Custom steps (e.g. 10000, 20000)"
                value={customSteps}
                onChange={(e) => setCustomSteps(e.target.value)}
              />
              <button
                type="button"
                className="primary small"
                onClick={() => {
                  const n = Number(customSteps)
                  if (Number.isFinite(n) && n > 0) {
                    addStepsAmount(stepsModalHabit, n)
                    setCustomSteps('')
                  }
                }}
              >
                Add
              </button>
            </div>
            {isMotionSupported() && (
              <button
                type="button"
                className={autoStepsOn ? 'primary small' : 'ghost small'}
                onClick={() => void toggleAutoStepSync(stepsModalHabit)}
                style={{ marginTop: 10 }}
              >
                {autoStepsOn ? '● Auto-tracking steps (tap to stop)' : 'Auto-track steps from device sensor'}
              </button>
            )}
          </div>
        </div>,
        document.body,
      )}

      {menuId && (() => {
        const habit = habits.find((h) => h.id === menuId)
        if (!habit) return null
        const done = isHabitDoneOn(habit, today)
        const val = habitValueOn(habit, today)
        const menuWidth = 204
        const left = Math.max(8, Math.min(menuAnchor.x - menuWidth, window.innerWidth - menuWidth - 8))
        const estH = 220
        const top =
          window.innerHeight - menuAnchor.y < estH + 16 && menuAnchor.y > estH
            ? Math.max(8, menuAnchor.y - estH - 8)
            : Math.max(8, Math.min(menuAnchor.y + 6, window.innerHeight - estH - 8))
        return createPortal(
          <div
            className="card-action-menu"
            role="menu"
            style={{ left, top, width: menuWidth }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                completeHabitNow(habit)
                setMenuId(null)
              }}
            >
              {done ? '↺ Reset today' : '✓ Mark done'}
            </button>
            {!done && val > 0 && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onUpdateHabits(
                    habits.map((h) =>
                      h.id === habit.id ? { ...h, logs: { ...h.logs, [today]: 0 } } : h,
                    ),
                  )
                  setMenuId(null)
                }}
              >
                ↺ Reset progress
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => openEditHabit(habit)}
            >
              ✎ Edit habit
            </button>
            {resolutions.length > 0 && (
              <div className="hab-menu-link">
                <span>Supports resolution</span>
                <AppSelect
                  className="hab-menu-select"
                  value={
                    resolutions.find(
                      (r) => r.id === habit.linkedResolutionId || r.linkedHabitId === habit.id,
                    )?.id ?? ''
                  }
                  onChange={(v) => {
                    const nextResId = v || null
                    onUpdateHabits(
                      habits.map((h) =>
                        h.id === habit.id ? { ...h, linkedResolutionId: nextResId } : h,
                      ),
                    )
                    setMenuId(null)
                  }}
                  options={[
                    { value: '', label: 'Individual habit' },
                    ...resolutions.map((r) => ({ value: r.id, label: r.title })),
                  ]}
                />
              </div>
            )}
            <button
              type="button"
              role="menuitem"
              className="danger-text"
              onClick={() => {
                setMenuId(null)
                requestDeleteHabit(habit)
              }}
            >
              🗑 Delete habit
            </button>
          </div>,
          document.body,
        )
      })()}

      {deleteConfirmHabit &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setDeleteConfirmHabit(null)}>
            <div className="modal delete-recur-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h2>Delete recurring habit?</h2>
                <button type="button" className="modal-close-btn" onClick={() => setDeleteConfirmHabit(null)} aria-label="Close">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="muted">
                <strong>{deleteConfirmHabit.title}</strong> repeats {deleteConfirmHabit.cadence === 'weekly' ? 'weekly' : 'daily'}. Remove only today&apos;s occurrence or delete all recurring occurrences?
              </p>
              <div className="delete-recur-actions">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    onUpdateHabits(
                      habits.map((h) =>
                        h.id === deleteConfirmHabit.id
                          ? { ...h, excludedDates: [...(h.excludedDates ?? []), today] }
                          : h,
                      ),
                    )
                    setDeleteConfirmHabit(null)
                  }}
                >
                  Delete only today
                </button>
                <button
                  type="button"
                  className="primary danger-btn"
                  onClick={() => {
                    onUpdateHabits(habits.filter((h) => h.id !== deleteConfirmHabit.id))
                    setDeleteConfirmHabit(null)
                  }}
                >
                  Delete all recurring
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  )
}

export function LibraryCard({
  books,
  readingGoal,
  categories = [],
}: {
  books: Book[]
  readingGoal: number
  categories?: Category[]
}) {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const reading = books.filter((b) => b.status === 'reading').slice(0, 2)
  const finished = books.filter((b) => b.status === 'finished')
  const year = new Date().getFullYear()
  const goalPct = Math.min(100, Math.round((finished.length / Math.max(1, readingGoal)) * 100))
  const areaThemeFor = (b: Book) => categories.find((c) => c.id === b.categoryId)?.theme ?? null

  return (
    <section className="bento-card bento-library" aria-label="Library">
      <div className="bento-head light-ink">
        <div>
          <h2>Library</h2>
          <span className="bento-sub">{finished.length} finished this year</span>
        </div>
        <div className="lib-head-actions">
          <button
            type="button"
            className="lib-action-btn is-add"
            onClick={() => navigate('/library')}
            aria-label="Add book"
            title="Add book in Library"
          >
            <span aria-hidden="true">+</span> Add book
          </button>
          <button
            type="button"
            className="lib-action-btn"
            onClick={() => navigate('/library')}
            aria-label="Open Library"
            title="Open Library"
          >
            Open <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      <div className="shelf-stage">
        <div className="shelf-row">
          <div className="shelf-reading">
            {reading.length === 0 ? (
              <button type="button" className="shelf-empty-btn" onClick={() => navigate('/library')}>
                + Add a book you&apos;re reading
              </button>
            ) : (
              reading.map((b) => {
                const theme = bookCoverTheme(b.title, b.author, areaThemeFor(b))
                const kindClass = b.kind === 'video' ? 'is-video' : b.kind === 'article' ? 'is-article' : ''
                return (
                <div
                  key={b.id}
                  className="shelf-book-cover"
                  onClick={() => setSelectedBook(b)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedBook(b)
                    }
                  }}
                >
                  <div className={`book-cover-box ${kindClass}`} style={{ background: theme.bg, color: theme.fg }}>
                    {b.kind === 'video' ? (
                      <span className="book-video-play" aria-hidden="true">▶</span>
                    ) : b.kind === 'article' ? (
                      <span className="book-article-mast" aria-hidden="true">ARTICLE</span>
                    ) : (
                      <span className="book-ribbon" />
                    )}
                    <svg className="book-cover-art" viewBox="0 0 78 108" aria-hidden="true">
                      {theme.motif === 'waves' && (
                        <>
                          <path d="M0 64 Q22 52 44 62 T78 58 L78 108 L0 108 Z" fill={theme.accent} opacity="0.35" />
                          <path d="M0 78 Q24 68 48 78 T78 74 L78 108 L0 108 Z" fill={theme.accent} opacity="0.55" />
                        </>
                      )}
                      {theme.motif === 'sun' && (
                        <>
                          <circle cx="39" cy="70" r="20" fill={theme.accent} opacity="0.48" />
                          <line x1="14" y1="74" x2="64" y2="74" stroke={theme.accent} strokeWidth="2.2" opacity="0.6" />
                        </>
                      )}
                      {theme.motif === 'leaves' && (
                        <>
                          <ellipse cx="26" cy="76" rx="14" ry="7" fill={theme.accent} opacity="0.38" transform="rotate(-35 26 76)" />
                          <ellipse cx="50" cy="68" rx="15" ry="7" fill={theme.accent} opacity="0.48" transform="rotate(30 50 68)" />
                        </>
                      )}
                      {theme.motif === 'arches' && (
                        <>
                          <path d="M18 108 V68 A21 21 0 0 1 60 68 V108" fill="none" stroke={theme.accent} strokeWidth="5" opacity="0.5" />
                          <path d="M28 108 V72 A11 11 0 0 1 50 72 V108" fill="none" stroke={theme.accent} strokeWidth="4" opacity="0.7" />
                        </>
                      )}
                      {theme.motif === 'diamonds' && (
                        <>
                          <polygon points="39,58 55,78 39,98 23,78" fill="none" stroke={theme.accent} strokeWidth="2.5" opacity="0.6" />
                          <polygon points="39,66 47,78 39,90 31,78" fill={theme.accent} opacity="0.38" />
                        </>
                      )}
                      {theme.motif === 'constellation' && (
                        <>
                          <polyline points="18,86 34,70 50,78 62,62" fill="none" stroke={theme.accent} strokeWidth="1.6" opacity="0.55" />
                          <circle cx="18" cy="86" r="2.5" fill={theme.accent} opacity="0.85" />
                          <circle cx="34" cy="70" r="2.8" fill={theme.accent} opacity="0.85" />
                          <circle cx="50" cy="78" r="2.2" fill={theme.accent} opacity="0.85" />
                          <circle cx="62" cy="62" r="3" fill={theme.accent} opacity="0.85" />
                        </>
                      )}
                      {theme.motif === 'botanical' && (
                        <>
                          <path d="M39 106 Q38 80 42 58" fill="none" stroke={theme.accent} strokeWidth="2" opacity="0.7" />
                          <ellipse cx="30" cy="80" rx="9" ry="4.5" fill={theme.accent} opacity="0.45" transform="rotate(-28 30 80)" />
                          <ellipse cx="48" cy="72" rx="9" ry="4.5" fill={theme.accent} opacity="0.45" transform="rotate(28 48 72)" />
                        </>
                      )}
                      {(theme.motif === 'stars' || theme.motif === 'horizon' || theme.motif === 'stripes' || theme.motif === 'grid' || theme.motif === 'minimal') && (
                        <>
                          <rect x="0" y="68" width="78" height="40" fill={theme.accent} opacity="0.24" />
                          <circle cx="56" cy="84" r="10" fill={theme.accent} opacity="0.42" />
                        </>
                      )}
                    </svg>
                    <div className="book-cover-text">
                      <strong title={b.title}>{b.title}</strong>
                      <small title={b.author}>{b.author}</small>
                    </div>
                  </div>
                  <div className="book-cover-meta">
                    <strong title={b.title}>{b.title}</strong>
                    <small>Page {b.currentPage} of {b.totalPages}</small>
                    <span className="book-pct-pill">{Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100)}%</span>
                  </div>
                </div>
                )
              })
            )}
          </div>

          <div className="shelf-right-cluster">
            <div className="shelf-spines">
              {finished.slice(0, 6).map((b, i) => {
                const theme = bookCoverTheme(b.title, b.author, areaThemeFor(b))
                return (
                <div
                  key={b.id}
                  className="book-spine"
                  style={{ background: theme.bg, color: theme.fg, height: `${94 + (i % 3) * 10}px` }}
                  title={`${b.title} — ${b.author}`}
                  onClick={() => setSelectedBook(b)}
                >
                  <i className="spine-band top" style={{ background: theme.accent }} />
                  <span>{b.title}</span>
                  <i className="spine-band bot" style={{ background: theme.accent }} />
                </div>
                )
              })}
            </div>
            {/* Potted plant sitting flush on the top shelf with swaying leaves */}
            <svg className="shelf-plant-svg" width="38" height="48" viewBox="0 0 38 48" aria-hidden="true">
              <path d="M10 30 L28 30 L25 46 L13 46 Z" fill="#eae0d2" />
              <path className="lib-leaf l1" d="M19 30 C16 20 8 18 6 12 C12 12 18 18 19 26 Z" fill="#5da65e" />
              <path className="lib-leaf l2" d="M19 30 C22 18 30 16 32 10 C26 11 20 18 19 26 Z" fill="#70ba71" />
              <path className="lib-leaf l3" d="M19 28 C18 16 19 10 19 6 C23 11 22 20 19 28 Z" fill="#4f9351" />
            </svg>
          </div>
        </div>
        <div className="wooden-plank" />

        <div className="shelf-row bottom">
          <div className="shelf-spines">
            {finished.slice(6, 16).map((b, i) => {
              const theme = bookCoverTheme(b.title, b.author, areaThemeFor(b))
              return (
              <div
                key={b.id}
                className="book-spine"
                style={{ background: theme.bg, color: theme.fg, height: `${88 + (i % 4) * 8}px` }}
                title={`${b.title} — ${b.author}`}
                onClick={() => setSelectedBook(b)}
              >
                <i className="spine-band top" style={{ background: theme.accent }} />
                <span>{b.title}</span>
                <i className="spine-band bot" style={{ background: theme.accent }} />
              </div>
              )
            })}
          </div>
          <div className="shelf-decor">
            <div className="shelf-frame" title={`${finished.length} of ${readingGoal} books in ${year}`}>
              <svg width="42" height="42" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="17" fill="none" stroke="rgba(43,38,34,0.12)" strokeWidth="4" />
                <circle
                  cx="22"
                  cy="22"
                  r="17"
                  fill="none"
                  stroke="#b4532a"
                  strokeWidth="4"
                  strokeDasharray={`${(goalPct / 100) * 106.8} 106.8`}
                  transform="rotate(-90 22 22)"
                  strokeLinecap="round"
                />
                <text x="22" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2b2622">
                  {finished.length}
                </text>
              </svg>
              <small>of {readingGoal} in {year}</small>
            </div>
            {/* Candle sitting flush on plank with swaying flame */}
            <svg className="shelf-candle-svg" width="24" height="40" viewBox="0 0 24 40" aria-hidden="true">
              <ellipse className="lib-candle-glow" cx="12" cy="10" rx="5.5" ry="7.5" fill="#ffd97d" opacity="0.35" />
              <path className="lib-candle-flame" d="M12 4 C14 8 14.5 11 12 13 C9.5 11 10 8 12 4 Z" fill="#ffb732" />
              <rect x="7" y="14" width="10" height="26" rx="2" fill="#f5eee4" />
              <rect x="7" y="19" width="10" height="4" fill="#d96b52" />
            </svg>
            {/* Natural curled seated cat silhouette (solid fills so WebView never drops gradients) */}
            <svg className="shelf-cat-svg" width="42" height="44" viewBox="0 0 42 44" aria-hidden="true">
              <path
                className="lib-cat-tail"
                d="M28 39 C36 39, 39 33, 36 27 C34 23, 37 20, 39 22"
                fill="none"
                stroke="#3b334a"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M11 42 C9 35, 10 26, 14 21 C15 19, 23 19, 25 22 C29 27, 30 35, 28 42 Z"
                fill="#3b334a"
                stroke="rgba(255, 244, 224, 0.3)"
                strokeWidth="0.8"
              />
              <ellipse cx="15" cy="41.5" rx="3.2" ry="1.8" fill="#554b66" />
              <ellipse cx="22" cy="41.5" rx="3.2" ry="1.8" fill="#554b66" />
              <path d="M16 25 Q18.5 31 21 25" fill="none" stroke="rgba(255,244,224,0.22)" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx="18.5" cy="15.5" r="6.6" fill="#3b334a" stroke="rgba(255, 244, 224, 0.3)" strokeWidth="0.8" />
              <path className="lib-cat-ear l" d="M13.2 12 L11.5 5.2 L16.8 9.6 Z" fill="#3f374f" />
              <path d="M13.5 10.8 L12.5 6.8 L15.8 9.5 Z" fill="#c98895" opacity="0.7" />
              <path className="lib-cat-ear r" d="M23.8 12 L25.5 5.2 L20.2 9.6 Z" fill="#3f374f" />
              <path d="M23.5 10.8 L24.5 6.8 L21.2 9.5 Z" fill="#c98895" opacity="0.7" />
              <ellipse className="lib-cat-eye" cx="16.2" cy="15" rx="1.25" ry="1.45" fill="#ffd970" />
              <ellipse className="lib-cat-eye" cx="20.8" cy="15" rx="1.25" ry="1.45" fill="#ffd970" />
              <polygon points="18.5,17.8 17.7,16.8 19.3,16.8" fill="#e59aa8" />
              <path d="M13 17.2 L9.5 16.5 M13 18.2 L9.5 18.5 M24 17.2 L27.5 16.5 M24 18.2 L27.5 18.5" stroke="rgba(255,244,224,0.4)" strokeWidth="0.7" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div className="wooden-plank" />
      </div>

      {selectedBook &&
        (() => {
          const theme = bookCoverTheme(selectedBook.title, selectedBook.author)
          const total = Math.max(1, selectedBook.totalPages)
          const pct =
            selectedBook.status === 'finished'
              ? 100
              : Math.min(100, Math.round((selectedBook.currentPage / total) * 100))
          const pagesLeft = Math.max(0, total - selectedBook.currentPage)
          const statusLabel =
            selectedBook.status === 'finished'
              ? 'Finished'
              : selectedBook.status === 'reading'
                ? 'Currently reading'
                : 'Want to read'
          return createPortal(
            <div className="modal-backdrop book-snap-pop" onClick={() => setSelectedBook(null)}>
              <div
                className="modal book-snap-card"
                role="dialog"
                aria-modal="true"
                aria-label={`${selectedBook.title} snapshot`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-head">
                  <span className="book-snap-status">{statusLabel}</span>
                  <button
                    type="button"
                    className="modal-close-btn"
                    onClick={() => setSelectedBook(null)}
                    aria-label="Close"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="book-snap-hero">
                  <div className="book-cover-box book-snap-cover" style={{ background: theme.bg, color: theme.fg }}>
                    <span className="book-ribbon" />
                    <div className="book-cover-text">
                      <strong>{selectedBook.title}</strong>
                      <small>{selectedBook.author}</small>
                    </div>
                  </div>
                  <div className="book-snap-info">
                    <h3>{selectedBook.title}</h3>
                    <p className="muted">by {selectedBook.author || 'Unknown author'}</p>
                    <div className="book-snap-progress">
                      <div className="bar">
                        <i style={{ width: `${pct}%`, background: theme.bg }} />
                      </div>
                      <div className="book-snap-stats">
                        <span>
                          <strong>{selectedBook.status === 'finished' ? total : selectedBook.currentPage}</strong> / {total} pages
                        </span>
                        <span><strong>{pct}%</strong></span>
                      </div>
                      {selectedBook.status !== 'finished' && (
                        <small className="muted">{pagesLeft} pages left to finish</small>
                      )}
                    </div>
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="ghost" onClick={() => setSelectedBook(null)}>
                    Close
                  </button>
                  {selectedBook.url && (
                    <a
                      href={selectedBook.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ghost"
                    >
                      Open link ↗
                    </a>
                  )}
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      setSelectedBook(null)
                      navigate('/library')
                    }}
                  >
                    Open in Library ↗
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        })()}
    </section>
  )
}

export function SleepCard({
  sleepLogs,
  today,
  onSetSleep,
  todayHours,
}: {
  sleepLogs: Record<string, number>
  today: string
  onSetSleep: (hours: number) => void
  todayHours?: number
}) {
  const arcRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const hours = todayHours ?? sleepLogs[today] ?? 0
  const clamped = Math.max(0, Math.min(8, hours))
  const angle = Math.PI - (clamped / 8) * Math.PI // PI (left, 0h) to 0 (right, 8h max)
  const cx = 120
  const cy = 112
  const r = 82
  const mx = cx + r * Math.cos(angle)
  const my = cy - r * Math.sin(angle)

  function updateFromPointer(clientX: number, clientY: number) {
    const svg = arcRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * 240
    const y = ((clientY - rect.top) / rect.height) * 140
    const rad = Math.atan2(cy - y, x - cx)
    const bounded = Math.max(0, Math.min(Math.PI, rad < 0 ? (x < cx ? Math.PI : 0) : rad))
    const nextHours = Math.round(((Math.PI - bounded) / Math.PI) * 8 * 2) / 2
    onSetSleep(nextHours)
  }

  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = addDaysISO(today, i - 6)
    const dt = new Date(`${d}T12:00:00`)
    const label = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dt.getDay()]!
    const h = d === today ? hours : (sleepLogs[d] ?? 7.5)
    return { d, label, h, isToday: d === today }
  })

  const status = clamped >= 7.5 ? 'Well rested' : clamped >= 6 ? 'Okay rest' : 'Short night'

  return (
    <section className="bento-card bento-sleep" data-tour="sleep" aria-label="Sleep tracker">
      <div className="bento-head light-ink">
        <h2>Sleep</h2>
        <span className="sleep-status">{status} ·</span>
      </div>

      <svg
        ref={arcRef}
        className="sleep-arc"
        viewBox="0 0 240 140"
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromPointer(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (dragging.current) updateFromPointer(e.clientX, e.clientY)
        }}
        onPointerUp={() => {
          dragging.current = false
        }}
      >
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${mx.toFixed(1)} ${my.toFixed(1)}`}
          fill="none"
          stroke="url(#sleepGrad)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="sleepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9d86e8" />
            <stop offset="100%" stopColor="#f3d4b2" />
          </linearGradient>
        </defs>
        {[[28, 22], [54, 42], [96, 18], [148, 26], [192, 19], [216, 48]].map(([sx, sy], idx) => (
          <circle key={idx} cx={sx} cy={sy} r={idx % 2 === 0 ? 1.4 : 1} fill="#fff" className="sleep-star" style={{ animationDelay: `${-idx * 0.6}s` }} />
        ))}
        <circle cx={mx} cy={my} r="13" fill="#f3f4f8" style={{ cursor: 'grab' }} />
        <circle cx={mx - 3} cy={my - 3} r="2.5" fill="#d5d8e2" />
        <circle cx={mx + 4} cy={my + 2} r="1.8" fill="#d5d8e2" />
        <text x={cx} y="92" textAnchor="middle" fill="#ffffff" fontSize="34" fontFamily="var(--display)">
          {clamped}h
        </text>
        <text x={cx} y="114" textAnchor="middle" fill="rgba(255,255,255,0.72)" fontSize="11">
          Drag the moon
        </text>
      </svg>

      <div className="sleep-week">
        {days.map((item) => (
          <div key={item.d} className={`sleep-day ${item.isToday ? 'today' : ''}`}>
            <div className="sleep-pill">
              <i style={{ height: `${Math.min(100, (item.h / 8) * 100)}%` }} />
            </div>
            <small>{item.label}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

export function OrchardCard({
  level,
  streak,
  freezes,
  todayXp,
}: {
  level: LevelInfo
  streak: number
  freezes: number
  todayXp: number
}) {
  const stage = orchardStageName(level.level)
  const nextStage = nextOrchardStageName(level.level)
  const blossomCount = Math.min(28, 6 + level.level * 2)
  const [shakeCount, setShakeCount] = useState(0)
  const [shaking, setShaking] = useState(false)

  function shakeTree() {
    setShakeCount((c) => c + 1)
    setShaking(true)
    window.setTimeout(() => setShaking(false), 1500)
  }

  return (
    <section
      className={`bento-card bento-orchard ${shaking ? 'is-shaking' : ''}`}
      aria-label="Orchard"
      onClick={shakeTree}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          shakeTree()
        }
      }}
      title="Tap the banyan tree to shake leaves & blossoms"
    >
      <div className="bento-head">
        <div>
          <h2>{stage}</h2>
          <span className="bento-sub">Level {level.level}, {level.toNext} XP until {nextStage}</span>
        </div>
        <div className="orchard-pills">
          <span className="orchard-streak"><StreakFlame streak={streak} size={14} /> {streak}</span>
          <span>❄️ {freezes}</span>
        </div>
      </div>

      <svg className="orchard-tree" viewBox="0 0 280 215" aria-hidden="true">
        <defs>
          <radialGradient id="orchardLawn" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5d9c5a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8dbb88" stopOpacity="0.08" />
          </radialGradient>
          <linearGradient id="banyanBark" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3d2517" />
            <stop offset="35%" stopColor="#6e4830" />
            <stop offset="68%" stopColor="#875c40" />
            <stop offset="100%" stopColor="#3b2315" />
          </linearGradient>
          <linearGradient id="canopyDeep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4c8c53" />
            <stop offset="100%" stopColor="#2f6637" />
          </linearGradient>
          <linearGradient id="canopyMid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#66ae6c" />
            <stop offset="100%" stopColor="#3f7c46" />
          </linearGradient>
          <linearGradient id="canopySun" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#85cb85" />
            <stop offset="100%" stopColor="#569b5b" />
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="197" rx="112" ry="13" fill="url(#orchardLawn)" />

        {/* Banyan gnarled trunk & spreading buttress roots */}
        <path
          d="M106 197 C118 184 124 162 122 130 C119 112 100 98 74 88 L82 81 C106 90 124 102 132 115 C136 98 139 82 139 68 L148 68 C148 84 151 100 156 115 C166 101 184 89 208 81 L215 88 C189 99 170 112 166 130 C164 162 170 184 182 197 C168 193 158 190 144 195 C130 190 120 193 106 197 Z"
          fill="url(#banyanBark)"
        />
        {/* Bark grain highlights */}
        <path d="M134 190 C135 162 135 135 139 98" fill="none" stroke="#9e7252" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M150 188 C149 160 150 132 146 96" fill="none" stroke="#2d1a0f" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
        {/* Hanging Banyan aerial prop roots */}
        <g className="orchard-roots">
          <path d="M84 91 C82 126 80 162 82 194" fill="none" stroke="#62402a" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M101 102 C100 133 99 165 100 195" fill="none" stroke="#7a5238" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M185 101 C187 133 189 164 187 194" fill="none" stroke="#62402a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M203 91 C205 126 206 162 204 193" fill="none" stroke="#7a5238" strokeWidth="2.3" strokeLinecap="round" />
        </g>

        {/* Swaying multi-layered Banyan foliage canopy */}
        <g className="orchard-canopy">
          <path
            d="M38 108 C24 88 40 62 66 64 C74 38 106 28 128 38 C146 18 182 22 196 44 C222 40 244 60 236 84 C252 98 242 120 218 118 C200 128 174 124 160 114 C144 124 118 124 102 114 C82 124 52 124 38 108 Z"
            fill="url(#canopyDeep)"
          />
          <path
            d="M52 98 C44 80 60 60 82 62 C92 40 120 34 140 42 C158 28 188 32 200 52 C222 50 234 68 224 86 C210 102 186 104 168 96 C152 106 126 106 110 96 C92 106 64 106 52 98 Z"
            fill="url(#canopyMid)"
          />
          <path
            d="M74 84 C70 68 88 52 108 56 C120 40 148 38 164 50 C184 46 204 60 200 76 C186 90 160 90 144 82 C126 92 92 92 74 84 Z"
            fill="url(#canopySun)"
            opacity="0.9"
          />

          {/* Banyan / cherry blossom clusters */}
          {Array.from({ length: blossomCount }).map((_, i) => {
            const bx = 62 + ((i * 41) % 156)
            const by = 38 + ((i * 23) % 56)
            const s = 0.65 + (i % 3) * 0.16
            return (
              <g key={i} transform={`translate(${bx} ${by}) scale(${s})`} className="orchard-blossom" style={{ animationDelay: `${-(i * 0.4)}s` }}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-4.5" rx="2.7" ry="4.2" fill={i % 2 === 0 ? '#f8bfd0' : '#ffe6ee'} transform={`rotate(${deg})`} />
                ))}
                <circle r="2.1" fill="#ffd66b" />
              </g>
            )
          })}
        </g>

        {/* Shedding leaves & falling blossom petals */}
        <ellipse className="orchard-leaf l1" cx="76" cy="118" rx="4.4" ry="2.3" fill="#5da65e" />
        <ellipse className="orchard-leaf l2" cx="192" cy="122" rx="4" ry="2.1" fill="#4f9156" />
        <ellipse className="orchard-leaf l3" cx="132" cy="112" rx="4.2" ry="2.2" fill="#68b069" />
        <ellipse className="orchard-petal p1" cx="98" cy="124" rx="3.4" ry="2" fill="#f7bdd0" />
        <ellipse className="orchard-petal p2" cx="176" cy="130" rx="3.1" ry="1.9" fill="#ffe2ec" />
        <ellipse className="orchard-petal p3" cx="136" cy="118" rx="3" ry="1.7" fill="#f8bfd0" />
        {shakeCount > 0 && (
          <g key={shakeCount} className="orchard-burst">
            {[
              [84, 96, '#5da65e', -22, 76],
              [118, 86, '#f8bfd0', -10, 84],
              [158, 92, '#70ba71', 2, 88],
              [188, 98, '#ffe2ec', 24, 78],
              [136, 102, '#4f9156', 14, 82],
              [104, 106, '#ffd66b', -18, 74],
            ].map(([cx, cy, fill, dx, dy], idx) => (
              <ellipse
                key={idx}
                className="orchard-burst-leaf"
                cx={cx as number}
                cy={cy as number}
                rx="4.5"
                ry="2.4"
                fill={fill as string}
                style={{
                  animationDelay: `${idx * 0.08}s`,
                  ['--dx' as string]: `${dx}px`,
                  ['--dy' as string]: `${dy}px`,
                }}
              />
            ))}
          </g>
        )}
      </svg>

      <div className="orchard-xp">
        <div className="bar">
          <i style={{ width: `${level.percent}%`, background: '#4e8a55' }} />
        </div>
        <div className="orchard-xp-meta">
          <small>{level.xp - level.base} of {level.next - level.base} XP</small>
          <small>{todayXp} earned today</small>
        </div>
      </div>
    </section>
  )
}

export function BreatheCard({
  onCompleteSession,
}: {
  onCompleteSession: (minutes: number) => void
}) {
  const [minutes, setMinutes] = useState(1)
  const [active, setActive] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(60)

  useEffect(() => {
    if (!active) return
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setActive(false)
          onCompleteSession(minutes)
          return minutes * 60
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [active, minutes, onCompleteSession])

  const phase = active ? (secondsLeft % 8 < 4 ? 'Inhale' : 'Exhale') : 'Begin'

  return (
    <section className="bento-card bento-breathe" aria-label="Breathe">
      <div className="bento-head">
        <h2>Breathe</h2>
        <span className="bento-sub">A minute is enough</span>
      </div>

      <button
        type="button"
        className={`breathe-lotus ${active ? 'running' : ''}`}
        onClick={() => {
          if (active) {
            setActive(false)
            setSecondsLeft(minutes * 60)
          } else {
            setSecondsLeft(minutes * 60)
            setActive(true)
          }
        }}
      >
        <span className="lotus-ring r1" />
        <span className="lotus-ring r2" />
        <span className="lotus-ring r3" />
        <span className="lotus-label">
          {phase}
          {active && <small>{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</small>}
        </span>
      </button>

      <div className="breathe-durations">
        {[1, 3, 5, 10].map((m) => (
          <button
            key={m}
            type="button"
            className={minutes === m ? 'active' : ''}
            onClick={() => {
              setMinutes(m)
              setActive(false)
              setSecondsLeft(m * 60)
            }}
          >
            {m} min
          </button>
        ))}
      </div>
    </section>
  )
}

const THEME_RING_COLORS: Record<string, string> = {
  education: '#b4532a',
  health: '#c9425c',
  fitness: '#d96a24',
  finance: '#b98a12',
  career: '#2e73b3',
  mind: '#7355ad',
  creative: '#b9428b',
  social: '#238d7c',
  other: '#5f7086',
}

export function LifeBalanceCard({
  workspace,
  today,
  categories = [],
  resolutions = [],
  steps = [],
}: {
  workspace: WorkspaceData
  today: string
  categories?: Category[]
  resolutions?: Resolution[]
  steps?: Step[]
}) {
  const [focusKey, setFocusKey] = useState<string | null>(null)
  const items = useMemo(() => {
    const areaItems: Array<{ key: string; label: string; color: string; pct: number; detail: string }> = []
    for (const cat of categories) {
      const catHabits = workspace.habits.filter((h) => h.categoryId === cat.id)
      const catRes = resolutions.filter((r) => r.categoryId === cat.id)
      if (catHabits.length === 0 && catRes.length === 0) continue
      const doneHabits = catHabits.filter((h) => isHabitDoneOn(h, today)).length
      const resIds = new Set(catRes.map((r) => r.id))
      const catSteps = steps.filter((s) => resIds.has(s.resolutionId))
      const doneSteps = catSteps.filter((s) => s.done).length
      const totalUnits = catHabits.length + (catSteps.length > 0 ? catSteps.length : catRes.length)
      const doneUnits = doneHabits + (catSteps.length > 0 ? doneSteps : catRes.filter((r) => r.completedAt !== null).length)
      const pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0
      areaItems.push({
        key: cat.id,
        label: cat.name,
        color: THEME_RING_COLORS[cat.theme] ?? '#5f7086',
        pct,
        detail: `${doneHabits}/${catHabits.length} habits · ${doneSteps}/${catSteps.length} steps`,
      })
    }
    if (areaItems.length > 0) return areaItems.slice(0, 6)
    const { pillars } = lifeBalanceStats(workspace, today)
    const base: Array<{ key: LifePillar; label: string; color: string }> = [
      { key: 'body', label: 'Body', color: '#c47b4e' },
      { key: 'mind', label: 'Mind', color: '#8a73ba' },
      { key: 'life', label: 'Life', color: '#c7a455' },
    ]
    return base
      .filter((p) => workspace.habits.some((h) => h.pillar === p.key))
      .map((p) => ({
        key: p.key,
        label: p.label,
        color: p.color,
        pct: pillars[p.key],
        detail: `${pillars[p.key]}% today`,
      }))
  }, [categories, resolutions, steps, workspace, today])

  const overall = items.length > 0 ? Math.round(items.reduce((sum, i) => sum + i.pct, 0) / items.length) : 0
  const maxR = 64
  const stepR = items.length > 4 ? 9.5 : 13
  const rings = items.map((item, idx) => ({ ...item, r: Math.max(18, maxR - idx * stepR) }))
  const activeRing = rings.find((r) => r.key === focusKey)
  const centerValue = activeRing ? activeRing.pct : overall
  const centerLabel = activeRing ? activeRing.label : 'Overall'

  return (
    <section className="bento-card bento-balance" aria-label="Life balance">
      <div className="bento-head">
        <h2>Life balance</h2>
        <span className="bento-sub">{activeRing ? activeRing.detail : 'Tap any ring or area'}</span>
      </div>
      <div className="balance-body">
        <svg className="balance-svg" width="156" height="156" viewBox="0 0 156 156">
          {rings.map((ring) => {
            const circ = 2 * Math.PI * ring.r
            const dash = (ring.pct / 100) * circ
            const isFocused = focusKey === ring.key
            const dimmed = focusKey !== null && !isFocused
            const sw = items.length > 4 ? (isFocused ? 8.5 : 7) : isFocused ? 11 : 9
            return (
              <g
                key={ring.key}
                className={`balance-ring-g ${isFocused ? 'active' : ''} ${dimmed ? 'dimmed' : ''}`}
                onClick={() => setFocusKey((cur) => (cur === ring.key ? null : ring.key))}
              >
                <circle cx="78" cy="78" r={ring.r} fill="none" stroke="var(--line)" strokeWidth={sw} />
                <circle
                  className="balance-ring-arc"
                  cx="78"
                  cy="78"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={sw}
                  strokeDasharray={`${dash} ${circ}`}
                  strokeLinecap="round"
                  transform="rotate(-90 78 78)"
                />
              </g>
            )
          })}
          <text x="78" y="75" textAnchor="middle" fontSize="24" fontFamily="var(--display)" fill="var(--ink)">
            {centerValue}%
          </text>
          <text x="78" y="93" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--muted)">
            {centerLabel.slice(0, 14)}
          </text>
        </svg>
        <div className="balance-legend">
          {rings.map((ring) => (
            <button
              key={ring.key}
              type="button"
              className={`balance-row ${focusKey === ring.key ? 'active' : ''}`}
              onClick={() => setFocusKey((cur) => (cur === ring.key ? null : ring.key))}
            >
              <span className="dot" style={{ background: ring.color }} />
              <span>{ring.label}</span>
              <strong>{ring.pct}%</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ConsistencyCard({ workspace, today }: { workspace: WorkspaceData; today: string }) {
  const grid = useMemo(() => consistencyGrid(workspace, 37, today), [workspace, today])
  return (
    <section className="bento-card bento-heatmap" aria-label="Consistency heatmap">
      <div className="bento-head">
        <h2>Consistency, last 37 weeks</h2>
      </div>
      <div className="heatmap-grid" role="img" aria-label="37 week consistency heatmap">
        {grid.map((col, ci) => (
          <div key={ci} className="heatmap-col">
            {col.map((cell) => {
              const level =
                cell.ratio === 0 ? 0 : cell.ratio < 0.35 ? 1 : cell.ratio < 0.65 ? 2 : cell.ratio < 0.9 ? 3 : 4
              return (
                <span
                  key={cell.date}
                  className={`hm-cell l${level}`}
                  title={`${cell.date}: ${cell.count}/${cell.total} habits`}
                />
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
