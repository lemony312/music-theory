/**
 * Playable chord shape templates and lookup.
 * Shapes are in canonical keys and transposed by semitones to the chord root.
 * All shapes have fret span ≤ 4 (playable in one hand position).
 *
 * Root positions (which string has the root in the template):
 * - rootString 0 = E-form (root on 6th string): e.g. E, A, C at 8th fret
 * - rootString 1 = A-form (root on 5th string): e.g. A, D, F
 * - Jazz shapes also use root on 6 or 5. C-form (root on 5th) and G-form (root on 6th) appear for sevenths.
 * "All positions on the neck" is achieved by transposing each template: e.g. E-form for C gives root on 6th at fret 8.
 *
 * Derivation (future): shapes could be derived from interval patterns per string instead of full hard-coding.
 * Example: standard tuning open = [E,A,D,G,B,E]; for root R, fret[i] = (noteIndex(R) - noteIndex(open[i]) + 12) % 12
 * when that string plays a chord tone, else 'x'. A "seed" shape would define which scale degrees (1,3,5,7) each string plays.
 */

import type { Chord, ChordShape, ChordShapeString, ChordShapeStyle } from './types';
import type { NoteName } from './types';
import { getNoteIndex } from './notes';

/** Template: canonical root + shape (will be transposed). */
export type ShapeTemplate = {
  templateRoot: NoteName;
  shape: ChordShape;
  variantLabel: string;
  style?: ChordShapeStyle;
};

/** Key: quality (or 'dominant7' for V7) + type. */
type ShapeBankKey = string;

function key(quality: string, type: string): ShapeBankKey {
  return `${quality}_${type}`;
}

const STRING_TUPLE = (a: ChordShapeString, b: ChordShapeString, c: ChordShapeString, d: ChordShapeString, e: ChordShapeString, f: ChordShapeString): ChordShape['strings'] => [a, b, c, d, e, f];

/**
 * Shape bank: playable grips (fret span ≤ 4 where possible).
 * Pop: open/barre CAGED-style. Jazz: movable 4-note voicings (root 6 and 5).
 */
