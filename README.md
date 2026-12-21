# Daymark — Minimalist 2027 Calendar

Daymark is a responsive, bilingual (**English & Telugu**) 2027 calendar web application built with **React**, **TypeScript**, **Tailwind CSS v4**, **DaisyUI v5**, and **Framer Motion**. It pairs a minimalist three-panel calendar workspace with daily tithi astrology, lunar phase visualization, monthly and full-year views, full-month traditional Telugu `.webp` calendar sheet previews and downloads, personal events, favorited days, multi-color light/dark themes, and downloadable widgets.

<a href="https://calendar-2027.onrender.com/"><img src="./ThumbnailImage.png" alt="Application Thumbnail"/></a>
---

## Key Features

### 1. Landing Page & Local Onboarding
- **Three-Zone Header**: Single-row navigation (`Features`, `Preview`, `About`, `Contact`) with a responsive mobile menu and primary **Access Calendar** action.
- **Interactive Hero Preview**: Live miniature three-panel 2027 calendar card that updates instantly as you click dates, toggle language (`EN` / `తెలుగు`), switch accent colors, toggle dark mode, or open the preview month's full `.webp` calendar sheet directly in a dialog.
- **Name Gate with `localStorage`**:
  - On first visit (when no name is saved), the app displays the landing page and clicking **Access Calendar** opens a DaisyUI modal prompting for your name.
  - Once saved in `localStorage`, returning visitors are routed straight into the calendar workspace.
  - You can update your name from the left panel greeting or clear it via the sign-out icon in the top bar to return to the hero page.
- **Features, About & Contact**: Asymmetric Bento feature overview, live dataset counts (`12` months, `365` days, total festivals/observances, `5 × 2` theme combinations), and a validated client-side contact form.

### 2. Three-Panel Calendar Workspace
Designed around three distinct vertical portions on desktop (`lg+`) and a compact **Day | Calendar | Festivals** segmented tab switcher on mobile devices:

1. **Left Panel — Current Day Focus (`DayFocusPanel.tsx`)**
   - Displays the selected day numeral, weekday, month, day-of-year counter (`Day X/365`), and live **lunar phase icon** derived from the daily tithi (`Shukla` waxing, `Krishna` waning, `Purnima` full moon, `Amavasya` new moon).
   - **Favorite Day** toggle button saved directly to `localStorage`.
   - Lists daily festivals alongside personal events/notes for that date.
   - Inline **Create an Event** input (with optional time picker) and delete actions.
   - **Next Major Festival** countdown card with one-click jump to that date.
   - Previous/Next day step controls.

2. **Center Panel — Minimalist Calendar Grid (`CalendarGridPanel.tsx`)**
   - Clean month header with previous/next month arrows, **Jan 01 / Today** quick-jump button, **Sheet** (`.webp` image dialog) button, **Sync API** button, and **Month / Year** view toggle.
   - Horizontal 12-month strip (`Jan`–`Dec` / Telugu equivalents) for quick jumping.
   - Minimalist zero-padded calendar grid with subtle visual markers for **Festivals**, **Favorites**, **Personal Notes**, **Purnima**, and **Amavasya**.
   - **Full-Year 2027 Overview**: Compact 12-month grid showing festival and favorite markers across the entire year; clicking any day jumps right back to that date in Month view.

3. **Right Panel — Festivals, Favorites, Notes & Widgets (`MonthInsightsPanel.tsx`)**
   - **Festivals Tab**: Lists every festival in the selected month (with a one-click toggle to search the full year). Includes live search across English, Telugu, tithi, and month names, plus category filters (`All`, `Major`, `Ekadashi`, `Moon`, `Other`). Footer buttons provide instant access to the month's `.webp` **Month Sheet** and **Export `.ics`**.
   - **Saved Tab**: Displays all favorited days across 2027 with jump-to-date and remove actions.
   - **Notes Tab**: Chronological list of all personal events added across 2027.
   - **Widgets Tab**:
     - Live previews for the **Focus Day Widget** and **Next Festival Countdown Widget**.
     - **Floating Mini Widget** toggle pinned to the bottom-right corner.
     - **View Month Sheet (`.webp`)** button to inspect and download the current month's traditional Telugu calendar sheet.
     - **Download PNG Widget** rendered cleanly via HTML5 Canvas using your active theme color, dark/light mode, and language.
     - **Copy Embed HTML** snippet for embedding the selected day card elsewhere.
     - **Export `.ics`** calendar file for the selected month's festivals and your personal events.
     - **Print Month Sheet** (`window.print()`) with print-specific CSS styling.

