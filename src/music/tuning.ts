import type { Tuning, NoteName } from './types';
import { transposeNote } from './notes';

/**
 * Guitar tuning definitions
 */

export const STANDARD_TUNING: Tuning = {
  name: 'Standard',
  strings: ['E', 'A', 'D', 'G', 'B', 'E'], // Low to high
};

/**
 * Get the open string note for a given string index
 */
export function getOpenStringNote(tuning: Tuning, stringIndex: number): NoteName {
  return tuning.strings[stringIndex];
}

/**
 * Get note at a specific fret on a string
 */
export function getNoteAtFret(tuning: Tuning, stringIndex: number, fret: number): NoteName {
  const openNote = getOpenStringNote(tuning, stringIndex);
  // Transpose by fret number (each fret = 1 semitone)
  return transposeNote(openNote, fret);
}

