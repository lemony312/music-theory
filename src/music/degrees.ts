import type { NoteName, Key } from './types';
import { generateScale } from './scales';
import { getNoteIndex } from './notes';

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

/**
 * Get the scale degree with decimal notation for notes outside the scale
 * Returns a number like 4.5 for notes between scale degrees 4 and 5
 * Returns null if the note is exactly on a scale degree
 */
export function getScaleDegreeWithDecimal(note: NoteName, key: Key): number | null {
  const scale = generateScale(key.root, key.scale);
  const scaleNotes = scale.slice(0, 7);
  
  // Check if note is exactly in the scale
  const exactDegree = scaleNotes.indexOf(note);
  if (exactDegree >= 0) {
    return exactDegree + 1;
  }
  
  // Find the two scale notes this note is between
  const noteIndex = getNoteIndex(note);
  
  // Check each pair of consecutive scale notes (including wrap-around from last to first)
  for (let i = 0; i < scaleNotes.length; i++) {
    const lowerNote = scaleNotes[i];
    const upperNote = scaleNotes[(i + 1) % scaleNotes.length];
    
    const lowerIndex = getNoteIndex(lowerNote);
    const upperIndex = getNoteIndex(upperNote);
    const currentIndex = getNoteIndex(note);
    
    // Calculate distances
    let lowerDist = (currentIndex - lowerIndex + 12) % 12;
    let totalInterval: number;
    
    if (i === scaleNotes.length - 1) {
      // Last to first: handle octave wrap
      totalInterval = (upperIndex + 12 - lowerIndex) % 12;
      if (totalInterval === 0) totalInterval = 12;
    } else {
      totalInterval = (upperIndex - lowerIndex + 12) % 12;
      if (totalInterval === 0) totalInterval = 12;
    }
    
    // Check if note is between these two scale notes
    if (lowerDist > 0 && lowerDist < totalInterval) {
      // Calculate decimal: lower degree + (semitones from lower / total semitones)
      const lowerDegree = i + 1;
      const decimal = lowerDegree + (lowerDist / totalInterval);
      return decimal;
    }
  }
  
  return null;
}

