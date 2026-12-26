export function NotFound({
  title = 'This page lost its trail',
  message = 'The page you asked for does not exist. Your goals are safe on the today page.',
}: {
  title?: string
  message?: string
}) {
  return (
    <div className="page not-found-page">
      <section className="not-found-card">
        <div className="not-found-art" aria-hidden="true">
          <svg viewBox="0 0 280 170">
            <defs>
              <linearGradient id="nfSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-light, #fdf0e2)" />
                <stop offset="100%" stopColor="var(--card, #fffdf8)" />
              </linearGradient>
            </defs>
            <rect x="10" y="10" width="260" height="150" rx="24" fill="url(#nfSky)" />
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;10 -2;20 0;10 2;0 0" keyTimes="0;0.25;0.5;0.75;1" dur="18s" repeatCount="indefinite" />
              <ellipse cx="196" cy="46" rx="26" ry="9" fill="#fff" opacity="0.9" />
              <ellipse cx="208" cy="39" rx="15" ry="9" fill="#fff" opacity="0.9" />
            </g>
            <path d="M10 128 C 70 102 130 118 190 122 C 230 124 250 116 270 120 L 270 160 L 10 160 Z" fill="var(--accent-soft, #f7ddc6)" opacity="0.9" />
            <path d="M10 144 C 80 128 150 140 220 142 C 244 143 258 140 270 142 L 270 160 L 10 160 Z" fill="var(--accent, #b4532a)" opacity="0.35" />
            <path
              d="M44 156 C 80 140 120 150 150 136 C 170 126 168 112 152 106"
              fill="none"
              stroke="var(--accent-deep, #8a3d1e)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="2 12"
              opacity="0.6"
            >
              <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="2.4s" repeatCount="indefinite" />
            </path>
            <g transform="translate(176 116)">
              <rect x="-3" y="-62" width="6" height="88" rx="3" fill="#9a6b45" />
              <g className="ts-sway">
                <path d="M-34 -50 h 62 l 12 12 l -12 12 h -62 Z" fill="var(--accent, #b4532a)" />
                <path d="M-20 -38 h 32 M6 -45 l 8 7 l -8 7" fill="none" stroke="#fffdf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <rect x="-6" y="24" width="12" height="4" rx="2" fill="#8a5a3a" opacity="0.4" />
            </g>
            <g transform="translate(84 128)">
              <circle cx="0" cy="-14" r="9" fill="var(--accent-deep, #8a3d1e)" opacity="0.55" />
              <path d="M-9 0 C -9 -10 -5 -14 0 -14 C 5 -14 9 -10 9 0 Z" fill="var(--accent-deep, #8a3d1e)" opacity="0.55" />
            </g>
          </svg>
        </div>
        <span className="eyebrow">404 · Off the path</span>
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="not-found-actions">
          <a className="primary" href="#/">
            Back to today
          </a>
          <a className="ghost" href="#/awards">
            See achievements
          </a>
        </div>
      </section>
    </div>
  )
}
