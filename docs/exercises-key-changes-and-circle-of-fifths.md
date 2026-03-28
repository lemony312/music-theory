# Teaching Exercises: Key Changes & Circle of Fifths

A structured guide for designing **lessons and exercises** in the music-theory app to help guitar students practice **modulation** and **movement on the circle of fifths**. The app provides: circle of fifths (`getCircleOrder`, `getNextFifth`, `getPrevFifth`, `getRelativeMinorRoot`, `getKeySignatureNotes`), chord shapes (E-form, A-form, transposed), progressions, fretboard visualization, and key/mode controls.

---

## 1. Exercise Types

Six distinct exercise types that practice key changes and/or moving around the circle:

| # | Type | Focus | Brief description |
|---|------|--------|-------------------|
| 1 | **Circle navigation (naming)** | Knowing the circle | Name the next/previous key on the circle; identify relative minor; name key-signature notes. |
| 2 | **Same progression, new key (one step)** | One-step modulation | Play a short progression (e.g. I–IV–I) in one key, then in the key one step clockwise (or counter-clockwise) on the circle. |
| 3 | **Same shape, new root (fifths)** | Movable shapes + circle | Play the same chord shape (e.g. E-form or A-form) for roots that are one fifth apart (e.g. C → G → D), noticing how the grip moves on the neck. |
| 4 | **Modulate and play the scale** | Key change + fretboard | Change key by one step on the circle, then play the new major or natural minor scale in a chosen position; compare which frets/positions change. |
| 5 | **Pivot chords between adjacent keys** | Harmony | Find chords that belong to both the current key and the key one step away (e.g. C major and G major share G, C, Em, Am); use one as a pivot to modulate. |
| 6 | **Multi-step circle + relative minor** | Intermediate navigation | Move 2–3 steps on the circle and/or switch between major and its relative minor; play a short progression in each key and relate them via the circle. |

These can be implemented as separate “exercise modes” or as a single “Exercises” panel with type selector.

---

## 2. Progression by Difficulty

Order exercises from **beginner** to **intermediate** so students build confidence before tackling pivot chords and multi-step modulation.

| Level | Focus | Exercise types |
|-------|--------|----------------|
| **Beginner (1)** | Naming keys on the circle, one-step modulation, same shape in two keys | Circle navigation (naming), Same progression new key (one step), Same shape new root (fifths) |
| **Intermediate (2)** | Playing the new scale after modulating, understanding shared chords | Modulate and play the scale, Pivot chords between adjacent keys |
| **Intermediate+ (3)** | Multi-step movement, relative minor, combining concepts | Multi-step circle + relative minor |

Suggested sequence for a lesson block: **1 → 2 → 3 → 4 → 5 → 6** (with difficulty tags so the app can filter or order by level).

---

## 3. Guitar-Specific Ideas

Exercises are tied to the **fretboard** and the app’s **chord shapes** and **key/position UI**:

- **Same shape, new key**  
  Use `getChordShapesForChord()` for E-form (root on 6th) and A-form (root on 5th). When the root moves by a fifth, the shape moves to a new fret range; the app can show the chord diagram for “current” and “next” key so the student sees the same grip in a new position.

- **Barre positions**  
  When the root is not an open chord (e.g. E-form for C at fret 8), the diagram already uses `startFret` and barre-style display. Exercises can explicitly say “play the E-form barre at the correct fret for this root.”

- **Scale positions that shift**  
  The fretboard uses `keyContext` (root + scale) and overlays for scale degrees. When the key changes via `getNextFifth` / `getPrevFifth`, the same “position shape” (e.g. one octave of the scale in a 4–5 fret box) moves to different frets; the app can show “scale in Key A” then “scale in Key B” with the same fingering pattern highlighted.

- **Circle of fifths UI**  
  The app’s Circle of Fifths component already shows current key, V (next fifth), IV (prev fifth), and relative minor. Exercises can say “click the next key clockwise” or “we’re in C; the next key clockwise is G—select G major.”

- **Key controls**  
  Key/mode controls (root + scale type) are the natural place to “set” the key for each step of an exercise (e.g. “Set key to G major” after modulating from C).

---

## 4. Suggested Exercise List (Structured)

