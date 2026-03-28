# Plan: Sync Chord Diagrams on Hover

Based on a review of the codebase: there is **no dedicated chord diagram** today. The fretboard shows all chord tones via overlays; chord names come from `notation.ts` and UI formatting. This plan adds **hoverable chord diagrams** that stay in sync with the app’s chord data.

---

## 1. Current state (summary)

| Area | What exists |
|------|-------------|
| **Chord diagram** | None. Only the main Fretboard with note dots from overlays. |
| **Chord notation** | `notation.ts` (Roman numerals); UI builds names like "Cmaj7", "Dm7" from `Chord` + helpers. |
| **Chord data** | `Chord`: `root`, `quality`, `type`, `notes: NoteName[]`. From `chords.ts` and progression generator. |
| **Hover** | Native `title` tooltips and CSS `hover:` only; no shared hover state or diagram. |
| **Positions for a chord** | No stored voicing. Overlays compute “all positions in current range where chord notes appear” via `createMultiChordOverlay` (tuning + chord notes + positions). |

---

## 2. Goal

- **Sync chord diagrams:** A small **chord box** (e.g. 6 strings × 4 frets) showing one chord shape.
- **Trigger on hover:** When the user hovers over a chord (diatonic list, progression list, or secondary dominants), show that chord’s diagram.
- **Single source of truth:** Diagram is derived from the same `Chord` (and tuning) the app already uses; no duplicate theory.

---

## 3. Diagram representation

### 3.1 Option A — Computed from chord notes (recommended first)

- **No new “shape” data.** Reuse existing logic: given a `Chord`, tuning, and a **fixed small range** (e.g. frets 0–4), find all (string, fret) positions where each chord note appears.
- **Implementation:** Use the same approach as overlays: for each note in `chord.notes`, find positions on the mini grid (e.g. 6 strings × 5 frets) where that note sounds. You can reuse `getNoteAtPosition` (tuning + position → note) by iterating over positions and collecting those whose note is in `chord.notes`. Optionally mark **root** (first note in `chord.notes`) with a different style.
- **Pros:** No new music logic; always in sync with `Chord.notes`.  
- **Cons:** May show many dots (all possible positions in the range); not a single “classic” voicing. Can be refined later with a “prefer fewer frets” or “prefer lowest position” filter.

### 3.2 Option B — Stored chord shapes (later)

- Add a **ChordShape** type: e.g. `{ positions: FretboardPosition[], mutedStrings?: number[], openStrings?: number[] }` and optional metadata (minFret, barre).
- Store or compute one shape per chord (e.g. common open and barre shapes). Render that in the chord box.
- **Pros:** Clean, familiar chord charts.  
- **Cons:** Requires a shape database or algorithm; must stay in sync with chord names.

**Recommendation:** Start with **Option A** (computed from `Chord` + tuning + small range). Add Option B later if you want “one canonical shape” per chord.

---

## 4. ChordDiagram component

- **Props:** `chord: Chord`, `tuning: Tuning`, `maxFrets?: number` (e.g. 4 or 5), optional `label?: string`.
- **Rendering:**
  - Mini grid: 6 rows (strings, low to high), 1 + `maxFrets` columns (nut + frets). Use the same string order as the main Fretboard.
  - For each (string, fret) in the range, if `getNoteAtPosition(tuning, { string, fret })` is in `chord.notes`, draw a dot. Optionally use a different color or ring for the root (e.g. `chord.notes[0]`).
  - Optional: “X” above the nut for muted strings, “O” for open (note in chord at fret 0). Muted = string not used in any position in the chosen range for this chord (heuristic).
- **Styling:** Reuse or mirror the main Fretboard’s dot/ring styling (e.g. from overlays / `SCALE_DEGREE_COLORS` for root vs other). Keep it compact so it fits in a tooltip or small panel.
- **Accessibility:** `aria-label` with chord name; ensure keyboard users can trigger the same info (e.g. focus + show diagram, or a “Show diagram” control).

---

## 5. Where to compute “positions” for the diagram

- **Reuse existing helpers:**  
  - `getNoteAtPosition(tuning, position)` from `fretboard.ts` (or `tuning.getNoteAtFret`).  
  - No new functions in `src/music/` required for Option A: in the UI (or a small util under `src/ui/`), loop over `position` in the mini grid (e.g. strings 0–5, frets 0–maxFrets), collect positions where `chord.notes.includes(getNoteAtPosition(tuning, position))`.
- **Root emphasis:** First note in `chord.notes` is the root; pass that into the component so the root dot can be styled differently.

---

## 6. Hover state and data flow

### 6.1 Where the diagram is shown

