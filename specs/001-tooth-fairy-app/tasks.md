---
description: 'Task list for Tooth Fairy — Guided Teeth Brushing App'
---

# Tasks: Tooth Fairy — Guided Teeth Brushing App

**Input**: Design documents from `specs/001-tooth-fairy-app/`

**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ui-contracts.md ✅ quickstart.md ✅

**Tests**: Tests are REQUIRED per the Test-First constitution principle. All test tasks appear BEFORE their corresponding implementation tasks.

**Organization**: Tasks are grouped by user story. US1 (guided session) is the complete MVP.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (touches different files, no dependency on an incomplete sibling task)
- **[Story]**: Which user story ([US1]–[US4]); omitted in Setup and Foundational phases

---

## Phase 1: Setup

**Purpose**: Initialize the project, toolchain, and shared infrastructure. Nothing in this phase is user-story-specific.

- [x] T001 Initialize React + TypeScript project in /workspace with `npm create vite@latest . -- --template react-ts` (clears default src/ stub files afterward)
- [x] T002 Install all dependencies: `npm install react react-dom framer-motion` and `npm install -D @types/react @types/react-dom vite-plugin-pwa workbox-window vitest @vitest/coverage-v8 @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom @playwright/test eslint typescript-eslint eslint-plugin-react-hooks prettier gh-pages`
- [x] T003 [P] Configure TypeScript in tsconfig.json: strict mode, target ES2020, lib [ES2020, DOM, DOM.Iterable], moduleResolution bundler, paths alias `@/*` → `src/*`
- [x] T004 [P] Configure ESLint 9 in eslint.config.js: typescript-eslint recommended, react-hooks rules, no-console warn, no-unused-vars error; add .prettierrc (singleQuote, semi false, printWidth 100, trailingComma es5)
- [x] T005 [P] Configure Vitest in vitest.config.ts: environment jsdom, globals true, setupFiles `src/setupTests.ts`, coverage provider v8, thresholds lines≥85 branches≥75, include `src/**/*.test.{ts,tsx}`
- [x] T006 [P] Configure Playwright in playwright.config.ts: testDir `tests/e2e`, use chromium only, webServer `npm run dev` on port 5173, baseURL `http://localhost:5173`
- [x] T007 [P] Configure Vite in vite.config.ts: base `./` (relative paths for GitHub Pages), react() plugin, VitePWA plugin stub (manifest placeholder, workbox generateSW strategy)
- [x] T008 [P] Create index.html: viewport meta, theme-color `#09090F`, apple-mobile-web-app-capable, apple-mobile-web-app-status-bar-style black-translucent, title "Tooth Fairy", `<div id="root">`
- [x] T009 [P] Create src/styles/tokens.css with all CSS custom property design tokens: `--bg #09090F`, `--surface #131320`, `--border #2A2A4A`, `--accent-cyan #00E5FF`, `--accent-violet #9D4EFF`, `--accent-lime #39FF14`, `--tooth-inactive #1E1E36`, `--tooth-done #1A3020`, `--tooth-glow rgba(0,229,255,0.35)`, `--text-primary #F0F0FF`, `--text-secondary #7070A0`, `--timer-urgent #FF4B6E`; add global reset (box-sizing, margin 0, color-scheme dark, background-color var(--bg))
- [x] T010 Create src/setupTests.ts importing `@testing-library/jest-dom`; create src/main.tsx mounting `<App />` into `#root` with `import './styles/tokens.css'`

**Checkpoint**: Project initializes (`npm run dev` serves a blank page), linting passes, Vitest runs, Playwright config valid.

---

## Phase 2: Foundational

**Purpose**: Core TypeScript types and hardcoded data that every screen and hook depends on. MUST be complete before any user story work begins.

**⚠️ CRITICAL**: All user story phases depend on T013–T016.

