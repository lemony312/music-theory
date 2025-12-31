import type { NoteName, Mode, Key, FretboardPosition, ScaleDegree, Tuning } from './types';
import { getModeFromMajorKey, getModeFromNaturalMinorKey } from './modes';
import { getRelativeMajor, generateMajorScale, generateNaturalMinorScale } from './scales';
import { getNoteIndex, getNoteFromIndex } from './notes';

/**
 * Pure functions for fretboard position calculations using 3NPS (3-notes-per-string) patterns
 */

/**
 * Get the scale notes for a mode position
 */
export function getPositionScaleNotes(key: Key, mode: Mode): NoteName[] {
  // If the key is major, get the mode from that major key
  if (key.scale === 'major') {
    return getModeFromMajorKey(key.root, mode);
  } else {
    // If the key is minor, find the relative major first
    const relativeMajor = getRelativeMajor(key.root);
    return getModeFromMajorKey(relativeMajor, mode);
  }
}

/**
 * Position note definition for 3NPS patterns
 */
export type PositionNote = {
  string: number;
  fret: number;
  scaleDegree: ScaleDegree;
};

/**
 * Find all positions of a note on a string within a fret range
 */
function findNoteOnString(
  tuning: Tuning,
  stringIndex: number,
  targetNote: NoteName,
  startFret: number,
  endFret: number
): number[] {
  const frets: number[] = [];
  const openNote = tuning.strings[stringIndex];
  const openNoteIndex = getNoteIndex(openNote);
  const targetNoteIndex = getNoteIndex(targetNote);
  
  for (let fret = startFret; fret <= endFret; fret++) {
    const noteIndex = (openNoteIndex + fret) % 12;
    if (noteIndex === targetNoteIndex) {
      frets.push(fret);
    }
  }
  
  return frets;
}

/**
 * Get all 3NPS position notes for a mode
 * Each position corresponds to a mode starting on a specific scale degree
 * Returns positions with exactly 3 notes per string
 */
export function get3NPSPosition(
  tuning: Tuning,
  key: Key,
  mode: Mode,
  startFret: number,
  endFret: number
): PositionNote[] {
  // Get the scale notes for this mode
  const scaleNotes = getPositionScaleNotes(key, mode);
  
  const positions: PositionNote[] = [];
  
  // For 3NPS, we need exactly 3 notes per string
  // The pattern should be continuous across strings
  
  // Find the starting point: look for the mode root (first note of the mode scale)
  const modeRoot = scaleNotes[0];
  
  // For each string, find the best 3-note pattern
  for (let stringIndex = 0; stringIndex < tuning.strings.length; stringIndex++) {
    const openNote = tuning.strings[stringIndex];
    const openNoteIndex = getNoteIndex(openNote);
    
    // Try to find 3 consecutive scale notes on this string
    // We'll try starting from each scale note
    let bestPattern: PositionNote[] | null = null;
    let bestStartFret = Infinity;
    
    // Try each possible starting scale degree
    for (let startDegree = 1; startDegree <= 7; startDegree++) {
      const startNote = scaleNotes[(startDegree - 1) % 7];
      const startFrets = findNoteOnString(tuning, stringIndex, startNote, startFret, endFret);
      
      for (const startFretPos of startFrets) {
        // Try to find 3 consecutive notes starting from here
        const pattern: PositionNote[] = [];
        let foundAll = true;
        
        for (let i = 0; i < 3; i++) {
          const degree = ((startDegree - 1 + i) % 7) + 1;
          const targetNote = scaleNotes[(degree - 1) % 7];
          const targetNoteIndex = getNoteIndex(targetNote);
          
          // Find this note on the string, starting from startFretPos
          let found = false;
          for (let fret = startFretPos; fret <= endFret && fret <= startFretPos + 5; fret++) {
            const noteIndex = (openNoteIndex + fret) % 12;
            if (noteIndex === targetNoteIndex) {
              pattern.push({
                string: stringIndex,
                fret,
                scaleDegree: degree as ScaleDegree,
              });
              found = true;
              break;
            }
          }
          
          if (!found) {
            foundAll = false;
            break;
          }
        }
        
        // If we found a valid pattern and it starts earlier, use it
        if (foundAll && pattern.length === 3) {
          if (startFretPos < bestStartFret) {
            bestPattern = pattern;
            bestStartFret = startFretPos;
          }
        }
      }
    }
    
    // If we found a pattern, add it
    if (bestPattern) {
      positions.push(...bestPattern);
    }
  }
  
  return positions;
}

/**
 * Get 3NPS positions for all 7 positions (modes) of a scale
 */
export function getAll3NPSPositions(
  tuning: Tuning,
  key: Key,
  startFret: number,
  endFret: number
): Map<Mode, PositionNote[]> {
  const positions = new Map<Mode, PositionNote[]>();
  const modes: Mode[] = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];
  
  for (const mode of modes) {
    positions.set(mode, get3NPSPosition(tuning, key, mode, startFret, endFret));
  }
  
  return positions;
}

/**
 * Get all fretboard positions for notes in a scale within a fret range
 * (Legacy function - kept for compatibility)
 */
export function getScalePositions(
  scaleNotes: NoteName[],
  tuning: { strings: NoteName[] },
  startFret: number,
  endFret: number
): FretboardPosition[] {
  const positions: FretboardPosition[] = [];
  const NOTE_ORDER: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  
  // Create a set of scale note indices for quick lookup
  const scaleNoteIndices = new Set(scaleNotes.map(note => NOTE_ORDER.indexOf(note)));
  
  for (let stringIndex = 0; stringIndex < tuning.strings.length; stringIndex++) {
    const openNote = tuning.strings[stringIndex];
    const openNoteIndex = NOTE_ORDER.indexOf(openNote);
    
    for (let fret = startFret; fret <= endFret; fret++) {
      const noteIndex = (openNoteIndex + fret) % 12;
      if (scaleNoteIndices.has(noteIndex)) {
        positions.push({ string: stringIndex, fret });
      }
    }
  }
  
  return positions;
}
