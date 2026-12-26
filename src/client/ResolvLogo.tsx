type LogoProps = {
  size?: number
  variant?: 'icon' | 'mark' | 'dark' | 'mono'
  animated?: boolean
  className?: string
}

/**
 * Pure-SVG Resolv brand mark: a smooth editorial "R" carved with a continuous
 * winding S-path leading up to a single summit dot. In animated mode, the spark
 * and glowing trail share the exact same timing and easing inside the channel.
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

  // Smooth editorial R silhouette (no sharp inner step notch, no bottom sliver)
  const rShape =
    'M20 14 H53 C70 14 80 23.5 80 36.5 C80 47.5 72 54.5 61 57 C68 62 74 71 82 86 H61 C54 72 48 63 41 61 H37 C36 69 36 77 36 86 H20 Z'

  // Single continuous S-path strictly centered inside the R, ending at summit (52, 34.5)
  const windingPath =
    'M30 88 C42 79 52 70 49 60 C46.5 51 35 47 41 39.5 C44 36 48 34.8 52 34.5'

  const suffix = `${variant}-${animated ? 'anim' : 'static'}`
  const maskId = `resolv-mask-${suffix}`
  const channelMaskId = `resolv-channel-${suffix}`
  const pathId = `resolv-route-${suffix}`
  const glowId = `resolv-glow-${suffix}`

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
          <rect x="0" y="0" width="100" height="100" fill="white" />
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
        {/* Exact path-channel mask clipped to the R bounds */}
        <mask id={channelMaskId} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <rect x="0" y="0" width="100" height="100" fill="black" />
          <path
            d={windingPath}
            stroke="white"
            strokeWidth="10.4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="52" cy="34.5" r="7.6" fill="white" />
          {/* Cut off anything below the R's baseline (y=86) */}
          <rect x="0" y="86" width="100" height="16" fill="black" />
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

      {/* Main smooth R silhouette carved with the winding path */}
      <g mask={`url(#${maskId})`}>
        <path d={rShape} fill={fg} />
      </g>

      {/* Synced glowing trail + climbing spark (identical 2.8s cubic-bezier timeline) */}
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
              fill="none"
            />
            <circle r="3.4" fill="#fff9ee" className="resolv-climbing-spark">
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.1;0.78;1"
                dur="2.8s"
                repeatCount="indefinite"
              />
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                calcMode="spline"
                keyPoints="0;1;1"
                keyTimes="0;0.82;1"
                keySplines="0.4 0 0.2 1; 0 0 1 1"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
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
