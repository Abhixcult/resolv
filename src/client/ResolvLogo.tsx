type LogoProps = {
  size?: number
  variant?: 'icon' | 'mark' | 'dark' | 'mono'
  animated?: boolean
  className?: string
}

/**
 * Pure-SVG Resolv brand mark: an editorial "R" carved with a smooth winding
 * path leading up to a single summit dot. In animated mode, a glowing spark
 * and soft trail stay strictly centered inside the path from base to summit.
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

  // Bold editorial R silhouette with generous upper bowl and flared right leg
  const rShape =
    'M20 14 H52 C69 14 79 23 79 36 C79 47 71 54 61 56 C67 60 72 68 82 86 H61 C54 73 49 65 44 61 H38 V86 H20 Z'

  // Single smooth winding S-path strictly inside the R, ending at the summit center (52, 34.5)
  const windingPath =
    'M30 82 C40 75 51 69 49 60 C47 52 35 48 41 41 C44 37.5 48 35.5 52 34.5'

  const suffix = `${variant}-${animated ? 'anim' : 'static'}`
  const maskId = `resolv-mask-${suffix}`
  const channelClipId = `resolv-channel-${suffix}`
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
          {/* Exact carved path channel */}
          <path
            d={windingPath}
            stroke="black"
            strokeWidth="10.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Subtle flared entry at base */}
          <path d="M22 86 Q32 82 40 86 Z" fill="black" />
          {/* Clean circular summit seat */}
          <circle cx="52" cy="34.5" r="7.6" fill="black" />
        </mask>
        {/* Mask matching ONLY the carved path channel so the glow/spark stay centered inside it */}
        <mask id={channelClipId}>
          <rect x="0" y="0" width="100" height="100" fill="black" />
          <path
            d={windingPath}
            stroke="white"
            strokeWidth="10.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="52" cy="34.5" r="7.6" fill="white" />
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

      {/* Main R silhouette carved with the winding path */}
      <g mask={`url(#${maskId})`}>
        <path d={rShape} fill={fg} />
      </g>

      {/* Smooth glowing trail + climbing spark strictly centered inside the path channel */}
      {animated && (
        <>
          <g mask={`url(#${channelClipId})`}>
            <path
              className="resolv-path-flow"
              d={windingPath}
              stroke="#ffe9c6"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
            <circle r="3.2" fill="#fff9ee" className="resolv-climbing-spark">
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.12;0.78;1"
                dur="2.8s"
                repeatCount="indefinite"
              />
              <animateMotion
                dur="2.8s"
                repeatCount="indefinite"
                calcMode="linear"
                keyPoints="0;1;1"
                keyTimes="0;0.82;1"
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
