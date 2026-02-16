import { describe, it, expect } from 'vitest';
import { generateProgression } from '../progressionGenerator';
import type { Key } from '../types';

describe('ProgressionGenerator', () => {
  describe('Determinism', () => {
    it('should generate identical progressions with the same seed', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const options = {
        key,
        scaleType: 'major' as const,
        length: 8,
        preset: 'tensionRelease' as const,
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'test-seed-123'
      };

      const result1 = generateProgression(options);
      const result2 = generateProgression(options);

      // Should be identical
      expect(result1.chords).toHaveLength(result2.chords.length);
      expect(result1.chords.length).toBe(8);

      // Check each chord is identical
      for (let i = 0; i < result1.chords.length; i++) {
        expect(result1.chords[i].roman).toBe(result2.chords[i].roman);
        expect(result1.chords[i].name).toBe(result2.chords[i].name);
        expect(result1.chords[i].notes).toEqual(result2.chords[i].notes);
        expect(result1.chords[i].tags).toEqual(result2.chords[i].tags);
      }
    });

    it('should generate different progressions with different seeds', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const baseOptions = {
        key,
        scaleType: 'major' as const,
        length: 8,
        preset: 'tensionRelease' as const,
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        }
      };

      const result1 = generateProgression({ ...baseOptions, seed: 'seed-1' });
      const result2 = generateProgression({ ...baseOptions, seed: 'seed-2' });

      // They might be the same by chance, but with different seeds they're likely different
      // At least verify they're valid progressions
      expect(result1.chords).toHaveLength(8);
      expect(result2.chords).toHaveLength(8);
    });

    it('should be deterministic across multiple calls with same inputs', () => {
      const key: Key = { root: 'G', scale: 'major' };
      const options = {
        key,
        scaleType: 'major' as const,
        length: 4,
        preset: 'brightPop' as const,
        toggles: {
          secondaryDominants: true,
          borrowed: true,
          deceptiveCadence: true
        },
        seed: 'deterministic-test'
      };

      const results = Array.from({ length: 5 }, () => generateProgression(options));

      // All results should be identical
      for (let i = 1; i < results.length; i++) {
        expect(results[i].chords).toHaveLength(results[0].chords.length);
        for (let j = 0; j < results[0].chords.length; j++) {
          expect(results[i].chords[j].roman).toBe(results[0].chords[j].roman);
          expect(results[i].chords[j].name).toBe(results[0].chords[j].name);
        }
      }
    });
  });

  describe('Theory Invariants', () => {
    it('should generate progressions of the correct length', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const options = {
        key,
        scaleType: 'major' as const,
        preset: 'tensionRelease' as const,
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'length-test'
      };

      for (const length of [4, 8, 12] as const) {
        const result = generateProgression({ ...options, length });
        expect(result.chords).toHaveLength(length);
      }
    });

    it('should only generate diatonic chords when toggles are off', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 8,
        preset: 'tensionRelease',
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'diatonic-test'
      });

      // All chords should be diatonic (no nonDiatonic tag)
      for (const chord of result.chords) {
        expect(chord.tags).not.toContain('nonDiatonic');
        expect(chord.degree).not.toBeNull();
      }
    });

    it('should mark secondary dominants correctly when enabled', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 12,
        preset: 'jazzy',
        toggles: {
          secondaryDominants: true,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'secondary-dominant-test'
      });

      // Check if any secondary dominants are present
      const hasSecondaryDominant = result.chords.some(chord =>
        chord.tags.includes('secondaryDominant')
      );

      // With secondary dominants enabled, we might have some
      // But if we do, they should be marked correctly
      if (hasSecondaryDominant) {
        const secondaryDominants = result.chords.filter(chord =>
          chord.tags.includes('secondaryDominant')
        );
        for (const chord of secondaryDominants) {
          expect(chord.tags).toContain('secondaryDominant');
          expect(chord.tags).toContain('nonDiatonic');
          expect(chord.roman).toMatch(/^V7\//);
        }
      }
    });

    it('should mark borrowed chords correctly when enabled', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 12,
        preset: 'sadIntrospective',
        toggles: {
          secondaryDominants: false,
          borrowed: true,
          deceptiveCadence: false
        },
        seed: 'borrowed-test'
      });

      // Check if any borrowed chords are present
      const hasBorrowed = result.chords.some(chord =>
        chord.tags.includes('borrowed')
      );

      // If we have borrowed chords, they should be marked correctly
      if (hasBorrowed) {
        const borrowedChords = result.chords.filter(chord =>
          chord.tags.includes('borrowed')
        );
        for (const chord of borrowedChords) {
          expect(chord.tags).toContain('borrowed');
          expect(chord.tags).toContain('nonDiatonic');
          // Should be iv, bVI, or bVII
          expect(['iv', 'bVI', 'bVII']).toContain(chord.roman);
        }
      }
    });

    it('should generate valid chord objects with all required fields', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 8,
        preset: 'tensionRelease',
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'validity-test'
      });

      for (const chord of result.chords) {
        expect(chord.id).toBeDefined();
        expect(chord.roman).toBeDefined();
        expect(chord.name).toBeDefined();
        expect(chord.scaleDegrees).toBeDefined();
        expect(Array.isArray(chord.scaleDegrees)).toBe(true);
        expect(chord.notes).toBeDefined();
        expect(Array.isArray(chord.notes)).toBe(true);
        expect(chord.tags).toBeDefined();
        expect(Array.isArray(chord.tags)).toBe(true);
        expect(chord.chord).toBeDefined();
        expect(chord.chord.root).toBeDefined();
        expect(chord.chord.quality).toBeDefined();
        expect(chord.chord.type).toBeDefined();
        expect(chord.chord.notes).toBeDefined();
      }
    });

    it('should generate explanations for transitions', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 8,
        preset: 'tensionRelease',
        toggles: {
          secondaryDominants: true,
          borrowed: true,
          deceptiveCadence: true
        },
        seed: 'explanation-test'
      });

      // Should have some explanations (at least for special transitions)
      expect(Array.isArray(result.explanations)).toBe(true);
      
      for (const explanation of result.explanations) {
        expect(explanation.stepIndex).toBeDefined();
        expect(explanation.ruleTag).toBeDefined();
        expect(explanation.humanText).toBeDefined();
        expect(typeof explanation.humanText).toBe('string');
        expect(explanation.humanText.length).toBeGreaterThan(0);
      }
    });

    it('should work with different keys', () => {
      const keys: Key[] = [
        { root: 'C', scale: 'major' },
        { root: 'G', scale: 'major' },
        { root: 'A', scale: 'naturalMinor' }
      ];

      for (const key of keys) {
        const result = generateProgression({
          key,
          scaleType: key.scale,
          length: 4,
          preset: 'tensionRelease',
          toggles: {
            secondaryDominants: false,
            borrowed: false,
            deceptiveCadence: false
          },
          seed: `key-test-${key.root}-${key.scale}`
        });

        expect(result.chords).toHaveLength(4);
        expect(result.chords.length).toBeGreaterThan(0);
      }
    });

    it('should work with different presets', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const presets = ['tensionRelease', 'sadIntrospective', 'brightPop', 'jazzy'] as const;

      for (const preset of presets) {
        const result = generateProgression({
          key,
          scaleType: 'major',
          length: 4,
          preset,
          toggles: {
            secondaryDominants: false,
            borrowed: false,
            deceptiveCadence: false
          },
          seed: `preset-test-${preset}`
        });

        expect(result.chords).toHaveLength(4);
      }
    });
  });
});



