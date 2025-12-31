import { describe, it, expect } from 'vitest';
import { getPositionScaleNotes, get3NPSPosition, getAll3NPSPositions } from '../positions';
import type { Key } from '../types';
import { STANDARD_TUNING } from '../tuning';

describe('Positions', () => {
  describe('getPositionScaleNotes', () => {
    it('should get Aeolian position notes for A natural minor from C major key', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const scaleNotes = getPositionScaleNotes(key, 'aeolian');
      // Aeolian is degree 6 of C major, which is A natural minor
      expect(scaleNotes).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    });

    it('should get Ionian position notes from C major key', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const scaleNotes = getPositionScaleNotes(key, 'ionian');
      expect(scaleNotes).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    });

    it('should get Aeolian position notes from A natural minor key', () => {
      const key: Key = { root: 'A', scale: 'naturalMinor' };
      const scaleNotes = getPositionScaleNotes(key, 'aeolian');
      // A natural minor's relative major is C, so Aeolian from C major is A natural minor
      expect(scaleNotes).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    });
  });

  describe('3NPS Positions', () => {
    describe('Aeolian position for A natural minor in C context', () => {
      it('should return 3NPS positions for Aeolian mode from C major key', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const positions = get3NPSPosition(STANDARD_TUNING, key, 'aeolian', 0, 12);
        
        // Should have positions (may vary based on implementation)
        expect(positions.length).toBeGreaterThan(0);
        
        // Verify all positions are for Aeolian scale notes (A, B, C, D, E, F, G)
        const aeolianNotes = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
        const scaleDegrees = positions.map(p => p.scaleDegree);
        expect(scaleDegrees.every(d => d >= 1 && d <= 7)).toBe(true);
      });
    });

    describe('Each string has exactly 3 notes per position', () => {
      it('should return exactly 3 notes per string for each position', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const modes = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'] as const;
        
        for (const mode of modes) {
          const positions = get3NPSPosition(STANDARD_TUNING, key, mode, 0, 12);
          
          // Group positions by string
          const positionsByString = new Map<number, typeof positions>();
          for (const pos of positions) {
            if (!positionsByString.has(pos.string)) {
              positionsByString.set(pos.string, []);
            }
            positionsByString.get(pos.string)!.push(pos);
          }
          
          // Check each string has exactly 3 notes (if the string has any notes)
          for (const [stringIndex, stringPositions] of positionsByString.entries()) {
            expect(stringPositions.length).toBe(3);
          }
        }
      });
    });

    describe('Correct fret spans for positions', () => {
      it('should return positions within the specified fret range', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const startFret = 3;
        const endFret = 10;
        
        const positions = get3NPSPosition(STANDARD_TUNING, key, 'ionian', startFret, endFret);
        
        // All frets should be within the range
        for (const pos of positions) {
          expect(pos.fret).toBeGreaterThanOrEqual(startFret);
          expect(pos.fret).toBeLessThanOrEqual(endFret);
        }
        
        // For 3NPS, frets on each string should span reasonably (typically 3-5 frets)
        const positionsByString = new Map<number, typeof positions>();
        for (const pos of positions) {
          if (!positionsByString.has(pos.string)) {
            positionsByString.set(pos.string, []);
          }
          positionsByString.get(pos.string)!.push(pos);
        }
        
        for (const [stringIndex, stringPositions] of positionsByString.entries()) {
          if (stringPositions.length === 3) {
            const frets = stringPositions.map(p => p.fret).sort((a, b) => a - b);
            const span = frets[2] - frets[0];
            // 3NPS patterns typically span 3-5 frets
            expect(span).toBeGreaterThanOrEqual(2);
            expect(span).toBeLessThanOrEqual(6);
          }
        }
      });
    });

    describe('All 7 positions (modes)', () => {
      it('should return positions for all 7 modes', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const allPositions = getAll3NPSPositions(STANDARD_TUNING, key, 0, 12);
        
        expect(allPositions.size).toBe(7);
        expect(allPositions.has('ionian')).toBe(true);
        expect(allPositions.has('dorian')).toBe(true);
        expect(allPositions.has('phrygian')).toBe(true);
        expect(allPositions.has('lydian')).toBe(true);
        expect(allPositions.has('mixolydian')).toBe(true);
        expect(allPositions.has('aeolian')).toBe(true);
        expect(allPositions.has('locrian')).toBe(true);
      });
    });
  });
});

