# Feature Specification: Brushing Sequence Reorder & In-Session Quotes

**Feature Branch**: `002-brushing-sequence-quotes`

**Created**: 2026-05-22

**Status**: Draft

## User Scenarios & Testing _(mandatory)_

### User Story 1 — Revised Brushing Sequence: Front → Inner → Back (Priority: P1)

The brushing guide visits zones in the order: all four **Front** sides first, then all four **Inner** sides, then all four **Back** sides. Within each group the order remains Lower-Left → Lower-Right → Upper-Right → Upper-Left (12 steps total).

**Why this priority**: The sequence is the core behaviour of the app. Changing it affects every session, every test, and every visual — it must be correct before anything else ships.

**Independent Test**: Start a session, observe that the dental arch highlights Front-Lower-Left first, then Front-Lower-Right, Front-Upper-Right, Front-Upper-Left, then the four Inner zones, then the four Back zones. Each zone is highlighted for the correct duration (20 s short / 30 s long).

**Acceptance Scenarios**:

1. **Given** the app is on the Home screen, **When** the user starts a Short session, **Then** step 1 highlights Front-Lower-Left for 20 seconds.
2. **Given** step 4 has just completed (Front-Upper-Left), **When** the timer expires, **Then** step 5 highlights Inner-Lower-Left.
3. **Given** step 8 has just completed (Inner-Upper-Left), **When** the timer expires, **Then** step 9 highlights Back-Lower-Left.
4. **Given** a Long session, **When** any step is active, **Then** that step runs for 30 seconds.
5. **Given** the sequence data is exported, **When** it is inspected, **Then** the 12-item array matches the order: Front-LL, Front-LR, Front-UR, Front-UL, Inner-LL, Inner-LR, Inner-UR, Inner-UL, Back-LL, Back-LR, Back-UR, Back-UL.

---

### User Story 2 — Interesting Quote or Fact Displayed During Brushing (Priority: P2)

While a session is active (any step, running or paused), the app shows a short interesting fact or trivia snippet to give the user something to read for the ~4–6 minutes of brushing. The content is general-curiosity trivia (science, nature, history) — not dental-themed. A new piece of content is shown exactly once per step — it changes when the step advances, not on a sub-step timer.

**Why this priority**: The sequence change (P1) is a pure data fix. The quotes feature is independent and additive — it does not block P1. It addresses the core engagement problem: brushing is boring.

**Independent Test**: Start a session. Observe that a short text (quote or fact) appears somewhere on the SessionScreen. The text is readable, does not obscure the dental arch or critical controls, and changes at least once during a full session.

**Acceptance Scenarios**:

1. **Given** the session has started, **When** any step is active, **Then** a non-empty text snippet is visible on the SessionScreen.
2. **Given** the app is opened with no internet connection, **When** the user starts a session, **Then** a quote or fact is still displayed (offline fallback content is available).
3. **Given** internet is available, **When** a session starts, **Then** the app may fetch fresh content from an external source; if the fetch fails or takes too long, the built-in offline content is used instead.
4. **Given** content is fetched from an external source, **When** it arrives, **Then** it is displayed without disrupting the running timer or arch animation.
5. **Given** a full 12-step session, **When** each step begins, **Then** the displayed text changes (same text is not shown twice in a row during a single session).

---

### Edge Cases

- What happens when the remote API returns an error or times out? → Fall back silently to bundled offline content; no error message shown to user.
- What happens when the bundled content list is exhausted within a session? → Cycle through the list; duplicates within a session are acceptable as a last resort.
- What if the quote text is very long? → Truncate with ellipsis or scroll; the dental arch and timer remain fully visible at all times.
- What if the user pauses mid-step? → The current quote remains visible; no new fetch is triggered on resume.

