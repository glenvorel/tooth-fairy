# Implementation Plan: Tooth Fairy — Guided Teeth Brushing App

**Branch**: `001-tooth-fairy-brushing-app` | **Date**: 2026-05-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-tooth-fairy-app/spec.md`

## Summary

A Progressive Web App (PWA) that guides users through a complete teeth-brushing
routine by sequentially highlighting 12 zones (4 quadrants × 3 sides) on an
animated dental arch diagram. The app supports a 4-minute Short mode (20 s/area)
and 6-minute Long mode (30 s/area), runs entirely offline after first load, and
is deployed as a static site on GitHub Pages. The visual identity is a dark
premium aesthetic — near-black background with neon cyan/violet accents — that
makes the routine feel engaging rather than clinical.

## Technical Context

**Language/Version**: TypeScript 5.x

**Primary Dependencies**:

- React 18 (UI component model)
- Vite 5 (build tool + dev server)
- Framer Motion 11 (screen transition animations)
- vite-plugin-pwa + Workbox (service worker + offline caching)
- Vitest + React Testing Library (unit + integration tests)
- Playwright (E2E tests)
- ESLint 9 + typescript-eslint + Prettier (linting + formatting)
- gh-pages (GitHub Pages deployment)

**Storage**: None — no persistence required. All state is in-memory for the
duration of a single session.

**Testing**: Vitest (unit/integration), Playwright (E2E)

**Target Platform**: PWA — iOS 16+ (Safari) and Android 10+ (Chrome); also
runs on desktop browsers. Deployed to GitHub Pages.

**Project Type**: PWA / static web app

**Performance Goals**:

- Time-to-interactive ≤ 3 s on mid-range device (4× CPU throttle, Fast 3G)
- Animated highlight transition between areas < 1 s (SC-006)
- All animations at 60 fps (compositor-thread CSS animations)
- Bundle size target: < 150 KB gzipped (JS + CSS combined)

**Constraints**:

- Must work fully offline after first load (FR spec assumption + PWA requirement)
- Always dark theme; no light mode (FR-016)
- Wake Lock API to prevent screen sleep during active session (FR-015)
- Zero backend infrastructure — GitHub Pages static hosting only
- No user accounts, no database, no external API calls

**Scale/Scope**: Single-user, 3 screens, 12-zone SVG, 2 modes, ~15 source files

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### Pre-Design Gates

| Principle              | Gate Check                                                                                                                                             | Status  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| I. Code Quality        | TypeScript strict mode + ESLint (zero warnings) + Prettier will be configured from project init                                                        | ✅ PASS |
| II. Test-First         | Tasks phase will sequence tests before implementation for every component and hook                                                                     | ✅ PASS |
| III. Testing Standards | Vitest ≥ 85% line / ≥ 75% branch; RTL for component integration; Playwright E2E for all P1 acceptance scenarios                                        | ✅ PASS |
| IV. UX Consistency     | CSS custom properties design token file (`tokens.css`) is the single source of truth; all colour values sourced from tokens; axe-core CI check planned | ✅ PASS |
| V. Performance         | TTI ≤ 3 s verified by Lighthouse in CI; CSS compositor animations for 60 fps; bundle < 150 KB gzipped; performance regression gate in CI               | ✅ PASS |

**Pre-design gate result: ALL PASS — proceeding to research.**

### Post-Design Gates (re-check after Phase 1)

| Principle              | Verification                                                                                                                                                                 | Status  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| I. Code Quality        | TypeScript strict mode confirmed; ESLint config defined; no TODO(debt) markers exist in design artifacts                                                                     | ✅ PASS |
| II. Test-First         | Tasks will sequence: write failing test → implement → pass                                                                                                                   | ✅ PASS |
| III. Testing Standards | Unit tests: `useSession` hook (sequence + state machine), `sequence.ts`, `modes.ts`; Integration: each screen component; E2E: US1 full sequence with Playwright `page.clock` | ✅ PASS |
| IV. UX Consistency     | Design tokens defined in `tokens.css`; WCAG AA contrast verified for all accent colours vs background (cyan 14.8:1 ✅, lime 11.2:1 ✅); axe-core in CI                       | ✅ PASS |
| V. Performance         | No external fonts (system stack only); Vite tree-shaking removes unused React/Framer Motion code; no network calls at runtime; requestAnimationFrame timer avoids drift      | ✅ PASS |

**Post-design gate result: ALL PASS — no violations to justify.**

## Project Structure

### Documentation (this feature)

```text
specs/001-tooth-fairy-app/
├── plan.md           # This file
├── research.md       # Phase 0 — technology decisions
├── data-model.md     # Phase 1 — entities and state machine
├── quickstart.md     # Phase 1 — developer setup guide
├── contracts/
│   └── ui-contracts.md  # Phase 1 — screen contracts and PWA manifest
└── tasks.md          # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
public/
└── icons/               # PWA icons: icon-192.png, icon-512.png

