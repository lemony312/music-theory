# Circle of 5ths — Use Cases (Music Theory Agent Plan)

This document enumerates **use cases** of the circle of 5ths and how they map to the existing `src/music/circleOfFifths.ts` API. It is intended to drive a future "music theory agent" (in-app explanations, tooltips, or a dedicated theory panel) **without adding new music-theory logic**: all concepts are derived from `getCircleOrder()`, `getNextFifth()`, `getPrevFifth()`, `getRelativeMinorRoot()`, and `getKeySignatureNotes()`.

---

## 1. Key change (modulation)

**Concept:** Changing from one key to another. The circle of 5ths shows which key changes are "close" (few shared notes) vs "distant" (many accidentals).

**Use cases:**

| Use case | Description | API mapping |
|----------|-------------|-------------|
| **Up a 5th (clockwise)** | Modulate to the dominant key (e.g. C → G). Adds one sharp (or removes one flat). Very smooth; one note changes. | `getNextFifth(currentRoot)` gives the target key. |
| **Down a 5th / up a 4th (counter-clockwise)** | Modulate to the subdominant key (e.g. C → F). Adds one flat (or removes one sharp). Equally smooth. | `getPrevFifth(currentRoot)` gives the target key. |
| **Relative major/minor** | "Parallel" key change with same key signature (e.g. C major ↔ A minor). No new accidentals. | `getRelativeMinorRoot(majorRoot)` or find major `M` such that `getRelativeMinorRoot(M) === minorRoot`. |
| **Stepwise around the circle** | Modulate by moving one step clockwise or counter-clockwise for minimal friction. Each step = one accidental change. | Repeated `getNextFifth` / `getPrevFifth`; number of steps = number of accidentals difference. |
| **Distant key change** | Keys far apart on the circle (e.g. C to F#) require many accidentals; useful for dramatic contrast. | `getCircleDistance(keyA, keyB)` (0–6 steps); or compare indices in `getCircleOrder()`. |

**Agent output idea:** Short `humanText` per use case, e.g. *"Modulating up a 5th (C → G) adds one sharp; the new key is the next key clockwise on the circle."*

---

## 2. Key signature and accidentals

**Concept:** Keys clockwise from C add sharps; keys counter-clockwise from C add flats. The circle encodes how many sharps/flats a key has by its position.

**Use cases:**

| Use case | Description | API mapping |
|----------|-------------|-------------|
| **Which notes are sharp/flat in a key** | List the 7 scale notes for a key. | `getKeySignatureNotes(root, 'major')` or `getKeySignatureNotes(root, 'naturalMinor')`. |
| **Sharps only (for display)** | Filter to note names containing `'#'` for "Key signature: F#, C#" style. | Same array; UI filters `n.includes('#')` (no new music logic). |
| **Order of sharps** | Standard order: F#, C#, G#, D#, A#, E#, B#. Matches clockwise order from C. | First N notes of `getCircleOrder()` after C, or derive from positions. |
| **Order of flats** | Standard order: B♭, E♭, A♭, D♭, G♭, C♭, F♭. Matches counter-clockwise from C. | Reverse / counter-clockwise from `getPrevFifth` chain (if we ever expose flat spellings). |

**Agent output idea:** *"In G major, the key signature has one sharp: F#. The scale is G, A, B, C, D, E, F#."* (from `getKeySignatureNotes('G', 'major')`.)

---

## 3. Finding related keys

**Concept:** Keys that share many notes or sit next to each other on the circle are "related"; useful for writing and improvisation.

**Use cases:**

| Use case | Description | API mapping |
|----------|-------------|-------------|
| **Relative minor** | Same key signature; minor key that shares all 7 notes with a major key. | `getRelativeMinorRoot(majorRoot)`. |
| **Relative major** | Given a natural minor key, the major key with the same signature. | In code, use `getRelativeMajor(minorRoot)` from scales.ts (already exists); no need to search the circle. |
| **Dominant key (V)** | One step clockwise; key of the dominant chord. | `getNextFifth(majorRoot)`. |
| **Subdominant key (IV)** | One step counter-clockwise; key of the subdominant chord. | `getPrevFifth(majorRoot)`. |
| **Closely related keys** | Keys that differ by at most one accidental: relative minor, dominant, subdominant, and their relative majors/minors. | Combine `getRelativeMinorRoot`, `getNextFifth`, `getPrevFifth` for the 5–6 "neighbor" keys. |

**Agent output idea:** *"Keys closely related to C major: G (dominant), F (subdominant), A minor (relative minor)."*

---

## 4. Chord progressions and borrowing

**Concept:** The circle suggests which chords/keys are nearby and can be borrowed or used as secondary dominants.

**Use cases:**

| Use case | Description | API mapping |
|----------|-------------|-------------|
| **Secondary dominant target** | The key of the chord you're tonicizing (e.g. V7/ii = dominant of D minor in C; ii is in D minor). | For a given degree, the root of that chord; relationship to circle via `getCircleOrder` and scale degrees. |
| **Borrowed chords (parallel minor)** | Chords from the relative minor (same root, different quality). Circle shows relative minor. | `getRelativeMinorRoot(majorRoot)`; chord roots stay in the same circle position. |
| **Pivot chords** | Chords that exist in both keys when modulating. Keys that are one step apart share 6 of 7 notes; the "pivot" is the overlap. | Compare `getKeySignatureNotes(keyA, 'major')` and `getKeySignatureNotes(keyB, 'major')`; intersection = pivot scale degrees. |

**Agent output idea:** *"To modulate from C to G, you can use a pivot chord that works in both keys (e.g. Am, which is vi in C and ii in G)."*

---

## 5. Improvisation and scale choice

**Concept:** Knowing neighboring keys on the circle helps choose scales or modes when playing over chord changes.

**Use cases:**

| Use case | Description | API mapping |
|----------|-------------|-------------|
| **Key of the moment** | When a progression moves to the dominant (e.g. G7 in C), the "temporary key" is G major. | `getNextFifth(currentRoot)` for dominant; `getKeySignatureNotes` for the scale. |
| **Relative minor over major** | Improvise in the relative minor scale over a major key; same 7 notes. | `getRelativeMinorRoot(majorRoot)`; then `getKeySignatureNotes(minorRoot, 'naturalMinor')`. |
| **Neighboring keys for color** | Keys one step away add one accidental; useful for passing tones or brief shifts. | `getNextFifth` / `getPrevFifth`; scale notes via `getKeySignatureNotes`. |

**Agent output idea:** *"In C major, the dominant (G) is one step clockwise. When the chord is G7, you can use G major (or Mixolydian) for one sharp: F#."*

---

## 6. Implementation notes for a "music theory agent"

- **No new math:** All use cases above are expressed in terms of existing `circleOfFifths.ts` (and optionally `scales.ts` / `degrees.ts` for pivot-chord intersection). No new functions in `src/music/` are required for the *concepts*.
- **Agent as content layer:** A "music theory agent" could be:
  - **Static copy:** A module or JSON that returns `{ useCaseId, title, shortDescription, humanText, apiCalls }` for each use case, with `humanText` written to match the app’s tone (e.g. like progression generator’s `humanText`).
  - **Dynamic copy:** Functions that take `currentKey` (and optionally target key) and return explanation strings built from the existing API (e.g. *"From C major, modulating up a 5th takes you to G major (one sharp: F#)."*).
- **UI integration:** Use cases could drive tooltips on the Circle of 5ths (e.g. "Key change: one step clockwise = add one sharp"), an expandable "Why this matters" panel, or a dedicated "Theory" tab that lists these use cases with short explanations.
- **Optional flat spellings:** If we ever need "F major has one flat: B♭", that would require a single source of flat names (e.g. in `notation` or `circleOfFifths`) so the agent doesn’t duplicate logic.

---

## 7. Summary table (quick reference)

| Use case family | Main APIs | Example output |
|-----------------|-----------|----------------|
| Key change (modulation) | `getNextFifth`, `getPrevFifth`, `getCircleOrder` | "Up a 5th: C → G (one sharp)." |
| Key signature | `getKeySignatureNotes` | "G major: G, A, B, C, D, E, F#." |
| Related keys | `getRelativeMinorRoot`, `getNextFifth`, `getPrevFifth` | "Related to C: G, F, Am." |
| Progressions / borrowing | Above + chord degrees | "Relative minor of C is Am; borrow Am’s chords." |
| Improvisation | Same + `getKeySignatureNotes` | "Over G7 in C, use G major scale (F#)." |

This plan keeps the circle of 5ths as the single source of ordering and relationships; the agent only turns those into clear, user-facing explanations.
