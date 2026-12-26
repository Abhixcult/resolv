# Stride

A year resolution planner with gamification. Create areas (Education, Health,
Fitness, Finance, Career, Mind, Creative, Social, or your own with a chosen
theme). Each area has its own page with animated artwork and starter plans.
Inside an area, add resolutions for the year, break each one into steps, track
progress, set daily alarms and celebrate every completed resolution with a
confetti page, XP, levels, streaks and badges.

Each user sees only their own data (Google sign-in, stored in Cloudflare D1 on
Sites).

## Start and check

```sh
bun install
bun run dev      # local preview at http://127.0.0.1:5173
bun test
bun run typecheck
bun run build
```

With no `GOOGLE_CLIENT_ID`, localhost uses one clearly labelled preview user so
you can try the app. Hosted origins show a setup card instead.

## Google sign-in (free, one-time setup)

1. Open https://console.cloud.google.com/ and create a free project.
2. Go to **Google Auth Platform → Get started** (or **APIs & Services → OAuth
   consent screen**). Choose **External**, add an app name, support email and
   developer contact. Save.
3. Go to **Clients → Create client** (or **Credentials → Create credentials →
   OAuth client ID**). Type: **Web application**.
4. Under **Authorized JavaScript origins** add each address that will show the
   button, for example `http://127.0.0.1:5173` and your Sites URL. No redirect
   URI is needed.
5. Copy the **Client ID**.
   - Local: put `GOOGLE_CLIENT_ID=...` in `.dev.vars`.
   - Sites: add it as a secret named `GOOGLE_CLIENT_ID` (Sites → Secrets).
6. In **Audience**, add your own Gmail as a **Test user**, or set the
   publishing status to **In production**. The app uses only the basic
   `openid email profile` scopes, so Google does not require verification, and
   any Google account can sign in directly. There is no email link or code.

## Features

- **Today page** — illustrated hero that changes with the time of day (dawn,
  day, dusk, night), date, live clock, location-based weather (Open-Meteo, free,
  no key), day-of-year dial, level, streak, area cards and "Up next" steps.
- **Area pages** — one page per area with its own palette and animated SVG
  scene (book, heart, dumbbell, coins, rocket, lotus, palette, balloons,
  compass). Starter plans for each theme fill in a resolution with steps.
- **Resolutions and steps** — a step is either a check-off or a counted target
  (for example 3,000 pages). Completing every step completes the resolution.
- **Celebration page** — confetti, medal, XP bonus, level progress, days taken
  and unlocked achievements.
- **Achievements page** — level ring, stats and all 12 badges with progress.
- **Settings and alarms** — reminders on/off, daily check-in time, a browser
  alert permission button, a test alarm and the list of per-resolution alarm
  times. Alarms ring while the app is open in a browser tab.
- Find and edit a resolution from its area page; each resolution can carry its
  own daily reminder time.

## Files

- `src/client/main.tsx` — app entry, session load, sign-in gate.
- `src/client/SignIn.tsx` — Google button and setup card.
- `src/client/Shell.tsx` — app shell, data state, actions, hash routes, toast
  and alarm clock.
- `src/client/Home.tsx` — hero, weather, year dial, tiles, areas, up next.
- `src/client/CategoryPage.tsx` — area banner, starter plans, resolution cards
  and steps.
- `src/client/Completion.tsx` — celebration page.
- `src/client/Awards.tsx` and `Settings.tsx` — achievements and alarms.
- `src/client/Modals.tsx` — resolution and area editors.
- `src/client/illustrations.tsx` — animated SVG hero, theme scenes, medal and
  confetti.
- `src/client/game.ts` — theme meta, starter plans, XP, levels, streaks, badges.
- `src/client/weather.ts` — free Open-Meteo weather with geolocation.
- `src/client/notify.ts` — browser alerts and chime.
- `src/worker/app.ts` — API: session, Google sign-in, areas, resolutions, steps
  and reminder settings.
- `src/worker/auth.ts` — Google ID token check (signature, issuer, audience,
  expiry) and the HttpOnly session cookie.
- `src/worker/db.ts` — D1 tables: `sessions`, `categories`, `resolutions`,
  `steps`, `prefs`.

All data queries are scoped by the signed-in user's Google `sub`. Writes
require the same origin.

## Rules

- Finished step: +20 XP. Partial progress on a counted step: +5 XP.
- Completed resolution: +100 XP.
- Levels: level `n` starts at `100 * (n - 1)^2` XP.
- Streak: consecutive days with at least one finished step.
- Only free services: Sites (Cloudflare) hosting, D1 database, Google Identity
  Services, Open-Meteo weather.