const SHAPE_BANK: Record<ShapeBankKey, ShapeTemplate[]> = {
  /* ── Major triads ─────────────────────────────────────────────────── */
  [key('major', 'triad')]: [
    // E-form: E major [0,2,2,1,0,0] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 1, 0, 0), rootString: 0 } },
    // A-form: A major [x,0,2,2,2,0] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 2, 2, 0), rootString: 1 } },
    // C-form: C major [x,3,2,0,1,0] — root on 5th
    { templateRoot: 'C', variantLabel: 'C-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 3, 2, 0, 1, 0), rootString: 1 } },
    // G-form: G major [3,2,0,0,0,3] — root on 6th
    { templateRoot: 'G', variantLabel: 'G-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(3, 2, 0, 0, 0, 3), rootString: 0 } },
    // D-form: D major [x,x,0,2,3,2] — root on 4th
    { templateRoot: 'D', variantLabel: 'D-form (root 4)', style: 'pop', shape: { strings: STRING_TUPLE('x', 'x', 0, 2, 3, 2), rootString: 2 } },
  ],
  /* ── Minor triads ─────────────────────────────────────────────────── */
  [key('minor', 'triad')]: [
    // E-form: Em [0,2,2,0,0,0] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 0, 0, 0), rootString: 0 } },
    // A-form: Am [x,0,2,2,1,0] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 2, 1, 0), rootString: 1 } },
    // D-form: Dm [x,x,0,2,3,1] — root on 4th
    { templateRoot: 'D', variantLabel: 'D-form (root 4)', style: 'pop', shape: { strings: STRING_TUPLE('x', 'x', 0, 2, 3, 1), rootString: 2 } },
  ],
  /* ── Diminished triads ────────────────────────────────────────────── */
  [key('diminished', 'triad')]: [
    // E-form: Edim (E,G,A#) [0,1,2,0,x,x] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 1, 2, 0, 'x', 'x'), rootString: 0 } },
    // A-form: Adim (A,C,D#) [x,0,1,2,1,x] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 1, 2, 1, 'x'), rootString: 1 } },
    // D-form: Ddim (D,F,G#) [x,x,0,1,3,1] — root on 4th
    { templateRoot: 'D', variantLabel: 'D-form (root 4)', style: 'pop', shape: { strings: STRING_TUPLE('x', 'x', 0, 1, 3, 1), rootString: 2 } },
  ],
  /* ── Augmented triads ─────────────────────────────────────────────── */
  [key('augmented', 'triad')]: [
    // E-form: Eaug (E,G#,C) [0,3,2,1,1,0] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 3, 2, 1, 1, 0), rootString: 0 } },
    // A-form: Aaug (A,C#,F) [x,0,3,2,2,1] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 3, 2, 2, 1), rootString: 1 } },
  ],
  /* ── Dominant 7ths ────────────────────────────────────────────────── */
  [key('dominant7', 'seventh')]: [
    // E-form: E7 [0,2,0,1,0,0] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 0, 1, 0, 0), rootString: 0 } },
    // A-form: A7 [x,0,2,0,2,0] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 0, 2, 0), rootString: 1 } },
    // C-form: C7 [x,3,2,3,1,0] — root on 5th
    { templateRoot: 'C', variantLabel: 'Open (full)', style: 'pop', shape: { strings: STRING_TUPLE('x', 3, 2, 3, 1, 0), rootString: 1 } },
    // D-form: D7 [x,x,0,2,1,2] — root on 4th
    { templateRoot: 'D', variantLabel: 'D-form (root 4)', style: 'pop', shape: { strings: STRING_TUPLE('x', 'x', 0, 2, 1, 2), rootString: 2 } },
    // G-form: G7 [3,2,0,0,0,1] — root on 6th
    { templateRoot: 'G', variantLabel: 'G-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(3, 2, 0, 0, 0, 1), rootString: 0 } },
    // Jazz movable: G7 3x343x — root on 6th
    { templateRoot: 'G', variantLabel: 'Jazz (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(3, 'x', 3, 4, 3, 'x'), rootString: 0 } },
    // Jazz movable: C7 x3231x — root on 5th
    { templateRoot: 'C', variantLabel: 'Jazz (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 3, 2, 3, 1, 'x'), rootString: 1 } },
  ],
  /* ── Major 7ths ───────────────────────────────────────────────────── */
  [key('major', 'seventh')]: [
    // E-form: Emaj7 [0,2,1,1,0,0] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 1, 1, 0, 0), rootString: 0 } },
    // A-form: Amaj7 [x,0,2,1,2,0] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 1, 2, 0), rootString: 1 } },
    // C-form: Cmaj7 [x,3,2,0,0,0] — root on 5th
    { templateRoot: 'C', variantLabel: 'C-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 3, 2, 0, 0, 0), rootString: 1 } },
    // D-form: Dmaj7 [x,x,0,2,2,2] — root on 4th
    { templateRoot: 'D', variantLabel: 'D-form (root 4)', style: 'pop', shape: { strings: STRING_TUPLE('x', 'x', 0, 2, 2, 2), rootString: 2 } },
    // Jazz: Gmaj7 3x443x — root on 6th
    { templateRoot: 'G', variantLabel: 'Jazz (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(3, 'x', 4, 4, 3, 'x'), rootString: 0 } },
    // Jazz: Cmaj7 x3545x — root on 5th
    { templateRoot: 'C', variantLabel: 'Jazz (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 3, 5, 4, 5, 'x'), rootString: 1 } },
  ],
  /* ── Minor 7ths ───────────────────────────────────────────────────── */
  [key('minor', 'seventh')]: [
    // E-form: Em7 [0,2,2,0,3,0] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 0, 3, 0), rootString: 0 } },
    // A-form: Am7 [x,0,2,0,1,0] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 0, 1, 0), rootString: 1 } },
    // D-form: Dm7 [x,x,0,2,1,1] — root on 4th
    { templateRoot: 'D', variantLabel: 'D-form (root 4)', style: 'pop', shape: { strings: STRING_TUPLE('x', 'x', 0, 2, 1, 1), rootString: 2 } },
    // Jazz: Gm7 3x333x — root on 6th
    { templateRoot: 'G', variantLabel: 'Jazz (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(3, 'x', 3, 3, 3, 'x'), rootString: 0 } },
    // Jazz: Cm7 x3x34x — root on 5th
    { templateRoot: 'C', variantLabel: 'Jazz (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 3, 'x', 3, 4, 'x'), rootString: 1 } },
  ],
  /* ── Half-diminished 7ths (m7b5) ──────────────────────────────────── */
  [key('diminished', 'seventh')]: [
    // E-form: Em7b5 (E,G,A#,D) [0,1,0,0,x,x] — root on 6th
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 1, 0, 0, 'x', 'x'), rootString: 0 } },
    // A-form: Am7b5 (A,C,D#,G) [x,0,1,0,1,x] — root on 5th
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 1, 0, 1, 'x'), rootString: 1 } },
    // Jazz: Gm7b5 (G,A#,C#,F) 3x332x — root on 6th
    { templateRoot: 'G', variantLabel: 'Jazz (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(3, 'x', 3, 3, 2, 'x'), rootString: 0 } },
    // Jazz: Cm7b5 (C,D#,F#,A#) x3434x — root on 5th
    { templateRoot: 'C', variantLabel: 'Jazz (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 3, 4, 3, 4, 'x'), rootString: 1 } },
  ],
  /* ── Dominant 9th chords ──────────────────────────────────────────── */
  [key('dominant9', 'ninth')]: [
    // E-form: E9 [0,2,0,1,0,2] — root on 6th (E, B, D, G#, B, F#)
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 0, 1, 0, 2), rootString: 0 } },
    // A-form: A9 [x,0,2,0,2,0] — root on 5th (A, E, G, C#, E) - has all chord tones
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 0, 2, 0), rootString: 1 } },
    // Jazz root 5: C9 [x,3,2,3,3,3] — movable (C, E, Bb, D, G)
    { templateRoot: 'C', variantLabel: 'Jazz (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 3, 2, 3, 3, 3), rootString: 1 } },
  ],
  /* ── Major 9th chords ─────────────────────────────────────────────── */
  [key('major', 'ninth')]: [
    // Root 5: Cmaj9 [x,3,2,0,0,0] — open voicing
    { templateRoot: 'C', variantLabel: 'C-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 3, 2, 0, 0, 0), rootString: 1 } },
    // Root 6: Fmaj9 [1,0,3,2,1,0] — full voicing
    { templateRoot: 'F', variantLabel: 'F-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(1, 0, 3, 2, 1, 0), rootString: 0 } },
  ],
  /* ── Minor 9th chords ─────────────────────────────────────────────── */
  [key('minor', 'ninth')]: [
    // Root 5: Am9 [x,0,2,4,1,0] — open
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 4, 1, 0), rootString: 1 } },
    // Root 6: Em9 [0,2,2,0,0,2] — open
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 0, 0, 2), rootString: 0 } },
  ],
  /* ── Major 6th chords ─────────────────────────────────────────────── */
  [key('major', 'sixth')]: [
    // Root 6: E6 [0,2,2,1,2,0] — E-form
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 1, 2, 0), rootString: 0 } },
    // Root 5: A6 [x,0,2,2,2,2] — A-form
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 2, 2, 2), rootString: 1 } },
  ],
  /* ── Minor 6th chords ─────────────────────────────────────────────── */
  [key('minor', 'sixth')]: [
    // Root 6: Em6 [0,2,2,0,2,0] — E-form
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 0, 2, 0), rootString: 0 } },
    // Root 5: Am6 [x,0,2,2,1,2] — A-form
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 2, 1, 2), rootString: 1 } },
  ],
  /* ── Sus2 chords ──────────────────────────────────────────────────── */
  [key('major', 'sus2')]: [
    // Root 5: Asus2 [x,0,2,2,0,0] — A-form
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 2, 0, 0), rootString: 1 } },
    // Root 6: Esus2 [0,2,4,4,0,0] — E-form
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 4, 4, 0, 0), rootString: 0 } },
  ],
  /* ── Sus4 chords ──────────────────────────────────────────────────── */
  [key('major', 'sus4')]: [
    // Root 5: Asus4 [x,0,2,2,3,0] — A-form
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 0, 2, 2, 3, 0), rootString: 1 } },
    // Root 6: Esus4 [0,2,2,2,0,0] — E-form
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(0, 2, 2, 2, 0, 0), rootString: 0 } },
  ],
  /* ── Add9 chords ──────────────────────────────────────────────────── */
  [key('major', 'add9')]: [
    // Root 5: Cadd9 [x,3,2,0,3,0] — C-form
    { templateRoot: 'C', variantLabel: 'C-form (root 5)', style: 'pop', shape: { strings: STRING_TUPLE('x', 3, 2, 0, 3, 0), rootString: 1 } },
    // Root 6: Gadd9 [3,0,0,0,0,3] — G-form
    { templateRoot: 'G', variantLabel: 'G-form (root 6)', style: 'pop', shape: { strings: STRING_TUPLE(3, 0, 0, 0, 0, 3), rootString: 0 } },
  ],
  /* ── Altered dominant - 7#9 (Hendrix chord) ───────────────────────── */
  [key('altered', 'sharp9')]: [
    // Root 6: E7#9 [0,2,1,2,3,x] — Hendrix
    { templateRoot: 'E', variantLabel: 'Hendrix (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(0, 2, 1, 2, 3, 'x'), rootString: 0 } },
    // Root 5: A7#9 [x,0,2,0,2,3] — movable
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 0, 2, 0, 2, 3), rootString: 1 } },
  ],
  /* ── Altered dominant - 7b9 ───────────────────────────────────────── */
  [key('altered', 'flat9')]: [
    // Root 6: E7b9 [0,2,0,1,0,1] — classic
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(0, 2, 0, 1, 0, 1), rootString: 0 } },
    // Root 5: A7b9 [x,0,2,0,2,1] — movable
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 0, 2, 0, 2, 1), rootString: 1 } },
  ],
  /* ── Altered dominant - 7#5 ───────────────────────────────────────── */
  [key('altered', 'sharp5')]: [
    // Root 5: A7#5 [x,0,3,0,2,1] — movable
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 0, 3, 0, 2, 1), rootString: 1 } },
    // Root 6: E7#5 [0,2,1,1,3,x] — E-form
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(0, 2, 1, 1, 3, 'x'), rootString: 0 } },
  ],
  /* ── Altered dominant - 7b5 ───────────────────────────────────────── */
  [key('altered', 'flat5')]: [
    // Root 5: A7b5 [x,0,1,2,2,3] — movable
    { templateRoot: 'A', variantLabel: 'A-form (root 5)', style: 'jazz', shape: { strings: STRING_TUPLE('x', 0, 1, 2, 2, 3), rootString: 1 } },
    // Root 6: E7b5 [0,2,0,2,3,x] — E-form
    { templateRoot: 'E', variantLabel: 'E-form (root 6)', style: 'jazz', shape: { strings: STRING_TUPLE(0, 2, 0, 2, 3, 'x'), rootString: 0 } },
  ],
};

