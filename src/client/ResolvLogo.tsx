type LogoProps = {
  size?: number
  variant?: 'icon' | 'mark' | 'dark' | 'mono'
  animated?: boolean
  className?: string
}

/**
 * Pure-SVG Resolv brand mark: an editorial "R" carved with a winding path
 * leading up to a circular summit dot. In animated mode, a warm spark climbs
 * smoothly from the bottom of the path up to the top to symbolize progress
 * from scratch to achievement.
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

  // Editorial R silhouette with a rounded upper bowl and flared right leg
  const rShape =
    'M20 14 H52 C69 14 79 23 79 36 C79 47 71 54 61 56 C67 60 72 68 82 86 H61 C54 73 49 65 44 61 H38 V86 H20 Z'

  // Winding S-path carved from the base up to the summit dot inside the bowl
  const windingPath =
    'M28 84 C38 78 52 72 50 62 C48 53 33 50 39 42 C42 38 47 36 52 34.5'

  const suffix = `${variant}-${animated ? 'anim' : 'static'}`
  const maskId = `resolv-mask-${suffix}`
  const clipId = `resolv-clip-${suffix}`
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
        <mask id={maskId}>
          <rect x="0" y="0" width="100" height="100" fill="white" />
          {/* Winding S-path cut-out */}
          <path
            d={windingPath}
            stroke="black"
            strokeWidth="11.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Wider base flare */}
          <path d="M18 88 Q38 82 48 88 Z" fill="black" />
          {/* Summit milestone circle */}
          <circle cx="52" cy="34.5" r="8.2" fill="black" />
        </mask>
        <clipPath id={clipId}>
          <path d={rShape} />
        </clipPath>
        {animated && (
          <radialGradient id={glowId} cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="var(--accent, #b4532a)" stopOpacity="0.46" />
            <stop offset="55%" stopColor="var(--accent, #b4532a)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--accent, #b4532a)" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {animated && (
        <circle className="resolv-glow-ring" cx="52" cy="46" r="46" fill={`url(#${glowId})`} />
      )}

      {isBoxed && <rect x="0" y="0" width="100" height="100" rx="24" fill={bg} />}

      {/* Main R silhouette carved with the winding path */}
      <g mask={`url(#${maskId})`}>
        <path d={rShape} fill={fg} />
      </g>

      {/* Clipped animated journey: flowing trail + climbing spark + summit pulse */}
      {animated && (
        <>
          <g clipPath={`url(#${clipId})`}>
            {/* Soft warm trail drawn along the climb */}
            <path
              className="resolv-path-flow"
              d={windingPath}
              stroke="#ffe7bf"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Primary spark climbing from scratch to the summit */}
            <circle r="4.2" fill="#fff8e8" className="resolv-climbing-spark">
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                calcMode="spline"
                keyPoints="0;1;1"
                keyTimes="0;0.74;1"
                keySplines="0.42 0 0.25 1; 0 0 1 1"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
            </circle>
            {/* Soft trailing ember spark */}
            <circle r="2.6" fill="#f7b96b" opacity="0.85" className="resolv-trailing-spark">
              <animateMotion
                dur="2.8s"
                begin="0.14s"
                repeatCount="indefinite"
                calcMode="spline"
                keyPoints="0;1;1"
                keyTimes="0;0.74;1"
                keySplines="0.42 0 0.25 1; 0 0 1 1"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
            </circle>
          </g>

          {/* Summit halo & dot blossoming as the spark arrives */}
          <circle
            className="resolv-milestone-halo"
            cx="52"
            cy="34.5"
            r="11.5"
            fill="#f5a756"
            opacity="0.28"
          />
          <circle className="resolv-milestone-dot" cx="52" cy="34.5" r="5.8" fill="#ffd9a0" />

          {/* Two quiet rising sparks at the summit */}
          <circle className="resolv-mote m1" cx="46" cy="27" r="1.8" fill="#ffe7bf" />
          <circle className="resolv-mote m2" cx="59" cy="29" r="1.5" fill="#f7b96b" />
        </>
      )}
    </svg>
  )
}