- [x] T011 [P] Write failing tests for src/data/modes.ts in src/data/modes.test.ts: MODES array has exactly 2 entries; short has durationPerArea=20/totalDuration=240/isDefault=true; long has durationPerArea=30/totalDuration=360/isDefault=false; DEFAULT_MODE === MODES[0]
- [x] T012 [P] Write failing tests for src/data/sequence.ts in src/data/sequence.test.ts: BRUSHING_SEQUENCE has exactly 12 items; step values are 1–12 (no gaps); first 4 steps are side='inner', next 4 'front', last 4 'back'; within each side group quadrant order is lower-left/lower-right/upper-right/upper-left; each item has non-empty id/label/svgPathId
- [x] T013 Create src/types.ts defining all TypeScript interfaces: `Quadrant` (union type), `Side` (union type), `BrushingArea` (id, step, quadrant, side, label, svgPathId), `SessionMode` (id, label, durationPerArea, totalDuration, totalLabel, isDefault), `SessionState` (union type idle/running/paused/complete), `BrushingSession` (mode, currentStep, elapsedInArea, remainingInArea, state, completedSteps)
- [x] T014 [P] Implement src/data/modes.ts making modes.test.ts pass: export `MODES: SessionMode[]` array and `DEFAULT_MODE` constant (imports types from src/types.ts)
- [x] T015 [P] Implement src/data/sequence.ts making sequence.test.ts pass: export `BRUSHING_SEQUENCE: BrushingArea[]` with all 12 entries in exact prescribed order; svgPathId follows pattern `zone-{side}-{quadrant}` e.g. `zone-inner-lower-left`

**Checkpoint**: `npm test` passes for modes.test.ts and sequence.test.ts. Foundation ready — user story work can begin.

---

## Phase 3: User Story 1 — Complete a Guided Brushing Session (Priority: P1) 🎯 MVP

**Goal**: A user can press Start, follow all 12 highlighted brushing areas (with the default Short mode), and reach a completion screen. This is the complete MVP — independently usable with no other user stories present.

**Independent Test**: `npm run dev` → press Start → watch the dental arch cycle through all 12 areas automatically (20 s each with default mode) → completion screen appears after step 12.

### Tests for User Story 1 (REQUIRED — Test-First) ✅

> **CONSTITUTION: Write these tests FIRST, confirm they FAIL, then implement (Red-Green-Refactor)**

- [x] T016 [US1] Write failing tests for useSession hook in src/hooks/useSession.test.ts: initial state is idle; `start(shortMode)` transitions to running with currentStep=1; `tick(20)` (advance 20 s) advances to step 2; after 12 ticks state becomes complete; remainingInArea counts down correctly; completedSteps accumulates
- [x] T017 [P] [US1] Write failing tests for useWakeLock hook in src/hooks/useWakeLock.test.ts: calls `navigator.wakeLock.request('screen')` when `active=true`; calls `release()` when `active=false`; does not throw when `navigator.wakeLock` is undefined
- [x] T018 [P] [US1] Write failing tests for DentalArch component in src/components/DentalArch/DentalArch.test.tsx: renders an SVG element; renders exactly 12 `<path>` elements with data-zone-id attributes; active zone path has class `active`; completed zone paths have class `completed`; inactive zones have class `inactive`
- [x] T019 [P] [US1] Write failing tests for Timer component in src/components/Timer/Timer.test.tsx: displays the `seconds` prop as a whole number; applies CSS class `urgent` when seconds ≤ 5; does not apply `urgent` when seconds > 5
- [x] T020 [P] [US1] Write failing tests for ProgressBar component in src/components/ProgressBar/ProgressBar.test.tsx: renders a progress element; `aria-valuenow` equals `completedSteps`; `aria-valuemax` equals 12; width style reflects completed/12 ratio
- [x] T021 [P] [US1] Write failing tests for HomeScreen in src/screens/HomeScreen/HomeScreen.test.tsx: renders "Tooth Fairy" heading; renders Start button; clicking Start calls `onStart` with the default SessionMode (Short)
- [x] T022 [P] [US1] Write failing tests for SessionScreen in src/screens/SessionScreen/SessionScreen.test.tsx: renders DentalArch with correct activeZone; renders area label text (e.g. "Inner · Lower Left"); renders "Step 1 of 12"; renders Timer with correct seconds prop; renders ProgressBar
- [x] T023 [P] [US1] Write failing tests for CompletionScreen in src/screens/CompletionScreen/CompletionScreen.test.tsx: renders congratulations heading; renders session duration summary text; calls `onComplete` callback after ~5000 ms (use vi.useFakeTimers)
- [x] T024 [US1] Write E2E test for full 12-step session in tests/e2e/session-flow.spec.ts: install `page.clock`, navigate to app, click Start, fastForward 240 000 ms (12 × 20 s), assert completion screen visible, assert area name cycled through all 12 per spec sequence; verify step counter reaches "Step 12 of 12"

