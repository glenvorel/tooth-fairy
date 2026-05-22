# Research: Brushing Sequence Reorder & In-Session Quotes

**Feature**: `002-brushing-sequence-quotes`  
**Date**: 2026-05-22

---

## Question 1: Bundled vs. Remote API — Should we fetch from an API at all?

### Context

The spec requires ≥20 bundled facts (FR-005) as the guaranteed offline path, and says the app _should_ attempt a remote fetch when online (FR-006), with silent fallback on failure. The user explicitly asked this question as an input to planning.

### Decision

**Ship with bundled content as primary; add a thin optional remote layer.**

- Bundled content is the _guaranteed_ path and renders immediately (zero latency, zero dependency).
- The remote layer is an _enhancement only_ — if it works, the user gets fresh content each session; if it fails, they see bundled content and nothing breaks.
- This matches FR-006 precisely and keeps the PWA fully offline-capable.

### Rationale

| Factor                    | Bundled-only         | Bundled + API                  |
| ------------------------- | -------------------- | ------------------------------ |
| Offline reliability       | ✅ Always works      | ✅ Always works (fallback)     |
| Content freshness         | ❌ Fixed set         | ✅ New facts each session      |
| Implementation complexity | Low                  | Low (one fetch with timeout)   |
| Auth/secrets required     | No                   | No (see API selection below)   |
| Network dependency        | None                 | None (graceful fallback)       |
| Bundle size impact        | ~3–5 KB for 20 facts | ~3–5 KB (API data not bundled) |

The additional complexity of the remote layer is minimal (one `useEffect` + `Promise.allSettled` + `AbortController` timeout). The user-visible benefit is meaningful: a fresh set of facts per session vs. the same 20 rotating.

**Alternatives considered**:

- _Bundled-only forever_: Simpler but content exhausts quickly across sessions (12 facts/session from 20 = repeats after 2 sessions). Ruled out because FR-006 explicitly asks for an API attempt.
- _API-only with no bundled fallback_: Rejected immediately — breaks the offline-capable PWA requirement and FR-005.

---

## Question 2: Which API?

### APIs Evaluated

#### A. Useless Facts API ✅ RECOMMENDED

- **Endpoint**: `GET https://uselessfacts.jsph.pl/api/v2/facts/random?language=en`
- **Auth**: None
- **CORS**: Enabled for browser fetch
- **Response shape**:
  ```json
  {
    "id": "...",
    "text": "The shortest war in history was between Britain and Zanzibar...",
    "source": "BBC",
    "source_url": "https://...",
    "language": "en",
    "permalink": "..."
  }
  ```
- **Maps to `Quote`**:
  ```typescript
  { text: fact.text, source: fact.source || undefined }
  ```
- **Content**: General curiosity — science, history, nature. Aligns with FR-005 theme.
- **Pros**: No auth, CORS enabled, response maps directly to `Quote { text, source? }`, plain text (no HTML decoding), `source` field is natural attribution.
- **Cons**: One fact per request (no batch endpoint) — requires 12 concurrent requests for a 12-step session. Acceptable with `Promise.allSettled`.

#### B. The Trivia API v2

- **Endpoint**: `GET https://the-trivia-api.com/v2/questions?limit=12&categories=science,history,geography`
- **Auth**: None, CORS enabled
- **Response**: Array of `{ question: { text }, correctAnswer, incorrectAnswers, ... }`
- **Verdict**: ❌ Rejected. Content is phrased as _questions_ (e.g. "What is the boiling point of water?"). Without the answer, these read awkwardly as standalone facts. Would need answer appended, producing sentences like "What is the boiling point of water? — 100°C" which is unnatural.

#### C. Wikipedia Random Summary

- **Endpoint**: `GET https://en.wikipedia.org/api/rest_v1/page/random/summary`
- **Auth**: None, CORS enabled
- **Response**: `{ title, extract, content_urls, ... }`
- **Verdict**: ⚠️ Considered but rejected. Extracts are encyclopedic paragraphs (often 3–5 sentences) and frequently exceed a comfortable one-line display. Truncating loses meaning. The `title` field as `source` works, but title-as-attribution is sometimes odd ("Photosynthesis" as a source for a paragraph about photosynthesis). The Useless Facts API produces tighter, more readable single-sentence facts.

#### D. Quotable (api.quotable.io)

