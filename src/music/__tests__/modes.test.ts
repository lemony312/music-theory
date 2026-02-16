import { describe, it, expect } from 'vitest';
import { getModeFromMajorKey, getModeRoot } from '../modes';

describe('Modes', () => {
  describe('getModeFromMajorKey', () => {
    it('should get Ionian mode (same as major) from C major', () => {
      const mode = getModeFromMajorKey('C', 'ionian');
      expect(mode).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    });

    it('should get Aeolian mode (natural minor) from C major', () => {
      const mode = getModeFromMajorKey('C', 'aeolian');
      expect(mode).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    });

    it('should get Dorian mode from C major', () => {
      const mode = getModeFromMajorKey('C', 'dorian');
      expect(mode).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
    });
  });

  describe('getModeRoot', () => {
    it('should get A as Aeolian root from C major', () => {
      expect(getModeRoot('C', 'aeolian')).toBe('A');
    });

    it('should get C as Ionian root from C major', () => {
      expect(getModeRoot('C', 'ionian')).toBe('C');
    });

    it('should get D as Dorian root from C major', () => {
      expect(getModeRoot('C', 'dorian')).toBe('D');
    });
  });
});



