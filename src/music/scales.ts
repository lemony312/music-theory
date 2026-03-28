import type { NoteName, ScaleType } from './types';
import { applyInterval } from './intervals';

/**
 * Pure functions for scale generation
 */

// Major scale intervals: W-W-H-W-W-W-H
const MAJOR_SCALE_INTERVALS: Array<'major2' | 'minor2'> = [
  'major2', // W
  'major2', // W
  'minor2', // H
  'major2', // W
  'major2', // W
  'major2', // W
  'minor2', // H
];

// Natural minor scale intervals: W-H-W-W-H-W-W
const NATURAL_MINOR_SCALE_INTERVALS: Array<'major2' | 'minor2'> = [
  'major2', // W
  'minor2', // H
  'major2', // W
  'major2', // W
  'minor2', // H
  'major2', // W
  'major2', // W
];

/**
 * Generate a major scale from a root note
 */
export function generateMajorScale(root: NoteName): NoteName[] {
  const scale: NoteName[] = [root];
  let currentNote = root;
  
  for (const interval of MAJOR_SCALE_INTERVALS) {
    currentNote = applyInterval(currentNote, interval);
    scale.push(currentNote);
  }
  
  return scale;
}

/**
 * Generate a natural minor scale from a root note
 */
export function generateNaturalMinorScale(root: NoteName): NoteName[] {
  const scale: NoteName[] = [root];
  let currentNote = root;
  
  for (const interval of NATURAL_MINOR_SCALE_INTERVALS) {
    currentNote = applyInterval(currentNote, interval);
    scale.push(currentNote);
  }
  
  return scale;
}

/**
 * Generate a scale based on type
 */
export function generateScale(root: NoteName, type: ScaleType): NoteName[] {
  switch (type) {
    case 'major':
      return generateMajorScale(root);
    case 'naturalMinor':
      return generateNaturalMinorScale(root);
    case 'harmonicMinor':
    case 'melodicMinor':
      // For now, return natural minor (can be extended later)
      return generateNaturalMinorScale(root);
    default:
      return generateMajorScale(root);
  }
}

/**
 * Get the relative minor of a major key (scale degree 6 of the major scale = major 6th up).
 */
export function getRelativeMinor(majorRoot: NoteName): NoteName {
  return applyInterval(majorRoot, 'major6');
}

/**
 * Get the relative major of a minor key (minor 3rd up from minor root).
 */
export function getRelativeMajor(minorRoot: NoteName): NoteName {
  return applyInterval(minorRoot, 'minor3');
}



