import { describe, it, expect } from 'vitest';
import { getChordShapesForChord } from '../chordShapes';
import { getChordByDegree } from '../chords';
import { transposeNote } from '../notes';
import type { Key, Chord, NoteName } from '../types';

describe('chordShapes', () => {
  describe('getChordShapesForChord', () => {
    it('returns 2 shapes for C major (root on 6th and root on 5th)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 1, 'triad');
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(2);
      expect(shapes[0].variantLabel).toBe('Root on 6th');
      expect(shapes[1].variantLabel).toBe('Root on 5th');
    });

    it('C major E-form has root on 6th string at fret 8 (barre at 8)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 1, 'triad');
      const shapes = getChordShapesForChord(chord);
      const rootOn6 = shapes.find((s) => s.variantLabel === 'Root on 6th');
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

    it('returns 2 shapes for A minor', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 6, 'triad'); // Am
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(2);
    });

    it('returns shapes for dominant 7 (G7)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 5, 'seventh'); // G7
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThanOrEqual(2);
      expect(shapes[0].variantLabel).toBe('Root on 6th');
      expect(shapes[1].variantLabel).toBe('Root on 5th');
      // Optional third variant "Open (full)" has 4 fretted notes
      if (shapes.length >= 3) expect(shapes[2].variantLabel).toBe('Open (full)');
    });

    it('returns 3 shapes for C7 including Open (full) with 4 fretted notes', () => {
      const chord: Chord = {
        root: 'C',
        quality: 'major',
        type: 'seventh',
        notes: ['C', 'E', 'G', 'A#'], // b7 (A# = Bb) for dominant 7
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThanOrEqual(3);
      const openFull = shapes.find((s) => s.variantLabel === 'Open (full)');
      expect(openFull).toBeDefined();
      const frettedCount = openFull!.strings.filter((s) => s !== 'x' && s !== 0).length;
      expect(frettedCount).toBe(4);
    });

    it('returns empty array for diminished chord (no shapes in bank)', () => {
      const chord: Chord = {
        root: 'B',
        quality: 'diminished',
        type: 'triad',
        notes: ['B', 'D', 'F'],
      };
      const shapes = getChordShapesForChord(chord);
      expect(shapes).toHaveLength(0);
    });

    it('every sounding note in C7 shapes is a C7 chord tone', () => {
      const STANDARD_TUNING: NoteName[] = ['E', 'A', 'D', 'G', 'B', 'E'];
      const C7_TONES: NoteName[] = ['C', 'E', 'G', 'A#'];

      const chord: Chord = {
        root: 'C',
        quality: 'major',
        type: 'seventh',
        notes: ['C', 'E', 'G', 'A#'],
      };

      const shapes = getChordShapesForChord(chord);
      expect(shapes.length).toBeGreaterThan(0);

      for (const shape of shapes) {
        for (let i = 0; i < 6; i++) {
          const fretValue = shape.strings[i];
          if (fretValue === 'x') continue;
          const sounding = transposeNote(STANDARD_TUNING[i], fretValue as number);
          expect(
            C7_TONES,
            `Shape "${shape.variantLabel}" string ${i + 1} fret ${fretValue} produces ${sounding} which is not in C7`
          ).toContain(sounding);
        }
      }
    });
  });
});
