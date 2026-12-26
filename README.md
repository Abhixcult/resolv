# Stride

A free personal yearly resolution planner with gamification. Set goals, track steps,
earn XP, build streaks, and unlock badges.

**Live app:** https://stride-s3kxa3.freebuff.site

---

## What is Stride?

Stride helps you plan and track your yearly resolutions. You create **areas** (like
Education, Health, Fitness, Finance, Career, Mind, Creative, Social, or your own
with a chosen theme). Inside each area, you add **resolutions** with a title, why
it matters, start and end dates, and **steps** to complete. Each step is either a
simple check-off or a counted target (for example, read 3,000 pages).

Every finished step earns XP. Completing a resolution earns a bigger XP bonus and
triggers a celebration page with confetti, level progress, and unlocked achievements.
Daily streaks reward consistent effort. Twelve badges track milestones across your
journey.

Sign in with Google. Your data is private and stored in a cloud database. No email
links, no codes, no verification needed.

---

## Screenshots

### Sign-in page (light mode)

![Sign-in page light mode](docs/signin.png)

### Sign-in page (dark mode)

![Sign-in page dark mode](docs/signin-dark.png)

---

## Use case

Use Stride if you want to:

- Plan yearly goals across different life areas.
- Break big goals into small, trackable steps.
- Stay motivated with XP, levels, streaks, and badges.
- Celebrate completed resolutions with a confetti page.
- Set daily reminders and alarms for check-ins.
- Track progress with a visual dashboard and area cards.

---

## How to use

1. **Sign in** with your Google account at the live app URL. No email link or code needed.
2. **Create areas** for the parts of your life you want to improve. Each area gets
   its own page with animated artwork and a color theme.
3. **Add resolutions** inside each area. Give each one a title, why it matters,
   start and end dates, and break it into steps.
4. **Track progress** by checking off steps or logging amounts (e.g., pages read).
   Earn XP and build daily streaks.
5. **Celebrate** when a resolution is complete. View your achievements and stats
   on the Achievements page.
6. **Set alarms** in Settings for daily check-ins and per-resolution reminders.

---

## Features

- **Today page** — illustrated hero that changes with the time of day (dawn, day,
  dusk, night), live clock, location-based weather, day-of-year dial, level, streak,
  area cards, and "Up next" steps.
- **Area pages** — one page per area with its own palette, animated SVG scene, and
  starter plans that fill in a resolution with steps.
- **Resolutions and steps** — check-off or counted targets. Completing every step
  completes the resolution.
- **Celebration page** — confetti, medal, XP bonus, level progress, days taken,
  and unlocked achievements.
- **Achievements page** — level ring, stats, and all 12 badges with progress.
- **Settings and alarms** — reminders on/off, daily check-in time, browser alert
  permission, test alarm, and per-resolution alarm times.
- **Color modes** — light, dark, and device (follows system preference).
- **Animated banners** — each area has a banner style you can preview before
  selecting.

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, animated SVG scenes |
| Backend | Cloudflare Workers (Hono), D1 database |
| Auth | Google Identity Services |
| Mobile | Capacitor (Android APK, built in GitHub Actions) |
| Weather | Open-Meteo (free, no API key) |
| Cost | Free — Cloudflare free tier, Google sign-in free |

---

## Run locally

```sh
bun install
bun run dev      # local preview at http://127.0.0.1:5173
bun test
bun run typecheck
bun run build
```

With no `GOOGLE_CLIENT_ID`, localhost uses one clearly labelled preview user so
you can try the app. Hosted origins show a setup card instead.

---

## Google sign-in setup (free, one-time)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a free project.
2. Go to **Google Auth Platform → Get started** (or **APIs & Services → OAuth consent screen**). Choose **External**, add an app name, support email, and developer contact. Save.
3. Go to **Clients → Create client** (or **Credentials → Create credentials → OAuth client ID**). Type: **Web application**.
4. Under **Authorized JavaScript origins** add each address that will show the button, for example `http://127.0.0.1:5173` and your hosted URL. No redirect URI is needed.
5. Copy the **Client ID**.
   - Local: put `GOOGLE_CLIENT_ID=...` in `.dev.vars`.
   - Hosted: add it as a secret named `GOOGLE_CLIENT_ID`.
6. In **Audience**, add your own Gmail as a **Test user**, or set the publishing status to **In production**. The app uses only the basic `openid email profile` scopes, so Google does not require verification.

---

## Project structure

```
src/client/          React app (pages, components, styles)
src/worker/          Cloudflare Worker API (auth, data, DB)
src/shared/          Shared types
android/             Capacitor Android project
.github/workflows/   GitHub Actions (APK build)
docs/                GitHub Pages landing page and screenshots
tests/               Test files
```

---

## Rules

- Finished step: +20 XP. Partial progress on a counted step: +5 XP.
- Completed resolution: +100 XP.
- Levels: level `n` starts at `100 * (n - 1)^2` XP.
- Streak: consecutive days with at least one finished step.
- Only free services: Cloudflare hosting, D1 database, Google Identity Services,
  Open-Meteo weather.

---

## License

This project is provided as-is for personal use.