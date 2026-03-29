import type { RhythmPattern, TimeSignature } from './lessonTypes';

export const RHYTHM_PATTERNS: RhythmPattern[] = [
  {
    id: 'whole-pad',
    name: 'Whole Note Pad',
    beatsSpan: 4,
    events: [
      { beatOffset: 0, velocity: 0.8, voices: 'all' },
    ],
  },
  {
    id: 'half-notes',
    name: 'Half Notes',
    beatsSpan: 4,
    events: [
      { beatOffset: 0, velocity: 0.8, voices: 'all' },
      { beatOffset: 2, velocity: 0.8, voices: 'all' },
    ],
  },
  {
    id: 'folk-strum-4/4',
    name: 'Folk Strum (4/4)',
    beatsSpan: 4,
    events: [
      { beatOffset: 0, velocity: 0.9, voices: 'bass' },
      { beatOffset: 1, velocity: 0.7, voices: 'treble' },
      { beatOffset: 2, velocity: 0.7, voices: 'treble' },
      { beatOffset: 3, velocity: 0.7, voices: 'treble' },
    ],
  },
  {
    id: 'bass-strum-4/4',
    name: 'Bass-Strum (4/4)',
    beatsSpan: 4,
    events: [
      { beatOffset: 0, velocity: 0.9, voices: 'bass' },
      { beatOffset: 2, velocity: 0.8, voices: 'all' },
    ],
  },
  {
    id: 'eighth-strum-4/4',
    name: 'Eighth Note Strum (4/4)',
    beatsSpan: 4,
    events: [
      { beatOffset: 0, velocity: 0.8, voices: 'all' },
      { beatOffset: 0.5, velocity: 0.6, voices: 'all' },
      { beatOffset: 1, velocity: 0.7, voices: 'all' },
      { beatOffset: 1.5, velocity: 0.6, voices: 'all' },
      { beatOffset: 2, velocity: 0.7, voices: 'all' },
      { beatOffset: 2.5, velocity: 0.6, voices: 'all' },
      { beatOffset: 3, velocity: 0.7, voices: 'all' },
      { beatOffset: 3.5, velocity: 0.6, voices: 'all' },
    ],
  },
  {
    id: 'waltz-3/4',
    name: 'Waltz (3/4)',
    beatsSpan: 3,
    events: [
      { beatOffset: 0, velocity: 0.9, voices: 'bass' },
      { beatOffset: 1, velocity: 0.7, voices: 'treble' },
      { beatOffset: 2, velocity: 0.7, voices: 'treble' },
    ],
  },
  {
    id: 'folk-waltz-3/4',
    name: 'Folk Waltz (3/4)',
    beatsSpan: 3,
    events: [
      { beatOffset: 0, velocity: 0.9, voices: 'bass' },
      { beatOffset: 1, velocity: 0.8, voices: 'all' },
      { beatOffset: 2, velocity: 0.8, voices: 'all' },
    ],
  },
  {
    id: '6/8-compound',
    name: '6/8 Compound',
    beatsSpan: 6,
    events: [
      { beatOffset: 0, velocity: 0.9, voices: 'bass' },
      { beatOffset: 1, velocity: 0.7, voices: 'treble' },
      { beatOffset: 2, velocity: 0.7, voices: 'treble' },
      { beatOffset: 3, velocity: 0.8, voices: 'bass' },
      { beatOffset: 4, velocity: 0.6, voices: 'treble' },
      { beatOffset: 5, velocity: 0.6, voices: 'treble' },
    ],
  },
];

export function getRhythmPatternById(id: string): RhythmPattern | undefined {
  return RHYTHM_PATTERNS.find(pattern => pattern.id === id);
}

export function getRhythmPatternsForTimeSignature(ts: TimeSignature): RhythmPattern[] {
  return RHYTHM_PATTERNS.filter(pattern => pattern.beatsSpan === ts.beatsPerMeasure);
}
