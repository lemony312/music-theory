# Chord Shapes Research: Standard & Jazz

Research summary so the app can produce **standard, recognizable, and playable** chord diagrams. Covers common open/barre shapes and jazz voicings (including drop 2), plus a proposed data format.

---

## 1. Standard chord diagram notation

- **Grid:** Vertical lines = strings (low E left, high E right). Horizontal lines = frets. Top thick line = nut.
- **Above the nut:**
  - **X** = mute / don’t play that string  
  - **O** = play open (fret 0)
- **On the grid:** Dots (or numbers 1–4 for fingering) = fret to hold. Numbers on the left = start fret if the diagram doesn’t start at the nut.
- **Numeric notation (e.g. for data):** One character per string, low E → high E: `x` = mute, `0` = open, `1`–`9` = fret. Example: **C major** = `x32010`.

**String order in this app:** `stringIndex` 0 = low E, 5 = high E (matches standard tuning and typical chord charts).

---

## 2. Common open chord shapes (standard tuning)

Numeric notation: string 0 (low E) … string 5 (high E). Source: common references (Fender, guitar-chord.org, Wikibooks).

### 2.1 Major triads

| Chord | Notation (low E → high E) | Notes |
|-------|---------------------------|--------|
| **C**  | x32010 | Very common; root on 5th string (A). |
| **D**  | xx0232 | Root on 4th string (D); 4 strings. |
| **E**  | 022100 | Root on 6th string; common barre base. |
| **F**  | 133211 | Barre at 1; E-shape moved up. |
| **G**  | 320003 | Root on 6th and 1st; very common. |
| **A**  | x02220 | Root on 5th; common barre base. |
| **B**  | x24442 | A-shape barre at 2nd fret. |

### 2.2 Minor triads

| Chord | Notation |
|-------|----------|
| **Am** | x02210 |
| **Bm** | x24432 |
| **Dm** | xx0231 |
| **Em** | 022000 |

### 2.3 Dominant 7 (open / common)

| Chord | Notation | Notes |
|-------|----------|--------|
| **C7** | x32310 | |
| **D7** | xx0212 | |
| **E7** | 020100 | |
| **G7** | 320001 | |
| **A7** | x02020 | |

These are the kinds of shapes users expect for “C”, “Am”, “G7”, etc. The app can store one **canonical shape per (quality, type)** in open position and **transpose** by root (e.g. C shape → D = same pattern, start fret 2).

---

## 3. CAGED system (context for shapes)

- **C, A, G, E, D** = five open major shapes. Moving them up the neck (with a barre or capo) gives all 12 major chords.
- **E and A** shapes are the most common barre bases; **D** is often used for 7th chords.
- Chord diagrams in the app can follow the same idea: **one shape “template” per pattern** (e.g. E major open, A major open), plus a **startFret** and **root string** so we can transpose to any root and show a familiar grip.

---

## 4. Jazz chord shapes: drop 2 and string sets

### 4.1 Drop 2

- **Idea:** Take a closed four-note voicing (1-3-5-7 in order) and “drop” the **second-highest** note down an octave. Result: notes spread across 4 adjacent strings in a different order.
- **On guitar:** Same 4 chord tones (1, 3, 5, 7), played on **4 consecutive strings**. Very common for maj7, dom7, min7, min7♭5.
- **String sets:**
  - **6-5-4-3:** Low; can sound muddy.
  - **5-4-3-2:** Middle; balanced, some stretches.
  - **4-3-2-1:** High; bright, usually easiest. Often preferred for comping and chord melody.

For each **quality** (maj7, dom7, min7, etc.) and **string set**, there are **four inversions** (root, 1st, 2nd, 3rd). Each inversion is one “grip” (set of frets on those 4 strings).

### 4.2 Drop 3

- **Idea:** Drop the **third-highest** note down an octave. More spread, often 5 or 6 strings.
- Used in jazz for bigger voicings; can be added later. Starting with **drop 2** and **open/barre** shapes is enough for recognizable diagrams.

### 4.3 Chord qualities in jazz (match app types)

| App quality / type | Jazz name   | Notes in chord      |
|--------------------|------------|---------------------|
| major + seventh    | Maj7       | 1, 3, 5, 7          |
| major + seventh (V)| Dom7       | 1, 3, 5, ♭7         |
| minor + seventh    | Min7       | 1, ♭3, 5, ♭7        |
| diminished + seventh | Min7♭5 / Ø | 1, ♭3, ♭5, ♭7   |

The app already has `Chord` with `root`, `quality`, `type`, `notes[]`. For **seventh** chords we can map to these qualities and then pick a **drop-2** (or open) shape so the diagram is a standard, playable grip.

---

## 5. Proposed shape representation (for the app)

### 5.1 Per-string instruction

Each string can be:

- **Mute:** don’t play (`x`)
- **Open:** fret 0 (`0`)
- **Fret:** play that fret (`1`–`24` or similar)

So one chord shape = **6 entries** (one per string, low to high). Example for C major open:

```ts
// C major open: x32010
[ 'x', 3, 2, 0, 1, 0 ]
```

Optional: a **startFret** (e.g. 5) when the diagram shows a slice of the neck (e.g. “5th fret box”); then displayed frets are relative to that.

### 5.2 ChordShape type (suggestion)

