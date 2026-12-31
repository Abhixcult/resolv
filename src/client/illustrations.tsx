import type { CSSProperties } from 'react'
import type { BannerId, Theme } from '../shared/types'
import { THEME_META } from './game'

/* ------------------------------------------------------------------ */
/*  Theme scenes for category pages                                    */
/* ------------------------------------------------------------------ */

export type SceneArt = Theme | 'gaming' | 'wellness' | 'travel' | 'stargaze'

/** The theme art follows the area name first, then its colour theme. */
export function artFor(theme: Theme, name = ''): SceneArt {
  const n = name.toLowerCase()
  if (/(astrolog|horoscope|zodiac|star sign|astronom|telescope|star.?gaz)/.test(n)) return 'stargaze'
  if (/(travel|trip|tour|wander|explor|adventure|vacation|holiday|trek|journey)/.test(n)) return 'travel'
  if (/(game|gaming|gamer|esport|arcade|console|twitch|stream)/.test(n)) return 'gaming'
  if (/(wellness|well-being|wellbeing|self.?care|yoga|meditat|mindful|calm|spa|breath)/.test(n)) return 'wellness'
  if (/(money|saving|savings|invest|budget|wealth|financ|expense|debt|tax)/.test(n)) return 'finance'
  if (/(read|book|study|learn|school|college|university|exam|course|educat|language|research)/.test(n)) return 'education'
  if (/(health|sleep|nutrition|diet|doctor|check.?up|hygiene|medical)/.test(n)) return 'health'
  if (/(fit|gym|workout|run|sport|walk|exercise|cycle|swim|marathon|strength)/.test(n)) return 'fitness'
  if (/(career|work|job|business|skill|portfolio|promotion|productiv|leader)/.test(n)) return 'career'
  if (/(mind|journal|gratitude|focus|detox|emotion|mental)/.test(n)) return 'mind'
  if (/(creat|art|music|write|writing|draw|paint|design|photo|craft|dance|film)/.test(n)) return 'creative'
  if (/(social|friend|family|meet|volunteer|community|relation|network)/.test(n)) return 'social'
  return theme
}

export function ThemeScene({ theme, banner = 'theme', name = '' }: { theme: Theme; banner?: BannerId; name?: string }) {
  const m = THEME_META[theme]
  const art: BannerId | SceneArt = banner === 'theme' ? artFor(theme, name) : banner
  // The art keeps the area identity but blends with the app theme colour.
  const a = 'var(--scene-a)'
  const d = 'var(--scene-d)'
  const s = 'var(--scene-s)'
  const style = {
    '--scene-a': `color-mix(in srgb, ${m.accent} 64%, var(--accent, ${m.accent}))`,
    '--scene-d': `color-mix(in srgb, ${m.deep} 72%, var(--accent-deep, ${m.deep}))`,
    '--scene-s': `color-mix(in srgb, ${m.soft} 58%, var(--accent-soft, ${m.soft}))`,
  } as CSSProperties
  return (
    <svg
      className="theme-scene"
      viewBox="0 0 420 260"
      aria-hidden="true"
      data-banner={banner}
      data-art={art}
      style={style}
    >
      {art === 'aurora' ? (
        <AuroraArt a={a} d={d} s={s} />
      ) : art === 'orbit' ? (
        <OrbitArt a={a} d={d} s={s} />
      ) : art === 'bloom' ? (
        <BloomArt a={a} d={d} s={s} />
      ) : art === 'summit' ? (
        <SummitArt a={a} d={d} s={s} />
      ) : art === 'tide' ? (
        <TideArt a={a} d={d} s={s} />
      ) : art === 'fireworks' ? (
        <FireworksArt a={a} d={d} s={s} />
      ) : art === 'travel' ? (
        <TravelArt a={a} d={d} s={s} />
      ) : art === 'stargaze' ? (
        <StargazeArt a={a} d={d} s={s} />
      ) : art === 'zodiac' ? (
        <ZodiacArt a={a} d={d} s={s} />
      ) : art === 'gaming' ? (
        <GamingArt a={a} d={d} s={s} />
      ) : art === 'wellness' ? (
        <WellnessArt a={a} d={d} s={s} />
      ) : art === 'education' ? (
        <EducationArt a={a} d={d} s={s} />
      ) : art === 'health' ? (
        <HealthArt a={a} d={d} s={s} />
      ) : art === 'fitness' ? (
        <FitnessArt a={a} d={d} s={s} />
      ) : art === 'finance' ? (
        <FinanceArt a={a} d={d} s={s} />
      ) : art === 'career' ? (
        <CareerArt a={a} d={d} s={s} />
      ) : art === 'mind' ? (
        <MindArt a={a} d={d} s={s} />
      ) : art === 'creative' ? (
        <CreativeArt a={a} d={d} s={s} />
      ) : art === 'social' ? (
        <SocialArt a={a} d={d} s={s} />
      ) : (
        <OtherArt a={a} d={d} s={s} />
      )}
    </svg>
  )
}

type ArtProps = { a: string; d: string; s: string }

function EducationArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* globe */}
      <g transform="translate(210 80)">
        <g className="ts-float slow">
          <circle r="30" fill="#a9d8f2" stroke={d} strokeWidth="2.6" />
          <path d="M-16 -16 C -6 -22 6 -12 12 -18 C 20 -10 22 2 16 8 C 6 4 -2 12 -12 8 C -20 4 -22 -8 -16 -16 Z" fill={s} opacity="0.95" />
          <path d="M-8 14 C 0 10 8 18 16 14" fill="none" stroke={s} strokeWidth="7" strokeLinecap="round" opacity="0.9" />
          <ellipse rx="30" ry="11" fill="none" stroke={d} strokeWidth="1.8" opacity="0.55" />
          <line x1="0" y1="-30" x2="0" y2="30" stroke={d} strokeWidth="1.6" opacity="0.4" />
          <path d="M-22 26 C -12 34 12 34 22 26" fill="none" stroke={d} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="0" y1="30" x2="0" y2="42" stroke={d} strokeWidth="3" />
          <rect x="-16" y="40" width="32" height="7" rx="3.5" fill={d} />
        </g>
      </g>
      {/* alphabet blocks */}
      <g transform="translate(70 74)">
        <g className="ts-float">
          <rect x="-32" y="-4" width="30" height="30" rx="6" fill={a} transform="rotate(-8)" />
          <text x="-17" y="18" textAnchor="middle" fontSize="19" fontFamily="Georgia, serif" fontWeight="700" fill="#fffdf8" transform="rotate(-8)">A</text>
          <rect x="-2" y="-14" width="30" height="30" rx="6" fill="#ffd45e" transform="rotate(5)" />
          <text x="13" y="8" textAnchor="middle" fontSize="19" fontFamily="Georgia, serif" fontWeight="700" fill={d} transform="rotate(5 13 8)">B</text>
          <rect x="24" y="2" width="30" height="30" rx="6" fill={s} transform="rotate(-4)" />
          <text x="39" y="24" textAnchor="middle" fontSize="19" fontFamily="Georgia, serif" fontWeight="700" fill={d} transform="rotate(-4 39 24)">C</text>
        </g>
      </g>
      {/* graduation cap */}
      <g transform="translate(326 64)">
        <g className="ts-float delay2">
          <path d="M0 -14 L 36 0 L 0 14 L -36 0 Z" fill={d} />
          <rect x="-17" y="5" width="34" height="13" rx="2" fill={d} />
          <line className="ts-cap-tassel" x1="28" y1="2" x2="28" y2="26" stroke="#f2b84b" strokeWidth="3" />
          <circle cx="28" cy="28" r="4.4" fill="#f2b84b" />
        </g>
      </g>
      {/* lightbulb */}
      <g transform="translate(146 92)">
        <g className="ts-sway">
          <path d="M0 -20 C 12 -20 20 -11 20 0 C 20 9 13 13 11 22 L -11 22 C -13 13 -20 9 -20 0 C -20 -11 -12 -20 0 -20 Z" fill="#ffe08a" stroke={d} strokeWidth="2.2" />
          <rect x="-8" y="22" width="16" height="6" rx="2.5" fill={d} />
          <rect x="-6" y="30" width="12" height="5" rx="2.5" fill={d} />
          <path d="M-7 2 q 3 6 7 0 q 4 6 7 0" fill="none" stroke="#e8a92c" strokeWidth="2.2" strokeLinecap="round" />
          <g className="ts-rays" stroke="#e8b53c" strokeWidth="2.4" strokeLinecap="round">
            <line x1="0" y1="-34" x2="0" y2="-28" />
            <line x1="-24" y1="-22" x2="-19" y2="-17" />
            <line x1="24" y1="-22" x2="19" y2="-17" />
            <line x1="-32" y1="0" x2="-25" y2="0" />
            <line x1="32" y1="0" x2="25" y2="0" />
          </g>
        </g>
      </g>
      {/* book stack */}
      <g transform="translate(70 198)">
        <rect x="0" y="8" width="96" height="20" rx="5" fill={d} />
        <rect x="8" y="-8" width="84" height="20" rx="5" fill={a} />
        <rect x="2" y="-24" width="90" height="20" rx="5" fill="#f3c98b" />
        <rect x="14" y="14" width="68" height="4" rx="2" fill={s} opacity="0.6" />
        <rect x="20" y="-2" width="60" height="4" rx="2" fill="#fff" opacity="0.55" />
        <rect x="14" y="-18" width="56" height="4" rx="2" fill={d} opacity="0.35" />
      </g>
      {/* open book */}
      <g transform="translate(210 176)">
        <path d="M0 -12 C -30 -28 -68 -26 -86 -16 L -86 38 C -68 28 -30 26 0 42 Z" fill="#fffdf8" stroke={d} strokeWidth="2.6" />
        <path d="M0 -12 C 30 -28 68 -26 86 -16 L 86 38 C 68 28 30 26 0 42 Z" fill="#fffdf8" stroke={d} strokeWidth="2.6" />
        <line x1="0" y1="-12" x2="0" y2="42" stroke={d} strokeWidth="2.6" />
        <g stroke={a} strokeWidth="2.2" strokeLinecap="round" opacity="0.55">
          <line x1="-68" y1="-4" x2="-16" y2="6" />
          <line x1="-68" y1="8" x2="-16" y2="18" />
          <line x1="-68" y1="20" x2="-30" y2="28" />
          <line x1="16" y1="6" x2="68" y2="-4" />
          <line x1="16" y1="18" x2="68" y2="8" />
          <line x1="30" y1="28" x2="68" y2="20" />
        </g>
        <path className="ts-page" d="M0 -12 C 24 -25 54 -25 74 -18 L 74 30 C 54 22 24 24 0 38 Z" fill="#fdf3e0" stroke={d} strokeWidth="1.6" />
      </g>
      {/* pencil */}
      <g transform="translate(314 162)">
        <g className="ts-write">
          <g transform="rotate(32)">
            <rect x="-7" y="-58" width="14" height="70" rx="3" fill="#f2b84b" />
            <rect x="-7" y="-58" width="14" height="12" rx="3" fill="#e88a8a" />
            <rect x="-7" y="-48" width="14" height="4" fill="#cfd6de" />
            <path d="M-7 12 L 0 28 L 7 12 Z" fill="#f6e3c4" />
            <path d="M-2.4 22 L 0 28 L 2.4 22 Z" fill={d} />
          </g>
        </g>
      </g>
      {/* ruler */}
      <g transform="translate(322 224) rotate(-16)">
        <g className="ts-float delay">
          <rect x="-46" y="-9" width="92" height="18" rx="4" fill="#ffd45e" stroke={d} strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5, 6].map((index) => (
            <line key={index} x1={-36 + index * 12} y1="-9" x2={-36 + index * 12} y2={index % 2 === 0 ? 0 : -3} stroke={d} strokeWidth="1.8" />
          ))}
        </g>
      </g>
      <path className="ts-scribble" d="M282 214 q 10 -12 20 0 t 20 0" fill="none" stroke={a} strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

function HealthArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* heartbeat line */}
      <path
        className="ts-ecg"
        d="M40 130 L 110 130 L 130 100 L 152 160 L 176 84 L 200 148 L 218 130 L 380 130"
        fill="none"
        stroke={a}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {/* heart */}
      <g transform="translate(210 118)">
        <circle r="86" fill={s} opacity="0.6" />
        <g className="ts-heart">
          <path
            d="M0 56 C -70 14 -86 -18 -72 -44 C -60 -66 -28 -68 -10 -46 C -4 -38 0 -30 0 -22 C 0 -30 4 -38 10 -46 C 28 -68 60 -66 72 -44 C 86 -18 70 14 0 56 Z"
            fill={a}
          />
          <path d="M-42 -34 C -34 -48 -18 -48 -8 -38" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
          <path
            d="M-44 2 L -18 2 L -8 -14 L 6 20 L 18 -4 L 26 2 L 44 2"
            fill="none"
            stroke="#fff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      {/* water drop */}
      <g transform="translate(96 132)">
        <g className="ts-drop">
          <path d="M0 -30 C 16 -10 24 2 24 14 C 24 28 13 38 0 38 C -13 38 -24 28 -24 14 C -24 2 -16 -10 0 -30 Z" fill="#8fc7ef" />
          <ellipse cx="-8" cy="14" rx="4" ry="8" fill="#fff" opacity="0.55" />
        </g>
      </g>
      <ellipse className="ts-ripple" cx="96" cy="196" rx="26" ry="7" fill="none" stroke="#8fc7ef" strokeWidth="2.4" />
      {/* apple */}
      <g transform="translate(330 172)">
        <g className="ts-float">
          <circle cx="0" cy="0" r="28" fill="#e8654f" />
          <path d="M0 -24 C 4 -34 12 -36 16 -34 C 14 -26 8 -22 0 -24 Z" fill="#6fae5c" />
          <rect x="-2" y="-36" width="4" height="12" rx="2" fill="#8a5a3a" />
          <ellipse cx="-10" cy="-6" rx="6" ry="9" fill="#fff" opacity="0.3" />
        </g>
      </g>
      {/* plus badge */}
      <g transform="translate(318 84)">
        <g className="ts-float delay">
          <circle r="19" fill="#fff" />
          <path d="M-7 0 H 7 M0 -7 V 7" stroke={a} strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
      {/* medical bag */}
      <g transform="translate(64 76)">
        <g className="ts-float delay2">
          <path d="M-22 -8 h 12 a 10 10 0 0 1 20 0 h 12 v 34 h -44 Z" fill="#fffdf8" stroke={d} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M-11 10 h 22 M0 -1 v 22" stroke={a} strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
      {/* capsule pill */}
      <g transform="translate(300 204) rotate(-28)">
        <g className="ts-float slow">
          <rect x="-24" y="-11" width="48" height="22" rx="11" fill={a} stroke={d} strokeWidth="2" />
          <path d="M0 -11 h 13 a 11 11 0 0 1 0 22 h -13 Z" fill="#fffdf8" stroke={d} strokeWidth="2" />
          <line x1="-9" y1="-5" x2="-9" y2="5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        </g>
      </g>
    </g>
  )
}

function FitnessArt({ a, d, s }: ArtProps) {
  return (
    <g>
      <ellipse cx="210" cy="224" rx="110" ry="12" fill={d} opacity="0.12" />
      {/* stopwatch */}
      <g transform="translate(322 92)">
        <rect x="-8" y="-40" width="16" height="12" rx="4" fill={d} />
        <rect x="-20" y="-52" width="40" height="10" rx="5" fill={d} />
        <circle r="34" fill="#fff" stroke={d} strokeWidth="4" />
        <g className="ts-tick">
          <line x1="0" y1="0" x2="0" y2="-22" stroke={a} strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle r="4" fill={d} />
      </g>
      {/* dumbbell */}
      <g transform="translate(190 150)">
        <g className="ts-lift">
          <rect x="-58" y="-9" width="116" height="18" rx="8" fill={d} />
          <rect x="-82" y="-34" width="26" height="68" rx="10" fill={a} />
          <rect x="-102" y="-24" width="16" height="48" rx="8" fill={d} />
          <rect x="56" y="-34" width="26" height="68" rx="10" fill={a} />
          <rect x="86" y="-24" width="16" height="48" rx="8" fill={d} />
          <rect x="-76" y="-26" width="8" height="22" rx="4" fill="#fff" opacity="0.35" />
          <rect x="62" y="-26" width="8" height="22" rx="4" fill="#fff" opacity="0.35" />
        </g>
      </g>
      {/* sweat drops */}
      <g transform="translate(252 92)">
        <g className="ts-drop delay">
          <path d="M0 -14 C 8 -5 11 1 11 7 C 11 14 6 18 0 18 C -6 18 -11 14 -11 7 C -11 1 -8 -5 0 -14 Z" fill="#8fc7ef" />
        </g>
      </g>
      <g transform="translate(128 106)">
        <g className="ts-drop delay2">
          <path d="M0 -10 C 6 -4 8 1 8 5 C 8 10 4 13 0 13 C -4 13 -8 10 -8 5 C -8 1 -6 -4 0 -10 Z" fill="#8fc7ef" />
        </g>
      </g>
      {/* progress bars */}
      <g transform="translate(64 190)">
        <rect x="0" y="0" width="84" height="11" rx="5.5" fill="#fff" opacity="0.8" />
        <rect x="0" y="0" width="58" height="11" rx="5.5" fill={a} className="ts-bar b1" />
        <rect x="0" y="20" width="84" height="11" rx="5.5" fill="#fff" opacity="0.8" />
        <rect x="0" y="20" width="36" height="11" rx="5.5" fill={d} className="ts-bar b2" />
      </g>
      {/* sneaker */}
      <g transform="translate(318 204)">
        <g className="ts-float delay">
          <path d="M-28 8 C -28 -3 -21 -8 -11 -8 L -11 0 C -4 0 0 4 8 6 C 19 8 30 10 30 19 L -28 19 Z" fill="#fffdf8" stroke={d} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M-28 15 h 58" stroke={a} strokeWidth="4" strokeLinecap="round" />
          <path d="M-4 -2 l 5 6 M 4 0 l 5 6" stroke={d} strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
      {/* kettlebell */}
      <g transform="translate(84 82)">
        <g className="ts-lift" style={{ animationDelay: '-1.1s' }}>
          <path d="M-11 -10 a 11 11 0 0 1 22 0" fill="none" stroke={d} strokeWidth="5" />
          <circle cx="0" cy="7" r="17" fill={d} />
          <circle cx="0" cy="7" r="17" fill="none" stroke={a} strokeWidth="3" />
          <ellipse cx="-6" cy="1" rx="4.6" ry="6.4" fill="#fff" opacity="0.25" />
        </g>
      </g>
    </g>
  )
}

function FinanceArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* bars */}
      <g transform="translate(84 216)">
        {[
          [0, 44, 22],
          [32, 70, 42],
          [64, 58, 64],
          [96, 96, 88],
        ].map(([x, h, delay], index) => (
          <rect
            key={index}
            className="ts-grow"
            style={{ animationDelay: `${delay}ms` }}
            x={x as number}
            y={-(h as number)}
            width="22"
            height={h as number}
            rx="6"
            fill={index % 2 === 0 ? a : d}
          />
        ))}
      </g>
      {/* upward arrow */}
      <path className="ts-arrow" d="M94 150 C 130 132 150 110 182 84" fill="none" stroke={d} strokeWidth="4.5" strokeLinecap="round" />
      <path className="ts-arrow" d="M162 80 L 186 80 L 182 104" fill="none" stroke={d} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* big coin */}
      <g transform="translate(276 128)">
        <g className="ts-coin">
          <circle r="64" fill={s} />
          <circle r="54" fill={a} />
          <circle r="42" fill="none" stroke="#fff" strokeWidth="3" opacity="0.6" />
          <text x="0" y="18" textAnchor="middle" fontSize="50" fontFamily="Georgia, serif" fontWeight="700" fill="#fff">₹</text>
          <path className="ts-shine" d="M-54 0 A 54 54 0 0 1 0 -54 L 0 -34 A 34 34 0 0 0 -34 0 Z" fill="#fff" opacity="0.35" />
        </g>
      </g>
      {/* small coins stack */}
      <g transform="translate(228 190)">
        <ellipse cx="0" cy="24" rx="30" ry="9" fill={d} />
        <rect x="-30" y="14" width="60" height="10" fill={d} />
        <ellipse cx="0" cy="14" rx="30" ry="9" fill={a} />
        <rect x="-30" y="4" width="60" height="10" fill={a} />
        <ellipse cx="0" cy="4" rx="30" ry="9" fill="#f1c453" />
        <rect x="-30" y="-6" width="60" height="10" fill="#e0ad38" />
        <ellipse cx="0" cy="-6" rx="30" ry="9" fill="#f8d67c" />
      </g>
      {/* banknote */}
      <g transform="translate(88 70) rotate(-8)">
        <g className="ts-float">
          <rect x="-42" y="-21" width="84" height="42" rx="6" fill={s} stroke={d} strokeWidth="2.4" />
          <rect x="-35" y="-14" width="70" height="28" rx="3" fill="none" stroke={d} strokeWidth="1.4" opacity="0.45" />
          <circle cx="0" cy="0" r="12" fill="#fffdf8" stroke={d} strokeWidth="1.6" />
          <text x="0" y="6" textAnchor="middle" fontSize="16" fontFamily="Georgia, serif" fontWeight="700" fill={d}>₹</text>
          <circle cx="-25" cy="0" r="3" fill={a} /><circle cx="25" cy="0" r="3" fill={a} />
        </g>
      </g>
      {/* piggy bank */}
      <g transform="translate(324 204) scale(0.82)">
        <g className="ts-float delay">
          <rect x="-18" y="14" width="10" height="8" rx="3" fill={d} />
          <rect x="8" y="14" width="10" height="8" rx="3" fill={d} />
          <path d="M-24 0 C -24 -14 -12 -22 2 -22 C 16 -22 26 -14 26 0 C 26 12 16 18 2 18 C -12 18 -24 12 -24 0 Z" fill={a} stroke={d} strokeWidth="2.6" />
          <path d="M-22 -10 L -30 -20 L -18 -18 Z" fill={a} stroke={d} strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="28" cy="2" rx="8" ry="7" fill={s} stroke={d} strokeWidth="2.2" />
          <circle cx="27" cy="1" r="1.6" fill={d} /><circle cx="31" cy="4" r="1.6" fill={d} />
          <circle cx="10" cy="-6" r="2.4" fill={d} />
          <path d="M-12 -20 h 16" stroke={d} strokeWidth="3" strokeLinecap="round" />
          <path d="M-20 6 C -30 4 -32 -4 -26 -8" fill="none" stroke={d} strokeWidth="2.6" strokeLinecap="round" className="ts-tail" />
          <g className="ts-drop"><circle cx="-2" cy="-30" r="5" fill="#f2b84b" stroke={d} strokeWidth="1.8" /></g>
        </g>
      </g>
    </g>
  )
}

function CareerArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* wall board with a growth chart */}
      <g transform="translate(56 54)">
        <rect x="0" y="0" width="118" height="92" rx="8" fill="#fffdf8" stroke={d} strokeWidth="2.6" />
        <rect x="0" y="0" width="118" height="16" rx="8" fill={a} />
        <rect x="-8" y="92" width="134" height="6" rx="3" fill={d} opacity="0.35" />
        <rect x="16" y="62" width="14" height="18" rx="3" fill={s} />
        <rect x="38" y="52" width="14" height="28" rx="3" fill={a} opacity="0.75" />
        <rect x="60" y="40" width="14" height="40" rx="3" fill={a} />
        <rect x="82" y="28" width="14" height="52" rx="3" fill={d} />
        <path d="M14 56 L 40 44 L 62 34 L 96 18" fill="none" stroke="#f2b84b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M96 18 L 84 18 M96 18 L 94 30" fill="none" stroke="#f2b84b" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      {/* wall clock with a moving hand */}
      <g transform="translate(336 62)">
        <circle r="24" fill="#fffdf8" stroke={d} strokeWidth="2.6" />
        <circle r="18" fill="none" stroke={s} strokeWidth="2" opacity="0.7" />
        <line x1="0" y1="0" x2="0" y2="-12" stroke={d} strokeWidth="2.6" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="24s" repeatCount="indefinite" />
        </line>
        <line x1="0" y1="0" x2="8" y2="4" stroke={a} strokeWidth="3" strokeLinecap="round" />
        <circle r="3" fill={d} />
      </g>
      <ellipse cx="236" cy="232" rx="128" ry="8" fill={d} opacity="0.1" />
      {/* desk */}
      <rect x="118" y="176" width="248" height="12" rx="5" fill="#c98a4b" />
      <rect x="118" y="176" width="248" height="4" rx="2" fill="#e6b578" opacity="0.7" />
      <rect x="134" y="188" width="9" height="40" rx="3" fill="#a2703f" />
      <rect x="340" y="188" width="9" height="40" rx="3" fill="#a2703f" />
      {/* person working at the desk */}
      <g transform="translate(218 172)">
        <path d="M-2 10 C -24 8 -27 -18 -22 -34 L 22 -34 C 27 -18 24 8 2 10 Z" fill={d} opacity="0.22" />
        <path d="M-16 12 C -16 -12 -8 -22 0 -22 C 8 -22 16 -12 16 12 Z" fill={a} />
        <path d="M12 -6 C 24 -2 34 2 42 4" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" />
        <path d="M40 4 C 46 5 52 7 57 8" fill="none" stroke="#f0c097" strokeWidth="4.6" strokeLinecap="round" />
        <rect x="-4" y="-28" width="9" height="8" rx="3" fill="#f0c097" />
        <circle cx="0" cy="-38" r="13" fill="#f0c097" />
        <path d="M-13 -39 a 13 13 0 0 1 26 0 c -4 -7 -9 -9 -13 -9 c -5 0 -9 2 -13 9 Z" fill="#3d2b24" />
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.08;1 1" keyTimes="0;0.9;0.94;0.98" dur="6.6s" repeatCount="indefinite" />
          <circle cx="-4.4" cy="-38" r="1.5" fill="#2b2622" />
          <circle cx="4.4" cy="-38" r="1.5" fill="#2b2622" />
        </g>
        <path d="M-3 -33 q 3 2.6 6 0" fill="none" stroke="#8a4a3a" strokeWidth="1.3" strokeLinecap="round" />
      </g>
      {/* laptop */}
      <g transform="translate(268 160)">
        <path d="M-4 15 L 44 15 L 52 20 L -12 20 Z" fill={d} />
        <rect x="0" y="-6" width="40" height="22" rx="3" fill={d} transform="skewX(-6)" />
        <rect x="2" y="-4" width="36" height="18" rx="2" fill={s} transform="skewX(-6)" />
      </g>
      {/* mug with steam */}
      <g transform="translate(148 166)">
        <rect x="-9" y="0" width="18" height="15" rx="4" fill="#fffdf8" stroke={d} strokeWidth="2.2" />
        <path d="M9 3 q 7 2 0 8" fill="none" stroke={d} strokeWidth="2.2" />
        <g fill="none" stroke={d} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" className="ts-steam">
          <path d="M-3 -5 q -3 -4 0 -8" />
          <path d="M3 -5 q 3 -4 0 -8" />
        </g>
      </g>
      {/* small plant on the desk */}
      <g transform="translate(332 172)">
        <path d="M-8 4 h 16 l -2 12 h -12 Z" fill={a} />
        <path d="M0 4 C -1 -4 1 -10 0 -16" fill="none" stroke="#4d8a45" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="-6" cy="-8" rx="6.5" ry="3" fill="#69ad5c" transform="rotate(-32 -6 -8)" />
        <ellipse cx="6" cy="-11" rx="6.5" ry="3" fill={s} transform="rotate(30 6 -11)" />
      </g>
      {/* briefcase */}
      <g transform="translate(88 206) scale(0.82)">
        <path d="M-14 -22 v -8 a 6 6 0 0 1 6 -6 h 16 a 6 6 0 0 1 6 6 v 8" fill="none" stroke={d} strokeWidth="3.2" />
        <rect x="-38" y="-22" width="76" height="50" rx="9" fill={a} stroke={d} strokeWidth="2.8" />
        <rect x="-38" y="-4" width="76" height="8" fill={d} opacity="0.22" />
        <rect x="-8" y="-7" width="16" height="14" rx="3" fill="#ffd45e" stroke={d} strokeWidth="2" />
      </g>
      {/* stars */}
    </g>
  )
}

function MindArt({ a, d, s }: ArtProps) {
  const skin = '#f0c097'
  return (
    <g>
      {/* soft morning sun and calm breathing rings */}
      <circle cx="210" cy="132" r="96" fill={s} opacity="0.5" />
      <ellipse cx="210" cy="126" rx="118" ry="108" fill="none" stroke={a} strokeWidth="2.4" opacity="0.3">
        <animate attributeName="rx" values="92;122;92" dur="7.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite" />
        <animate attributeName="ry" values="84;112;84" dur="7.5s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.35;0.1;0.35" dur="7.5s" repeatCount="indefinite" />
      </ellipse>
      {/* soft floor */}
      <path d="M24 230 C 96 208 170 216 250 222 C 316 226 360 216 396 222 L396 250 L24 250 Z" fill={d} opacity="0.16" />
      {/* yoga mat */}
      <rect x="124" y="212" width="172" height="14" rx="7" fill={a} opacity="0.85" />
      <rect x="132" y="214" width="156" height="4" rx="2" fill="#fffdf8" opacity="0.35" />
      {/* seated person in a calm breathing pose */}
      <g transform="translate(210 214)">
        <path d="M-62 0 C -60 -18 -34 -23 -10 -19 L 0 -11 L 10 -19 C 34 -23 60 -18 62 0 C 42 7 -42 7 -62 0 Z" fill={d} />
        <path d="M-50 -8 C -30 -16 30 -16 50 -8" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" opacity="0.65" />
        <path d="M-14 -14 C -26 -4 -22 4 -8 2 M14 -14 C 26 -4 22 4 8 2" fill="none" stroke={a} strokeWidth="4" strokeLinecap="round" />
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 1;1.035 1.02;1 1" keyTimes="0;0.5;1" dur="4.8s" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite" />
          <path d="M-28 -84 C -28 -100 -14 -108 0 -108 C 14 -108 28 -100 28 -84 L 22 -12 L -22 -12 Z" fill={a} />
          {/* arms resting on the knees */}
          <path d="M-26 -84 C -48 -70 -58 -46 -52 -26" fill="none" stroke={a} strokeWidth="12" strokeLinecap="round" />
          <path d="M26 -84 C 48 -70 58 -46 52 -26" fill="none" stroke={a} strokeWidth="12" strokeLinecap="round" />
          <circle cx="-52" cy="-24" r="7" fill={skin} />
          <circle cx="52" cy="-24" r="7" fill={skin} />
          {/* neck, head and hair bun */}
          <rect x="-7" y="-118" width="14" height="10" rx="5" fill={skin} />
          <circle cx="0" cy="-136" r="22" fill={skin} />
          <path d="M-22 -139 a 22 22 0 0 1 44 0 c -6 -10 -13 -13 -22 -13 c -9 0 -16 3 -22 13 Z" fill="#3d2b24" />
          <circle cx="0" cy="-160" r="10" fill="#3d2b24" />
          {/* closed eyes, soft smile and warm cheeks */}
          <path d="M-13 -136 q 5 4 10 0 M3 -136 q 5 4 10 0" fill="none" stroke="#2b2622" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M-7 -126 q 7 6 14 0" fill="none" stroke="#8a4a3a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="-16" cy="-128" r="4.6" fill="#f7a8a0" opacity="0.45" />
          <circle cx="16" cy="-128" r="4.6" fill="#f7a8a0" opacity="0.45" />
        </g>
      </g>
      {/* candle with a breathing flame and thin smoke */}
      <g transform="translate(96 206)">
        <ellipse cx="0" cy="8" rx="20" ry="5" fill={d} opacity="0.22" />
        <rect x="-13" y="-10" width="26" height="18" rx="6" fill={s} stroke={d} strokeWidth="2" />
        <rect x="-8" y="-26" width="16" height="18" rx="3" fill="#fffdf8" stroke={d} strokeWidth="1.8" />
        <circle cx="0" cy="-32" r="17" fill="#ffe08a" opacity="0.28">
          <animate attributeName="opacity" values="0.16;0.4;0.2;0.34;0.16" dur="3.8s" repeatCount="indefinite" />
        </circle>
        <g className="av-flicker">
          <path d="M0 -46 C 7 -38 8 -32 0 -26 C -8 -32 -7 -38 0 -46 Z" fill="#ffb347" />
          <path d="M0 -40 C 3.6 -35 4 -32 0 -29 C -4 -32 -3.6 -35 0 -40 Z" fill="#ffe08a" />
        </g>
        <path d="M2 -50 C 10 -58 2 -64 8 -74" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round" opacity="0.4">
          <animate attributeName="opacity" values="0.15;0.5;0.1" dur="5s" repeatCount="indefinite" />
        </path>
      </g>
      {/* potted plant swaying on the right */}
      <g transform="translate(324 210)">
        <path d="M-14 0 h 28 l -4 22 h -20 Z" fill={a} />
        <g className="ts-sway">
          <path d="M0 0 C -2 -18 2 -34 0 -52" fill="none" stroke="#4d8a45" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-12" cy="-30" rx="12" ry="5" fill="#69ad5c" transform="rotate(-32 -12 -30)" />
          <ellipse cx="12" cy="-38" rx="12" ry="5" fill="#69ad5c" transform="rotate(30 12 -38)" />
          <ellipse cx="-8" cy="-48" rx="10" ry="4.4" fill={s} transform="rotate(-40 -8 -48)" />
        </g>
      </g>
    </g>
  )
}

function CreativeArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* palette */}
      <g transform="translate(196 136)">
        <g className="ts-sway">
          <path
            d="M-10 -70 C 44 -78 86 -46 88 0 C 90 40 58 66 24 62 C 4 60 -4 44 8 32 C 18 22 10 8 -8 12 C -36 18 -62 6 -70 -18 C -78 -44 -56 -64 -10 -70 Z"
            fill="#fff6e6"
            stroke={d}
            strokeWidth="3"
          />
          <circle cx="-36" cy="-30" r="11" fill="#f2725c" />
          <circle cx="4" cy="-44" r="11" fill="#ffc857" />
          <circle cx="40" cy="-24" r="11" fill="#5fb3e8" />
          <circle cx="44" cy="18" r="11" fill="#7fbf74" />
          <circle cx="-30" cy="-2" r="11" fill="#b48be8" />
          <circle cx="14" cy="-6" r="8" fill={d} opacity="0.18" />
        </g>
      </g>
      {/* brush */}
      <g transform="translate(308 120)">
        <g className="ts-brush">
          <g transform="rotate(24)">
            <rect x="-7" y="-78" width="14" height="92" rx="6" fill="#c98a4b" />
            <rect x="-8" y="10" width="16" height="16" rx="3" fill="#c9d2dc" />
            <path d="M-8 26 C -10 46 0 58 0 66 C 0 58 10 46 8 26 Z" fill={a} />
          </g>
        </g>
      </g>
      {/* paint stroke */}
      <path className="ts-stroke" d="M112 214 C 150 198 180 220 214 206 S 280 196 308 212" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" />
      {/* sparkles */}
      {/* music note */}
      <g transform="translate(86 150)">
        <g className="ts-float delay">
          <ellipse cx="-4" cy="0" rx="9" ry="7" fill={d} />
          <rect x="2" y="-30" width="4" height="30" fill={d} />
          <path d="M6 -30 C 16 -28 20 -20 16 -12 C 16 -20 12 -22 6 -22 Z" fill={d} />
        </g>
      </g>
    </g>
  )
}

