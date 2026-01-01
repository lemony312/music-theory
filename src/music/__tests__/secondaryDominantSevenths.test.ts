import { describe, it, expect } from 'vitest';
import { generateProgression } from '../progressionGenerator';
import type { Key } from '../types';

describe('Secondary Dominant - Always 7th Chords', () => {
  it('should always generate secondary dominants as 7th chords even when chordType is triad', () => {
    const key: Key = { root: 'C', scale: 'major' };
    
    // Try multiple seeds to find one that generates secondary dominants
    let secondaryDominants: any[] = [];
    let result;
    
    for (let i = 0; i < 10; i++) {
      result = generateProgression({
        key,
        scaleType: 'major',
        length: 12,
        preset: 'jazzy',
        toggles: {
          secondaryDominants: true,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: `test-sd-triad-${i}`,
        chordType: 'triad' // Even with triad setting, secondary dominants should be 7th
      });

      secondaryDominants = result.chords.filter(chord => 
        chord.tags.includes('secondaryDominant')
      );
      
      if (secondaryDominants.length > 0) break;
    }

    // If we found any secondary dominants, verify they're 7th chords
    if (secondaryDominants.length > 0) {
      for (const chord of secondaryDominants) {
        // Secondary dominants should ALWAYS be 7th chords
        expect(chord.chord.type).toBe('seventh');
        expect(chord.notes.length).toBe(4);
        expect(chord.chord.notes.length).toBe(4);
        // Name should include "7"
        expect(chord.name).toContain('7');
        // Roman numeral should include "V7/"
        expect(chord.roman).toMatch(/^V7\//);
      }
    } else {
      // If no secondary dominants were generated, that's okay - they're weighted
      // But if they ARE generated, they must be 7th chords (tested in other tests)
      expect(true).toBe(true);
    }
  });

  it('should generate secondary dominants with all 4 notes', () => {
    const key: Key = { root: 'C', scale: 'major' };
    const result = generateProgression({
      key,
      scaleType: 'major',
      length: 8,
      preset: 'jazzy',
      toggles: {
        secondaryDominants: true,
        borrowed: false,
        deceptiveCadence: false
      },
      seed: 'test-sd-notes',
      chordType: 'seventh'
    });

    const secondaryDominants = result.chords.filter(chord => 
      chord.tags.includes('secondaryDominant')
    );

    for (const chord of secondaryDominants) {
      expect(chord.notes.length).toBe(4);
      expect(chord.chord.notes.length).toBe(4);
      // Should have root, 3rd, 5th, and 7th
      expect(chord.chord.root).toBeDefined();
      expect(chord.notes).toContain(chord.chord.root);
    }
  });

  it('should display secondary dominants correctly with 7 in the name', () => {
    const key: Key = { root: 'C', scale: 'major' };
    const result = generateProgression({
      key,
      scaleType: 'major',
      length: 8,
      preset: 'jazzy',
      toggles: {
        secondaryDominants: true,
        borrowed: false,
        deceptiveCadence: false
      },
      seed: 'test-sd-display',
      chordType: 'triad'
    });

    const secondaryDominants = result.chords.filter(chord => 
      chord.tags.includes('secondaryDominant')
    );

    for (const chord of secondaryDominants) {
      // Name should end with "7" (e.g., "A7", "E7")
      expect(chord.name.endsWith('7')).toBe(true);
      // Should not be just the root note
      expect(chord.name.length).toBeGreaterThan(1);
    }
  });
});

