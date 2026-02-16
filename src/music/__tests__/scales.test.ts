import { describe, it, expect } from 'vitest';
import { generateMajorScale, generateNaturalMinorScale, getRelativeMinor, getRelativeMajor } from '../scales';

describe('Scales', () => {
  describe('generateMajorScale', () => {
    it('should generate C major scale correctly', () => {
      const scale = generateMajorScale('C');
      expect(scale).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C']);
    });

    it('should generate G major scale correctly', () => {
      const scale = generateMajorScale('G');
      expect(scale).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F#', 'G']);
    });

    it('should generate F major scale correctly', () => {
      const scale = generateMajorScale('F');
      expect(scale).toEqual(['F', 'G', 'A', 'A#', 'C', 'D', 'E', 'F']);
    });
  });

  describe('generateNaturalMinorScale', () => {
    it('should generate A natural minor scale correctly', () => {
      const scale = generateNaturalMinorScale('A');
      expect(scale).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'A']);
    });

    it('should generate E natural minor scale correctly', () => {
      const scale = generateNaturalMinorScale('E');
      expect(scale).toEqual(['E', 'F#', 'G', 'A', 'B', 'C', 'D', 'E']);
    });
  });

  describe('getRelativeMinor', () => {
    it('should get A as relative minor of C major', () => {
      expect(getRelativeMinor('C')).toBe('A');
    });

    it('should get E as relative minor of G major', () => {
      expect(getRelativeMinor('G')).toBe('E');
    });
  });

  describe('getRelativeMajor', () => {
    it('should get C as relative major of A minor', () => {
      expect(getRelativeMajor('A')).toBe('C');
    });

    it('should get G as relative major of E minor', () => {
      expect(getRelativeMajor('E')).toBe('G');
    });
  });
});



