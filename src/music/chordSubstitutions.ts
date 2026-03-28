import type { Chord, ChordType, Key, NoteName } from './types';
import { generateDiatonicTriads, generateDiatonicSevenths } from './chords';
import { getHarmonyFunction } from './harmonyFunctions';
import { getDegreeLabel } from './notation';
import { transposeNote, getNoteIndex } from './notes';
import { getScaleDegree } from './degrees';

export type SubstitutionResult = {
  chord: Chord;
  degree: number;
  roman: string;
  sharedNotes: NoteName[];
  type: 'diatonic' | 'tritone';
};

/**
 * Find diatonic substitutions for a chord within a key.
 * Returns chords in the same harmonic function group that share 2+ notes.
 */
export function getDiatonicSubstitutions(
  chord: Chord,
  key: Key,
  chordType: ChordType
): SubstitutionResult[] {
  // Get all diatonic chords for the key
  const diatonicChords = chordType === 'triad'
    ? generateDiatonicTriads(key)
    : generateDiatonicSevenths(key);

  // Find the degree of the input chord
  const inputDegree = getScaleDegree(chord.root, key);
  if (inputDegree === null) {
    return [];
  }

  // Get the harmonic function of the input chord
  const inputFunction = getHarmonyFunction(inputDegree, key.scale);

  // Create a set of input chord notes for comparison
  const inputNoteSet = new Set(chord.notes);

  const results: SubstitutionResult[] = [];

  for (let i = 0; i < diatonicChords.length; i++) {
    const candidateChord = diatonicChords[i];
    const candidateDegree = i + 1;

    // Skip the input chord itself
    if (candidateDegree === inputDegree &&
        candidateChord.root === chord.root &&
        candidateChord.quality === chord.quality) {
      continue;
    }

    // Check if candidate has the same harmonic function
    const candidateFunction = getHarmonyFunction(candidateDegree, key.scale);
    if (candidateFunction !== inputFunction) {
      continue;
    }

    // Find shared notes (set intersection)
    const sharedNotes = candidateChord.notes.filter(note => inputNoteSet.has(note));

    // Only include if 2+ shared notes
    if (sharedNotes.length >= 2) {
      const roman = getDegreeLabel(candidateDegree, {
        scaleType: key.scale,
        chordType
      });

      results.push({
        chord: candidateChord,
        degree: candidateDegree,
        roman,
        sharedNotes,
        type: 'diatonic',
      });
    }
  }

  return results;
}

/**
 * Get tritone substitution for a dominant 7th chord.
 * Only works for dominant 7ths (major triad + minor 7th).
 * Returns a chord rooted a tritone (6 semitones) away.
 * Returns null for non-dominant-7th chords.
 */
export function getTritoneSubstitution(chord: Chord): Chord | null {
  // Check if it's a 7th chord
  if (chord.type !== 'seventh' || chord.notes.length !== 4) {
    return null;
  }

  // Check if it's a dominant 7th: major quality with minor 7th interval
  if (chord.quality !== 'major') {
    return null;
  }

  // Check if the 7th is minor (10 semitones above root)
  const rootIdx = getNoteIndex(chord.root);
  const seventhIdx = getNoteIndex(chord.notes[3]);
  const interval = ((seventhIdx - rootIdx) % 12 + 12) % 12;

  if (interval !== 10) {
    // Not a dominant 7th (minor 7th), it's a major 7th
    return null;
  }

  // Transpose root by tritone (6 semitones)
  const tritoneRoot = transposeNote(chord.root, 6);

  // Generate dominant 7th chord on the tritone root
  const tritoneChord: Chord = {
    root: tritoneRoot,
    quality: 'major',
    type: 'seventh',
    notes: [
      tritoneRoot,
      transposeNote(tritoneRoot, 4), // major 3rd
      transposeNote(tritoneRoot, 7), // perfect 5th
      transposeNote(tritoneRoot, 10), // minor 7th
    ],
  };

  return tritoneChord;
}
