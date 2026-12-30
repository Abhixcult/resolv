import { useEffect, useState } from 'react'
import type { Phase } from './game'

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

function Tree({ x, y, s = 1, delay = 0, fruit = '#f2a24e' }: { x: number; y: number; s?: number; delay?: number; fruit?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="hs-tree" style={{ animationDelay: `${delay}s` }}>
        <path d="M-5 2 C -3 -10 -4 -22 -3 -36 L 3 -36 C 4 -22 3 -10 5 2 Z" fill="#8a5a3a" />
        <path d="M0 -24 C -4 -28 -8 -30 -12 -32" fill="none" stroke="#8a5a3a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-17" cy="-44" r="18" fill="#5fa65a" />
        <circle cx="17" cy="-46" r="19" fill="#4f9550" />
        <circle cx="0" cy="-60" r="24" fill="#6fb768" />
        <circle cx="-8" cy="-68" r="12" fill="#8fd183" opacity="0.6" />
        <circle className="hs-fruit" cx="-16" cy="-38" r="3.2" fill={fruit} />
        <circle className="hs-fruit" cx="12" cy="-54" r="3.2" fill={fruit} style={{ animationDelay: '-0.9s' }} />
        <circle className="hs-fruit" cx="4" cy="-42" r="2.8" fill={fruit} style={{ animationDelay: '-1.6s' }} />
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

function Butterfly({ color, dur = 40 }: { color: string; dur?: number }) {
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
function Bird({ x, y, s = 1, color, dur = 30, path, wingDur = 2.8 }: { x: number; y: number; s?: number; color: string; dur?: number; path: string; wingDur?: number }) {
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
        <path d="M-9.4 -43 C -9.4 -46.6 -5 -48 0 -48 C 5 -48 9.4 -46.6 9.4 -43 L 7.6 -19 L -7.6 -19 Z" fill={shirt} />
        <path d="M-3 -46 q 3 2.4 6 0" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />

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
            <rect x="-2.4" y="-3" width="4.8" height="6" rx="2" fill={skin} />
            <circle cx="0" cy="-8.4" r="7.2" fill={skin} />
            <path d="M-7.2 -9.6 a 7.2 7.2 0 0 1 14.4 0 c -2.4 -4 -4.8 -4.8 -7.2 -4.8 c -2.4 0 -4.8 0.8 -7.2 4.8 Z" fill={hair} />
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

/** The balloon drifts to a new random spot in the open sky, then moves again. */
/* Open sky between the sun and the day card, clear of every sun position. */
const BALLOON_ZONE = { x0: 700, x1: 754, y0: 190, y1: 230 }
const SUN_SPOTS = [
  { x: 520, y: 205 },
  { x: 540, y: 150 },
  { x: 600, y: 130 },
  { x: 520, y: 200 },
  { x: 560, y: 150 },
]

function randomSpot(avoid?: { x: number; y: number }) {
  const pick = () => ({
    x: BALLOON_ZONE.x0 + Math.round(Math.random() * (BALLOON_ZONE.x1 - BALLOON_ZONE.x0)),
    y: BALLOON_ZONE.y0 + Math.round(Math.random() * (BALLOON_ZONE.y1 - BALLOON_ZONE.y0)),
  })
  for (let tryIndex = 0; tryIndex < 16; tryIndex += 1) {
    const spot = pick()
    const farFromSun = SUN_SPOTS.every((sun) => Math.hypot(spot.x - sun.x, spot.y - sun.y) > 105)
    const farFromOld = !avoid || Math.hypot(spot.x - avoid.x, spot.y - avoid.y) > 22
    if (farFromSun && farFromOld) return spot
  }
  return pick()
}

function HotBalloon({ spot, dur }: { spot: { x: number; y: number }; dur: number }) {
  return (
    <g
      style={{
        transform: `translate(${spot.x}px, ${spot.y}px)`,
        transition: `transform ${dur}s cubic-bezier(0.37, 0, 0.63, 1)`,
      }}
    >
      <g transform="scale(0.74)">
        <g className="hs-balloon">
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
}: {
  phase: Phase
  bloomCount?: number
  bloomTotal?: number
}) {
  const night = phase === 'night'
  const dusk = phase === 'dusk' || phase === 'dawn'
  const dawn = phase === 'dawn'
  const morning = phase === 'morning'
  const afternoon = phase === 'afternoon'
  const rayColor = night
    ? '#cdd9ff'
    : dusk
      ? '#ffe1b0'
      : morning
        ? '#ffe0a8'
        : '#ffe391'
  const cloudTint = night
    ? '#9aa5cc'
    : dusk
      ? '#ffe6d2'
      : morning
        ? '#fff2e2'
        : '#ffffff'
  const birdColor = night ? '#8e9ac4' : '#4a4238'
  const lightsOn = night || phase === 'dusk' || dawn
  const sun = phase === 'dawn'
    ? { x: 520, y: 205 }
    : morning
      ? { x: 540, y: 150 }
      : afternoon
        ? { x: 600, y: 130 }
        : phase === 'dusk'
          ? { x: 520, y: 200 }
          : { x: 560, y: 150 }
  const skyStars: Array<[number, number, number]> = [
    [120, 150, 1.4], [190, 190, 1.1], [260, 150, 1.6], [330, 184, 1.2],
    [400, 148, 1.3], [470, 196, 1.0], [660, 152, 1.4], [720, 118, 1.2],
    [790, 170, 1.5], [860, 142, 1.1], [900, 200, 1.3], [620, 220, 1.0],
  ]

  const [spot, setSpot] = useState(() => randomSpot())
  const [dur, setDur] = useState(13)

  useEffect(() => {
    let timer = 0
    const schedule = () => {
      const wait = 9000 + Math.random() * 5000
      timer = window.setTimeout(() => {
        setDur((wait - 700) / 1000)
        setSpot((previous) => randomSpot(previous))
        schedule()
      }, wait)
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [])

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
          <circle r="112" fill="url(#hsGlow)" />
          {!night && (
            <g className="hs-rays" stroke={rayColor} strokeWidth="4" strokeLinecap="round" opacity="0.8">
              {Array.from({ length: 12 }).map((_, index) => {
                const angle = (index * Math.PI) / 6
                return (
                  <line
                    key={index}
                    x1={Math.cos(angle) * 46}
                    y1={Math.sin(angle) * 46}
                    x2={Math.cos(angle) * 60}
                    y2={Math.sin(angle) * 60}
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
            <circle r="30" fill={dusk ? '#ffa64f' : '#ffd45e'} />
          )}
        </g>

        {/* one soft cloud, kept high and faint behind the greeting */}
        <g transform="translate(350 136)">
          <g className="hs-cloud c1"><Cloud x={0} y={0} s={0.36} o={night ? 0.18 : 0.5} tint={cloudTint} /></g>
        </g>

        {/* a small pair of birds, gliding during daylight hours */}
        {!night && (
          <>
            <Bird
              x={0}
              y={0}
              s={1}
              color={birdColor}
              dur={38}
              wingDur={2.6}
              path="M300 196 C 380 176 460 202 540 184 C 590 172 630 178 664 170"
            />
            <Bird
              x={0}
              y={0}
              s={0.74}
              color={birdColor}
              dur={44}
              wingDur={2.9}
              path="M270 214 C 350 198 430 220 512 202 C 566 190 608 194 640 186"
            />
          </>
        )}

        {/* hot-air balloon roaming the open sky during day/dusk/morning */}
        {!night && <HotBalloon spot={spot} dur={dur} />}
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
        </g>

        {/* trees */}
        <Tree x={330} y={336} s={1} delay={-0.4} fruit="#f2a24e" />
        <Tree x={372} y={344} s={0.72} delay={-2.5} fruit="#e8654f" />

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

        {/* flower beds, kept away from the kids' play area */}
        <Flower x={30} y={394} color="#f58aa4" s={1.05} delay={-0.2} />
        <Flower x={152} y={396} color="#ffd45e" s={0.95} delay={-1.6} />
        <Flower x={168} y={392} color="#fffdf8" s={0.9} delay={-0.9} />
        <Flower x={388} y={395} color="#ffd45e" s={0.95} delay={-1.2} />
        <Flower x={394} y={396} color="#b79cf2" s={1} delay={-2.1} />
        <Flower x={418} y={392} color="#f58aa4" s={1.1} delay={-0.5} />
        <Flower x={440} y={395} color="#fffdf8" s={0.9} delay={-0.3} />
        <Flower x={860} y={395} color="#ee6a5a" s={0.95} delay={-1.5} />
        <Flower x={868} y={394} color="#b79cf2" s={1.05} delay={-1.9} />
        <Flower x={892} y={397} color="#f58aa4" s={0.9} delay={-0.8} />

        {/* kids only play outside during morning, afternoon and dusk; kicks are synced to the 4.4s ball pass */}
        {(morning || afternoon || phase === 'dusk') && (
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
        )}

        {/* butterfly only visits flower beds during daytime hours */}
        {!night && <Butterfly color="#f2a0b8" dur={36} />}

        {/* Living meadow blooms: each daily habit starts as a sprout and blooms when completed */}
        {bloomTotal > 0 && (
          <g className="hs-meadow-blooms">
            {Array.from({ length: Math.min(bloomTotal, 14) }).map((_, i) => {
              const x = 195 + i * 42
              const y = 396 + ((i % 3) - 1) * 3
              const colors = ['#f58aa4', '#9e85d8', '#ffd45e', '#e86f58', '#6fb768', '#e58ac4']
              const bloomed = i < bloomCount
              if (!bloomed) {
                return (
                  <g key={`sprout-${i}`} transform={`translate(${x} ${y})`}>
                    <path d="M0 0 C -1 -5 1 -9 0 -13" fill="none" stroke="#4d8a45" strokeWidth="2.1" strokeLinecap="round" />
                    <ellipse cx="-4" cy="-6" rx="4.2" ry="2" fill="#69ad5c" transform="rotate(-30 -4 -6)" />
                    <ellipse cx="4" cy="-9" rx="3.8" ry="1.8" fill="#7bbc69" transform="rotate(28 4 -9)" />
                  </g>
                )
              }
              return (
                <Flower
                  key={`bloom-${i}`}
                  x={x}
                  y={y}
                  color={colors[i % colors.length]!}
                  s={0.95 + (i % 2) * 0.12}
                  delay={-i * 0.35}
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