function SocialArt({ a, d, s }: ArtProps) {
  const skin = '#f0c097'
  const skin2 = '#e8b58c'
  const sip = '0 0 0;0 0 0;56 0 0;62 0 0;56 0 0;0 0 0;0 0 0'
  return (
    <g>
      {/* café wall */}
      <rect x="42" y="30" width="336" height="196" rx="24" fill="#fff8ec" opacity="0.9" stroke={s} strokeWidth="2" />
      {/* striped awning */}
      <g>
        {Array.from({ length: 8 }).map((_, index) => (
          <g key={index}>
            <path d={`M${50 + index * 40} 30 h 40 v 28 h -40 Z`} fill={index % 2 === 0 ? a : '#fff8ec'} />
            <path d={`M${50 + index * 40} 58 a 20 8 0 0 0 40 0 Z`} fill={index % 2 === 0 ? a : '#fff8ec'} />
          </g>
        ))}
        <path d="M46 30 h 328" stroke={d} strokeWidth="4" strokeLinecap="round" />
        <path d="M46 58 h 328" stroke={d} strokeWidth="1.6" opacity="0.35" />
      </g>
      {/* hanging café sign */}
      <line x1="190" y1="64" x2="190" y2="58" stroke={d} strokeWidth="2" />
      <line x1="230" y1="64" x2="230" y2="58" stroke={d} strokeWidth="2" />
      <rect x="174" y="64" width="72" height="24" rx="8" fill="#fff8ec" stroke={d} strokeWidth="2" />
      <text x="210" y="81" textAnchor="middle" fontSize="12" fontFamily="Georgia, serif" fontWeight="700" letterSpacing="2.4" fill={d}>CAFÉ</text>

      {/* sunlit café window on the right */}
      <g transform="translate(318 104)">
        <rect x="-24" y="-30" width="48" height="62" rx="8" fill="#bfe3f5" stroke={d} strokeWidth="2.6" />
        <circle cx="10" cy="-16" r="7" fill="#ffd45e" />
        <ellipse cx="-8" cy="-18" rx="10" ry="4" fill="#fff" opacity="0.9" />
        <ellipse cx="-10" cy="-22" rx="5" ry="3.4" fill="#fff" opacity="0.9" />
        <path d="M-2 6 C 2 0 10 0 14 6 C 18 1 23 2 25 7 L 25 31 L -2 31 Z" fill="#8fc97b" opacity="0.85" />
        <line x1="0" y1="-30" x2="0" y2="32" stroke={d} strokeWidth="2.2" />
        <line x1="-24" y1="2" x2="24" y2="2" stroke={d} strokeWidth="2.2" />
        <rect x="-30" y="32" width="60" height="6" rx="3" fill="#fffdf8" stroke={d} strokeWidth="2" />
        <g transform="translate(0 32)">
          <path d="M-9 0 h 18 l -3 8 h -12 Z" fill={a} />
          <ellipse cx="-5" cy="-5" rx="7" ry="3" fill="#69ad5c" transform="rotate(-30 -5 -5)" />
          <ellipse cx="5" cy="-6" rx="7" ry="3" fill="#69ad5c" transform="rotate(30 5 -6)" />
        </g>
      </g>

      {/* shelf of jars and cups on the left wall */}
      <g transform="translate(84 104)">
        <rect x="-34" y="0" width="68" height="5" rx="2.5" fill={d} opacity="0.55" />
        <rect x="-26" y="-13" width="13" height="13" rx="3" fill={s} stroke={d} strokeWidth="1.6" />
        <rect x="-27" y="-16" width="15" height="4" rx="2" fill={a} />
        <rect x="-6" y="-16" width="12" height="16" rx="3" fill="#fffdf8" stroke={d} strokeWidth="1.6" />
        <rect x="-5" y="-10" width="10" height="3" rx="1.5" fill={a} opacity="0.6" />
        <path d="M16 -8 h 12 l 2 8 h -16 Z" fill={a} opacity="0.85" />
        <path d="M22 -8 C 16 -16 26 -22 24 -34" fill="none" stroke="#4d8a45" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="21" cy="-20" rx="6" ry="3" fill="#69ad5c" transform="rotate(-30 21 -20)" />
        <ellipse cx="27" cy="-27" rx="6" ry="3" fill="#69ad5c" transform="rotate(28 27 -27)" />
      </g>

      {/* two warm pendant lamps */}
      {[116, 326].map((lx, index) => (
        <g key={lx} transform={`translate(${lx} 62)`}>
          <line x1="0" y1="0" x2="0" y2="24" stroke={d} strokeWidth="1.8" />
          <circle cx="0" cy="34" r="16" fill="#ffe08a" opacity="0.3">
            <animate attributeName="opacity" values="0.18;0.38;0.18" keyTimes="0;0.5;1" dur={`${4.6 + index}s`} repeatCount="indefinite" />
          </circle>
          <path d="M-12 24 h 24 l -4 10 h -16 Z" fill="#ffe08a" stroke={d} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      ))}

      {/* floor shadow */}
      <ellipse cx="210" cy="224" rx="150" ry="10" fill={d} opacity="0.12" />
      <path d="M54 224 H 366" stroke={d} strokeWidth="1.6" opacity="0.18" />

      {/* potted plant on the left */}
      <g transform="translate(76 204)">
        <path d="M-11 2 h 22 l -3 18 h -16 Z" fill={a} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-2 0 0;3 0 0;-1 0 0;2 0 0;-2 0 0" keyTimes="0;0.26;0.48;0.72;1" dur="9s" repeatCount="indefinite" />
          <path d="M0 0 C -1 -10 1 -20 0 -30" fill="none" stroke={d} strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="-9" cy="-20" rx="10" ry="4.4" fill={a} opacity="0.85" transform="rotate(-34 -9 -20)" />
          <ellipse cx="9" cy="-25" rx="10" ry="4.4" fill={s} transform="rotate(30 9 -25)" />
          <ellipse cx="-5" cy="-32" rx="9" ry="4" fill="#69ad5c" opacity="0.85" transform="rotate(-42 -5 -32)" />
        </g>
      </g>

      {/* two friends seated behind the table */}
      <g transform="translate(142 160)">
        <path d="M-19 36 C -19 12 -10 0 0 0 C 10 0 19 12 19 36 Z" fill={a} />
        <rect x="-5" y="-6" width="10" height="8" rx="3" fill={skin} />
        <circle cx="0" cy="-18" r="14" fill={skin} />
        <path d="M-14 -19 a 14 14 0 0 1 28 0 c -4 -7 -9 -9 -14 -9 c -5 0 -10 2 -14 9 Z" fill={d} />
        <g transform="translate(0 -18)">
          <g>
            <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.08;1 1" keyTimes="0;0.9;0.94;0.98" dur="6.2s" repeatCount="indefinite" />
            <circle cx="-5" cy="0" r="1.7" fill="#2b2622" />
            <circle cx="5" cy="0" r="1.7" fill="#2b2622" />
          </g>
        </g>
        <path d="M-3.6 -12 q 3.6 3.4 7.2 0" fill="none" stroke="#8a4a3a" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <g transform="translate(278 160)">
        <path d="M-19 36 C -19 12 -10 0 0 0 C 10 0 19 12 19 36 Z" fill="#f2a24e" />
        <rect x="-5" y="-6" width="10" height="8" rx="3" fill={skin2} />
        <circle cx="0" cy="-18" r="14" fill={skin2} />
        <path d="M-14 -19 a 14 14 0 0 1 28 0 c -4 -7 -9 -9 -14 -9 c -6 0 -11 3 -14 9 Z" fill="#5a3b2a" />
        <path d="M10 -24 q 6 2 8 8 q -4 -3 -8 -3 Z" fill="#5a3b2a" />
        <g transform="translate(0 -18)">
          <g>
            <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.08;1 1" keyTimes="0;0.86;0.9;0.95" dur="7.4s" begin="-1.8s" repeatCount="indefinite" />
            <circle cx="-5" cy="0" r="1.7" fill="#2b2622" />
            <circle cx="5" cy="0" r="1.7" fill="#2b2622" />
          </g>
        </g>
        <path d="M-3.6 -12 q 3.6 3.4 7.2 0" fill="none" stroke="#8a4a3a" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* small round café table */}
      <g>
        <ellipse cx="210" cy="222" rx="34" ry="7" fill={d} opacity="0.32" />
        <rect x="204" y="184" width="12" height="36" rx="4" fill={d} opacity="0.65" />
        <ellipse cx="210" cy="184" rx="88" ry="16" fill={s} />
        <ellipse cx="210" cy="179" rx="88" ry="15" fill="#fff8ec" stroke={d} strokeWidth="2.2" />
        <path d="M130 179 C 154 190 266 190 290 179" fill="none" stroke={d} strokeWidth="1.4" opacity="0.22" />
      </g>

      {/* a plate of pastries for the table */}
      <g transform="translate(216 170)">
        <ellipse cx="0" cy="8" rx="21" ry="5" fill="#fffdf8" stroke={d} strokeWidth="1.8" />
        <path d="M-11 6 C -11 -3 -5 -8 0 -8 C 6 -8 11 -3 11 6 Z" fill="#e0a45e" stroke={d} strokeWidth="1.6" />
        <path d="M-5 -4 L -2 -8 M0 -4 L 3 -8" stroke="#fff3d6" strokeWidth="2" strokeLinecap="round" />
        <path d="M-10 6 C -10 2 -7 -1 -3 -1 C -1 -1 0 1 0 4 Z" fill="#f2b84b" stroke={d} strokeWidth="1.4" />
      </g>

      {/* left arm resting on the table, with a cup of tea */}
      <path d="M156 170 C 164 175 171 179 177 181" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" />
      <path d="M174 180 C 179 181 184 181 188 180" fill="none" stroke={skin} strokeWidth="4.6" strokeLinecap="round" />
      <g transform="translate(162 167)">
        <ellipse cx="0" cy="13" rx="17" ry="4.6" fill="#fffdf8" stroke={d} strokeWidth="1.6" />
        <path d="M-11 2 h 22 l -2.6 13 a 8.4 8.4 0 0 1 -16.8 0 Z" fill="#fffdf8" stroke={d} strokeWidth="2" />
        <path d="M11 6 q 8 2 0 9" fill="none" stroke={d} strokeWidth="2" />
        <ellipse cx="0" cy="2" rx="11" ry="3.4" fill={a} opacity="0.55" />
      </g>
      <g transform="translate(162 164)" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 2;0 -2;0 -10" keyTimes="0;0.5;1" dur="4.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.55;0.38;0" keyTimes="0;0.55;1" dur="4.8s" repeatCount="indefinite" />
          <path d="M-4 0 q -4 -5 0 -10 M4 0 q 4 -5 0 -10" />
        </g>
      </g>
      <g transform="translate(166 164)" fill="none" stroke={d} strokeWidth="1.8" strokeLinecap="round">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 2;0 -3;0 -10" keyTimes="0;0.5;1" dur="5.6s" begin="-2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.45;0.3;0" keyTimes="0;0.55;1" dur="5.6s" begin="-2.4s" repeatCount="indefinite" />
          <path d="M0 0 q 4 -5 0 -10" />
        </g>
      </g>

      {/* right friend lifts a cup for a sip, then rests */}
      <g transform="translate(278 168)">
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            values={sip}
            keyTimes="0;0.3;0.48;0.55;0.62;0.8;1"
            dur="13s"
            repeatCount="indefinite"
            calcMode="spline"
            keySplines="0 0 1 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0.4 0 0.6 1;0 0 1 1"
          />
          <path d="M-2 0 C -8 3 -14 8 -18 12" fill="none" stroke="#f2a24e" strokeWidth="8" strokeLinecap="round" />
          <path d="M-16 10 C -20 12 -23 14 -26 16" fill="none" stroke={skin2} strokeWidth="4.8" strokeLinecap="round" />
          <g transform="translate(-30 8)">
            <ellipse cx="0" cy="13" rx="15" ry="4.2" fill="#fffdf8" stroke={d} strokeWidth="1.6" opacity="0.9" />
            <path d="M-10 2 h 20 l -2.4 12 a 7.6 7.6 0 0 1 -15.2 0 Z" fill="#fffdf8" stroke={d} strokeWidth="2" />
            <path d="M10 6 q 7 2 0 8" fill="none" stroke={d} strokeWidth="2" />
            <ellipse cx="0" cy="2" rx="10" ry="3.2" fill="#f2a24e" opacity="0.45" />
          </g>
        </g>
      </g>

      {/* chat bubbles lifted cleanly above each friend's head (hair tops at y=128) */}
      <g transform="translate(142 90)">
        <path d="M-23 -11 h 46 a 8 8 0 0 1 8 8 v 9 a 8 8 0 0 1 -8 8 h -19 l -9 7 v -7 h -18 a 8 8 0 0 1 -8 -8 v -9 a 8 8 0 0 1 8 -8 Z" fill="#fffdf8" stroke={d} strokeWidth="1.9" strokeLinejoin="round" />
        {[-10, 0, 10].map((cx, index) => (
          <circle key={cx} cx={cx} cy="2" r="2.5" fill={a}>
            <animate attributeName="opacity" values="0.28;1;0.28" keyTimes="0;0.5;1" dur="2.6s" begin={`${index * 0.42}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      <g transform="translate(272 90)">
        <path d="M-19 -10 h 38 a 8 8 0 0 1 8 8 v 8 a 8 8 0 0 1 -8 8 h -23 l -8 7 v -7 h -7 a 8 8 0 0 1 -8 -8 v -8 a 8 8 0 0 1 8 -8 Z" fill="#fffdf8" stroke={d} strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M0 5 C -5.5 0 -6.5 -3.2 -4.2 -5.2 C -2.4 -6.6 -0.8 -5.4 0 -4 C 0.8 -5.4 2.4 -6.6 4.2 -5.2 C 6.5 -3.2 5.5 0 0 5 Z" fill="#e87a9a">
          <animateTransform attributeName="transform" type="scale" values="1;1.1;1" keyTimes="0;0.5;1" dur="3.4s" repeatCount="indefinite" />
        </path>
      </g>
    </g>
  )
}

function OtherArt({ a, d, s }: ArtProps) {
  return (
    <g>
      <g transform="translate(210 128)">
        <circle r="82" fill="#fff" opacity="0.75" />
        <circle r="82" fill="none" stroke={d} strokeWidth="4" />
        <circle r="66" fill="none" stroke={a} strokeWidth="2" strokeDasharray="3 8" className="ts-ring" />
        <g stroke={d} strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 8 }).map((_, index) => {
            const angle = (index * Math.PI) / 4
            return (
              <line
                key={index}
                x1={Math.cos(angle) * 72}
                y1={Math.sin(angle) * 72}
                x2={Math.cos(angle) * 80}
                y2={Math.sin(angle) * 80}
              />
            )
          })}
        </g>
        <g className="ts-needle">
          <path d="M0 -58 L 12 0 L 0 10 L -12 0 Z" fill={a} />
          <path d="M0 58 L 12 0 L 0 -10 L -12 0 Z" fill={d} opacity="0.45" />
          <circle r="7" fill={d} />
          <circle r="3" fill="#fff" />
        </g>
      </g>
      <circle className="ts-orbit" cx="210" cy="128" r="104" fill="none" stroke={a} strokeWidth="2" strokeDasharray="6 12" opacity="0.5" />
      <circle cx="314" cy="128" r="7" fill={a}>
        <animate attributeName="cx" values="314;210;106;210;314" dur="14s" repeatCount="indefinite" />
        <animate attributeName="cy" values="128;24;128;232;128" dur="14s" repeatCount="indefinite" />
      </circle>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/*  Name-based art: gaming and wellness                                */
/* ------------------------------------------------------------------ */

function GamingArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* controller */}
      <g transform="translate(210 148)">
        <g className="ts-gamepad">
          <path
            d="M-74 -36 C -102 -34 -116 -8 -112 16 C -109 36 -94 46 -78 36 L -54 18 L 54 18 L 78 36 C 94 46 109 36 112 16 C 116 -8 102 -34 74 -36 Z"
            fill="#fffdf8"
            stroke={d}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M-74 -36 L 74 -36" stroke={d} strokeWidth="3" opacity="0.18" />
          {/* d-pad */}
          <g className="ts-dpad">
            <path d="M-58 -22 h 18 v -12 h 12 v 12 h 18 v 12 h -18 v 12 h -12 v -12 h -18 Z" fill={d} />
            <path d="M-48 -16 h 6 v -10 h 4 v 10 h 6 v 4 h -6 v 10 h -4 v -10 h -6 Z" fill="#fffdf8" opacity="0.22" />
          </g>
          {/* face buttons */}
          <g className="ts-press">
            <circle cx="58" cy="-22" r="9" fill="#f2b84b" stroke={d} strokeWidth="2" />
          </g>
          <g className="ts-press p2">
            <circle cx="78" cy="-8" r="9" fill={a} stroke={d} strokeWidth="2" />
          </g>
          <g className="ts-press p3">
            <circle cx="58" cy="6" r="9" fill={s} stroke={d} strokeWidth="2" />
          </g>
          <g className="ts-press p4">
            <circle cx="38" cy="-8" r="9" fill="#fff" stroke={d} strokeWidth="2" />
          </g>
          {/* sticks */}
          <circle cx="-16" cy="16" r="11" fill={s} stroke={d} strokeWidth="2.4" />
          <circle cx="-16" cy="16" r="5" fill={d} />
          <circle cx="22" cy="16" r="11" fill={s} stroke={d} strokeWidth="2.4" />
          <circle cx="22" cy="16" r="5" fill={d} />
          <rect x="-24" y="-24" width="12" height="5" rx="2.5" fill={d} opacity="0.35" />
          <rect x="26" y="-30" width="7" height="5" rx="2" fill={d} opacity="0.45" />
        </g>
      </g>
      {/* floating hearts */}
      <g transform="translate(70 88)">
        <g className="ts-float">
          <path d="M0 10 C -14 0 -16 -8 -10 -12 C -6 -15 -2 -12 0 -9 C 2 -12 6 -15 10 -12 C 16 -8 14 0 0 10 Z" fill={a} />
          <rect x="5" y="-8" width="4" height="4" fill="#fffdf8" opacity="0.7" />
        </g>
      </g>
      <g transform="translate(348 74)">
        <g className="ts-float delay2">
          <path d="M0 8 C -11 0 -13 -6 -8 -10 C -5 -12 -2 -10 0 -7 C 2 -10 5 -12 8 -10 C 13 -6 11 0 0 8 Z" fill={s} stroke={d} strokeWidth="1.8" />
        </g>
      </g>
      {/* game coin */}
      <g transform="translate(340 194)">
        <g className="ts-coin">
          <circle r="17" fill="#f2b84b" stroke={d} strokeWidth="2.4" />
          <circle r="11" fill="none" stroke="#fffdf8" strokeWidth="2" opacity="0.7" />
          <text x="0" y="6" textAnchor="middle" fontSize="16" fontFamily="Georgia, serif" fontWeight="700" fill={d}>M</text>
        </g>
      </g>
      {/* score bar */}
      <g transform="translate(62 200)">
        <rect x="0" y="0" width="84" height="12" rx="6" fill="#fffdf8" opacity="0.85" />
        <rect x="0" y="0" width="56" height="12" rx="6" fill={a} className="ts-bar b1" />
        <text x="0" y="34" fontSize="12" fontWeight="800" fill={d} opacity="0.75">P1</text>
        <text x="22" y="34" fontSize="12" fontWeight="700" fill={d} opacity="0.55">PLAYER ONE</text>
      </g>
    </g>
  )
}

function WellnessArt({ a, d, s }: ArtProps) {
  return (
    <g>
      <g transform="translate(210 132)" fill="none" stroke={a} strokeWidth="2.4">
        <circle className="ts-ripple" r="98" />
        <circle className="ts-ripple d1" r="82" />
        <circle className="ts-ripple d2" r="66" />
      </g>
      <circle cx="210" cy="132" r="88" fill={s} opacity="0.55" />
      {/* sun */}
      <g transform="translate(336 68)">
        <g className="ts-rays" stroke="#f0b62f" strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 10 }).map((_, index) => {
            const angle = (index * Math.PI * 2) / 10
            return (
              <line
                key={index}
                x1={Math.cos(angle) * 24}
                y1={Math.sin(angle) * 24}
                x2={Math.cos(angle) * 34}
                y2={Math.sin(angle) * 34}
              />
            )
          })}
        </g>
        <circle r="19" fill="#ffd45e" />
      </g>
      {/* leaves */}
      <g transform="translate(94 148)">
        <g className="ts-sway">
          <path d="M0 78 C -6 42 -20 16 -40 -4" fill="none" stroke={d} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="-32" cy="4" rx="20" ry="9" fill={a} opacity="0.65" transform="rotate(-40 -32 4)" />
          <ellipse cx="-16" cy="24" rx="18" ry="8" fill={s} transform="rotate(30 -16 24)" />
          <ellipse cx="-10" cy="50" rx="20" ry="8" fill={a} opacity="0.65" transform="rotate(-28 -10 50)" />
        </g>
      </g>
      <g transform="translate(326 148)">
        <g className="ts-sway" style={{ animationDelay: '-2.2s' }}>
          <path d="M0 78 C 6 42 20 16 40 -4" fill="none" stroke={d} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="32" cy="4" rx="20" ry="9" fill={a} opacity="0.65" transform="rotate(40 32 4)" />
          <ellipse cx="16" cy="24" rx="18" ry="8" fill={s} transform="rotate(-30 16 24)" />
        </g>
      </g>
      {/* meditating person on a cushion */}
      <g transform="translate(210 198)">
        <g className="ts-breathe">
          <ellipse cx="0" cy="4" rx="62" ry="14" fill={s} stroke={d} strokeWidth="2.2" />
          <path d="M-42 2 C -34 -14 -22 -22 0 -22 C 22 -22 34 -14 42 2 C 24 10 -24 10 -42 2 Z" fill={a} />
          <path d="M-30 -6 C -18 4 18 4 30 -6" fill="none" stroke={d} strokeWidth="2" opacity="0.4" />
          <circle cx="0" cy="-48" r="18" fill={s} stroke={d} strokeWidth="2.6" />
          <path d="M-17 -52 a 17 17 0 0 1 34 0 c -6 -8 -12 -10 -17 -10 c -5 0 -11 2 -17 10 Z" fill={d} />
          <circle cx="-6.4" cy="-48" r="2.4" fill={d} />
          <circle cx="6.4" cy="-48" r="2.4" fill={d} />
          <path d="M-5 -41 q 5 4 10 0" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round" />
          <path d="M-24 -24 C -38 -22 -44 -12 -40 -2 M24 -24 C 38 -22 44 -12 40 -2" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" />
          <circle cx="-42" cy="-2" r="6" fill={s} stroke={d} strokeWidth="2" />
          <circle cx="42" cy="-2" r="6" fill={s} stroke={d} strokeWidth="2" />
        </g>
      </g>
      {/* tea cup */}
      <g transform="translate(88 206)">
        <g className="ts-float delay">
          <path d="M-18 -8 h 36 v 14 a 12 12 0 0 1 -12 12 h -12 a 12 12 0 0 1 -12 -12 Z" fill="#fffdf8" stroke={d} strokeWidth="2.2" />
          <path d="M18 -3 q 10 2 0 12" fill="none" stroke={d} strokeWidth="2.2" />
          <ellipse cx="0" cy="-8" rx="18" ry="4.4" fill={a} opacity="0.55" />
          <path className="ts-steam" d="M-6 -15 q -5 -7 0 -12 M6 -15 q 5 -7 0 -12" fill="none" stroke={d} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </g>
      </g>
      {/* heart */}
      <g transform="translate(344 190)">
        <g className="ts-float">
          <path d="M0 10 C -13 1 -15 -6 -9 -10 C -5 -12 -1 -10 0 -7 C 1 -10 5 -12 9 -10 C 15 -6 13 1 0 10 Z" fill="#e87a9a" opacity="0.9" />
        </g>
      </g>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/*  Extra animated banner templates (work with every theme palette)    */
/* ------------------------------------------------------------------ */

function AuroraArt({ a, d, s }: ArtProps) {
  void a
  void s
  return (
    <g>
      <defs>
        <linearGradient id="aurSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1230" />
          <stop offset="100%" stopColor="#243563" />
        </linearGradient>
        <linearGradient id="aurBandA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fe3b0" stopOpacity="0" />
          <stop offset="50%" stopColor="#7de0b4" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#7a8fe8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="aurBandB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c7f7d6" stopOpacity="0" />
          <stop offset="55%" stopColor="#9fe6d0" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#b38bea" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="18" y="22" width="384" height="216" rx="26" fill="url(#aurSky)" />
      {/* quiet night stars */}
      <g fill="#f4f1de">
        {[[60, 52, 1.4], [120, 40, 1.1], [188, 58, 1.5], [250, 42, 1.2], [300, 66, 1.4], [372, 86, 1.1], [86, 92, 1.1]].map(([x, y, r], index) => (
          <circle key={index} cx={x} cy={y} r={r} opacity="0.7" />
        ))}
      </g>
      {/* soft moon with a faint halo */}
      <circle cx="334" cy="74" r="42" fill="#f3e2a0" opacity="0.12" />
      <path d="M340 54 A 20 20 0 1 0 340 94 A 15 15 0 1 1 340 54 Z" fill="#f6e9b4" />
      {/* slow curtains of northern light */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-14 0;14 0;-14 0" dur="18s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite" />
        <path d="M44 30 C 64 92 52 140 70 200 L 118 200 C 104 140 120 86 100 30 Z" fill="url(#aurBandA)" opacity="0.9" />
        <path d="M126 24 C 142 80 128 138 146 198 L 214 198 C 196 132 210 78 190 24 Z" fill="url(#aurBandB)" opacity="0.8" />
        <path d="M206 30 C 226 92 210 144 232 200 L 286 200 C 268 140 282 86 262 30 Z" fill="url(#aurBandA)" opacity="0.7" />
        <path d="M284 26 C 300 86 286 140 306 198 L 350 198 C 336 140 348 82 330 26 Z" fill="url(#aurBandB)" opacity="0.55" />
      </g>
      <ellipse cx="210" cy="120" rx="150" ry="60" fill="#9fe6d0" opacity="0.08">
        <animate attributeName="opacity" values="0.05;0.14;0.05" dur="10s" repeatCount="indefinite" />
      </ellipse>
      {/* hills and swaying pines */}
      <path d="M18 204 C 96 168 156 186 222 196 C 292 186 344 170 402 198 L 402 238 L 18 238 Z" fill="#14203d" />
      <path d="M18 218 C 100 196 190 212 270 216 C 330 218 370 208 402 214 L 402 238 L 18 238 Z" fill="#0d1730" />
      {[[54, 208, 16], [82, 204, 12], [110, 208, 14], [332, 210, 15], [360, 206, 12], [386, 212, 10]].map(([x, y, h], index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <g className="ts-sway" style={{ animationDelay: `${-index * 0.6}s` }}>
            <path d={`M0 ${-h} L ${h * 0.5} 0 L ${-h * 0.5} 0 Z`} fill="#0a1228" />
            <rect x="-1.6" y="0" width="3.2" height="6" fill="#0a1228" />
          </g>
        </g>
      ))}
      {/* warm log cabin with a softly rising chimney smoke */}
      <g transform="translate(212 208)">
        <rect x="-24" y="-20" width="48" height="24" rx="3" fill="#2a2338" />
        <path d="M-30 -18 L 0 -40 L 30 -18 Z" fill="#3a2f4d" />
        <rect x="-7" y="-12" width="14" height="16" rx="2" fill="#ffd66b" />
        <rect x="-19" y="-14" width="8" height="8" rx="1.5" fill="#ffd66b" opacity="0.9" />
        <rect x="11" y="-14" width="8" height="8" rx="1.5" fill="#ffd66b" opacity="0.75" />
        <rect x="14" y="-38" width="7" height="18" rx="1.5" fill="#42365a" />
        <circle cx="17" cy="-42" r="3.6" fill="#d9d4e6" opacity="0.45">
          <animate attributeName="cy" values="-42;-60;-80" dur="5.6s" repeatCount="indefinite" />
          <animate attributeName="r" values="3.2;4.6;6" dur="5.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.45;0.22;0" dur="5.6s" repeatCount="indefinite" />
        </circle>
        <circle cx="20" cy="-52" r="4.4" fill="#d9d4e6" opacity="0.35">
          <animate attributeName="cy" values="-42;-62;-86" dur="7s" begin="-2.2s" repeatCount="indefinite" />
          <animate attributeName="r" values="3.6;5.2;6.6" dur="7s" begin="-2.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.4;0.18;0" dur="7s" begin="-2.2s" repeatCount="indefinite" />
        </circle>
      </g>
      <g fill="#f4f1de" opacity="0.6">
        {[[146, 44, 1.2], [268, 30, 1.1], [356, 48, 1.3], [42, 76, 1]].map(([x, y, r], index) => (
          <circle key={index} cx={x} cy={y} r={r} />
        ))}
      </g>
    </g>
  )
}

function OrbitArt({ a, d, s }: ArtProps) {
  void a
  void d
  void s
  const orbit = (rx: number, ry: number) => `M ${rx} 0 A ${rx} ${ry} 0 1 1 ${-rx} 0 A ${rx} ${ry} 0 1 1 ${rx} 0`
  return (
    <g>
      <defs>
        <radialGradient id="orbSky" cx="50%" cy="45%" r="72%">
          <stop offset="0%" stopColor="#1b2547" />
          <stop offset="100%" stopColor="#0b1124" />
        </radialGradient>
        <radialGradient id="orbSun" cx="42%" cy="40%" r="64%">
          <stop offset="0%" stopColor="#fff6c9" />
          <stop offset="55%" stopColor="#ffc94d" />
          <stop offset="100%" stopColor="#f08a2a" />
        </radialGradient>
        <radialGradient id="orbEarth" cx="36%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#9fe0ff" />
          <stop offset="55%" stopColor="#3f8fcf" />
          <stop offset="100%" stopColor="#1c3f6e" />
        </radialGradient>
      </defs>
      <rect x="18" y="20" width="384" height="220" rx="26" fill="url(#orbSky)" />
      {/* distant stars */}
      <g fill="#f4f1de" opacity="0.6">
        {[[58, 52, 1.2], [96, 92, 0.9], [330, 48, 1.3], [368, 96, 1], [70, 182, 1], [350, 190, 1.2], [300, 36, 0.9], [120, 210, 0.9]].map(([x, y, r], index) => (
          <circle key={index} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g transform="translate(206 132)">
        {/* orbit paths */}
        <g fill="none" stroke="#8fa3d8" strokeWidth="1" opacity="0.26">
          <ellipse rx="40" ry="32" />
          <ellipse rx="66" ry="48" />
          <ellipse rx="92" ry="68" />
          <ellipse rx="118" ry="84" />
          <ellipse rx="144" ry="96" />
          <ellipse rx="168" ry="104" />
        </g>
        {/* the sun with a soft corona */}
        <circle r="52" fill="#ffc94d" opacity="0.1" />
        <circle r="38" fill="#ffc94d" opacity="0.16" />
        <circle r="28" fill="url(#orbSun)" />
        <circle r="28" fill="none" stroke="#ffe9a8" strokeWidth="1" opacity="0.5" />
        {/* Mercury */}
        <g>
          <animateMotion dur="7s" repeatCount="indefinite" path={orbit(40, 32)} />
          <circle r="4.2" fill="#c9b7a4" />
          <circle cx="-1.2" cy="-1.2" r="1.4" fill="#fff" opacity="0.4" />
        </g>
        {/* Venus */}
        <g>
          <animateMotion dur="11s" repeatCount="indefinite" path={orbit(66, 48)} begin="-3s" />
          <circle r="6.4" fill="#e8c07a" />
          <path d="M-5 -1 q 5 -2 10 0 M-5 2 q 5 2 10 0" fill="none" stroke="#c99a52" strokeWidth="1.4" opacity="0.7" />
        </g>
        {/* Earth with clouds and a small moon */}
        <g>
          <animateMotion dur="16s" repeatCount="indefinite" path={orbit(92, 68)} begin="-6s" />
          <circle r="8.4" fill="url(#orbEarth)" />
          <path d="M-4 -3 q 4 -3 8 -1 M-3 2 q 5 -2 8 1 M1 -7 q 2 2 0 5" fill="none" stroke="#7fc97b" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <g>
            <animateMotion dur="3.6s" repeatCount="indefinite" path="M 14 0 A 14 6 0 1 1 -14 0 A 14 6 0 1 1 14 0" />
            <circle r="2.6" fill="#d9d6cf" />
          </g>
        </g>
        {/* Mars */}
        <g>
          <animateMotion dur="22s" repeatCount="indefinite" path={orbit(118, 84)} begin="-11s" />
          <circle r="6" fill="#cf6a44" />
          <circle cx="-2" cy="-2" r="1.6" fill="#f0b08a" opacity="0.6" />
        </g>
        {/* Jupiter with cloud bands, a moon and the red spot */}
        <g>
          <animateMotion dur="30s" repeatCount="indefinite" path={orbit(144, 96)} begin="-4s" />
          <circle r="12.5" fill="#d9a878" />
          <path d="M-11 -5 q 11 -4 22 0 M-12 2 q 12 4 24 0 M-8 8 q 8 2 16 0" fill="none" stroke="#b47f52" strokeWidth="2.2" opacity="0.75" />
          <ellipse cx="4" cy="3" rx="3.2" ry="2" fill="#b8583f" opacity="0.85" />
          <g>
            <animateMotion dur="4.8s" repeatCount="indefinite" path="M 20 0 A 20 8 0 1 1 -20 0 A 20 8 0 1 1 20 0" />
            <circle r="2.2" fill="#e6dfd0" />
          </g>
        </g>
        {/* Saturn with tilted rings */}
        <g>
          <animateMotion dur="38s" repeatCount="indefinite" path={orbit(168, 104)} begin="-16s" />
          <circle r="10" fill="#e6cf9a" />
          <ellipse rx="19" ry="5" fill="none" stroke="#d6b878" strokeWidth="3" transform="rotate(-18)" />
          <ellipse rx="15" ry="3.4" fill="none" stroke="#f0ddb0" strokeWidth="1.2" transform="rotate(-18)" />
        </g>
      </g>
    </g>
  )
}

function BloomArt({ a, d, s }: ArtProps) {
  return (
    <g>
      {/* soft sky wash */}
      <path d="M18 24 C 90 10 330 14 402 30 L402 92 C 330 76 90 76 18 92 Z" fill={s} opacity="0.5" />
      {/* soil bed */}
      <path d="M18 205 C 90 188 330 188 402 205 L402 240 L18 240 Z" fill={d} opacity="0.16" />
      <path d="M18 205 C 90 196 330 196 402 205" fill="none" stroke={d} strokeWidth="2" opacity="0.28" />
      {/* sun with gentle breathing glow */}
      <g transform="translate(332 62)">
        <circle r="26" fill="#ffd45e" opacity="0.95" />
        <circle r="34" fill="none" stroke="#f0b62f" strokeWidth="2" opacity="0.35">
          <animate attributeName="r" values="30;38;30" dur="6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.45;0.15;0.45" dur="6s" repeatCount="indefinite" />
        </circle>
      </g>
      {/* trellis */}
      <g stroke={d} strokeWidth="2" opacity="0.45" strokeLinecap="round">
        <line x1="62" y1="205" x2="62" y2="96" />
        <line x1="92" y1="205" x2="92" y2="96" />
        <line x1="52" y1="170" x2="102" y2="170" />
        <line x1="52" y1="138" x2="102" y2="138" />
        <line x1="52" y1="106" x2="102" y2="106" />
      </g>
      {/* climbing vine */}
      <path d="M77 205 C 70 175 84 150 76 120 C 70 95 82 80 77 62" fill="none" stroke={a} strokeWidth="3" strokeLinecap="round" />
      {[{x:72,y:178},{x:84,y:152},{x:70,y:126},{x:82,y:100}].map((leaf,index) => (
        <ellipse key={index} cx={leaf.x} cy={leaf.y} rx="10" ry="5" fill={s} stroke={a} strokeWidth="1.2" transform={`rotate(${index % 2 === 0 ? -28 : 24} ${leaf.x} ${leaf.y})`}>
          <animateTransform attributeName="transform" type="rotate" values={`${index % 2 === 0 ? -28 : 24} ${leaf.x} ${leaf.y};${index % 2 === 0 ? -18 : 34} ${leaf.x} ${leaf.y};${index % 2 === 0 ? -28 : 24} ${leaf.x} ${leaf.y}`} dur="4.6s" begin={`${index * 0.4}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      {/* flower beds */}
      {[
        {x:150,y:205,h:72,r:22,color:s,delay:'0s'},
        {x:224,y:207,h:96,r:28,color:a,delay:'-1.4s'},
        {x:300,y:203,h:78,r:24,color:s,delay:'-2.6s'},
      ].map((flower,index) => (
        <g key={index} transform={`translate(${flower.x} ${flower.y})`}>
          <g className="ts-sway" style={{animationDelay: flower.delay}}>
            <path d={`M0 8 C -10 ${-flower.h * 0.4} 10 ${-flower.h * 0.7} 0 ${-flower.h}`} fill="none" stroke={d} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="16" cy={-flower.h * 0.42} rx="15" ry="6" fill={d} opacity="0.5" transform={`rotate(-24 16 ${-flower.h * 0.42})`} />
            <ellipse cx="-16" cy={-flower.h * 0.62} rx="14" ry="6" fill={a} opacity="0.55" transform={`rotate(22 -16 ${-flower.h * 0.62})`} />
            <g transform={`translate(0 ${-flower.h})`}>
              {[0,60,120,180,240,300].map((deg) => (
                <ellipse key={deg} cx="0" cy={-flower.r * 0.78} rx={flower.r * 0.42} ry={flower.r * 0.72} fill={flower.color} stroke={a} strokeWidth="1.4" transform={`rotate(${deg})`} />
              ))}
              <circle r={flower.r * 0.42} fill="#f6d06a" />
              <circle r={flower.r * 0.2} fill={d} opacity="0.35" />
            </g>
          </g>
        </g>
      ))}
      {/* watering can */}
      <g transform="translate(356 190)">
        <g className="ts-float slow">
          <rect x="-18" y="-12" width="34" height="20" rx="5" fill={a} />
          <path d="M16 -6 L 34 -16 L 34 -2 L 16 4 Z" fill={a} />
          <rect x="-24" y="-8" width="8" height="4" rx="2" fill={d} opacity="0.7" />
          <circle cx="-6" cy="-18" r="9" fill="none" stroke={d} strokeWidth="3" />
        </g>
      </g>
      {/* butterfly */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="120 96;176 78;232 104;120 96" dur="9s" repeatCount="indefinite" />
        <ellipse cx="-6" cy="0" rx="7" ry="5" fill={a} opacity="0.8" transform="rotate(-20)" />
        <ellipse cx="6" cy="0" rx="7" ry="5" fill={s} opacity="0.85" transform="rotate(20)" />
        <line x1="0" y1="-6" x2="0" y2="6" stroke={d} strokeWidth="1.4" />
      </g>
    </g>
  )
}
function SummitArt({ a, d, s }: ArtProps) {
  return (
    <g>
      <rect x="18" y="20" width="384" height="220" rx="26" fill={s} opacity="0.25" />
      {/* clouds */}
      <g fill="#fff" opacity="0.7">
        <ellipse cx="92" cy="54" rx="34" ry="11">
          <animate attributeName="cx" values="92;104;92" dur="18s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="310" cy="46" rx="42" ry="12">
          <animate attributeName="cx" values="310;296;310" dur="22s" repeatCount="indefinite" />
        </ellipse>
      </g>
      {/* back mountains */}
      <path d="M18 205 L 96 118 L 150 170 L 206 96 L 278 176 L 332 128 L 402 205 Z" fill={s} opacity="0.75" />
      {/* main mountain */}
      <path d="M74 232 L 206 54 L 338 232 Z" fill={a} />
      <path d="M206 54 L 238 98 L 208 88 L 198 108 L 176 84 L 156 98 Z" fill="#fffdf8" opacity="0.92" />
      <path d="M206 54 L 226 82 L 194 78 L 206 96 L 182 82 Z" fill="#fff" opacity="0.45" />
      {/* winding trail */}
      <path d="M118 228 C 150 196 182 184 206 152 C 226 126 238 108 232 88" fill="none" stroke={d} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 10" opacity="0.7" />
      {/* pine trees */}
      {[[108,210],[132,202],[300,212],[322,204]].map(([x,y],index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <path d="M0 0 L -12 24 L 12 24 Z" fill={d} opacity="0.75" />
          <rect x="-2" y="24" width="4" height="8" fill={d} opacity="0.6" />
        </g>
      ))}
      {/* flag at summit */}
      <g transform="translate(206 54)">
        <g className="ts-sway">
          <line x1="0" y1="0" x2="0" y2="-46" stroke={d} strokeWidth="4" strokeLinecap="round" />
          <path d="M0 -44 C 16 -50 30 -40 46 -44 L 46 -24 C 30 -20 16 -30 0 -24 Z" fill={a} stroke={d} strokeWidth="2" />
          <circle cx="0" cy="-50" r="4.4" fill="#f4c04e" />
        </g>
      </g>
      {/* hiker on trail */}
      <g>
        <animateMotion dur="16s" repeatCount="indefinite" path="M118 228 C 150 196 182 184 206 152 C 226 126 238 108 232 88" />
        <circle cx="0" cy="-12" r="4" fill="#f0c097" />
        <path d="M0 -8 L 0 6 M -5 0 L 5 0 M -4 12 L 0 6 L 4 12" stroke={d} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      {/* foreground grass */}
      <path d="M18 232 C 90 220 330 220 402 232 L402 248 L18 248 Z" fill={d} opacity="0.22" />
    </g>
  )
}
function TideArt({ a, d, s }: ArtProps) {
  const waveRoll = (dur: string, dx: number, dy: number, begin: string) => (
    <animateTransform
      attributeName="transform"
      type="translate"
      values={`0 0;${dx} ${-dy};${dx * 2} 0;${dx} ${dy};0 0`}
      keyTimes="0;0.25;0.5;0.75;1"
      dur={dur}
      begin={begin}
      calcMode="spline"
      keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"
      repeatCount="indefinite"
    />
  )
  const gull = (x: number, y: number, scale: number, dur: string, begin: string) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;18 -8;34 -3;16 5;0 0" keyTimes="0;0.28;0.55;0.8;1" dur={dur} begin={begin} repeatCount="indefinite" />
        <path d="M0 0 C -3 -4 -6 -5 -9 -4" fill="none" stroke={d} strokeWidth="2.2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0;12;-8;4;0" keyTimes="0;0.25;0.5;0.75;1" dur="2.2s" begin={begin} repeatCount="indefinite" />
        </path>
        <path d="M0 0 C 3 -4 6 -5 9 -4" fill="none" stroke={d} strokeWidth="2.2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0;-12;8;-4;0" keyTimes="0;0.25;0.5;0.75;1" dur="2.2s" begin={begin} repeatCount="indefinite" />
        </path>
      </g>
    </g>
  )
  return (
    <g>
      <defs>
        <linearGradient id="tideSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a9daf2" />
          <stop offset="68%" stopColor="#e2f2fa" />
          <stop offset="100%" stopColor="#fff0d2" />
        </linearGradient>
        <linearGradient id="tideSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72c5e0" />
          <stop offset="100%" stopColor="#28769c" />
        </linearGradient>
      </defs>

      {/* sky and warm sun */}
      <rect x="0" y="0" width="420" height="164" fill="url(#tideSky)" />
      <g transform="translate(332 58)">
        <circle r="44" fill="#ffd45e" opacity="0.22">
          <animate attributeName="r" values="40;48;40" dur="6.5s" repeatCount="indefinite" />
        </circle>
        <circle r="26" fill="#ffd45e" />
        <g stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" opacity="0.72">
          {Array.from({ length: 8 }).map((_, index) => {
            const angle = (index * Math.PI) / 4
            return (
              <line
                key={index}
                x1={Math.cos(angle) * 32}
                y1={Math.sin(angle) * 32}
                x2={Math.cos(angle) * 40}
                y2={Math.sin(angle) * 40}
              />
            )
          })}
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="60s" repeatCount="indefinite" />
        </g>
      </g>

      {/* drifting clouds */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-16 0;22 -2;44 1;18 0;-16 0" keyTimes="0;0.3;0.58;0.82;1" dur="28s" repeatCount="indefinite" />
        <g transform="translate(88 56)">
          <ellipse cx="0" cy="0" rx="34" ry="12" fill="#fff" opacity="0.92" />
          <ellipse cx="14" cy="-9" rx="20" ry="12" fill="#fff" opacity="0.92" />
          <ellipse cx="-16" cy="-5" rx="16" ry="10" fill="#fff" opacity="0.86" />
        </g>
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="10 0;-18 1;-4 0;10 0" keyTimes="0;0.5;0.8;1" dur="34s" repeatCount="indefinite" />
        <g transform="translate(242 84) scale(0.75)">
          <ellipse cx="0" cy="0" rx="28" ry="9" fill="#fff" opacity="0.72" />
          <ellipse cx="10" cy="-6" rx="16" ry="9" fill="#fff" opacity="0.72" />
        </g>
      </g>

      {/* far islands on the horizon */}
      <path d="M0 158 C 26 142 54 140 82 149 C 98 154 110 156 122 158 Z" fill={d} opacity="0.3" />
      <path d="M286 158 C 308 144 334 140 358 148 C 378 153 394 156 410 158 Z" fill={d} opacity="0.24" />

      {/* the sea */}
      <rect x="0" y="156" width="420" height="104" fill="url(#tideSea)" />
      {/* shimmering sun glitter on the water */}
      <g fill="#fff6c4">
        <rect x="314" y="162" width="36" height="3" rx="1.5" opacity="0.8">
          <animate attributeName="x" values="312;318;312" dur="4.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0.9;0.5" dur="4.2s" repeatCount="indefinite" />
        </rect>
        <rect x="320" y="170" width="24" height="2.8" rx="1.4" opacity="0.7">
          <animate attributeName="x" values="324;316;324" dur="3.6s" repeatCount="indefinite" />
        </rect>
        <rect x="308" y="179" width="44" height="2.6" rx="1.3" opacity="0.65">
          <animate attributeName="x" values="304;314;304" dur="4.8s" repeatCount="indefinite" />
        </rect>
      </g>

      {/* bobbing red-and-white buoy */}
      <g transform="translate(88 172)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-8 0 12;8 0 12;-8 0 12" dur="3.8s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 -2;0 3;0 -2" dur="3.8s" additive="sum" repeatCount="indefinite" />
          <path d="M-8 10 L 8 10 L 5 -8 L -5 -8 Z" fill="#fffdf8" stroke={d} strokeWidth="1.6" />
          <path d="M-7 2 L 7 2 L 6 -3 L -6 -3 Z" fill="#e8654f" />
          <circle cx="0" cy="-10" r="3" fill="#e8654f" />
        </g>
      </g>

      {/* sailboat riding the swell */}
      <g transform="translate(200 116)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="-8 0;10 -4;22 0;4 3;-8 0" keyTimes="0;0.28;0.55;0.8;1" dur="14s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="rotate" values="-3.2 0 32;2.6 0 32;-2.2 0 32;2.4 0 32;-3.2 0 32" keyTimes="0;0.25;0.5;0.75;1" dur="5.8s" additive="sum" repeatCount="indefinite" />
          {/* reflection */}
          <path d="M-40 58 q 14 6 28 0 q 14 -6 28 0 q 12 5 24 0" fill="none" stroke={d} strokeWidth="3" opacity="0.2" strokeLinecap="round" />
          {/* mast */}
          <line x1="0" y1="-80" x2="0" y2="30" stroke="#8a5a3a" strokeWidth="3.2" strokeLinecap="round" />
          {/* main sail and front sail */}
          <path d="M4 -76 L 4 26 L 46 26 Z" fill="#fffdf8" stroke={d} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M-4 -64 L -4 26 L -36 26 Z" fill={s} stroke={d} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M4 -46 L 30 -30 M4 -26 L 38 -8 M-4 -36 L -24 -18 M-4 -14 L -28 4" stroke={a} strokeWidth="2" opacity="0.45" strokeLinecap="round" />
          <path d="M0 -80 L -16 -74 L 0 -68 Z" fill="#e8654f">
            <animateTransform attributeName="transform" type="rotate" values="-4 0 -74;5 0 -74;-4 0 -74" dur="1.8s" repeatCount="indefinite" />
          </path>
          {/* hull */}
          <path d="M-48 30 L 48 30 C 40 46 24 54 2 54 C -20 54 -38 46 -48 30 Z" fill={a} stroke={d} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M-48 30 L 48 30" stroke="#fff" strokeWidth="3" opacity="0.55" strokeLinecap="round" />
          <path d="M-30 38 L 34 38" stroke="#fff" strokeWidth="2.4" opacity="0.35" strokeLinecap="round" />
          <circle cx="-18" cy="44" r="2.6" fill="#fffdf8" opacity="0.85" />
          <circle cx="2" cy="45" r="2.6" fill="#fffdf8" opacity="0.85" />
          <circle cx="22" cy="43" r="2.6" fill="#fffdf8" opacity="0.85" />
        </g>
      </g>

      {/* four layered rolling waves with moving foam crests */}
      <g>
        <g>
          {waveRoll('8.2s', 12, 3.2, '0s')}
          <path d="M-60 182 C -12 170 34 192 80 182 C 126 172 172 192 218 182 C 264 172 310 192 356 182 C 402 172 444 190 490 182 L490 260 L-60 260 Z" fill="#9cd9ec" opacity="0.85" />
          <path d="M-60 182 C -12 170 34 192 80 182 C 126 172 172 192 218 182 C 264 172 310 192 356 182 C 402 172 444 190 490 182" fill="none" stroke="#ffffff" strokeWidth="3.2" opacity="0.85" strokeLinecap="round" />
        </g>
        <g>
          {waveRoll('6.8s', -14, 4.2, '-2s')}
          <path d="M-60 200 C -10 186 38 212 86 200 C 134 188 182 212 230 200 C 278 188 326 212 374 200 C 422 188 456 210 496 200 L496 260 L-60 260 Z" fill="#68bddb" opacity="0.92" />
          <path d="M-60 200 C -10 186 38 212 86 200 C 134 188 182 212 230 200 C 278 188 326 212 374 200 C 422 188 456 210 496 200" fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.92" strokeLinecap="round" />
          <path d="M74 198 q 8 -7 16 0 M218 198 q 8 -7 16 0 M362 198 q 8 -7 16 0" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.8" strokeLinecap="round" />
        </g>
        <g>
          {waveRoll('5.6s', 16, 4.8, '-3.4s')}
          <path d="M-60 218 C -8 204 42 232 94 218 C 146 204 196 232 248 218 C 300 204 350 232 402 218 C 446 206 474 228 506 218 L506 260 L-60 260 Z" fill="#3f99bd" opacity="0.94" />
          <path d="M-60 218 C -8 204 42 232 94 218 C 146 204 196 232 248 218 C 300 204 350 232 402 218 C 446 206 474 228 506 218" fill="none" stroke="#ffffff" strokeWidth="4.4" opacity="0.95" strokeLinecap="round" />
        </g>
        <g>
          {waveRoll('7.4s', -18, 3.8, '-4.8s')}
          <path d="M-60 236 C -6 224 44 250 96 236 C 148 222 198 250 250 236 C 302 222 352 250 404 236 C 446 224 474 246 506 236 L506 260 L-60 260 Z" fill={d} opacity="0.9" />
          <path d="M-60 236 C -6 224 44 250 96 236 C 148 222 198 250 250 236 C 302 222 352 250 404 236 C 446 224 474 246 506 236" fill="none" stroke="#fff" strokeWidth="4.2" opacity="0.88" strokeLinecap="round" />
          <path d="M116 250 q 12 -4 24 0 M264 251 q 12 -4 24 0 M382 248 q 10 -3 20 0" fill="none" stroke="#fff" strokeWidth="2.2" opacity="0.4" strokeLinecap="round" />
        </g>
      </g>

      {/* two seagulls gliding above the water */}
      {gull(92, 114, 1, '16s', '0s')}
      {gull(146, 94, 0.78, '20s', '-6s')}
    </g>
  )
}

function TravelArt({ a, d, s }: ArtProps) {
  return (
    <g>
      <defs>
        <linearGradient id="travelSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a8d8f0" />
          <stop offset="62%" stopColor="#e6f2f6" />
          <stop offset="100%" stopColor="#ffeccf" />
        </linearGradient>
        <linearGradient id="travelLake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8ecfe6" />
          <stop offset="100%" stopColor="#4f99b8" />
        </linearGradient>
      </defs>
      <rect x="24" y="24" width="372" height="212" rx="26" fill="url(#travelSky)" />
      {/* warm sun */}
      <g transform="translate(334 62)">
        <circle r="40" fill="#ffd45e" opacity="0.22" />
        <circle r="23" fill="#ffd45e" />
      </g>
      {/* soft drifting clouds */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-8 0;18 -2;32 1;10 0;-8 0" keyTimes="0;0.32;0.6;0.82;1" dur="30s" repeatCount="indefinite" />
        <g transform="translate(116 62)">
          <ellipse cx="0" cy="0" rx="30" ry="10" fill="#fff" opacity="0.92" />
          <ellipse cx="12" cy="-8" rx="18" ry="10" fill="#fff" opacity="0.92" />
          <ellipse cx="-14" cy="-4" rx="14" ry="8" fill="#fff" opacity="0.88" />
        </g>
      </g>
      {/* distant birds */}
      <g transform="translate(182 82)" fill="none" stroke={d} strokeWidth="1.8" strokeLinecap="round" opacity="0.65">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;22 -6;42 -2;0 0" dur="18s" repeatCount="indefinite" />
          <path d="M-8 0 q 4 -4 8 0 q 4 -4 8 0" />
          <path d="M12 -8 q 3 -3 6 0 q 3 -3 6 0" />
        </g>
      </g>
      {/* layered snow-capped mountains */}
      <path d="M24 176 L 88 112 L 138 154 L 198 92 L 266 160 L 314 124 L 396 176 L 396 236 L 24 236 Z" fill={s} opacity="0.9" />
      <path d="M198 92 L 222 118 L 208 112 L 198 124 L 184 112 L 174 118 Z" fill="#fffdf8" opacity="0.92" />
      <path d="M88 112 L 106 130 L 95 125 L 86 134 L 74 125 Z" fill="#fffdf8" opacity="0.85" />
      {/* tranquil alpine lake with gentle shimmer */}
      <path d="M24 174 H 396 V 196 H 24 Z" fill="url(#travelLake)" opacity="0.88" />
      <g stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.42">
        <line x1="124" y1="181" x2="156" y2="181">
          <animate attributeName="x1" values="120;132;120" dur="5s" repeatCount="indefinite" />
        </line>
        <line x1="258" y1="186" x2="294" y2="186">
          <animate attributeName="x1" values="254;266;254" dur="6.2s" repeatCount="indefinite" />
        </line>
      </g>
      {/* green hills and foreground */}
      <path d="M24 196 C 90 172 150 184 210 192 C 280 174 340 182 396 196 L 396 236 L 24 236 Z" fill={a} opacity="0.85" />
      <path d="M24 214 C 100 198 170 212 250 214 C 300 208 350 204 396 212 L 396 236 L 24 236 Z" fill={d} opacity="0.58" />
      {/* swaying pine trees */}
      {[[48, 206, 20], [66, 204, 15], [352, 204, 18], [372, 208, 14]].map(([px, py, ph], idx) => (
        <g key={idx} transform={`translate(${px} ${py})`}>
          <g className="ts-sway" style={{ animationDelay: `${-idx * 0.7}s` }}>
            <path d={`M0 ${-ph} L ${ph * 0.45} 0 L ${-ph * 0.45} 0 Z`} fill="#2d5f47" />
            <rect x="-1.6" y="0" width="3.2" height="6" fill="#5e432c" />
          </g>
        </g>
      ))}
      {/* winding scenic road with center dashes scrolling backward to match forward travel */}
      <path d="M126 236 C 176 216 236 216 266 196 C 284 186 268 180 282 174 L 296 174 C 288 182 308 190 294 202 C 266 224 216 224 204 236 Z" fill="#f6e6c8" stroke={d} strokeWidth="1.6" opacity="0.95" />
      <path d="M168 234 C 206 218 250 216 276 198" fill="none" stroke={d} strokeWidth="1.8" strokeDasharray="5 7" strokeLinecap="round" opacity="0.4">
        <animate attributeName="stroke-dashoffset" from="0" to="24" dur="1.8s" repeatCount="indefinite" />
      </path>
      {/* trail signpost */}
      <g transform="translate(106 198)">
        <rect x="-3" y="-30" width="6" height="54" rx="3" fill="#8f603a" />
        <g transform="translate(0 -32)">
          <path d="M-24 -10 h 40 l 10 10 l -10 10 h -40 Z" fill={a} stroke={d} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M-12 0 h 20 M2 -4.5 l 5 4.5 l -5 4.5" fill="none" stroke="#fffdf8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      {/* camper van cruising forward with gentle road bounce and matching forward-spinning wheels */}
      <g transform="translate(248 202)">
        {/* soft trailing exhaust/breeze wisps behind the van */}
        <g stroke="#fffdf8" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
          <line x1="-50" y1="6" x2="-64" y2="6">
            <animate attributeName="x1" values="-48;-60;-48" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="x2" values="-62;-78;-62" dur="1.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0.1;0.7" dur="1.4s" repeatCount="indefinite" />
          </line>
          <line x1="-52" y1="-2" x2="-68" y2="-2">
            <animate attributeName="x1" values="-48;-64;-48" dur="1.9s" begin="-0.6s" repeatCount="indefinite" />
            <animate attributeName="x2" values="-60;-80;-60" dur="1.9s" begin="-0.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0.05;0.5" dur="1.9s" begin="-0.6s" repeatCount="indefinite" />
          </line>
        </g>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.3;0 0;0 0.8;0 0" keyTimes="0;0.25;0.5;0.75;1" dur="1.6s" repeatCount="indefinite" />
          <ellipse cx="0" cy="18" rx="50" ry="5.6" fill={d} opacity="0.18" />
          <rect x="-42" y="-30" width="84" height="38" rx="11" fill={a} />
          <path d="M-42 -8 h 84 v 5 h -84 Z" fill="#fffdf8" opacity="0.88" />
          <rect x="-34" y="-25" width="22" height="14" rx="4" fill="#d7f0fb" stroke={d} strokeWidth="1.8" />
          <rect x="-7" y="-25" width="22" height="14" rx="4" fill="#d7f0fb" stroke={d} strokeWidth="1.8" />
          <path d="M20 -25 h 14 a 6 6 0 0 1 6 6 v 8 h -20 Z" fill="#d7f0fb" stroke={d} strokeWidth="1.8" />
          <circle cx="28" cy="-4" r="3" fill="#ffe08a" stroke={d} strokeWidth="1.4" />
          <rect x="-42" y="-36" width="60" height="5" rx="2.5" fill={d} opacity="0.55" />
          <rect x="-34" y="-47" width="24" height="13" rx="4" fill="#f2b84b" stroke={d} strokeWidth="1.8" />
          <path d="M-22 -47 v 13" stroke={d} strokeWidth="1.6" />
          {[-24, 24].map((wx) => (
            <g key={wx} transform={`translate(${wx} 9)`}>
              <g>
                <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.2s" repeatCount="indefinite" />
                <circle r="10" fill="#3a3028" />
                <circle r="4.4" fill="#e6e0d4" />
                <line x1="-4" y1="0" x2="4" y2="0" stroke="#3a3028" strokeWidth="1.4" />
              </g>
            </g>
          ))}
        </g>
      </g>
    </g>
  )
}

function StargazeArt({ a, d, s }: ArtProps) {
  const stars = [
    [74, 82, 1.6], [112, 54, 1.2], [166, 76, 1.8], [236, 52, 1.3], [300, 68, 1.6],
    [352, 98, 1.3], [70, 132, 1.2], [138, 118, 1.6], [192, 104, 1.2], [318, 132, 1.5],
    [360, 160, 1.1], [96, 168, 1.3], [256, 92, 1.1], [288, 150, 1.2],
  ]
  return (
    <g>
      <defs>
        <linearGradient id="starSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#131a36" />
          <stop offset="100%" stopColor="#33407a" />
        </linearGradient>
      </defs>
      <rect x="24" y="26" width="372" height="208" rx="26" fill="url(#starSky)" />
      {/* milky way band */}
      <g opacity="0.22" fill="#cdd8ff">
        <ellipse cx="150" cy="140" rx="120" ry="26" transform="rotate(-24 150 140)" />
        <ellipse cx="286" cy="106" rx="96" ry="20" transform="rotate(-24 286 106)" />
      </g>
      {/* crescent moon */}
      <g transform="translate(92 78)">
        <path d="M8 -22 A 22 22 0 1 0 8 22 A 17 17 0 1 1 8 -22 Z" fill="#f6e7a6" />
      </g>
      {/* stars */}
      <g fill="#fff8e0">
        {stars.map(([x, y, r], index) => (
          <circle key={index} cx={x} cy={y} r={r} className="ts-twinkle" style={{ animationDelay: `${(index % 5) * 0.5}s` }} />
        ))}
      </g>
      {/* shooting star */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;46 26;46 26" keyTimes="0;0.12;1" dur="7s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;0.05;0.14;1" dur="7s" repeatCount="indefinite" />
        <line x1="230" y1="50" x2="258" y2="66" stroke="#fff8e0" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="230" cy="50" r="2.4" fill="#fff8e0" />
      </g>
      {/* two friends sitting on the hill, looking up */}
      <path d="M24 214 C 96 186 172 200 250 206 C 316 210 358 196 396 204 L 396 234 L 24 234 Z" fill="#0e1428" opacity="0.82" />
      <g transform="translate(120 200)">
        <path d="M-16 6 C -16 -10 -8 -18 0 -18 C 8 -18 16 -10 16 6 Z" fill="#e8654f" />
        <circle cx="0" cy="-26" r="11" fill="#f0c097" />
        <path d="M-11 -27 a 11 11 0 0 1 22 0 c -3 -6 -7 -8 -11 -8 c -4 0 -8 2 -11 8 Z" fill="#3d2b24" />
        <path d="M-14 -14 C -28 -22 -30 -36 -26 -44" fill="none" stroke="#e8654f" strokeWidth="6" strokeLinecap="round" />
        <circle cx="-26" cy="-45" r="4.4" fill="#f0c097" />
      </g>
      <g transform="translate(160 201)">
        <path d="M-14 5 C -14 -9 -7 -16 0 -16 C 7 -16 14 -9 14 5 Z" fill="#ffd45e" />
        <circle cx="0" cy="-23" r="9.4" fill="#d9a173" />
        <path d="M-9.4 -24 a 9.4 9.4 0 0 1 18.8 0 c -3 -5 -6 -7 -9.4 -7 c -3.4 0 -6.4 2 -9.4 7 Z" fill="#2f2a26" />
        <path d="M12 -12 C 24 -20 26 -32 23 -40" fill="none" stroke="#ffd45e" strokeWidth="5" strokeLinecap="round" />
        <circle cx="23" cy="-41" r="4" fill="#d9a173" />
      </g>
      {/* telescope on a tripod */}
      <g transform="translate(288 226)">
        <path d="M0 0 L -26 0 M0 0 L 26 0 M0 0 L -16 -54 M0 0 L 16 -54 M0 0 L 0 -56" fill="none" stroke="#cfd6e8" strokeWidth="4.4" strokeLinecap="round" />
        <circle cx="0" cy="-58" r="6" fill="#f2b84b" />
        <g transform="translate(0 -64) rotate(-36)">
          <path d="M-40 -11 L 52 -19 L 56 13 L -40 10 Z" fill="#fffdf8" stroke="#1d2444" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="-6" y="-12" width="10" height="25" fill={a} />
          <ellipse cx="54" cy="-3" rx="6" ry="16" fill="#9fd3f2" stroke="#1d2444" strokeWidth="2.4" />
          <rect x="-52" y="-6" width="14" height="9" rx="3" fill="#1d2444" />
          <circle cx="54" cy="-3" r="10" fill="#ffe08a" opacity="0.35">
            <animate attributeName="opacity" values="0.18;0.5;0.18" keyTimes="0;0.5;1" dur="3.8s" repeatCount="indefinite" />
          </circle>
        </g>
      </g>
    </g>
  )
}

function ZodiacArt({ a, d, s }: ArtProps) {
  return (
    <g>
      <rect x="18" y="20" width="384" height="220" rx="26" fill="#101733" opacity="0.8" />
      {/* stars */}
      <g fill="#f4f1de" opacity="0.75">
        {[[34,46,1.2],[62,88,0.8],[102,40,1],[326,54,1.2],[360,92,0.9],[300,200,1],[48,196,0.9],[210,30,1.3],[180,210,0.8]].map(([x,y,r],index) => (
          <circle key={index} cx={x} cy={y} r={r}>
            <animate attributeName="opacity" values="0.3;1;0.3" dur={`${2 + index * 0.25}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      {/* zodiac ring */}
      <g transform="translate(210 132)">
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="90s" repeatCount="indefinite" />
          <circle r="96" fill="none" stroke={a} strokeWidth="2.4" opacity="0.55" />
          <circle r="72" fill="none" stroke="#cdd8ff" strokeWidth="1.6" strokeDasharray="4 8" opacity="0.45" />
          {Array.from({length:12}).map((_,index) => {
            const angle = (index * Math.PI * 2) / 12
            return <line key={index} x1={Math.cos(angle) * 72} y1={Math.sin(angle) * 72} x2={Math.cos(angle) * 96} y2={Math.sin(angle) * 96} stroke={a} strokeWidth="2" opacity="0.5" />
          })}
          {['\u2648','\u2649','\u264A','\u264B','\u264C','\u264D','\u264E','\u264F','\u2650','\u2651','\u2652','\u2653'].map((sign,index) => {
            const angle = (index * Math.PI * 2) / 12 - Math.PI / 2
            return <text key={index} x={Math.cos(angle) * 84} y={Math.sin(angle) * 84 + 4} textAnchor="middle" fontSize="13" fill="#f6e7a6">{sign}</text>
          })}
        </g>
        {/* central moon */}
        <circle r="40" fill="#2c3766" stroke={a} strokeWidth="2" />
        <path d="M-4 -24 A 24 24 0 1 0 -4 24 A 18 18 0 1 1 -4 -24 Z" fill="#f6f2df" />
      </g>
      {/* constellation lines */}
      <g stroke="#cdd8ff" strokeWidth="1.4" opacity="0.65">
        <polyline points="62,118 88,98 120,108 138,86 168,96" fill="none" />
        <polyline points="272,188 298,166 330,176 348,154 372,164" fill="none" />
      </g>
      <g fill="#f6e7a6">
        {[[62,118],[88,98],[120,108],[138,86],[168,96],[272,188],[298,166],[330,176],[348,154],[372,164]].map(([x,y],index) => (
          <circle key={index} cx={x} cy={y} r="2.3">
            <animate attributeName="r" values="2.3;3.2;2.3" dur="3s" begin={`${index * 0.2}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      {/* telescope */}
      <g transform="translate(92 214)">
        <g className="ts-sway">
          <rect x="-2" y="-28" width="4" height="28" fill={d} />
          <rect x="-12" y="-38" width="30" height="10" rx="4" fill={a} transform="rotate(-24)" />
          <circle cx="14" cy="-44" r="5" fill="#f4c04e" />
        </g>
      </g>
    </g>
  )
}
function FireworksArt({ a, d, s }: ArtProps) {
  const bursts = [
    { x: 150, y: 88, r: 52, color: a, delay: '0s' },
    { x: 286, y: 70, r: 40, color: '#f2b84b', delay: '-1.1s' },
    { x: 228, y: 150, r: 56, color: d, delay: '-2.2s' },
    { x: 96, y: 146, r: 32, color: a, delay: '-3.1s' },
    { x: 342, y: 148, r: 34, color: '#e87a9a', delay: '-3.8s' },
  ]
  return (
    <g>
      <rect x="18" y="20" width="384" height="220" rx="26" fill="#1c2444" opacity="0.55" />
      {/* stars */}
      <g fill="#f4f1de" opacity="0.7">
        {[[42,46,1.1],[78,34,0.9],[332,48,1.2],[366,90,1],[300,40,0.9],[120,210,0.8]].map(([x,y,r],index) => (
          <circle key={index} cx={x} cy={y} r={r}>
            <animate attributeName="opacity" values="0.3;1;0.3" dur={`${2.4 + index * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      {bursts.map((burst,index) => (
        <g key={index} transform={`translate(${burst.x} ${burst.y})`}>
          <g className="ts-burst" style={{animationDelay: burst.delay}}>
            {Array.from({length:14}).map((_,ray) => {
              const angle = (ray * Math.PI * 2) / 14
              return (
                <g key={ray}>
                  <line x1={Math.cos(angle) * burst.r * 0.28} y1={Math.sin(angle) * burst.r * 0.28} x2={Math.cos(angle) * burst.r} y2={Math.sin(angle) * burst.r} stroke={burst.color} strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
                  <circle cx={Math.cos(angle) * burst.r * 1.12} cy={Math.sin(angle) * burst.r * 1.12} r="2.6" fill={burst.color} />
                </g>
              )
            })}
            <circle r="5" fill="#fffdf8" />
            <circle r={burst.r * 0.18} fill={burst.color} opacity="0.22">
              <animate attributeName="r" values={`${burst.r * 0.18};${burst.r * 0.42};${burst.r * 0.18}`} dur="3.6s" repeatCount="indefinite" />
            </circle>
          </g>
        </g>
      ))}
      {/* town skyline */}
      <path d="M18 260 L18 228 L46 228 L46 214 L72 214 L72 232 L108 232 L108 220 L132 220 L132 206 L150 206 L150 234 L188 234 L188 218 L216 218 L216 204 L236 204 L236 232 L278 232 L278 216 L302 216 L302 202 L324 202 L324 230 L364 230 L364 222 L388 222 L388 236 L402 236 L402 260 Z" fill={d} opacity="0.72" />
      {/* lit windows */}
      {[[30,232],[58,218],[94,224],[122,210],[166,226],[200,210],[226,208],[290,208],[312,222],[340,224],[376,228]].map(([x,y],index) => (
        <rect key={index} x={x} y={y} width="7" height="8" rx="1.5" fill="#fff3b8" opacity="0.9">
          <animate attributeName="opacity" values="0.9;0.45;0.9" dur={`${2.8 + index * 0.2}s`} repeatCount="indefinite" />
        </rect>
      ))}
      {/* crowd silhouettes */}
      <g fill={d} opacity="0.5">
        {Array.from({length:12}).map((_,index) => (
          <circle key={index} cx={34 + index * 30} cy={250} r="5" />
        ))}
      </g>
    </g>
  )
}
export const AVATAR_PRESETS: Array<{ emoji: string; label: string }> = [
  { emoji: "🦊", label: "Fox" },
  { emoji: "🐼", label: "Panda" },
  { emoji: "🦉", label: "Owl" },
  { emoji: "🚀", label: "Rocket" },
  { emoji: "🌻", label: "Sunflower" },
  { emoji: "🦋", label: "Butterfly" },
  { emoji: "🐙", label: "Octopus" },
  { emoji: "🐳", label: "Whale" },
  { emoji: "🍀", label: "Clover" },
  { emoji: "☀️", label: "Sun" },
  { emoji: "🌙", label: "Moon" },
  { emoji: "⭐", label: "Star" },
  { emoji: "🎨", label: "Palette" },
  { emoji: "🏔️", label: "Mountain" },
  { emoji: "🎧", label: "Headphones" },
  { emoji: "🔥", label: "Flame" },
]

export function isImageAvatar(avatar: string): boolean {
  return /^(https?:\/\/|data:image\/)/i.test(avatar)
}

/** Code-drawn avatars. Faces blink, leaves sway and flames flicker. */
export function AvatarArt({ emoji }: { emoji: string }) {
  const common = { viewBox: '0 0 64 64', className: 'avatar-svg', 'aria-hidden': true }
  switch (emoji) {
    case '🦊':
      return (
        <svg {...common}>
          <g className="av-wag"><path d="M46 46 C 57 45 62 35 57 28 C 54 35 50 39 44 40 Z" fill="#e07a2f" /></g>
          <path d="M12 26 L 10 6 L 27 15 Z" fill="#e07a2f" /><path d="M52 26 L 54 6 L 37 15 Z" fill="#e07a2f" />
          <path d="M14 21 L 13 11 L 22 16 Z" fill="#fff3e0" /><path d="M50 21 L 51 11 L 42 16 Z" fill="#fff3e0" />
          <path d="M32 13 C 18 13 9 23 9 34 C 9 47 20 56 32 56 C 44 56 55 47 55 34 C 55 23 46 13 32 13 Z" fill="#ee8a3c" />
          <path d="M32 39 C 21 39 13 44 18 51 C 22 57 32 58 32 58 C 32 58 42 57 46 51 C 51 44 43 39 32 39 Z" fill="#fff5e6" />
          <g className="av-eyes"><ellipse cx="22" cy="33" rx="3.6" ry="4.2" fill="#2b2118" /><ellipse cx="42" cy="33" rx="3.6" ry="4.2" fill="#2b2118" /><circle cx="23.2" cy="31.6" r="1.2" fill="#fff" /><circle cx="43.2" cy="31.6" r="1.2" fill="#fff" /></g>
          <path d="M32 42 l -4.4 -3.4 h 8.8 Z" fill="#2b2118" />
          <path d="M32 44 v 4 M32 48 q -4 3 -7 0 M32 48 q 4 3 7 0" fill="none" stroke="#2b2118" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case '🐼':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="9" fill="#2b2622" /><circle cx="48" cy="16" r="9" fill="#2b2622" />
          <circle cx="32" cy="34" r="23" fill="#fffdf8" stroke="#2b2622" strokeWidth="2" />
          <ellipse cx="22" cy="31" rx="7" ry="8.5" fill="#2b2622" transform="rotate(-18 22 31)" />
          <ellipse cx="42" cy="31" rx="7" ry="8.5" fill="#2b2622" transform="rotate(18 42 31)" />
          <g className="av-eyes"><circle cx="23" cy="31" r="3.4" fill="#fff" /><circle cx="41" cy="31" r="3.4" fill="#fff" /><circle cx="23.8" cy="31" r="1.8" fill="#2b2622" /><circle cx="41.8" cy="31" r="1.8" fill="#2b2622" /></g>
          <ellipse cx="32" cy="40" rx="4.4" ry="3.2" fill="#2b2622" />
          <path d="M32 43 v 3 M32 46 q -4 3 -7 0 M32 46 q 4 3 7 0" stroke="#2b2622" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <circle cx="13" cy="40" r="4" fill="#f7b8c4" opacity="0.7" /><circle cx="51" cy="40" r="4" fill="#f7b8c4" opacity="0.7" />
        </svg>
      )
    case '🦉':
      return (
        <svg {...common}>
          <g className="av-wing l"><path d="M13 32 C 4 36 4 48 12 52 C 15 46 16 40 17 34 Z" fill="#c98a4b" /></g>
          <g className="av-wing r"><path d="M51 32 C 60 36 60 48 52 52 C 49 46 48 40 47 34 Z" fill="#c98a4b" /></g>
          <path d="M17 12 L 15 4 L 24 9 Z" fill="#8f5a2b" /><path d="M47 12 L 49 4 L 40 9 Z" fill="#8f5a2b" />
          <ellipse cx="32" cy="34" rx="22" ry="25" fill="#b07a44" />
          <ellipse cx="32" cy="41" rx="13" ry="14" fill="#f6dfbf" />
          <g className="av-eyes"><circle cx="23" cy="28" r="8.5" fill="#fffdf8" /><circle cx="41" cy="28" r="8.5" fill="#fffdf8" /><circle cx="23" cy="28" r="4.2" fill="#2b2118" /><circle cx="41" cy="28" r="4.2" fill="#2b2118" /><circle cx="24.4" cy="26.4" r="1.4" fill="#fff" /><circle cx="42.4" cy="26.4" r="1.4" fill="#fff" /></g>
          <path d="M32 32 l -5 6 h 10 Z" fill="#f2b84b" />
          <path d="M27 46 q 5 4 10 0" fill="none" stroke="#8f5a2b" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M26 58 v 3 M38 58 v 3" stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
    case '🚀':
      return (
        <svg {...common}>
          <g className="av-bob">
            <g className="av-flicker"><path d="M26 48 C 28 56 32 62 32 62 C 32 62 36 56 38 48 Z" fill="#ffb347" /><path d="M29 48 C 30 54 32 57 32 57 C 32 57 34 54 35 48 Z" fill="#ffe08a" /></g>
            <path d="M20 42 L 10 50 L 22 49 Z" fill="#e8654f" /><path d="M44 42 L 54 50 L 42 49 Z" fill="#e8654f" />
            <path d="M32 4 C 44 12 48 28 44 44 L 20 44 C 16 28 20 12 32 4 Z" fill="#fffdf8" stroke="#4f6d9a" strokeWidth="2" />
            <path d="M32 4 C 39 9 43 16 45 24 L 19 24 C 21 16 25 9 32 4 Z" fill="#ee7458" />
            <circle cx="32" cy="31" r="8" fill="#cfe4f4" stroke="#4f6d9a" strokeWidth="2.4" />
            <circle cx="30" cy="29" r="2.4" fill="#fff" opacity="0.8" />
            <rect x="26" y="42" width="12" height="5" rx="2" fill="#4f6d9a" />
          </g>
          <g className="av-twinkle" fill="#f4c04e"><path d="M10 14 l 2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 Z" /><path d="M53 30 l 1.6 3.2 3.2 1.6 -3.2 1.6 -1.6 3.2 -1.6 -3.2 -3.2 -1.6 3.2 -1.6 Z" /></g>
        </svg>
      )
    case '🌻':
      return (
        <svg {...common}>
          <g className="av-sway">
            <path d="M32 62 C 31 52 33 44 32 36" stroke="#4d8a45" strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="22" cy="50" rx="8" ry="4" fill="#69ad5c" transform="rotate(-30 22 50)" />
            <ellipse cx="42" cy="54" rx="8" ry="4" fill="#69ad5c" transform="rotate(28 42 54)" />
            <g transform="translate(32 28)">
              <g className="av-spin-slow">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-15" rx="6.5" ry="11" transform={`rotate(${deg})`} fill="#ffc93c" />
                ))}
              </g>
              <circle r="12" fill="#7a4a24" />
              <circle r="9" fill="#a8642f" />
              <g className="av-eyes"><circle cx="-4.4" cy="-2" r="2.4" fill="#fffdf8" /><circle cx="4.4" cy="-2" r="2.4" fill="#fffdf8" /><circle cx="-4.4" cy="-1.6" r="1.2" fill="#2b2118" /><circle cx="4.4" cy="-1.6" r="1.2" fill="#2b2118" /></g>
              <path d="M-4 3 q 4 3.6 8 0" fill="none" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      )
    case '🦋':
      return (
        <svg {...common}>
          <g className="av-float">
            <g className="av-flap l"><path d="M30 30 C 20 12 6 8 6 22 C 6 32 16 36 28 36 Z" fill="#a78bea" /><path d="M29 36 C 18 38 10 46 15 54 C 20 60 28 52 30 44 Z" fill="#c3aef5" /><circle cx="14" cy="22" r="4" fill="#fff" opacity="0.55" /></g>
            <g className="av-flap r"><path d="M34 30 C 44 12 58 8 58 22 C 58 32 48 36 36 36 Z" fill="#a78bea" /><path d="M35 36 C 46 38 54 46 49 54 C 44 60 36 52 34 44 Z" fill="#c3aef5" /><circle cx="50" cy="22" r="4" fill="#fff" opacity="0.55" /></g>
            <ellipse cx="32" cy="34" rx="3.4" ry="12" fill="#3d2b4d" />
            <circle cx="32" cy="22" r="4" fill="#3d2b4d" />
            <path d="M32 19 C 29 13 26 11 24 11 M32 19 C 35 13 38 11 40 11" fill="none" stroke="#3d2b4d" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="30.6" cy="21.4" r="0.9" fill="#fff" /><circle cx="33.4" cy="21.4" r="0.9" fill="#fff" />
          </g>
        </svg>
      )
    case '🐙':
      return (
        <svg {...common}>
          <g className="av-bob">
            <g className="av-tentacles" fill="none" stroke="#ee8a9a" strokeWidth="5.4" strokeLinecap="round">
              <path d="M18 46 C 15 53 19 57 15 61" /><path d="M25 47 C 23 54 27 58 24 62" /><path d="M32 47 C 31 54 34 58 32 62" /><path d="M39 47 C 40 54 37 58 40 62" /><path d="M46 46 C 49 53 45 57 49 61" />
            </g>
            <path d="M13 36 C 13 18 21 10 32 10 C 43 10 51 18 51 36 C 51 42 48 46 44 48 L 20 48 C 16 46 13 42 13 36 Z" fill="#ee8a9a" />
            <g className="av-eyes"><circle cx="24" cy="30" r="4.4" fill="#fff" /><circle cx="40" cy="30" r="4.4" fill="#fff" /><circle cx="25" cy="30.6" r="2.2" fill="#2b2118" /><circle cx="41" cy="30.6" r="2.2" fill="#2b2118" /></g>
            <path d="M28 38 q 4 3.4 8 0" fill="none" stroke="#7a2b3a" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="19" cy="38" r="3" fill="#f7b8c4" opacity="0.8" /><circle cx="45" cy="38" r="3" fill="#f7b8c4" opacity="0.8" />
          </g>
        </svg>
      )
    case '🐳':
      return (
        <svg {...common}>
          <g className="av-bob">
            <g className="av-spout"><path d="M32 18 C 30 10 24 8 22 4 M32 18 C 34 10 40 8 42 4 M32 18 V 4" fill="none" stroke="#7fc0ea" strokeWidth="2.6" strokeLinecap="round" /></g>
            <g className="av-wag"><path d="M52 38 C 58 32 62 30 61 38 C 62 46 58 44 52 42 Z" fill="#4a8fb3" /></g>
            <path d="M10 38 C 10 26 20 20 34 20 C 46 20 52 28 54 38 C 55 46 46 52 34 52 C 20 52 10 47 10 38 Z" fill="#5fa6c9" />
            <path d="M14 42 C 22 48 40 50 50 44 C 48 50 42 52 34 52 C 24 52 16 49 14 42 Z" fill="#fffdf8" opacity="0.7" />
            <g className="av-eyes"><circle cx="24" cy="36" r="2.4" fill="#2b2118" /></g>
            <path d="M13 40 q 4 3 8 0" fill="none" stroke="#2b2118" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>
      )
    case '🍀':
      return (
        <svg {...common}>
          <g className="av-sway">
            <path d="M32 58 C 31 46 33 36 32 26" stroke="#3f7d3a" strokeWidth="4.4" fill="none" strokeLinecap="round" />
            <ellipse cx="40" cy="44" rx="8" ry="4" fill="#69ad5c" transform="rotate(-28 40 44)" />
            <g>
              {[0, 120, 240].map((deg, index) => (
                <g key={deg} transform={`rotate(${deg} 32 26)`}>
                  <g className="av-leaf" style={{ animationDelay: `${-index * 0.5}s` }}>
                    <path d="M32 26 C 24 20 20 12 26 8 C 30 6 32 10 32 14 C 32 10 34 6 38 8 C 44 12 40 20 32 26 Z" fill="#4f9a4a" />
                    <path d="M32 25 L 32 12" stroke="#c8ecc0" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
                  </g>
                </g>
              ))}
              <circle cx="32" cy="26" r="3.4" fill="#3f7d3a" />
            </g>
          </g>
          <g className="av-twinkle" fill="#ffd45e"><circle cx="12" cy="14" r="1.8" /><circle cx="54" cy="20" r="1.5" /></g>
        </svg>
      )
    case '☀️':
      return (
        <svg {...common}>
          <g className="av-spin-slow" stroke="#ffb52e" strokeWidth="4" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1="32" y1="6" x2="32" y2="13" transform={`rotate(${deg} 32 32)`} />
            ))}
          </g>
          <circle cx="32" cy="32" r="17" fill="#ffd45e" />
          <g className="av-eyes"><circle cx="26" cy="30" r="2.1" fill="#2b2118" /><circle cx="38" cy="30" r="2.1" fill="#2b2118" /></g>
          <path d="M26 37 q 6 5 12 0" fill="none" stroke="#2b2118" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="35" r="2.6" fill="#ff9f6b" opacity="0.6" /><circle cx="43" cy="35" r="2.6" fill="#ff9f6b" opacity="0.6" />
        </svg>
      )
    case '🌙':
      return (
        <svg {...common}>
          <g className="av-bob">
            <path d="M43 8 C 27 10 16 24 20 40 C 23 52 37 58 50 52 C 38 52 28 42 28 30 C 28 20 34 12 43 8 Z" fill="#ffd45e" />
            <path d="M31 31 q 3 3 6 0" fill="none" stroke="#8a5a2f" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M32 40 q 4 3 8 0" fill="none" stroke="#8a5a2f" strokeWidth="1.8" strokeLinecap="round" />
            <g className="av-twinkle" fill="#fff3b8"><path d="M14 14 l 2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 Z" /><circle cx="52" cy="18" r="1.8" /><circle cx="48" cy="54" r="1.6" /></g>
          </g>
        </svg>
      )
    case '⭐':
      return (
        <svg {...common}>
          <g className="av-bob">
            <path d="M32 6 L 40 24 L 59 26 L 45 39 L 49 58 L 32 48 L 15 58 L 19 39 L 5 26 L 24 24 Z" fill="#ffd45e" stroke="#f0b62f" strokeWidth="2.4" strokeLinejoin="round" />
            <g className="av-eyes"><circle cx="26" cy="30" r="2.2" fill="#2b2118" /><circle cx="38" cy="30" r="2.2" fill="#2b2118" /></g>
            <path d="M26 37 q 6 5 12 0" fill="none" stroke="#2b2118" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="av-twinkle" fill="#fff3b8"><circle cx="9" cy="9" r="2" /><circle cx="55" cy="12" r="1.6" /></g>
        </svg>
      )
    case '🎨':
      return (
        <svg {...common}>
          <g className="av-bob">
            <path d="M10 34 C 10 18 22 8 36 8 C 50 8 58 18 56 30 C 54 40 44 40 40 44 C 36 48 38 56 30 56 C 18 56 10 46 10 34 Z" fill="#fff3dd" stroke="#8a5a3a" strokeWidth="2.6" />
            <circle cx="22" cy="26" r="5" fill="#f2725c" className="av-dot" /><circle cx="34" cy="18" r="5" fill="#ffc857" className="av-dot" style={{ animationDelay: '-0.4s' }} />
            <circle cx="45" cy="24" r="5" fill="#5fb3e8" className="av-dot" style={{ animationDelay: '-0.8s' }} /><circle cx="47" cy="37" r="4.4" fill="#7fbf74" className="av-dot" style={{ animationDelay: '-1.2s' }} />
            <circle cx="24" cy="39" r="5" fill="#b48be8" className="av-dot" style={{ animationDelay: '-1.6s' }} />
            <circle cx="33" cy="45" r="3.2" fill="#fffdf8" stroke="#8a5a3a" strokeWidth="1.6" />
          </g>
          <g className="av-float"><g transform="translate(49 12) rotate(28)"><rect x="-2.4" y="-12" width="4.8" height="18" rx="2" fill="#c98a4b" /><rect x="-2.8" y="5" width="5.6" height="4" fill="#c9d2dc" /><path d="M-2.8 9 C -3.4 14 0 17 0 19 C 0 17 3.4 14 2.8 9 Z" fill="#b48be8" /></g></g>
        </svg>
      )
    case '🏔️':
      return (
        <svg {...common}>
          <g className="av-bob">
            <circle cx="48" cy="16" r="8" fill="#ffd45e" />
            <path d="M4 54 L 24 22 L 38 42 L 48 28 L 60 54 Z" fill="#8fa7c4" />
            <path d="M24 22 L 32 35 L 27 34 L 24 39 L 20 35 L 17 36 Z" fill="#fffdf8" />
            <path d="M48 28 L 54 37 L 50 36 L 48 39 L 45 36 Z" fill="#fffdf8" opacity="0.85" />
            <path d="M4 54 C 16 48 30 52 44 52 C 52 52 56 50 60 52 L 60 58 L 4 58 Z" fill="#5fa65a" />
            <g className="av-drift"><ellipse cx="18" cy="16" rx="9" ry="5" fill="#fffdf8" opacity="0.9" /><ellipse cx="26" cy="13" rx="6" ry="5" fill="#fffdf8" opacity="0.9" /></g>
          </g>
        </svg>
      )
    case '🎧':
      return (
        <svg {...common}>
          <g className="av-bob">
            <path d="M12 36 C 12 14 52 14 52 36" fill="none" stroke="#3d3a55" strokeWidth="6" strokeLinecap="round" />
            <rect x="6" y="30" width="14" height="22" rx="7" fill="#7355ad" className="av-pulse" />
            <rect x="44" y="30" width="14" height="22" rx="7" fill="#7355ad" className="av-pulse" style={{ animationDelay: '-0.5s' }} />
            <rect x="9" y="34" width="4" height="14" rx="2" fill="#c3aef5" /><rect x="51" y="34" width="4" height="14" rx="2" fill="#c3aef5" />
          </g>
          <g className="av-float" fill="#7355ad"><ellipse cx="28" cy="16" rx="4" ry="3" transform="rotate(-20 28 16)" /><rect x="31" y="6" width="2.4" height="11" rx="1" /><ellipse cx="40" cy="10" rx="3.4" ry="2.6" transform="rotate(-20 40 10)" /><rect x="42.4" y="2" width="2" height="9" rx="1" /></g>
        </svg>
      )
    case '🔥':
      return (
        <svg {...common}>
          <g className="av-flicker">
            <path d="M32 6 C 40 18 52 24 48 40 C 46 52 38 58 32 58 C 26 58 18 52 16 40 C 12 24 24 18 32 6 Z" fill="#ee7458" />
            <path d="M32 22 C 38 30 43 34 40 44 C 38 51 35 54 32 54 C 29 54 26 51 24 44 C 21 34 26 30 32 22 Z" fill="#ffb347" />
            <path d="M32 36 C 35 40 37 44 35 49 C 34 52 33 53 32 53 C 31 53 30 52 29 49 C 27 44 29 40 32 36 Z" fill="#ffe08a" />
          </g>
          <g className="av-twinkle" fill="#ffd45e"><circle cx="12" cy="20" r="1.6" /><circle cx="53" cy="28" r="1.4" /></g>
        </svg>
      )
    default:
      return (
        <span className="avatar-fallback" aria-hidden="true">
          {emoji}
        </span>
      )
  }
}

export function ProfileAvatar({
  picture,
  avatar,
  name,
  size = 36,
  className = '',
}: {
  picture?: string
  avatar?: string
  name?: string
  size?: number
  className?: string
}) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.48) }
  if (avatar && isImageAvatar(avatar)) {
    return (
      <img
        src={avatar}
        alt=""
        referrerPolicy="no-referrer"
        className={`avatar-img ${className}`}
        style={style}
      />
    )
  }
  if (avatar && AVATAR_PRESETS.some((item) => item.emoji === avatar)) {
    return (
      <span className={`avatar avatar-art ${className}`} style={style} aria-hidden="true">
        <AvatarArt emoji={avatar} />
      </span>
    )
  }
  if (avatar) {
    return (
      <span className={`avatar avatar-emoji ${className}`} style={style} aria-hidden="true">
        {avatar}
      </span>
    )
  }
  if (picture) {
    return (
      <img
        src={picture}
        alt=""
        referrerPolicy="no-referrer"
        className={`avatar-img ${className}`}
        style={style}
      />
    )
  }
  return (
    <span className={`avatar ${className}`} style={style} aria-hidden="true">
      {(name || 'U').slice(0, 1).toUpperCase()}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Small theme icons                                                  */
/* ------------------------------------------------------------------ */

export function ThemeMark({ theme, size = 20 }: { theme: Theme; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (theme) {
    case 'education':
      return (
        <svg {...common}>
          <path d="M12 6.5C10 5 7 4.5 4 5v12c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z" />
          <path d="M12 6.5V18.5" />
        </svg>
      )
    case 'health':
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20Z" />
          <path d="M8 12h2l1-2 2 4 1-2h2" />
        </svg>
      )
    case 'fitness':
      return (
        <svg {...common}>
          <path d="M6.5 7.5v9M17.5 7.5v9M4 9.5v5M20 9.5v5M6.5 12h11" />
        </svg>
      )
    case 'finance':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9 8.5l3 3.5 3-3.5M12 12v5M9.5 13h5M9.5 15.5h5" />
        </svg>
      )
    case 'career':
      return (
        <svg {...common}>
          <path d="M12 3c3 2.5 4.5 6 4 10l-4 3-4-3c-.5-4 1-7.5 4-10Z" />
          <circle cx="12" cy="9.5" r="1.6" />
          <path d="M8 16l-1.5 4 3-1.5M16 16l1.5 4-3-1.5" />
        </svg>
      )
    case 'mind':
      return (
        <svg {...common}>
          <path d="M12 4c2 3 3 5.5 2.5 8.5L12 17l-2.5-4.5C9 9.5 10 7 12 4Z" />
          <path d="M6.5 10c1.5 2 3 3.5 4 5.5L9 20M17.5 10c-1.5 2-3 3.5-4 5.5L15 20" />
        </svg>
      )
    case 'creative':
      return (
        <svg {...common}>
          <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2.2-1 1.6-2.1-.6-1.2.1-2.4 1.6-2.4h1.6a3.6 3.6 0 0 0 3.6-3.6C20.4 7.4 16.7 3.5 12 3.5Z" />
          <circle cx="8" cy="9.5" r="1" fill="currentColor" />
          <circle cx="12" cy="7.5" r="1" fill="currentColor" />
          <circle cx="16" cy="9.5" r="1" fill="currentColor" />
        </svg>
      )
    case 'social':
      return (
        <svg {...common}>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3.5 19c.4-3 2.6-4.6 5.5-4.6s5.1 1.6 5.5 4.6" />
          <circle cx="17" cy="9.8" r="2.3" />
          <path d="M16 14.5c2.4.1 4 1.6 4.4 4" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <path d="M12 3.5l2.4 5.3 5.6.6-4.2 3.9 1.2 5.7L12 16.2 7 19l1.2-5.7L4 9.4l5.6-.6L12 3.5Z" />
        </svg>
      )
  }
}

/* ------------------------------------------------------------------ */
/*  Celebration pieces                                                 */
/* ------------------------------------------------------------------ */

export function CheerEmblem({
  kind,
}: {
  kind: 'progress' | 'step' | 'badge' | 'level' | 'resolution'
}) {
  const rays = Array.from({ length: 14 }).map((_, index) => {
    const angle = (index * Math.PI * 2) / 14
    const inner = kind === 'progress' ? 74 : 84
    const outer = kind === 'progress' ? 98 : 114
    return (
      <line
        key={index}
        x1={110 + Math.cos(angle) * inner}
        y1={110 + Math.sin(angle) * inner}
        x2={110 + Math.cos(angle) * outer}
        y2={110 + Math.sin(angle) * outer}
      />
    )
  })
  const isStar = kind === 'badge' || kind === 'level'
  return (
    <svg className="cheer-emblem" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <radialGradient id="cheerGold" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fff2b8" />
          <stop offset="48%" stopColor="var(--tone, #f2b84b)" />
          <stop offset="100%" stopColor="var(--tone-deep, #e39a1b)" />
        </radialGradient>
      </defs>
      <g
        className="cheer-rays"
        stroke="var(--tone, #f0b62f)"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.6"
      >
        {rays}
      </g>
      <g transform="translate(110 110)">
        <circle className="cheer-pulse" r="86" fill="var(--tone-soft, #f8e6b4)" opacity="0.65" />
        <g className="cheer-core">
          <circle r="62" fill="url(#cheerGold)" stroke="#fff7dc" strokeWidth="5" />
          <circle r="48" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="3 8" opacity="0.65" />
          {isStar ? (
            <path
              d="M-28 -22 H 28 V 8 C 28 24 16 34 0 34 C -16 34 -28 24 -28 8 Z"
              fill="#fffbe8"
              stroke="var(--tone-deep, #d18f18)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M-24 2 L -7 19 L 27 -18"
              fill="none"
              stroke="#fffbe8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      </g>
    </svg>
  )
}

export function Medal() {
  return (
    <svg className="medal" viewBox="0 0 260 280" aria-hidden="true">
      <defs>
        <radialGradient id="mdGold" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fff2b8" />
          <stop offset="45%" stopColor="#ffcd4d" />
          <stop offset="100%" stopColor="#e39a1b" />
        </radialGradient>
        <linearGradient id="mdRibbonA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2725c" />
          <stop offset="100%" stopColor="#c9425c" />
        </linearGradient>
        <linearGradient id="mdRibbonB" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7355ad" />
          <stop offset="100%" stopColor="#4c3685" />
        </linearGradient>
        <linearGradient id="mdShine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="medal-rays" stroke="#f0b62f" strokeWidth="5" strokeLinecap="round" opacity="0.55">
        {Array.from({ length: 16 }).map((_, index) => {
          const angle = (index * Math.PI) / 8
          return (
            <line
              key={index}
              x1={130 + Math.cos(angle) * 104}
              y1={140 + Math.sin(angle) * 104}
              x2={130 + Math.cos(angle) * 126}
              y2={140 + Math.sin(angle) * 126}
            />
          )
        })}
      </g>
      <g className="medal-bob">
        <path d="M78 20 L 112 20 L 138 92 L 110 112 Z" fill="url(#mdRibbonA)" />
        <path d="M148 20 L 182 20 L 150 112 L 122 92 Z" fill="url(#mdRibbonB)" />
        <circle cx="130" cy="150" r="86" fill="url(#mdGold)" stroke="#fff2c4" strokeWidth="6" />
        <circle cx="130" cy="150" r="68" fill="none" stroke="#c98512" strokeWidth="3" strokeDasharray="2 8" opacity="0.7" />
        <path
          d="M130 102 L 146 136 L 184 142 L 157 169 L 163 208 L 130 190 L 97 208 L 103 169 L 76 142 L 114 136 Z"
          fill="#fffbe8"
          stroke="#d18f18"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M130 126 L 138 146 L 158 148 L 143 162 L 147 182 L 130 172 L 113 182 L 117 162 L 102 148 L 122 146 Z" fill="#ffd45e" />
        <rect className="medal-shine" x="40" y="60" width="60" height="180" fill="url(#mdShine)" />
      </g>
    </svg>
  )
}

/* Flame colour follows thermal & psychological intensity across 15 tiers:
   warm ember -> amber -> gold -> blazing orange -> crimson -> ruby ->
   magenta -> violet -> indigo -> cobalt -> electric azure -> plasma cyan ->
   starlight ice -> solar white-gold at 365 days. */
const STREAK_FLAME_TIERS = [
  { min: 365, from: '#ffffff', mid: '#fff3b0', to: '#f59e0b', glow: '#fff6cc', intensity: 15 },
  { min: 330, from: '#e6fbff', mid: '#38bdf8', to: '#0369a1', glow: '#7dd3fc', intensity: 14 },
  { min: 300, from: '#d4f8ff', mid: '#06b6d4', to: '#155e75', glow: '#67e8f9', intensity: 13 },
  { min: 270, from: '#d4efff', mid: '#0ea5e9', to: '#0c4a6e', glow: '#5cc8ff', intensity: 12 },
  { min: 240, from: '#d2e2ff', mid: '#3b82f6', to: '#1e3a8a', glow: '#7aaeff', intensity: 11 },
  { min: 210, from: '#dce0ff', mid: '#6366f1', to: '#312e81', glow: '#9396ff', intensity: 10 },
  { min: 180, from: '#e6d4ff', mid: '#8b5cf6', to: '#4c1d95', glow: '#b08dff', intensity: 9 },
  { min: 150, from: '#f9d0ff', mid: '#c026d3', to: '#701a75', glow: '#e46bf7', intensity: 8 },
  { min: 120, from: '#ffc8d6', mid: '#e11d48', to: '#881337', glow: '#ff5c7c', intensity: 7 },
  { min: 90, from: '#ffc8cc', mid: '#ef233c', to: '#991b1b', glow: '#ff5768', intensity: 6 },
  { min: 60, from: '#ffd0ba', mid: '#ff541f', to: '#b91c1c', glow: '#ff7a4d', intensity: 5 },
  { min: 30, from: '#ffdfb8', mid: '#ff7b1c', to: '#c2410c', glow: '#ff9b4a', intensity: 4 },
  { min: 15, from: '#fff1b8', mid: '#fbbf24', to: '#ea580c', glow: '#ffd55a', intensity: 3 },
  { min: 7, from: '#ffefc4', mid: '#f59e0b', to: '#d97706', glow: '#ffc247', intensity: 2 },
  { min: 1, from: '#ffe7cc', mid: '#f4a261', to: '#d97736', glow: '#ffb87a', intensity: 1 },
] as const

export function streakFlameTier(streak: number) {
  return (
    STREAK_FLAME_TIERS.find((tier) => streak >= tier.min) ??
    STREAK_FLAME_TIERS[STREAK_FLAME_TIERS.length - 1]!
  )
}

export function StreakFlame({
  streak,
  size = 16,
  className = '',
}: {
  streak: number
  size?: number
  className?: string
}) {
  const tier = streakFlameTier(streak)
  const id = `sf-${tier.min}`
  const glowBlur = Math.max(1.6, size * 0.1 + tier.intensity * size * 0.012)
  const glowSpread = Math.round(Math.min(1, 0.4 + tier.intensity * 0.04) * 100)
  return (
    <svg
      className={`streak-flame ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{
        filter: `drop-shadow(0 0 ${glowBlur}px ${tier.glow}${glowSpread.toString(16).padStart(2, '0')}) drop-shadow(0 0 ${glowBlur * 2.2}px ${tier.glow}44)`,
        ['--sf-i' as string]: tier.intensity,
      }}
    >
      <defs>
        <linearGradient id={`${id}-outer`} x1="12" y1="1.6" x2="12" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={tier.from} />
          <stop offset="48%" stopColor={tier.mid} />
          <stop offset="100%" stopColor={tier.to} />
        </linearGradient>
        <linearGradient id={`${id}-inner`} x1="12" y1="8" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffdf2" />
          <stop offset="65%" stopColor={tier.from} />
          <stop offset="100%" stopColor={tier.mid} />
        </linearGradient>
      </defs>
      <circle className="sf-halo" cx="12" cy="14.5" r={7.4 + tier.intensity * 0.12} fill={tier.glow} fillOpacity={0.22 + tier.intensity * 0.018} />
      <g className="sf-flame">
        <path
          className="sf-outer"
          d="M12.1 1.6c.6 2.5 2.7 4.1 4.2 6.2 1.5 2.1 2.3 4.2 2.3 6.5 0 3.8-2.9 6.5-6.6 6.5s-6.6-2.7-6.6-6.5c0-1.9.7-3.5 1.7-5 .3 1.5 1.1 2.5 2.1 3 .2-1.9.2-3.9.9-5.6.3-1.8.9-3.5 2-5.1Z"
          fill={`url(#${id}-outer)`}
        />
        <path
          className="sf-inner"
          d="M12 10.6c.7 1.5 2.9 2.8 2.9 5.2a2.9 2.9 0 0 1-5.8 0c0-1.2.5-2.1 1.3-3 .2.9.8 1.4 1.5 1.6-.3-1.3-.2-2.6.1-3.8Z"
          fill={`url(#${id}-inner)`}
        />
      </g>
    </svg>
  )
}

export function Confetti({ colors, count = 70 }: { colors: string[]; count?: number }) {
  const pieces = Array.from({ length: count }).map((_, index) => {
    const seed = (index * 9301 + 49297) % 233280
    const random = seed / 233280
    const left = Math.round(random * 100)
    const delay = ((index * 37) % 60) / 10
    const duration = 3.6 + ((index * 13) % 30) / 10
    const size = 6 + ((index * 7) % 9)
    const color = colors[index % colors.length]!
    const rotate = (index * 47) % 360
    const round = index % 3 === 0
    const style = {
      left: `${left}%`,
      width: `${size}px`,
      height: `${round ? size : size * 0.45}px`,
      background: color,
      borderRadius: round ? '50%' : '2px',
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      ['--spin' as string]: `${rotate}deg`,
    } as CSSProperties
    return <span key={index} className="confetti-piece" style={style} />
  })
  return (
    <div className="confetti" aria-hidden="true">
      {pieces}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Animated badge icons and the locked badge                          */
/* ------------------------------------------------------------------ */

export function BadgeArt({ id, unlocked = true }: { id: string; unlocked?: boolean }) {
  if (!unlocked) {
    return (
      <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
        <g className="av-bob">
          <path d="M16 22 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke="#9aa3b2" strokeWidth="3.4" strokeLinecap="round" />
          <rect x="11" y="21" width="26" height="20" rx="6" fill="#dbe1ea" stroke="#8f9aab" strokeWidth="2.4" />
          <circle cx="24" cy="29" r="3.2" fill="#8f9aab" />
          <rect x="22.4" y="31" width="3.2" height="6" rx="1.6" fill="#8f9aab" />
        </g>
      </svg>
    )
  }
  switch (id) {
    case 'first-step':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-bob">
            <path d="M12 38 C 10 32 12 24 16 20 C 18 18 21 19 22 22 L 24 29 C 28 31 34 32 35 36 C 36 41 29 42 23 42 C 18 42 13 41 12 38 Z" fill="#ee8a3c" stroke="#a35414" strokeWidth="2.2" />
            <path d="M13 38 C 18 40 29 41 34 37" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
          </g>
          <g className="av-bob" style={{ animationDelay: '-0.6s' }}>
            <path d="M27 17 C 25 12 27 7 31 6 C 34 5 36 7 36 10 L 37 14 C 40 15 42 17 42 20 C 42 23 37 24 33 23 C 29 22 28 20 27 17 Z" fill="#f2b84b" stroke="#a97a12" strokeWidth="2" />
          </g>
        </svg>
      )
    case 'momentum':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-flicker">
            <path d="M24 5 C 32 14 39 19 36 30 C 34 38 29 42 24 42 C 19 42 14 38 12 30 C 9 19 16 14 24 5 Z" fill="#ee7458" />
            <path d="M24 20 C 29 25 32 28 30 34 C 28 38 26 40 24 40 C 22 40 20 38 18 34 C 16 28 19 25 24 20 Z" fill="#ffb347" />
            <path d="M24 31 C 26 33 27 35 26 38 C 25 39.4 24.6 40 24 40 C 23.4 40 23 39.4 22 38 C 21 35 22 33 24 31 Z" fill="#ffe08a" />
          </g>
        </svg>
      )
    case 'unstoppable':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="badge-wave">
            <path d="M4 22 C 10 14 16 14 22 22 C 28 30 34 30 40 22" fill="none" stroke="#5fa6c9" strokeWidth="6" strokeLinecap="round" />
            <path d="M6 34 C 12 26 18 26 24 34 C 30 42 36 42 42 34" fill="none" stroke="#238d7c" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
            <circle cx="31" cy="12" r="4" fill="#cfe4f6" />
          </g>
        </svg>
      )
    case 'spark':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-pulse">
            <path d="M28 4 L 12 26 H 22 L 18 44 L 36 20 H 25 Z" fill="#ffd45e" stroke="#b98410" strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        </svg>
      )
    case 'week-warrior':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-sway">
            <rect x="7" y="11" width="34" height="31" rx="6" fill="#fffdf8" stroke="#8a5a3a" strokeWidth="2.4" />
            <path d="M7 17 a6 6 0 0 1 6 -6 h22 a6 6 0 0 1 6 6 v6 H7 Z" fill="#e8654f" />
            <rect x="13" y="6" width="4" height="10" rx="2" fill="#8a5a3a" />
            <rect x="31" y="6" width="4" height="10" rx="2" fill="#8a5a3a" />
            <path d="M15 30 l 6 6 l 12 -12" fill="none" stroke="#238d7c" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      )
    case 'iron-will':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-pulse">
            <path d="M24 5 L 39 10 V 24 C 39 34 32 40 24 43 C 16 40 9 34 9 24 V 10 Z" fill="#b9c4d6" stroke="#4f5d75" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M24 10 L 34 13 V 24 C 34 31 29 35 24 38 C 19 35 14 31 14 24 V 13 Z" fill="#e6ecf5" />
            <path d="M18 24 l 4 4 l 8 -9" fill="none" stroke="#4f5d75" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      )
    case 'goal-getter':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <ellipse cx="24" cy="43" rx="14" ry="2.4" fill="#243021" opacity="0.15" />
          <line x1="14" y1="6" x2="14" y2="43" stroke="#8a5a3a" strokeWidth="4" strokeLinecap="round" />
          <g className="av-sway">
            <path d="M16 8 H 40 L 33 16 L 40 24 H 16 Z" fill="#ee7458" stroke="#a33f2a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M16 8 H 24 V 24 H 16 Z" fill="#fffdf8" opacity="0.85" />
            <path d="M24 8 V 24 M16 16 H 40" stroke="#a33f2a" strokeWidth="1.6" opacity="0.5" />
          </g>
        </svg>
      )
    case 'hat-trick':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-bob">
            <path d="M14 8 H 34 V 30 H 14 Z" fill="#2f2a3d" />
            <path d="M14 25 H 34 V 31 H 14 Z" fill="#e8654f" />
            <rect x="16" y="26" width="5" height="5" rx="1" fill="#ffd45e" />
            <rect x="25" y="26" width="5" height="5" rx="1" fill="#ffd45e" />
            <ellipse cx="24" cy="34" rx="19" ry="6" fill="#3d3654" stroke="#2f2a3d" strokeWidth="2" />
          </g>
        </svg>
      )
    case 'legend':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-bob">
            <path d="M15 8 H 33 V 20 C 33 27 29 31 24 31 C 19 31 15 27 15 20 Z" fill="#ffd45e" stroke="#b98410" strokeWidth="2.4" />
            <path d="M15 11 H 9 C 9 19 12 23 16 23 M33 11 H 39 C 39 19 36 23 32 23" fill="none" stroke="#b98410" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="21" y="31" width="6" height="7" fill="#e6b53c" />
            <rect x="14" y="37" width="20" height="6" rx="3" fill="#c98a4b" stroke="#8a5a3a" strokeWidth="2" />
            <path d="M20 13 V 25" stroke="#fffbe8" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      )
    case 'explorer':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#fffdf8" stroke="#8a5a3a" strokeWidth="2.6" />
          <circle cx="24" cy="24" r="14" fill="#e9f7f3" />
          <g className="av-spin-slow">
            <path d="M24 10 L 28 24 L 24 38 L 20 24 Z" fill="#e8654f" />
            <path d="M24 38 L 28 24 H 20 Z" fill="#4f6d9a" />
          </g>
          <circle cx="24" cy="24" r="3" fill="#8a5a3a" />
        </svg>
      )
    case 'rising-star':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-bob">
            <rect x="8" y="32" width="7" height="10" rx="2" fill="#8fc97b" />
            <rect x="19" y="25" width="7" height="17" rx="2" fill="#5fa6c9" />
            <rect x="30" y="17" width="7" height="25" rx="2" fill="#f2b84b" />
            <path d="M8 26 C 16 22 24 18 38 8" fill="none" stroke="#e8654f" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M31 7 L 40 6 L 39 15" fill="none" stroke="#e8654f" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      )
    case 'champion':
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-bob">
            <path d="M8 34 L 6 14 L 16 22 L 24 8 L 32 22 L 42 14 L 40 34 Z" fill="#ffd45e" stroke="#b98410" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="8" y="34" width="32" height="7" rx="3" fill="#f2b84b" stroke="#b98410" strokeWidth="2.2" />
            <circle cx="24" cy="23" r="4" fill="#e8654f" className="av-pulse" />
            <circle cx="8" cy="14" r="3" fill="#fffbe8" />
            <circle cx="24" cy="8" r="3" fill="#fffbe8" />
            <circle cx="40" cy="14" r="3" fill="#fffbe8" />
          </g>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 48 48" className="badge-svg" aria-hidden="true">
          <g className="av-bob">
            <circle cx="24" cy="24" r="18" fill="#ffd45e" stroke="#b98410" strokeWidth="2.4" />
            <path d="M15 24 l 6 6 l 12 -13" fill="none" stroke="#fffbe8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      )
  }
}
