# Resolv

**Plan your year around what truly matters.**

A free, personal yearly resolution planner. Turn big intentions into small daily steps with reminders, streaks, XP, and achievements.

**Open the web app:** https://abhixcult.github.io/resolv/

**Android APK:** https://github.com/Abhixcult/resolv/releases/tag/latest (download `app-debug.apk`)

---

## Logo

<p align="center">
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="96" height="96">
    <defs>
      <mask id="m" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
        <rect x="-10" y="-10" width="120" height="120" fill="white" />
        <path d="M30 88 C42 79 52 70 49 60 C46.5 51 35 47 41 39.5 C44 36 48 34.8 52 34.5" stroke="black" stroke-width="10.8" stroke-linecap="round" fill="none" />
        <circle cx="52" cy="34.5" r="7.8" fill="black" />
      </mask>
    </defs>
    <rect width="100" height="100" rx="24" fill="#b4532a" />
    <path d="M20 14 H53 C70 14 80 23.5 80 36.5 C80 47.5 72 54.5 61 57 C68 62 74 71 82 86 H20 Z" fill="#fffdf8" mask="url(#m)" />
  </svg>
</p>

---

## Application blueprint

<p align="center">
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="100%">
    <!-- Background -->
    <rect width="640" height="360" rx="16" fill="#faf6f0" />
    <!-- Title -->
    <text x="320" y="36" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="700" fill="#2f241c">Resolv — Application Blueprint</text>

    <!-- Web App box -->
    <rect x="40" y="60" width="180" height="120" rx="12" fill="#fff" stroke="#b4532a" stroke-width="2" />
    <text x="130" y="86" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#2f241c">Web App</text>
    <text x="130" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">GitHub Pages</text>
    <text x="130" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">React + Vite</text>
    <text x="130" y="142" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">Firebase Auth + Firestore</text>
    <text x="130" y="160" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">Dark / Light mode</text>

    <!-- Android App box -->
    <rect x="230" y="60" width="180" height="120" rx="12" fill="#fff" stroke="#b4532a" stroke-width="2" />
    <text x="320" y="86" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#2f241c">Android App</text>
    <text x="320" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">Capacitor + WebView</text>
    <text x="320" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">Native Google Sign-In</text>
    <text x="320" y="142" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">APK via GitHub Actions</text>
    <text x="320" y="160" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">v9.2.1 Capacitor</text>

    <!-- Cloud Services box -->
    <rect x="420" y="60" width="180" height="120" rx="12" fill="#fff" stroke="#b4532a" stroke-width="2" />
    <text x="510" y="86" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#2f241c">Cloud Services</text>
    <text x="510" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">Firebase Auth (Google)</text>
    <text x="510" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">Firestore (user data)</text>
    <text x="510" y="142" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">GitHub Pages (hosting)</text>
    <text x="510" y="160" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b5f55">GitHub Actions (CI/CD)</text>

    <!-- Feature rows -->
    <text x="40" y="210" font-family="sans-serif" font-size="12" font-weight="600" fill="#2f241c">Key Features</text>
    <rect x="40" y="220" width="560" height="1" fill="#e0d8cf" />

    <!-- Feature 1 -->
    <circle cx="56" cy="242" r="6" fill="#b4532a" />
    <text x="72" y="246" font-family="sans-serif" font-size="12" fill="#2f241c">Home dashboard — areas with goals this year, year heading, quick stats</text>

    <!-- Feature 2 -->
    <circle cx="56" cy="266" r="6" fill="#b4532a" />
    <text x="72" y="270" font-family="sans-serif" font-size="12" fill="#2f241c">Area pages — goals, steps, point marking, progress tracking</text>

    <!-- Feature 3 -->
    <circle cx="56" cy="290" r="6" fill="#b4532a" />
    <text x="72" y="294" font-family="sans-serif" font-size="12" fill="#2f241c">Achievements — 12 animated badges, XP, levels, streaks</text>

    <!-- Feature 4 -->
    <circle cx="56" cy="314" r="6" fill="#b4532a" />
    <text x="72" y="318" font-family="sans-serif" font-size="12" fill="#2f241c">Settings — 6 tabs: Profile, Appearance, Areas, Notifications, Alarms, Account</text>

    <!-- Feature 5 -->
    <circle cx="56" cy="338" r="6" fill="#b4532a" />
    <text x="72" y="342" font-family="sans-serif" font-size="12" fill="#2f241c">Celebration popups — auto-dismiss after 2s, no decorative sparkles</text>
  </svg>
</p>

---

## How to use Resolv

1. **Open Resolv** at https://abhixcult.github.io/resolv/ and tap **Continue with Google**.
2. **Add a resolution** — choose an area, write your goal, and add small steps (with optional daily targets).
3. **Check in daily** — tap a step to complete it or add progress to earn XP and keep your streak.
4. **Celebrate milestones** — completing steps triggers quick celebrations and fills your Achievements shelf.
5. **Customize in Settings** — update your display name or animated avatar, switch themes, manage areas, set reminders.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Auth & DB | Firebase Auth (Google), Firestore |
| Hosting | GitHub Pages |
| Mobile | Capacitor 9 (Android) |
| CI/CD | GitHub Actions (APK build + release) |

---

## License

Personal project. All rights reserved.
