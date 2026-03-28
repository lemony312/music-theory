import { describe, it, expect } from 'vitest';
import { generateProgression } from '../progressionGenerator';
import { generateSeventh, generateDominantSeventh } from '../chords';
import type { Key } from '../types';

describe('progressionGenerator formatting', () => {
  it('Cmaj7 and C7 produce different chord data', () => {
    const cmaj7 = generateSeventh('C', 'major');
    expect(cmaj7.notes).toEqual(['C', 'E', 'G', 'B']);

    const c7 = generateDominantSeventh('C');
    expect(c7.notes).toEqual(['C', 'E', 'G', 'A#']);

    // The notes are different, confirming the data layer is correct
    expect(cmaj7.notes).not.toEqual(c7.notes);
  });

  it('formatChordName distinguishes Cmaj7 from C7 in progression output', () => {
    // In C major with seventh chords:
    //   Degree 1 = Cmaj7 (major 7th, notes C E G B)
    //   Degree 5 = G7 (dominant 7th, notes G B D F)
    // The formatChordName function should produce "Cmaj7" for the I chord
    // and "G7" for the V chord, but the bug is that both get "C7" / "G7" style names.

    // Generate a progression that includes the I chord (degree 1) in C major with sevenths.
    // We use a fixed seed and look for the I chord in the output.
    const key: Key = { root: 'C', scale: 'major' };

    // Try multiple seeds to find one that produces a I chord
    let foundImaj7 = false;
    for (let seedNum = 0; seedNum < 50; seedNum++) {
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 8,
        preset: 'pop',
        toggles: { secondaryDominants: false, borrowed: false },
        seed: `test-seed-${seedNum}`,
        chordType: 'seventh',
      });

      for (const chord of result.chords) {
        if (chord.degree === 1 && chord.chord.type === 'seventh') {
          // Degree 1 in C major seventh = Cmaj7, should be named "Cmaj7" not "C7"
          expect(chord.name).toBe('Cmaj7');
          foundImaj7 = true;
          break;
        }
      }
      if (foundImaj7) break;
    }

    expect(foundImaj7, 'Could not find a I7 chord in any generated progression').toBe(true);
  });
});
