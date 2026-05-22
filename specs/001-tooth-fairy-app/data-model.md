# Data Model: Tooth Fairy — Guided Teeth Brushing App

**Phase**: 1 — Design
**Date**: 2026-05-22

---

## Entities

### Quadrant

One of four regions of the mouth, identified from the patient's perspective.

| Field          | Type   | Values                                                   | Notes                                               |
| -------------- | ------ | -------------------------------------------------------- | --------------------------------------------------- |
| `id`           | enum   | `lower-left`, `lower-right`, `upper-right`, `upper-left` | Used as a stable identifier in the SVG and sequence |
| `label`        | string | "Lower Left", "Lower Right", "Upper Right", "Upper Left" | Display name shown to the user                      |
| `archPosition` | enum   | `lower`, `upper`                                         | Groups quadrants for SVG rendering                  |

---

### Side

One of three surfaces on each quadrant that can be individually brushed.

| Field         | Type   | Values                                    | Notes                                          |
| ------------- | ------ | ----------------------------------------- | ---------------------------------------------- |
| `id`          | enum   | `inner`, `front`, `back`                  | Stable identifier                              |
| `label`       | string | "Inner", "Front", "Back"                  | Display name                                   |
| `description` | string | e.g. "facing teeth"                       | Subtitle shown during session                  |
| `svgZone`     | enum   | `middle-ring`, `outer-ring`, `inner-ring` | Maps to the radial zone in the dental arch SVG |

**Side-to-SVG zone mapping:**

| Side  | Description                                    | SVG Zone        |
| ----- | ---------------------------------------------- | --------------- |
| Front | Faces lips / buccal surface                    | Outer arc ring  |
| Inner | Faces opposing teeth / occlusal biting surface | Middle arc ring |
| Back  | Faces throat / lingual-palatal surface         | Inner arc ring  |

---

### BrushingArea

A single brushing zone: the combination of one Quadrant and one Side. There are
exactly 12 BrushingAreas, each uniquely identified and ordered in the prescribed
sequence.

| Field       | Type         | Notes                                                      |
| ----------- | ------------ | ---------------------------------------------------------- |
| `id`        | string       | Composite key: `{side}-{quadrant}` e.g. `inner-lower-left` |
| `step`      | integer 1–12 | Fixed position in the prescribed sequence (immutable)      |
| `quadrant`  | Quadrant     | Which of the four mouth regions                            |
| `side`      | Side         | Which of the three surfaces                                |
| `label`     | string       | Full display name e.g. "Inner · Lower Left"                |
| `svgPathId` | string       | ID of the `<path>` element in the dental arch SVG          |

**Prescribed sequence (immutable):**

| Step | Side  | Quadrant    |
| ---- | ----- | ----------- |
| 1    | Inner | Lower Left  |
| 2    | Inner | Lower Right |
| 3    | Inner | Upper Right |
| 4    | Inner | Upper Left  |
| 5    | Front | Lower Left  |
| 6    | Front | Lower Right |
| 7    | Front | Upper Right |
| 8    | Front | Upper Left  |
| 9    | Back  | Lower Left  |
| 10   | Back  | Lower Right |
| 11   | Back  | Upper Right |
| 12   | Back  | Upper Left  |

---

### SessionMode

Defines the timing configuration for a brushing session. Exactly two modes
exist; no user-defined modes are supported in v1.

| Field             | Type              | Values                                 |
| ----------------- | ----------------- | -------------------------------------- |
| `id`              | enum              | `short`, `long`                        |
| `label`           | string            | "Short", "Long"                        |
| `durationPerArea` | integer (seconds) | `20` (short) or `30` (long)            |
| `totalDuration`   | integer (seconds) | `240` (short) or `360` (long)          |
| `totalLabel`      | string            | "4 min" or "6 min"                     |
| `isDefault`       | boolean           | `true` for `short`, `false` for `long` |

---

### BrushingSession

A single in-progress or completed guided brushing session. Exists only in
memory (not persisted). Created when the user presses Start; destroyed when the
session completes or the user presses Stop.

| Field             | Type            | Notes                                                                                      |
| ----------------- | --------------- | ------------------------------------------------------------------------------------------ |
| `mode`            | SessionMode     | Selected before starting; immutable once session begins                                    |
| `currentStep`     | integer 1–12    | Index into the prescribed sequence; starts at 1                                            |
| `elapsedInArea`   | float (seconds) | Seconds elapsed within the current area; counts up                                         |
| `remainingInArea` | float (seconds) | `mode.durationPerArea − elapsedInArea`; drives the countdown display                       |
| `state`           | SessionState    | Current lifecycle state (see state machine below)                                          |
| `completedSteps`  | integer[]       | List of step numbers already completed (1-based); drives "greyed out" zones on the diagram |

---

### SessionState

The lifecycle state of a BrushingSession. Exactly four states; no other states
are valid.

| State      | Description                                | Valid Transitions                                     |
| ---------- | ------------------------------------------ | ----------------------------------------------------- |
| `idle`     | No session active; home screen shown       | → `running` (user presses Start)                      |
| `running`  | Timer counting down; area highlighted      | → `paused` (Pause), → `complete` (final area expires) |
| `paused`   | Timer frozen; Resume and Stop visible      | → `running` (Resume), → `idle` (Stop)                 |
| `complete` | All 12 areas done; completion screen shown | → `idle` (auto-return after ~5 s)                     |

**State machine diagram:**

```
idle ──[Start]──► running ──[Pause]──► paused ──[Resume]──► running
                    │                     │
                    │                  [Stop]
                    │                     ▼
                [final area          idle
                  expires]
                    │
                    ▼
                complete ──[auto ~5s]──► idle
```

---

## Relationships

```
SessionMode ──has── durationPerArea, totalDuration
BrushingSession ──uses── SessionMode
BrushingSession ──tracks current── BrushingArea (by step index)
BrushingSession ──has state── SessionState
BrushingArea ──combines── Quadrant + Side
```

---

## Invariants

1. The 12 BrushingAreas and their step ordering are **compile-time constants**
   — they cannot change at runtime and are never stored in any mutable state.
2. A BrushingSession is **never persisted** to disk or localStorage; it exists
   only in React component state. Refreshing the page always returns to `idle`.
3. `remainingInArea` MUST never go below 0. When it reaches 0, the session
   either advances to step `currentStep + 1` (if step < 12) or transitions to
   `complete` (if step == 12).
4. `elapsedInArea` MUST NOT increment while `state == 'paused'`.