- **Endpoint**: `GET https://api.quotable.io/random`
- **Response**: `{ content, author, tags }`
- **Verdict**: ❌ Rejected. Quotes from famous people are not general curiosity trivia — they don't match the science/nature/history theme from FR-005/FR-007. Also, the Quotable API has had documented reliability issues and is no longer actively maintained.

#### E. Numbers API (numbersapi.com)

- **Verdict**: ❌ Too narrow. Facts about specific numbers only.

### Decision

**Useless Facts API** (`https://uselessfacts.jsph.pl/api/v2/facts/random?language=en`)

- Decision: Use Useless Facts API as the remote source.
- Rationale: No auth, CORS-ready, response maps cleanly to `Quote { text, source? }`, single-sentence facts are display-friendly, content theme matches FR-005.
- Alternatives considered: The Trivia API (question format rejected), Wikipedia (too verbose), Quotable (wrong theme, reliability issues), Numbers API (too narrow).

---

## Question 3: Fetch Strategy

### Context

The API returns one fact per request. A 12-step session needs 12 facts. FR-006 requires a 3 s timeout with silent fallback.

### Decision

**Batch pre-fetch at session mount using `Promise.allSettled` with a shared `AbortController`.**

```
Session mounts
  → Immediately return 12 shuffled bundled facts (renders at step 0 with zero latency)
  → Fire 12 concurrent fetch requests (AbortController, 3 s timeout)
  → If all resolve before timeout: replace state with API facts
  → If any fail or timeout fires: keep current bundled facts (no re-render disruption if already replaced partial)
  → On unmount: abort pending requests
```

**Why batch at mount, not per-step?**

- A per-step fetch would cause content to appear 0–3 s after each step starts — visible jank.
- Pre-fetching at mount means by the time step 1 starts (user sees session screen), the API results may already be available or the fallback is already in place.
- Per-step fetches would also multiply abort-controller complexity.

**Why `Promise.allSettled` (not `Promise.all`)?**

- `Promise.all` rejects on the first failure, losing all successful results.
- `Promise.allSettled` lets us fill partial successes and backfill failed slots from bundled content.

**Implementation sketch** (for task reference):

```typescript
// src/hooks/useQuotes.ts
export function useQuotes(stepCount: number): Quote[] {
  const [quotes, setQuotes] = useState<Quote[]>(() => pickBundled(stepCount))

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)

    Promise.allSettled(Array.from({ length: stepCount }, () => fetchUselessFact(controller.signal)))
      .then((results) => {
        const apiQuotes: Quote[] = results.map((r, i) =>
          r.status === 'fulfilled' ? r.value : quotes[i]
        )
        setQuotes(apiQuotes)
      })
      .finally(() => clearTimeout(timer))

    return () => {
      controller.abort()
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepCount])

  return quotes
}
```

---

## Question 4: Content Sanitisation

### Decision

Strip HTML tags as defense-in-depth even though Useless Facts returns plain text (FR-009).

```typescript
function sanitise(raw: string): string {
  return String(raw)
    .replace(/<[^>]*>/g, '')
    .trim()
}
```

Never use `dangerouslySetInnerHTML`. Content is rendered as `{text}` in JSX (auto-escaped by React).

---

## Question 5: Duplicate Prevention Within a Session

### Decision

Shuffle the bundled array at session start using Fisher-Yates; slice the first `stepCount` items. For API results, use the order returned (API calls are already random).

Per FR-007: "No step shows the same text as the immediately preceding step." The shuffle ensures this for bundled content. For API content, the probability of consecutive duplicates from random API calls is negligible (1-in-N per call where N is the API corpus size). No additional deduplication needed.

If the bundled library has fewer items than `stepCount` (not possible given SC-004 requires ≥20 and `stepCount` = 12), cycle with an offset to avoid immediate repeats.

---

## Resolved Unknowns Summary

| Unknown              | Resolution                                                                            |
| -------------------- | ------------------------------------------------------------------------------------- |
| Bundled vs. API      | Both: bundled is guaranteed path; API is optional enhancement                         |
| Which API            | Useless Facts API (`uselessfacts.jsph.pl`)                                            |
| Fetch strategy       | Batch pre-fetch at session mount, `Promise.allSettled`, 3 s `AbortController` timeout |
| Content sanitisation | Strip HTML tags; render as JSX text (React auto-escapes)                              |
| Duplicate prevention | Fisher-Yates shuffle of bundled array at session start                                |
| Auth/secrets         | None needed — Useless Facts API is public                                             |