### 3. Full-Month Calendar Sheet Viewer & Download (`.webp`)
- Each month in the API response (`src/data/calendar2027.json` and live feed) includes an `image` URL pointing to the full traditional Telugu monthly calendar sheet (`.webp`).
- Accessible from the **Home/Landing page** preview caption, the **Sheet** button in the center calendar toolbar, the **Festivals** tab footer, and the **Widgets** tab.
- **Dialog Features (`MonthImageModal.tsx`)**:
  - Smooth Framer Motion entrance/exit with light/dark theme styling and a crisp white frame around the calendar sheet.
  - Built-in **12-month quick selector strip** (`Jan`–`Dec`) and prev/next arrows so you can browse every month without closing the dialog.
  - **Zoom toggle** (click the image or toolbar button to switch between `Fit` and `Zoom` for reading detailed Rahu Kalam, Yamagandam, Durmuhurtham, varjyam, and festival text).
  - **Download `.webp` button** that saves the file via `fetch` → blob (`daymark-2027-<month>-calendar.webp`), with an automatic inline fallback link if the remote image host blocks direct cross-origin downloads.
  - Graceful loading spinner, error state with retry and direct source link (`manatelugucalendar.com`).

### 4. Multi-Color Themes & Dark Mode
- Powered by **Tailwind CSS v4** (`@custom-variant dark (&:where(.dark, .dark *));`) and **DaisyUI v5** semantic tokens.
- **5 Accent Palettes**: `Crimson`, `Cobalt`, `Emerald`, `Amber`, and `Plum`.
- Every accent palette works across both **Light** and **Dark** modes with contrast-adjusted text colors (including dark ink on Amber buttons).

### 5. Smooth Framer Motion Animations
- Wrapped globally in `<MotionConfig reducedMotion="user">` to honor system reduced-motion preferences.
- Smooth crossfade transitions between the landing page and calendar workspace.
- Spring entrance/exit animations on the name modal and floating mini widget.
- Animated date numeral swaps, sliding active-date circle (`layoutId="activeDateCircle"`), sliding right-panel tab underline (`layoutId="rightPanelTabUnderline"`), and tactile favorite heart bounce.
- Scroll-triggered section reveals on the landing page.

---

## Smart 2027 Default Date Behavior

Because the calendar targets **2027**, `getDefault2027Date()` in `src/utils/calendarUtils.ts` handles the year transition automatically:
- **During 2026 (before 2027 starts)**: Defaults to **January 1, 2027** across both the calendar workspace and the landing page preview.
- **Once 2027 begins (`new Date().getFullYear() === 2027`)**: Automatically opens to the real current month and day, and checks the clock every minute so crossing midnight advances the default day automatically.
- The quick-jump button reads **Jan 01** during 2026 and switches to **Today** in 2027.

---

## Data Source & Offline Fallback

- **Live REST API**: `https://calendar-2027-rest-api-web-scraped.onrender.com/`
- On mount (and whenever you click **Sync API**), the app fetches the latest 2027 JSON payload with a 9-second timeout and validates the 12-month structure before caching it in `localStorage`.
- A full bundled snapshot of all 12 months (`src/data/calendar2027.json`, copied from the initial dataset) serves as an instant fallback so the app renders immediately with zero loading stalls even if the remote API is sleeping or unreachable.

---

## Keyboard Shortcuts

When not typing inside an input field inside the calendar workspace:

| Key | Action |
| --- | --- |
| `←` / `→` | Step to the previous / next day (or switch months while the `.webp` sheet dialog is open) |
| `T` | Jump to **Jan 01, 2027** (or **Today** once in 2027) |
| `F` | Toggle favorite on the selected day |
| `Y` | Toggle between Month view and Full-Year 2027 overview |
| `Esc` | Close the open monthly `.webp` calendar sheet dialog |

---

## Local Storage Keys

All user data stays privately in the browser:

| Key | Purpose |
| --- | --- |
| `daymark_username` | Saved user display name (controls initial landing vs. calendar routing) |
| `daymark_favorites_2027` | Array of favorited date keys (`YYYY-MM-DD`) |
| `daymark_events_2027` | Array of personal events (`id`, `dateKey`, `title`, optional `time`, `createdAt`) |
| `daymark_lang` | Active language (`en` or `te`) |
| `daymark_theme_mode` | Light or dark mode (`light` or `dark`) |
| `daymark_accent_color` | Selected accent palette (`crimson`, `cobalt`, `emerald`, `amber`, `plum`) |
| `daymark_calendar_2027_cache_v1` | Cached payload from the live 2027 API |
| `daymark_calendar_2027_synced_at` | Formatted timestamp of the last successful API sync |

---

## Project Structure

```text
├── index.html                        # Entry HTML, meta tags, Google Fonts (incl. Noto Sans Telugu)
├── metadata.json                     # App name and metadata
├── package.json                      # Dependencies & scripts
├── vite.config.ts                    # Vite + React + Tailwind v4 configuration
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind v4, DaisyUI v5 plugin, dark variant, 5 accent palettes & print CSS
    ├── App.tsx                       # MotionConfig, route gating (landing/calendar), NamePromptModal
    ├── types/
    │   └── calendar.ts               # Shared TypeScript interfaces and union types
    ├── data/
    │   └── calendar2027.json         # Bundled 12-month 2027 English & Telugu festival + tithi snapshot
    ├── hooks/
    │   ├── useCalendarData.ts        # Live API fetch, timeout, validation, localStorage cache & fallback
    │   └── useLocalState.ts          # Persistent user preferences, favorites, events, and theme syncing
    ├── utils/
    │   ├── calendarUtils.ts          # Date math, Jan 1 2027 / Today logic, festival classifier, moon phases
    │   ├── exportUtils.ts            # .ics export, Canvas PNG widget generator, HTML embed & .webp downloader
    │   └── themes.ts                 # Accent palette definitions & EN/TE month/weekday labels
    └── components/
        ├── LandingPage.tsx           # Hero with live 3-panel preview, Bento Features, About, Contact & Footer
        ├── NamePromptModal.tsx       # Animated DaisyUI modal for entering/updating user name
        ├── MonthImageModal.tsx       # Animated dialog for viewing, zooming, switching & downloading .webp sheets
        ├── CalendarWorkspace.tsx     # Main workspace header, mobile pane tabs, 3-panel layout & shortcuts
        ├── DayFocusPanel.tsx         # Left panel: selected day, tithi, moon phase, favorite, events & countdown
        ├── CalendarGridPanel.tsx     # Middle panel: month strip, minimalist month grid & full-year overview
        ├── MonthInsightsPanel.tsx    # Right panel: Festivals search/filter, Saved, Notes & Widget Studio
        ├── FloatingWidget.tsx        # Compact floating mini widget overlay
        ├── MoonPhaseIcon.tsx         # Inline SVG moon phase visualizer
        └── ThemeControls.tsx         # Reusable 5-color swatch selector & light/dark toggle
```

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **DaisyUI v5**
- **Framer Motion**
- **Lucide React**
- **Google Fonts**: `Plus Jakarta Sans`, `DM Sans`, and `Noto Sans Telugu`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```

---

## License

Data sourced from [`calendar-2027-rest-api-web-scraped.onrender.com`](https://calendar-2027-rest-api-web-scraped.onrender.com/). Project scaffold licensed under Apache-2.0.
