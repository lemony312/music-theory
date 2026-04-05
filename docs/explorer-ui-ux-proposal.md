# Music Theory Explorer: UI/UX Design Proposal

## 1. Recommended Primary Visualization Pattern: Contextual Sidebar with Progressive Disclosure Cards

**Rationale.** The strongest pattern for this app is NOT a force-directed graph or knowledge graph:

- **Force graphs become unreadable** when musical relationships are dense. Every key connects to its relative minor, dominant, subdominant, parallel minor, modes, and diatonic chords. A 12-key graph with all relationships would be a hairball.
- **The app already has a circular layout** (Circle of Fifths) that handles the cyclic key relationship. A second graph view would compete with it.
- **The user's mental model is linear exploration**, not spatial mapping. A guitarist thinks: "I'm in C major, what are my options?" -- not "show me all relationships at once."

**The recommended pattern is a Context Panel** -- a right-side panel that shows "where you are" and "where you can go" using progressive disclosure cards. Think of it as a combination of:

- **Breadcrumb navigation** (like Obsidian's graph local view) showing the current exploration path: `C Major > Dorian Mode > D Dorian`
- **Relationship cards** (like Brilliant.org's concept cards) that show one level of related concepts, expandable on click
- **The existing Circle of Fifths** enhanced to serve as the spatial anchor point

---

## 2. Interaction Model

**Core interaction: "Start here, explore outward."**

The explorer always has a **focus node** -- the current musical context (e.g., "C Major"). From that focus, the user sees categorized relationship cards arranged in a sidebar. Each card is a door to a related concept. Clicking a card makes that concept the new focus and pushes the previous one onto a history stack.

**Navigation flows:**

1. **Click a relationship card** -- the explorer transitions to the new concept. The breadcrumb updates. The fretboard and overlays update to reflect the new context.

2. **Breadcrumb backtracking** -- click any ancestor in the breadcrumb to jump back. This is the "undo" mechanism.

3. **"What changes?" diff view** -- when hovering or previewing a relationship card, the fretboard shows a ghost overlay of what would change. For example, hovering "Switch to G Major" dims the F note and ghosts in F#.

4. **Pinning** -- users can pin the current focus to a "comparison shelf" at the bottom. This lets them compare two keys/modes/chords side by side on the fretboard.

**State management.** The explorer's state is a stack of focus nodes. Each node stores `{ type: 'key' | 'mode' | 'chord' | 'progression', data: Key | Mode | Chord, ... }`. This stack lives in `page.tsx` alongside existing state and drives both the explorer sidebar and the fretboard overlays.

---

## 3. Information Architecture: What's Shown at Each Level

### Level 0: Key Focus (e.g., "C Major")

The default view when the explorer opens. Shows:

- **Identity**: Key name, scale notes, key signature
- **Relationship cards** grouped into categories:
  - **Nearby Keys**: Dominant (G), Subdominant (F), Relative minor (Am), Parallel minor (Cm) -- each card shows shared-note count (e.g., "6 of 7 notes shared")
  - **Modes**: 7 mode cards (Ionian through Locrian) showing the mode root and characteristic note. The current mode is highlighted.
  - **Diatonic Chords**: 7 diatonic chords with harmonic function labels (Tonic, Predominant, Dominant)
  - **Harmonic Devices**: Secondary dominants, borrowed chords, tritone substitutions

### Level 1: Mode Focus (e.g., "D Dorian from C Major")

- **Identity**: Mode name, root, parent key, characteristic intervals
- **"What changed" diff**: Which notes differ from the parent major scale
- **Mood/character label**: e.g., "Minor with a bright 6th -- jazzy, soulful"
- **Common progressions** in this mode
- **Related modes**: Other modes from the same parent key, plus the same mode from neighboring keys

### Level 2: Chord Focus (e.g., "Am7")

- **Identity**: Chord name, notes, intervals, harmonic function in the current key
- **Shapes**: Reuse existing ChordDiagram component
- **Substitutions**: What chords can replace this one?
- **"This chord in other keys"**: Where does Am7 appear as a diatonic chord?
- **Voice leading**: Which chord tones move when going to neighboring chords

### Level 3: Transformation Focus (e.g., "C Major to G Major modulation")

- **Pivot chords**: Chords shared by both keys
- **What changes**: Which single note changes
- **Scale comparison**: Side-by-side or diff view on the fretboard
- **Suggested modulation paths**: Progression snippets that smoothly move between keys

---

## 4. Layout Recommendation

**Primary recommendation: Collapsible right sidebar panel, 320-400px wide.**

- The current layout is a single-column `max-w-7xl` centered layout (~1100-1200px wide)
- A right sidebar fits naturally. On screens 1440px+, it sits alongside the fretboard without obscuring it. On smaller screens, it overlays as a slide-in drawer.
- The fretboard (containerWidth ~600px) does not need the full 1100px, so there is room.

**Layout structure:**

```
<main>
  <div className="flex">
    <!-- Left: existing content (fretboard, controls, chords) -->
    <div className="flex-1 max-w-4xl">
      ... existing cards ...
    </div>

    <!-- Right: Explorer sidebar -->
    <aside className="w-96 shrink-0 sticky top-8">
      <ExplorerPanel ... />
    </aside>
  </div>
</main>
```

The sidebar is `sticky` so it scrolls with the viewport. A toggle button ("Explore" with a compass icon) collapses/expands it.

**Mobile layout:** On screens below 1024px, the sidebar becomes a bottom sheet (slide-up drawer). On screens below 640px, it opens as a full-screen modal with a back button.

---

## 5. Component Breakdown

| Component | Purpose |
|-----------|---------|
| `ExplorerPanel` | Top-level sidebar container. Manages the focus stack. |
| `ExplorerBreadcrumb` | Shows the exploration path. Each crumb is clickable. |
| `RelationshipCard` | A single clickable card showing a related concept. |
| `RelationshipGroup` | Groups cards by category with a collapsible header. |
| `KeyFocusView` | Explorer view when focused on a key. |
| `ModeFocusView` | Explorer view when focused on a mode. |
| `ChordFocusView` | Explorer view when focused on a chord. |
| `TransformationView` | Explorer view for key-to-key modulation. |
| `ScaleDiffIndicator` | Shows which notes change between two scales. |
| `PreviewOverlay` | Ghost preview of changes on the fretboard. |

**Existing components that need minor modifications:**

- `page.tsx` -- Add explorer state (focus stack), sidebar layout
- `Fretboard.tsx` -- Accept optional `previewOverlays` prop for ghost/dimmed preview dots
- `ChordsAndProgressionPanel.tsx` -- Add optional "Open in Explorer" links

---

## 6. Wireframe Descriptions

### Screen A: Key Focus -- "Exploring C Major"

```
+------------------------------------------+  +-----------------------------+
| Controls: C Major, Frets 0-9             |  | EXPLORER          [x close]|
+------------------------------------------+  |                             |
| Fretboard                                |  | C Major > (breadcrumb)      |
| [scale degree dots on neck as today]     |  |                             |
|                                          |  | NEARBY KEYS          [v]   |
+------------------------------------------+  | | G Major    6/7 shared   | |
| Diatonic Chords | Progression | ...      |  | | F Major    6/7 shared   | |
| [existing tab panel content]             |  | | A minor    7/7 shared   | |
+------------------------------------------+  |                             |
| Chord Shapes -- C                        |  | MODES                [v]   |
+------------------------------------------+  | [Ion] [Dor] [Phr] [Lyd]   |
                                              | [Mix] [Aeo] [Loc]         |
                                              |                             |
                                              | HARMONIC FUNCTION    [v]   |
                                              | Tonic: I, iii, vi          |
                                              | Predom: ii, IV             |
                                              | Dominant: V, vii*          |
                                              +-----------------------------+
```

### Screen B: Mode Focus -- "D Dorian from C Major"

```
+-----------------------------+
| C Major > D Dorian          |
|                             |
| D DORIAN                   |
| Root: D  Parent: C Major   |
| Notes: D E F G A B C       |
| "Jazzy, soulful, bluesy"   |
|                             |
| VS D MAJOR (same root)     |
| 2 notes differ: F vs F#,   |
| C vs C#                     |
|                             |
| COMMON PROGRESSIONS        |
| i - IV - i (Dm - G - Dm)   |
|                             |
| SIBLING MODES (from C)     |
| [E Phrygian] [F Lydian]    |
+-----------------------------+
```

### Screen C: Transformation -- "C Major to G Major"

```
+-----------------------------+
| C Major > G Major           |
|                             |
| WHAT CHANGES               |
| F becomes F# (1 note)      |
|                             |
| PIVOT CHORDS               |
| G: I in G, V in C          |
| Am: ii in G, vi in C       |
| Em: vi in G, iii in C      |
| C: IV in G, I in C         |
|                             |
| SUGGESTED PATH             |
| C - Am - D7 - G            |
|                             |
| [Apply G Major as key]     |
+-----------------------------+
```

### Screen D: Chord Focus -- "Am7 in C Major"

```
+-----------------------------+
| C Major > Am7               |
|                             |
| Am7: A C E G               |
| Function: TONIC (vi7)      |
|                             |
| SUBSTITUTIONS              |
| C6 (shares A,C,E,G)       |
| Fmaj7 (shares A,C,E)      |
|                             |
| IN OTHER KEYS              |
| vi7 in C, ii7 in G,       |
| iii7 in F                   |
|                             |
| VOICE LEADING TO:          |
| -> Dm7: smooth (step)      |
| -> G7: falling (step)      |
+-----------------------------+
```

---

## 7. Accessibility and Mobile

- **Keyboard navigation**: Relationship cards are `<button>` elements. Tab order follows visual order.
- **Screen reader**: `aria-label` on cards (e.g., "Navigate to G Major, 6 of 7 notes shared"). Breadcrumb uses `<nav aria-label="Explorer navigation">`.
- **Color**: Reuses existing `SCALE_DEGREE_COLORS`. `ScaleDiffIndicator` uses both color AND text markers.
- **Reduced motion**: Preview overlay shows static badge instead of animation when `prefers-reduced-motion` is enabled.
- **Focus trapping**: When sidebar is open as drawer on mobile, focus is trapped within it. Escape key closes it.

---

## Key Design Decisions Summary

1. **Sidebar, not graph.** Progressive disclosure cards avoid visual noise while providing structured exploration.
2. **Fretboard stays visible.** Every exploration action immediately reflects on the fretboard.
3. **Hover preview with diff overlay.** Showing F# appearing while F dims is worth more than text explanation.
4. **History stack, not spatial graph.** Users explore linearly. Breadcrumb fits better than a 2D canvas.
5. **Reuse existing components.** ChordDiagram, overlay system, SCALE_DEGREE_COLORS all reused directly.
6. **No new music theory modules needed initially.** Pivot chord computation and mode comparison can be derived from existing functions.
