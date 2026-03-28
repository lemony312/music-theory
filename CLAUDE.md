# Music Theory Guitar Fretboard App

A teaching and exploration tool for guitar music theory. Interactive fretboard with scale/chord overlays, diatonic chords, progressions, secondary dominants, circle of fifths, and chord diagrams.

## Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Testing:** Vitest
- **Path alias:** `@/*` maps to `./src/*`

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm test` — Run all tests (vitest)
- `npm run test:ui` — Vitest UI mode

## Architecture

### `src/music/` — Pure music theory (no UI, no side effects)

All music theory logic lives here as pure functions. Each module has a single responsibility:

- `types.ts` — Core types: `NoteName`, `Chord`, `ChordQuality`, `ChordType`, `Key`, `ScaleType`, `FretboardPosition`, `ChordShape`, etc.
- `notes.ts` — Note manipulation: `getNoteIndex`, `getNoteFromIndex`, `transposeNote`, `getIntervalSemitones`
- `intervals.ts` — Interval definitions and `applyInterval`
- `scales.ts` — Scale generation (`generateScale`, `generateMajorScale`, `generateNaturalMinorScale`), `getRelativeMinor`, `getRelativeMajor`
- `chords.ts` — Chord generation: `generateTriad`, `generateSeventh`, `generateDominantSeventh`, `generateDiatonicTriads`, `generateDiatonicSevenths`, `getChordByDegree`, `getDiatonicChords`
- `degrees.ts` — Scale degree detection: `getScaleDegree`
- `notation.ts` — Roman numeral labels, chord name formatting
- `fretboard.ts` — `generateFretboardNotes`, `getNoteAtPosition`
- `tuning.ts` — `STANDARD_TUNING` and tuning definitions
- `positions.ts` — Position/range utilities
- `modes.ts` — Mode definitions (ionian through locrian)
- `overlays.ts` — Overlay creation for fretboard display (scale, chord, degree group overlays)
- `chordShapes.ts` — Chord shape bank (CAGED, jazz drop-2) and `getChordShapesForChord`
- `circleOfFifths.ts` — `getCircleOrder`, `getNextFifth`, `getPrevFifth`, `getRelativeMinorRoot`, `getKeySignatureNotes`
- `secondaryDominants.ts` — Secondary dominant chord generation
- `progressionGenerator.ts` — Chord progression generation with rules
- `progressionRules.ts` — Voice-leading and progression rules
- `harmonyFunctions.ts` — Harmony function analysis
- `prng.ts` — Deterministic pseudo-random number generator for reproducible progressions

### `src/ui/` — React components

- `Fretboard.tsx` — Main interactive fretboard visualization
- `ChordsAndProgressionPanel.tsx` — Tabbed panel: diatonic chords, progressions, secondary dominants
- `ChordDiagram.tsx` — Mini chord diagram (6-string grid with dots, X/O)
- `CircleOfFifths.tsx` — Circle of fifths visualization
- `SelectedChordsPanel.tsx` — Selected chord display
- `Legend.tsx` — Color legend for scale degrees
- `KeyControls.tsx`, `ChordControls.tsx`, `PositionControls.tsx`, `ScaleDegreeInput.tsx`, `ProgressionGenerator.tsx` — Control components

### `src/app/` — Next.js App Router

- `page.tsx` — Main page; owns all top-level state (key, fret range, chord type, active degrees, overlays). Composes control + display components.
- `layout.tsx` — Root layout

### `docs/` — Planning and research documents

Reference docs for chord shapes, circle of fifths specs, teaching exercises. These describe future features and design decisions — read them before implementing related features.

### `scripts/` — Build/generation scripts

- `generate-chord-svgs.ts` — Generate chord diagram SVGs

## Key Conventions

### Music theory

- **Sharp-only note names.** `NoteName` is `'C' | 'C#' | 'D' | ... | 'B'`. No flats (no `Bb`, `Eb`, etc.). All theory functions use this.
- **String indexing.** `string: 0` = low E (6th string), `string: 5` = high E (1st string). Matches standard guitar tuning and chord chart convention.
- **Chord representation.** `Chord = { root, quality, type, notes[] }`. `notes[0]` is always the root. Quality is `'major' | 'minor' | 'diminished' | 'augmented'`. Type is `'triad' | 'seventh'`.
- **Dominant 7th special case.** Stored as `quality: 'major'`, `type: 'seventh'` but with a **minor 7th** interval (not major 7th). This is how the V7 chord works. Use `generateDominantSeventh()` or detect via `hasMinorSeventh()`.
- **ChordShape notation.** Per-string array `[s0, s1, s2, s3, s4, s5]` (low E to high E). Values: `'x'` = mute, `0` = open, `1+` = fret number. Optional `startFret` for position diagrams, `rootString` for root emphasis, `style` for pop vs jazz grouping.
- **Scale degree.** `ScaleDegree = 1 | 2 | 3 | 4 | 5 | 6 | 7`. Degrees are 1-indexed.

### Code style

- **Pure functions in `src/music/`.** No React, no DOM, no side effects. These are testable units of music theory.
- **Derive, don't duplicate.** UI should derive display data from existing `src/music/` functions. Don't add new music theory logic unless truly necessary. The docs repeatedly emphasize this.
- **Overlays are the bridge.** The overlay system (`src/music/overlays.ts`) translates music theory (scales, chords, degrees) into fretboard display data. `page.tsx` composes overlays and passes them to `<Fretboard>`.
- **State lives in `page.tsx`.** Key context, fret range, active chords, selected progression chords — all owned by the main page component and passed down as props.

### Testing

- Tests live in `src/music/__tests__/` alongside the modules they test.
- Use Vitest (`describe`, `it`, `expect`).
- Test files follow `{module}.test.ts` naming.
- Tests focus on pure music theory functions — verify note names, chord notes, scale generation, degree detection, etc.
