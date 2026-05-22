# Tasks: Brushing Sequence Reorder & In-Session Quotes

**Input**: Design documents from `specs/002-brushing-sequence-quotes/`

**Prerequisites**: [plan.md](plan.md) ✅ | [spec.md](spec.md) ✅ | [research.md](research.md) ✅ | [data-model.md](data-model.md) ✅

**Constitution**: Test-First (Red-Green-Refactor). Tests MUST be written before implementation and confirmed failing before the implementation task begins.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete sibling task)
- **[US1]** / **[US2]**: User story this task belongs to
- All task descriptions include exact file paths

---

## Phase 1: Setup

**Purpose**: Verify the baseline is clean before any changes land.

- [ ] T001 Verify baseline — run `npm run test` and `npm run lint` from `/workspace`; confirm all 71 existing tests pass and zero lint errors before touching any file

**Checkpoint**: Baseline green — safe to begin feature work.

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: Add the `Quote` type that US2 tests and implementation both depend on.

**⚠️ CRITICAL**: US2 test tasks (T006–T008) cannot compile without this type. Complete T002 before starting Phase 4.

- [ ] T002 Add `Quote` interface to `src/types.ts` — append `export interface Quote { text: string; source?: string }` after the existing `BrushingSession` interface

_US1 (Phase 3) has no dependency on T002 and can start in parallel with T002._

**Checkpoint**: `Quote` type available for import.

---

## Phase 3: User Story 1 — Revised Brushing Sequence: Front → Inner → Back (Priority: P1) 🎯 MVP

**Goal**: `BRUSHING_SEQUENCE` visits Front×4 → Inner×4 → Back×4; all tests and E2E assertions updated to match.

**Independent Test**: `npm run test src/data/sequence.test.ts` — all assertions pass with the new order.

### Tests for User Story 1 (REQUIRED — Test-First) ✅

> Write these tests FIRST, confirm they FAIL, then implement T005.

- [ ] T003 [P] [US1] Update `src/data/sequence.test.ts` — change the three side-order `it()` blocks: "first 4 steps have side=front" (was inner), "next 4 steps have side=inner" (was front), "last 4 steps have side=back" (unchanged); run tests and confirm T003 produces RED failures
- [ ] T004 [P] [US1] Update `tests/e2e/session-flow.spec.ts` — change the step-1 label expectation on line `await expect(page.getByText(/Inner · Lower Left/i)).toBeVisible()` to `/Front · Lower Left/i`

### Implementation for User Story 1

- [ ] T005 [US1] Update `src/data/sequence.ts` — reorder the 12 `BRUSHING_SEQUENCE` entries to: Front-LL (step 1), Front-LR (step 2), Front-UR (step 3), Front-UL (step 4), Inner-LL (step 5), Inner-LR (step 6), Inner-UR (step 7), Inner-UL (step 8), Back-LL (step 9), Back-LR (step 10), Back-UR (step 11), Back-UL (step 12); update the header comment from "4 Inner → 4 Front → 4 Back" to "4 Front → 4 Inner → 4 Back"

**Checkpoint**: T003 and T004 now pass (GREEN). `npm run test src/data/sequence.test.ts` fully green.

---

## Phase 4: User Story 2 — In-Session Trivia Quotes (Priority: P2)

**Goal**: A `Quote` is visible on `SessionScreen` during every step; content is from a bundled library (≥20 facts) with optional Useless Facts API pre-fetch; region is `aria-live="polite"`.

**Independent Test**: Start a session → observe a non-empty text snippet below the controls → aria-live="polite" attribute present on the container → offline session (network mocked offline) still shows a quote.

### Tests for User Story 2 (REQUIRED — Test-First) ✅

> Write these tests FIRST (T006–T009), confirm they FAIL, then implement T010–T013.