/** True if chord has minor 7th (dominant 7 or min7). */
function hasMinorSeventh(chord: Chord): boolean {
  if (chord.notes.length < 4) return false;
  const rootIndex = getNoteIndex(chord.root);
  const seventhIndex = getNoteIndex(chord.notes[3]);
  const interval = ((seventhIndex - rootIndex) % 12 + 12) % 12;
  return interval === 10; // minor 7th = 10 semitones
}

/** True when chord is dominant 7 (major triad + b7). */
function isDominantSeventh(chord: Chord): boolean {
  return chord.type === 'seventh' && chord.quality === 'major' && hasMinorSeventh(chord);
}

/** True when chord is dominant 9 (major triad + b7 + 9). */
function isDominantNinth(chord: Chord): boolean {
  return chord.type === 'ninth' && chord.quality === 'major' && hasMinorSeventh(chord);
}

/** Detect alteration type for altered dominant chords by analyzing intervals. */
function getAlterationType(chord: Chord): 'sharp9' | 'flat9' | 'sharp5' | 'flat5' | null {
  if (chord.type !== 'altered') return null;
  const rootIndex = getNoteIndex(chord.root);

  // Check each note for alterations
  for (const note of chord.notes) {
    const interval = ((getNoteIndex(note) - rootIndex) % 12 + 12) % 12;
    if (interval === 3) return 'sharp9'; // #9 = 15 semitones = 3 semitones enharmonic
    if (interval === 1) return 'flat9';  // b9 = 13 semitones = 1 semitone
    if (interval === 8) return 'sharp5'; // #5 = 8 semitones
    if (interval === 6) return 'flat5';  // b5 = 6 semitones (tritone)
  }

  return null;
}

