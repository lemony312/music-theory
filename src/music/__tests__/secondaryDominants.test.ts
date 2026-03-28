import { describe, it, expect } from 'vitest';
import { getSecondaryDominantsForKey } from '../secondaryDominants';
import type { Key } from '../types';

describe('secondaryDominants', () => {
  describe('getSecondaryDominantsForKey', () => {
    it('returns 5 entries for C major (V7/ii through V7/vi)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = getSecondaryDominantsForKey(key);
      expect(result).toHaveLength(5);
      expect(result.map((r) => r.roman)).toEqual(['V7/ii', 'V7/iii', 'V7/IV', 'V7/V', 'V7/vi']);
    });

    it('V7/V in C major is D7 resolving to G', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = getSecondaryDominantsForKey(key);
      const v7v = result.find((r) => r.targetDegree === 5);
      expect(v7v).toBeDefined();
      expect(v7v!.dominantChord.root).toBe('D');
      expect(v7v!.dominantChord.notes).toHaveLength(4);
      expect(v7v!.resolutionChord.root).toBe('G');
    });

    it('returns empty array for natural minor key', () => {
      const key: Key = { root: 'A', scale: 'naturalMinor' };
      const result = getSecondaryDominantsForKey(key);
      expect(result).toHaveLength(0);
    });
  });
});
