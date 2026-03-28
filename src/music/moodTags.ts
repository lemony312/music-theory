/**
 * Mood tags for modes, chord qualities, and key changes.
 * Static data exports for emotional/musical characterization.
 */

import type { Mode, ChordQuality } from '@/music/types';

export type MoodTag =
  | 'bright'
  | 'dark'
  | 'dreamy'
  | 'tense'
  | 'resolved'
  | 'melancholic'
  | 'triumphant'
  | 'mysterious'
  | 'aggressive'
  | 'peaceful'
  | 'nostalgic'
  | 'epic'
  | 'playful'
  | 'sophisticated'
  | 'anxious'
  | 'floating'
  | 'driving'
  | 'yearning'
  | 'bittersweet';

/**
 * Mood tags for each mode based on their characteristic sound
 */
export const MODE_MOODS: Record<Mode, { tags: MoodTag[]; description: string }> = {
  ionian: {
    tags: ['bright', 'resolved', 'peaceful'],
    description: 'Happy, stable, confident',
  },
  dorian: {
    tags: ['dark', 'sophisticated', 'driving'],
    description: 'Cool minor, funky, soulful',
  },
  phrygian: {
    tags: ['dark', 'aggressive', 'mysterious'],
    description: 'Dark, exotic, Spanish',
  },
  lydian: {
    tags: ['bright', 'dreamy', 'floating'],
    description: 'Dreamy, floating, wonderment',
  },
  mixolydian: {
    tags: ['bright', 'driving', 'playful'],
    description: 'Bluesy-bright, swagger',
  },
  aeolian: {
    tags: ['dark', 'melancholic', 'epic'],
    description: 'Sad, heavy, serious',
  },
  locrian: {
    tags: ['dark', 'tense', 'anxious'],
    description: 'Unstable, dissonant, tense',
  },
};

/**
 * Mood tags for chord qualities
 */
export const CHORD_QUALITY_MOODS: Record<ChordQuality, { tags: MoodTag[]; description: string }> = {
  major: {
    tags: ['bright', 'resolved', 'triumphant'],
    description: 'Happy, stable, complete',
  },
  minor: {
    tags: ['dark', 'melancholic', 'bittersweet'],
    description: 'Sad, introspective, emotional',
  },
  diminished: {
    tags: ['tense', 'anxious', 'mysterious'],
    description: 'Unstable, dissonant, suspenseful',
  },
  augmented: {
    tags: ['tense', 'dreamy', 'mysterious'],
    description: 'Floating, surreal, uncertain',
  },
};

/**
 * Mood tags for key change relationships.
 * Keyed by relationship type string.
 */
export const KEY_CHANGE_MOODS: Record<string, { tags: MoodTag[]; description: string }> = {
  dominant: {
    tags: ['bright', 'triumphant', 'resolved'],
    description: 'Classic resolution, uplifting, energizing',
  },
  subdominant: {
    tags: ['peaceful', 'nostalgic', 'yearning'],
    description: 'Softening, reflective, settling down',
  },
  relative: {
    tags: ['bittersweet', 'melancholic', 'sophisticated'],
    description: 'Smooth transition, emotional shift, natural',
  },
  parallel: {
    tags: ['dark', 'melancholic', 'bittersweet'],
    description: 'Major to minor (or vice versa), emotional contrast',
  },
  chromaticMediant: {
    tags: ['dreamy', 'mysterious', 'epic'],
    description: 'Cinematic, unexpected, fantasy-like',
  },
  tritone: {
    tags: ['aggressive', 'tense', 'mysterious'],
    description: 'Extreme tension, jarring, avant-garde',
  },
  halfStep: {
    tags: ['tense', 'driving', 'aggressive'],
    description: 'Chromatic, smooth but tense, jazzy',
  },
  wholeStep: {
    tags: ['bright', 'playful', 'floating'],
    description: 'Gentle shift, modal interchange, jazzy',
  },
};
