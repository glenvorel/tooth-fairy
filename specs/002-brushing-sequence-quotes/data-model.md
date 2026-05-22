# Data Model: Brushing Sequence Reorder & In-Session Quotes

**Feature**: `002-brushing-sequence-quotes`  
**Date**: 2026-05-22

---

## 1. Updated Type: `Quote`

Added to `src/types.ts`.

```typescript
/** A short piece of trivia or an interesting fact displayed during a brushing session. */
export interface Quote {
  /** The fact or trivia text. Plain string — never raw HTML. */
  text: string
  /** Optional attribution (e.g. "BBC", "NASA"). Rendered below the text when present. */
  source?: string
}
```

**Validation rules**:

- `text` must be a non-empty string after trimming.
- `source` is optional; when present it must be a non-empty string.

---

## 2. Updated Entity: `BrushingArea` (sequence order only)

`BrushingArea` type in `src/types.ts` is **unchanged**. Only the runtime data in `src/data/sequence.ts` changes: zone ordering is rewritten to Front → Inner → Back.

### New `BRUSHING_SEQUENCE` order

| Step | id                  | side  | quadrant    |
| ---- | ------------------- | ----- | ----------- |
| 1    | `front-lower-left`  | front | lower-left  |
| 2    | `front-lower-right` | front | lower-right |
| 3    | `front-upper-right` | front | upper-right |
| 4    | `front-upper-left`  | front | upper-left  |
| 5    | `inner-lower-left`  | inner | lower-left  |
| 6    | `inner-lower-right` | inner | lower-right |
| 7    | `inner-upper-right` | inner | upper-right |
| 8    | `inner-upper-left`  | inner | upper-left  |
| 9    | `back-lower-left`   | back  | lower-left  |
| 10   | `back-lower-right`  | back  | lower-right |
| 11   | `back-upper-right`  | back  | upper-right |
| 12   | `back-upper-left`   | back  | upper-left  |

**State transitions**: unchanged — the session still advances `currentStep` 1→12, and `useSession` is unaffected beyond consuming the reordered array.

---

## 3. New Module: `src/data/trivia.ts`

Pure data module exporting a static array of bundled facts.

```typescript
import type { Quote } from '../types'

export const BUNDLED_TRIVIA: Quote[] = [
  // ≥20 items; science / nature / history; no dental theme
  // Example shape:
  {
    text: 'Honey never spoils — archaeologists have found 3,000-year-old honey in Egyptian tombs that was still edible.',
    source: 'National Geographic',
  },
  { text: 'A day on Venus is longer than a year on Venus.', source: 'NASA' },
  // … (20+ total items)
]
```

**Rules**:

- All 20+ items must be unique.
- No dental or oral-hygiene themed content.
- Each item is `Quote` shape: `{ text: string, source?: string }`.
- This file has no imports other than the `Quote` type — pure static data, no side effects.

---

## 4. New Hook: `src/hooks/useQuotes.ts`

### Signature

```typescript
export function useQuotes(stepCount: number): Quote[]
```

### Behaviour

| Phase                          | State                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| Mount (synchronous)            | Returns `pickBundled(stepCount)` — a deterministic shuffle + slice of `BUNDLED_TRIVIA` |
| After mount (async, up to 3 s) | Fires `stepCount` concurrent requests to Useless Facts API                             |
| API success                    | Replaces state with API results (failed slots backfilled with bundled)                 |
| API timeout / all fail         | State remains as bundled quotes; no error thrown                                       |
| Unmount                        | AbortController cancelled; no state update after unmount                               |

### Internal helpers

```typescript
// Fisher-Yates shuffle returning a new array (no mutation)
function shuffled<T>(arr: T[]): T[]

// Return stepCount quotes from the bundled library (shuffled)
function pickBundled(stepCount: number): Quote[]

// Fetch one fact from Useless Facts API and map to Quote
async function fetchUselessFact(signal: AbortSignal): Promise<Quote>

// Strip any HTML tags as defense-in-depth
function sanitise(raw: string): string
```

### State diagram

```
[mount]
   │
   ▼
setState(pickBundled(stepCount))          ← immediate, synchronous
   │
   ▼
fire Promise.allSettled([12× fetch])
   │
   ├── within 3 s, all/some resolve ──▶ setState(merge API + bundled fallbacks)
   └── timeout fires AbortController ──▶ state unchanged (bundled shown)
```

---

## 5. Modified Component: `SessionScreen`

### New prop

None — `useQuotes` is called internally within `SessionScreen`. The `currentStep` value from the existing `currentArea.step` prop (1-based) is used as the index.

### Quote display region

```tsx
<div role="status" aria-live="polite" aria-atomic="true" className={styles.quoteRegion}>
  <p className={styles.quoteText}>{quote.text}</p>
  {quote.source && <p className={styles.quoteSource}>— {quote.source}</p>}
</div>
```

**Accessibility**:

- `aria-live="polite"`: screen reader announces new content between steps without interrupting (FR-011, SC-006).
- `aria-atomic="true"`: reads the whole region as a unit when updated.
- `role="status"`: redundant with `aria-live` but improves compatibility across assistive tech.

**Layout constraint (FR-008)**: the quote region sits below the session controls and above the bottom safe area. It must not overflow or overlap the `DentalArch` SVG or the step counter. Truncate with `-webkit-line-clamp: 3` at maximum.

### CSS additions (`SessionScreen.module.css`)

```css
.quoteRegion {
  padding: 0.75rem 1rem;
  text-align: center;
  max-width: 36ch;
  margin: 0 auto;
}

.quoteText {
  font-size: 0.875rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.quoteSource {
  font-size: 0.75rem;
  opacity: 0.6;
  margin-top: 0.25rem;
}
```

---

## 6. Data-Flow Summary

```
BRUSHING_SEQUENCE[currentStep - 1]   ← step identity (existing)
        │
        ▼
useQuotes(12) ──────────────────────── quotes[currentStep - 1]
        │                                       │
  [mount] pickBundled()            rendered in SessionScreen
  [async] fetchUselessFact() ×12     <div aria-live="polite">
```

---

## 7. Test Contracts

### `sequence.test.ts` (updated assertions)

- Step 1–4 must have `side === 'front'`
- Step 5–8 must have `side === 'inner'`
- Step 9–12 must have `side === 'back'`
- Within each group: order is lower-left → lower-right → upper-right → upper-left

### `trivia.test.ts` (new)

- `BUNDLED_TRIVIA.length >= 20`
- All items have non-empty `text`
- No two items have identical `text`
- No item contains HTML tags

### `useQuotes.test.ts` (new)

- Returns array of length `stepCount` synchronously
- All returned quotes have non-empty `text`
- On API failure, falls back to bundled content (no throw)
- On API success, returns sanitised API content
- Aborts fetch on unmount (no state update after unmount)
- No consecutive duplicates in the returned array (shuffle quality)

### `SessionScreen.test.tsx` (updated)

- Quote text is visible in the rendered output
- Quote region has `aria-live="polite"` attribute

### `session-flow.spec.ts` (updated Playwright E2E)

- Quote element is visible on the SessionScreen
- axe-core scan passes with `aria-live="polite"` region present
