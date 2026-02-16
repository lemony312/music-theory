import { describe, it, expect } from 'vitest';
import { generateFretboardNotes, getNoteAtPosition, findNotePositions } from '../fretboard';
import { STANDARD_TUNING } from '../tuning';

describe('Fretboard', () => {
  describe('generateFretboardNotes', () => {
    it('should generate correct notes for standard tuning at fret 0', () => {
      const notes = generateFretboardNotes(STANDARD_TUNING, 0, 0);
      expect(notes).toHaveLength(6);
      expect(notes[0].note).toBe('E'); // Low E string
      expect(notes[1].note).toBe('A');
      expect(notes[2].note).toBe('D');
      expect(notes[3].note).toBe('G');
      expect(notes[4].note).toBe('B');
      expect(notes[5].note).toBe('E'); // High E string
    });

    it('should generate correct notes for standard tuning at fret 12', () => {
      const notes = generateFretboardNotes(STANDARD_TUNING, 12, 12);
      expect(notes).toHaveLength(6);
      // Fret 12 is an octave up, so same notes as open strings
      expect(notes[0].note).toBe('E'); // Low E string
      expect(notes[1].note).toBe('A');
      expect(notes[2].note).toBe('D');
      expect(notes[3].note).toBe('G');
      expect(notes[4].note).toBe('B');
      expect(notes[5].note).toBe('E'); // High E string
    });

    it('should generate correct notes for frets 0-12', () => {
      const notes = generateFretboardNotes(STANDARD_TUNING, 0, 12);
      expect(notes).toHaveLength(6 * 13); // 6 strings * 13 frets (0-12)
      
      // Check first fret on low E string
      const firstFretLowE = notes.find(n => n.position.string === 0 && n.position.fret === 1);
      expect(firstFretLowE?.note).toBe('F');
      
      // Check 12th fret on low E string
      const twelfthFretLowE = notes.find(n => n.position.string === 0 && n.position.fret === 12);
      expect(twelfthFretLowE?.note).toBe('E');
    });
  });

  describe('getNoteAtPosition', () => {
    it('should get correct note at open string position', () => {
      const note = getNoteAtPosition(STANDARD_TUNING, { string: 0, fret: 0 });
      expect(note).toBe('E');
    });

    it('should get correct note at fret 5 on A string', () => {
      const note = getNoteAtPosition(STANDARD_TUNING, { string: 1, fret: 5 });
      expect(note).toBe('D');
    });
  });

  describe('findNotePositions', () => {
    it('should find all C positions in frets 0-12', () => {
      const positions = findNotePositions(STANDARD_TUNING, 'C', 0, 12);
      expect(positions.length).toBeGreaterThan(0);
      // C should appear on multiple strings
      expect(positions.some(p => p.string === 1 && p.fret === 3)).toBe(true); // A string, 3rd fret
      expect(positions.some(p => p.string === 2 && p.fret === 10)).toBe(true); // D string, 10th fret
    });
  });
});