- **Option 1 — In-panel:** Show the ChordDiagram inside `ChordsAndProgressionPanel` (e.g. above or below the chord list, or in a small “Preview” area). When the user hovers a chord in the diatonic list or progression list, set `hoveredChord` (and optional `hoveredDegree` or `hoveredGeneratedChord`) and render `<ChordDiagram chord={hoveredChord} tuning={STANDARD_TUNING} />` in that panel.
- **Option 2 — Global (e.g. next to Fretboard):** Lift state to `page.tsx`: `hoveredChord: Chord | null`, `setHoveredChord`. Pass a callback (e.g. `onChordHover(chord)` / `onChordHoverEnd()`) to `ChordsAndProgressionPanel` and to any progression/secondary-dominant list. Render the ChordDiagram in `page.tsx` near the main Fretboard so it’s visible regardless of which tab is active.

**Recommendation:** Start with **Option 1** (diagram in the same panel as the chord list). If you want the diagram visible while browsing the fretboard or other tabs, move to Option 2.

### 6.2 Hover triggers

| Place | Action |
|-------|--------|
| **Diatonic Chords tab** | On each chord button: `onMouseEnter` set `hoveredChord = getChordByDegree(keyContext, degree, chordType)`, `hoveredDegree = degree`; `onMouseLeave` clear `hoveredChord`. |
| **Progression Generator tab** | On each progression chord chip: `onMouseEnter` set `hoveredChord = generatedChord.chord`; `onMouseLeave` clear. |
| **Secondary Dominants tab** | On each secondary-dominant card: `onMouseEnter` set `hoveredChord = entry.dominantChord` (and optionally resolution chord on a second hover target). |

If the diagram is in the same panel, `hoveredChord` (and optional label) can live in `ChordsAndProgressionPanel` state. If you later move the diagram to the page, replace with callbacks that call `setHoveredChord` from `page.tsx`.

---

## 7. Optional: main Fretboard highlight on hover

- When a chord is hovered, optionally highlight **only** that chord’s positions on the main Fretboard (dim or hide other overlays for the duration of the hover).
- **Implementation:** In `page.tsx`, maintain `hoveredChord: Chord | null`. When non-null, build an overlay that marks only positions belonging to `hoveredChord` (e.g. reuse the same logic as chord overlays: positions where `getNoteAtPosition(tuning, pos)` is in `hoveredChord.notes`). Combine with existing overlays so that the hover overlay takes precedence (e.g. brighter dots for hovered chord, dimmer for the rest). Pass `hoveredChord` (or a precomputed “hover overlay”) into the overlay pipeline.
- This is optional and can be added after the chord diagram itself works.

---

## 8. Implementation order

1. **ChordDiagram component** — Implement the mini grid (6×N frets), dots from `Chord` + tuning + `getNoteAtPosition`, optional root styling. No hover yet.
2. **Hover state in ChordsAndProgressionPanel** — Add `hoveredChord`, `hoveredDegree` (or similar); render ChordDiagram when `hoveredChord` is set (e.g. above the tab content).
3. **Attach hover to Diatonic Chords** — `onMouseEnter`/`onMouseLeave` on each chord button to set/clear `hoveredChord`.
4. **Attach hover to Progression and Secondary Dominants** — Same for progression chips and secondary-dominant cards.
5. **(Optional)** Move diagram to `page.tsx` and add main Fretboard highlight on hover.

---

## 9. Files to add or touch

| Item | Action |
|------|--------|
| **ChordDiagram component** | New: `src/ui/ChordDiagram.tsx` (or `ChordBox.tsx`). Uses `Chord`, `Tuning`, `getNoteAtPosition` from `@/music/fretboard`. |
| **ChordsAndProgressionPanel** | Add `hoveredChord` state (and optional label); render ChordDiagram when set; add `onMouseEnter`/`onMouseLeave` on chord buttons, progression items, secondary-dominant cards. |
| **page.tsx** | Only if you choose global diagram or Fretboard highlight: add `hoveredChord` and pass callback down; optionally add hover overlay to overlay pipeline. |
| **src/music/** | No new theory; reuse `getNoteAtPosition`, `Chord`, tuning. |

---

## 10. Sync and single source of truth

- **Chord data:** Diagram always receives a `Chord` from the app (diatonic, progression, or secondary dominant). Same `Chord` type and same `notes` the rest of the app uses.
- **Positions:** Derived in the UI (or a small util) from `chord.notes` + tuning + grid range via `getNoteAtPosition`. No duplicate note or interval logic.
- **Notation:** Chord label on or under the diagram can use the same formatting as elsewhere (e.g. `formatChordNameShort(chord)` or the Roman + name already shown on the button).

This keeps chord diagrams in sync with the app’s chord notions and avoids duplicating music theory.
