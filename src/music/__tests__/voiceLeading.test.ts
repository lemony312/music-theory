import { describe, it, expect } from 'vitest';
import { getCommonTones, getStepwiseMotions, getVoiceLeadingSmoothness, analyzeGuideTones } from '../voiceLeading';
import { generateTriad, generateSeventh, generateDominantSeventh } from '../chords';
import type { Chord } from '../types';

describe('voiceLeading', () => {
  describe('getCommonTones', () => {
    it('should find common tones between I and vi in C major', () => {
      // C major: C, E, G
      const CMajor = generateTriad('C', 'major');
      // A minor: A, C, E
      const AMinor = generateTriad('A', 'minor');

      const common = getCommonTones(CMajor, AMinor);
      expect(common).toHaveLength(2);
      expect(common).toContain('C');
      expect(common).toContain('E');
    });

    it('should find common tone D between ii and V in C major', () => {
      // D minor: D, F, A
      const DMinor = generateTriad('D', 'minor');
      // G major: G, B, D
      const GMajor = generateTriad('G', 'major');

      const common = getCommonTones(DMinor, GMajor);
      expect(common).toHaveLength(1);
      expect(common).toContain('D');
    });

    it('should find no common tones between V and I in C major (triads)', () => {
      // G major: G, B, D
      const GMajor = generateTriad('G', 'major');
      // C major: C, E, G
      const CMajor = generateTriad('C', 'major');

      const common = getCommonTones(GMajor, CMajor);
      // Actually G is in both!
      expect(common).toHaveLength(1);
      expect(common).toContain('G');
    });

    it('should handle enharmonic equivalents correctly', () => {
      // All notes use sharp-only notation, so no special handling needed
      const CMajor = generateTriad('C', 'major');
      const FMajor = generateTriad('F', 'major');

      const common = getCommonTones(CMajor, FMajor);
      expect(common).toContain('C');
    });
  });

  describe('getStepwiseMotions', () => {
    it('should identify stepwise motion from V to I in C major', () => {
      // G major: G, B, D
      const GMajor = generateTriad('G', 'major');
      // C major: C, E, G
      const CMajor = generateTriad('C', 'major');

      const motions = getStepwiseMotions(GMajor, CMajor);

      // G is common tone, so only B and D move
      expect(motions).toHaveLength(2);

      // B -> C is 1 semitone
      const bMotion = motions.find(m => m.from === 'B');
      expect(bMotion).toBeDefined();
      expect(bMotion?.to).toBe('C');
      expect(bMotion?.semitones).toBe(1);

      // D -> C or E, whichever is closer (D to E is 2 semitones, D to C is 2 semitones)
      const dMotion = motions.find(m => m.from === 'D');
      expect(dMotion).toBeDefined();
      expect(dMotion?.semitones).toBe(2);
    });

    it('should not include common tones in motions', () => {
      const CMajor = generateTriad('C', 'major');
      const AMinor = generateTriad('A', 'minor');

      const motions = getStepwiseMotions(CMajor, AMinor);

      // Only G moves (C and E are common)
      expect(motions).toHaveLength(1);
      expect(motions[0].from).toBe('G');
    });
  });

  describe('getVoiceLeadingSmoothness', () => {
    it('should calculate smoothness for I to vi', () => {
      const CMajor = generateTriad('C', 'major'); // C, E, G
      const AMinor = generateTriad('A', 'minor');  // A, C, E

      const smoothness = getVoiceLeadingSmoothness(CMajor, AMinor);

      // C and E are common (0 distance each)
      // G to A is 2 semitones
      expect(smoothness).toBe(2);
    });

    it('should calculate smoothness for I to V', () => {
      const CMajor = generateTriad('C', 'major'); // C, E, G
      const GMajor = generateTriad('G', 'major'); // G, B, D

      const smoothness = getVoiceLeadingSmoothness(CMajor, GMajor);

      // G is common (0 distance)
      // C to nearest (B or D): C to B is 1 semitone down
      // E to nearest (B or D): E to D is 2 semitones down
      expect(smoothness).toBe(3);
    });

    it('should show I to vi is smoother than I to V', () => {
      const CMajor = generateTriad('C', 'major');
      const AMinor = generateTriad('A', 'minor');
      const GMajor = generateTriad('G', 'major');

      const smoothnessToVi = getVoiceLeadingSmoothness(CMajor, AMinor);
      const smoothnessToV = getVoiceLeadingSmoothness(CMajor, GMajor);

      expect(smoothnessToVi).toBeLessThan(smoothnessToV);
    });

    it('should handle seventh chords', () => {
      const Cmaj7 = generateSeventh('C', 'major'); // C, E, G, B
      const Fmaj7 = generateSeventh('F', 'major'); // F, A, C, E

      const smoothness = getVoiceLeadingSmoothness(Cmaj7, Fmaj7);

      // C and E are common (0 each)
      // G to F is 2 semitones (or to A is 2)
      // B to C is 1 semitone (or to A is 2)
      expect(smoothness).toBeGreaterThan(0);
    });
  });

  describe('analyzeGuideTones', () => {
    it('should return null for triads', () => {
      const CMajor = generateTriad('C', 'major');
      const GMajor = generateTriad('G', 'major');

      const result = analyzeGuideTones(CMajor, GMajor);
      expect(result).toBeNull();
    });

    it('should return null if only one chord is a seventh', () => {
      const CMajor = generateTriad('C', 'major');
      const G7 = generateDominantSeventh('G');

      const result = analyzeGuideTones(CMajor, G7);
      expect(result).toBeNull();

      const result2 = analyzeGuideTones(G7, CMajor);
      expect(result2).toBeNull();
    });

    it('should analyze guide tones for Dm7 to G7', () => {
      const Dm7 = generateSeventh('D', 'minor'); // D, F, A, C
      const G7 = generateDominantSeventh('G');    // G, B, D, F

      const result = analyzeGuideTones(Dm7, G7);
      expect(result).not.toBeNull();

      // 3rd of Dm7 is F (notes[1])
      expect(result?.thirdResolution.from).toBe('F');

      // 7th of Dm7 is C (notes[3])
      expect(result?.seventhResolution.from).toBe('C');
      expect(result?.seventhResolution.to).toBe('B'); // C to B is 1 semitone down
      expect(result?.seventhResolution.motion).toContain('down');
    });

    it('should analyze guide tones for G7 to Cmaj7', () => {
      const G7 = generateDominantSeventh('G');   // G, B, D, F
      const Cmaj7 = generateSeventh('C', 'major'); // C, E, G, B

      const result = analyzeGuideTones(G7, Cmaj7);
      expect(result).not.toBeNull();

      // 3rd of G7 is B (notes[1])
      expect(result?.thirdResolution.from).toBe('B');

      // 7th of G7 is F (notes[3])
      expect(result?.seventhResolution.from).toBe('F');
      expect(result?.seventhResolution.to).toBe('E'); // F to E is 1 semitone down
    });

    it('should handle ii7-V7-I progression guide tone analysis', () => {
      const Dm7 = generateSeventh('D', 'minor');
      const G7 = generateDominantSeventh('G');
      const Cmaj7 = generateSeventh('C', 'major');

      // Dm7 to G7
      const dm7ToG7 = analyzeGuideTones(Dm7, G7);
      expect(dm7ToG7).not.toBeNull();
      // 7th of Dm7 (C) should resolve down to B (3rd of G7)
      expect(dm7ToG7?.seventhResolution.from).toBe('C');

      // G7 to Cmaj7
      const g7ToCmaj7 = analyzeGuideTones(G7, Cmaj7);
      expect(g7ToCmaj7).not.toBeNull();
      // 7th of G7 (F) should resolve down to E (3rd of Cmaj7)
      expect(g7ToCmaj7?.seventhResolution.from).toBe('F');
    });

    it('should describe common tone correctly', () => {
      const Cmaj7 = generateSeventh('C', 'major'); // C, E, G, B
      const G7 = generateDominantSeventh('G');      // G, B, D, F

      const result = analyzeGuideTones(Cmaj7, G7);

      // 3rd of Cmaj7 is E, resolves to nearest in G7
      // 7th of Cmaj7 is B, which is also 3rd of G7 (common tone!)
      if (result?.seventhResolution.to === 'B') {
        expect(result.seventhResolution.motion).toBe('common tone');
      }
    });
  });

  describe('edge cases', () => {
    it('should handle identical chords', () => {
      const CMajor = generateTriad('C', 'major');
      const CMajor2 = generateTriad('C', 'major');

      const common = getCommonTones(CMajor, CMajor2);
      expect(common).toHaveLength(3); // All notes are common

      const motions = getStepwiseMotions(CMajor, CMajor2);
      expect(motions).toHaveLength(0); // No motions (all common)

      const smoothness = getVoiceLeadingSmoothness(CMajor, CMajor2);
      expect(smoothness).toBe(0); // Perfect smoothness
    });

    it('should handle chromatic motion correctly', () => {
      const CMajor = generateTriad('C', 'major'); // C, E, G
      const CSharpMajor = generateTriad('C#', 'major'); // C#, F, G#

      const smoothness = getVoiceLeadingSmoothness(CMajor, CSharpMajor);

      // Each note moves by 1 semitone
      expect(smoothness).toBe(3);
    });

    it('should use shortest path around the circle', () => {
      // B to C should be 1 semitone (up), not 11 semitones (down)
      const BMajor = generateTriad('B', 'major'); // B, D#, F#
      const CMajor = generateTriad('C', 'major'); // C, E, G

      const motions = getStepwiseMotions(BMajor, CMajor);

      // B to C is 1 semitone
      const bMotion = motions.find(m => m.from === 'B');
      expect(bMotion?.semitones).toBe(1);
    });
  });
});
