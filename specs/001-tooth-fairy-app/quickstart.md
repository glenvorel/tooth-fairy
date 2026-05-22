# Quickstart: Tooth Fairy — Development Guide

**Date**: 2026-05-22
**Stack**: React 18 + TypeScript 5 + Vite 5 + PWA

---

## Prerequisites

| Tool    | Version          | Install                            |
| ------- | ---------------- | ---------------------------------- |
| Node.js | 20 LTS (20.19.2) | Already installed in dev container |
| npm     | 10+              | Bundled with Node.js               |

Verify:

```bash
node --version   # v20.19.2
npm --version    # 10.x
```

---

## Project Setup

```bash
cd /workspace
npm install
```

---

## Development Server

```bash
npm run dev
```

Opens Vite dev server at `http://localhost:5173`. Hot Module Replacement (HMR)
is enabled — changes to any source file update the browser instantly.

> **Note**: PWA service worker is disabled in development mode to avoid caching
> issues during local iteration. Use the `preview` command to test PWA behaviour
> locally.

---

## Preview PWA Locally (with service worker)

```bash
npm run build && npm run preview
```

Opens the production build at `http://localhost:4173`. The service worker is
active here — test offline behaviour by switching the browser to offline mode
after the first load.

---

## Testing

```bash
# Unit + integration tests (Vitest + React Testing Library)
npm test

# Tests in watch mode (re-runs on file change)
npm run test:watch

# Coverage report (must meet ≥ 85% line, ≥ 75% branch)
npm run test:coverage

# E2E tests (Playwright — requires npm run build first or a running dev server)
npm run test:e2e
```

Coverage thresholds are enforced in `vitest.config.ts`. CI fails if thresholds
are not met.

---

## Linting & Formatting

```bash
# Run ESLint (zero warnings required)
npm run lint

# Auto-fix ESLint issues
npm run lint:fix

# Format with Prettier
npm run format

# Check formatting only (used in CI)
npm run format:check
```

---

## Production Build

```bash
npm run build
```

Output is written to `dist/`. The build includes:

- Vite-bundled and tree-shaken JS + CSS
- Hashed asset filenames for cache-busting
- `manifest.webmanifest` for PWA
- Auto-generated service worker (`sw.js`) via `vite-plugin-pwa`

---

## Deploy to GitHub Pages

### Option A: Manual

```bash
npm run build
npm run deploy   # uses gh-pages to publish dist/ to the gh-pages branch
```

### Option B: GitHub Actions (recommended)

Push to `main`. The CI workflow (`.github/workflows/deploy.yml`) runs tests,
builds, and deploys automatically.

---

## Project Structure

```text
/workspace/
├── public/
│   └── icons/            # PWA icons (192×192 and 512×512 PNG)
├── src/
│   ├── components/
│   │   ├── DentalArch/   # SVG arch diagram + zone highlighting
│   │   ├── Timer/        # Countdown display with urgent state
│   │   ├── ModeSelector/ # Short/Long toggle
│   │   └── ProgressBar/  # Session progress indicator
│   ├── screens/
│   │   ├── HomeScreen/   # Idle state: mode selector + Start button
│   │   ├── SessionScreen/ # Running/paused: arch + timer + controls
│   │   └── CompletionScreen/ # Celebrate + auto-return
│   ├── hooks/
│   │   ├── useSession.ts # Session state machine + timer logic
│   │   └── useWakeLock.ts # Screen Wake Lock API wrapper
│   ├── data/
│   │   ├── sequence.ts   # Hardcoded 12-step BrushingArea array
│   │   └── modes.ts      # Short/Long SessionMode definitions
│   ├── styles/
│   │   └── tokens.css    # CSS custom property design tokens
│   ├── App.tsx           # Root component + screen routing via session state
│   └── main.tsx          # React entry point
├── tests/
│   ├── unit/             # Vitest unit tests (pure functions, hooks)
│   └── e2e/              # Playwright end-to-end tests
├── specs/                # Feature specifications (this file's parent)
├── index.html
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── tsconfig.json
├── eslint.config.js
└── package.json
```

---

## Key Design Tokens (`src/styles/tokens.css`)

```css
:root {
  --bg: #09090f;
  --surface: #131320;
  --border: #2a2a4a;
  --accent-cyan: #00e5ff; /* primary neon — active zone, CTA */
  --accent-violet: #9d4eff; /* secondary accent */
  --accent-lime: #39ff14; /* success/completion */
  --tooth-inactive: #1e1e36; /* unselected arch zone */
  --tooth-done: #1a3020; /* completed arch zone (subtle green tint) */
  --tooth-glow: rgba(0, 229, 255, 0.35);
  --text-primary: #f0f0ff;
  --text-secondary: #7070a0;
  --timer-urgent: #ff4b6e; /* countdown ≤ 5 s */
}
```

---

## Architecture Notes

### Session State Machine

The session lifecycle is managed by the `useSession` hook, which owns all
mutable state. Components receive state + dispatch functions as props — no
external state management library is used.

### Timer Implementation

The countdown is driven by `requestAnimationFrame` (via a custom hook) rather
than `setInterval`. This ensures the timer stays accurate even when the tab is
briefly throttled by the browser, and is trivially pauseable by unregistering
the animation frame.

### Background Pause

The `useSession` hook listens to the `document.visibilitychange` event. When
the document becomes hidden (`visibility = 'hidden'`), the session is paused
automatically. When it returns to `visible`, it resumes automatically.

### Wake Lock

The `useWakeLock` hook acquires `navigator.wakeLock.request('screen')` when
the session state transitions to `running` and releases it when the session
stops or completes. If the Wake Lock API is unavailable (rare on our target
platforms), the hook fails silently — the session still works, the screen may
just dim.