### Implementation for User Story 1

- [x] T025 [US1] Implement useSession hook in src/hooks/useSession.ts: exports `useSession()` returning session state + `start(mode)` action; uses `requestAnimationFrame` loop to advance `elapsedInArea`; auto-advances to next step when elapsed ≥ durationPerArea; sets state to `complete` after step 12; when state transitions to `complete`, schedules `setTimeout(() => setState('idle'), 5000)` internally so the auto-return to Home requires no external callback; pauses RAF loop when `document.visibilityState === 'hidden'`; adds `visibilitychange` listener to resume RAF loop when `document.visibilityState === 'visible'` and current state is `running` (both directions of the edge case)
- [x] T026 [P] [US1] Implement useWakeLock hook in src/hooks/useWakeLock.ts: accepts `active: boolean`; acquires `navigator.wakeLock.request('screen')` when active becomes true; releases on active=false or component unmount; silently no-ops if API unavailable
- [x] T027 [P] [US1] Implement DentalArch component in src/components/DentalArch/DentalArch.tsx: inline SVG viewBox="0 0 320 320"; upper arch (top semicircle) split into UL+UR quadrants × 3 radial rings (outer=Front r140, middle=Inner r100, inner=Back r60); lower arch (bottom semicircle) split into LL+LR × same 3 rings; each of 12 `<path>` elements has `data-zone-id={svgPathId}` and CSS class driven by `activeZoneId` and `completedZoneIds` props; create DentalArch.module.css with `.inactive`, `.active`, `.completed` classes (colours from tokens)
- [x] T028 [P] [US1] Implement Timer component in src/components/Timer/Timer.tsx: accepts `seconds: number`; renders large monospaced display; applies `.urgent` CSS class when seconds ≤ 5; create Timer.module.css with tabular-nums font-variant, large font size, colour from `--text-primary` (normal) / `--timer-urgent` (urgent)
- [x] T029 [P] [US1] Implement ProgressBar component in src/components/ProgressBar/ProgressBar.tsx: accepts `completedSteps: number` (0–12); renders a `<div role="progressbar">` with aria-valuenow/valuemax; inner fill div width = `(completedSteps/12)*100%`; create ProgressBar.module.css using `--accent-cyan` fill on `--surface` track
- [x] T030 [US1] Implement SessionScreen in src/screens/SessionScreen/SessionScreen.tsx: accepts session state props (currentArea, completedSteps, remainingSeconds, sessionState); renders DentalArch + area label + step counter + Timer + ProgressBar; create SessionScreen.module.css with dark layout, centred content
- [x] T031 [US1] Implement CompletionScreen in src/screens/CompletionScreen/CompletionScreen.tsx: accepts `sessionMode` prop only (no `onComplete` callback — auto-return is handled inside useSession); renders heading "All done! Great job brushing."; renders "You brushed for {totalLabel}."; renders a 5-second countdown ring indicator so the user can see the pending auto-return; create CompletionScreen.module.css with `--accent-lime` dominant colour
- [x] T032 [US1] Implement HomeScreen in src/screens/HomeScreen/HomeScreen.tsx: accepts `onStart: (mode: SessionMode) => void`; renders app title, tagline, Start button; uses `DEFAULT_MODE` (Short) as hardcoded mode for now (mode selector added in US2); create HomeScreen.module.css with centred dark layout, Start button styled with `--accent-cyan`
- [x] T033 [US1] Implement src/App.tsx: call `useSession()`; render `<AnimatePresence mode="wait">` switching between HomeScreen/SessionScreen/CompletionScreen based on `session.state`; pass `session.start` to HomeScreen onStart; pass `session.mode` to CompletionScreen (no onComplete callback — useSession drives the complete→idle transition internally); wire `useWakeLock(session.state === 'running')`
- [x] T034 [US1] Write integration tests for App.tsx in src/App.test.tsx: render App, click Start, assert SessionScreen visible; simulate session complete state, assert CompletionScreen visible; simulate onComplete, assert HomeScreen visible