src/
├── components/
│   ├── DentalArch/
│   │   ├── DentalArch.tsx       # SVG arch with 12 zone paths
│   │   ├── DentalArch.module.css
│   │   └── DentalArch.test.tsx
│   ├── Timer/
│   │   ├── Timer.tsx            # Countdown display + urgent state
│   │   ├── Timer.module.css
│   │   └── Timer.test.tsx
│   ├── ModeSelector/
│   │   ├── ModeSelector.tsx     # Short/Long pill toggle
│   │   ├── ModeSelector.module.css
│   │   └── ModeSelector.test.tsx
│   └── ProgressBar/
│       ├── ProgressBar.tsx      # Session progress indicator
│       ├── ProgressBar.module.css
│       └── ProgressBar.test.tsx
├── screens/
│   ├── HomeScreen/
│   │   ├── HomeScreen.tsx
│   │   ├── HomeScreen.module.css
│   │   └── HomeScreen.test.tsx
│   ├── SessionScreen/
│   │   ├── SessionScreen.tsx
│   │   ├── SessionScreen.module.css
│   │   └── SessionScreen.test.tsx
│   └── CompletionScreen/
│       ├── CompletionScreen.tsx
│       ├── CompletionScreen.module.css
│       └── CompletionScreen.test.tsx
├── hooks/
│   ├── useSession.ts            # Session state machine + RAF timer
│   ├── useSession.test.ts
│   ├── useWakeLock.ts           # Screen Wake Lock API wrapper
│   └── useWakeLock.test.ts
├── data/
│   ├── sequence.ts              # Hardcoded 12-step BrushingArea array
│   ├── sequence.test.ts
│   ├── modes.ts                 # Short/Long SessionMode definitions
│   └── modes.test.ts
├── styles/
│   └── tokens.css               # CSS custom property design tokens
├── App.tsx                      # Root: AnimatePresence + screen routing
├── App.test.tsx
└── main.tsx                     # React entry point

tests/
└── e2e/
    ├── session-flow.spec.ts      # Full 12-step session (Playwright)
    ├── mode-selection.spec.ts    # Short/Long mode switching
    ├── pause-resume.spec.ts      # Pause, resume, stop flows
    └── offline.spec.ts           # PWA offline behaviour

index.html
vite.config.ts
vitest.config.ts
playwright.config.ts
tsconfig.json
eslint.config.js
.prettierrc
package.json
```

**Structure Decision**: Single-project PWA. No backend, no monorepo split
required. All source under `src/`; tests co-located with components (unit) and
under `tests/e2e/` (E2E). This is the simplest layout that satisfies all
requirements.

## Complexity Tracking

> No constitution violations — section left intentionally empty.

No gate violations were identified. The chosen architecture is the minimum
viable stack for the requirements: React for component isolation, Vite for
build, Workbox for PWA caching, Playwright for timer-based E2E testing. No
additional abstractions, patterns, or layers are introduced beyond what the
requirements directly demand.
