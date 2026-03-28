import { describe, it, expect } from 'vitest';
import { getPivotChords } from '../pivotChords';
import type { Key } from '@/music/types';

describe('pivotChords', () => {
  describe('getPivotChords', () => {
    it('finds pivot chords between C major and G major', () => {
      const keyC: Key = { root: 'C', scale: 'major' };
      const keyG: Key = { root: 'G', scale: 'major' };

      const pivots = getPivotChords(keyC, keyG, 'triad');

      // Expected pivots:
      // C: I in C, IV in G
      // Em: iii in C, vi in G
      // G: V in C, I in G
      // Am: vi in C, ii in G

      expect(pivots.length).toBe(4);

      // Find C chord
      const cPivot = pivots.find(p => p.chord.root === 'C');
      expect(cPivot).toBeDefined();
      expect(cPivot?.degreeInA).toBe(1);
      expect(cPivot?.romanInA).toBe('I');
      expect(cPivot?.degreeInB).toBe(4);
      expect(cPivot?.romanInB).toBe('IV');

      // Find G chord
      const gPivot = pivots.find(p => p.chord.root === 'G');
      expect(gPivot).toBeDefined();
      expect(gPivot?.degreeInA).toBe(5);
      expect(gPivot?.romanInA).toBe('V');
      expect(gPivot?.degreeInB).toBe(1);
      expect(gPivot?.romanInB).toBe('I');

      // Find Am chord
      const amPivot = pivots.find(p => p.chord.root === 'A');
      expect(amPivot).toBeDefined();
      expect(amPivot?.degreeInA).toBe(6);
      expect(amPivot?.romanInA).toBe('vi');
      expect(amPivot?.degreeInB).toBe(2);
      expect(amPivot?.romanInB).toBe('ii');

      // Find Em chord
      const emPivot = pivots.find(p => p.chord.root === 'E');
      expect(emPivot).toBeDefined();
      expect(emPivot?.degreeInA).toBe(3);
      expect(emPivot?.romanInA).toBe('iii');
      expect(emPivot?.degreeInB).toBe(6);
      expect(emPivot?.romanInB).toBe('vi');
    });

    it('finds pivot chords between C major and F major', () => {
      const keyC: Key = { root: 'C', scale: 'major' };
      const keyF: Key = { root: 'F', scale: 'major' };

      const pivots = getPivotChords(keyC, keyF, 'triad');

      // Expected pivots:
      // C: I in C, V in F
      // Dm: ii in C, vi in F
      // F: IV in C, I in F
      // Am: vi in C, iii in F

      expect(pivots.length).toBe(4);

      const cPivot = pivots.find(p => p.chord.root === 'C');
      expect(cPivot?.romanInA).toBe('I');
      expect(cPivot?.romanInB).toBe('V');
    });

    it('finds very few or no pivots between C major and F# major (tritone)', () => {
      const keyC: Key = { root: 'C', scale: 'major' };
      const keyFSharp: Key = { root: 'F#', scale: 'major' };

      const pivots = getPivotChords(keyC, keyFSharp, 'triad');

      // Tritone keys have very few or no common chords
      // C major: C, Dm, Em, F, G, Am, B°
      // F# major: F#, G#m, A#m, B, C#, D#m, E#°
      // Only potential match: B (vii° in C doesn't match B major in F#)
      // Actually, no common chords expected
      expect(pivots.length).toBe(0);
    });

    it('works with seventh chords', () => {
      const keyC: Key = { root: 'C', scale: 'major' };
      const keyG: Key = { root: 'G', scale: 'major' };

      const pivots = getPivotChords(keyC, keyG, 'seventh');

      // Should find same roots as triads, but as seventh chords
      expect(pivots.length).toBe(4);

      const cPivot = pivots.find(p => p.chord.root === 'C');
      expect(cPivot?.chord.type).toBe('seventh');
      expect(cPivot?.romanInA).toBe('Imaj7');
      expect(cPivot?.romanInB).toBe('IVmaj7');
    });

    it('works with natural minor keys', () => {
      const keyAm: Key = { root: 'A', scale: 'naturalMinor' };
      const keyEm: Key = { root: 'E', scale: 'naturalMinor' };

      const pivots = getPivotChords(keyAm, keyEm, 'triad');

      // Should find common chords between Am and Em
      // Am: Am, B°, C, Dm, Em, F, G
      // Em: Em, F#°, G, Am, Bm, C, D
      // Common: Am, C, Em, G
      expect(pivots.length).toBe(4);

      const amPivot = pivots.find(p => p.chord.root === 'A');
      expect(amPivot).toBeDefined();
      expect(amPivot?.romanInA).toBe('i');
      expect(amPivot?.romanInB).toBe('iv');
    });

    it('handles key changes between major and minor', () => {
      const keyC: Key = { root: 'C', scale: 'major' };
      const keyAm: Key = { root: 'A', scale: 'naturalMinor' };

      const pivots = getPivotChords(keyC, keyAm, 'triad');

      // C major: C, Dm, Em, F, G, Am, B°
      // A minor: Am, B°, C, Dm, Em, F, G
      // All chords in Am are also in C major (relative keys)
      expect(pivots.length).toBe(7);
    });
  });
});
