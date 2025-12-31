import { describe, it, expect } from 'vitest';
import { getScaleDegree, getNoteAtDegree } from '../degrees';
import { STANDARD_TUNING } from '../tuning';
import { getNoteAtPosition } from '../fretboard';

describe('Scale Degrees', () => {
  const cMajorKey = { root: 'C', scale: 'major' as const };

  describe('getScaleDegree - C Major', () => {
    it('should return correct degrees for all notes in C major scale', () => {
      expect(getScaleDegree('C', cMajorKey)).toBe(1);
      expect(getScaleDegree('D', cMajorKey)).toBe(2);
      expect(getScaleDegree('E', cMajorKey)).toBe(3);
      expect(getScaleDegree('F', cMajorKey)).toBe(4);
      expect(getScaleDegree('G', cMajorKey)).toBe(5);
      expect(getScaleDegree('A', cMajorKey)).toBe(6);
      expect(getScaleDegree('B', cMajorKey)).toBe(7);
    });

    it('should return null for notes not in C major scale', () => {
      expect(getScaleDegree('C#', cMajorKey)).toBeNull();
      expect(getScaleDegree('D#', cMajorKey)).toBeNull();
      expect(getScaleDegree('F#', cMajorKey)).toBeNull();
      expect(getScaleDegree('G#', cMajorKey)).toBeNull();
      expect(getScaleDegree('A#', cMajorKey)).toBeNull();
    });
  });

  describe('getNoteAtDegree - C Major', () => {
    it('should return correct notes for each degree in C major', () => {
      expect(getNoteAtDegree(cMajorKey, 1)).toBe('C');
      expect(getNoteAtDegree(cMajorKey, 2)).toBe('D');
      expect(getNoteAtDegree(cMajorKey, 3)).toBe('E');
      expect(getNoteAtDegree(cMajorKey, 4)).toBe('F');
      expect(getNoteAtDegree(cMajorKey, 5)).toBe('G');
      expect(getNoteAtDegree(cMajorKey, 6)).toBe('A');
      expect(getNoteAtDegree(cMajorKey, 7)).toBe('B');
    });

    it('should wrap around for degrees > 7', () => {
      expect(getNoteAtDegree(cMajorKey, 8)).toBe('C'); // Octave
      expect(getNoteAtDegree(cMajorKey, 9)).toBe('D');
    });
  });
});

