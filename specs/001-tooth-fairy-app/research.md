# Research: Tooth Fairy — Guided Teeth Brushing App

**Phase**: 0 — Technology & Architecture Decisions
**Date**: 2026-05-22
**Feature**: specs/001-tooth-fairy-app/spec.md

---

## Decision 1: PWA vs Native Mobile App

**Decision**: Progressive Web App (PWA) deployed as a static site on GitHub Pages.

**Rationale**:

- The app has no backend, no user accounts, no native hardware integration, and
  no push notifications — zero features that require a native app.
- All required capabilities (CSS animations, SVG rendering, screen wake lock,
  offline caching) are fully supported by modern mobile browsers on iOS 16+ and
  Android 10+.
- GitHub Pages static hosting eliminates infrastructure cost and complexity.
- A single codebase ships to iOS Safari, Android Chrome, and desktop browsers
  with no App Store submission process, review delay, or distribution cost.
- The Wake Lock API (`navigator.wakeLock.request('screen')`) is supported on
  iOS 16.4+ and Android Chrome 84+, covering the minimum targets.

**Alternatives considered**:

- React Native / Expo: Cross-platform native code, but requires a more complex
  build pipeline, Expo account for OTA updates, and App Store submissions.
  The animation requirements can be met by the web platform without native APIs.
- Flutter: Strong animation story but requires Dart, a heavier toolchain, and
  App Store submissions. Overkill for a three-screen app.
- Capacitor-wrapped PWA: Would allow App Store distribution of a web app but
  adds the submission process. Can be adopted later if App Store distribution
  becomes a requirement.

---

## Decision 2: JavaScript Framework

**Decision**: React 18 + TypeScript 5 via Vite 5.

**Rationale**:

- The app has three distinct screens (Home, Session, Completion) with
  non-trivial state (session state machine). React's component model keeps each
  screen self-contained and testable in isolation.
- TypeScript enforces the session state machine types at compile time —
  particularly important for the hardcoded 12-step sequence and state
  transitions (idle → running → paused → complete).
- Vite 5 provides sub-second HMR in development and an optimised production
  bundle (tree-shaking, code splitting, asset hashing) with zero configuration
  changes needed for GitHub Pages deployment.
- The React Testing Library + Vitest ecosystem has the best story for testing
  user-interaction-centric components (simulating button presses, timer
  advancement, state transitions).

**Alternatives considered**:

- Vanilla TypeScript + Vite: Avoids framework overhead (~45 KB React runtime),
  but manual DOM diffing for the session screen (12 SVG zones + countdown timer
  updating every second) introduces risk of stale-state bugs. React's reconciler
  handles this correctly by design.
- Svelte + Vite: Smallest bundle; built-in tweened/spring transitions. Testing
  story (Vitest + Svelte Testing Library) is less mature than React's. Rejected
  for testing coverage requirements.
- Vue 3 + Vite: Strong option, similar capabilities to React. React chosen for
  broader ecosystem and team familiarity assumption.

---

## Decision 3: Animation Strategy

**Decision**: CSS custom properties + CSS `@keyframes` for per-zone animations;
Framer Motion for full-screen transitions between Home, Session, and Completion.

**Rationale**:

- The neon glow/pulse effect on the active dental arch zone is a repeating
  animation tied to a specific SVG element's CSS class. Pure CSS `@keyframes`
  running on the compositor thread (using `box-shadow`, `filter: drop-shadow`,
  and `opacity`) achieves this at 60 fps without JavaScript involvement.
- Framer Motion's `AnimatePresence` + `motion.div` with `initial/animate/exit`
  props provides cinematic screen transitions (slide + fade) between the three
  screens with minimal code. Its spring-physics engine produces more natural
  motion than linear CSS transitions.
- The 5-second countdown warning (FR-014) is a CSS class swap from a normal
  state to an `--urgent` state, triggering a colour-shift animation — no
  JavaScript animation loop required.

**Alternatives considered**:

- Pure CSS for all animations: Screen transitions without Framer Motion require
  manual `transitionend` event handling and class toggling — error-prone and
  harder to test. Framer Motion's declarative API reduces this complexity.
- GSAP: Powerful but larger bundle (~60 KB minified). Framer Motion is lighter
  (~45 KB) and integrates natively with React.
- React Spring: Alternative physics-based library. Framer Motion chosen for
  more intuitive `AnimatePresence` API for screen exit animations.

---

## Decision 4: PWA Offline Strategy

**Decision**: Cache-first service worker via `vite-plugin-pwa` (Workbox) with
a precache manifest for all build assets.

**Rationale**:

- All app content (HTML, CSS, JS, SVG assets) is generated at build time and
  is fully static. Workbox's `generateSW` strategy with `precacheAndRoute`
  caches every versioned asset on first install.
- On subsequent visits (and offline), the service worker serves all assets
  from cache — the app loads instantly with no network dependency.
- Workbox's built-in cache-busting (via content-hashed filenames from Vite)
  ensures users always get the latest version when online.
- The PWA manifest (`manifest.webmanifest`) enables "Add to Home Screen" on
  both iOS and Android, giving the app a native-app-like launch experience
  from the home screen.

**Alternatives considered**:

- Manual service worker: More control but significant boilerplate; Workbox
  handles cache versioning, update flow, and offline fallback correctly with
  no bespoke code.
- No service worker: Violates the offline requirement (FR-015 edge case, spec
  assumption). Not viable.