/**
 * Transpose a shape by semitones. Open (0) is treated as fret 0 so the whole grip moves correctly
 * (e.g. E-form for C = barre at 8, root on 6th at 8). If any resulting fret would be negative,
 * we add 12 so the shape moves up the neck.
 */
function transposeShape(shape: ChordShape, semitones: number): ChordShape {
  if (semitones === 0) return { ...shape, strings: [...shape.strings] as ChordShape['strings'] };

  // Treat open (0) as fret 0 for transposition so root/barre land at the correct fret
  const withSemitones = shape.strings.map((s): 'x' | number => {
    if (s === 'x') return 'x';
    const f = s === 0 ? 0 : Number(s);
    return f + semitones;
  });

  const played = withSemitones.filter((s): s is number => s !== 'x');
  const minFret = played.length ? Math.min(...played) : 0;
  const shift = minFret < 0 ? 12 * Math.ceil(-minFret / 12) : 0;

  const newStrings = shape.strings.map((s, i) => {
    if (s === 'x') return 'x' as const;
    const f = s === 0 ? 0 : Number(s);
    const transposed = f + semitones + shift;
    return transposed as ChordShapeString;
  }) as ChordShape['strings'];

  const frets = newStrings.filter((s): s is number => s !== 'x' && s !== 0) as number[];
  const actualMin = frets.length ? Math.min(...frets) : 0;
  const startFret = actualMin > 0 ? actualMin : undefined;

  // Barre-style: when startFret > 4, show all played strings at barre (no open in diagram)
  if (startFret !== undefined && startFret > 4) {
    const withBarre = newStrings.map((s) => (s === 0 ? startFret : s)) as ChordShape['strings'];
    return { ...shape, strings: withBarre, startFret };
  }
  if (startFret !== undefined && shape.rootString !== undefined && newStrings[shape.rootString] === 0) {
    const copy = [...newStrings] as ChordShape['strings'];
    copy[shape.rootString] = startFret;
    return { ...shape, strings: copy, startFret };
  }
  return { ...shape, strings: newStrings, startFret };
}

