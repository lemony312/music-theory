import { describe, it, expect } from 'vitest';
import {
  PROGRESSION_TEMPLATES,
  filterTemplates,
  resolveTemplate,
  type MoodTag,
} from '../progressionTemplates';
import type { Key } from '../types';

describe('progressionTemplates', () => {
  describe('PROGRESSION_TEMPLATES', () => {
    it('should have at least 30 templates', () => {
      expect(PROGRESSION_TEMPLATES.length).toBeGreaterThanOrEqual(30);
    });

    it('should have valid data for each template', () => {
      PROGRESSION_TEMPLATES.forEach(template => {
        expect(template.name).toBeTruthy();
        expect(template.numerals.length).toBeGreaterThan(0);
        expect(template.genres.length).toBeGreaterThan(0);
        expect(template.moods.length).toBeGreaterThan(0);
        expect(template.difficulty).toBeGreaterThanOrEqual(1);
        expect(template.difficulty).toBeLessThanOrEqual(5);
        expect(template.emotionalArc).toBeTruthy();
        expect(typeof template.usesNonDiatonic).toBe('boolean');
      });
    });

    it('should include Four Chords progression', () => {
      const fourChords = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords');
      expect(fourChords).toBeDefined();
      expect(fourChords?.numerals).toEqual(['I', 'V', 'vi', 'IV']);
    });

    it('should include Jazz ii-V-I', () => {
      const iiVI = PROGRESSION_TEMPLATES.find(t => t.id === 'jazz-ii-v-i');
      expect(iiVI).toBeDefined();
      expect(iiVI?.numerals).toEqual(['ii', 'V', 'I']);
    });

    it('should include Andalusian cadence', () => {
      const andalusian = PROGRESSION_TEMPLATES.find(t => t.id === 'andalusian');
      expect(andalusian).toBeDefined();
      expect(andalusian?.numerals).toEqual(['i', 'bVII', 'bVI', 'v']);
    });
  });

  describe('filterTemplates', () => {
    it('should filter by genre (case-insensitive)', () => {
      const jazzTemplates = filterTemplates(PROGRESSION_TEMPLATES, { genre: 'jazz' });
      expect(jazzTemplates.length).toBeGreaterThan(0);
      jazzTemplates.forEach(t => {
        expect(t.genres.some(g => g.toLowerCase().includes('jazz'))).toBe(true);
      });
    });

    it('should filter by mood', () => {
      const brightTemplates = filterTemplates(PROGRESSION_TEMPLATES, { mood: 'bright' as MoodTag });
      expect(brightTemplates.length).toBeGreaterThan(0);
      brightTemplates.forEach(t => {
        expect(t.moods).toContain('bright');
      });
    });

    it('should filter by max difficulty', () => {
      const easyTemplates = filterTemplates(PROGRESSION_TEMPLATES, { maxDifficulty: 2 });
      expect(easyTemplates.length).toBeGreaterThan(0);
      easyTemplates.forEach(t => {
        expect(t.difficulty).toBeLessThanOrEqual(2);
      });
    });

    it('should combine multiple filters', () => {
      const filtered = filterTemplates(PROGRESSION_TEMPLATES, {
        genre: 'pop',
        maxDifficulty: 2,
      });
      expect(filtered.length).toBeGreaterThan(0);
      filtered.forEach(t => {
        expect(t.genres.some(g => g.toLowerCase().includes('pop'))).toBe(true);
        expect(t.difficulty).toBeLessThanOrEqual(2);
      });
    });
  });

  describe('resolveTemplate', () => {
    const cMajor: Key = { root: 'C', scale: 'major' };

    it('should resolve Four Chords (I-V-vi-IV) in C major', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const chords = resolveTemplate(template, cMajor, 'triad');

      expect(chords.length).toBe(4);
      expect(chords[0]?.root).toBe('C');
      expect(chords[0]?.quality).toBe('major');
      expect(chords[1]?.root).toBe('G');
      expect(chords[1]?.quality).toBe('major');
      expect(chords[2]?.root).toBe('A');
      expect(chords[2]?.quality).toBe('minor');
      expect(chords[3]?.root).toBe('F');
      expect(chords[3]?.quality).toBe('major');
    });

    it('should resolve template with bVII in C major', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'punk-progression')!;
      const chords = resolveTemplate(template, cMajor, 'triad');

      expect(chords.length).toBe(4);
      // I-V-bVII-IV = C-G-A#-F
      expect(chords[0]?.root).toBe('C');
      expect(chords[1]?.root).toBe('G');
      expect(chords[2]?.root).toBe('A#');
      expect(chords[2]?.quality).toBe('major');
      expect(chords[3]?.root).toBe('F');
    });

    it('should resolve template with iv (borrowed minor 4) in C major', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'power-pop')!;
      const chords = resolveTemplate(template, cMajor, 'triad');

      expect(chords.length).toBe(4);
      // I-III-IV-iv
      expect(chords[0]?.root).toBe('C');
      expect(chords[0]?.quality).toBe('major');
      expect(chords[1]?.root).toBe('E');
      expect(chords[1]?.quality).toBe('major'); // III (borrowed)
      expect(chords[2]?.root).toBe('F');
      expect(chords[2]?.quality).toBe('major'); // IV (diatonic)
      expect(chords[3]?.root).toBe('F');
      expect(chords[3]?.quality).toBe('minor'); // iv (borrowed)
    });

    it('should resolve template with bVI in C major', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'andalusian')!;
      const aMinor: Key = { root: 'A', scale: 'naturalMinor' };
      const chords = resolveTemplate(template, aMinor, 'triad');

      expect(chords.length).toBe(4);
      // i-bVII-bVI-v in A minor = Am-G-F-Em
      expect(chords[0]?.root).toBe('A');
      expect(chords[0]?.quality).toBe('minor');
      expect(chords[1]?.root).toBe('G');
      expect(chords[1]?.quality).toBe('major'); // bVII
      expect(chords[2]?.root).toBe('F');
      expect(chords[2]?.quality).toBe('major'); // bVI
      expect(chords[3]?.root).toBe('E');
      expect(chords[3]?.quality).toBe('minor'); // v
    });

    it('should resolve Jazz ii-V-I with 7th chords', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'jazz-ii-v-i')!;
      const chords = resolveTemplate(template, cMajor, 'seventh');

      expect(chords.length).toBe(3);
      expect(chords[0]?.root).toBe('D');
      expect(chords[0]?.quality).toBe('minor');
      expect(chords[0]?.type).toBe('seventh');
      expect(chords[1]?.root).toBe('G');
      expect(chords[1]?.quality).toBe('major');
      expect(chords[1]?.type).toBe('seventh');
      expect(chords[2]?.root).toBe('C');
      expect(chords[2]?.quality).toBe('major');
      expect(chords[2]?.type).toBe('seventh');
    });

    it('should resolve template with bII (Neapolitan)', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'mystery')!;
      const chords = resolveTemplate(template, cMajor, 'triad');

      expect(chords.length).toBe(3);
      // I-bII-I in C = C-C#-C
      expect(chords[0]?.root).toBe('C');
      expect(chords[1]?.root).toBe('C#');
      expect(chords[1]?.quality).toBe('major');
      expect(chords[2]?.root).toBe('C');
    });

    it('should resolve template with bIII', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'grunge')!;
      const chords = resolveTemplate(template, cMajor, 'triad');

      expect(chords.length).toBe(4);
      // I-bIII-bVI-IV
      expect(chords[0]?.root).toBe('C');
      expect(chords[1]?.root).toBe('D#');
      expect(chords[1]?.quality).toBe('major'); // bIII
      expect(chords[2]?.root).toBe('G#');
      expect(chords[2]?.quality).toBe('major'); // bVI
      expect(chords[3]?.root).toBe('F');
    });

    it('should work with minor key', () => {
      const aMinor: Key = { root: 'A', scale: 'naturalMinor' };
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'i-iv-v')!;
      const chords = resolveTemplate(template, aMinor, 'triad');

      expect(chords.length).toBe(3);
      // i-iv-v in A minor = Am-Dm-Em
      expect(chords[0]?.root).toBe('A');
      expect(chords[0]?.quality).toBe('minor');
      expect(chords[1]?.root).toBe('D');
      expect(chords[1]?.quality).toBe('minor');
      expect(chords[2]?.root).toBe('E');
      expect(chords[2]?.quality).toBe('minor');
    });
  });
});
