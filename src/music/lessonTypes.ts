import type { Chord, NoteName, Key, ChordType } from './types';

export type TimeSignature = { beatsPerMeasure: number; beatUnit: number };

export type BeatEvent = {
  beatOffset: number;       // 0-based within chord duration
  velocity: number;         // 0-1
  voices: 'all' | 'bass' | 'treble';
};

export type RhythmPattern = {
  id: string;
  name: string;
  events: BeatEvent[];
  beatsSpan: number;        // total beats this pattern covers
};

export type LessonChord = {
  chord: Chord;
  roman: string;
  durationBeats: number;
  rhythmPattern: RhythmPattern;
};

export type VoiceLeadingAnnotation = {
  fromIndex: number;
  toIndex: number;
  commonTones: NoteName[];
  motions: Array<{ from: NoteName; to: NoteName; semitones: number }>;
  smoothness: number;
  guideTones: {
    thirdResolution: { from: NoteName; to: NoteName; motion: string };
    seventhResolution: { from: NoteName; to: NoteName; motion: string };
  } | null;
};

export type LessonConfig = {
  id: string;
  name: string;
  description: string;
  difficulty: number;       // 1-5
  key: Key;
  chordType: ChordType;
  bpm: number;
  timeSignature: TimeSignature;
  countInBeats: number;     // default 4
};

export type Lesson = {
  config: LessonConfig;
  chords: LessonChord[];
  voiceLeading: VoiceLeadingAnnotation[];
  totalBeats: number;
  totalMeasures: number;
};
