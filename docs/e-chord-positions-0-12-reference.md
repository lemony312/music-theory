# E chord (E major) — all positions 0–12 reference

Reference for **E major** in every position from fret 0 to 12. Notation: **low E (string 0) → high E (string 5)**. `x` = mute, `0` = open, numbers = fret. **Root string** = which string has the root E (0–5). Standard tuning (E A D G B E).

**Where E (root) lives in 0–12:**  
- String 0 (6th): frets **0**, **12**  
- String 1 (5th): fret **7**  
- String 2 (4th): fret **2**  
- String 3 (3rd): fret **9**  
- String 4 (2nd): fret **5**  
- String 5 (1st): frets **0**, **12**

So root-position voicings (E in bass) only exist at **0, 2, 5, 7, 9, 12**. The other frets (1, 3, 4, 6, 8, 10, 11) have no E on any string in range 0–12, so we list the nearest position or an inversion there.

---

## E major triad — by position (fret 0–12)

| Fret | Root string | Shape / variant      | Notation (s0 s1 s2 s3 s4 s5) | Notes                    |
|------|-------------|----------------------|-----------------------------|--------------------------|
| **0**  | 0, 5        | E form (open)        | 0 2 2 1 0 0                 | 022100 — common open E   |
| **0**  | 0, 5        | G-style (open)       | 0 0 1 3 2 0                 | E B E G# B E             |
| **1**  | —           | *(no E at fret 1)*   | —                           | Use position 0 or 2       |
| **2**  | 2 (4th)     | Root on D (triad)    | x x 2 4 5 4                 | xx2454 — 3-note on 4-3-2 |
| **2**  | 2           | D-form style         | x x 2 4 5 2                 | xx2452 — root on 4th     |
| **3**  | —           | *(no E at fret 3)*   | —                           | Use position 2 or 5       |
| **4**  | —           | *(no E at fret 4)*   | —                           | Use position 2 or 5       |
| **5**  | 1 (5th)     | C form @ 5           | x 5 4 4 3 2                 | x54432 — root on 5th     |
| **6**  | —           | *(no E at fret 6)*   | —                           | Use position 5 or 7       |
| **7**  | 1 (5th)     | A form (barre)       | x 7 9 9 9 7                 | x79997 — root on 5th     |
| **8**  | 0 (6th)     | G form (barre)       | 11 10 8 8 8 11               | Root on 6th; was 320003 +(−4) then +12, 0→8 |
| **9**  | 3 (3rd)     | Root on G (triad)    | x x 9 11 9 9                 | xx 9 11 9 9 — 3-note     |
| **9**  | 3           | Triad 3-2-1          | x x x 9 9 12                | xxx 9 9 12               |
| **10** | —           | *(no E at fret 10)*  | —                           | Use position 9 or 12      |
| **11** | —           | *(no E at fret 11)*  | —                           | Use position 9 or 12      |
| **12** | 0, 5        | E form (octave)      | 12 14 14 13 12 12           | Root on 6th and 1st      |

---

## Compact “by fret” checklist (0–12)

| Fret | Has root E? | E major voicing(s) |
|------|-------------|---------------------|
| 0    | Yes (6th, 1st) | 022100 (E form); 001320 (inversion) |
| 1    | No          | — |
| 2    | Yes (4th)   | xx2454 (root on D) |
| 3    | No          | — |
| 4    | No          | — |
| 5    | Yes (5th)   | x54432 (C form) |
| 6    | No          | — |
| 7    | Yes (5th)   | x79997 (A form barre) |
| 8    | Yes (6th)   | 11 10 8 8 8 11 (G form barre) |
| 9    | Yes (3rd)   | xx 9 11 9 9 or xxx 9 9 12 |
| 10   | No          | — |
| 11   | No          | — |
| 12   | Yes (6th, 1st) | 12 14 14 13 12 12 (E form) |

---

## Validation of instructions

1. **Notation** — Strings are indexed 0 (low E) to 5 (high E); each cell is `x`, `0`, or fret number. Matches app and docs.
2. **Root string** — Identifies which string carries the root E; matches `ChordShape.rootString` and transposition (template root + semitones = chord root).
3. **Positions 0–12** — Root E exists only at frets **0, 2, 5, 7, 9, 12** on some string; so we get **6 root positions** for E, not 13. Frets 1, 3, 4, 6, 8, 10, 11 have no E in range → instructions are consistent: “all positions 0–12” means “every fret where a root-position E voicing exists” plus inversions/alternate grips where useful.
4. **Transpose** — For another root (e.g. C), take a template (e.g. E form 022100), add `semitones = getNoteIndex(C) - getNoteIndex(E)`, shift frets, apply +12 if needed → same logic as in `chordShapes.ts`.

---

## E major 7 (optional)

| Fret | Root string | Notation (s0…s5)     | Notes        |
|------|-------------|----------------------|--------------|
| 0    | 0           | 0 2 1 1 0 0          | Emaj7 open   |
| 7    | 1           | x 7 9 8 9 7          | A-form maj7  |
| 9    | 3           | x x 9 11 9 8         | Root on G    |
| 12   | 0           | 12 14 13 13 12 12    | E form @ 12  |

---

This sample confirms: the instructions are valid; “all positions 0–12” yields one voicing per fret **where the root exists** (0, 2, 5, 7, 9, 12 for E), with gaps at 1, 3, 4, 6, 8, 10, 11 unless we use inversions or different root strings.
