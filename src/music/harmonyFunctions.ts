import type { ScaleType } from './types';

/**
 * Harmony function classification for chords
 * Tonic: I, iii, vi (stable, restful)
 * Predominant: ii, IV (prepares dominant)
 * Dominant: V, vii° (creates tension, wants to resolve)
 */

export type HarmonyFunction = 'tonic' | 'predominant' | 'dominant';

/**
 * Get the harmony function for a scale degree in a major key
 */
export function getHarmonyFunction(degree: number, scaleType: ScaleType): HarmonyFunction {
  if (scaleType === 'major') {
    // Major key functions
    switch (degree) {
      case 1: // I
      case 3: // iii
      case 6: // vi
        return 'tonic';
      case 2: // ii
      case 4: // IV
        return 'predominant';
      case 5: // V
      case 7: // vii°
        return 'dominant';
      default:
        return 'tonic';
    }
  } else {
    // Natural minor key functions
    switch (degree) {
      case 1: // i
      case 3: // III
      case 6: // VI
        return 'tonic';
      case 2: // ii°
      case 4: // iv
        return 'predominant';
      case 5: // v
      case 7: // VII
        return 'dominant';
      default:
        return 'tonic';
    }
  }
}

/**
 * Check if a degree is a tonic function
 */
export function isTonic(degree: number, scaleType: ScaleType): boolean {
  return getHarmonyFunction(degree, scaleType) === 'tonic';
}

/**
 * Check if a degree is a predominant function
 */
export function isPredominant(degree: number, scaleType: ScaleType): boolean {
  return getHarmonyFunction(degree, scaleType) === 'predominant';
}

/**
 * Check if a degree is a dominant function
 */
export function isDominant(degree: number, scaleType: ScaleType): boolean {
  return getHarmonyFunction(degree, scaleType) === 'dominant';
}



