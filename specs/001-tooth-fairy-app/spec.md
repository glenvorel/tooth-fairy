# Feature Specification: Tooth Fairy — Guided Teeth Brushing App

**Feature Branch**: `001-tooth-fairy-app`

**Created**: 2026-05-22

**Status**: Draft

## Clarifications

### Session 2026-05-22

- Q: What perspective/orientation is used for the teeth diagram? → A: Dental arch (occlusal) view — top-down curved arch showing upper and lower jaw as seen from above (dentist's perspective); quadrant boundaries are the natural midlines.
- Q: What does the user do after the completion screen? → A: Auto-return — the completion screen displays its celebratory animation for approximately 5 seconds then automatically navigates back to the home screen; no user action is required.
- Q: What visual theme and color direction should the app use? → A: Dark premium — near-black background with bright neon or jewel-tone highlight accents (e.g., electric blue, cyan, or lime); high-contrast, OLED-friendly, sleek and dramatic.
- Q: What are the minimum supported OS versions? → A: iOS 16+ and Android 10+ (API level 29+).
- Q: Should the app follow the device light/dark mode setting? → A: Always dark — the app ignores the device system appearance setting and always renders the dark premium theme.

## User Scenarios & Testing _(mandatory)_

### User Story 1 — Complete a Guided Brushing Session (Priority: P1)

A user opens Tooth Fairy, sees an attractive diagram of all 32 teeth arranged in
four quadrants. They press **Start** and the app takes them through all 12
brushing areas one by one — automatically advancing every 20 or 30 seconds —
until the full mouth is done. No manual input is needed during the sequence; the
user only needs to move their toothbrush to match the highlighted area.

**Why this priority**: This is the core value proposition of the app. Without
a working, correctly sequenced guided session the product does not exist.

**Independent Test**: Launch the app, press Start with the default mode.
Observe that each of the 12 areas is highlighted in the prescribed order and
that the highlight advances automatically after the timer expires. The full
sequence delivers a complete, correctly-timed brushing guide without any other
features present.

**Acceptance Scenarios**:

1. **Given** the app is on the home screen, **When** the user presses Start,
   **Then** the first area (Inner — Lower Left) is highlighted and a countdown
   timer begins.
2. **Given** the countdown reaches zero, **When** the timer expires,
   **Then** the highlight transitions smoothly to the next area in the
   prescribed sequence without any user action.
3. **Given** all 12 areas have been completed, **When** the last timer
   expires, **Then** a completion screen is shown celebrating the finished
   session.
4. **Given** a brushing session is in progress, **When** the user views the
   screen, **Then** the current area name (e.g., "Inner · Lower Left"),
   the step number (e.g., "Step 3 of 12"), and the countdown timer are all
   clearly visible.

---

### User Story 2 — Choose Session Length (Priority: P2)

Before starting, a user selects **Short** (20 s per area, 4 min total) or
**Long** (30 s per area, 6 min total) to match how much time they have. The
selected mode is highlighted and the total session time is shown so the user
knows what they are committing to.

**Why this priority**: Different users have different time budgets. Offering
both modes increases adoption and daily retention, but the feature is still
usable with a single hardcoded mode, so it is P2.

**Independent Test**: On the home screen, tap Short, then Long, and verify that
the total time displayed changes between "4 min" and "6 min" respectively. Start
a session in each mode and confirm the per-area countdown matches the selected
duration.

**Acceptance Scenarios**:

1. **Given** the home screen is visible, **When** the user views the mode
   selector, **Then** both Short and Long options are displayed with their
   respective total session times (4 min / 6 min).
2. **Given** the user selects Short mode, **When** they press Start, **Then**
   each area countdown is exactly 20 seconds.
3. **Given** the user selects Long mode, **When** they press Start, **Then**
   each area countdown is exactly 30 seconds.
4. **Given** the user has not explicitly chosen a mode, **When** they view the
   home screen, **Then** Short mode is pre-selected as the default.

---

### User Story 3 — Motivating Visual Experience (Priority: P3)

The app uses a dark premium aesthetic: near-black background, neon or jewel-tone
highlight accents (electric blue, cyan, or lime), and high-contrast animations
that look striking on OLED phone screens. The dental arch diagram glows against
the dark canvas. The active brushing area pulses with a vivid neon highlight.
Transitions between areas are smooth and cinematic. The progress indicator is
satisfying to watch advance. The completion screen is bold and celebratory. The
overall effect is sleek and "gimmicky" in the best sense — it motivates the
user to open the app again tomorrow.

**Why this priority**: The user description explicitly states this is "the
really important aspect" — the visual quality is what separates Tooth Fairy
from a timer app and drives long-term retention.

**Independent Test**: Show the app to five people unfamiliar with it and ask
"Does this look appealing or plain?" At least four should answer "appealing."
The animated highlight and completion celebration should be observable without
any written instructions.

**Acceptance Scenarios**:

1. **Given** a brushing session is active, **When** an area is highlighted,
   **Then** the highlight uses a color distinct from inactive areas and
   animates (pulse, glow, or equivalent) continuously while active.
2. **Given** a session is progressing, **When** the user views the progress
   indicator, **Then** it updates smoothly in real time and is aesthetically
   integrated into the design.
3. **Given** the area timer is about to expire, **When** 5 or fewer seconds
   remain, **Then** the countdown visually intensifies (e.g., color change,
   accelerated pulse) to signal the imminent transition.
4. **Given** all 12 areas are complete, **When** the completion screen
   appears, **Then** it includes a celebratory animation (e.g., sparkle,
   confetti, or tooth gleam) and a positive message, then automatically
   returns to the home screen after approximately 5 seconds.

---

### User Story 4 — Pause, Resume, and Stop a Session (Priority: P4)

A user who is interrupted mid-session can pause the current countdown, then
resume from where they left off. They can also stop the session entirely and
return to the home screen.

**Why this priority**: Interruptions happen (doorbell, phone call). Pause/stop
prevents user frustration but is not required for the core brushing workflow,
hence P4.

**Independent Test**: Start a session, press Pause after 5 seconds, wait 10
seconds, press Resume — verify the countdown continues from where it was
paused, not from 20/30 seconds. Then press Stop and verify the home screen
appears.

**Acceptance Scenarios**:

1. **Given** a session is running, **When** the user presses Pause, **Then**
   the countdown freezes and a Resume button is displayed.
2. **Given** the session is paused, **When** the user presses Resume, **Then**
   the countdown continues from the paused value.
3. **Given** a session is running or paused, **When** the user presses Stop,
   **Then** the app returns to the home screen and session state is cleared.

---

### Edge Cases

- What happens when the app is sent to the background (phone lock, incoming
  call) during a session? The timer pauses automatically and resumes when the
  app returns to the foreground.
- What happens if the device is put on silent / Do Not Disturb? No impact —
  the app uses only visual cues; no audio is required.
- What happens if the screen dims or turns off during a session? The app
  keeps the screen awake for the duration of an active (non-paused) session.
- What does the teeth diagram show for areas with fewer than 8 teeth per
  quadrant? The diagram is schematic and stylized; it illustrates the concept
  of quadrants and sides rather than precise anatomical tooth count.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The app MUST display a stylized dental arch diagram using an
  occlusal (top-down) view — the dentist's perspective — showing the upper and
  lower arches as curved rows of teeth, with the four quadrants separated by
  the natural midlines (horizontal centre between arches, vertical centre of
  each arch).
- **FR-002**: The diagram MUST visually distinguish three sides for each
  quadrant: Inner (facing teeth / occlusal centre), Front (facing lips /
  outer arc), and Back (facing throat / inner arc); each side MUST be a
  separately highlightable zone within the arch diagram.
- **FR-003**: The home screen MUST provide a mode selector offering Short
  (20 s/area, 4 min) and Long (30 s/area, 6 min) options, with Short
  pre-selected by default.
- **FR-004**: The home screen MUST display the total session duration
  corresponding to the selected mode.
- **FR-005**: The home screen MUST display a prominent Start button that
  initiates the brushing sequence.
- **FR-006**: When a session starts, the app MUST highlight the current
  brushing area on the diagram, display the area name, the step number out
  of 12, and a visible countdown timer.
- **FR-007**: The brushing sequence MUST follow this exact order:
  Inner (Lower Left → Lower Right → Upper Right → Upper Left),
  then Front (same quadrant order),
  then Back (same quadrant order).
- **FR-008**: The app MUST automatically advance to the next area when the
  countdown reaches zero, without requiring user input.
- **FR-009**: When the final area's countdown reaches zero, the app MUST
  display a completion screen with a celebratory animation and a positive
  message; after approximately 5 seconds the app MUST automatically navigate
  back to the home screen without requiring any user action.
- **FR-010**: The app MUST provide Pause and Stop controls during an active
  session.
- **FR-011**: Pausing MUST freeze the countdown; resuming MUST continue from
  the frozen value.
- **FR-012**: The highlight for the active area MUST be animated (pulse, glow,
  or equivalent) throughout its active duration.
- **FR-013**: Area transitions MUST be animated (smooth slide, fade, or
  equivalent) rather than instant.
- **FR-014**: When 5 or fewer seconds remain in a countdown, the timer display
  MUST change appearance (e.g., color, intensity) to signal the approaching
  transition.
- **FR-015**: The app MUST prevent the device screen from sleeping during an
  active (non-paused) session.
- **FR-016**: The app MUST always render in the dark premium theme regardless
  of the device system appearance (light/dark mode) setting; no light theme
  variant is required.

### Key Entities

- **BrushingArea**: One of 12 discrete zones defined by the combination of
  quadrant (Upper Left, Upper Right, Lower Left, Lower Right) and side (Inner,
  Front, Back). Has a display name and position in the prescribed sequence.
- **BrushingSession**: A running instance of a guided session. Tracks the
  current BrushingArea, elapsed time within that area, total elapsed time,
  selected mode (Short/Long), and state (running, paused, complete).
- **SessionMode**: A configuration with a per-area duration (20 s or 30 s)
  and a derived total duration (240 s or 360 s).

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A user can go from launching the app to starting a brushing
  session in 10 seconds or less.
- **SC-002**: The app advances through all 12 areas in the correct prescribed
  sequence in 100% of completed sessions.
- **SC-003**: The total session time for Short mode is exactly 240 seconds;
  for Long mode exactly 360 seconds, measured from first highlight to
  completion screen.
- **SC-004**: When shown the running app, at least 80% of first-time viewers
  rate the visual design as "appealing" or "very appealing"; the dark premium
  aesthetic (near-black background, neon accents) MUST be immediately apparent
  without explanation.
- **SC-005**: At least 70% of sessions that reach Step 2 are completed through
  all 12 steps (i.e., users do not abandon mid-session once they have started).
- **SC-006**: The animated highlight transition between areas completes in
  under 1 second, maintaining visual continuity.

## Assumptions

- The app always renders in dark mode regardless of the device system
  appearance setting; a light theme is explicitly out of scope for v1.
- The app targets both iOS (minimum iOS 16) and Android (minimum Android 10,
  API level 29) mobile platforms; a cross-platform implementation is assumed.
- No user account, login, or cloud sync is required for the initial version.
- No audio/sound cues are required; the experience is entirely visual.
- The teeth diagram uses an occlusal (top-down dental arch) perspective
  showing both upper and lower arches; it is stylized/iconic rather than
  photorealistic.
- Session history or brushing statistics are out of scope for this version;
  each session is independent.
- The app is intended for adults and teenagers who already own a manual or
  electric toothbrush; it does not control a smart toothbrush device.
- Accessibility (e.g., colorblind-safe palette) is a desirable quality-gate
  item but not a hard launch blocker for v1, unless platform store review
  requirements mandate it. The dark premium palette with neon accents should
  be evaluated for sufficient contrast ratios (WCAG AA) during design review.
