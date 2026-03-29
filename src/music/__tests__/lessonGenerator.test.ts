import { describe, it, expect } from 'vitest';
import {
  getDefaultBpmForDifficulty,
  generateVoiceLeadingAnnotations,
  generateLesson,
  generatePracticeSequence,
} from '../lessonGenerator';
import { PROGRESSION_TEMPLATES } from '../progressionTemplates';
import { generateTriad } from '../chords';

describe('lessonGenerator', () => {
  describe('getDefaultBpmForDifficulty', () => {
    it('returns expected BPMs for all 5 levels', () => {
      expect(getDefaultBpmForDifficulty(1)).toBe(70);
      expect(getDefaultBpmForDifficulty(2)).toBe(85);
      expect(getDefaultBpmForDifficulty(3)).toBe(100);
      expect(getDefaultBpmForDifficulty(4)).toBe(115);
      expect(getDefaultBpmForDifficulty(5)).toBe(130);
    });

    it('clamps difficulty values outside 1-5', () => {
      expect(getDefaultBpmForDifficulty(0)).toBe(70); // clamped to 1
      expect(getDefaultBpmForDifficulty(-5)).toBe(70); // clamped to 1
      expect(getDefaultBpmForDifficulty(10)).toBe(130); // clamped to 5
    });
  });

  describe('generateVoiceLeadingAnnotations', () => {
    it('returns N-1 annotations for N chords', () => {
      const chords = [
        generateTriad('C', 'major'),
        generateTriad('F', 'major'),
        generateTriad('G', 'major'),
        generateTriad('C', 'major'),
      ];

      const annotations = generateVoiceLeadingAnnotations(chords);
      expect(annotations.length).toBe(3);
    });

    it('identifies common tones correctly (C to Am)', () => {
      const C = generateTriad('C', 'major');  // C, E, G
      const Am = generateTriad('A', 'minor'); // A, C, E

      const annotations = generateVoiceLeadingAnnotations([C, Am]);
      expect(annotations.length).toBe(1);

      const annotation = annotations[0];
      expect(annotation.fromIndex).toBe(0);
      expect(annotation.toIndex).toBe(1);
      expect(annotation.commonTones).toContain('C');
      expect(annotation.commonTones).toContain('E');
    });

    it('smoothness values are positive numbers', () => {
      const chords = [
        generateTriad('C', 'major'),
        generateTriad('G', 'major'),
        generateTriad('A', 'minor'),
        generateTriad('F', 'major'),
      ];

      const annotations = generateVoiceLeadingAnnotations(chords);

      for (const annotation of annotations) {
        expect(annotation.smoothness).toBeGreaterThanOrEqual(0);
        expect(typeof annotation.smoothness).toBe('number');
      }
    });

    it('guideTones is null for triads', () => {
      const chords = [
        generateTriad('C', 'major'),
        generateTriad('F', 'major'),
      ];

      const annotations = generateVoiceLeadingAnnotations(chords);
      expect(annotations[0].guideTones).toBeNull();
    });
  });

  describe('generateLesson', () => {
    it('generates lesson from Four Chords template in C major', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      expect(lesson.chords.length).toBe(4);
      expect(lesson.chords[0].chord.root).toBe('C');
      expect(lesson.chords[1].chord.root).toBe('G');
      expect(lesson.chords[2].chord.root).toBe('A');
      expect(lesson.chords[3].chord.root).toBe('F');
    });

    it('calculates correct totalBeats for 4 chords with default 4/4', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      expect(lesson.totalBeats).toBe(16); // 4 chords × 4 beats
    });

    it('calculates correct totalMeasures', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      expect(lesson.totalMeasures).toBe(4); // 16 beats / 4 beats per measure
    });

    it('generates voice leading annotations', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      expect(lesson.voiceLeading.length).toBe(3); // 4 chords → 3 transitions
    });

    it('config has correct BPM from difficulty default', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      expect(lesson.config.bpm).toBe(getDefaultBpmForDifficulty(template.difficulty));
    });

    it('config has correct key', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'D' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      expect(lesson.config.key.root).toBe('D');
      expect(lesson.config.key.scale).toBe('major');
    });
  });

  describe('generateLesson with custom options', () => {
    it('custom BPM overrides default', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad', { bpm: 120 });

      expect(lesson.config.bpm).toBe(120);
    });

    it('custom beatsPerChord changes totalBeats', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad', { beatsPerChord: 2 });

      expect(lesson.totalBeats).toBe(8); // 4 chords × 2 beats
      expect(lesson.chords[0].durationBeats).toBe(2);
    });

    it('custom rhythmPatternId applies that pattern', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad', { rhythmPatternId: 'folk-strum-4/4' });

      expect(lesson.chords[0].rhythmPattern.id).toBe('folk-strum-4/4');
    });
  });

  describe('generatePracticeSequence', () => {
    it('returns 4 lessons', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad', { bpm: 100 });

      const sequence = generatePracticeSequence(lesson);
      expect(sequence.length).toBe(4);
    });

    it('BPMs are 60%, 75%, 90%, 100% of original', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad', { bpm: 100 });

      const sequence = generatePracticeSequence(lesson);
      expect(sequence[0].config.bpm).toBe(60);
      expect(sequence[1].config.bpm).toBe(75);
      expect(sequence[2].config.bpm).toBe(90);
      expect(sequence[3].config.bpm).toBe(100);
    });

    it('chord content is identical across all 4', () => {
      const template = PROGRESSION_TEMPLATES.find(t => t.id === 'four-chords')!;
      const key = { root: 'C' as const, scale: 'major' as const };
      const lesson = generateLesson(template, key, 'triad');

      const sequence = generatePracticeSequence(lesson);

      for (let i = 1; i < sequence.length; i++) {
        expect(sequence[i].chords.length).toBe(sequence[0].chords.length);
        for (let j = 0; j < sequence[i].chords.length; j++) {
          expect(sequence[i].chords[j].chord.root).toBe(sequence[0].chords[j].chord.root);
          expect(sequence[i].chords[j].chord.quality).toBe(sequence[0].chords[j].chord.quality);
          expect(sequence[i].chords[j].roman).toBe(sequence[0].chords[j].roman);
        }
      }
    });
  });
});
