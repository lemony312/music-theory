import { describe, it, expect } from 'vitest';
import { getDiatonicSubstitutions, getTritoneSubstitution } from '../chordSubstitutions';
import { generateTriad, generateSeventh, generateDominantSeventh } from '../chords';
import type { Key } from '../types';

describe('chordSubstitutions', () => {
  const CMajorKey: Key = { root: 'C', scale: 'major' };

  describe('getDiatonicSubstitutions', () => {
    it('should find tonic function substitutions for I chord in C major', () => {
      const Cmaj = generateTriad('C', 'major');
      const subs = getDiatonicSubstitutions(Cmaj, CMajorKey, 'triad');

      // I (C major) should have iii (Em) and vi (Am) as substitutions (tonic function group)
      expect(subs).toHaveLength(2);

      const degrees = subs.map(s => s.degree);
      expect(degrees).toContain(3); // iii
      expect(degrees).toContain(6); // vi

      const romanNumerals = subs.map(s => s.roman);
      expect(romanNumerals).toContain('iii');
      expect(romanNumerals).toContain('vi');

      // Check that all results have 2+ shared notes
      subs.forEach(sub => {
        expect(sub.sharedNotes.length).toBeGreaterThanOrEqual(2);
        expect(sub.type).toBe('diatonic');
      });
    });

    it('should find predominant function substitutions for IV chord in C major', () => {
      const Fmaj = generateTriad('F', 'major');
      const subs = getDiatonicSubstitutions(Fmaj, CMajorKey, 'triad');

      // IV (F major) should have ii (Dm) as substitution (predominant group)
      expect(subs).toHaveLength(1);
      expect(subs[0].degree).toBe(2);
      expect(subs[0].roman).toBe('ii');
      expect(subs[0].chord.root).toBe('D');
      expect(subs[0].chord.quality).toBe('minor');
      expect(subs[0].sharedNotes.length).toBeGreaterThanOrEqual(2);
    });

    it('should find dominant function substitutions for V chord in C major', () => {
      const Gmaj = generateTriad('G', 'major');
      const subs = getDiatonicSubstitutions(Gmaj, CMajorKey, 'triad');

      // V (G major) should have vii° (B dim) as substitution (dominant group)
      expect(subs).toHaveLength(1);
      expect(subs[0].degree).toBe(7);
      expect(subs[0].roman).toBe('vii°');
      expect(subs[0].chord.root).toBe('B');
      expect(subs[0].chord.quality).toBe('diminished');
    });

    it('should verify shared notes in substitution results', () => {
      const Cmaj = generateTriad('C', 'major'); // C E G
      const subs = getDiatonicSubstitutions(Cmaj, CMajorKey, 'triad');

      const EmSub = subs.find(s => s.degree === 3); // Em = E G B
      expect(EmSub).toBeDefined();
      expect(EmSub!.sharedNotes).toContain('E');
      expect(EmSub!.sharedNotes).toContain('G');
      expect(EmSub!.sharedNotes.length).toBe(2);

      const AmSub = subs.find(s => s.degree === 6); // Am = A C E
      expect(AmSub).toBeDefined();
      expect(AmSub!.sharedNotes).toContain('C');
      expect(AmSub!.sharedNotes).toContain('E');
      expect(AmSub!.sharedNotes.length).toBe(2);
    });

    it('should not include the input chord itself in results', () => {
      const Cmaj = generateTriad('C', 'major');
      const subs = getDiatonicSubstitutions(Cmaj, CMajorKey, 'triad');

      // Should not contain I (the input chord)
      const selfSub = subs.find(s => s.degree === 1);
      expect(selfSub).toBeUndefined();
    });

    it('should work with seventh chords', () => {
      const Cmaj7 = generateSeventh('C', 'major'); // Cmaj7
      const subs = getDiatonicSubstitutions(Cmaj7, CMajorKey, 'seventh');

      // Should find tonic function substitutions
      expect(subs.length).toBeGreaterThan(0);
      subs.forEach(sub => {
        expect(sub.chord.type).toBe('seventh');
        expect(sub.sharedNotes.length).toBeGreaterThanOrEqual(2);
      });
    });
  });

  describe('getTritoneSubstitution', () => {
    it('should return tritone substitution for dominant 7th chord', () => {
      const G7 = generateDominantSeventh('G'); // G B D F (G7)
      const tritoneSub = getTritoneSubstitution(G7);

      expect(tritoneSub).not.toBeNull();
      expect(tritoneSub!.root).toBe('C#'); // Tritone from G is C#/Db
      expect(tritoneSub!.quality).toBe('major');
      expect(tritoneSub!.type).toBe('seventh');

      // Verify it's a dominant 7th (major triad + minor 7th)
      expect(tritoneSub!.notes).toHaveLength(4);
      expect(tritoneSub!.notes[0]).toBe('C#'); // root
      expect(tritoneSub!.notes[1]).toBe('F'); // major 3rd
      expect(tritoneSub!.notes[2]).toBe('G#'); // perfect 5th
      expect(tritoneSub!.notes[3]).toBe('B'); // minor 7th
    });

    it('should return null for non-dominant-7th major chord', () => {
      const Cmaj7 = generateSeventh('C', 'major'); // Cmaj7 (major 7th, not dominant)
      const tritoneSub = getTritoneSubstitution(Cmaj7);

      expect(tritoneSub).toBeNull();
    });

    it('should return null for triad chord', () => {
      const Cmaj = generateTriad('C', 'major');
      const tritoneSub = getTritoneSubstitution(Cmaj);

      expect(tritoneSub).toBeNull();
    });

    it('should return null for minor 7th chord', () => {
      const Dm7 = generateSeventh('D', 'minor');
      const tritoneSub = getTritoneSubstitution(Dm7);

      expect(tritoneSub).toBeNull();
    });

    it('should return null for diminished 7th chord', () => {
      const Bdim7 = generateSeventh('B', 'diminished');
      const tritoneSub = getTritoneSubstitution(Bdim7);

      expect(tritoneSub).toBeNull();
    });

    it('should work with different dominant 7th roots', () => {
      const D7 = generateDominantSeventh('D');
      const tritoneSub = getTritoneSubstitution(D7);

      expect(tritoneSub).not.toBeNull();
      expect(tritoneSub!.root).toBe('G#'); // Tritone from D is G#/Ab
      expect(tritoneSub!.type).toBe('seventh');
      expect(tritoneSub!.quality).toBe('major');
    });
  });
});