```ts
// Optional: barre at fret, span of strings (for display)
type Barre = { fret: number; fromString: number; toString: number };

type ChordShape = {
  /** Per string: 'x' = mute, 0 = open, 1+ = fret number (absolute or relative to startFret) */
  strings: ['x' | number, 'x' | number, 'x' | number, 'x' | number, 'x' | number, 'x' | number];
  /** If present, diagram shows this fret as the "top" (e.g. 5 for a 5th-fret box) */
  startFret?: number;
  /** Optional barre for diagram styling */
  barre?: Barre;
  /** Which string has the root (0–5) for root-dot emphasis */
  rootString?: number;
};
```

Shapes are stored **per (quality, type)** in open position (or one common voicing), then **transposed** by root: for root C, use the shape as-is; for root D, add +2 to every fret number (with wrap or cap). Mute/open stay; only fretted positions move.

### 5.3 Mapping Chord → shape

- **Triads:** Look up open shape for (quality, triad): e.g. C major = `x32010`, A minor = `x02210`. Transpose by `semitoneOffset = getNoteIndex(chord.root) - getNoteIndex('C')` (or use root for major, A for minor template).
- **Seventh chords:**  
  - **Common open 7ths:** Small table (C7, D7, E7, G7, A7, etc.) as above.  
  - **Jazz (drop 2):** Store one **root-position** drop-2 grip per (quality, stringSet). For a given chord root, transpose that grip so the root is on the correct fret. Prefer string set **4-3-2-1** for readability and “standard” jazz sound.

That way the app produces **standard, recognizable, and possible** shapes: open/barre for triads and common 7ths, drop-2 for jazz 7ths.

---

## 6. Suggested implementation order

1. **Data:** Add a **shape bank** (e.g. JSON or TS constant): open shapes for major/minor triads and dominant 7 in numeric form, keyed by chord root or by (quality, type) + transposition.
2. **Chord diagram component:** Takes `Chord` + tuning + optional `ChordShape`. If shape provided, render it (X/O/dots, optional barre); if not, fall back to “computed” dots from chord notes (as in the hover plan).
3. **Transpose logic:** One function: `transposeShape(shape: ChordShape, semitones: number): ChordShape` — add semitones to every fretted number; keep mute/open. Use so that the same E-major shape works for F, F#, G, etc.
4. **Jazz 7ths:** Add drop-2 root-position shapes for maj7, dom7, min7 (and optionally min7♭5) on string set 4-3-2-1; transpose by root. Optionally add 5-4-3-2 later.
5. **Hover:** When user hovers a chord, resolve `Chord` → preferred shape (open or drop-2) → transpose → pass to ChordDiagram so the hover shows a standard, recognizable grip.

---

## 7. How to show different chord shapes (display and UX)

### 7.1 Genre and style

- **Pop / rock:** Open and barre shapes (CAGED), triads, common 7ths (e.g. C7 x32310). Often 5–6 strings, X/O above nut, familiar to most players.
- **Jazz:** Movable 4-note voicings (drop 2 style), 3–5 strings, root on 6th or 5th string. Rarely open; “start package” = maj7 and m7 shapes on 6 and 5. Dom7 and m7b5 common.
- **Display:** Label shapes by **style** (e.g. “Pop”, “Jazz”) and **variant** (e.g. “Root on 6th”, “Open (full)”, “Jazz (root 5)”). Group or order: Pop first, then Jazz, so users see familiar grips before jazz voicings.

### 7.2 Diagram standards (reminder)

- **X** above nut = mute; **O** = open. When `startFret > 4`, treat open as barre so no open notes in the diagram (conventional for high positions).
- **Dots** = fretted positions. Optional **finger numbers** (1–4, T) inside dots for recommended fingering; can be added to `ChordShape` later.
- **Root** = highlighted (e.g. ring or different color). **Start fret** = “fr. N” when not at nut.
- **Variant selector** = buttons or dropdown so users can switch “Root on 6th”, “Jazz (root 5)”, etc., without changing chord.

### 7.3 Relative shapes across genres

| Quality    | Pop (open/barre)        | Jazz (movable 4-note)              |
|-----------|--------------------------|------------------------------------|
| Major     | E 022100, A x02220      | Root 6: 3x443x (G); Root 5: x3545x (C) |
| Minor     | Em 022000, Am x02210    | Root 6: 3x333x (Gm); Root 5: x3x34x (Cm) |
| Dom7      | E7 020100, A7 x02020, C7 x32310 | Root 6: 3x343x (G7); Root 5: x3234x (C7) |
| Maj7      | Emaj7 021100, Amaj7 x02120 | Root 6: 3x443x; Root 5: x3545x |
| Min7      | Em7 022030, Am7 x02010  | Root 6: 3x333x; Root 5: x3x34x |

Store one template per (quality, type, variant) in a canonical key; transpose by `chord.root` for any key. Use a **style** field (`pop` | `jazz`) so the UI can group or badge shapes.

---

## 8. References (summary)

- **Standard notation:** Fender “How to Read Guitar Chord Charts”; guitar-chord.org; Guitar Habits (X/O, numeric).
- **Open chords:** C x32010, G 320003, D xx0232, E 022100, A x02220, Am x02210, Em 022000, etc.
- **CAGED:** Five open shapes (C, A, G, E, D); E and A as main barre bases.
- **Jazz drop 2:** Jazz Guitar Guide, Premier Guitar, jazz-guitar-licks.com — drop-2 definition, three string sets (6-5-4-3, 5-4-3-2, 4-3-2-1), four inversions per quality; 4-3-2-1 often easiest and brightest.
- **Drop 3:** Same sources; lower priority than drop 2 for an initial set of recognizable jazz shapes.

Using this, the app can drive chord diagrams from the same `Chord` type and tuning while showing **standard and jazz-familiar** fingerings. See §7 for how to **show** different shapes (genre labels, variant selector, diagram conventions).
