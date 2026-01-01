import { describe, it, expect } from 'vitest';
import { generateProgression } from '../progressionGenerator';
import { getScaleDegreeWithDecimal } from '../degrees';
import type { Key } from '../types';

describe('ProgressionGenerator - 7th Chords', () => {
  describe('7th chord note completeness', () => {
    it('should generate V7 chord with all 4 notes in C major', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 1,
        preset: 'tensionRelease',
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'test-v7',
        chordType: 'seventh'
      });

      // Find the V7 chord (should be the first one based on seed)
      const v7Chord = result.chords.find(chord => chord.roman === 'V7' || chord.roman.includes('V7'));
      
      if (v7Chord) {
        // V7 in C major is G7: G, B, D, F
        expect(v7Chord.notes).toHaveLength(4);
        expect(v7Chord.notes).toContain('G');
        expect(v7Chord.notes).toContain('B');
        expect(v7Chord.notes).toContain('D');
        expect(v7Chord.notes).toContain('F');
        expect(v7Chord.chord.type).toBe('seventh');
      }
    });

    it('should generate secondary dominant V7/ii with all 4 notes', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 2,
        preset: 'jazzy',
        toggles: {
          secondaryDominants: true,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'test-v7-ii',
        chordType: 'seventh'
      });

      // Find a secondary dominant
      const secondaryDominant = result.chords.find(chord => 
        chord.tags.includes('secondaryDominant')
      );

      if (secondaryDominant) {
        // Secondary dominants should always have 4 notes
        expect(secondaryDominant.notes.length).toBeGreaterThanOrEqual(4);
        expect(secondaryDominant.chord.type).toBe('seventh');
      }
    });

    it('should show all notes for D7 chord even if some notes are not in the key', () => {
      const key: Key = { root: 'C', scale: 'major' };
      
      // Generate a progression that might include D7 (could be V7/vi or secondary dominant)
      // D7 = D, F#, A, C
      // In C major: D=2, F#=not in scale, A=6, C=1
      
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
        seed: 'test-d7-chord',
        chordType: 'seventh'
      });

      // Check all chords have correct number of notes
      for (const chord of result.chords) {
        if (chord.chord.type === 'seventh') {
          // All 7th chords should have 4 notes
          expect(chord.notes.length).toBe(4);
          expect(chord.chord.notes.length).toBe(4);
        }
      }
    });

    it('should generate all 7th chords with 4 notes in a progression', () => {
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
        seed: 'test-all-sevenths',
        chordType: 'seventh'
      });

      // All chords should be 7th chords and have 4 notes
      for (const chord of result.chords) {
        expect(chord.chord.type).toBe('seventh');
        expect(chord.notes.length).toBe(4);
        expect(chord.chord.notes.length).toBe(4);
      }
    });

    it('should include all chord notes in the notes array, not just scale degrees', () => {
      const key: Key = { root: 'C', scale: 'major' };
      
      // Generate a progression and check that notes array contains all chord tones
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 4,
        preset: 'tensionRelease',
        toggles: {
          secondaryDominants: true,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'test-notes-completeness',
        chordType: 'seventh'
      });

      for (const chord of result.chords) {
        // The notes array should match the chord.notes array
        expect(chord.notes).toEqual(chord.chord.notes);
        
        // For 7th chords, should have 4 notes
        if (chord.chord.type === 'seventh') {
          expect(chord.notes.length).toBe(4);
        }
      }
    });

    it('should generate V7 chord with correct intervals (root, 3rd, 5th, 7th)', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 1,
        preset: 'tensionRelease',
        toggles: {
          secondaryDominants: false,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'test-v7-intervals',
        chordType: 'seventh'
      });

      const v7Chord = result.chords.find(chord => 
        chord.roman === 'V7' || chord.degree === 5
      );

      if (v7Chord && v7Chord.chord.type === 'seventh') {
        // V7 in C major is G7
        expect(v7Chord.chord.root).toBe('G');
        expect(v7Chord.notes.length).toBe(4);
        
        // Should contain: G (root), B (major 3rd), D (perfect 5th), F (minor 7th)
        expect(v7Chord.notes[0]).toBe('G'); // Root
        expect(v7Chord.notes).toContain('B'); // Major 3rd
        expect(v7Chord.notes).toContain('D'); // Perfect 5th
        expect(v7Chord.notes).toContain('F'); // Minor 7th
      }
    });

    it('should handle secondary dominants correctly with all 4 notes', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const result = generateProgression({
        key,
        scaleType: 'major',
        length: 4,
        preset: 'jazzy',
        toggles: {
          secondaryDominants: true,
          borrowed: false,
          deceptiveCadence: false
        },
        seed: 'test-secondary-dominants',
        chordType: 'seventh'
      });

      const secondaryDominants = result.chords.filter(chord => 
        chord.tags.includes('secondaryDominant')
      );

      for (const chord of secondaryDominants) {
        // Secondary dominants are always 7th chords
        expect(chord.chord.type).toBe('seventh');
        expect(chord.notes.length).toBe(4);
        expect(chord.chord.notes.length).toBe(4);
      }
    });
  });

  describe('Scale degrees vs chord notes', () => {
    it('should show scale degrees for notes in the key, but notes array should have all notes', () => {
      const key: Key = { root: 'C', scale: 'major' };
      
      // D7 = D, F#, A, C
      // In C major: D=2, F#=not in scale (filtered), A=6, C=1
      // So scaleDegrees might be [2, 6, 1] but notes should be [D, F#, A, C]
      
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
        seed: 'test-scale-degrees',
        chordType: 'seventh'
      });

      for (const chord of result.chords) {
        // notes array should always have all chord tones
        if (chord.chord.type === 'seventh') {
          expect(chord.notes.length).toBe(4);
        }
        
        // scaleDegrees might be fewer if some notes aren't in the scale
        // but that's expected - we want to show all notes in the notes array
        expect(chord.notes.length).toBeGreaterThanOrEqual(chord.scaleDegrees.length);
      }
    });
  });

  describe('Decimal notation for notes outside scale', () => {
    it('should calculate decimal degrees correctly for F# in C major', () => {
      const key: Key = { root: 'C', scale: 'major' };
      // F# is between F (degree 4) and G (degree 5)
      // F to F# is 1 semitone, F to G is 2 semitones
      // So F# should be 4.5
      const degree = getScaleDegreeWithDecimal('F#', key);
      expect(degree).toBeCloseTo(4.5, 1);
    });

    it('should calculate decimal degrees correctly for C# in C major', () => {
      const key: Key = { root: 'C', scale: 'major' };
      // C# is between C (degree 1) and D (degree 2)
      // C to C# is 1 semitone, C to D is 2 semitones
      // So C# should be 1.5
      const degree = getScaleDegreeWithDecimal('C#', key);
      expect(degree).toBeCloseTo(1.5, 1);
    });

    it('should return exact degree for notes in the scale', () => {
      const key: Key = { root: 'C', scale: 'major' };
      expect(getScaleDegreeWithDecimal('C', key)).toBe(1);
      expect(getScaleDegreeWithDecimal('D', key)).toBe(2);
      expect(getScaleDegreeWithDecimal('E', key)).toBe(3);
      expect(getScaleDegreeWithDecimal('F', key)).toBe(4);
      expect(getScaleDegreeWithDecimal('G', key)).toBe(5);
      expect(getScaleDegreeWithDecimal('A', key)).toBe(6);
      expect(getScaleDegreeWithDecimal('B', key)).toBe(7);
    });

    it('should handle D7 chord notes in C major with decimal notation', () => {
      const key: Key = { root: 'C', scale: 'major' };
      // D7 = D, F#, A, C
      // D = 2, F# = 4.5, A = 6, C = 1
      expect(getScaleDegreeWithDecimal('D', key)).toBe(2);
      expect(getScaleDegreeWithDecimal('F#', key)).toBeCloseTo(4.5, 1);
      expect(getScaleDegreeWithDecimal('A', key)).toBe(6);
      expect(getScaleDegreeWithDecimal('C', key)).toBe(1);
    });
  });
});

