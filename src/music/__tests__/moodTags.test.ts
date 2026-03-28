import { describe, it, expect } from 'vitest';
import { MODE_MOODS, CHORD_QUALITY_MOODS, KEY_CHANGE_MOODS } from '../moodTags';
import type { Mode, ChordQuality } from '@/music/types';

describe('moodTags', () => {
  describe('MODE_MOODS', () => {
    it('has entries for all 7 modes', () => {
      const modes: Mode[] = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];

      modes.forEach(mode => {
        expect(MODE_MOODS[mode]).toBeDefined();
      });

      expect(Object.keys(MODE_MOODS).length).toBe(7);
    });

    it('has at least 2 tags and a non-empty description for each mode', () => {
      Object.values(MODE_MOODS).forEach(moodData => {
        expect(moodData.tags.length).toBeGreaterThanOrEqual(2);
        expect(moodData.description).toBeTruthy();
        expect(moodData.description.length).toBeGreaterThan(0);
      });
    });

    it('has correct mood characterization for ionian', () => {
      expect(MODE_MOODS.ionian.tags).toContain('bright');
      expect(MODE_MOODS.ionian.tags).toContain('resolved');
    });

    it('has correct mood characterization for aeolian', () => {
      expect(MODE_MOODS.aeolian.tags).toContain('dark');
      expect(MODE_MOODS.aeolian.tags).toContain('melancholic');
    });

    it('has correct mood characterization for locrian', () => {
      expect(MODE_MOODS.locrian.tags).toContain('tense');
      expect(MODE_MOODS.locrian.tags).toContain('anxious');
    });
  });

  describe('CHORD_QUALITY_MOODS', () => {
    it('has entries for all chord qualities', () => {
      const qualities: ChordQuality[] = ['major', 'minor', 'diminished', 'augmented'];

      qualities.forEach(quality => {
        expect(CHORD_QUALITY_MOODS[quality]).toBeDefined();
      });

      expect(Object.keys(CHORD_QUALITY_MOODS).length).toBe(4);
    });

    it('has at least 2 tags and a non-empty description for each quality', () => {
      Object.values(CHORD_QUALITY_MOODS).forEach(moodData => {
        expect(moodData.tags.length).toBeGreaterThanOrEqual(2);
        expect(moodData.description).toBeTruthy();
        expect(moodData.description.length).toBeGreaterThan(0);
      });
    });

    it('has correct mood characterization for major', () => {
      expect(CHORD_QUALITY_MOODS.major.tags).toContain('bright');
      expect(CHORD_QUALITY_MOODS.major.tags).toContain('resolved');
    });

    it('has correct mood characterization for minor', () => {
      expect(CHORD_QUALITY_MOODS.minor.tags).toContain('dark');
      expect(CHORD_QUALITY_MOODS.minor.tags).toContain('melancholic');
    });

    it('has correct mood characterization for diminished', () => {
      expect(CHORD_QUALITY_MOODS.diminished.tags).toContain('tense');
    });

    it('has correct mood characterization for augmented', () => {
      expect(CHORD_QUALITY_MOODS.augmented.tags).toContain('tense');
    });
  });

  describe('KEY_CHANGE_MOODS', () => {
    it('has entries for standard relationship types', () => {
      const relationships = [
        'dominant',
        'subdominant',
        'relative',
        'parallel',
        'chromaticMediant',
        'tritone',
        'halfStep',
        'wholeStep'
      ];

      relationships.forEach(rel => {
        expect(KEY_CHANGE_MOODS[rel]).toBeDefined();
      });
    });

    it('has at least 2 tags and a non-empty description for each relationship', () => {
      Object.values(KEY_CHANGE_MOODS).forEach(moodData => {
        expect(moodData.tags.length).toBeGreaterThanOrEqual(2);
        expect(moodData.description).toBeTruthy();
        expect(moodData.description.length).toBeGreaterThan(0);
      });
    });

    it('has correct mood characterization for dominant', () => {
      expect(KEY_CHANGE_MOODS.dominant.tags).toContain('bright');
      expect(KEY_CHANGE_MOODS.dominant.tags).toContain('triumphant');
    });

    it('has correct mood characterization for subdominant', () => {
      expect(KEY_CHANGE_MOODS.subdominant.tags).toContain('peaceful');
    });

    it('has correct mood characterization for relative', () => {
      expect(KEY_CHANGE_MOODS.relative.tags).toContain('bittersweet');
    });

    it('has correct mood characterization for tritone', () => {
      expect(KEY_CHANGE_MOODS.tritone.tags).toContain('aggressive');
      expect(KEY_CHANGE_MOODS.tritone.tags).toContain('tense');
    });
  });
});
