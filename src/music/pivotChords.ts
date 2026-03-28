/**
 * Pivot chord detection between keys.
 * A pivot chord is a chord that appears in both keys (same root and quality).
 */

import type { Chord, ChordType, Key } from '@/music/types';
import { generateDiatonicTriads, generateDiatonicSevenths } from '@/music/chords';
import { getDegreeLabel } from '@/music/notation';
import { generateScale } from '@/music/scales';

export type PivotChordResult = {
  chord: Chord;
  degreeInA: number;
  romanInA: string;
  degreeInB: number;
  romanInB: string;
};

/**
 * Find pivot chords between two keys.
 * A chord is a pivot if it has the same root and quality in both keys.
 */
export function getPivotChords(keyA: Key, keyB: Key, chordType: ChordType): PivotChordResult[] {
  // Generate diatonic chords for both keys
  const chordsA = chordType === 'triad'
    ? generateDiatonicTriads(keyA)
    : generateDiatonicSevenths(keyA);

  const chordsB = chordType === 'triad'
    ? generateDiatonicTriads(keyB)
    : generateDiatonicSevenths(keyB);

  // Generate scales to determine degrees
  const scaleA = generateScale(keyA.root, keyA.scale);
  const scaleB = generateScale(keyB.root, keyB.scale);

  const pivots: PivotChordResult[] = [];

  // Check each chord in keyA against all chords in keyB
  chordsA.forEach((chordA, indexA) => {
    chordsB.forEach((chordB, indexB) => {
      // Match if root and quality are the same
      if (chordA.root === chordB.root && chordA.quality === chordB.quality) {
        const degreeInA = indexA + 1; // 1-indexed
        const degreeInB = indexB + 1;

        const romanInA = getDegreeLabel(degreeInA, {
          scaleType: keyA.scale,
          chordType,
          quality: chordA.quality,
        });

        const romanInB = getDegreeLabel(degreeInB, {
          scaleType: keyB.scale,
          chordType,
          quality: chordB.quality,
        });

        pivots.push({
          chord: chordA,
          degreeInA,
          romanInA,
          degreeInB,
          romanInB,
        });
      }
    });
  });

  return pivots;
}
