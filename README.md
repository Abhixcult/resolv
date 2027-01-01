# Resolv

**Plan your year around what truly matters.**

A free personal yearly resolution planner with reminders, streaks, XP, and achievements.

**Web app:** https://abhixcult.github.io/resolv/
**Android APK:** https://github.com/Abhixcult/resolv/releases/tag/latest (`Resolv.apk`)

---

## Screenshots

| Home | Area goals |
|:---:|:---:|
| ![Home](docs/screenshots/home.png) | ![Area](docs/screenshots/area.png) |

| League | Settings |
|:---:|:---:|
| ![Awards](docs/screenshots/awards.png) | ![Settings](docs/screenshots/settings.png) |

---

## What it does

- **Bento Today Dashboard:** One-time tasks (as one-time habits), daily & weekly habits (individual or linked to resolutions and active areas) with a clear options menu, suggested existing areas and resolutions while creating a habit, 5-stage blooming flowers, living meadow blooms, bookshelf, draggable sleep moon arc, shaking Banyan orchard tree, breathe timer, life balance rings, and 37-week consistency heatmap. Finishing a habit or step opens a full-screen animated celebration with 10 XP per habit, themed to the habit's area colour, and each tap gives a light vibration. Habit card colours follow their linked area by default; unlinked habits let you pick a colour. Streak flames flicker with separate outer and inner shapes and climb a thermal & psychological colour hierarchy (ember, amber, gold, blazing orange, crimson, ruby, magenta, violet, indigo, cobalt, azure, cyan, starlight ice, and solar white-gold) at 1, 7, 15, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330 and 365 days, then reset when a day is missed. Starting a timed habit (Meditation, Deep work, Gym and other minute-based habits) opens a single-fold focus card with a live circular progress ring, countdown, and matching animated scene with Pause and Finish buttons
- **Sleep Graph Sync:** The Sleep graph beside the library bookshelves follows the Sleep daily habit hours and target; dragging the moon updates both the graph and that habit
- **Glossy Floating Navigation Dock:** On phones and Android, a glossy, softly floating bottom dock with one-tap routes and one matching icon set, colour and stroke across web and APK
- **Improved Hero Banners:** Every hero banner has real animated elements (sun or moon, clouds, birds, hot-air balloon, trees, flowers, houses, shops and people) with no overlapping elements, adapts sun brightness and sky haze to dawn, morning, afternoon, dusk and night, and adjusts cloud cover dynamically from your present location's weather (clear, partly cloudy, overcast, fog, rain). Season and festival themes change the scene and the people: winter and Christmas bring snow, warm clothes, a snowman and a decorated Christmas tree; rain brings raincoats and umbrellas; Diwali brings decorated home and shops, rangoli, ground diyas and bursting crackers; Halloween brings pumpkins, costumes, gliding bats and autumn leaves. Snow, rain, leaves, petals, marigolds, star sparkles and crackers use clear drawn shapes with ultra-slow, smooth wavy movement; summer has no falling elements because it is hot and still. Settings opens a live pop-up preview of each hero theme with Use or Skip
- **Calendar & Google Sync:** Month, Week, Day, and Plan views with time-blocking, habit dots, automatic Google Calendar sync for timed calendar events on web and Android. Calendar permission is asked once at Google sign-in, sync is on by default, old saved task items are kept harmless and are not synced, and `.ics` export is included
- **Year Vision Board:** A full-year snapshot of every resolution with progress rings, steps done, linked habits, and dynamic "Your vision in words" built from your active resolutions
- **One-Time Tasks inside Habits:** New habits default to one-time with today's date. Use them as today's tasks, then switch occurrence to daily or weekly later. All habits are tracked and edited on the redesigned History page
- **Resolutions Overview:** Unified resolutions dashboard where steps decide progress (including partial numeric progress), linked habits decide progress only when a resolution has no steps, New/Edit Resolution includes a full Steps editor (split into compact Details and Steps & Habits tabs on mobile), adjustable each-tap step sizes (for example 5,000 at a time), tabular hover/tap breakdowns on progress bars and rings, undo / minus-one buttons for every step (including Up next), and instant optimistic completions and single-fold celebrations
- **Life Modules linked to Areas:** Dedicated Library, Journal & Notes (with a pop-up write/edit modal, formatting toolbar, `Ctrl+B`/`Ctrl+I`/`Ctrl+U` shortcuts, quick icons, and a per-entry cover colour), Finance, and the card-based History & Schedule page. Books, journal entries and money entries can be linked to an area; area cards on Today show linked counts, the area page shows all connected items, and History shows Mark done then Reset. Habit editing covers name, date (today by default), occurrence, days, time, alarm and area. The current year is always visible in the mode bar and the in-app logo is animated
- **League & Social:** Sequenced league cards with multi-layered conditions (steps, streak, areas, completed resolutions, level), thermal flame-tier colours, guide cards, XP, streaks, and count sharing with up to 12 friends or groups with a timeline filter (Today by default, This week, Last week, This month, Last month, Last 3 months, Last 6 months, and Custom date range)
- **In-App Update Pop-up:** Every installed Android APK and web session checks `version.json` automatically on launch/foreground and prompts you to update right from inside the app
- **Light, Dark, or Device mode** with 6 app colour themes, 10 hero banner themes (Auto season, Spring, Summer, Rain, Autumn, Winter, Diwali, Dussehra, Halloween, Christmas), reminders, an updated welcome tour, and offline-ready cloud sync via Google Sign-In + Firestore persistence

---

## Tech stack

React 19 · TypeScript · Vite · Firebase Auth + Firestore · GitHub Pages · Capacitor (Android) · GitHub Actions

---

## Get started

1. Open https://abhixcult.github.io/resolv/ and tap **Continue with Google**
2. Add a resolution — pick an area, write a goal, add steps
3. Check in daily to earn XP and keep your streak
4. Customize in Settings — name, avatar, themes, reminders

---

[Download Android APK (Resolv.apk)](https://github.com/Abhixcult/resolv/releases/download/latest/Resolv.apk) · [Source code](https://github.com/Abhixcult/resolv)
