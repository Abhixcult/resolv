import { useId } from 'react'

type LogoProps = {
  size?: number
  variant?: 'icon' | 'mark' | 'dark' | 'mono'
  animated?: boolean
  className?: string
}

/**
 * Pure-SVG Resolv brand mark: a clean solid editorial "R" carved with a single
 * smooth winding S-path leading up to a summit dot (no step notch or sliver).
 * Spark and glowing trail share one synchronized SMIL timeline & math.
 */
export function ResolvLogo({
  size = 40,
  variant = 'icon',
  animated = false,
  className = '',
}: LogoProps) {
  const isBoxed = variant === 'icon' || variant === 'dark' || variant === 'mono'
  const bg =
    variant === 'dark'
      ? '#2f241c'
      : variant === 'mono'
        ? '#201b17'
        : 'var(--accent, #b4532a)'
  const fg = isBoxed ? '#fffdf8' : 'var(--accent, #b4532a)'

  // Clean solid editorial R silhouette (zero protruding inner step notch)
  const rShape =
    'M20 14 H53 C70 14 80 23.5 80 36.5 C80 47.5 72 54.5 61 57 C68 62 74 71 82 86 H20 Z'

  // Single smooth winding S-path strictly inside the R, ending at summit center (52, 34.5)
  const windingPath =
    'M30 88 C42 79 52 70 49 60 C46.5 51 35 47 41 39.5 C44 36 48 34.8 52 34.5'

  const uid = useId().replace(/:/g, '')
  const suffix = `${variant}-${animated ? 'anim' : 'static'}-${uid}`
  const maskId = `resolv-mask-${suffix}`
  const channelMaskId = `resolv-channel-${suffix}`
  const pathId = `resolv-route-${suffix}`
  const glowId = `resolv-glow-${suffix}`

  // Shared timeline parameters for both the trail dash and the climbing spark
  const dur = '2.8s'
  const keyTimes = '0;0.78;1'
  const keySplines = '0.42 0 0.25 1; 0 0 1 1'

  return (
    <svg
      className={`resolv-logo ${animated ? 'resolv-logo-anim' : ''} ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      role="img"
      aria-label="Resolv logo"
    >
      <defs>
        <path id={pathId} d={windingPath} />
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <rect x="-10" y="-10" width="120" height="120" fill="white" />
          {/* Clean carved S-path channel extending neatly past the base */}
          <path
            d={windingPath}
            stroke="black"
            strokeWidth="10.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Clean circular summit seat */}
          <circle cx="52" cy="34.5" r="7.8" fill="black" />
        </mask>
        <mask id={channelMaskId} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <rect x="-10" y="-10" width="120" height="120" fill="black" />
          <path
            d={windingPath}
            stroke="white"
            strokeWidth="10.4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="52" cy="34.5" r="7.6" fill="white" />
          {/* Clip neatly at the R baseline (y=86) */}
          <rect x="-10" y="86" width="120" height="24" fill="black" />
        </mask>
        {animated && (
          <radialGradient id={glowId} cx="52%" cy="46%" r="50%">
            <stop offset="0%" stopColor="var(--accent, #b4532a)" stopOpacity="0.44" />
            <stop offset="58%" stopColor="var(--accent, #b4532a)" stopOpacity="0.14" />
            <stop offset="100%" stopColor="var(--accent, #b4532a)" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {animated && (
        <circle className="resolv-glow-ring" cx="52" cy="46" r="46" fill={`url(#${glowId})`} />
      )}

      {isBoxed && <rect x="0" y="0" width="100" height="100" rx="24" fill={bg} />}

      {/* Main smooth R silhouette carved purely by the winding path */}
      <g mask={`url(#${maskId})`}>
        <path d={rShape} fill={fg} />
      </g>

      {/* Single synchronized SMIL timeline: trail leading edge == spark center */}
      {animated && (
        <>
          <g mask={`url(#${channelMaskId})`}>
            <path
              className="resolv-path-flow"
              d={windingPath}
              pathLength="100"
              stroke="#ffe9c6"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeDasharray="24 124"
              strokeDashoffset="24"
              fill="none"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="24;-76;-76"
                keyTimes={keyTimes}
                keySplines={keySplines}
                calcMode="spline"
                dur={dur}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0;0.94;0.94;0"
                keyTimes="0;0.08;0.78;1"
                dur={dur}
                repeatCount="indefinite"
              />
            </path>
            <circle r="3.4" fill="#fff9ee" className="resolv-climbing-spark">
              <animateMotion
                dur={dur}
                repeatCount="indefinite"
                calcMode="spline"
                keyPoints="0;1;1"
                keyTimes={keyTimes}
                keySplines={keySplines}
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.08;0.78;1"
                dur={dur}
                repeatCount="indefinite"
              />
            </circle>
          </g>

          {/* Clean single summit dot & soft pulse */}
          <circle
            className="resolv-milestone-halo"
            cx="52"
            cy="34.5"
            r="10.2"
            fill="#f5a756"
            opacity="0.26"
          />
          <circle className="resolv-milestone-dot" cx="52" cy="34.5" r="5.6" fill="#ffd9a0" />
        </>
      )}
    </svg>
  )
}
