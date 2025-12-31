import type { NoteName, Key } from './types';
import { generateScale } from './scales';

/**
 * Pure functions for scale degree calculations
 */

/**
 * Get the scale degree (1-7) of a note in a key
 * Returns null if the note is not in the scale
 */
export function getScaleDegree(note: NoteName, key: Key): number | null {
  const scale = generateScale(key.root, key.scale);
  // Only check the first 7 notes (the octave is the 8th)
  const scaleNotes = scale.slice(0, 7);
  const degree = scaleNotes.indexOf(note);
  return degree >= 0 ? degree + 1 : null;
}

/**
 * Get scale degrees for multiple notes
 */
export function getScaleDegrees(notes: NoteName[], key: Key): (number | null)[] {
  return notes.map(note => getScaleDegree(note, key));
}

/**
 * Get the note at a specific scale degree in a key
 */
export function getNoteAtDegree(key: Key, degree: number): NoteName {
  const scale = generateScale(key.root, key.scale);
  // Scale degrees are 1-indexed, array is 0-indexed
  return scale[(degree - 1) % 7];
}