**Checkpoint**: US1 fully functional and independently testable. `npm test` passes. `npm run test:e2e` session-flow passes. `npm run dev` shows a working brushing guide.

---

## Phase 4: User Story 2 — Choose Session Length (Priority: P2)

**Goal**: User can select Short (4 min) or Long (6 min) mode before starting. Extends the already-working US1 MVP.

**Independent Test**: Open the app, tap Long, press Start — confirm each area countdown is 30 s (total session 6 min).

### Tests for User Story 2 (REQUIRED — Test-First) ✅

> **CONSTITUTION: Write these tests FIRST, confirm they FAIL, then implement (Red-Green-Refactor)**

- [x] T035 [P] [US2] Write failing tests for ModeSelector component in src/components/ModeSelector/ModeSelector.test.tsx: renders both Short and Long options; selected mode has aria-pressed=true; clicking inactive option calls `onChange` with that mode's id; displays total time label for each option
- [x] T036 [P] [US2] Update HomeScreen tests in src/screens/HomeScreen/HomeScreen.test.tsx: renders ModeSelector; clicking Long then Start calls onStart with Long mode; default selected is Short
- [x] T037 [US2] Write E2E test for mode selection in tests/e2e/mode-selection.spec.ts: click Long mode, Start, fastForward 30 000 ms, assert step 2 is now active (proves 30 s per area); click Short mode, Start, fastForward 20 000 ms, assert step 2 active

### Implementation for User Story 2

- [x] T038 [P] [US2] Implement ModeSelector component in src/components/ModeSelector/ModeSelector.tsx: accepts `modes: SessionMode[]`, `selected: SessionMode`, `onChange: (mode: SessionMode) => void`; renders pill toggle buttons with `aria-pressed`; displays `mode.label` and `mode.totalLabel`; create ModeSelector.module.css with pill style, active glow using `--accent-cyan`
- [x] T039 [US2] Update HomeScreen in src/screens/HomeScreen/HomeScreen.tsx: add `useState(DEFAULT_MODE)` for selected mode; render `<ModeSelector>` above Start button; pass selected mode to `onStart`

**Checkpoint**: US2 independently testable. Mode selection changes session duration. All existing US1 tests still pass.

---

## Phase 5: User Story 3 — Motivating Visual Experience (Priority: P3)

**Goal**: The app looks premium and gimmicky — neon glow animations, cinematic screen transitions, celebratory completion. Enhances the working US1+US2 foundation.

**Independent Test**: Open the app in dark — the active arch zone visibly pulses/glows, screen transitions animate smoothly, and the completion screen feels celebratory.

### Tests for User Story 3 (REQUIRED — Test-First) ✅

> **CONSTITUTION: Write these tests FIRST, confirm they FAIL, then implement (Red-Green-Refactor)**

