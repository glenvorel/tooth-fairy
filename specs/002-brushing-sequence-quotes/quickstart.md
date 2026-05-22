# Developer Quickstart: Brushing Sequence Reorder & In-Session Quotes

**Feature**: `002-brushing-sequence-quotes`  
**Branch**: `002-brushing-sequence-quotes`

---

## Setup

```bash
export PATH="/usr/share/nodejs/corepack/shims:$PATH"
cd /workspace
npm install         # no new deps; verify lockfile unchanged
```

---

## Run dev server

```bash
export PATH="/usr/share/nodejs/corepack/shims:$PATH"
npm run dev
# → http://localhost:5173 (or VS Code port-forwarded URL)
```

---

## Run tests

```bash
export PATH="/usr/share/nodejs/corepack/shims:$PATH"

# Unit tests (watch mode)
npm run test:watch

# Single run with coverage
npm run test:coverage

# E2E (Playwright)
npm run test:e2e
```

**Coverage thresholds** (must stay green):

- Line coverage ≥ 85%
- Branch coverage ≥ 75%

---

## Key files for this feature

| File                                                 | Change type | What it does                      |
| ---------------------------------------------------- | ----------- | --------------------------------- |
| `src/types.ts`                                       | Modified    | Adds `Quote` interface            |
| `src/data/sequence.ts`                               | Modified    | Reorders to Front → Inner → Back  |
| `src/data/sequence.test.ts`                          | Modified    | Updated order assertions          |
| `src/data/trivia.ts`                                 | New         | Bundled `Quote[]` (≥20 facts)     |
| `src/hooks/useQuotes.ts`                             | New         | Session-scoped quote provider     |
| `src/hooks/useQuotes.test.ts`                        | New         | Unit tests for hook               |
| `src/screens/SessionScreen/SessionScreen.tsx`        | Modified    | `aria-live="polite"` quote region |
| `src/screens/SessionScreen/SessionScreen.module.css` | Modified    | Quote region styles               |
| `src/screens/SessionScreen/SessionScreen.test.tsx`   | Modified    | Quote visibility assertion        |
| `tests/e2e/session-flow.spec.ts`                     | Modified    | Quote visible + axe-core check    |

---

## How quotes work

1. `SessionScreen` calls `useQuotes(12)` on mount.
2. Hook returns 12 shuffled bundled facts **synchronously** (immediately visible).
3. Hook fires 12 concurrent requests to `https://uselessfacts.jsph.pl/api/v2/facts/random?language=en`.
4. If all requests resolve within 3 s → state replaced with API facts (fresh content).
5. If timeout fires → bundled facts remain (silent fallback, no UI error).
6. `SessionScreen` reads `quotes[currentArea.step - 1]` for the current step.

---

## Testing offline fallback

```bash
# In Playwright E2E, use route interception to simulate offline:
await page.route('https://uselessfacts.jsph.pl/**', route => route.abort())
# Then verify a quote is still visible
```

Or in Vitest unit tests, mock `global.fetch` to reject:

```typescript
vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')))
```

---

## Linting & formatting

```bash
export PATH="/usr/share/nodejs/corepack/shims:$PATH"
npm run lint        # zero warnings required
npm run format:check
```

---

## API reference

**Useless Facts API** (remote quote source):

```
GET https://uselessfacts.jsph.pl/api/v2/facts/random?language=en
```

Response:

```json
{
  "id": "...",
  "text": "Honey never spoils.",
  "source": "National Geographic",
  "source_url": "https://...",
  "language": "en",
  "permalink": "..."
}
```

Mapped to `Quote`:

```typescript
{ text: sanitise(fact.text), source: fact.source || undefined }
```

No auth, no API key, CORS enabled for browser fetch. Rate limit: not documented — batch of 12 per session start is well within any reasonable limit.