- [ ] T006 [P] [US2] Create `src/data/trivia.test.ts` — import `BUNDLED_TRIVIA`; assert: (a) `length >= 20`, (b) every item has non-empty `text` after trimming, (c) all `text` values are unique (`new Set(texts).size === texts.length`), (d) no item's `text` contains `<` or `>` characters
- [ ] T007 [P] [US2] Create `src/hooks/useQuotes.test.ts` — using `vi.stubGlobal('fetch', ...)`: (a) with fetch mocked to return valid `UselessFact` shape → returned array contains sanitised API text; (b) with fetch mocked to reject → returned array still contains non-empty bundled quotes; (c) returned array length equals the `stepCount` argument; (d) `sanitise` strips `<b>bold</b>` from text (test the helper via the hook's output)
- [ ] T008 [P] [US2] Update `src/screens/SessionScreen/SessionScreen.test.tsx` — add three `it()` cases after the existing tests: (a) `it('renders a non-empty quote text', ...)` — mock `useQuotes` via `vi.mock` to return `[{ text: 'Honey never spoils.' }]`, render `SessionScreen`, assert `screen.getByText(/honey never spoils/i)` is in document; (b) `it('quote container has aria-live polite', ...)` — assert `document.querySelector('[aria-live="polite"]')` is not null; (c) `it('renders source attribution when source is present', ...)` — mock `useQuotes` to return `[{ text: 'Fact.', source: 'NASA' }]`, render `SessionScreen`, assert `screen.getByText(/— NASA/i)` is in document _(covers FR-010)_
- [ ] T009 [US2] Update `tests/e2e/session-flow.spec.ts` — (a) in the existing full-session test, after the `sessionAxe` accessibility check, add `await expect(page.locator('[aria-live="polite"]')).toBeVisible()` and `await expect(page.locator('[aria-live="polite"]')).not.toBeEmpty()`; (b) add a second standalone test `'quote is shown when network is unavailable'` that calls `await page.route('https://uselessfacts.jsph.pl/**', route => route.abort())` before navigating, starts a session, and asserts `[aria-live="polite"]` is visible and non-empty — verifying SC-005 at E2E level

### Implementation for User Story 2

- [ ] T010 [P] [US2] Create `src/data/trivia.ts` — `import type { Quote } from '../types'`; export `BUNDLED_TRIVIA: Quote[]` containing exactly 24 unique facts across science, nature, and history categories (no dental theme); each entry is `{ text: string }` or `{ text: string, source: string }`; plain text only — no HTML
- [ ] T011 [US2] Create `src/hooks/useQuotes.ts` — export `useQuotes(stepCount: number): Quote[]`; internal `shuffled<T>()` (Fisher-Yates, non-mutating); internal `pickBundled(n)` returns shuffled slice of `BUNDLED_TRIVIA`; internal `sanitise(s)` strips `/<[^>]*>/g`; internal `fetchUselessFact(signal)` fetches `https://uselessfacts.jsph.pl/api/v2/facts/random?language=en`, maps response to `Quote`; `useState` initialised with `pickBundled(stepCount)`; `useEffect` fires `Promise.allSettled([stepCount× fetchUselessFact])` behind a 3 s `AbortController` timeout, merges results (failed slots backfilled from bundled), calls `setQuotes`; cancels on unmount
- [ ] T012 [US2] Update `src/screens/SessionScreen/SessionScreen.tsx` — add `import { useQuotes } from '../../hooks/useQuotes'`; call `const quotes = useQuotes(BRUSHING_SEQUENCE.length)` inside the component; render after the controls section: `<div role="status" aria-live="polite" aria-atomic="true" className={styles.quoteRegion}><p className={styles.quoteText}>{quotes[currentArea.step - 1]?.text ?? ''}</p>{quotes[currentArea.step - 1]?.source && <p className={styles.quoteSource}>— {quotes[currentArea.step - 1].source}</p>}</div>`
- [ ] T013 [P] [US2] Update `src/screens/SessionScreen/SessionScreen.module.css` — append three new rules: `.quoteRegion` (padding 0.75rem 1rem, text-align center, max-width 36ch, margin 0 auto); `.quoteText` (font-size 0.875rem, line-height 1.5, display -webkit-box, -webkit-line-clamp 3, overflow hidden); `.quoteSource` (font-size 0.75rem, opacity 0.6, margin-top 0.25rem)

**Checkpoint**: All US2 tests pass (GREEN). Quote visible on SessionScreen. Offline session (fetch mocked) completes without error. `aria-live="polite"` present on region.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Ensure quality gates pass before the branch is ready for review.

- [ ] T014 [P] Run `npm run lint` from `/workspace` — fix any lint warnings in new/modified files (check `react-hooks/exhaustive-deps` for `useQuotes`, unused imports, missing return types)
- [ ] T015 [P] Run `npm run test:coverage` from `/workspace` — confirm line coverage ≥ 85% and branch coverage ≥ 75%; add missing test cases to `useQuotes.test.ts` or `trivia.test.ts` if thresholds drop
- [ ] T016 Run `npm run test:e2e` from `/workspace` — verify all Playwright E2E tests pass with the updated sequence (Front · Lower Left step 1) and the visible quote region

**Checkpoint**: All quality gates green. Ready for PR.

---

## Dependencies

```
T001
 ├── T002 ──────────────────────────── T006, T007, T008
 │
 ├── T003 ──┐
 │          ├── T005 ── T014, T015, T016
 └── T004 ──┘
             └── T009 ── T016

T006 ── T010 ──► T011 ──┐
T007 ────────────────── ┤
T008 ────────────────── ┼──► T012 ── T014, T015, T016
T013 ────────────────── ┘
```

_US1 (T003–T005) and US2 test-writing (T006–T008, after T002) can proceed in parallel._

---

## Parallel Execution Examples

### US1 — after T001

```
T003 (sequence.test.ts) ─┐
                          ├─► T005 (sequence.ts)
T004 (e2e spec)         ─┘
```

### US2 — after T002

```
T006 (trivia.test.ts)   ─┐
T007 (useQuotes.test.ts) ─┤
T008 (SessionScreen.test)─┘   (all parallel)
                   │
                   ▼
T010 (trivia.ts) ──► T011 (useQuotes.ts) ─┐
T013 (CSS)       ───────────────────────────┼─► T012 (SessionScreen.tsx)
                 [T010 must precede T011]
```

---

## Implementation Strategy

**MVP scope**: US1 alone (T001–T005) — delivers a fully corrected brushing sequence with zero new UI surface. Can be verified and merged independently.

**Full scope**: US1 + US2 (T001–T016) — adds trivia quotes on top of the corrected sequence.

**Suggested order for single-developer execution**:

1. T001 (baseline check)
2. T002 + T003 + T004 in parallel (foundational type + US1 tests)
3. T005 (US1 impl — makes T003/T004 green)
4. T006 + T007 + T008 in parallel (US2 tests — expect red)
5. T009 (US2 E2E test update)
6. T010 + T013 in parallel (trivia data + CSS)
7. T011 (hook — depends on T010)
8. T012 (SessionScreen — depends on T011)
9. T014 + T015 in parallel (lint + coverage)
10. T016 (full E2E run)

---

## Task Count Summary

| Phase                 | Tasks         | User Story |
| --------------------- | ------------- | ---------- |
| Phase 1: Setup        | 1 (T001)      | —          |
| Phase 2: Foundational | 1 (T002)      | —          |
| Phase 3: US1 Tests    | 2 (T003–T004) | US1        |
| Phase 3: US1 Impl     | 1 (T005)      | US1        |
| Phase 4: US2 Tests    | 4 (T006–T009) | US2        |
| Phase 4: US2 Impl     | 4 (T010–T013) | US2        |
| Phase 5: Polish       | 3 (T014–T016) | —          |
| **Total**             | **16**        |            |

- **US1 tasks**: 3
- **US2 tasks**: 8
- **Parallel opportunities**: T003+T004 (US1 tests); T006+T007+T008 (US2 tests); T010+T013 (US2 impl); T014+T015 (polish)
- **Suggested MVP**: T001–T005 (US1 sequence reorder only)
