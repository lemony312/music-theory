import type { ProgressionTemplate } from './progressionTemplates';
import type { Key, ChordType, Chord } from './types';
import type { Lesson, LessonConfig, LessonChord, VoiceLeadingAnnotation, TimeSignature, RhythmPattern } from './lessonTypes';
import { resolveTemplate } from './progressionTemplates';
import { getCommonTones, getStepwiseMotions, getVoiceLeadingSmoothness, analyzeGuideTones } from './voiceLeading';
import { RHYTHM_PATTERNS, getRhythmPatternsForTimeSignature } from './rhythmPatterns';

export type LessonOptions = {
  bpm?: number;
  timeSignature?: TimeSignature;
  beatsPerChord?: number;
  rhythmPatternId?: string;
  rhythmStyle?: 'pad' | 'strum' | 'bass-strum';
};

/**
 * Get default BPM based on difficulty level (1-5)
 */
export function getDefaultBpmForDifficulty(difficulty: number): number {
  const clamped = Math.max(1, Math.min(5, difficulty));
  const bpmMap: Record<number, number> = {
    1: 70,
    2: 85,
    3: 100,
    4: 115,
    5: 130,
  };
  return bpmMap[clamped];
}

/**
 * Get default rhythm pattern based on time signature and style
 */
export function getDefaultRhythmPattern(timeSignature: TimeSignature, style: 'pad' | 'strum' | 'bass-strum'): RhythmPattern {
  const { beatsPerMeasure } = timeSignature;

  if (beatsPerMeasure === 4) {
    if (style === 'pad') return RHYTHM_PATTERNS.find(p => p.id === 'whole-pad')!;
    if (style === 'strum') return RHYTHM_PATTERNS.find(p => p.id === 'folk-strum-4/4')!;
    if (style === 'bass-strum') return RHYTHM_PATTERNS.find(p => p.id === 'bass-strum-4/4')!;
  }

  if (beatsPerMeasure === 3) {
    if (style === 'pad') return RHYTHM_PATTERNS.find(p => p.id === 'waltz-3/4')!;
    if (style === 'strum') return RHYTHM_PATTERNS.find(p => p.id === 'folk-waltz-3/4')!;
    if (style === 'bass-strum') return RHYTHM_PATTERNS.find(p => p.id === 'waltz-3/4')!;
  }

  // Fallback: first pattern matching the time signature
  const matching = getRhythmPatternsForTimeSignature(timeSignature);
  return matching[0] || RHYTHM_PATTERNS[0];
}

/**
 * Generate voice leading annotations for a sequence of chords
 */
export function generateVoiceLeadingAnnotations(chords: Chord[]): VoiceLeadingAnnotation[] {
  const annotations: VoiceLeadingAnnotation[] = [];

  for (let i = 0; i < chords.length - 1; i++) {
    const from = chords[i];
    const to = chords[i + 1];

    const commonTones = getCommonTones(from, to);
    const motions = getStepwiseMotions(from, to);
    const smoothness = getVoiceLeadingSmoothness(from, to);
    const guideTones = analyzeGuideTones(from, to);

    annotations.push({
      fromIndex: i,
      toIndex: i + 1,
      commonTones,
      motions,
      smoothness,
      guideTones,
    });
  }

  return annotations;
}

/**
 * Generate a lesson from a progression template
 */
export function generateLesson(
  template: ProgressionTemplate,
  key: Key,
  chordType: ChordType,
  options?: LessonOptions
): Lesson {
  // Resolve template to concrete chords
  const resolvedChords = resolveTemplate(template, key, chordType);
  const chords = resolvedChords.filter((c): c is Chord => c !== null);

  // Set defaults
  const timeSignature = options?.timeSignature ?? { beatsPerMeasure: 4, beatUnit: 4 };
  const bpm = options?.bpm ?? getDefaultBpmForDifficulty(template.difficulty);
  const beatsPerChord = options?.beatsPerChord ?? timeSignature.beatsPerMeasure;

  // Determine rhythm pattern
  let rhythmPattern: RhythmPattern;
  if (options?.rhythmPatternId) {
    const found = RHYTHM_PATTERNS.find(p => p.id === options.rhythmPatternId);
    rhythmPattern = found ?? getDefaultRhythmPattern(timeSignature, options?.rhythmStyle ?? 'pad');
  } else {
    rhythmPattern = getDefaultRhythmPattern(timeSignature, options?.rhythmStyle ?? 'pad');
  }

  // Build lesson chords with roman numerals
  const lessonChords: LessonChord[] = chords.map((chord, i) => ({
    chord,
    roman: template.numerals[i],
    durationBeats: beatsPerChord,
    rhythmPattern,
  }));

  // Generate voice leading annotations
  const voiceLeading = generateVoiceLeadingAnnotations(chords);

  // Calculate totals
  const totalBeats = lessonChords.reduce((sum, lc) => sum + lc.durationBeats, 0);
  const totalMeasures = totalBeats / timeSignature.beatsPerMeasure;

  // Build config
  const config: LessonConfig = {
    id: template.id,
    name: template.name,
    description: template.emotionalArc,
    difficulty: template.difficulty,
    key,
    chordType,
    bpm,
    timeSignature,
    countInBeats: 4,
  };

  return {
    config,
    chords: lessonChords,
    voiceLeading,
    totalBeats,
    totalMeasures,
  };
}

/**
 * Generate a practice sequence with progressively increasing tempos
 */
export function generatePracticeSequence(lesson: Lesson): Lesson[] {
  const percentages = [0.6, 0.75, 0.9, 1.0];

  return percentages.map(pct => ({
    ...lesson,
    config: {
      ...lesson.config,
      bpm: Math.round(lesson.config.bpm * pct),
    },
  }));
}
