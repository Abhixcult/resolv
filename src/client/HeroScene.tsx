import type { CSSProperties, ReactNode } from 'react'
import type { HeroTheme } from '../shared/types'
import type { Phase } from './game'
import type { WeatherIcon } from './weather'

function Cloud({ x, y, s = 1, o = 0.92, tint = '#ffffff' }: { x: number; y: number; s?: number; o?: number; tint?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx="0" cy="0" rx="48" ry="17" fill={tint} />
      <circle cx="-22" cy="-9" r="17" fill={tint} />
      <circle cx="6" cy="-16" r="22" fill={tint} />
      <circle cx="30" cy="-5" r="13" fill={tint} />
    </g>
  )
}

function Tree({ x, y, s = 1, delay = 0, fruit = '#f2a24e', snow = false }: { x: number; y: number; s?: number; delay?: number; fruit?: string; snow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="hs-tree" style={{ animationDelay: `${delay}s` }}>
        <path d="M-5 2 C -3 -10 -4 -22 -3 -36 L 3 -36 C 4 -22 3 -10 5 2 Z" fill="#8a5a3a" />
        <path d="M0 -24 C -4 -28 -8 -30 -12 -32" fill="none" stroke="#8a5a3a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-17" cy="-44" r="18" fill="#5fa65a" />
        <circle cx="17" cy="-46" r="19" fill="#4f9550" />
        <circle cx="0" cy="-60" r="24" fill="#6fb768" />
        <circle cx="-8" cy="-68" r="12" fill="#8fd183" opacity="0.6" />
        {snow && (
          <g fill="#ffffff" opacity="0.92">
            <ellipse cx="-17" cy="-56" rx="14" ry="6" />
            <ellipse cx="17" cy="-60" rx="15" ry="6.5" />
            <ellipse cx="0" cy="-79" rx="16" ry="7" />
            <ellipse cx="-19" cy="-32" rx="7" ry="3" />
            <ellipse cx="19" cy="-33" rx="7" ry="3" />
          </g>
        )}
        {!snow && (
          <>
            <circle className="hs-fruit" cx="-16" cy="-38" r="3.2" fill={fruit} />
            <circle className="hs-fruit" cx="12" cy="-54" r="3.2" fill={fruit} style={{ animationDelay: '-0.9s' }} />
            <circle className="hs-fruit" cx="4" cy="-42" r="2.8" fill={fruit} style={{ animationDelay: '-1.6s' }} />
          </>
        )}
      </g>
    </g>
  )
}

function Flower({ x, y, color, s = 1, delay = 0 }: { x: number; y: number; color: string; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="hs-flower" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 0 C -2 -7 2 -13 0 -21" fill="none" stroke="#4d8a45" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="-5" cy="-9" rx="5.6" ry="2.6" fill="#69ad5c" transform="rotate(-30 -5 -9)" />
        <ellipse cx="5" cy="-13" rx="5.2" ry="2.4" fill="#7bbc69" transform="rotate(28 5 -13)" />
        <g transform="translate(0 -23)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="0" cy="-6.2" rx="4.2" ry="6.4" fill={color} transform={`rotate(${deg})`} />
          ))}
          <circle r="3.4" fill="#ffd45e" />
        </g>
      </g>
    </g>
  )
}

function Butterfly({ color, dur = 58 }: { color: string; dur?: number }) {
  return (
    <g className="hs-butterfly">
      {/* Drifts from flower to flower along a smooth loop and pauses at each bloom. */}
      <animateMotion
        dur={`${dur}s`}
        repeatCount="indefinite"
        path="M412 352 C 424 342 436 326 458 314 C 520 298 590 298 660 310 C 740 320 820 338 872 352 C 822 344 760 330 696 318 C 636 310 560 310 492 320 C 456 326 426 342 412 352"
        keyPoints="0;0.22;0.22;0.5;0.5;0.72;0.72;1"
        keyTimes="0;0.16;0.22;0.42;0.48;0.66;0.72;1"
        calcMode="linear"
      />
      <g className="hs-bwing l">
        <ellipse cx="-6" cy="-2" rx="7" ry="5" fill={color} />
        <ellipse cx="-5" cy="4" rx="5" ry="3.6" fill={color} opacity="0.8" />
        <animateTransform attributeName="transform" type="scale" values="1 1;0.34 1;1 1" keyTimes="0;0.5;1" dur="1.15s" repeatCount="indefinite" />
      </g>
      <g className="hs-bwing r">
        <ellipse cx="6" cy="-2" rx="7" ry="5" fill={color} />
        <ellipse cx="5" cy="4" rx="5" ry="3.6" fill={color} opacity="0.8" />
        <animateTransform attributeName="transform" type="scale" values="1 1;0.34 1;1 1" keyTimes="0;0.5;1" dur="1.15s" repeatCount="indefinite" />
      </g>
      <line x1="0" y1="-4" x2="0" y2="7" stroke="#3d352d" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M0 -4 C -3 -8 -5 -9 -6 -9 M0 -4 C 3 -8 5 -9 6 -9" fill="none" stroke="#3d352d" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

/** A distant bird with slow, uneven wing beats. */
function Bird({ x, y, s = 1, color, dur = 58, path, wingDur = 3.6 }: { x: number; y: number; s?: number; color: string; dur?: number; path: string; wingDur?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity="0.8">
      <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={path} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.2;0 0.4;0 0" keyTimes="0;0.4;0.7;1" dur={`${wingDur * 2.2}s`} repeatCount="indefinite" />
        <path d="M0 0 C -2.6 -3.4 -5.4 -4 -7.6 -3.2" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0;10;-8;4;0" keyTimes="0;0.25;0.5;0.75;1" dur={`${wingDur}s`} repeatCount="indefinite" />
        </path>
        <path d="M0 0 C 2.6 -3.4 5.4 -4 7.6 -3.2" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0;-10;8;-4;0" keyTimes="0;0.25;0.5;0.75;1" dur={`${wingDur}s`} repeatCount="indefinite" />
        </path>
      </g>
    </g>
  )
}

// Scattered meadow spots for habit saplings and blooms (x, y in the 960x400 scene).
const MEADOW_SLOTS: Array<[number, number]> = [
  [186, 372], [220, 384], [254, 366], [282, 380],
  [354, 370], [468, 382], [744, 364], [774, 382],
  [804, 368], [826, 380], [916, 374], [936, 384],
  [202, 366], [760, 374],
]
const MEADOW_JITTER: Array<{ x: number; y: number }> = [
  { x: 0, y: 0 }, { x: -6, y: 2 }, { x: 8, y: -2 }, { x: 4, y: 3 },
  { x: -8, y: -1 }, { x: 9, y: 1 }, { x: -4, y: -3 }, { x: 6, y: 2 },
]

type Pose = 'chat' | 'listen' | 'wave' | 'hop'

function splines(count: number, value = '0.42 0 0.58 1') {
  return Array.from({ length: count }).map(() => value).join(';')
}

/** A standing person. Motions are slow and uneven: look around, talk with hands, wave once, hop once. */
function Person({
  x,
  y,
  s = 1,
  shirt,
  pants = '#44506b',
  skin = '#f0c097',
  hair = '#3d2b24',
  pose = 'listen',
  delay = 0,
  flip = false,
  coat = false,
  beanie,
  scarf,
  umbrella,
}: {
  x: number
  y: number
  s?: number
  shirt: string
  pants?: string
  skin?: string
  hair?: string
  pose?: Pose
  delay?: number
  flip?: boolean
  coat?: boolean
  beanie?: string
  scarf?: string
  umbrella?: string
}) {
  const begin = `${delay}s`
  const armRest =
    pose === 'chat'
      ? { values: '0 0 0;0 0 0;-4 0 0;-5 0 0;-3 0 0;-4 0 0;0 0 0', dur: 9 }
      : pose === 'wave'
        ? { values: '0 0 0;0 0 0;6 0 0;4 0 0;7 0 0;4 0 0;0 0 0', dur: 8.5 }
        : { values: '0 0 0;0 0 0;-2 0 0;-3 0 0;-2 0 0;0 0 0', dur: 13 }
  const armActive =
    pose === 'chat'
      ? { values: '0 0 0;0 0 0;-34 0 0;-48 0 0;-36 0 0;-46 0 0;-30 0 0;0 0 0' }
      : pose === 'wave'
        ? { values: '0 0 0;0 0 0;-96 0 0;-72 0 0;-104 0 0;-76 0 0;-92 0 0;0 0 0;0 0 0' }
        : pose === 'hop'
          ? { values: '0 0 0;0 0 0;-18 0 0;-24 0 0;-18 0 0;0 0 0' }
          : { values: '0 0 0;0 0 0;-12 0 0;-16 0 0;-12 0 0;0 0 0' }
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="0" cy="1" rx="12" ry="2.6" fill="#243021" opacity="0.15" />
      <g>
        {pose === 'hop' && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 0;0 -3.2;0 0;0 0;0 0"
            keyTimes="0;0.52;0.61;0.7;0.86;1"
            dur="9s"
            begin={begin}
            repeatCount="indefinite"
            calcMode="spline"
            keySplines="0 0 1 1;0.25 0.6 0.4 1;0.4 0 0.55 1;0 0 1 1;0 0 1 1"
          />
        )}
        {/* legs and shoes */}
        <rect x="-7.6" y="-20" width="6.6" height="20" rx="3.2" fill={pants} />
        <rect x="1" y="-20" width="6.6" height="20" rx="3.2" fill={pants} />
        <ellipse cx="-4.6" cy="-0.8" rx="5" ry="2.2" fill="#3a3028" />
        <ellipse cx="4.6" cy="-0.8" rx="5" ry="2.2" fill="#3a3028" />

        {/* far arm */}
        <g transform="translate(-8.4 -41)">
          <g>
            <animateTransform attributeName="transform" type="rotate" values={armRest.values} dur={`${armRest.dur}s`} begin={`${delay - 0.7}s`} repeatCount="indefinite" calcMode="spline" keySplines={splines(armRest.values.split(';').length - 1)} />
            <line x1="0" y1="0" x2="0" y2="7" stroke={shirt} strokeWidth="5.2" strokeLinecap="round" />
            <path d="M0 6 C -0.6 10 -1.4 14 -2 18" fill="none" stroke={skin} strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="-2.1" cy="19" r="2.4" fill={skin} />
          </g>
        </g>

        {/* torso */}
        {coat ? (
          <path d="M-9.8 -43 C -9.8 -46.8 -5 -48.4 0 -48.4 C 5 -48.4 9.8 -46.8 9.8 -43 L 10.6 -13 C 5 -10 2 -14 0 -11 C -2 -14 -5 -10 -10.6 -13 Z" fill={shirt} />
        ) : (
          <path d="M-9.4 -43 C -9.4 -46.6 -5 -48 0 -48 C 5 -48 9.4 -46.6 9.4 -43 L 7.6 -19 L -7.6 -19 Z" fill={shirt} />
        )}
        <path d="M-3 -46 q 3 2.4 6 0" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
        {coat && <path d="M0 -44 V -13" stroke="#000" strokeOpacity="0.14" strokeWidth="1.2" />}

        {/* near arm */}
        <g transform="translate(8.4 -41)">
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              values={armActive.values}
              dur={`${pose === 'wave' ? 8.5 : pose === 'chat' ? 12 : 11}s`}
              begin={begin}
              repeatCount="indefinite"
              calcMode="spline"
              keySplines={splines(armActive.values.split(';').length - 1)}
            />
            <line x1="0" y1="0" x2="0" y2="7" stroke={shirt} strokeWidth="5.2" strokeLinecap="round" />
            <path d="M0 6 C 0.6 10 1.4 14 2 18" fill="none" stroke={skin} strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="2.1" cy="19" r="2.4" fill={skin} />
          </g>
        </g>

        {/* neck and head, with slow looks to each side */}
        <g transform="translate(0 -42)">
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              values={pose === 'wave' ? '0 0 0;0 0 0;6 0 0;5 0 0;-4 0 0;-3 0 0;0 0 0' : '0 0 0;0 0 0;5 0 0;4 0 0;-3 0 0;-2 0 0;0 0 0'}
              keyTimes="0;0.14;0.3;0.5;0.62;0.86;1"
              dur={pose === 'chat' ? '10s' : '14s'}
              begin={`${delay - 0.4}s`}
              repeatCount="indefinite"
              calcMode="spline"
              keySplines={splines(6)}
            />
            {coat && <circle cx="0" cy="-8.4" r="10.4" fill={shirt} opacity="0.95" />}
            <rect x="-2.4" y="-3" width="4.8" height="6" rx="2" fill={skin} />
            <circle cx="0" cy="-8.4" r="7.2" fill={skin} />
            <path d="M-7.2 -9.6 a 7.2 7.2 0 0 1 14.4 0 c -2.4 -4 -4.8 -4.8 -7.2 -4.8 c -2.4 0 -4.8 0.8 -7.2 4.8 Z" fill={hair} />
            {beanie && (
              <g>
                <path d="M-7.8 -10.6 a 7.8 7.8 0 0 1 15.6 0 Z" fill={beanie} />
                <rect x="-8.4" y="-11.4" width="16.8" height="3.4" rx="1.7" fill={beanie} />
                <circle cx="0" cy="-19" r="2.6" fill="#fff8ec" />
              </g>
            )}
            {scarf && (
              <g>
                <rect x="-8" y="-5.2" width="16" height="4.4" rx="2.2" fill={scarf} />
                <path d="M5 -2 L 8 7 L 4.4 7.6 L 1.6 -1.4 Z" fill={scarf} />
              </g>
            )}
            {pose === 'wave' && <path d="M4 -11.4 q 4 1 5 4.4 q -2 -1.8 -5 -2 Z" fill={hair} />}
            <g transform="translate(0 -8.4)">
              <g>
                <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.08;1 1" keyTimes="0;0.86;0.9;0.95" dur="6.4s" begin={`${delay - 1.3}s`} repeatCount="indefinite" />
                <circle cx="-2.7" cy="0" r="1.15" fill="#2b2622" />
                <circle cx="2.7" cy="0" r="1.15" fill="#2b2622" />
              </g>
            </g>
            <path d="M-2.2 -5.4 q 2.2 2 4.4 0" fill="none" stroke="#8a4a3a" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        </g>
        {umbrella && (
          <g>
            <line x1="4" y1="-22" x2="2" y2="-66" stroke="#4a3a2e" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M-24 -64 C -22 -80 -10 -86 2 -86 C 14 -86 26 -80 28 -64 C 20 -69 14 -69 8 -64 C 2 -69 -4 -69 -10 -64 C -16 -69 -19 -69 -24 -64 Z" fill={umbrella} stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.2" />
            <circle cx="2" cy="-87" r="1.8" fill="#4a3a2e" />
          </g>
        )}
      </g>
    </g>
  )
}