For each exercise: **name**, **objective**, **steps** (what the student does), **app support** (what the app could show or do), and **difficulty (1–3)**.

---

### Exercise 1: Name the next and previous key

- **Objective:** Know which key is one step clockwise (next fifth) and one step counter-clockwise (prev fifth) on the circle.
- **Steps:**
  1. Set the app key to a given major key (e.g. C).
  2. Without looking at the circle, say (or write) the key that is **one step clockwise** (up a fifth) and the key that is **one step counter-clockwise** (up a fourth).
  3. Check using the Circle of Fifths: next = V, previous = IV.
- **App support:** Show circle with current key highlighted; optionally dim other keys and add labels “Next (V)” and “Prev (IV)” for the two neighbors. Optionally, a “Quiz” mode: “What is the next key after F?” with multiple choice.
- **Difficulty:** 1

---

### Exercise 2: Name the relative minor

- **Objective:** For any major key, name its relative minor (scale degree 6) and understand they share the same key signature.
- **Steps:**
  1. Set the app to a major key (e.g. G).
  2. Say the relative minor key (e.g. Em).
  3. Switch the app to that minor key and confirm the key-signature notes are the same (`getKeySignatureNotes` for major vs natural minor).
- **App support:** Circle shows relative minor; key signature panel or a small “Key signature” display shows the seven notes for current key; when switching to relative minor, show that the note set is unchanged.
- **Difficulty:** 1

---

### Exercise 3: I–IV–I in two keys (one-step modulation)

- **Objective:** Play the same progression in the current key and in the key one step clockwise on the circle (e.g. C then G).
- **Steps:**
  1. Set key to C major. Play I–IV–I (C–F–C). Use the app’s chord list or progression panel to see/hear the chords.
  2. Change key to G major (one step clockwise). Play I–IV–I (G–C–G) in the new key.
  3. Repeat from another starting key (e.g. F → C, or D → A).
- **App support:** Key selector + progression generator or chord-by-degree panel. Option: “Exercise mode: I–IV–I” that suggests “Play in [current key]” then “Modulate: set key to [getNextFifth(root)] and play again.” Show circle with “From” and “To” keys highlighted.
- **Difficulty:** 1

---

### Exercise 4: Same chord shape, roots a fifth apart

- **Objective:** Play the same physical grip (e.g. E-form major) for three roots in circle order (e.g. C, G, D) and feel how the hand moves up/down the neck.
- **Steps:**
  1. Choose a shape: E-form major (root on 6th string) or A-form major (root on 5th string).
  2. Play the chord for root C (e.g. E-form C at fret 8). Then G (fret 3), then D (fret 10)—or in circle order that fits your fret range.
  3. Say each root name as you play. Option: do the same with minor (E-form or A-form minor).
- **App support:** Chord diagram for each of the three chords in sequence (e.g. C, G, D) using `getChordShapesForChord` for the same variant (e.g. “Root on 6th”); show fret numbers so the student sees the position shift. Fretboard with chord overlay for current chord.
- **Difficulty:** 1

---

### Exercise 5: Modulate one step and play the new scale

- **Objective:** After changing key by one step on the circle, play the new scale in one position and notice how the pattern shifts.
- **Steps:**
  1. Set key to C major. Play one octave of the major scale in a comfortable position (e.g. frets 0–3 or 5–8).
  2. Change key to G major (one step clockwise). Play the same “position shape” (same frets/strings pattern) for G major—it will be in a different fret range if you want the same pattern.
  3. Optionally do the same C → F (one step counter-clockwise).
- **App support:** Key selector; fretboard scale overlay tied to `keyContext`. Option: “Exercise: scale after modulation” that sets key to `getNextFifth(root)` and highlights the scale; show “Previous key” and “Current key” so the student sees the shift.
- **Difficulty:** 2

---

### Exercise 6: Pivot chords between two adjacent keys

- **Objective:** Find chords that belong to both the current key and the key one step away, and use one as a pivot to modulate.
- **Steps:**
  1. Set key to C major. Identify key-signature notes (e.g. using the app).
  2. Consider G major (one step clockwise). Which diatonic chords in C are also diatonic in G? (e.g. G, C, Em, Am.)
  3. Play a short progression in C that ends on one of these (e.g. C–F–G). Then treat G as the new tonic and continue in G (e.g. G–C–D–G). The G chord is the pivot.
  4. Repeat with another pair (e.g. C and F; pivot could be C or F).
