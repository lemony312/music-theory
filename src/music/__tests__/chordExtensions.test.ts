import { describe, it, expect } from 'vitest';
import {
  generateNinth,
  generateDominantNinth,
  generateSixth,
  generateSus2,
  generateSus4,
  generateAdd9,
  generateAlteredDominant,
} from '../chords';
import { formatChordNameShort } from '../notation';
import type { NoteName } from '../types';

describe('Extended Chords', () => {
  describe('generateNinth', () => {
    it('generates major 9th chord (Cmaj9)', () => {
      const chord = generateNinth('C', 'major');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('ninth');
      expect(chord.notes).toEqual(['C', 'E', 'G', 'B', 'D']); // 1, 3, 5, maj7, 9
    });

    it('generates minor 9th chord (Am9)', () => {
      const chord = generateNinth('A', 'minor');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('minor');
      expect(chord.type).toBe('ninth');
      expect(chord.notes).toEqual(['A', 'C', 'E', 'G', 'B']); // 1, b3, 5, b7, 9
    });

    it('9th is major 2nd (2 semitones from root)', () => {
      const chord = generateNinth('F', 'major');
      expect(chord.notes[4]).toBe('G'); // F + 2 semitones = G
    });
  });

  describe('generateDominantNinth', () => {
    it('generates dominant 9th chord (C9)', () => {
      const chord = generateDominantNinth('C');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('ninth');
      expect(chord.notes).toEqual(['C', 'E', 'G', 'A#', 'D']); // 1, 3, 5, b7, 9
    });

    it('has minor 7th interval (10 semitones)', () => {
      const chord = generateDominantNinth('G');
      expect(chord.notes[3]).toBe('F'); // G + 10 semitones = F
    });

    it('works for all roots', () => {
      const roots: NoteName[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
      for (const root of roots) {
        const chord = generateDominantNinth(root);
        expect(chord.notes).toHaveLength(5);
        expect(chord.quality).toBe('major');
      }
    });
  });

  describe('generateSixth', () => {
    it('generates major 6th chord (C6)', () => {
      const chord = generateSixth('C', 'major');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('sixth');
      expect(chord.notes).toEqual(['C', 'E', 'G', 'A']); // 1, 3, 5, 6
    });

    it('generates minor 6th chord (Am6)', () => {
      const chord = generateSixth('A', 'minor');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('minor');
      expect(chord.type).toBe('sixth');
      expect(chord.notes).toEqual(['A', 'C', 'E', 'F#']); // 1, b3, 5, 6
    });

    it('6th is major 6th (9 semitones from root)', () => {
      const chord = generateSixth('D', 'major');
      expect(chord.notes[3]).toBe('B'); // D + 9 semitones = B
    });
  });

  describe('generateSus2', () => {
    it('generates sus2 chord (Csus2)', () => {
      const chord = generateSus2('C');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('sus2');
      expect(chord.notes).toEqual(['C', 'D', 'G']); // 1, 2, 5 (no 3rd)
    });

    it('has major 2nd (2 semitones)', () => {
      const chord = generateSus2('A');
      expect(chord.notes[1]).toBe('B'); // A + 2 = B
    });

    it('has perfect 5th', () => {
      const chord = generateSus2('G');
      expect(chord.notes[2]).toBe('D'); // G + 7 = D
    });
  });

  describe('generateSus4', () => {
    it('generates sus4 chord (Csus4)', () => {
      const chord = generateSus4('C');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('sus4');
      expect(chord.notes).toEqual(['C', 'F', 'G']); // 1, 4, 5 (no 3rd)
    });

    it('has perfect 4th (5 semitones)', () => {
      const chord = generateSus4('A');
      expect(chord.notes[1]).toBe('D'); // A + 5 = D
    });

    it('has perfect 5th', () => {
      const chord = generateSus4('F');
      expect(chord.notes[2]).toBe('C'); // F + 7 = C
    });
  });

  describe('generateAdd9', () => {
    it('generates major add9 chord (Cadd9)', () => {
      const chord = generateAdd9('C', 'major');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('add9');
      expect(chord.notes).toEqual(['C', 'E', 'G', 'D']); // 1, 3, 5, 9 (NO 7th)
    });

    it('generates minor add9 chord (Amadd9)', () => {
      const chord = generateAdd9('A', 'minor');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('minor');
      expect(chord.type).toBe('add9');
      expect(chord.notes).toEqual(['A', 'C', 'E', 'B']); // 1, b3, 5, 9
    });

    it('has exactly 4 notes (no 7th)', () => {
      const chord = generateAdd9('G', 'major');
      expect(chord.notes).toHaveLength(4);
    });
  });

  describe('generateAlteredDominant', () => {
    it('generates 7#9 chord (Hendrix chord)', () => {
      const chord = generateAlteredDominant('E', 'sharp9');
      expect(chord.root).toBe('E');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('altered');
      expect(chord.notes).toContain('G'); // #9 = 15 semitones = enharmonic to b3 = G
      expect(chord.notes).toHaveLength(5);
    });

    it('generates 7b9 chord', () => {
      const chord = generateAlteredDominant('C', 'flat9');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('altered');
      expect(chord.notes).toContain('C#'); // b9 = 13 semitones = 1 semitone = C#
      expect(chord.notes).toHaveLength(5);
    });

    it('generates 7#5 chord', () => {
      const chord = generateAlteredDominant('A', 'sharp5');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('altered');
      expect(chord.notes).toContain('F'); // #5 = 8 semitones = F
      expect(chord.notes).toHaveLength(4);
    });

    it('generates 7b5 chord', () => {
      const chord = generateAlteredDominant('G', 'flat5');
      expect(chord.root).toBe('G');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('altered');
      expect(chord.notes).toContain('C#'); // b5 = 6 semitones = C#
      expect(chord.notes).toHaveLength(4);
    });
  });

  describe('formatChordNameShort - extended chords', () => {
    it('formats major 9th as "maj9"', () => {
      const chord = generateNinth('C', 'major');
      expect(formatChordNameShort(chord)).toBe('Cmaj9');
    });

    it('formats minor 9th as "m9"', () => {
      const chord = generateNinth('A', 'minor');
      expect(formatChordNameShort(chord)).toBe('Am9');
    });

    it('formats dominant 9th as "9"', () => {
      const chord = generateDominantNinth('C');
      expect(formatChordNameShort(chord)).toBe('C9');
    });

    it('formats major 6th as "6"', () => {
      const chord = generateSixth('C', 'major');
      expect(formatChordNameShort(chord)).toBe('C6');
    });

    it('formats minor 6th as "m6"', () => {
      const chord = generateSixth('A', 'minor');
      expect(formatChordNameShort(chord)).toBe('Am6');
    });

    it('formats sus2 as "sus2"', () => {
      const chord = generateSus2('C');
      expect(formatChordNameShort(chord)).toBe('Csus2');
    });

    it('formats sus4 as "sus4"', () => {
      const chord = generateSus4('C');
      expect(formatChordNameShort(chord)).toBe('Csus4');
    });

    it('formats major add9 as "add9"', () => {
      const chord = generateAdd9('C', 'major');
      expect(formatChordNameShort(chord)).toBe('Cadd9');
    });

    it('formats minor add9 as "m(add9)"', () => {
      const chord = generateAdd9('A', 'minor');
      expect(formatChordNameShort(chord)).toBe('Am(add9)');
    });

    it('formats altered dominant as "7alt"', () => {
      const chord = generateAlteredDominant('E', 'sharp9');
      expect(formatChordNameShort(chord)).toBe('E7alt');
    });
  });
});