- [x] T040 [P] [US3] Update DentalArch tests in src/components/DentalArch/DentalArch.test.tsx: active path has `data-pulse="true"` attribute (hook for CSS animation targeting); completed paths have `data-done="true"`
- [x] T041 [P] [US3] Update Timer tests in src/components/Timer/Timer.test.tsx: urgent state test already exists from T019; add test that non-urgent countdown does NOT have urgent class (regression)
- [x] T042 [P] [US3] Update CompletionScreen tests in src/screens/CompletionScreen/CompletionScreen.test.tsx: confetti container element with `data-testid="confetti"` is present in the DOM on render
- [x] T043 [US3] Update App tests in src/App.test.tsx: screen transition renders `motion.div` wrappers (check for Framer Motion `data-framer-motion` attribute or test that screens unmount/mount with animation)

### Implementation for User Story 3

- [x] T044 [P] [US3] Add neon pulse `@keyframes zone-pulse` to DentalArch.module.css: `.active` zone applies `filter: drop-shadow(0 0 8px var(--accent-cyan)) drop-shadow(0 0 20px var(--tooth-glow))` animated via `animation: zone-pulse 1.5s ease-in-out infinite`; add `data-pulse` attribute to active path in DentalArch.tsx
- [x] T045 [P] [US3] Add completed zone styling to DentalArch.module.css: `.completed` uses `fill: var(--tooth-done)` with subtle `opacity: 0.8`; add area transition CSS — when zone class changes apply `transition: fill 0.4s ease, opacity 0.4s ease`
- [x] T046 [P] [US3] Add urgent animation to Timer.module.css: `.urgent` class applies `color: var(--timer-urgent)` with `@keyframes urgent-pulse` (scale 1.0 ↔ 1.08, 0.5 s period) and `transition: color 0.3s ease`
- [x] T047 [US3] Add Framer Motion screen transitions to src/App.tsx: wrap each screen in `<motion.div key={state} initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} transition={{duration:0.35}}`; `<AnimatePresence mode="wait">` already present from T033
- [x] T048 [P] [US3] Implement confetti/sparkle animation in CompletionScreen: add `<div data-testid="confetti" className={styles.confetti}>` containing 30 `<span>` particles; `@keyframes particle-burst` in CompletionScreen.module.css scatters particles outward with random rotation using CSS custom properties `--tx`, `--ty`; particles use mix of `--accent-cyan`, `--accent-violet`, `--accent-lime` colours
- [x] T049 [P] [US3] Add paused overlay to SessionScreen.tsx: when `sessionState === 'paused'` apply `.paused` CSS modifier class to arch container; `.paused` in SessionScreen.module.css reduces `opacity: 0.45` and shows an absolute-positioned "Paused" label over the diagram
- [x] T050 [P] [US3] Polish HomeScreen visual in HomeScreen.module.css: Start button `@keyframes cta-glow` (box-shadow `--accent-cyan` 0→16px→0, 2.5 s infinite); app title gradient text via `background: linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))` + `background-clip: text; -webkit-text-fill-color: transparent`
- [x] T051 [P] [US3] Polish ProgressBar visual in ProgressBar.module.css: fill uses `background: linear-gradient(90deg, var(--accent-violet), var(--accent-cyan))`; `transition: width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)` (spring overshoot)

**Checkpoint**: US3 independently reviewable. Visual inspection confirms premium dark aesthetic with neon animations. All prior tests still pass.

---

## Phase 6: User Story 4 — Pause, Resume, and Stop a Session (Priority: P4)

**Goal**: User can interrupt a session, freeze the countdown, then resume or discard. Background-pause (from spec edge case) is already in useSession from T025; this phase exposes the manual controls.

**Independent Test**: Start session → Pause at 12 s remaining → wait 5 s → Resume → confirm countdown continues from 12 (not 20).

### Tests for User Story 4 (REQUIRED — Test-First) ✅

> **CONSTITUTION: Write these tests FIRST, confirm they FAIL, then implement (Red-Green-Refactor)**

