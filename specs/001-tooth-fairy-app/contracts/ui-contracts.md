# UI Contracts: Tooth Fairy — Guided Teeth Brushing App

**Phase**: 1 — Design
**Date**: 2026-05-22

These contracts define what each screen presents to the user (inputs, outputs,
and interactions). They are technology-agnostic and do not specify implementation
details such as component names or state management patterns.

---

## Screen 1: Home Screen

**Route / State trigger**: Shown when `SessionState = idle`

### Displayed Content

| Element                 | Content                               | Notes                                                                    |
| ----------------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| App title               | "Tooth Fairy"                         | Prominent; top of screen                                                 |
| Tagline                 | "Brush smarter, not harder."          | Subtitle below title                                                     |
| Mode selector           | Toggle between "Short" and "Long"     | "Short" pre-selected on first open and after any session ends            |
| Short mode label        | "Short — 4 min"                       | Shows total session time                                                 |
| Long mode label         | "Long — 6 min"                        | Shows total session time                                                 |
| Selected mode indicator | Visual highlight on the active choice | Only one mode active at a time                                           |
| Start button            | "Start"                               | Prominent CTA; tapping starts a session with the currently selected mode |

### User Interactions

| Interaction   | Trigger               | Result                                                          |
| ------------- | --------------------- | --------------------------------------------------------------- |
| Select mode   | Tap "Short" or "Long" | Selected mode changes; total time label updates                 |
| Start session | Tap Start             | Session state → `running`; screen transitions to Session Screen |

### Visual Notes

- Background: `--bg` (near-black)
- Start button: Large, rounded, filled with `--accent-cyan` glow
- Mode selector: Pill/toggle style; active pill glows with `--accent-cyan`

---

## Screen 2: Session Screen

**Route / State trigger**: Shown when `SessionState = running | paused`

### Displayed Content

| Element               | Content                                                                   | Notes                                           |
| --------------------- | ------------------------------------------------------------------------- | ----------------------------------------------- |
| Dental arch diagram   | Occlusal (top-down) SVG of both arches                                    | Full-width; always visible                      |
| Active zone highlight | The current BrushingArea zone glows with `--accent-cyan` pulse            | One zone at a time                              |
| Completed zone state  | Previously completed zones rendered in a dimmed "done" style              | Visually distinct from both active and inactive |
| Area name             | e.g. "Inner · Lower Left"                                                 | Large, centred below diagram                    |
| Step counter          | e.g. "Step 3 of 12"                                                       | Smaller text below area name                    |
| Countdown timer       | e.g. "17" (seconds remaining)                                             | Large monospaced digit display                  |
| Timer urgent state    | Timer digits change to `--timer-urgent` (red-pink) when ≤ 5 s remain      | Colour shift only; no shape change              |
| Progress indicator    | Linear or arc bar showing overall session progress (steps completed / 12) | Updates after each area completes               |
| Pause button          | "Pause"                                                                   | Visible when `state = running`                  |
| Resume button         | "Resume"                                                                  | Visible when `state = paused`; replaces Pause   |
| Stop button           | "Stop"                                                                    | Always visible during session; returns to home  |
| Paused overlay        | Subtle visual indication that the session is paused                       | e.g. dimmed diagram, "Paused" label             |

### User Interactions

| Interaction      | Trigger                        | Result                                                                                         |
| ---------------- | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Pause            | Tap Pause                      | State → `paused`; countdown freezes; Pause → Resume                                            |
| Resume           | Tap Resume                     | State → `running`; countdown continues from frozen value                                       |
| Stop             | Tap Stop                       | State → `idle`; home screen shown; session discarded                                           |
| Auto-advance     | Countdown reaches 0            | Next area highlighted; countdown resets to `mode.durationPerArea`; progress indicator advances |
| Session complete | Countdown reaches 0 on step 12 | State → `complete`; screen transitions to Completion Screen                                    |

### Automatic Behaviours

