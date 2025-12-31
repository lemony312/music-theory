import { describe, it, expect } from 'vitest';
import {
  generateTriad,
  generateSeventh,
  generateDiatonicTriads,
  generateDiatonicSevenths,
  getChordByDegree,
  getDiatonicChords,
} from '../chords';
import type { Key } from '../types';

describe('Chords', () => {
  describe('generateTriad', () => {
    it('should generate C major triad correctly', () => {
      const chord = generateTriad('C', 'major');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('triad');
      expect(chord.notes).toEqual(['C', 'E', 'G']);
    });

    it('should generate A minor triad correctly', () => {
      const chord = generateTriad('A', 'minor');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('minor');
      expect(chord.notes).toEqual(['A', 'C', 'E']);
    });

    it('should generate B diminished triad correctly', () => {
      const chord = generateTriad('B', 'diminished');
      expect(chord.root).toBe('B');
      expect(chord.quality).toBe('diminished');
      expect(chord.notes).toEqual(['B', 'D', 'F']);
    });
  });

  describe('generateSeventh', () => {
    it('should generate C major 7th correctly', () => {
      const chord = generateSeventh('C', 'major');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
      expect(chord.type).toBe('seventh');
      expect(chord.notes).toEqual(['C', 'E', 'G', 'B']);
    });

    it('should generate A minor 7th correctly', () => {
      const chord = generateSeventh('A', 'minor');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('minor');
      expect(chord.type).toBe('seventh');
      expect(chord.notes).toEqual(['A', 'C', 'E', 'G']);
    });
  });

  describe('generateDiatonicTriads', () => {
    it('should generate correct diatonic triads for C major', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chords = generateDiatonicTriads(key);
      
      expect(chords).toHaveLength(7);
      expect(chords[0].root).toBe('C');
      expect(chords[0].quality).toBe('major');
      expect(chords[1].root).toBe('D');
      expect(chords[1].quality).toBe('minor');
      expect(chords[2].root).toBe('E');
      expect(chords[2].quality).toBe('minor');
      expect(chords[3].root).toBe('F');
      expect(chords[3].quality).toBe('major');
      expect(chords[4].root).toBe('G');
      expect(chords[4].quality).toBe('major');
      expect(chords[5].root).toBe('A');
      expect(chords[5].quality).toBe('minor');
      expect(chords[6].root).toBe('B');
      expect(chords[6].quality).toBe('diminished');
    });

    it('should generate correct diatonic triads for A natural minor', () => {
      const key: Key = { root: 'A', scale: 'naturalMinor' };
      const chords = generateDiatonicTriads(key);
      
      expect(chords).toHaveLength(7);
      expect(chords[0].root).toBe('A');
      expect(chords[0].quality).toBe('minor');
      expect(chords[1].root).toBe('B');
      expect(chords[1].quality).toBe('diminished');
      expect(chords[2].root).toBe('C');
      expect(chords[2].quality).toBe('major');
    });
  });

  describe('generateDiatonicSevenths', () => {
    it('should generate correct diatonic 7th chords for C major', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chords = generateDiatonicSevenths(key);
      
      expect(chords).toHaveLength(7);
      expect(chords[0].root).toBe('C');
      expect(chords[0].quality).toBe('major');
      expect(chords[0].type).toBe('seventh');
      expect(chords[0].notes).toEqual(['C', 'E', 'G', 'B']);
      
      expect(chords[1].root).toBe('D');
      expect(chords[1].quality).toBe('minor');
      expect(chords[1].type).toBe('seventh');
    });
  });

  describe('getChordByDegree', () => {
    it('should get I chord (C major) from C major key', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 1, 'triad');
      expect(chord.root).toBe('C');
      expect(chord.quality).toBe('major');
    });

    it('should get vi chord (A minor) from C major key', () => {
      const key: Key = { root: 'C', scale: 'major' };
      const chord = getChordByDegree(key, 6, 'triad');
      expect(chord.root).toBe('A');
      expect(chord.quality).toBe('minor');
    });
  });

  describe('getDiatonicChords', () => {
    describe('C major triads', () => {
      it('should generate correct diatonic triads with Roman numerals and scale degrees', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const chords = getDiatonicChords(key, 'major', 'triad');
        
        expect(chords).toHaveLength(7);
        
        // I chord
        expect(chords[0].romanNumeral).toBe('I');
        expect(chords[0].scaleDegrees).toEqual([1, 3, 5]);
        expect(chords[0].notes).toEqual(['C', 'E', 'G']);
        expect(chords[0].root).toBe('C');
        expect(chords[0].quality).toBe('major');
        
        // ii chord
        expect(chords[1].romanNumeral).toBe('ii');
        expect(chords[1].scaleDegrees).toEqual([2, 4, 6]);
        expect(chords[1].notes).toEqual(['D', 'F', 'A']);
        expect(chords[1].root).toBe('D');
        expect(chords[1].quality).toBe('minor');
        
        // iii chord
        expect(chords[2].romanNumeral).toBe('iii');
        expect(chords[2].scaleDegrees).toEqual([3, 5, 7]);
        expect(chords[2].notes).toEqual(['E', 'G', 'B']);
        expect(chords[2].root).toBe('E');
        expect(chords[2].quality).toBe('minor');
        
        // IV chord
        expect(chords[3].romanNumeral).toBe('IV');
        expect(chords[3].scaleDegrees).toEqual([4, 6, 1]);
        expect(chords[3].notes).toEqual(['F', 'A', 'C']);
        expect(chords[3].root).toBe('F');
        expect(chords[3].quality).toBe('major');
        
        // V chord
        expect(chords[4].romanNumeral).toBe('V');
        expect(chords[4].scaleDegrees).toEqual([5, 7, 2]);
        expect(chords[4].notes).toEqual(['G', 'B', 'D']);
        expect(chords[4].root).toBe('G');
        expect(chords[4].quality).toBe('major');
        
        // vi chord
        expect(chords[5].romanNumeral).toBe('vi');
        expect(chords[5].scaleDegrees).toEqual([6, 1, 3]);
        expect(chords[5].notes).toEqual(['A', 'C', 'E']);
        expect(chords[5].root).toBe('A');
        expect(chords[5].quality).toBe('minor');
        
        // vii° chord
        expect(chords[6].romanNumeral).toBe('vii°');
        expect(chords[6].scaleDegrees).toEqual([7, 2, 4]);
        expect(chords[6].notes).toEqual(['B', 'D', 'F']);
        expect(chords[6].root).toBe('B');
        expect(chords[6].quality).toBe('diminished');
      });
    });

    describe('C major 7th chords', () => {
      it('should generate correct diatonic 7th chords with Roman numerals and scale degrees', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const chords = getDiatonicChords(key, 'major', 'seventh');
        
        expect(chords).toHaveLength(7);
        
        // Imaj7 chord
        expect(chords[0].romanNumeral).toBe('Imaj7');
        expect(chords[0].scaleDegrees).toEqual([1, 3, 5, 7]);
        expect(chords[0].notes).toEqual(['C', 'E', 'G', 'B']);
        expect(chords[0].root).toBe('C');
        expect(chords[0].quality).toBe('major');
        expect(chords[0].type).toBe('seventh');
        
        // ii7 chord
        expect(chords[1].romanNumeral).toBe('ii7');
        expect(chords[1].scaleDegrees).toEqual([2, 4, 6, 1]);
        expect(chords[1].notes).toEqual(['D', 'F', 'A', 'C']);
        expect(chords[1].root).toBe('D');
        expect(chords[1].quality).toBe('minor');
        
        // iii7 chord
        expect(chords[2].romanNumeral).toBe('iii7');
        expect(chords[2].scaleDegrees).toEqual([3, 5, 7, 2]);
        expect(chords[2].notes).toEqual(['E', 'G', 'B', 'D']);
        expect(chords[2].root).toBe('E');
        expect(chords[2].quality).toBe('minor');
        
        // IVmaj7 chord
        expect(chords[3].romanNumeral).toBe('IVmaj7');
        expect(chords[3].scaleDegrees).toEqual([4, 6, 1, 3]);
        expect(chords[3].notes).toEqual(['F', 'A', 'C', 'E']);
        expect(chords[3].root).toBe('F');
        expect(chords[3].quality).toBe('major');
        
        // V7 chord
        expect(chords[4].romanNumeral).toBe('V7');
        expect(chords[4].scaleDegrees).toEqual([5, 7, 2, 4]);
        expect(chords[4].notes).toEqual(['G', 'B', 'D', 'F']);
        expect(chords[4].root).toBe('G');
        expect(chords[4].quality).toBe('major');
        
        // vi7 chord
        expect(chords[5].romanNumeral).toBe('vi7');
        expect(chords[5].scaleDegrees).toEqual([6, 1, 3, 5]);
        expect(chords[5].notes).toEqual(['A', 'C', 'E', 'G']);
        expect(chords[5].root).toBe('A');
        expect(chords[5].quality).toBe('minor');
        
        // viiø7 chord
        expect(chords[6].romanNumeral).toBe('viiø7');
        expect(chords[6].scaleDegrees).toEqual([7, 2, 4, 6]);
        expect(chords[6].notes).toEqual(['B', 'D', 'F', 'A']);
        expect(chords[6].root).toBe('B');
        expect(chords[6].quality).toBe('diminished');
      });
    });

    describe('A natural minor triads (relative to C context)', () => {
      it('should generate correct diatonic triads with scale degrees relative to C', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const chords = getDiatonicChords(key, 'naturalMinor', 'triad');
        
        expect(chords).toHaveLength(7);
        
        // i chord (A minor)
        expect(chords[0].romanNumeral).toBe('i');
        expect(chords[0].scaleDegrees).toEqual([6, 1, 3]); // A, C, E in C major
        expect(chords[0].notes).toEqual(['A', 'C', 'E']);
        expect(chords[0].root).toBe('A');
        expect(chords[0].quality).toBe('minor');
        
        // ii° chord (B diminished)
        expect(chords[1].romanNumeral).toBe('ii°');
        expect(chords[1].scaleDegrees).toEqual([7, 2, 4]); // B, D, F in C major
        expect(chords[1].notes).toEqual(['B', 'D', 'F']);
        expect(chords[1].root).toBe('B');
        expect(chords[1].quality).toBe('diminished');
        
        // III chord (C major)
        expect(chords[2].romanNumeral).toBe('III');
        expect(chords[2].scaleDegrees).toEqual([1, 3, 5]); // C, E, G in C major
        expect(chords[2].notes).toEqual(['C', 'E', 'G']);
        expect(chords[2].root).toBe('C');
        expect(chords[2].quality).toBe('major');
        
        // iv chord (D minor)
        expect(chords[3].romanNumeral).toBe('iv');
        expect(chords[3].scaleDegrees).toEqual([2, 4, 6]); // D, F, A in C major
        expect(chords[3].notes).toEqual(['D', 'F', 'A']);
        expect(chords[3].root).toBe('D');
        expect(chords[3].quality).toBe('minor');
        
        // v chord (E minor)
        expect(chords[4].romanNumeral).toBe('v');
        expect(chords[4].scaleDegrees).toEqual([3, 5, 7]); // E, G, B in C major
        expect(chords[4].notes).toEqual(['E', 'G', 'B']);
        expect(chords[4].root).toBe('E');
        expect(chords[4].quality).toBe('minor');
        
        // VI chord (F major)
        expect(chords[5].romanNumeral).toBe('VI');
        expect(chords[5].scaleDegrees).toEqual([4, 6, 1]); // F, A, C in C major
        expect(chords[5].notes).toEqual(['F', 'A', 'C']);
        expect(chords[5].root).toBe('F');
        expect(chords[5].quality).toBe('major');
        
        // VII chord (G major)
        expect(chords[6].romanNumeral).toBe('VII');
        expect(chords[6].scaleDegrees).toEqual([5, 7, 2]); // G, B, D in C major
        expect(chords[6].notes).toEqual(['G', 'B', 'D']);
        expect(chords[6].root).toBe('G');
        expect(chords[6].quality).toBe('major');
      });
    });

    describe('A natural minor 7th chords (relative to C context)', () => {
      it('should generate correct diatonic 7th chords with scale degrees relative to C', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const chords = getDiatonicChords(key, 'naturalMinor', 'seventh');
        
        expect(chords).toHaveLength(7);
        
        // i7 chord (A minor 7)
        expect(chords[0].romanNumeral).toBe('i7');
        expect(chords[0].scaleDegrees).toEqual([6, 1, 3, 5]); // A, C, E, G in C major
        expect(chords[0].notes).toEqual(['A', 'C', 'E', 'G']);
        expect(chords[0].root).toBe('A');
        expect(chords[0].quality).toBe('minor');
        
        // iiø7 chord (B half-diminished)
        expect(chords[1].romanNumeral).toBe('iiø7');
        expect(chords[1].scaleDegrees).toEqual([7, 2, 4, 6]); // B, D, F, A in C major
        expect(chords[1].notes).toEqual(['B', 'D', 'F', 'A']);
        expect(chords[1].root).toBe('B');
        expect(chords[1].quality).toBe('diminished');
        
        // IIImaj7 chord (C major 7)
        expect(chords[2].romanNumeral).toBe('IIImaj7');
        expect(chords[2].scaleDegrees).toEqual([1, 3, 5, 7]); // C, E, G, B in C major
        expect(chords[2].notes).toEqual(['C', 'E', 'G', 'B']);
        expect(chords[2].root).toBe('C');
        expect(chords[2].quality).toBe('major');
        
        // iv7 chord (D minor 7)
        expect(chords[3].romanNumeral).toBe('iv7');
        expect(chords[3].scaleDegrees).toEqual([2, 4, 6, 1]); // D, F, A, C in C major
        expect(chords[3].notes).toEqual(['D', 'F', 'A', 'C']);
        expect(chords[3].root).toBe('D');
        expect(chords[3].quality).toBe('minor');
        
        // v7 chord (E minor 7)
        expect(chords[4].romanNumeral).toBe('v7');
        expect(chords[4].scaleDegrees).toEqual([3, 5, 7, 2]); // E, G, B, D in C major
        expect(chords[4].notes).toEqual(['E', 'G', 'B', 'D']);
        expect(chords[4].root).toBe('E');
        expect(chords[4].quality).toBe('minor');
        
        // VImaj7 chord (F major 7)
        expect(chords[5].romanNumeral).toBe('VImaj7');
        expect(chords[5].scaleDegrees).toEqual([4, 6, 1, 3]); // F, A, C, E in C major
        expect(chords[5].notes).toEqual(['F', 'A', 'C', 'E']);
        expect(chords[5].root).toBe('F');
        expect(chords[5].quality).toBe('major');
        
        // VII7 chord (G dominant 7)
        expect(chords[6].romanNumeral).toBe('VII7');
        expect(chords[6].scaleDegrees).toEqual([5, 7, 2, 4]); // G, B, D, F in C major
        expect(chords[6].notes).toEqual(['G', 'B', 'D', 'F']);
        expect(chords[6].root).toBe('G');
        expect(chords[6].quality).toBe('major');
      });
    });

    describe('Scale degree labeling correctness', () => {
      it('should label chord tones as scale degrees relative to key tonic', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const chords = getDiatonicChords(key, 'major', 'triad');
        
        // I chord: C-E-G should be degrees 1-3-5
        expect(chords[0].scaleDegrees).toEqual([1, 3, 5]);
        
        // ii chord: D-F-A should be degrees 2-4-6
        expect(chords[1].scaleDegrees).toEqual([2, 4, 6]);
        
        // V chord: G-B-D should be degrees 5-7-2 (wrapping around)
        expect(chords[4].scaleDegrees).toEqual([5, 7, 2]);
      });

      it('should label 7th chord tones as scale degrees relative to key tonic', () => {
        const key: Key = { root: 'C', scale: 'major' };
        const chords = getDiatonicChords(key, 'major', 'seventh');
        
        // Imaj7: C-E-G-B should be degrees 1-3-5-7
        expect(chords[0].scaleDegrees).toEqual([1, 3, 5, 7]);
        
        // V7: G-B-D-F should be degrees 5-7-2-4
        expect(chords[4].scaleDegrees).toEqual([5, 7, 2, 4]);
        
        // vi7: A-C-E-G should be degrees 6-1-3-5
        expect(chords[5].scaleDegrees).toEqual([6, 1, 3, 5]);
      });
    });
  });
});