/**
 * Fret number on a string so that openNote + fret = targetNote (0–11). Use when deriving
 * shapes from tuning + chord tones (e.g. standard tuning E string: fretForNote('E', 'C') === 8).
 */
export function fretForNote(openNote: NoteName, targetNote: NoteName): number {
  const delta = getNoteIndex(targetNote) - getNoteIndex(openNote);
  return ((delta % 12) + 12) % 12;
}

/**
 * Get all playable chord shapes for a chord (1 or more), transposed to chord.root.
 * Returns empty array if no shapes are defined for this quality/type.
 */
export function getChordShapesForChord(chord: Chord): ChordShape[] {
  let bankKey: ShapeBankKey;

  // Seventh chords
  if (chord.type === 'seventh' && isDominantSeventh(chord)) {
    bankKey = key('dominant7', 'seventh');
  } else if (chord.type === 'seventh' && chord.quality === 'major') {
    bankKey = key('major', 'seventh');
  } else if (chord.type === 'seventh' && chord.quality === 'minor') {
    bankKey = key('minor', 'seventh');
  } else if (chord.type === 'seventh' && chord.quality === 'diminished') {
    bankKey = key('diminished', 'seventh');
  }
  // Ninth chords
  else if (chord.type === 'ninth') {
    if (isDominantNinth(chord)) {
      bankKey = key('dominant9', 'ninth');
    } else {
      bankKey = key(chord.quality, 'ninth');
    }
  }
  // Sixth chords
  else if (chord.type === 'sixth') {
    bankKey = key(chord.quality, 'sixth');
  }
  // Sus chords
  else if (chord.type === 'sus2') {
    bankKey = key('major', 'sus2');
  } else if (chord.type === 'sus4') {
    bankKey = key('major', 'sus4');
  }
  // Add9 chords
  else if (chord.type === 'add9') {
    bankKey = key(chord.quality, 'add9');
  }
  // Altered dominants
  else if (chord.type === 'altered') {
    const altType = getAlterationType(chord);
    if (altType) {
      bankKey = key('altered', altType);
    } else {
      // Fallback to generic altered
      return [];
    }
  }
  // Triads
  else if (chord.type === 'triad' && (chord.quality === 'major' || chord.quality === 'minor' || chord.quality === 'diminished' || chord.quality === 'augmented')) {
    bankKey = key(chord.quality, 'triad');
  } else {
    return [];
  }

  const templates = SHAPE_BANK[bankKey];
  if (!templates || templates.length === 0) return [];

  const chordRootIndex = getNoteIndex(chord.root);
  return templates.map(({ templateRoot, shape, variantLabel, style }) => {
    const semitones = chordRootIndex - getNoteIndex(templateRoot);
    const transposed = transposeShape(shape, semitones);
    return { ...transposed, variantLabel, style };
  });
}
