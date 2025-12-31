import type { NoteName, Mode, ScaleType } from './types';
import { generateMajorScale, generateNaturalMinorScale } from './scales';
import { transposeNote } from './notes';

/**
 * Pure functions for mode generation
 */

// Mode intervals relative to major scale starting from each degree
const MODE_DEGREES: Record<Mode, number> = {
  ionian: 1,
  dorian: 2,
  phrygian: 3,
  lydian: 4,
  mixolydian: 5,
  aeolian: 6,
  locrian: 7,
};

/**
 * Get a mode scale from a major key root
 * The mode is defined by which degree of the major scale it starts on
 */
export function getModeFromMajorKey(majorRoot: NoteName, mode: Mode): NoteName[] {
  const majorScale = generateMajorScale(majorRoot);
  const degree = MODE_DEGREES[mode];
  
  // Generate the mode by rotating the major scale
  const rotated: NoteName[] = [];
  for (let i = 0; i < 7; i++) {
    rotated.push(majorScale[(degree - 1 + i) % 7]);
  }
  
  return rotated;
}

/**
 * Get a mode scale from a natural minor key root
 * The mode is defined by which degree of the natural minor scale it starts on
 */
export function getModeFromNaturalMinorKey(minorRoot: NoteName, mode: Mode): NoteName[] {
  const minorScale = generateNaturalMinorScale(minorRoot);
  // For natural minor, Aeolian is degree 1, so we need to map modes differently
  // Aeolian (natural minor) = degree 1
  // Locrian = degree 2
  // Ionian = degree 3
  // Dorian = degree 4
  // Phrygian = degree 5
  // Lydian = degree 6
  // Mixolydian = degree 7
  
  const minorModeDegrees: Record<Mode, number> = {
    aeolian: 1,
    locrian: 2,
    ionian: 3,
    dorian: 4,
    phrygian: 5,
    lydian: 6,
    mixolydian: 7,
  };
  
  const degree = minorModeDegrees[mode];
  
  // Generate the mode by rotating the minor scale
  const rotated: NoteName[] = [];
  for (let i = 0; i < 7; i++) {
    rotated.push(minorScale[(degree - 1 + i) % 7]);
  }
  
  return rotated;
}

/**
 * Get a mode scale from a parent scale (major or natural minor)
 */
export function getModeFromScale(root: NoteName, scaleType: ScaleType, mode: Mode): NoteName[] {
  if (scaleType === 'major') {
    return getModeFromMajorKey(root, mode);
  } else if (scaleType === 'naturalMinor') {
    return getModeFromNaturalMinorKey(root, mode);
  } else {
    // Default to major
    return getModeFromMajorKey(root, mode);
  }
}

/**
 * Get the mode root note from a major key and mode
 */
export function getModeRoot(majorRoot: NoteName, mode: Mode): NoteName {
  const majorScale = generateMajorScale(majorRoot);
  const degree = MODE_DEGREES[mode];
  return majorScale[degree - 1];
}

/**
 * Get the mode name from a scale degree (1-7) relative to major scale
 */
export function getModeFromDegree(degree: number): Mode {
  const entry = Object.entries(MODE_DEGREES).find(([_, deg]) => deg === degree);
  return entry ? (entry[0] as Mode) : 'ionian';
}

