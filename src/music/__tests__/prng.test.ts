import { describe, it, expect } from 'vitest';
import { SeededPRNG, hashString } from '../prng';

describe('PRNG', () => {
  describe('hashString', () => {
    it('should hash strings to integers', () => {
      const hash1 = hashString('test');
      const hash2 = hashString('test');
      const hash3 = hashString('different');

      expect(typeof hash1).toBe('number');
      expect(hash1).toBe(hash2); // Same string should produce same hash
      expect(hash1).not.toBe(hash3); // Different strings should produce different hashes
    });

    it('should handle empty strings', () => {
      const hash = hashString('');
      expect(typeof hash).toBe('number');
    });

    it('should handle long strings', () => {
      const longString = 'a'.repeat(1000);
      const hash = hashString(longString);
      expect(typeof hash).toBe('number');
    });
  });

  describe('SeededPRNG', () => {
    it('should generate deterministic sequences with same seed', () => {
      const prng1 = new SeededPRNG(12345);
      const prng2 = new SeededPRNG(12345);

      const seq1 = Array.from({ length: 10 }, () => prng1.next());
      const seq2 = Array.from({ length: 10 }, () => prng2.next());

      expect(seq1).toEqual(seq2);
    });

    it('should generate deterministic sequences with string seed', () => {
      const prng1 = new SeededPRNG('test-seed');
      const prng2 = new SeededPRNG('test-seed');

      const seq1 = Array.from({ length: 10 }, () => prng1.next());
      const seq2 = Array.from({ length: 10 }, () => prng2.next());

      expect(seq1).toEqual(seq2);
    });

    it('should generate different sequences with different seeds', () => {
      const prng1 = new SeededPRNG('seed-1');
      const prng2 = new SeededPRNG('seed-2');

      const seq1 = Array.from({ length: 10 }, () => prng1.next());
      const seq2 = Array.from({ length: 10 }, () => prng2.next());

      expect(seq1).not.toEqual(seq2);
    });

    it('should generate numbers in range [0, 1)', () => {
      const prng = new SeededPRNG('test');
      for (let i = 0; i < 100; i++) {
        const value = prng.next();
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(1);
      }
    });

    it('should generate integers in specified range', () => {
      const prng = new SeededPRNG('test');
      for (let i = 0; i < 100; i++) {
        const value = prng.nextInt(1, 10);
        expect(value).toBeGreaterThanOrEqual(1);
        expect(value).toBeLessThanOrEqual(10);
        expect(Number.isInteger(value)).toBe(true);
      }
    });

    it('should handle weighted choice correctly', () => {
      const prng = new SeededPRNG('test');
      const choices = [
        { value: 'a', weight: 1 },
        { value: 'b', weight: 2 },
        { value: 'c', weight: 3 }
      ];

      // Should always return one of the choices
      for (let i = 0; i < 10; i++) {
        const choice = prng.weightedChoice(choices);
        expect(['a', 'b', 'c']).toContain(choice);
      }
    });

    it('should be deterministic with weighted choice', () => {
      const prng1 = new SeededPRNG('test');
      const prng2 = new SeededPRNG('test');
      const choices = [
        { value: 'a', weight: 1 },
        { value: 'b', weight: 2 },
        { value: 'c', weight: 3 }
      ];

      const seq1 = Array.from({ length: 10 }, () => prng1.weightedChoice(choices));
      const seq2 = Array.from({ length: 10 }, () => prng2.weightedChoice(choices));

      expect(seq1).toEqual(seq2);
    });
  });
});