| Behaviour                | Trigger                                    | Action                                                              |
| ------------------------ | ------------------------------------------ | ------------------------------------------------------------------- |
| Pause timer              | App sent to background (visibility change) | State → `paused` automatically                                      |
| Resume timer             | App returns to foreground                  | State → `running` automatically (no user action needed)             |
| Screen wake lock         | Session starts                             | Screen wake lock acquired; released when session ends or is stopped |
| Screen wake lock release | Stop pressed or session completes          | Wake lock released                                                  |

### Animation Contracts

| Animation        | Element            | Description                                                                   |
| ---------------- | ------------------ | ----------------------------------------------------------------------------- |
| Zone pulse       | Active SVG path    | Continuous glow pulse on `--accent-cyan`; ~1.5 s period; repeats while active |
| Area transition  | Active zone change | Previous zone fades to inactive; new zone lights up; total duration < 1 s     |
| Countdown update | Timer digits       | Smooth cross-fade or flip on each second tick                                 |
| Timer urgent     | Timer display      | Colour transitions from `--text-primary` to `--timer-urgent` when ≤ 5 s       |
| Progress advance | Progress bar/arc   | Smooth fill animation when a step completes                                   |

---

## Screen 3: Completion Screen

**Route / State trigger**: Shown when `SessionState = complete`

### Displayed Content

| Element                | Content                                         | Notes                                           |
| ---------------------- | ----------------------------------------------- | ----------------------------------------------- |
| Celebratory animation  | Sparkle / confetti / neon burst                 | Full-screen; plays for ~5 s                     |
| Tooth gleam            | Animated shine effect on a tooth icon           | Indicates clean teeth                           |
| Congratulation message | e.g. "All done! Great job brushing."            | Centred; large text                             |
| Session summary        | e.g. "You brushed for 4 minutes."               | Sub-text below message                          |
| Auto-return indicator  | e.g. subtle progress ring counting down the 5 s | Optional; helps user understand the auto-return |

### Automatic Behaviours

| Behaviour           | Trigger                         | Action                                                 |
| ------------------- | ------------------------------- | ------------------------------------------------------ |
| Auto-return to home | ~5 seconds after screen appears | State → `idle`; screen transitions back to Home Screen |

### User Interactions

None required. The screen is purely celebratory and auto-dismisses.

### Visual Notes

- Dominant colour: `--accent-lime` (neon lime) for a "success" feeling distinct
  from the cyan used during brushing
- Confetti/sparkle particles: Mix of `--accent-cyan`, `--accent-violet`, and
  `--accent-lime`

---

## Screen Transition Contracts

| Transition       | From       | To         | Animation                         |
| ---------------- | ---------- | ---------- | --------------------------------- |
| Start session    | Home       | Session    | Slide up + fade in                |
| Session complete | Session    | Completion | Cross-fade with celebratory burst |
| Auto-return      | Completion | Home       | Fade out then fade in             |
| Stop session     | Session    | Home       | Slide down + fade out             |

All transitions MUST complete within 600 ms. No transition may block timer
advancement.

---

## PWA Manifest Contract

| Field              | Value                                              |
| ------------------ | -------------------------------------------------- |
| `name`             | "Tooth Fairy"                                      |
| `short_name`       | "Tooth Fairy"                                      |
| `display`          | `standalone`                                       |
| `orientation`      | `portrait`                                         |
| `theme_color`      | `#09090F`                                          |
| `background_color` | `#09090F`                                          |
| `start_url`        | `/`                                                |
| `icons`            | 192×192 and 512×512 PNG variants of the tooth icon |

---

## Offline Contract

| Scenario                  | Expected Behaviour                                                    |
| ------------------------- | --------------------------------------------------------------------- |
| First visit (online)      | App loads; service worker installs; all assets precached              |
| Subsequent visit (online) | App loads from cache; service worker checks for updates in background |
| Visit while offline       | App loads from cache; fully functional; no network requests made      |
| Update available          | Service worker notifies (or silently updates on next launch)          |