describe('Fretboard Relative Numbers - C Major Key', () => {
  const cMajorKey = { root: 'C', scale: 'major' as const };

  describe('Open strings (fret 0) in C major', () => {
    it('should show correct relative numbers for open strings', () => {
      // Low E string (string 0) - E is degree 3 in C major
      const noteE = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 0 });
      expect(noteE).toBe('E');
      expect(getScaleDegree(noteE, cMajorKey)).toBe(3);

      // A string (string 1) - A is degree 6 in C major
      const noteA = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 0 });
      expect(noteA).toBe('A');
      expect(getScaleDegree(noteA, cMajorKey)).toBe(6);

      // D string (string 2) - D is degree 2 in C major
      const noteD = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 0 });
      expect(noteD).toBe('D');
      expect(getScaleDegree(noteD, cMajorKey)).toBe(2);

      // G string (string 3) - G is degree 5 in C major
      const noteG = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 0 });
      expect(noteG).toBe('G');
      expect(getScaleDegree(noteG, cMajorKey)).toBe(5);

      // B string (string 4) - B is degree 7 in C major
      const noteB = getNoteAtPosition(STANDARD_TUNING, { string: 4, fret: 0 });
      expect(noteB).toBe('B');
      expect(getScaleDegree(noteB, cMajorKey)).toBe(7);

      // High E string (string 5) - E is degree 3 in C major
      const noteEHigh = getNoteAtPosition(STANDARD_TUNING, { string: 5, fret: 0 });
      expect(noteEHigh).toBe('E');
      expect(getScaleDegree(noteEHigh, cMajorKey)).toBe(3);
    });
  });

  describe('C notes on fretboard (degree 1)', () => {
    it('should identify all C positions as degree 1 in frets 0-12', () => {
      // Low E string, fret 8 - C
      const c1 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 8 });
      expect(c1).toBe('C');
      expect(getScaleDegree(c1, cMajorKey)).toBe(1);

      // A string, fret 3 - C
      const c2 = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 3 });
      expect(c2).toBe('C');
      expect(getScaleDegree(c2, cMajorKey)).toBe(1);

      // D string, fret 10 - C
      const c3 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 10 });
      expect(c3).toBe('C');
      expect(getScaleDegree(c3, cMajorKey)).toBe(1);

      // G string, fret 5 - C
      const c4 = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 5 });
      expect(c4).toBe('C');
      expect(getScaleDegree(c4, cMajorKey)).toBe(1);

      // B string, fret 1 - C
      const c5 = getNoteAtPosition(STANDARD_TUNING, { string: 4, fret: 1 });
      expect(c5).toBe('C');
      expect(getScaleDegree(c5, cMajorKey)).toBe(1);

      // High E string, fret 8 - C
      const c6 = getNoteAtPosition(STANDARD_TUNING, { string: 5, fret: 8 });
      expect(c6).toBe('C');
      expect(getScaleDegree(c6, cMajorKey)).toBe(1);
    });
  });

  describe('D notes on fretboard (degree 2)', () => {
    it('should identify all D positions as degree 2 in frets 0-12', () => {
      // D string, fret 0 - D
      const d1 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 0 });
      expect(d1).toBe('D');
      expect(getScaleDegree(d1, cMajorKey)).toBe(2);

      // A string, fret 5 - D
      const d2 = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 5 });
      expect(d2).toBe('D');
      expect(getScaleDegree(d2, cMajorKey)).toBe(2);

      // G string, fret 7 - D
      const d3 = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 7 });
      expect(d3).toBe('D');
      expect(getScaleDegree(d3, cMajorKey)).toBe(2);
    });
  });

  describe('E notes on fretboard (degree 3)', () => {
    it('should identify all E positions as degree 3 in frets 0-12', () => {
      // Low E string, fret 0 - E
      const e1 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 0 });
      expect(e1).toBe('E');
      expect(getScaleDegree(e1, cMajorKey)).toBe(3);

      // Low E string, fret 12 - E (octave)
      const e2 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 12 });
      expect(e2).toBe('E');
      expect(getScaleDegree(e2, cMajorKey)).toBe(3);

      // D string, fret 2 - E
      const e3 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 2 });
      expect(e3).toBe('E');
      expect(getScaleDegree(e3, cMajorKey)).toBe(3);

      // High E string, fret 0 - E
      const e4 = getNoteAtPosition(STANDARD_TUNING, { string: 5, fret: 0 });
      expect(e4).toBe('E');
      expect(getScaleDegree(e4, cMajorKey)).toBe(3);
    });
  });

  describe('F notes on fretboard (degree 4)', () => {
    it('should identify all F positions as degree 4 in frets 0-12', () => {
      // Low E string, fret 1 - F
      const f1 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 1 });
      expect(f1).toBe('F');
      expect(getScaleDegree(f1, cMajorKey)).toBe(4);

      // A string, fret 8 - F
      const f2 = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 8 });
      expect(f2).toBe('F');
      expect(getScaleDegree(f2, cMajorKey)).toBe(4);

      // D string, fret 3 - F
      const f3 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 3 });
      expect(f3).toBe('F');
      expect(getScaleDegree(f3, cMajorKey)).toBe(4);

      // G string, fret 10 - F
      const f4 = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 10 });
      expect(f4).toBe('F');
      expect(getScaleDegree(f4, cMajorKey)).toBe(4);

      // B string, fret 6 - F
      const f5 = getNoteAtPosition(STANDARD_TUNING, { string: 4, fret: 6 });
      expect(f5).toBe('F');
      expect(getScaleDegree(f5, cMajorKey)).toBe(4);

      // High E string, fret 1 - F
      const f6 = getNoteAtPosition(STANDARD_TUNING, { string: 5, fret: 1 });
      expect(f6).toBe('F');
      expect(getScaleDegree(f6, cMajorKey)).toBe(4);
    });
  });

  describe('G notes on fretboard (degree 5)', () => {
    it('should identify all G positions as degree 5 in frets 0-12', () => {
      // G string, fret 0 - G
      const g1 = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 0 });
      expect(g1).toBe('G');
      expect(getScaleDegree(g1, cMajorKey)).toBe(5);

      // Low E string, fret 3 - G
      const g2 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 3 });
      expect(g2).toBe('G');
      expect(getScaleDegree(g2, cMajorKey)).toBe(5);

      // A string, fret 10 - G
      const g3 = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 10 });
      expect(g3).toBe('G');
      expect(getScaleDegree(g3, cMajorKey)).toBe(5);

      // D string, fret 5 - G
      const g4 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 5 });
      expect(g4).toBe('G');
      expect(getScaleDegree(g4, cMajorKey)).toBe(5);
    });
  });

  describe('A notes on fretboard (degree 6)', () => {
    it('should identify all A positions as degree 6 in frets 0-12', () => {
      // A string, fret 0 - A
      const a1 = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 0 });
      expect(a1).toBe('A');
      expect(getScaleDegree(a1, cMajorKey)).toBe(6);

      // Low E string, fret 5 - A
      const a2 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 5 });
      expect(a2).toBe('A');
      expect(getScaleDegree(a2, cMajorKey)).toBe(6);

      // D string, fret 7 - A
      const a3 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 7 });
      expect(a3).toBe('A');
      expect(getScaleDegree(a3, cMajorKey)).toBe(6);

      // G string, fret 2 - A
      const a4 = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 2 });
      expect(a4).toBe('A');
      expect(getScaleDegree(a4, cMajorKey)).toBe(6);

      // B string, fret 10 - A
      const a5 = getNoteAtPosition(STANDARD_TUNING, { string: 4, fret: 10 });
      expect(a5).toBe('A');
      expect(getScaleDegree(a5, cMajorKey)).toBe(6);

      // High E string, fret 5 - A
      const a6 = getNoteAtPosition(STANDARD_TUNING, { string: 5, fret: 5 });
      expect(a6).toBe('A');
      expect(getScaleDegree(a6, cMajorKey)).toBe(6);
    });
  });

  describe('B notes on fretboard (degree 7)', () => {
    it('should identify all B positions as degree 7 in frets 0-12', () => {
      // B string, fret 0 - B
      const b1 = getNoteAtPosition(STANDARD_TUNING, { string: 4, fret: 0 });
      expect(b1).toBe('B');
      expect(getScaleDegree(b1, cMajorKey)).toBe(7);

      // Low E string, fret 7 - B
      const b2 = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 7 });
      expect(b2).toBe('B');
      expect(getScaleDegree(b2, cMajorKey)).toBe(7);

      // A string, fret 2 - B
      const b3 = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 2 });
      expect(b3).toBe('B');
      expect(getScaleDegree(b3, cMajorKey)).toBe(7);

      // D string, fret 9 - B
      const b4 = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 9 });
      expect(b4).toBe('B');
      expect(getScaleDegree(b4, cMajorKey)).toBe(7);

      // G string, fret 4 - B
      const b5 = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 4 });
      expect(b5).toBe('B');
      expect(getScaleDegree(b5, cMajorKey)).toBe(7);

      // High E string, fret 7 - B
      const b6 = getNoteAtPosition(STANDARD_TUNING, { string: 5, fret: 7 });
      expect(b6).toBe('B');
      expect(getScaleDegree(b6, cMajorKey)).toBe(7);
    });
  });

  describe('Non-scale notes should return null', () => {
    it('should return null for sharps/flats not in C major', () => {
      // Low E string, fret 2 - F# (not in C major)
      const fSharp = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 2 });
      expect(fSharp).toBe('F#');
      expect(getScaleDegree(fSharp, cMajorKey)).toBeNull();

      // A string, fret 1 - A# (not in C major)
      const aSharp = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 1 });
      expect(aSharp).toBe('A#');
      expect(getScaleDegree(aSharp, cMajorKey)).toBeNull();

      // D string, fret 1 - D# (not in C major)
      const dSharp = getNoteAtPosition(STANDARD_TUNING, { string: 2, fret: 1 });
      expect(dSharp).toBe('D#');
      expect(getScaleDegree(dSharp, cMajorKey)).toBeNull();

      // G string, fret 1 - G# (not in C major)
      const gSharp = getNoteAtPosition(STANDARD_TUNING, { string: 3, fret: 1 });
      expect(gSharp).toBe('G#');
      expect(getScaleDegree(gSharp, cMajorKey)).toBeNull();

      // B string, fret 2 - C# (not in C major)
      const cSharp = getNoteAtPosition(STANDARD_TUNING, { string: 4, fret: 2 });
      expect(cSharp).toBe('C#');
      expect(getScaleDegree(cSharp, cMajorKey)).toBeNull();
    });
  });

  describe('Complete fretboard verification for frets 0-12', () => {
    it('should correctly map all scale notes to their degrees in C major', () => {
      const expectedDegrees: Record<string, number> = {
        'C': 1,
        'D': 2,
        'E': 3,
        'F': 4,
        'G': 5,
        'A': 6,
        'B': 7,
      };

      // Check all positions in frets 0-12
      for (let stringIndex = 0; stringIndex < STANDARD_TUNING.strings.length; stringIndex++) {
        for (let fret = 0; fret <= 12; fret++) {
          const note = getNoteAtPosition(STANDARD_TUNING, { string: stringIndex, fret });
          const degree = getScaleDegree(note, cMajorKey);
          
          if (expectedDegrees[note] !== undefined) {
            // This note is in the C major scale
            expect(degree).toBe(expectedDegrees[note]);
          } else {
            // This note is not in the C major scale
            expect(degree).toBeNull();
          }
        }
      }
    });
  });
});