/** A person who walks a route, pauses at stops and walks on. Kids run and chase each other. */
function Walker({
  shirt,
  pants = '#44506b',
  skin = '#f0c097',
  hair = '#3d2b24',
  scale = 1,
  dur = 38,
  begin = 0,
  path,
  keyPoints,
  keyTimes,
  run = false,
  play = false,
}: {
  shirt: string
  pants?: string
  skin?: string
  hair?: string
  scale?: number
  dur?: number
  begin?: number
  path: string
  keyPoints: string
  keyTimes: string
  run?: boolean
  play?: boolean
}) {
  return (
    <g>
      <animateMotion
        dur={`${dur}s`}
        begin={`${begin}s`}
        repeatCount="indefinite"
        path={path}
        keyPoints={keyPoints}
        keyTimes={keyTimes}
        calcMode="linear"
      />
      <g className={run ? 'hs-walker run' : play ? 'hs-walker play' : 'hs-walker'}>
        <g transform={`scale(${scale})`}>
          <ellipse cx="0" cy="1" rx="12" ry="2.8" fill="#243021" opacity="0.16" />
          <g className="hs-wleg l">
            <path d="M-7 -22 L -1.4 -22 L -2.4 -2 L -8.4 -2 Z" fill={pants} />
            <ellipse cx="-5.4" cy="-1" rx="5.2" ry="2.3" fill="#3a3028" />
          </g>
          <g className="hs-wleg r">
            <path d="M1.4 -22 L 7 -22 L 8.4 -2 L 2.4 -2 Z" fill={pants} />
            <ellipse cx="5.4" cy="-1" rx="5.2" ry="2.3" fill="#3a3028" />
          </g>
          <g className="hs-warm l">
            <line x1="-8.6" y1="-40" x2="-9.6" y2="-25" stroke={shirt} strokeWidth="5.2" strokeLinecap="round" />
            <circle cx="-9.8" cy="-23.4" r="2.4" fill={skin} />
          </g>
          <path d="M-9.4 -43 C -9.4 -46.6 -5 -48 0 -48 C 5 -48 9.4 -46.6 9.4 -43 L 7.8 -20 L -7.8 -20 Z" fill={shirt} />
          <g className="hs-warm r">
            <line x1="8.6" y1="-40" x2="9.6" y2="-25" stroke={shirt} strokeWidth="5.2" strokeLinecap="round" />
            <circle cx="9.8" cy="-23.4" r="2.4" fill={skin} />
          </g>
          <rect x="-2.4" y="-52" width="4.8" height="6" rx="2" fill={skin} />
          <circle cx="0" cy="-58" r="7.2" fill={skin} />
          <path d="M-7.2 -59.4 a 7.2 7.2 0 0 1 14.4 0 c -2.4 -4 -4.8 -4.8 -7.2 -4.8 c -2.4 0 -4.8 0.8 -7.2 4.8 Z" fill={hair} />
          <circle cx="-2.6" cy="-58.4" r="1.1" fill="#2b2622" />
          <circle cx="2.6" cy="-58.4" r="1.1" fill="#2b2622" />
          <path d="M-2.2 -55.4 q 2.2 2 4.4 0" fill="none" stroke="#8a4a3a" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
}

function Stall({ x, y, a, b, open = true, dusk = false }: { x: number; y: number; a: string; b: string; open?: boolean; dusk?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* taller posts so the vendor's head and shoulders frame cleanly under the awning */}
      <rect x="-2" y="-48" width="4" height="48" fill="#8f603a" />
      <rect x="48" y="-48" width="4" height="48" fill="#8f603a" />
      {open ? (
        <>
          {/* warm evening lantern under awning at dusk */}
          {dusk && (
            <g>
              <line x1="25" y1="-48" x2="25" y2="-42" stroke="#5a3b2a" strokeWidth="1.2" />
              <circle cx="25" cy="-39" r="9" fill="#ffd66b" opacity="0.28" />
              <circle cx="25" cy="-39" r="3.4" fill="#ffe08a" />
            </g>
          )}
          {/* front counter & displayed goods */}
          <rect x="-6" y="-16" width="64" height="16" rx="2" fill="#c98a4b" />
          <rect x="-4" y="-13" width="60" height="4" rx="2" fill="#e6b578" opacity="0.7" />
          <circle cx="8" cy="-19" r="5" fill={a} />
          <circle cx="20" cy="-20" r="5.5" fill="#fff3d6" />
          <circle cx="33" cy="-19" r="5" fill={b} />
          <circle cx="45" cy="-20" r="5.5" fill="#ffd45e" />
        </>
      ) : (
        <>
          {/* closed stall: pulled-down wooden shutter & quiet hanging sign */}
          <rect x="-6" y="-48" width="64" height="48" rx="2" fill="#5e4b3e" />
          <path d="M-4 -40 H56 M-4 -32 H56 M-4 -24 H56 M-4 -16 H56 M-4 -8 H56" stroke="#46362c" strokeWidth="1.5" opacity="0.75" />
          <rect x="11" y="-30" width="30" height="12" rx="3" fill="#2d2622" stroke="#8c7a6b" strokeWidth="1.2" />
          <text x="26" y="-21.5" textAnchor="middle" fontSize="6.5" fontFamily="system-ui, sans-serif" fontWeight="700" letterSpacing="0.8" fill="#e8dcc8">
            CLOSED
          </text>
        </>
      )}
      <path d="M-12 -42 L 58 -42 L 66 -62 L -20 -62 Z" fill={open ? a : '#524944'} />
      {[0, 1, 2, 3, 4].map((index) => (
        <path key={index} d={`M${-20 + index * 17.2} -62 h 8.6 l 3.6 20 h -17.2 Z`} fill={open ? b : '#7d736a'} opacity={open ? 0.92 : 0.7} />
      ))}
      <path d="M-20 -62 L 66 -62" stroke={open ? '#fff8ec' : '#9c9288'} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  )
}

/** A shop vendor standing behind the counter, swaying slightly and gently tending goods. */
function Vendor({
  x,
  y,
  shirt,
  skin = '#f0c097',
  hair = '#3d2b24',
  apron = '#fff8ec',
  delay = 0,
}: {
  x: number
  y: number
  shirt: string
  skin?: string
  hair?: string
  apron?: string
  delay?: number
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="-5 0;5 0;-5 0"
          keyTimes="0;0.5;1"
          dur="14s"
          begin={`${delay}s`}
          calcMode="spline"
          keySplines="0.45 0 0.55 1;0.45 0 0.55 1"
          repeatCount="indefinite"
        />
        <g transform="scale(0.76)">
          {/* torso & apron */}
          <path d="M-10 -34 C -10 -38 -5 -40 0 -40 C 5 -40 10 -38 10 -34 L 9 -10 L -9 -10 Z" fill={shirt} />
          <path d="M-5.5 -31 H5.5 L6.5 -10 H-6.5 Z" fill={apron} opacity="0.9" />
          {/* friendly waving hand */}
          <g transform="translate(9.5 -33)">
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 0 0;-18 0 0;-30 0 0;-12 0 0;0 0 0"
                keyTimes="0;0.12;0.24;0.34;1"
                dur="10s"
                begin={`${delay - 1.5}s`}
                repeatCount="indefinite"
              />
              <line x1="0" y1="0" x2="2" y2="11" stroke={shirt} strokeWidth="5" strokeLinecap="round" />
              <circle cx="2.2" cy="12.6" r="2.5" fill={skin} />
            </g>
          </g>
          {/* resting arm */}
          <line x1="-9.5" y1="-33" x2="-11" y2="-22" stroke={shirt} strokeWidth="5" strokeLinecap="round" />
          <circle cx="-11.4" cy="-20.5" r="2.4" fill={skin} />
          {/* neck & head */}
          <rect x="-2.4" y="-44" width="4.8" height="6" rx="2" fill={skin} />
          <circle cx="0" cy="-50.5" r="7.5" fill={skin} />
          <path d="M-7.5 -52 a 7.5 7.5 0 0 1 15 0 c -2.6 -4.2 -5 -5 -7.5 -5 c -2.5 0 -4.9 0.8 -7.5 5 Z" fill={hair} />
          {/* blinking eyes & smile */}
          <g transform="translate(0 -50.5)">
            <g>
              <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.08;1 1" keyTimes="0;0.88;0.92;0.96" dur="6.2s" begin={`${delay}s`} repeatCount="indefinite" />
              <circle cx="-2.8" cy="0" r="1.15" fill="#2b2622" />
              <circle cx="2.8" cy="0" r="1.15" fill="#2b2622" />
            </g>
          </g>
          <path d="M-2.2 -47.4 q 2.2 2.2 4.4 0" fill="none" stroke="#8a4a3a" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </g>
    </g>
  )
}

/** A kid anchored facing toward the ball, kicking strictly in sync with the 4.4s pass cycle. */
function KickKid({
  x,
  y,
  shirt,
  pants,
  skin,
  hair,
  side,
}: {
  x: number
  y: number
  shirt: string
  pants: string
  skin: string
  hair: string
  side: 'left' | 'right'
}) {
  const isLeft = side === 'left'
  // Left kid kicks rightward (negative SVG rotation) at t=0/1; right kid kicks leftward (positive) at t=0.5.
  const kickValues = isLeft
    ? '-30 0 0;-8 0 0;0 0 0;0 0 0;18 0 0;-30 0 0'
    : '0 0 0;0 0 0;-18 0 0;30 0 0;8 0 0;0 0 0'
  const kickTimes = isLeft
    ? '0;0.1;0.24;0.82;0.92;1'
    : '0;0.34;0.43;0.5;0.62;1'
  const hopValues = isLeft
    ? '0 -3;0 0;0 0;0 -2;0 -3'
    : '0 0;0 -2;0 -3;0 0;0 0'
  const hopTimes = isLeft
    ? '0;0.12;0.82;0.92;1'
    : '0;0.42;0.5;0.62;1'
  const armValues = isLeft
    ? '-18 0 0;0 0 0;0 0 0;12 0 0;-18 0 0'
    : '0 0 0;-12 0 0;18 0 0;0 0 0;0 0 0'
  const armTimes = isLeft
    ? '0;0.14;0.8;0.92;1'
    : '0;0.42;0.5;0.66;1'

  return (
    <g transform={`translate(${x} ${y}) scale(0.72)`}>
      <ellipse cx="0" cy="1" rx="12" ry="2.8" fill="#243021" opacity="0.16" />
      <g>
        <animateTransform attributeName="transform" type="translate" values={hopValues} keyTimes={hopTimes} dur="4.4s" repeatCount="indefinite" />
        {/* planted back leg */}
        <g transform={isLeft ? 'translate(-4 -20)' : 'translate(4 -20)'}>
          <path d="M-3 0 L 3 0 L 2.2 19 L -3.2 19 Z" fill={pants} />
          <ellipse cx={isLeft ? 0.5 : -0.5} cy="19.5" rx="5" ry="2.2" fill="#3a3028" />
        </g>
        {/* kicking front leg synced to ball pass */}
        <g transform={isLeft ? 'translate(3 -20)' : 'translate(-3 -20)'}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values={kickValues} keyTimes={kickTimes} dur="4.4s" repeatCount="indefinite" calcMode="spline" keySplines={splines(5)} />
            <path d="M-3 0 L 3 0 L 3.4 19 L -2.6 19 Z" fill={pants} />
            <ellipse cx={isLeft ? 1.5 : -1.5} cy="19.5" rx="5.2" ry="2.3" fill="#3a3028" />
          </g>
        </g>
        {/* back arm */}
        <g transform={isLeft ? 'translate(-8 -40)' : 'translate(8 -40)'}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values={armValues} keyTimes={armTimes} dur="4.4s" repeatCount="indefinite" />
            <line x1="0" y1="0" x2={isLeft ? -2 : 2} y2="14" stroke={shirt} strokeWidth="5.2" strokeLinecap="round" />
            <circle cx={isLeft ? -2.2 : 2.2} cy="15.4" r="2.4" fill={skin} />
          </g>
        </g>
        {/* torso */}
        <path d="M-9.4 -43 C -9.4 -46.6 -5 -48 0 -48 C 5 -48 9.4 -46.6 9.4 -43 L 7.8 -20 L -7.8 -20 Z" fill={shirt} />
        {/* front arm */}
        <g transform={isLeft ? 'translate(8 -40)' : 'translate(-8 -40)'}>
          <line x1="0" y1="0" x2={isLeft ? 2 : -2} y2="14" stroke={shirt} strokeWidth="5.2" strokeLinecap="round" />
          <circle cx={isLeft ? 2.2 : -2.2} cy="15.4" r="2.4" fill={skin} />
        </g>
        {/* head facing slightly toward the other kid */}
        <rect x="-2.4" y="-52" width="4.8" height="6" rx="2" fill={skin} />
        <circle cx="0" cy="-58" r="7.2" fill={skin} />
        <path d="M-7.2 -59.4 a 7.2 7.2 0 0 1 14.4 0 c -2.4 -4 -4.8 -4.8 -7.2 -4.8 c -2.4 0 -4.8 0.8 -7.2 4.8 Z" fill={hair} />
        <circle cx={isLeft ? -1.4 : -3.4} cy="-58.4" r="1.15" fill="#2b2622" />
        <circle cx={isLeft ? 3.4 : 1.4} cy="-58.4" r="1.15" fill="#2b2622" />
        <path d={`M${isLeft ? -1.2 : -3.2} -55.4 q 2.2 2 4.4 0`} fill="none" stroke="#8a4a3a" strokeWidth="1.1" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** A snowman with a carrot nose, scarf and stick arms. */
function Snowman({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1" rx="26" ry="5" fill="#243021" opacity="0.14" />
      <circle cx="0" cy="-18" r="19" fill="#ffffff" stroke="#c8dcec" strokeWidth="1.4" />
      <circle cx="0" cy="-48" r="14.5" fill="#ffffff" stroke="#c8dcec" strokeWidth="1.4" />
      <circle cx="0" cy="-70" r="10.5" fill="#ffffff" stroke="#c8dcec" strokeWidth="1.4" />
      <circle cx="-3.6" cy="-72" r="1.5" fill="#2b2622" />
      <circle cx="3.6" cy="-72" r="1.5" fill="#2b2622" />
      <path d="M0 -69 L 9 -66.6 L 0 -64 Z" fill="#ef8a35" />
      <path d="M-8 -62 Q 0 -59.6 8 -62" fill="none" stroke="#2b2622" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M-12 -60 Q 0 -55 12 -60" fill="none" stroke="#d8573f" strokeWidth="4" strokeLinecap="round" />
      <path d="M7 -58 L 12 -46 L 8 -45 L 4 -56 Z" fill="#3f7d5a" />
      <path d="M-16 -48 L -30 -58 M-24 -54 L -27 -62" stroke="#8a5a3a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 -48 L 30 -58 M24 -54 L 27 -62" stroke="#8a5a3a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="0" cy="-52" r="2" fill="#3a3028" />
      <circle cx="0" cy="-42" r="2" fill="#3a3028" />
      <circle cx="0" cy="-32" r="2" fill="#3a3028" />
    </g>
  )
}

/** Decorated Christmas tree with a glowing star and twinkling baubles. */
function XmasTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const baubles: Array<[number, number, string]> = [
    [-12, -34, '#ee7458'], [13, -40, '#ffd45e'], [-4, -48, '#6fa8dc'], [10, -56, '#ee7458'], [-13, -58, '#f58aa4'], [0, -66, '#ffd45e'], [-8, -24, '#ffd45e'], [8, -26, '#f58aa4'],
  ]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1" rx="24" ry="5" fill="#243021" opacity="0.14" />
      <rect x="-3.6" y="-10" width="7.2" height="12" rx="2" fill="#7a4a2c" />
      <path d="M0 -78 L -24 -44 L 24 -44 Z" fill="#2f7d4f" />
      <path d="M0 -64 L -30 -28 L 30 -28 Z" fill="#358a57" />
      <path d="M0 -48 L -34 -12 L 34 -12 Z" fill="#2f7d4f" />
      <path d="M-22 -44 L 22 -44 M-27 -28 L 27 -28" stroke="#ffd45e" strokeWidth="1.6" strokeDasharray="2 4" opacity="0.85" />
      {baubles.map(([bx, by, color], i) => (
        <circle key={i} className="hs-xmas-bauble" style={{ animationDelay: `${-i * 0.45}s` }} cx={bx} cy={by} r="3" fill={color} />
      ))}
      <path className="hs-xmas-star" d="M0 -88 L 3.4 -81.4 L 10.4 -80.4 L 5.2 -75.4 L 6.4 -68.4 L 0 -71.8 L -6.4 -68.4 L -5.2 -75.4 L -10.4 -80.4 L -3.4 -81.4 Z" fill="#ffd45e" stroke="#f0a72a" strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  )
}

/** A small ground diya with a live flame and warm glow. */
function Diya({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-8" rx="18" ry="10" fill="#ffb347" opacity="0.2" />
      <ellipse cx="0" cy="-8" rx="10" ry="6" fill="#ffd45e" opacity="0.24" />
      <path d="M-10 0 C -8 5 8 5 10 0 C 8 3 -8 3 -10 0 Z" fill="#a34c26" />
      <path d="M-10 0 C -6 -3.4 6 -3.4 10 0 C 6 2.4 -6 2.4 -10 0 Z" fill="#e08a3f" />
      <g className="hs-diya-flame">
        <path d="M0 -4 C 3 -8 4 -12 0 -18 C -4 -12 -3 -8 0 -4 Z" fill="#ffcf4a" />
        <path d="M0 -6 C 1.4 -8.4 1.8 -10.6 0 -13.6 C -1.8 -10.6 -1.4 -8.4 0 -6 Z" fill="#fff6cc" />
      </g>
    </g>
  )
}

/** Marigold garland that hangs in a soft curve. */
function Garland({ x1, x2, y, sag = 12, count = 11 }: { x1: number; x2: number; y: number; sag?: number; count?: number }) {
  const colors = ['#f5a623', '#ffd45e', '#e8822a', '#ffc94a']
  return (
    <g>
      <path d={`M${x1} ${y} Q ${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} fill="none" stroke="#3f7d5a" strokeWidth="1.4" opacity="0.7" />
      {Array.from({ length: count }).map((_, i) => {
        const t = (i + 0.5) / count
        const cx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2
        const cy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y
        return <circle key={i} cx={cx} cy={cy} r="2.7" fill={colors[i % colors.length]} stroke="#d97706" strokeWidth="0.4" />
      })}
    </g>
  )
}

/** String of glowing festival bulbs. */
function StringLights({ x1, x2, y, sag = 10, count = 10 }: { x1: number; x2: number; y: number; sag?: number; count?: number }) {
  const colors = ['#ffd45e', '#ff8fb8', '#7fd6ff', '#a8f08a', '#ffb347']
  return (
    <g>
      <path d={`M${x1} ${y} Q ${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`} fill="none" stroke="#3a3028" strokeWidth="1" opacity="0.6" />
      {Array.from({ length: count }).map((_, i) => {
        const t = (i + 0.5) / count
        const cx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2
        const cy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y
        const c = colors[i % colors.length]!
        return (
          <g key={i}>
            <circle cx={cx} cy={cy + 3} r="5" fill={c} opacity="0.22" />
            <circle className="hs-bulb" style={{ animationDelay: `${-i * 0.35}s` }} cx={cx} cy={cy + 3} r="2.2" fill={c} />
          </g>
        )
      })}
    </g>
  )
}

/** Decorative rangoli on the ground. */
function Rangoli({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const colors = ['#ee7458', '#ffd45e', '#f58aa4', '#6fa8dc', '#8fc97b']
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="30" ry="9" fill="#fff3e0" opacity="0.8" />
      {colors.map((color, i) => (
        <ellipse key={i} cx="0" cy="0" rx={26 - i * 5} ry={7.8 - i * 1.5} fill="none" stroke={color} strokeWidth="2" opacity="0.9" />
      ))}
      {Array.from({ length: 10 }).map((_, i) => {
        const angle = (i * Math.PI * 2) / 10
        return <ellipse key={i} cx={Math.cos(angle) * 22} cy={Math.sin(angle) * 6} rx="3.4" ry="2" fill={colors[i % colors.length]} />
      })}
      <ellipse cx="0" cy="0" rx="5" ry="2" fill="#ffd45e" />
    </g>
  )
}

/** A home ray of a bursting firecracker on the ground. */
function Cracker({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="hs-cracker" style={{ animationDelay: `${delay}s` }}>
        <rect x="-2.4" y="-12" width="4.8" height="12" rx="2" fill="#d8573f" />
        <rect x="-2.4" y="-12" width="4.8" height="3.4" rx="1.6" fill="#ffd45e" />
        <path d="M0 -12 Q 2 -18 0 -22" fill="none" stroke="#8a5a3a" strokeWidth="1.2" />
        <g className="hs-cracker-burst">
          {Array.from({ length: 9 }).map((_, i) => {
            const angle = (i * Math.PI * 2) / 9
            const colors = ['#ffd45e', '#ff8fb8', '#7fd6ff', '#fff3b0']
            return (
              <g key={i}>
                <line x1={Math.cos(angle) * 8} y1={-22 + Math.sin(angle) * 8} x2={Math.cos(angle) * 20} y2={-22 + Math.sin(angle) * 20} stroke={colors[i % colors.length]} strokeWidth="2" strokeLinecap="round" />
                <circle cx={Math.cos(angle) * 23} cy={-22 + Math.sin(angle) * 23} r="2.4" fill={colors[i % colors.length]} />
              </g>
            )
          })}
        </g>
      </g>
    </g>
  )
}

function Pumpkin({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="1" rx="14" ry="3" fill="#243021" opacity="0.14" />
      <path d="M0 -20 Q 2 -26 6 -28" fill="none" stroke="#4f7a3a" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="0" cy="-10" rx="13" ry="10" fill="#ef8a2e" />
      <ellipse cx="-7" cy="-10" rx="6" ry="9.4" fill="#f59a3c" />
      <ellipse cx="7" cy="-10" rx="6" ry="9.4" fill="#e07a24" />
      <path d="M-7 -12 L -3 -9 L -7 -7 Z M7 -12 L 3 -9 L 7 -7 Z" fill="#3a2414" />
      <path d="M-6 -4 Q 0 1 6 -4" fill="none" stroke="#3a2414" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  )
}

function HotBalloon() {
  return (
    <g className="hs-balloon">
      <animateMotion
        dur="44s"
        repeatCount="indefinite"
        path="M700 205 C 720 215 735 215 750 205 C 735 195 720 195 700 205"
      />
      <g transform="scale(0.74)">
        <g className="hs-balloon-inner">
          <path d="M0 -34 C 22 -34 34 -16 34 2 C 34 20 14 32 0 44 C -14 32 -34 20 -34 2 C -34 -16 -22 -34 0 -34 Z" fill="#ee7458" />
          <path d="M0 -34 C 10 -34 16 -16 16 2 C 16 18 7 30 0 44 C -7 30 -16 18 -16 2 C -16 -16 -10 -34 0 -34 Z" fill="#ffd27a" />
          <path d="M-22 -22 C -28 -10 -28 8 -20 22 M22 -22 C 28 -10 28 8 20 22" fill="none" stroke="#fff3d6" strokeWidth="1.4" opacity="0.5" />
          <line x1="-10" y1="44" x2="-7" y2="58" stroke="#7a5a44" strokeWidth="1.6" />
          <line x1="10" y1="44" x2="7" y2="58" stroke="#7a5a44" strokeWidth="1.6" />
          <rect x="-9" y="58" width="18" height="12" rx="3" fill="#a2703f" />
        </g>
      </g>
    </g>
  )
}

export function HeroScene({
  phase,
  bloomCount = 0,
  bloomTotal = 0,
  theme = 'auto',
  weather,
}: {
  phase: Phase
  bloomCount?: number
  bloomTotal?: number
  theme?: HeroTheme
  weather?: WeatherIcon
}) {
  const diwali = theme === 'diwali'
  const dussehra = theme === 'dussehra'
  const xmas = theme === 'christmas'
  const wintery = theme === 'winter' || xmas
  const rainy = theme === 'rain' || (theme === 'auto' && (weather === 'rain' || weather === 'storm'))
  const spooky = theme === 'halloween'
  const festive = diwali || dussehra
  const cloudy = rainy || weather === 'cloud' || weather === 'fog' || weather === 'rain' || weather === 'storm'
  const partlyCloudy = weather === 'partly'
  const night = phase === 'night'
  const dusk = phase === 'dusk' || phase === 'dawn'
  const dawn = phase === 'dawn'
  const morning = phase === 'morning'
  const afternoon = phase === 'afternoon'
  const rayColor = night
    ? '#cdd9ff'
    : phase === 'dusk'
      ? '#f0985c'
      : dawn
        ? '#ffd699'
        : morning
          ? '#ffe0a8'
          : '#fff0a6'
  const cloudTint = night
    ? '#9aa5cc'
    : phase === 'dusk'
      ? '#e8c4b4'
      : dawn
        ? '#ffe6d2'
        : morning
          ? '#fff2e2'
          : '#ffffff'
  const birdColor = night ? '#8e9ac4' : '#4a4238'
  const lightsOn = night || phase === 'dusk' || dawn
  const sun = dawn
    ? { x: 520, y: 215, r: 28, core: '#ffb86c', glowR: 98, glowOp: 0.72, rayOp: 0.56, rayLen: 52 }
    : morning
      ? { x: 540, y: 158, r: 30, core: '#ffd45e', glowR: 115, glowOp: 0.88, rayOp: 0.76, rayLen: 58 }
      : afternoon
        ? { x: 600, y: 120, r: 34, core: '#ffe678', glowR: 146, glowOp: 1, rayOp: 0.96, rayLen: 68 }
        : phase === 'dusk'
          ? { x: 510, y: 210, r: 27, core: '#e67e45', glowR: 92, glowOp: 0.52, rayOp: 0.34, rayLen: 48 }
          : { x: 560, y: 150, r: 30, core: '#f6f2df', glowR: 108, glowOp: 0.85, rayOp: 0, rayLen: 54 }
  const cloudDim = cloudy ? 0.62 : partlyCloudy ? 0.86 : 1
  const skyStars: Array<[number, number, number]> = [
    [120, 150, 1.4], [190, 190, 1.1], [260, 150, 1.6], [330, 184, 1.2],
    [400, 148, 1.3], [470, 196, 1.0], [660, 152, 1.4], [720, 118, 1.2],
    [790, 170, 1.5], [860, 142, 1.1], [900, 200, 1.3], [620, 220, 1.0],
  ]

  return (
    <svg
      className="hero-scene"
      viewBox="0 0 960 400"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="hsGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={night ? '#e4ebff' : dusk ? '#ffe4c4' : '#ffedb0'} stopOpacity="0.95" />
          <stop offset="55%" stopColor={night ? '#bccbff' : '#ffd977'} stopOpacity="0.35" />
          <stop offset="100%" stopColor={night ? '#bccbff' : '#ffd977'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsHillA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? '#44517c' : dusk ? '#e3d3b8' : '#cfe4b4'} />
          <stop offset="100%" stopColor={night ? '#303b60' : dusk ? '#c9b99a' : '#b9d79c'} />
        </linearGradient>
        <linearGradient id="hsHillB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? '#37456e' : dusk ? '#a8bd8e' : '#a9d38c'} />
          <stop offset="100%" stopColor={night ? '#2a3558' : dusk ? '#93ab7b' : '#98c87b'} />
        </linearGradient>
        <linearGradient id="hsHillC" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? '#2c3a62' : dusk ? '#7f9b74' : '#84c377'} />
          <stop offset="100%" stopColor={night ? '#222d4f' : dusk ? '#6b8863' : '#6fb366'} />
        </linearGradient>
        <linearGradient id="hsPath" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? '#8f97b8' : '#fbeed3'} />
          <stop offset="100%" stopColor={night ? '#6f78a0' : '#f3ddb4'} />
        </linearGradient>
      </defs>

      {/* Far layer: sun or moon, clouds, birds, balloon */}
      <g className="hs-par hs-par-far">
        {night && (
          <g fill="#fdf6dc">
            {skyStars.map(([cx, cy, r], index) => (
              <circle key={index} cx={cx} cy={cy} r={r} opacity={index % 3 === 0 ? 0.95 : 0.7} />
            ))}
          </g>
        )}
        <g transform={`translate(${sun.x} ${sun.y})`}>
          {dawn && (
            <path d="M-170 52 H 170" stroke="#ffd9a8" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
          )}
          <circle r={sun.glowR} fill="url(#hsGlow)" opacity={sun.glowOp * cloudDim} />
          {!night && (
            <g className="hs-rays" stroke={rayColor} strokeWidth={afternoon ? 4.6 : 3.8} strokeLinecap="round" opacity={sun.rayOp * cloudDim}>
              {Array.from({ length: 12 }).map((_, index) => {
                const angle = (index * Math.PI) / 6
                return (
                  <line
                    key={index}
                    x1={Math.cos(angle) * (sun.r + 14)}
                    y1={Math.sin(angle) * (sun.r + 14)}
                    x2={Math.cos(angle) * sun.rayLen}
                    y2={Math.sin(angle) * sun.rayLen}
                  />
                )
              })}
            </g>
          )}
          {night ? (
            <g className="hs-moon">
              <circle r="30" fill="#f6f2df" />
              <circle cx="-10" cy="-7" r="6" fill="#e3ddc4" />
              <circle cx="10" cy="8" r="8" fill="#e3ddc4" />
              <circle cx="12" cy="-12" r="3.6" fill="#e3ddc4" />
            </g>
          ) : (
            <g>
              <circle r={sun.r} fill={sun.core} />
              {afternoon && <circle r={sun.r * 0.62} fill="#fff8d6" opacity="0.65" />}
            </g>
          )}
        </g>

        {/* Dusky evening haze & deep night sky scrim */}
        {phase === 'dusk' && (
          <rect x="0" y="0" width="960" height="290" fill="#3a1d28" opacity="0.16" />
        )}
        {night && (
          <rect x="0" y="0" width="960" height="400" fill="#080d1e" opacity="0.46" />
        )}

        {/* Rainy thunderstorm clouds & magnified live lightning */}
        {rainy && (
          <g className="hs-storm-clouds">
            <g transform="translate(40 -6)"><Cloud x={0} y={0} s={1.35} o={0.92} tint="#354659" /></g>
            <g transform="translate(230 -10)"><Cloud x={0} y={0} s={1.45} o={0.94} tint="#2f4052" /></g>
            <g transform="translate(460 -8)"><Cloud x={0} y={0} s={1.4} o={0.92} tint="#344558" /></g>
            <g transform="translate(690 -10)"><Cloud x={0} y={0} s={1.42} o={0.94} tint="#2e3f50" /></g>
            <g transform="translate(890 -4)"><Cloud x={0} y={0} s={1.3} o={0.9} tint="#37485b" /></g>
            <g transform="translate(110 42)"><Cloud x={0} y={0} s={1.15} o={0.86} tint="#475a70" /></g>
            <g transform="translate(310 34)"><Cloud x={0} y={0} s={1.25} o={0.88} tint="#3e5166" /></g>
            <g transform="translate(540 38)"><Cloud x={0} y={0} s={1.2} o={0.88} tint="#45586e" /></g>
            <g transform="translate(760 34)"><Cloud x={0} y={0} s={1.22} o={0.88} tint="#3c4f64" /></g>
            <g transform="translate(180 74)"><Cloud x={0} y={0} s={0.98} o={0.92} tint="#586d84" /></g>
            <g transform="translate(420 70)"><Cloud x={0} y={0} s={1.06} o={0.94} tint="#50657c" /></g>
            <g transform="translate(660 72)"><Cloud x={0} y={0} s={1.0} o={0.92} tint="#556a81" /></g>
            <g transform="translate(850 74)"><Cloud x={0} y={0} s={0.94} o={0.9} tint="#4d6278" /></g>
            <rect className="hs-thunder-glow" x="0" y="0" width="960" height="260" fill="#dff0ff" opacity="0" />
            <g className="hs-lightning">
              <path
                d="M366 78 L342 138 L368 138 L338 228 L394 128 L366 128 L384 78 Z"
                fill="#fff09a"
              />
              <path
                d="M356 138 L332 184 L344 184 L334 214"
                fill="none"
                stroke="#fff6c4"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </g>
            <g className="hs-lightning l2">
              <path
                d="M684 76 L662 132 L686 132 L658 218 L710 124 L684 124 L700 76 Z"
                fill="#fff09a"
              />
              <path
                d="M674 132 L696 176 L686 176 L694 204"
                fill="none"
                stroke="#fff6c4"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </g>
        )}

        {/* Dynamic sky clouds from present location weather */}
        {cloudy ? (
          <>
            <g transform="translate(230 118)"><g className="hs-cloud c1"><Cloud x={0} y={0} s={0.78} o={night ? 0.28 : 0.72} tint={cloudTint} /></g></g>
            <g transform="translate(380 142)"><g className="hs-cloud c2"><Cloud x={0} y={0} s={0.62} o={night ? 0.24 : 0.64} tint={cloudTint} /></g></g>
            <g transform="translate(560 112)"><g className="hs-cloud c1"><Cloud x={0} y={0} s={0.72} o={night ? 0.26 : 0.68} tint={cloudTint} /></g></g>
            <g transform="translate(740 136)"><g className="hs-cloud c2"><Cloud x={0} y={0} s={0.65} o={night ? 0.22 : 0.62} tint={cloudTint} /></g></g>
          </>
        ) : partlyCloudy ? (
          <>
            <g transform="translate(330 132)"><g className="hs-cloud c1"><Cloud x={0} y={0} s={0.5} o={night ? 0.2 : 0.54} tint={cloudTint} /></g></g>
            <g transform="translate(690 120)"><g className="hs-cloud c2"><Cloud x={0} y={0} s={0.44} o={night ? 0.18 : 0.46} tint={cloudTint} /></g></g>
          </>
        ) : (
          <g transform="translate(350 136)">
            <g className="hs-cloud c1"><Cloud x={0} y={0} s={0.32} o={night ? 0.14 : 0.34} tint={cloudTint} /></g>
          </g>
        )}

        {/* a small pair of birds, gliding slowly during daylight hours */}
        {!night && (
          <>
            <Bird
              x={0}
              y={0}
              s={1}
              color={birdColor}
              dur={58}
              wingDur={3.6}
              path="M300 196 C 380 176 460 202 540 184 C 590 172 630 178 664 170"
            />
            <Bird
              x={0}
              y={0}
              s={0.74}
              color={birdColor}
              dur={68}
              wingDur={4.0}
              path="M270 214 C 350 198 430 220 512 202 C 566 190 608 194 640 186"
            />
          </>
        )}

        {/* hot-air balloon roaming the open sky during day/dusk/morning */}
        {!night && <HotBalloon />}
      </g>

      {/* Mid layer: hills, path, house, trees */}
      <g className="hs-par hs-par-mid">
        <path d="M0 296 C 130 244, 250 268, 380 294 S 640 252, 780 282 S 930 262, 960 286 L960 400 L0 400 Z" fill="url(#hsHillA)" />
        <path d="M0 328 C 140 288, 280 322, 420 332 S 700 288, 960 328 L960 400 L0 400 Z" fill="url(#hsHillB)" />
        <path d="M0 362 C 180 332, 320 362, 520 368 S 820 338, 960 362 L960 400 L0 400 Z" fill="url(#hsHillC)" />

        <path
          d="M456 400 C 444 364, 512 346, 494 326 C 482 312, 466 308, 472 298 L 488 298 C 484 306, 506 312, 518 326 C 542 350, 490 366, 522 400 Z"
          fill="url(#hsPath)"
        />

        {/* cottage with a porch, shutters, flower boxes and a chimney */}
        <g transform="translate(548 262)">
          {/* chimney and smoke (behind the roof) */}
          <rect x="60" y="-40" width="12" height="28" rx="2" fill="#b0573f" />
          <rect x="57" y="-44" width="18" height="6" rx="2.5" fill="#8f4532" />
          <g className="hs-smoke">
            <circle cx="66" cy="-50" r="4.4" fill="#fff" opacity="0.75" />
            <circle cx="72" cy="-62" r="6" fill="#fff" opacity="0.5" />
            <circle cx="64" cy="-75" r="7.6" fill="#fff" opacity="0.3" />
          </g>
          {/* walls */}
          <rect x="0" y="0" width="90" height="58" rx="5" fill={night ? '#cfc9e2' : '#fff3e0'} />
          <rect x="0" y="0" width="90" height="58" rx="5" fill="none" stroke={night ? '#3c3a56' : '#e2c9a4'} strokeWidth="2" />
          <path d="M0 46 H 90" stroke={night ? '#3c3a56' : '#e2c9a4'} strokeWidth="1.4" opacity="0.55" />
          {/* roof with shingle rows */}
          <path d="M-12 4 L 45 -46 L 102 4 Z" fill="#d8573f" />
          <path d="M-2 -4 L 45 -44 L 92 -4" fill="none" stroke="#b0422e" strokeWidth="1.6" opacity="0.55" />
          <path d="M8 -12 L 45 -44 L 82 -12" fill="none" stroke="#b0422e" strokeWidth="1.4" opacity="0.4" />
          <path d="M-12 4 L 45 -46 L 102 4" fill="none" stroke="#8f3424" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />
          {/* attic round window */}
          <circle cx="45" cy="-16" r="7.4" fill={lightsOn ? '#ffd66b' : '#ffe9a8'} stroke="#8f3424" strokeWidth="2.2" />
          <path d="M38 -16 H 52 M45 -23.4 V -8.6" stroke="#8f3424" strokeWidth="1.4" opacity="0.7" />
          {/* windows with shutters and flower boxes */}
          {[17, 73].map((wx) => (
            <g key={wx}>
              <rect x={wx - 12} y="12" width="6" height="20" rx="2" fill="#3f7d5a" />
              <rect x={wx + 6} y="12" width="6" height="20" rx="2" fill="#3f7d5a" />
              <g className="hs-window">
                <rect x={wx - 6.5} y="12" width="13" height="20" rx="2.5" fill={lightsOn ? '#ffd66b' : '#bfe3f5'} stroke="#8a5a3a" strokeWidth="2.2" />
                <line x1={wx} y1="12" x2={wx} y2="32" stroke="#8a5a3a" strokeWidth="1.6" />
                <line x1={wx - 6.5} y1="22" x2={wx + 6.5} y2="22" stroke="#8a5a3a" strokeWidth="1.6" />
              </g>
              <rect x={wx - 9} y="33" width="18" height="5" rx="2" fill="#a2703f" />
              {[-6, -1, 4].map((fx) => (
                <circle key={fx} cx={wx + fx} cy="31.4" r="2.1" fill={fx === -1 ? '#f58aa4' : '#ffd45e'} />
              ))}
            </g>
          ))}
          {/* door with a small striped awning and step */}
          <rect x="36" y="20" width="18" height="38" rx="3" fill="#8a4b2e" />
          <rect x="39" y="24" width="12" height="12" rx="2" fill="#9c5a38" />
          <circle cx="51" cy="40" r="1.8" fill="#ffd88a" />
          <path d="M32 20 H 58 L 55 14 H 35 Z" fill="#ee7458" />
          <path d="M40 14 H 45 L 45 20 H 38 Z M48 14 H 53 L 53 20 H 48 Z" fill="#fff8ec" opacity="0.85" />
          <rect x="32" y="58" width="26" height="5" rx="2" fill="#c9b28e" />
          <rect x="34" y="63" width="22" height="4" rx="2" fill="#b39b78" />
          {/* little path lamps beside the door */}
          <rect x="30" y="36" width="3.4" height="16" rx="1.6" fill="#7a5a44" />
          <circle cx="31.7" cy="34" r="4" fill={lightsOn ? '#ffd66b' : '#fff1c4'} stroke="#8a5a3a" strokeWidth="1.4" />

          {/* snow on the roof and around the house in winter */}
          {wintery && (
            <g fill="#ffffff">
              <path d="M-14 5 L 45 -48 L 104 5 L 104 11 L 45 -39 L -14 11 Z" opacity="0.95" />
              <path d="M-10 6 Q 10 -2 26 -8 Q 40 -2 46 -42 Q 52 -2 66 -8 Q 82 -2 100 6" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="20" cy="64" rx="28" ry="8" />
              <ellipse cx="74" cy="65" rx="26" ry="7" />
            </g>
          )}

          {/* Diwali and Dussehra home decorations: garlands, lights, rangoli and diyas */}
          {festive && (
            <g>
              <Garland x1={-10} x2={100} y={4} sag={9} count={15} />
              <StringLights x1={-8} x2={98} y={-2} sag={6} count={12} />
              <Garland x1={14} x2={76} y={46} sag={5} count={8} />
              <StringLights x1={14} x2={76} y={-10} sag={5} count={8} />
              <Rangoli x={45} y={70} s={0.86} />
              <Diya x={14} y={62} s={0.95} />
              <Diya x={76} y={62} s={0.95} />
              <Diya x={-10} y={60} s={0.88} />
              <Diya x={108} y={60} s={0.88} />
            </g>
          )}

          {/* Christmas wreath, bulbs and cosy glow */}
          {xmas && (
            <g>
              <StringLights x1={-8} x2={98} y={-4} sag={7} count={12} />
              <g transform="translate(45 38)">
                <circle r="10" fill="#2f7d4f" />
                <circle r="5" fill="#8a4b2e" />
                <circle cx="7" cy="-7" r="2.4" fill="#ee7458" />
                <circle cx="-7" cy="6" r="2.4" fill="#ffd45e" />
                <path d="M-9 5 L -12 12 L -8 11 Z M7 -8 L 12 -12 L 11 -7 Z" fill="#d8573f" />
              </g>
            </g>
          )}
        </g>

        {xmas && <XmasTree x={712} y={386} s={1.25} />}
        {wintery && !xmas && <Snowman x={694} y={386} s={1.05} />}
        {xmas && <Snowman x={786} y={386} s={0.9} />}
        {diwali && <StringLights x1={70} x2={352} y={322} sag={12} count={18} />}
        {diwali && <Garland x1={70} x2={352} y={318} sag={13} count={20} />}

        {/* trees */}
        <Tree x={330} y={336} s={1} delay={-0.4} fruit="#f2a24e" snow={wintery} />
        <Tree x={372} y={344} s={0.72} delay={-2.5} fruit="#e8654f" snow={wintery} />

        {/* bushes */}
        {[[110, 356, 1], [214, 350, 0.8], [452, 356, 0.8]].map(([bx, by, bs], index) => (
          <g key={index} transform={`translate(${bx} ${by}) scale(${bs})`}>
            <g className="hs-bush" style={{ animationDelay: `${-index * 1.3}s` }}>
              <circle cx="-12" cy="0" r="12" fill="#5fa65a" />
              <circle cx="4" cy="-5" r="15" fill="#6fb768" />
              <circle cx="18" cy="1" r="11" fill="#4f9550" />
            </g>
          </g>
        ))}
      </g>

      {/* Near layer: fair, people, flowers */}
      <g className="hs-par hs-par-near">
        {/* bunting between the trees */}
        <g className="hs-bunting">
          <path d="M42 332 Q 150 356 262 336 T 452 334" fill="none" stroke="#8a5a3a" strokeWidth="2" />
          {[
            [52, 334], [86, 341], [122, 345], [158, 346], [196, 344], [232, 340], [272, 337], [310, 340], [348, 339], [386, 336], [424, 334],
          ].map(([x, y], index) => (
            <g key={index} transform={`translate(${x} ${y})`}>
              <g className="hs-flag" style={{ animationDelay: `${-index * 0.28}s` }}>
                <path d="M0 0 L 11 0 L 5.5 15 Z" fill={['#ee7458', '#ffd45e', '#5fa6c9', '#8fc97b', '#f2a0b8'][index % 5]} />
              </g>
            </g>
          ))}
          {lightsOn &&
            [[70, 337], [106, 343], [142, 346], [178, 346], [214, 342], [252, 339], [290, 337], [328, 340], [366, 339], [404, 335], [438, 333]].map(([x, y], index) => (
              <circle key={`l${index}`} className="hs-light" style={{ animationDelay: `${-index * 0.3}s` }} cx={x} cy={y - 3} r="2.6" fill="#ffe08a" />
            ))}
        </g>

        {/* vendors stand behind their shop counters when shops are open (morning, afternoon, dusk) */}
        {(morning || afternoon || phase === 'dusk') && (
          <>
            <Vendor x={96} y={372} shirt="#e8654f" skin="#f0c097" hair="#3d2b24" apron="#fff8ec" delay={0} />
            <Vendor x={326} y={374} shirt="#3f7d5a" skin="#d9a173" hair="#2f2a26" apron="#fef3d6" delay={-4} />
          </>
        )}

        <Stall x={70} y={372} a="#ee7458" b="#fff3d6" open={morning || afternoon || phase === 'dusk'} dusk={phase === 'dusk'} />
        <Stall x={300} y={374} a="#3f7d5a" b="#fff3d6" open={morning || afternoon || phase === 'dusk'} dusk={phase === 'dusk'} />

        {/* decorated shops and market lights for festivals and winter */}
        {festive && (
          <g>
            <Garland x1={62} x2={140} y={328} sag={5} count={9} />
            <StringLights x1={62} x2={140} y={334} sag={4} count={8} />
            <Garland x1={292} x2={370} y={330} sag={5} count={9} />
            <StringLights x1={292} x2={370} y={336} sag={4} count={8} />
          </g>
        )}
        {wintery && (
          <g fill="#ffffff" opacity="0.92">
            <ellipse cx="104" cy="326" rx="36" ry="4" />
            <ellipse cx="334" cy="328" rx="36" ry="4" />
            <ellipse cx="92" cy="372" rx="26" ry="5" />
            <ellipse cx="322" cy="374" rx="28" ry="5" />
          </g>
        )}
        {xmas && (
          <g>
            <StringLights x1={62} x2={140} y={330} sag={6} count={10} />
            <StringLights x1={292} x2={370} y={332} sag={6} count={10} />
          </g>
        )}
        {rainy && (
          <g fill="#bfe3f5" opacity="0.55">
            <ellipse cx="540" cy="388" rx="30" ry="4.4" />
            <ellipse cx="622" cy="394" rx="42" ry="5.4" />
            <ellipse cx="740" cy="390" rx="26" ry="4" />
            <ellipse cx="860" cy="392" rx="34" ry="4.6" />
          </g>
        )}
        {spooky && (
          <g>
            <Pumpkin x={496} y={388} s={1.1} />
            <Pumpkin x={616} y={390} s={0.9} />
            <Pumpkin x={840} y={388} s={1.05} />
          </g>
        )}

        {/* flower beds, kept away from the kids' play area and the scene edges */}
        <Flower x={52} y={388} color="#f58aa4" s={1.05} delay={-0.2} />
        <Flower x={152} y={389} color="#ffd45e" s={0.95} delay={-1.6} />
        <Flower x={170} y={384} color="#fffdf8" s={0.9} delay={-0.9} />
        <Flower x={376} y={387} color="#ffd45e" s={0.95} delay={-1.2} />
        <Flower x={400} y={389} color="#b79cf2" s={1} delay={-2.1} />
        <Flower x={422} y={384} color="#f58aa4" s={1.1} delay={-0.5} />
        <Flower x={444} y={387} color="#fffdf8" s={0.9} delay={-0.3} />
        <Flower x={850} y={387} color="#ee6a5a" s={0.95} delay={-1.5} />
        <Flower x={874} y={385} color="#b79cf2" s={1.05} delay={-1.9} />
        <Flower x={896} y={389} color="#f58aa4" s={0.9} delay={-0.8} />

        {/* people play outside during morning, afternoon and dusk, dressed and busy for the theme */}
        {(morning || afternoon || phase === 'dusk') && (
          rainy ? (
            <>
              <Person x={566} y={392} s={1.22} shirt="#f2c94c" pants="#3d5a78" skin="#e8b58c" hair="#5a3b2a" pose="hop" coat umbrella="#f2c94c" delay={-0.4} />
              <Person x={660} y={392} s={1.16} shirt="#3fa8b0" pants="#33465e" skin="#f6d0ad" hair="#3d2b24" pose="wave" coat umbrella="#3fa8b0" delay={-1.2} flip />
            </>
          ) : xmas ? (
            <>
              <Person x={558} y={392} s={1.24} shirt="#3f7d5a" pants="#3a4a68" skin="#e8b58c" hair="#5a3b2a" pose="chat" coat beanie="#d8573f" scarf="#fff8ec" delay={-0.3} />
              <Person x={632} y={392} s={1.18} shirt="#d8573f" pants="#3a4a68" skin="#f6d0ad" hair="#3d2b24" pose="wave" coat beanie="#3f7d5a" scarf="#ffd45e" delay={-1.1} flip />
            </>
          ) : wintery ? (
            <>
              <Person x={642} y={392} s={1.24} shirt="#4f6fa8" pants="#2f3f5a" skin="#e8b58c" hair="#5a3b2a" pose="chat" coat beanie="#c9425c" scarf="#ffe08a" delay={-0.4} />
              <Person x={752} y={392} s={1.18} shirt="#8a5a9a" pants="#2f3f5a" skin="#f6d0ad" hair="#3d2b24" pose="hop" coat beanie="#3f7d5a" scarf="#fff8ec" delay={-1.3} flip />
              <circle cx="596" cy="366" r="5" fill="#ffffff" stroke="#c8dcec" strokeWidth="1.2" />
            </>
          ) : diwali ? (
            <>
              <Person x={520} y={392} s={1.22} shirt="#e8822a" pants="#3d3a5a" skin="#e8b58c" hair="#3d2b24" pose="wave" delay={-0.3} />
              <Person x={725} y={392} s={1.18} shirt="#b9428b" pants="#3d3a5a" skin="#f6d0ad" hair="#3d2b24" pose="hop" delay={-1.1} flip />
              <Cracker x={592} y={394} delay={-0.4} />
              <Cracker x={652} y={394} delay={-2.1} />
            </>
          ) : spooky ? (
            <>
              <Person x={548} y={392} s={1.22} shirt="#6a3f9a" pants="#2b2438" skin="#e8b58c" hair="#2f2a26" pose="hop" coat beanie="#ef8a2e" delay={-0.3} />
              <Person x={706} y={392} s={1.16} shirt="#2f2f3f" pants="#2b2438" skin="#f6d0ad" hair="#2f2a26" pose="wave" coat beanie="#6a3f9a" delay={-1.2} flip />
            </>
          ) : (
            <>
              <KickKid
                x={560}
                y={392}
                shirt="#ffd45e"
                pants="#5a6b8c"
                skin="#e8b58c"
                hair="#5a3b2a"
                side="left"
              />
              <KickKid
                x={648}
                y={392}
                shirt="#6fa8dc"
                pants="#7a5b48"
                skin="#f6d0ad"
                hair="#3d2b24"
                side="right"
              />
              <g transform="translate(604 385)">
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    values="-30 0;0 -8;30 0;0 -8;-30 0"
                    keyTimes="0;0.25;0.5;0.75;1"
                    dur="4.4s"
                    calcMode="spline"
                    keySplines="0.33 0.66 0.66 1;0.33 0 0.66 0.33;0.33 0.66 0.66 1;0.33 0 0.66 0.33"
                    repeatCount="indefinite"
                  />
                  <ellipse cx="0" cy="8" rx="7.5" ry="2" fill="#243021" opacity="0.14" />
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      values="0;360;0"
                      keyTimes="0;0.5;1"
                      dur="4.4s"
                      repeatCount="indefinite"
                    />
                    <circle r="7.5" fill="#fffdf8" stroke="#3a3028" strokeWidth="2.2" />
                    <path d="M-2.4 -2.4 L 2.4 2.4 M2.4 -2.4 L -2.4 2.4" stroke="#ee7458" strokeWidth="2" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            </>
          )
        )}

        {/* butterfly only visits flower beds during daytime hours */}
        {!night && <Butterfly color="#f2a0b8" dur={54} />}

        {/* Living meadow blooms: each habit starts as a sapling and blooms when completed.
            They sit in scattered spots (never a straight row) and sway in the breeze. */}
        {bloomTotal > 0 && (
          <g className="hs-meadow-blooms">
            {Array.from({ length: Math.min(bloomTotal, 14) }).map((_, i) => {
              const slot = MEADOW_SLOTS[i % MEADOW_SLOTS.length]!
              const jitterX = MEADOW_JITTER[i % MEADOW_JITTER.length]!.x
              const jitterY = MEADOW_JITTER[i % MEADOW_JITTER.length]!.y
              const x = Math.max(70, Math.min(900, slot[0] + jitterX))
              const y = Math.max(358, Math.min(388, slot[1] + jitterY))
              const colors = ['#f58aa4', '#9e85d8', '#ffd45e', '#e86f58', '#6fb768', '#e58ac4']
              const bloomed = i < bloomCount
              const scale = 0.86 + ((i * 5) % 3) * 0.1
              if (!bloomed) {
                return (
                  <g key={`sprout-${i}`} transform={`translate(${x} ${y})`}>
                    <g
                      className="hs-sapling"
                      style={{ animationDelay: `${-((i * 1.7) % 6)}s`, animationDuration: `${5.5 + (i % 4) * 1.3}s` }}
                    >
                      <g transform={`scale(${scale})`}>
                        <path d="M0 0 C -1.2 -6 1.2 -11 0 -16" fill="none" stroke="#4d8a45" strokeWidth="2.1" strokeLinecap="round" />
                        <ellipse cx="-4.4" cy="-6.5" rx="4.4" ry="2" fill="#69ad5c" transform="rotate(-32 -4.4 -6.5)" />
                        <ellipse cx="4.2" cy="-10" rx="4" ry="1.8" fill="#7bbc69" transform="rotate(30 4.2 -10)" />
                        <ellipse cx="-3.2" cy="-13.5" rx="3.2" ry="1.5" fill="#8fd183" transform="rotate(-40 -3.2 -13.5)" />
                      </g>
                    </g>
                  </g>
                )
              }
              return (
                <Flower
                  key={`bloom-${i}`}
                  x={x}
                  y={y}
                  color={colors[i % colors.length]!}
                  s={scale}
                  delay={-((i * 0.7) % 4)}
                />
              )
            })}
          </g>
        )}

        {/* fireflies after dark */}
        {night && (
          <g fill="#ffe9a8">
            {[[110, 312], [210, 326], [386, 316], [520, 330], [620, 322], [744, 334], [880, 318]].map(([x, y], index) => (
              <circle key={index} className="hs-firefly" style={{ animationDelay: `${-index * 0.7}s` }} cx={x} cy={y} r="2.4" />
            ))}
          </g>
        )}
      </g>
    </svg>
  )
}

/* Season and festival particles for the hero banner. Shapes are drawn, not dots,
   and every particle drifts, sways and turns the way snow, rain, leaves and sparks do. */
const fxRand = (i: number, k: number) => {
  const v = Math.sin((i + 1) * (k * 12.9898 + 4.1414) + k * 3.7) * 43758.5453
  return v - Math.floor(v)
}

const SNOW_FLAKE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="M9.4 4.2 12 6.8l2.6-2.6M9.4 19.8 12 17.2l2.6 2.6M4.6 9.6l3.5.5-.9-3.4M19.4 14.4l-3.5-.5.9 3.4M4.6 14.4l3.5-.5-.9 3.4M19.4 9.6l-3.5.5.9-3.4" />
    </g>
  </svg>
)

const petalArt = (color: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2c7 4 10 9 7 14-2.4 3.8-8 4.6-11 1.6C5 14.6 6 7.6 12 2Z" fill={color} />
    <path d="M12 5c0 5-1.4 9-4 13" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

const leafArt = (color: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {/* Maple-like leaf with lobes, a stem and a clear vein so it reads as a falling leaf. */}
    <path d="M12 2.4 L 14.6 7.6 L 19.6 5.4 L 17.4 10.4 L 22.2 12 L 17.2 14.6 L 18.4 19 L 13.6 16.4 L 12 21.6 L 10.4 16.4 L 5.6 19 L 6.8 14.6 L 1.8 12 L 6.6 10.4 L 4.4 5.4 L 9.4 7.6 Z" fill={color} />
    <path d="M12 6 V 21 M12 10 L 8 8 M12 13 L 16 11" fill="none" stroke="rgba(255,250,235,.6)" strokeWidth="1.1" strokeLinecap="round" />
  </svg>
)

const fireworkArt = (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    {/* Outer ring of long spokes with glowing tips. */}
    {Array.from({ length: 16 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 16
      const inner = i % 2 === 0 ? 12 : 18
      const outer = i % 2 === 0 ? 46 : 40
      return (
        <g key={`o-${i}`}>
          <line x1={50 + Math.cos(angle) * inner} y1={50 + Math.sin(angle) * inner} x2={50 + Math.cos(angle) * outer} y2={50 + Math.sin(angle) * outer} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.95" />
          <circle cx={50 + Math.cos(angle) * (outer + 1)} cy={50 + Math.sin(angle) * (outer + 1)} r="2.5" fill="currentColor" />
        </g>
      )
    })}
    {/* Inner ring of short warm sparks. */}
    {Array.from({ length: 8 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 8 + Math.PI / 8
      return (
        <g key={`i-${i}`}>
          <line x1={50 + Math.cos(angle) * 8} y1={50 + Math.sin(angle) * 8} x2={50 + Math.cos(angle) * 24} y2={50 + Math.sin(angle) * 24} stroke="#fff3c4" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
          <circle cx={50 + Math.cos(angle) * 26} cy={50 + Math.sin(angle) * 26} r="1.7" fill="#fff3c4" />
        </g>
      )
    })}
    <circle cx="50" cy="50" r="5" fill="#fffbe6" />
    <circle cx="50" cy="50" r="10" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
  </svg>
)

const marigoldArt = (color: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <ellipse key={deg} cx="12" cy="6.4" rx="3.4" ry="5.4" fill={color} opacity="0.92" transform={`rotate(${deg} 12 12)`} />
    ))}
    <circle cx="12" cy="12" r="3.2" fill="#ffd45e" />
  </svg>
)

const diyaArt = (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <ellipse cx="20" cy="36" rx="15" ry="3" fill="rgba(255,170,70,.28)" />
    <path d="M6 26c4 6 24 6 28 0-2 6-6 9-14 9S8 32 6 26Z" fill="#a34c26" />
    <path d="M6 26c4-2 24-2 28 0-4 3-24 3-28 0Z" fill="#e08a3f" />
    <g className="fx-diya-flame">
      <path d="M20 9c3 4 5 7 5 11a5 5 0 0 1-10 0c0-4 2-7 5-11Z" fill="#ffd45e" />
      <path d="M20 15c1.4 2 2.4 3.4 2.4 5.4a2.4 2.4 0 0 1-4.8 0c0-2 1-3.4 2.4-5.4Z" fill="#fff6cc" />
    </g>
  </svg>
)

const sparkStarArt = (color: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 1.5 14.3 9.7 22.5 12 14.3 14.3 12 22.5 9.7 14.3 1.5 12 9.7 9.7Z"
      fill={color}
    />
  </svg>
)

const batArt = (
  <svg viewBox="0 0 76 34" aria-hidden="true">
    <defs>
      <linearGradient id="batBodyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3c3152" />
        <stop offset="100%" stopColor="#14101d" />
      </linearGradient>
    </defs>
    <g className="fx-bat-wing-l">
      <path
        d="M36 16 C29 8, 17 4, 4 9 C9 12, 12 16, 13 21 C18 18, 22 18, 26 22 C29 19, 33 19, 36 22 Z"
        fill="url(#batBodyGrad)"
      />
      <path d="M35 16 Q21 10 8 11" fill="none" stroke="rgba(180,160,220,0.28)" strokeWidth="0.9" />
    </g>
    <g className="fx-bat-wing-r">
      <path
        d="M40 16 C47 8, 59 4, 72 9 C67 12, 64 16, 63 21 C58 18, 54 18, 50 22 C47 19, 43 19, 40 22 Z"
        fill="url(#batBodyGrad)"
      />
      <path d="M41 16 Q55 10 68 11" fill="none" stroke="rgba(180,160,220,0.28)" strokeWidth="0.9" />
    </g>
    {/* Sculpted head, pointed ears & body */}
    <ellipse cx="38" cy="18" rx="4.2" ry="6.2" fill="#231c31" />
    <path d="M35 13 L33.5 7.5 L37 11.5 Z M41 13 L42.5 7.5 L39 11.5 Z" fill="#2e2540" />
    <circle cx="36.6" cy="14.5" r="0.8" fill="#ffd98a" opacity="0.85" />
    <circle cx="39.4" cy="14.5" r="0.8" fill="#ffd98a" opacity="0.85" />
  </svg>
)

const dropArt = (
  <svg viewBox="0 0 4 22" aria-hidden="true">
    <line
      x1="2"
      y1="1"
      x2="1.2"
      y2="20"
      stroke="rgba(220, 240, 255, 0.52)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
)

export function HeroThemeFX({
  theme,
  preview = false,
}: {
  theme: HeroTheme
  preview?: boolean
}) {
  if (theme === 'auto') return null
  const items: ReactNode[] = []
  const push = (key: string, className: string, style: CSSProperties, content?: ReactNode) => {
    items.push(
      <span key={key} className={className} style={style}>
        {content}
      </span>,
    )
  }
  const count = (base: number) => (preview ? Math.max(6, Math.round(base * 0.55)) : base)
  // Even lanes keep falling items apart so they never bunch into each other.
  const lane = (index: number, total: number, seed: number) => {
    const width = 100 / total
    const jitter = (fxRand(index, seed) - 0.5) * width * 0.55
    return 1.5 + (index + 0.5) * width + jitter
  }

  if (theme === 'winter' || theme === 'christmas') {
    const total = count(26)
    for (let i = 0; i < total; i += 1) {
      const size = 10 + fxRand(i, 1) * 15
      push(
        `snow-${i}`,
        `fx-snow w${i % 3}`,
        {
          left: `${lane(i, total, 2)}%`,
          width: `${size}px`,
          height: `${size}px`,
          '--o': 0.55 + fxRand(i, 7) * 0.4,
          '--fall': `${preview ? 260 : 520}px`,
          '--drift': `${(i % 2 === 0 ? 1 : -1) * (110 + fxRand(i, 3) * 90)}px`,
          '--spin': `${(fxRand(i, 4) - 0.5) * 220}deg`,
          animationDuration: `${95 + fxRand(i, 5) * 50}s`,
          animationDelay: `${-fxRand(i, 6) * 145}s`,
        } as CSSProperties,
        SNOW_FLAKE,
      )
    }
  }

  if (theme === 'rain') {
    const total = count(26)
    for (let i = 0; i < total; i += 1) {
      const w = 2.5 + fxRand(i, 1) * 1.5
      const h = 14 + fxRand(i, 7) * 8
      push(
        `drop-${i}`,
        `fx-drop w${i % 2}`,
        {
          left: `${lane(i, total, 2)}%`,
          top: `${42 + fxRand(i, 9) * 5}%`,
          width: `${w}px`,
          height: `${h}px`,
          '--o': 0.42 + fxRand(i, 6) * 0.35,
          '--fall': `${preview ? 140 : 250}px`,
          '--slant': `${-10 - fxRand(i, 5) * 18}px`,
          '--sway': `${8 + fxRand(i, 8) * 10}px`,
          animationDuration: `${8 + fxRand(i, 3) * 5}s`,
          animationDelay: `${-fxRand(i, 4) * 13}s`,
        } as CSSProperties,
        dropArt,
      )
    }
  }

  if (theme === 'spring') {
    const colors = ['#ffb7d4', '#ffcfe2', '#f58fb9', '#ffe6ef', '#f29ec6']
    const total = count(20)
    for (let i = 0; i < total; i += 1) {
      const size = 11 + fxRand(i, 1) * 12
      push(
        `petal-${i}`,
        `fx-leaf w${i % 3}`,
        {
          left: `${lane(i, total, 2)}%`,
          width: `${size}px`,
          height: `${size}px`,
          '--fall': `${preview ? 260 : 500}px`,
          '--drift': `${(i % 2 === 0 ? 1 : -1) * (90 + fxRand(i, 3) * 80)}px`,
          '--spin': `${(fxRand(i, 4) - 0.5) * 420}deg`,
          animationDuration: `${90 + fxRand(i, 5) * 42}s`,
          animationDelay: `${-fxRand(i, 6) * 132}s`,
        } as CSSProperties,
        petalArt(colors[i % colors.length]!),
      )
    }
  }

  if (theme === 'autumn') {
    const colors = ['#c9602b', '#e08a3c', '#b5432a', '#d9a441', '#9c4a22']
    const total = count(20)
    for (let i = 0; i < total; i += 1) {
      const size = 16 + fxRand(i, 1) * 14
      push(
        `leaf-${i}`,
        `fx-leaf w${i % 3}`,
        {
          left: `${lane(i, total, 2)}%`,
          width: `${size}px`,
          height: `${size}px`,
          '--fall': `${preview ? 260 : 520}px`,
          '--drift': `${(i % 2 === 0 ? 1 : -1) * (100 + fxRand(i, 3) * 90)}px`,
          '--spin': `${(fxRand(i, 4) - 0.5) * 420}deg`,
          animationDuration: `${88 + fxRand(i, 5) * 40}s`,
          animationDelay: `${-fxRand(i, 6) * 128}s`,
        } as CSSProperties,
        leafArt(colors[i % colors.length]!),
      )
    }
  }

  // Summer is hot and still: nothing falls from the sky.

  if (theme === 'dussehra') {
    const colors = ['#ffb02e', '#ff8a1f', '#ffd45e', '#f5a623']
    const total = count(14)
    for (let i = 0; i < total; i += 1) {
      const size = 12 + fxRand(i, 1) * 10
      push(
        `marigold-${i}`,
        `fx-leaf w${i % 3}`,
        {
          left: `${lane(i, total, 2)}%`,
          width: `${size}px`,
          height: `${size}px`,
          '--fall': `${preview ? 260 : 500}px`,
          '--drift': `${(i % 2 === 0 ? 1 : -1) * (100 + fxRand(i, 3) * 80)}px`,
          '--spin': `${(fxRand(i, 4) - 0.5) * 420}deg`,
          animationDuration: `${85 + fxRand(i, 5) * 38}s`,
          animationDelay: `${-fxRand(i, 6) * 123}s`,
        } as CSSProperties,
        marigoldArt(colors[i % colors.length]!),
      )
    }
    const sparkTotal = count(8)
    for (let i = 0; i < sparkTotal; i += 1) {
      const size = 10 + fxRand(i, 13) * 5
      push(`dussehra-spark-${i}`, 'fx-spark is-star', {
        left: `${lane(i, sparkTotal, 11)}%`,
        bottom: `${6 + fxRand(i, 12) * 28}%`,
        width: `${size}px`,
        height: `${size}px`,
        '--drift': `${(fxRand(i, 14) - 0.5) * 50}px`,
        animationDuration: `${26 + fxRand(i, 15) * 14}s`,
        animationDelay: `${-fxRand(i, 16) * 40}s`,
      } as CSSProperties, sparkStarArt(colors[i % colors.length]!))
    }
  }

  if (theme === 'diwali') {
    // Fireworks burst in the sky away from the sun (the sun sits at 50-74%
    // across the scene) while diyas glow on the ground.
    const fwColors = ['#ffd45e', '#ff8fb8', '#7fd6ff', '#ffb347', '#c8a2ff']
    const fwSlots: Array<[number, number]> = [[2, 6], [11, 15], [21, 26], [79, 9], [90, 19]]
    const fwTotal = Math.min(5, count(5))
    for (let i = 0; i < fwTotal; i += 1) {
      const size = 42 + fxRand(i, 51) * 34
      const slot = fwSlots[i % fwSlots.length]!
      push(`firework-${i}`, `fx-firework f${i % 3}`, {
        left: `${slot[0]}%`,
        top: `${slot[1]}%`,
        width: `${size}px`,
        height: `${size}px`,
        color: fwColors[i % fwColors.length],
        animationDuration: `${14 + fxRand(i, 54) * 7}s`,
        animationDelay: `${-fxRand(i, 55) * 20}s`,
      } as CSSProperties, fireworkArt)
    }
    const sparkColors = ['#ffd45e', '#ffb347', '#ff8fb8', '#ffe9a8', '#ff9a3c']
    const sparkTotal = count(12)
    for (let i = 0; i < sparkTotal; i += 1) {
      const size = 10 + fxRand(i, 1) * 6
      push(`diwali-spark-${i}`, 'fx-spark is-star', {
        left: `${lane(i, sparkTotal, 2)}%`,
        bottom: `${8 + fxRand(i, 3) * 34}%`,
        width: `${size}px`,
        height: `${size}px`,
        '--drift': `${(fxRand(i, 4) - 0.5) * 70}px`,
        animationDuration: `${28 + fxRand(i, 5) * 16}s`,
        animationDelay: `${-fxRand(i, 6) * 44}s`,
      } as CSSProperties, sparkStarArt(sparkColors[i % sparkColors.length]!))
    }
  }

  if (theme === 'christmas') {
    const total = count(10)
    for (let i = 0; i < total; i += 1) {
      const size = 10 + fxRand(i, 21) * 6
      push(`xmas-spark-${i}`, 'fx-spark is-star', {
        left: `${lane(i, total, 22)}%`,
        bottom: `${10 + fxRand(i, 23) * 56}%`,
        width: `${size}px`,
        height: `${size}px`,
        '--drift': `${(fxRand(i, 24) - 0.5) * 40}px`,
        animationDuration: `${28 + fxRand(i, 25) * 14}s`,
        animationDelay: `${-fxRand(i, 26) * 42}s`,
      } as CSSProperties, sparkStarArt(i % 2 === 0 ? '#ffe9a8' : '#ffd45e'))
    }
  }

  if (theme === 'halloween') {
    const batTimes = [0, 11, 22]
    const batTops = [12, 22, 16]
    const batTotal = Math.min(3, count(3))
    for (let i = 0; i < batTotal; i += 1) {
      const size = 34 + fxRand(i, 31) * 16
      push(
        `bat-${i}`,
        'fx-bat',
        {
          top: `${batTops[i % batTops.length]}%`,
          width: `${size}px`,
          height: `${size * 0.47}px`,
          animationDuration: `${28 + fxRand(i, 33) * 10}s`,
          animationDelay: `${-batTimes[i % batTimes.length]}s`,
        } as CSSProperties,
        batArt,
      )
    }
    const leafColors = ['#c9602b', '#e08a3c', '#9c4a22', '#b5432a']
    const leafTotal = count(10)
    for (let i = 0; i < leafTotal; i += 1) {
      const size = 13 + fxRand(i, 41) * 10
      push(`spooky-leaf-${i}`, `fx-leaf w${i % 3}`, {
        left: `${lane(i, leafTotal, 42)}%`,
        width: `${size}px`,
        height: `${size}px`,
        '--fall': `${preview ? 260 : 500}px`,
        '--drift': `${(i % 2 === 0 ? 1 : -1) * (90 + fxRand(i, 43) * 80)}px`,
        '--spin': `${(fxRand(i, 44) - 0.5) * 380}deg`,
        animationDuration: `${70 + fxRand(i, 45) * 30}s`,
        animationDelay: `${-fxRand(i, 46) * 100}s`,
      } as CSSProperties, leafArt(leafColors[i % leafColors.length]!))
    }
  }

  return (
    <span className={`hero-theme-fx fx-${theme}${preview ? ' is-preview' : ''}`} aria-hidden="true">
      {items}
    </span>
  )
}