- [x] T052 [US4] Update useSession tests in src/hooks/useSession.test.ts: `pause()` transitions state to paused and freezes remainingInArea; subsequent ticks do not decrement remaining while paused; `resume()` transitions back to running; `stop()` resets state to idle and clears completedSteps
- [x] T053 [P] [US4] Update SessionScreen tests in src/screens/SessionScreen/SessionScreen.test.tsx: Pause button renders when state=running; Resume button renders when state=paused; Stop button always renders; clicking Pause calls onPause; clicking Resume calls onResume; clicking Stop calls onStop
- [x] T054 [US4] Write E2E test in tests/e2e/pause-resume.spec.ts: start session, advance 8 s (clock.tick 8000), click Pause, advance 10 s (verify step has not changed and remaining ≈ 12 s), click Resume, advance 12 s, verify step has advanced to 2; click Stop, verify home screen is shown

### Implementation for User Story 4

- [x] T055 [US4] Update useSession hook in src/hooks/useSession.ts: expose `pause()` action (state → paused, cancel RAF), `resume()` action (state → running, restart RAF from current remaining), `stop()` action (state → idle, clear all session state, release RAF)
- [x] T056 [US4] Add Pause/Resume/Stop controls to SessionScreen.tsx: render `<button onClick={onPause}>Pause</button>` when state=running; `<button onClick={onResume}>Resume</button>` when state=paused; `<button onClick={onStop}>Stop</button>` always; style in SessionScreen.module.css (Stop: ghost/outline style, Pause/Resume: filled `--accent-cyan`)
- [x] T057 [US4] Wire pause/resume/stop from useSession to SessionScreen via App.tsx: pass `session.pause`, `session.resume`, `session.stop` as props to SessionScreen

**Checkpoint**: US4 independently testable. Pause freezes timer. Resume continues. Stop returns home. All prior tests still pass.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: PWA offline capability, CI/CD pipeline, accessibility audit, performance validation.

- [x] T058 [P] Configure vite-plugin-pwa fully in vite.config.ts: manifest with name "Tooth Fairy", short_name "Tooth Fairy", theme_color "#09090F", background_color "#09090F", display "standalone", orientation "portrait", start_url "./", icons array (192×192 and 512×512); workbox `globPatterns: ['**/*.{js,css,html,ico,png,svg}']`, `runtimeCaching: []` (all static, no runtime calls)
- [x] T059 [P] Generate PWA icons in public/icons/: create icon-192.png and icon-512.png (tooth emoji or simple SVG tooth rendered to PNG via a small Python script at scripts/gen-icons.py using the stdlib `html.parser` or the `cairosvg` / pillow approach — or provide placeholder PNGs; document icon generation in quickstart.md)
- [x] T060 Write E2E offline test in tests/e2e/offline.spec.ts: load app, wait for service worker registration (`page.waitForEvent`), call `context.setOffline(true)`, reload page, assert app title "Tooth Fairy" visible (proves cache-first load works offline)
- [x] T061 [P] Create GitHub Actions CI workflow in .github/workflows/ci.yml: trigger on push/PR to any branch; jobs: install (`npm ci`), lint (`npm run lint`), test with coverage (`npm run test:coverage`), build (`npm run build`), e2e (`npm run test:e2e`); include `@axe-core/playwright` scan in e2e job — any axe violations must fail the CI run; cache node_modules by package-lock.json hash
- [x] T062 [P] Create GitHub Actions deploy workflow in .github/workflows/deploy.yml: trigger on push to main only; depends on CI job passing; run `npm run build` then deploy `dist/` to `gh-pages` branch via `actions/deploy-pages` or `peaceiris/actions-gh-pages`
- [x] T063 [P] Verify and finalize npm scripts in package.json: `dev`, `build`, `preview`, `test`, `test:watch`, `test:coverage`, `test:e2e`, `lint`, `lint:fix`, `format`, `format:check`, `deploy` (gh-pages -d dist)
- [x] T064 [P] Add axe-core accessibility scan to session-flow.spec.ts in tests/e2e/: install `@axe-core/playwright`; after each screen renders call `new AxeBuilder({page}).analyze()` and assert `violations` is empty; covers HomeScreen, SessionScreen, and CompletionScreen
- [x] T065 Run full test suite and enforce coverage gate: `npm run test:coverage`; confirm output shows lines ≥ 85% and branches ≥ 75% for all src/ files; fix any gaps identified
- [x] T066 Run ESLint with zero-warning policy: `npm run lint`; resolve all warnings and errors in src/; no `// eslint-disable` comments without a `TODO(debt):` justification comment
- [x] T067 [P] Add Lighthouse CI step to .github/workflows/ci.yml: install `@lhci/cli`; add `lhci autorun` step after the build job; create `lighthouserc.json` asserting `performance` category score ≥ 0.9 (covers TTI ≤ 3000 ms) and total bundle size ≤ 153600 bytes; serve the built `dist/` with a local static server during the run

