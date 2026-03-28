import { describe, it, expect } from 'vitest';
import { getChordShapesForChord } from '../chordShapes';
import { getChordByDegree } from '../chords';
import { transposeNote } from '../notes';
import type { Key, Chord, NoteName } from '../types';

const STANDARD_TUNING: NoteName[] = ['E', 'A', 'D', 'G', 'B', 'E'];

/** Helper: verify every sounding note in all shapes is a valid chord tone. */
function assertAllNotesAreChordTones(chord: Chord, shapes: ReturnType<typeof getChordShapesForChord>) {
  for (const shape of shapes) {
    for (let i = 0; i < 6; i++) {
      const fretValue = shape.strings[i];
      if (fretValue === 'x') continue;
      const sounding = transposeNote(STANDARD_TUNING[i], fretValue as number);
      expect(
        chord.notes,
        `Shape "${shape.variantLabel}" string ${i + 1} fret ${fretValue} produces ${sounding} which is not in [${chord.notes}]`
      ).toContain(sounding);
    }
  }
}

describe('chordShapes', () => {
  describe('getChordShapesForChord', () => {
    /* ── Major triads ─────────────────────────────────────────────── */
    it('returns 5 shapes for C major (CAGED)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 1, 'triad');
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(5);
      expect(shapes[0].variantLabel).toContain('E-form');
      expect(shapes[1].variantLabel).toContain('A-form');
    });

    it('C major E-form has root on 6th string at fret 8 (barre at 8)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 1, 'triad');
      const shapes = getChordShapesForChord(chord);
      const rootOn6 = shapes.find((s) => s.variantLabel?.includes('E-form'));
      expect(rootOn6).toBeDefined();
      expect(rootOn6!.rootString).toBe(0);
      expect(rootOn6!.startFret).toBe(8);
      expect(rootOn6!.strings[0]).toBe(8);
    });

    it('returns playable frets (no negative) for any root', () => {
      const key: Key = { root: 'F#', scale: 'major' };
      const chord = getChordByDegree(key, 1, 'triad');
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThan(0);
      for (const shape of shapes) {
        for (const s of shape.strings) {
          if (s !== 'x' && s !== 0) expect(Number(s)).toBeGreaterThanOrEqual(0);
        }
      }
    });

    it('every note in all major triad shapes is a chord tone', () => {
      const chord: Chord = { root: 'C', quality: 'major', type: 'triad', notes: ['C', 'E', 'G'] };
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBe(5);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Minor triads ─────────────────────────────────────────────── */
    it('returns 3 shapes for A minor', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 6, 'triad'); // Am
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(3);
    });

    it('every note in all minor triad shapes is a chord tone', () => {
      const chord: Chord = { root: 'A', quality: 'minor', type: 'triad', notes: ['A', 'C', 'E'] };
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBe(3);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Diminished triads ────────────────────────────────────────── */
    it('returns 3 shapes for B diminished triad', () => {
      const chord: Chord = { root: 'B', quality: 'diminished', type: 'triad', notes: ['B', 'D', 'F'] };
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(3);
    });

    it('every note in all diminished triad shapes is a chord tone', () => {
      const chord: Chord = { root: 'B', quality: 'diminished', type: 'triad', notes: ['B', 'D', 'F'] };
      const shapes = getChordShapesForChord(chord);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Augmented triads ─────────────────────────────────────────── */
    it('returns 2 shapes for C augmented triad', () => {
      const chord: Chord = { root: 'C', quality: 'augmented', type: 'triad', notes: ['C', 'E', 'G#'] };
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(2);
    });

    it('every note in all augmented triad shapes is a chord tone', () => {
      const chord: Chord = { root: 'C', quality: 'augmented', type: 'triad', notes: ['C', 'E', 'G#'] };
      const shapes = getChordShapesForChord(chord);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Dominant 7ths ────────────────────────────────────────────── */
    it('returns shapes for dominant 7 (G7)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 5, 'seventh'); // G7
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThanOrEqual(5);
      expect(shapes[0].variantLabel).toContain('E-form');
      expect(shapes[1].variantLabel).toContain('A-form');
    });

    it('returns shapes for C7 including Open (full)', () => {
      const chord: Chord = {
        root: 'C',
        quality: 'major',
        type: 'seventh',
        notes: ['C', 'E', 'G', 'A#'],
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThanOrEqual(5);
      const openFull = shapes.find((s) => s.variantLabel === 'Open (full)');
      expect(openFull).toBeDefined();
      const frettedCount = openFull!.strings.filter((s) => s !== 'x' && s !== 0).length;
      expect(frettedCount).toBe(4);
    });

    it('every note in all dominant 7 shapes is a chord tone (C7)', () => {
      const chord: Chord = {
        root: 'C',
        quality: 'major',
        type: 'seventh',
        notes: ['C', 'E', 'G', 'A#'],
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThan(0);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Major 7ths ───────────────────────────────────────────────── */
    it('returns 6 shapes for Cmaj7', () => {
      const chord: Chord = {
        root: 'C',
        quality: 'major',
        type: 'seventh',
        notes: ['C', 'E', 'G', 'B'],
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(6);
    });

    it('every note in all major 7 shapes is a chord tone (Cmaj7)', () => {
      const chord: Chord = {
        root: 'C',
        quality: 'major',
        type: 'seventh',
        notes: ['C', 'E', 'G', 'B'],
      };
      const shapes = getChordShapesForChord(chord);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Minor 7ths ───────────────────────────────────────────────── */
    it('returns 5 shapes for Am7', () => {
      const chord: Chord = {
        root: 'A',
        quality: 'minor',
        type: 'seventh',
        notes: ['A', 'C', 'E', 'G'],
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(5);
    });

    it('every note in all minor 7 shapes is a chord tone (Am7)', () => {
      const chord: Chord = {
        root: 'A',
        quality: 'minor',
        type: 'seventh',
        notes: ['A', 'C', 'E', 'G'],
      };
      const shapes = getChordShapesForChord(chord);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Half-diminished 7ths (m7b5) ──────────────────────────────── */
    it('returns 4 shapes for Bm7b5 (half-diminished)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 7, 'seventh'); // Bm7b5
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(4);
    });

    it('every note in all half-dim 7 shapes is a chord tone (Bm7b5)', () => {
      const chord: Chord = {
        root: 'B',
        quality: 'diminished',
        type: 'seventh',
        notes: ['B', 'D', 'F', 'A'],
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBe(4);
      assertAllNotesAreChordTones(chord, shapes);
    });

    /* ── Cross-cutting: all template shapes produce valid chord tones ─ */
    it('every shape for every chord type produces only valid chord tones across multiple roots', () => {
      const testChords: Chord[] = [
        // Major triads
        { root: 'G', quality: 'major', type: 'triad', notes: ['G', 'B', 'D'] },
        { root: 'F', quality: 'major', type: 'triad', notes: ['F', 'A', 'C'] },
        // Minor triads
        { root: 'E', quality: 'minor', type: 'triad', notes: ['E', 'G', 'B'] },
        { root: 'D', quality: 'minor', type: 'triad', notes: ['D', 'F', 'A'] },
        // Diminished triads
        { root: 'F#', quality: 'diminished', type: 'triad', notes: ['F#', 'A', 'C'] },
        // Augmented triads
        { root: 'G', quality: 'augmented', type: 'triad', notes: ['G', 'B', 'D#'] },
        // Dominant 7
        { root: 'A', quality: 'major', type: 'seventh', notes: ['A', 'C#', 'E', 'G'] },
        // Major 7
        { root: 'F', quality: 'major', type: 'seventh', notes: ['F', 'A', 'C', 'E'] },
        // Minor 7
        { root: 'D', quality: 'minor', type: 'seventh', notes: ['D', 'F', 'A', 'C'] },
        // Half-diminished 7
        { root: 'F#', quality: 'diminished', type: 'seventh', notes: ['F#', 'A', 'C', 'E'] },
      ];

      for (const chord of testChords) {
        const shapes = getChordShapesForChord(chord);
        expect(shapes.length, `Expected shapes for ${chord.root} ${chord.quality} ${chord.type}`).toBeGreaterThan(0);
        assertAllNotesAreChordTones(chord, shapes);
      }
    });
  });
});