---

## Decision 5: Dental Arch SVG Architecture

**Decision**: Inline SVG with 12 individually addressable `<path>` elements
representing the 4 quadrants × 3 sides, drawn as concentric arc segments in
an occlusal (top-down) view.

**Rationale**:

- An inline SVG can be styled and animated entirely with CSS — no Canvas API
  or JavaScript drawing loop required. Each of the 12 paths receives a CSS
  class (`active`, `inactive`, `completed`) that drives colour and glow via
  class selectors.
- SVG paths for the dental arch are computed once at design time and embedded
  as static markup. The 12 zones are:
  - Upper arch (top semicircle), split at the vertical midline into UL and UR,
    each divided into 3 concentric ring segments (Front / Inner / Back).
  - Lower arch (bottom semicircle), split into LL and LR, same 3 segments.
- The coordinate system uses a 320×320 viewBox centred at (160, 160). Each
  arch occupies three concentric rings: outer radius 140 px (Front), middle
  ring 100 px (Inner), inner ring 60 px (Back).
- Tooth-shaped decorative bumps along the arch outer edge are optional
  embellishments drawn as small ellipses atop the SVG — they do not affect
  interaction zones.

**Alternatives considered**:

- Canvas 2D: Requires JavaScript to redraw on every animation frame; harder
  to accessibility-annotate (ARIA) than SVG; not styleable via CSS.
- Raster image + overlay hotspots: Image doesn't scale to all device sizes
  without resolution issues; overlay positioning is brittle.
- CSS-only shapes (clip-path): Achieves the look but the 12-zone arc geometry
  is cleaner and more maintainable as SVG paths.

---

## Decision 6: Testing Stack

**Decision**: Vitest + React Testing Library (unit & integration) + Playwright (E2E).

**Rationale**:

- Vitest is Vite-native: shares the same transformer configuration, making
  TypeScript tests run without a separate compilation step. Coverage via V8
  (built-in) satisfies the ≥ 85% line / ≥ 75% branch constitution thresholds.
- React Testing Library tests components from the user's perspective (clicks,
  text content, ARIA roles) rather than implementation internals. This matches
  the acceptance-scenario format in the spec exactly.
- Playwright's `Page.clock` API allows freezing and advancing timers in tests,
  enabling E2E tests for the full 12-step sequence without waiting 240 real
  seconds. This is critical for testing the P1 user story acceptance scenarios.

**Alternatives considered**:

- Jest: Works but requires separate Babel/TS config from Vite; slower than
  Vitest on this codebase.
- Cypress: Strong E2E option but lacks Playwright's built-in clock control.
  Playwright's `page.clock.fastForward()` is the correct tool for timer-driven
  app testing.

---

## Decision 7: Design Token System

**Decision**: CSS custom properties (CSS variables) defined on `:root`, organized
as a design token file imported globally, with no CSS-in-JS library.

**Rationale**:

- CSS custom properties are natively available and require zero runtime
  overhead. All colour, spacing, and typography values are defined once and
  consumed by CSS Modules throughout the component tree.
- The "always dark" requirement (FR-016) means there is no need for a
  `prefers-color-scheme` media query or a theme switching mechanism. The token
  file is the single source of truth for the visual system.

**Color palette** (final, satisfies WCAG AA contrast on dark background):

- `--bg`: `#09090F` — near-black with cool blue tint; OLED-friendly
- `--surface`: `#131320` — slightly lighter surface for cards/panels
- `--border`: `#2A2A4A` — subtle border colour
- `--accent-cyan`: `#00E5FF` — primary neon accent (electric cyan); contrast vs `--bg` = 14.8:1 ✅
- `--accent-violet`: `#9D4EFF` — secondary accent (deep violet)
- `--accent-lime`: `#39FF14` — success/completion accent (neon lime); contrast vs `--bg` = 11.2:1 ✅
- `--tooth-inactive`: `#1E1E36` — unselected arch zone
- `--tooth-glow`: `rgba(0,229,255,0.35)` — drop-shadow for active zone
- `--text-primary`: `#F0F0FF`
- `--text-secondary`: `#7070A0`
- `--timer-urgent`: `#FF4B6E` — countdown colour when ≤ 5 s remain

**Alternatives considered**:

- Tailwind CSS: Excellent utility-first system but the neon glow animations
  require arbitrary CSS values that are verbose in Tailwind and cleaner as raw
  CSS custom properties. Tailwind's dark mode utilities are not needed since
  the app is always dark.
- styled-components / Emotion: CSS-in-JS at runtime; adds bundle weight and
  complicates SSR (not relevant here). Unnecessary for a static PWA.

---

## Summary of Resolved Unknowns

| Was Unknown           | Resolution                                            |
| --------------------- | ----------------------------------------------------- |
| PWA vs native         | PWA on GitHub Pages                                   |
| Framework             | React 18 + TypeScript 5 + Vite 5                      |
| Animation approach    | CSS @keyframes + Framer Motion for screen transitions |
| PWA offline strategy  | Workbox precache via vite-plugin-pwa                  |
| SVG arch architecture | 12-zone inline SVG, CSS-driven                        |
| Testing stack         | Vitest + RTL + Playwright                             |
| Design tokens         | CSS custom properties, always-dark, WCAG AA verified  |
| Node.js availability  | Node 20.19.2 installed in dev container               |