**Checkpoint**: App builds successfully, all tests pass, coverage thresholds met, lint clean, PWA installs offline, CI/CD workflows valid.

---

## Dependencies

```
Phase 1 (Setup)
  └─► Phase 2 (Foundational: T011–T015)
        └─► Phase 3 (US1) — MVP complete here
              ├─► Phase 4 (US2) — mode selector extends US1
              ├─► Phase 5 (US3) — visual polish extends US1+US2
              └─► Phase 6 (US4) — pause/resume extends US1
                        All phases
                          └─► Phase 7 (Polish)
```

Within each phase, tasks marked **[P]** can run in parallel because they target
separate files and have no dependency on an incomplete sibling task.

---

## Parallel Execution Examples

**Phase 1 parallelisable block** (after T001+T002 complete):

> T003, T004, T005, T006, T007, T008, T009 — all independent config/setup files

**Phase 2 parallelisable block** (after T013 complete):

> T014 (modes.ts) + T015 (sequence.ts) — separate data files

**Phase 3 test-writing block** (after T015 complete):

> T017, T018, T019, T020, T021, T022, T023 — all different test files, write in parallel

**Phase 3 implementation block** (after all Phase 3 tests written):

> T026, T027, T028, T029 — separate component files, implement in parallel

**Phase 7 block** (after all story phases complete):

> T058, T059, T061, T062, T063, T064, T067 — separate config/workflow files

---

## Implementation Strategy

**MVP scope** = Phase 1 + Phase 2 + Phase 3 (US1 only)

This delivers a fully working brushing guide app with the default Short mode,
all 12 animated zones, and the completion screen. It can be deployed to GitHub
Pages and used on a real phone after Phase 3.

**Incremental delivery order**:

1. Phase 3 — working MVP (default mode only)
2. Phase 4 — add mode selection
3. Phase 5 — add premium visual polish
4. Phase 6 — add pause/resume/stop
5. Phase 7 — add PWA offline, CI/CD, accessibility

Each phase produces a deployable, testable increment.

---

## Summary

| Phase                 | Story | Tasks          | Parallelisable                  |
| --------------------- | ----- | -------------- | ------------------------------- |
| 1 — Setup             | —     | T001–T010 (10) | T003–T009 (7)                   |
| 2 — Foundational      | —     | T011–T015 (5)  | T011, T012, T014, T015 (4)      |
| 3 — Guided Session    | US1   | T016–T034 (19) | T017–T023, T026–T029 (11)       |
| 4 — Mode Selection    | US2   | T035–T039 (5)  | T035, T036, T038 (3)            |
| 5 — Visual Experience | US3   | T040–T051 (12) | T040–T042, T044–T051 (10)       |
| 6 — Pause/Resume/Stop | US4   | T052–T057 (6)  | T053 (1)                        |
| 7 — Polish & CI/CD    | —     | T058–T067 (10) | T058, T059, T061–T064, T067 (7) |
| **Total**             |       | **67 tasks**   | **43 parallelisable**           |

**Suggested MVP commit point**: After T034 — app is fully functional with Short mode on real devices.
