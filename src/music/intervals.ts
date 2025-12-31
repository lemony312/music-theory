import type { Interval, NoteName } from './types';
import { transposeNote } from './notes';

/**
 * Pure functions for interval calculations
 */

const INTERVAL_SEMITONES: Record<Interval, number> = {
  unison: 0,
  minor2: 1,
  major2: 2,
  minor3: 3,
  major3: 4,
  perfect4: 5,
  tritone: 6,
  perfect5: 7,
  minor6: 8,
  major6: 9,
  minor7: 10,
  major7: 11,
  octave: 12,
};

/**
 * Get the number of semitones for an interval
 */
export function getIntervalSemitones(interval: Interval): number {
  return INTERVAL_SEMITONES[interval];
}

/**
 * Apply an interval to a note
 */
export function applyInterval(note: NoteName, interval: Interval): NoteName {
  const semitones = getIntervalSemitones(interval);
  return transposeNote(note, semitones);
}

/**
 * Get the interval name from semitone distance
 */
export function getIntervalFromSemitones(semitones: number): Interval {
  const normalized = ((semitones % 12) + 12) % 12;
  const entry = Object.entries(INTERVAL_SEMITONES).find(([_, semis]) => semis === normalized);
  return entry ? (entry[0] as Interval) : 'unison';
}

