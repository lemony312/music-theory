import type { Mode, NoteName } from './types';

/**
 * Pure functions for mode analysis and comparison
 */

/**
 * Get the brightness value for a mode
 * Higher values = brighter/more major quality
 * Lower values = darker/more minor quality
 */
export function getModeBrightness(mode: Mode): number {
  const brightness: Record<Mode, number> = {
    lydian: 1,
    ionian: 0,
    mixolydian: -1,
    dorian: -2,
    aeolian: -3,
    phrygian: -4,
    locrian: -5,
  };
  return brightness[mode];
}

/**
 * Get the characteristic alterations of a mode relative to the major scale
 * Shows which scale degrees are altered
 */
export function getModeCharacteristic(mode: Mode): string {
  const characteristics: Record<Mode, string> = {
    lydian: '#4',
    ionian: '(natural)',
    mixolydian: 'b7',
    dorian: 'b3, b7',
    aeolian: 'b3, b6, b7',
    phrygian: 'b2, b3, b6, b7',
    locrian: 'b2, b3, b5, b6, b7',
  };
  return characteristics[mode];
}

/**
 * Get the mood/character description for a mode
 */
export function getModeMood(mode: Mode): string {
  const moods: Record<Mode, string> = {
    lydian: 'Dreamy, floating, wonderment',
    ionian: 'Happy, stable, confident',
    mixolydian: 'Bluesy-bright, swagger',
    dorian: 'Cool minor, funky, soulful',
    aeolian: 'Sad, heavy, serious',
    phrygian: 'Dark, exotic, Spanish',
    locrian: 'Unstable, dissonant, tense',
  };
  return moods[mode];
}

/**
 * Compare two scales and return the differences
 * @param scaleA - First scale (baseline)
 * @param scaleB - Second scale (comparison)
 * @returns Object with added (in B but not A) and removed (in A but not B) notes
 */
export function diffScaleNotes(
  scaleA: NoteName[],
  scaleB: NoteName[]
): { added: NoteName[]; removed: NoteName[] } {
  const setA = new Set(scaleA);
  const setB = new Set(scaleB);

  const added = scaleB.filter((note) => !setA.has(note));
  const removed = scaleA.filter((note) => !setB.has(note));

  return { added, removed };
}
