import { describe, it, expect } from 'vitest';
import {
  getModeBrightness,
  getModeCharacteristic,
  getModeMood,
  diffScaleNotes,
} from '../modeAnalysis';
import { generateMajorScale } from '../scales';
import { getModeFromMajorKey } from '../modes';
import type { Mode } from '../types';

describe('modeAnalysis', () => {
  describe('getModeBrightness', () => {
    it('returns correct brightness values for all modes', () => {
      expect(getModeBrightness('lydian')).toBe(1);
      expect(getModeBrightness('ionian')).toBe(0);
      expect(getModeBrightness('mixolydian')).toBe(-1);
      expect(getModeBrightness('dorian')).toBe(-2);
      expect(getModeBrightness('aeolian')).toBe(-3);
      expect(getModeBrightness('phrygian')).toBe(-4);
      expect(getModeBrightness('locrian')).toBe(-5);
    });

    it('orders modes from brightest to darkest', () => {
      const modes: Mode[] = [
        'lydian',
        'ionian',
        'mixolydian',
        'dorian',
        'aeolian',
        'phrygian',
        'locrian',
      ];
      const brightnesses = modes.map(getModeBrightness);

      // Should be in descending order
      for (let i = 0; i < brightnesses.length - 1; i++) {
        expect(brightnesses[i]).toBeGreaterThan(brightnesses[i + 1]);
      }
    });
  });

  describe('getModeCharacteristic', () => {
    it('returns characteristic alterations for lydian', () => {
      expect(getModeCharacteristic('lydian')).toBe('#4');
    });

    it('returns natural for ionian', () => {
      expect(getModeCharacteristic('ionian')).toBe('(natural)');
    });

    it('returns characteristic alterations for mixolydian', () => {
      expect(getModeCharacteristic('mixolydian')).toBe('b7');
    });

    it('returns characteristic alterations for dorian', () => {
      expect(getModeCharacteristic('dorian')).toBe('b3, b7');
    });

    it('returns characteristic alterations for aeolian', () => {
      expect(getModeCharacteristic('aeolian')).toBe('b3, b6, b7');
    });

    it('returns characteristic alterations for phrygian', () => {
      expect(getModeCharacteristic('phrygian')).toBe('b2, b3, b6, b7');
    });

    it('returns characteristic alterations for locrian', () => {
      expect(getModeCharacteristic('locrian')).toBe('b2, b3, b5, b6, b7');
    });
  });

  describe('getModeMood', () => {
    it('returns mood for lydian', () => {
      expect(getModeMood('lydian')).toBe('Dreamy, floating, wonderment');
    });

    it('returns mood for ionian', () => {
      expect(getModeMood('ionian')).toBe('Happy, stable, confident');
    });

    it('returns mood for dorian', () => {
      expect(getModeMood('dorian')).toBe('Cool minor, funky, soulful');
    });

    it('returns mood for aeolian', () => {
      expect(getModeMood('aeolian')).toBe('Sad, heavy, serious');
    });

    it('returns mood for locrian', () => {
      expect(getModeMood('locrian')).toBe('Unstable, dissonant, tense');
    });
  });

  describe('diffScaleNotes', () => {
    it('finds differences between F major and C mixolydian (from F major)', () => {
      // getModeFromMajorKey('F', 'mixolydian') returns C Mixolydian
      // because C is the 5th degree of F major
      const fMajor = generateMajorScale('F');
      const cMixolydian = getModeFromMajorKey('F', 'mixolydian');

      const diff = diffScaleNotes(fMajor, cMixolydian);

      // F major: F G A A# C D E
      // C Mixolydian: C D E F G A A# (same notes, different root)
      // So no differences in note content
      expect(diff.added).toEqual([]);
      expect(diff.removed).toEqual([]);
    });

    it('finds differences between A# major and C dorian (from A# major)', () => {
      // getModeFromMajorKey('A#', 'dorian') returns C Dorian
      // because C is the 2nd degree of A# major
      const aSharpMajor = generateMajorScale('A#');
      const cDorian = getModeFromMajorKey('A#', 'dorian');

      const diff = diffScaleNotes(aSharpMajor, cDorian);

      // Both should have the same notes (just different starting point)
      expect(diff.added).toEqual([]);
      expect(diff.removed).toEqual([]);
    });

    it('returns empty arrays for identical scales', () => {
      const scale1 = generateMajorScale('C');
      const scale2 = generateMajorScale('C');

      const diff = diffScaleNotes(scale1, scale2);

      expect(diff.added).toEqual([]);
      expect(diff.removed).toEqual([]);
    });

    it('handles different root notes', () => {
      const cMajor = generateMajorScale('C');
      const gMajor = generateMajorScale('G');

      const diff = diffScaleNotes(cMajor, gMajor);

      // G major has F# (instead of F from C major)
      expect(diff.added).toEqual(['F#']);
      expect(diff.removed).toEqual(['F']);
    });
  });
});
