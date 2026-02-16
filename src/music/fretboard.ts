import type { NoteName, FretboardNote, FretboardPosition, Tuning } from './types';
import { getNoteAtFret } from './tuning';

/**
 * Pure functions for fretboard mapping
 */

/**
 * Generate all notes on the fretboard within a fret range
 */
export function generateFretboardNotes(
  tuning: Tuning,
  startFret: number,
  endFret: number
): FretboardNote[] {
  const notes: FretboardNote[] = [];
  
  for (let stringIndex = 0; stringIndex < tuning.strings.length; stringIndex++) {
    for (let fret = startFret; fret <= endFret; fret++) {
      const note = getNoteAtFret(tuning, stringIndex, fret);
      notes.push({
        position: { string: stringIndex, fret },
        note,
      });
    }
  }
  
  return notes;
}

/**
 * Get note at a specific position
 */
export function getNoteAtPosition(
  tuning: Tuning,
  position: FretboardPosition
): NoteName {
  return getNoteAtFret(tuning, position.string, position.fret);
}

/**
 * Find all positions of a note within a fret range
 */
export function findNotePositions(
  tuning: Tuning,
  targetNote: NoteName,
  startFret: number,
  endFret: number
): FretboardPosition[] {
  const positions: FretboardPosition[] = [];
  
  for (let stringIndex = 0; stringIndex < tuning.strings.length; stringIndex++) {
    for (let fret = startFret; fret <= endFret; fret++) {
      const note = getNoteAtFret(tuning, stringIndex, fret);
      if (note === targetNote) {
        positions.push({ string: stringIndex, fret });
      }
    }
  }
  
  return positions;
}



