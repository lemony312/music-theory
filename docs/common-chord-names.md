# Common chord names

A reference list of chord types and how they map to the app’s **quality** and **type** (triad vs seventh). Useful for UI labels, chord banks, and theory explanations.

---

## Triads (3 notes: root, 3rd, 5th)

| Common name   | Quality     | Example | Notes                    |
|---------------|-------------|---------|--------------------------|
| **Major**     | major       | C, G    | 1, 3, 5                  |
| **Minor**     | minor       | Am, Dm  | 1, ♭3, 5                 |
| **Diminished**| diminished  | B°, Bdim| 1, ♭3, ♭5                |
| **Augmented** | augmented   | C+, Caug| 1, 3, ♯5                 |

---

## Seventh chords (4 notes: root, 3rd, 5th, 7th)

| Common name      | Quality     | Type    | 7th  | Example | Notes                    |
|------------------|-------------|---------|------|---------|--------------------------|
| **Major 7**      | major       | seventh | ♯7  | Cmaj7, CΔ7 | 1, 3, 5, 7               |
| **Minor 7**      | minor       | seventh | ♭7  | Am7, Dm7 | 1, ♭3, 5, ♭7             |
| **Dominant 7**   | major*      | seventh | ♭7  | G7, C7  | 1, 3, 5, ♭7 (V in key)   |
| **Diminished 7** | diminished  | seventh | ♭♭7 | B°7     | 1, ♭3, ♭5, ♭♭7 (dim7)    |
| **Half-diminished 7** | diminished | seventh | ♭7 | Bø7, Bm7♭5 | 1, ♭3, ♭5, ♭7 (min7♭5) |
| **Minor-major 7**| minor       | seventh | ♯7  | Am(maj7)| 1, ♭3, 5, 7 (rare)       |
| **Augmented 7** | augmented   | seventh | ♯7  | C+7     | 1, 3, ♯5, 7 (rare)       |

\* In the app, dominant 7 is stored as `quality: 'major'`, `type: 'seventh'`, with a **minor 7th** interval (detected via `hasMinorSeventh(chord)`). So “dominant 7” is a **name** for that specific combination, not a separate quality.

---

## Summary by app fields

- **ChordQuality:** `'major' | 'minor' | 'diminished' | 'augmented'`
- **ChordType:** `'triad' | 'seventh'`

**Common chord “names” as (quality, type) or special case:**

| Chord name   | quality    | type    | Special?        |
|--------------|------------|---------|------------------|
| Major        | major      | triad   | —                |
| Minor        | minor      | triad   | —                |
| Diminished   | diminished | triad   | —                |
| Augmented    | augmented  | triad   | —                |
| Major 7      | major      | seventh | —                |
| Minor 7      | minor      | seventh | —                |
| **Dominant 7** | major    | seventh | Yes (major + ♭7) |
| Diminished 7 / Half-dim 7 | diminished | seventh | — (7th varies) |

---

## Optional extensions (not in app yet)

- **Ninth chords:** add 9th (e.g. C9, Cm9)
- **Sixth chords:** add 6th (e.g. C6, Am6)
- **Sus chords:** sus2, sus4 (replace 3rd)
- **Add chords:** add9, add11 (add note without full extension)
- **Altered:** 7♭9, 7♯9, 7♭5, 7♯5 (common in jazz)

This list covers what the app currently models; the “Optional extensions” row is for future reference.
