import type { Chord, NoteName } from './types';
import { getNoteIndex } from './notes';

/**
 * Pure functions for voice leading analysis
 */

/**
 * Get notes that appear in both chords (common tones)
 */
export function getCommonTones(a: Chord, b: Chord): NoteName[] {
  const aIndices = new Set(a.notes.map(getNoteIndex));
  return b.notes.filter(note => aIndices.has(getNoteIndex(note)));
}

/**
 * Get the minimum semitone distance between two notes (considering both directions)
 */
function getMinimumDistance(fromNote: NoteName, toNote: NoteName): number {
  const fromIdx = getNoteIndex(fromNote);
  const toIdx = getNoteIndex(toNote);
  const distance = Math.abs(toIdx - fromIdx);
  return Math.min(distance, 12 - distance);
}

/**
 * Get stepwise motions for non-common tones
 * For each note in chord A that is NOT a common tone, find the nearest note in chord B
 */
export function getStepwiseMotions(
  a: Chord,
  b: Chord
): Array<{ from: NoteName; to: NoteName; semitones: number }> {
  const commonTones = getCommonTones(a, b);
  const commonIndices = new Set(commonTones.map(getNoteIndex));

  const motions: Array<{ from: NoteName; to: NoteName; semitones: number }> = [];

  for (const fromNote of a.notes) {
    // Skip common tones
    if (commonIndices.has(getNoteIndex(fromNote))) {
      continue;
    }

    // Find nearest note in chord B
    let nearestNote: NoteName = b.notes[0];
    let minDistance = getMinimumDistance(fromNote, b.notes[0]);

    for (const toNote of b.notes) {
      const distance = getMinimumDistance(fromNote, toNote);
      if (distance < minDistance) {
        minDistance = distance;
        nearestNote = toNote;
      }
    }

    motions.push({
      from: fromNote,
      to: nearestNote,
      semitones: minDistance,
    });
  }

  return motions;
}

/**
 * Calculate voice leading smoothness score
 * Lower = smoother. Sum of minimum semitone distances for all voice movements.
 * Common tones contribute 0.
 */
export function getVoiceLeadingSmoothness(a: Chord, b: Chord): number {
  const commonTones = getCommonTones(a, b);
  const commonIndices = new Set(commonTones.map(getNoteIndex));

  let totalDistance = 0;

  for (const fromNote of a.notes) {
    // Common tones contribute 0
    if (commonIndices.has(getNoteIndex(fromNote))) {
      continue;
    }

    // Find nearest note in chord B
    let minDistance = Infinity;
    for (const toNote of b.notes) {
      const distance = getMinimumDistance(fromNote, toNote);
      if (distance < minDistance) {
        minDistance = distance;
      }
    }

    totalDistance += minDistance;
  }

  return totalDistance;
}

/**
 * Analyze guide tone resolution for seventh chords
 * Guide tones are the 3rd and 7th of a chord
 * Returns null if either chord is not a seventh chord
 */
export function analyzeGuideTones(from: Chord, to: Chord): {
  thirdResolution: { from: NoteName; to: NoteName; motion: string };
  seventhResolution: { from: NoteName; to: NoteName; motion: string };
} | null {
  // Both chords must be seventh chords with 4 notes
  if (from.type !== 'seventh' || to.type !== 'seventh') {
    return null;
  }
  if (from.notes.length !== 4 || to.notes.length !== 4) {
    return null;
  }

  // 3rd is notes[1], 7th is notes[3]
  const fromThird = from.notes[1];
  const fromSeventh = from.notes[3];

  // Find nearest notes in target chord
  const thirdTarget = findNearestNote(fromThird, to.notes);
  const seventhTarget = findNearestNote(fromSeventh, to.notes);

  return {
    thirdResolution: {
      from: fromThird,
      to: thirdTarget.note,
      motion: getMotionDescription(fromThird, thirdTarget.note, thirdTarget.distance),
    },
    seventhResolution: {
      from: fromSeventh,
      to: seventhTarget.note,
      motion: getMotionDescription(fromSeventh, seventhTarget.note, seventhTarget.distance),
    },
  };
}

/**
 * Find the nearest note in a target array
 */
function findNearestNote(
  fromNote: NoteName,
  targetNotes: NoteName[]
): { note: NoteName; distance: number } {
  let nearestNote = targetNotes[0];
  let minDistance = getMinimumDistance(fromNote, targetNotes[0]);

  for (const toNote of targetNotes) {
    const distance = getMinimumDistance(fromNote, toNote);
    if (distance < minDistance) {
      minDistance = distance;
      nearestNote = toNote;
    }
  }

  return { note: nearestNote, distance: minDistance };
}

/**
 * Get a human-readable description of motion
 */
function getMotionDescription(from: NoteName, to: NoteName, distance: number): string {
  if (distance === 0) {
    return 'common tone';
  }

  const fromIdx = getNoteIndex(from);
  const toIdx = getNoteIndex(to);

  // Determine direction
  const upDistance = (toIdx - fromIdx + 12) % 12;
  const downDistance = (fromIdx - toIdx + 12) % 12;

  const direction = upDistance <= downDistance ? 'up' : 'down';

  if (distance === 1) {
    return `${direction} half step`;
  } else if (distance === 2) {
    return `${direction} whole step`;
  } else {
    return `${direction} ${distance} semitones`;
  }
}