- **App support:** Show “Current key” and “Adjacent key” (e.g. `getNextFifth(root)`); list diatonic chords for both keys (e.g. from `getChordByDegree` or diatonic triads/sevenths); highlight chords that appear in both lists as “Pivot chords.” Progression panel could suggest “End on [pivot] then continue in [new key].”
- **Difficulty:** 2

---

### Exercise 7: Multi-step circle and relative minor

- **Objective:** Move 2–3 steps on the circle and/or switch between a major key and its relative minor; play a short progression in each key.
- **Steps:**
  1. Start in C major. Play I–V–I (C–G–C).
  2. Move two steps clockwise: C → G → D. Set key to D major. Play I–V–I (D–A–D).
  3. From D major, switch to its relative minor (Bm). Play i–v–i (Bm–F♯m–Bm).
  4. Name the keys you used and their positions on the circle.
- **App support:** Circle of fifths with current key and optional “path” (e.g. C → G → D); key selector for root and scale (major/natural minor); `getRelativeMinorRoot` to suggest the relative minor. Progression generator for each key.
- **Difficulty:** 3

---

## 5. Optional Sample Scripts

Two word-for-word scripts the student can follow.

---

### Script A: “One-step modulation (I–IV–I)”

1. Open the app and set the key to **C major**.
2. Look at the Circle of Fifths. The key one step **clockwise** from C is **G** (the next fifth).
3. In C major, play **I–IV–I**: that’s **C**, then **F**, then **C**. Use the chord diagram or fretboard if you need the shapes. Play slowly, one chord per bar (or two bars per chord).
4. Now change the app key to **G major** (one step clockwise on the circle).
5. In G major, play **I–IV–I**: **G**, then **C**, then **G**. Same rhythm as before.
6. You’ve modulated from C to G. Repeat steps 3–5 until it feels smooth. Then try starting from **F major** and modulating one step clockwise to **C major** (F–B♭–F, then C–F–C).

---

### Script B: “Same E-form shape, three keys on the circle”

1. Set the app to **C major**. Choose the **E-form major** chord (root on the 6th string). The app shows the grip for C (barre at fret 8). Play it.
2. The next key clockwise on the circle is **G**. Select **G major**. The same E-form shape for G is at **fret 3** (open position). Play it.
3. The next key after G is **D**. Select **D major**. The same E-form for D is at **fret 10**. Play it.
4. You’ve played the **same grip** for C, G, and D—three keys in a row on the circle. Notice how the shape moved: 8th fret → 3rd → 10th. Say “C … G … D” as you play.
5. Optional: go backwards (D → G → C) or do the same with **A-form** (root on 5th string) for C, F, and B♭.

---

## 6. Implementation Notes (for app features)

- **Exercise mode / panel:** A dedicated “Exercises” section could list the above by name and difficulty; selecting one sets the key, shows the circle state, and displays step-by-step instructions and optional “App support” elements.
- **Circle highlights:** Use `getNextFifth(currentKey.root)` and `getPrevFifth(currentKey.root)` to highlight “next” and “prev” keys; use `getRelativeMinorRoot(currentKey.root)` when in major to show relative minor.
- **Chord shapes:** Reuse `getChordShapesForChord(chord)` and filter by `variantLabel` (e.g. “Root on 6th”) to show the same shape for multiple roots in circle order.
- **Pivot chords:** For keys `K1` and `K2` (e.g. C and G), compute diatonic triads for both (e.g. `generateDiatonicTriads({ root: K1, scale: 'major' })` and same for K2); intersect by chord name (root + quality) to list pivot chords.
- **Progression by degree:** Use `getChordByDegree(key, degree, chordType)` for I–IV–I or I–V–I in any key; key can be updated via existing key controls when the exercise says “modulate.”

This document can drive a future “Lessons” or “Exercises” feature in the app, with minimal new logic (mostly wiring existing APIs to guided steps and UI highlights).
