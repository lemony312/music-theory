import type { Key, Chord, NoteName } from './types';
import { getNoteAtDegree } from './degrees';
import { applyInterval } from './intervals';
import { generateDominantSeventh, getChordByDegree } from './chords';
import { getDegreeLabel } from './notation';

/**
 * Secondary dominant: V7 of a scale degree (e.g. V7/ii = A7 in C, resolves to Dm).
 * Used for display and UI only; progression generation stays in progressionGenerator.
 */

export type SecondaryDominantEntry = {
  targetDegree: number;
  targetRoman: string;
  roman: string; // e.g. "V7/ii"
  dominantChord: Chord;
  resolutionChord: Chord;
  /** One-line explanation for UI */
  tip: string;
};

const TARGET_DEGREES = [2, 3, 4, 5, 6] as const;

const TIPS: Record<number, string> = {
  2: 'Briefly tonicizes the ii chord (predominant).',
  3: 'Briefly tonicizes the iii chord (tonic family).',
  4: 'Briefly tonicizes IV (subdominant). Very common.',
  5: 'V7/V — dominant of the dominant. Very common; adds strong tension before V.',
  6: 'Briefly tonicizes vi (relative minor).',
};

/**
 * Get all secondary dominants for a key (V7/ii through V7/vi).
 * Returns empty array for non-major keys; major key only for simplicity.
 */
export function getSecondaryDominantsForKey(key: Key): SecondaryDominantEntry[] {
  if (key.scale !== 'major') {
    return [];
  }

  const result: SecondaryDominantEntry[] = [];

  for (const targetDegree of TARGET_DEGREES) {
    const targetRoot = getNoteAtDegree(key, targetDegree);
    const dominantRoot = applyInterval(targetRoot, 'perfect5');
    const dominantChord = generateDominantSeventh(dominantRoot);
    const resolutionChord = getChordByDegree(key, targetDegree, 'seventh');
    const targetRoman = getDegreeLabel(targetDegree, { forScale: true, scaleType: 'major' });
    const roman = `V7/${targetRoman}`;

    result.push({
      targetDegree,
      targetRoman,
      roman,
      dominantChord,
      resolutionChord,
      tip: TIPS[targetDegree] ?? 'Resolves to the target chord.',
    });
  }

  return result;
}
