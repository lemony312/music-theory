import type { NoteName } from './types';
import { applyInterval } from './intervals';
import { generateScale } from './scales';

/**
 * Circle of fifths: clockwise = perfect 5th up, counter-clockwise = perfect 4th up (one step back).
 */

/**
 * Get the next note clockwise on the circle of fifths (up a perfect 5th).
 */
export function getNextFifth(note: NoteName): NoteName {
  return applyInterval(note, 'perfect5');
}

/**
 * Get the previous note counter-clockwise on the circle of fifths (up a perfect 4th).
 */
export function getPrevFifth(note: NoteName): NoteName {
  return applyInterval(note, 'perfect4');
}

/**
 * Get the 12 notes in circle-of-fifths order starting at C.
 * Uses canonical sharp spellings consistent with NoteName.
 */
export function getCircleOrder(): NoteName[] {
  const order: NoteName[] = ['C'];
  let current: NoteName = 'C';
  for (let i = 0; i < 11; i++) {
    current = getNextFifth(current);
    order.push(current);
  }
  return order;
}

/**
 * Minimum number of steps between two roots on the circle of fifths (0–6).
 */
export function getCircleDistance(keyA: NoteName, keyB: NoteName): number {
  const order = getCircleOrder();
  const i = order.indexOf(keyA);
  const j = order.indexOf(keyB);
  if (i === -1 || j === -1) return 0;
  const diff = Math.abs(i - j);
  return Math.min(diff, 12 - diff);
}

/**
 * Get the relative minor root for a major key (scale degree 6 of the major scale).
 */
export function getRelativeMinorRoot(majorRoot: NoteName): NoteName {
  return applyInterval(majorRoot, 'major6');
}

/**
 * Return the seven scale degrees (key signature notes) for the given root and scale.
 * Delegates to generateScale and takes the first 7 notes.
 */
export function getKeySignatureNotes(
  root: NoteName,
  scale: 'major' | 'naturalMinor'
): NoteName[] {
  return generateScale(root, scale).slice(0, 7);
}