---

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The brushing sequence MUST visit zones in the order: Front (×4), Inner (×4), Back (×4) — replacing the previous Inner → Front → Back order.
- **FR-002**: Within each group, zones MUST be ordered: Lower-Left, Lower-Right, Upper-Right, Upper-Left.
- **FR-003**: The `BRUSHING_SEQUENCE` data array MUST be updated to reflect the new order; all dependent tests MUST be updated accordingly.
- **FR-004**: During an active session, the SessionScreen MUST display a short text snippet (quote or interesting fact).
- **FR-005**: The app MUST include a bundled library of at least 20 offline trivia facts (science, nature, history — not dental-themed) so content is always available without network access.
- **FR-006**: The app SHOULD attempt to fetch additional content from a suitable free API when online; if unavailable or slow (> 3 s), it MUST fall back to bundled content without showing an error.
- **FR-007**: Displayed text MUST change exactly once per step — it updates when the step advances (at the step boundary) so each of the 12 steps shows a different piece of content. No step shows the same text as the immediately preceding step.
- **FR-008**: The quote/fact display MUST NOT obscure the dental arch diagram, step counter, or session controls.
- **FR-009**: Content fetched from a remote source MUST be sanitised before display (no raw HTML rendered).
- **FR-010**: When a quote has a source value, it MUST be displayed below the quote text (e.g. "— Source Name"). When absent, no attribution line is rendered.
- **FR-011**: The quote display region MUST be marked as a polite live region (`aria-live="polite"`) so screen readers announce new trivia content when a step advances, without interrupting other announcements.

### Key Entities

- **BrushingArea** (updated): ordered array of 12 zones following the new Front → Inner → Back sequence.
- **Quote**: `{ text: string; source?: string }` — a short piece of content to display. When `source` is present it is rendered as an attribution line below the quote text.
- **QuoteSource**: abstraction over bundled list and optional remote API; provides `getQuote(index: number): Promise<Quote>` with offline fallback.

---

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: The sequence array produces steps in the exact order Front-LL, Front-LR, Front-UR, Front-UL, Inner-LL, Inner-LR, Inner-UR, Inner-UL, Back-LL, Back-LR, Back-UR, Back-UL — verified by automated tests.
- **SC-002**: All existing unit and E2E tests pass with the updated sequence (zero regressions).
- **SC-003**: A quote or fact is visible on the SessionScreen within 1 second of a step starting, in both online and offline conditions.
- **SC-004**: The bundled content library contains ≥ 20 unique items.
- **SC-005**: When the network is unavailable, session start-to-finish completes without any error state or missing content.
- **SC-006**: The quote region carries `aria-live="polite"` — verified by automated accessibility scan (axe-core).

---

## Clarifications

### Session 2026-05-22

- Q: When does the displayed quote change — once per step or on a sub-step interval? → A: Once per step (changes at the step boundary)
- Q: Should a specific remote API be committed to now, or deferred to planning? → A: Deferred to planning; bundled content is the guaranteed delivery path
- Q: Should the quote source/attribution be displayed to the user or kept as internal metadata? → A: Display below the quote text when present
- Q: What content theme should the bundled library use? → A: General curiosity trivia — science, nature, history; no dental theme
- Q: Should the quote display region be accessible to screen-reader users when content changes? → A: Yes — mark with aria-live="polite" so new content is announced between steps without interrupting

---

## Assumptions

- The existing `BRUSHING_SEQUENCE` array in `src/data/sequence.ts` is the single source of truth for step order; updating it is sufficient to reorder brushing steps throughout the app.
- A suitable free API for trivia/quotes exists (e.g., Open Trivia DB, Quotable, or similar); if no suitable API is identified during planning, the feature ships with bundled-only content and the fetch layer is a no-op stub.
- The quote/fact display area on SessionScreen can be a simple text region below the controls without requiring a separate screen or modal.
- Content does not need to be personalised, saved, or rated — it is purely decorative/engagement content.
- The remote API (if used) does not require authentication, keeping implementation simple and avoiding secret management.
