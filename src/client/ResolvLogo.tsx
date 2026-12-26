type LogoProps = {
  size?: number
  variant?: 'icon' | 'mark' | 'dark' | 'mono'
  animated?: boolean
  className?: string
}

/**
 * Pure-SVG Resolv brand mark: an editorial "R" carved with a winding path
 * leading up to a circular milestone dot.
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

  // Winding S-path carved up into the milestone dot inside the bowl
  const windingPath =
    'M26 88 C36 81 52 75 50 64 C48 55 32 52 38 43 C41 38 47 36 51 35'

  const suffix = `${variant}-${animated ? 'anim' : 'static'}`
  const maskId = `resolv-mask-${suffix}`
  const clipId = `resolv-clip-${suffix}`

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
          {/* Milestone circle */}
          <circle cx="52" cy="34.5" r="8.2" fill="black" />
        </mask>
        <clipPath id={clipId}>
          <path d={rShape} />
        </clipPath>
        {animated && (
          <radialGradient id="resolv-glow" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="var(--accent, #b4532a)" stopOpacity="0.42" />
            <stop offset="55%" stopColor="var(--accent, #b4532a)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--accent, #b4532a)" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {animated && (
        <circle className="resolv-glow-ring" cx="52" cy="46" r="46" fill="url(#resolv-glow)" />
      )}

      {isBoxed && <rect x="0" y="0" width="100" height="100" rx="24" fill={bg} />}

      {/* Main R silhouette carved with the winding path */}
      <g mask={`url(#${maskId})`}>
        <path d={rShape} fill={fg} />
      </g>

      {/* Luminous path stroke clipped strictly inside the R silhouette */}
      {animated && (
        <>
          <g clipPath={`url(#${clipId})`}>
            <path
              className="resolv-path-flow"
              d={windingPath}
              stroke="#fff7ea"
              strokeWidth="4.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
          <circle
            className="resolv-milestone-halo"
            cx="52"
            cy="34.5"
            r="11"
            fill="var(--accent, #b4532a)"
            opacity="0.28"
          />
          <circle className="resolv-milestone-dot" cx="52" cy="34.5" r="6.2" fill="#ffd9a0" />
        </>
      )}
    </svg>
  )
}
