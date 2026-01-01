import type { NoteName, FretboardPosition, Chord, Key, ChordType, ScaleDegree } from './types';
import { getNoteAtPosition } from './fretboard';
import type { Tuning } from './types';
import { getDiatonicChords, type DiatonicChord } from './chords';
import { getScaleDegree } from './degrees';

/**
 * Pure functions for fretboard overlays (highlighting scale notes, chord notes, etc.)
 */

export type OverlayType = 'scale' | 'chord' | 'root';

export type Overlay = {
  position: FretboardPosition;
  type: OverlayType;
  note: NoteName;
  chordDegrees?: Set<ScaleDegree>; // Track which chords this note belongs to
  scaleDegrees?: Set<ScaleDegree>; // Track which scale degrees this note represents
  notePositions?: Map<ScaleDegree, number>; // Track note position in each chord (0=root, 1=3rd, 2=5th, 3=7th)
};

/**
 * Color scheme for scale degrees 1-7
 * Each scale degree gets a distinct base color, with gradient variations for chord notes
 * Gradient levels: 0=root (darkest), 1=3rd, 2=5th, 3=7th (lightest)
 */
export const SCALE_DEGREE_COLORS: Record<ScaleDegree, { 
  base: string; // Base color name for the degree
  gradients: string[]; // [root, 3rd, 5th, 7th] - darkest to lightest
  text: string; 
  border: string; 
  name: string;
}> = {
  1: { 
    base: 'green',
    gradients: ['bg-green-700', 'bg-green-500', 'bg-green-400', 'bg-green-300'],
    text: 'text-white', 
    border: 'border-green-800', 
    name: 'Green' 
  },
  2: { 
    base: 'blue',
    gradients: ['bg-blue-700', 'bg-blue-500', 'bg-blue-400', 'bg-blue-300'],
    text: 'text-white', 
    border: 'border-blue-800', 
    name: 'Blue' 
  },
  3: { 
    base: 'purple',
    gradients: ['bg-purple-700', 'bg-purple-500', 'bg-purple-400', 'bg-purple-300'],
    text: 'text-white', 
    border: 'border-purple-800', 
    name: 'Purple' 
  },
  4: { 
    base: 'red',
    gradients: ['bg-red-700', 'bg-red-500', 'bg-red-400', 'bg-red-300'],
    text: 'text-white', 
    border: 'border-red-800', 
    name: 'Red' 
  },
  5: { 
    base: 'orange',
    gradients: ['bg-orange-700', 'bg-orange-500', 'bg-orange-400', 'bg-orange-300'],
    text: 'text-white', 
    border: 'border-orange-800', 
    name: 'Orange' 
  },
  6: { 
    base: 'yellow',
    gradients: ['bg-yellow-700', 'bg-yellow-500', 'bg-yellow-400', 'bg-yellow-300'],
    text: 'text-white', 
    border: 'border-yellow-800', 
    name: 'Yellow' 
  },
  7: { 
    base: 'pink',
    gradients: ['bg-pink-700', 'bg-pink-500', 'bg-pink-400', 'bg-pink-300'],
    text: 'text-white', 
    border: 'border-pink-800', 
    name: 'Pink' 
  },
};

/**
 * Color scheme for chords 1-7 (kept for backward compatibility)
 * @deprecated Use SCALE_DEGREE_COLORS instead
 */
export const CHORD_COLORS: Record<ScaleDegree, { bg: string; text: string; border: string }> = {
  1: { bg: 'bg-green-600', text: 'text-white', border: 'border-green-700' },
  2: { bg: 'bg-blue-600', text: 'text-white', border: 'border-blue-700' },
  3: { bg: 'bg-purple-600', text: 'text-white', border: 'border-purple-700' },
  4: { bg: 'bg-red-600', text: 'text-white', border: 'border-red-700' },
  5: { bg: 'bg-orange-600', text: 'text-white', border: 'border-orange-700' },
  6: { bg: 'bg-pink-600', text: 'text-white', border: 'border-pink-700' },
  7: { bg: 'bg-indigo-600', text: 'text-white', border: 'border-indigo-700' },
};

/**
 * Chord overlay configuration
 */
export type ChordOverlayConfig = {
  key: Key;
  scaleType: 'major' | 'naturalMinor';
  chordSet: ChordType;
  version: 'v1';
};

/**
 * Generate chord overlay for diatonic chords
 */
export function createDiatonicChordOverlay(
  tuning: Tuning,
  config: ChordOverlayConfig,
  positions: FretboardPosition[]
): Overlay[] {
  if (config.version !== 'v1') {
    throw new Error('Only v1 overlay is supported');
  }
  
  const diatonicChords = getDiatonicChords(config.key, config.scaleType, config.chordSet);
  const overlays: Overlay[] = [];
  
  for (const position of positions) {
    const note = getNoteAtPosition(tuning, position);
    
    // Check if note is part of any diatonic chord
    for (const chord of diatonicChords) {
      if (chord.notes.includes(note)) {
        const isRoot = note === chord.root;
        overlays.push({
          position,
          type: isRoot ? 'root' : 'chord',
          note,
        });
        break; // Only add once per position
      }
    }
  }
  
  return overlays;
}

/**
 * Create scale overlay - highlights all notes in a scale with their scale degrees
 */
export function createScaleOverlay(
  tuning: Tuning,
  scaleNotes: NoteName[],
  positions: FretboardPosition[],
  key?: Key
): Overlay[] {
  const scaleNoteSet = new Set(scaleNotes);
  const overlays: Overlay[] = [];
  
  for (const position of positions) {
    const note = getNoteAtPosition(tuning, position);
    if (scaleNoteSet.has(note)) {
      // Calculate scale degree if key is provided
      let scaleDegrees: Set<ScaleDegree> | undefined;
      if (key) {
        const noteScaleDegree = getScaleDegree(note, key);
        if (noteScaleDegree !== null && noteScaleDegree >= 1 && noteScaleDegree <= 7) {
          scaleDegrees = new Set<ScaleDegree>([noteScaleDegree as ScaleDegree]);
        }
      }
      
      overlays.push({
        position,
        type: 'scale',
        note,
        scaleDegrees,
      });
    }
  }
  
  return overlays;
}

/**
 * Create chord overlay - highlights notes that are part of a chord
 */
export function createChordOverlay(
  tuning: Tuning,
  chord: Chord,
  positions: FretboardPosition[],
  chordDegree?: ScaleDegree
): Overlay[] {
  const chordNoteSet = new Set(chord.notes);
  const overlays: Overlay[] = [];
  
  for (const position of positions) {
    const note = getNoteAtPosition(tuning, position);
    if (chordNoteSet.has(note)) {
      const isRoot = note === chord.root;
      const chordDegrees = chordDegree ? new Set<ScaleDegree>([chordDegree]) : undefined;
      overlays.push({
        position,
        type: isRoot ? 'root' : 'chord',
        note,
        chordDegrees,
      });
    }
  }
  
  return overlays;
}

/**
 * Create overlays for multiple chords - tracks which chords and scale degrees each note belongs to
 * Also tracks the position of each note within each chord (root=0, 3rd=1, 5th=2, 7th=3)
 */
export function createMultiChordOverlay(
  tuning: Tuning,
  chords: Map<ScaleDegree, Chord>,
  positions: FretboardPosition[],
  key: Key
): Overlay[] {
  const overlays: Overlay[] = [];
  
  for (const position of positions) {
    const note = getNoteAtPosition(tuning, position);
    const chordDegrees = new Set<ScaleDegree>();
    const scaleDegrees = new Set<ScaleDegree>();
    const notePositions = new Map<ScaleDegree, number>(); // Map chord degree -> note position in chord
    let isRoot = false;
    
    // Get the scale degree of this note
    const noteScaleDegree = getScaleDegree(note, key);
    
    // Check which chords this note belongs to and its position in each
    for (const [degree, chord] of chords.entries()) {
      const noteIndex = chord.notes.indexOf(note);
      if (noteIndex >= 0) {
        chordDegrees.add(degree);
        notePositions.set(degree, noteIndex); // 0=root, 1=3rd, 2=5th, 3=7th
        if (note === chord.root) {
          isRoot = true;
        }
      }
    }
    
    // If this note belongs to any selected chord, add its scale degree
    if (chordDegrees.size > 0 && noteScaleDegree !== null) {
      scaleDegrees.add(noteScaleDegree as ScaleDegree);
      
      overlays.push({
        position,
        type: isRoot ? 'root' : 'chord',
        note,
        chordDegrees: chordDegrees.size > 0 ? chordDegrees : undefined,
        scaleDegrees: scaleDegrees.size > 0 ? scaleDegrees : undefined,
        notePositions: notePositions.size > 0 ? notePositions : undefined,
      });
    }
  }
  
  return overlays;
}

/**
 * Create overlay for specific scale degrees - highlights notes that match the given scale degrees
 */
export function createScaleDegreeOverlay(
  tuning: Tuning,
  scaleDegrees: Set<ScaleDegree>,
  positions: FretboardPosition[],
  key: Key
): Overlay[] {
  const overlays: Overlay[] = [];
  
  for (const position of positions) {
    const note = getNoteAtPosition(tuning, position);
    const noteScaleDegree = getScaleDegree(note, key);
    
    // Check if this note's scale degree matches any of the requested degrees
    if (noteScaleDegree !== null && scaleDegrees.has(noteScaleDegree as ScaleDegree)) {
      overlays.push({
        position,
        type: 'scale',
        note,
        scaleDegrees: new Set<ScaleDegree>([noteScaleDegree as ScaleDegree]),
      });
    }
  }
  
  return overlays;
}

/**
 * Parse scale degree groups from input string
 * Supports formats like "[1,3,5] [2,4,6]" or "1 3 5"
 * Returns an array of groups, where each group is an array of scale degrees
 */
export function parseScaleDegreeGroups(input: string): ScaleDegree[][] {
  const groups: ScaleDegree[][] = [];
  
  if (!input.trim()) {
    return groups;
  }
  
  // Check if input contains brackets (group format)
  if (input.includes('[') && input.includes(']')) {
    // Parse groups in format [1,3,5] [2,4,6]
    const groupRegex = /\[([^\]]+)\]/g;
    let match;
    
    while ((match = groupRegex.exec(input)) !== null) {
      const groupContent = match[1];
      const degrees: ScaleDegree[] = [];
      
      // Parse degrees within the group
      const parts = groupContent.split(/[,\s]+/).filter(Boolean);
      for (const part of parts) {
        const num = parseInt(part, 10);
        if (!isNaN(num) && num >= 1 && num <= 7) {
          degrees.push(num as ScaleDegree);
        }
      }
      
      if (degrees.length > 0) {
        groups.push(degrees);
      }
    }
  } else {
    // Parse as individual degrees (backward compatibility)
    const parts = input.split(/[\s,]+/).filter(Boolean);
    const degrees: ScaleDegree[] = [];
    
    for (const part of parts) {
      const num = parseInt(part, 10);
      if (!isNaN(num) && num >= 1 && num <= 7) {
        degrees.push(num as ScaleDegree);
      }
    }
    
    if (degrees.length > 0) {
      groups.push(degrees);
    }
  }
  
  return groups;
}

/**
 * Create overlay for scale degree groups - treats each group like a chord
 * Each group gets colored by sequential degree colors (1st group = degree 1, 2nd group = degree 2, etc.)
 * with gradient based on position in group
 */
export function createScaleDegreeGroupOverlay(
  tuning: Tuning,
  groups: ScaleDegree[][],
  positions: FretboardPosition[],
  key: Key
): Overlay[] {
  const overlays: Overlay[] = [];
  
  for (const position of positions) {
    const note = getNoteAtPosition(tuning, position);
    const noteScaleDegree = getScaleDegree(note, key);
    
    if (noteScaleDegree === null) {
      continue;
    }
    
    const chordDegrees = new Set<ScaleDegree>();
    const notePositions = new Map<ScaleDegree, number>();
    
    // Check which groups this note belongs to and its position in each
    for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
      const group = groups[groupIndex];
      const noteIndexInGroup = group.indexOf(noteScaleDegree as ScaleDegree);
      
      if (noteIndexInGroup >= 0) {
        // Use sequential degree colors: 1st group = degree 1, 2nd group = degree 2, etc.
        // Clamp to valid scale degree (1-7)
        const groupColorDegree = Math.min((groupIndex + 1) as ScaleDegree, 7) as ScaleDegree;
        chordDegrees.add(groupColorDegree);
        notePositions.set(groupColorDegree, noteIndexInGroup);
      }
    }
    
    if (chordDegrees.size > 0) {
      // Check if this note is the first note (root) of any group
      const isRoot = groups.some((group, groupIndex) => {
        const groupColorDegree = Math.min((groupIndex + 1) as ScaleDegree, 7) as ScaleDegree;
        return group[0] === noteScaleDegree && chordDegrees.has(groupColorDegree);
      });
      
      overlays.push({
        position,
        type: isRoot ? 'root' : 'chord',
        note,
        chordDegrees: chordDegrees.size > 0 ? chordDegrees : undefined,
        scaleDegrees: new Set<ScaleDegree>([noteScaleDegree as ScaleDegree]),
        notePositions: notePositions.size > 0 ? notePositions : undefined,
      });
    }
  }
  
  return overlays;
}

/**
 * Combine multiple overlays (chord overlay takes precedence over scale)
 * Merges chord degrees and scale degrees when multiple chords overlap
 */
export function combineOverlays(overlays: Overlay[]): Map<string, Overlay> {
  const combined = new Map<string, Overlay>();
  
  for (const overlay of overlays) {
    const key = `${overlay.position.string}-${overlay.position.fret}`;
    const existing = combined.get(key);
    
    // Chord and root overlays take precedence
    if (overlay.type === 'chord' || overlay.type === 'root') {
      if (existing) {
        // If existing is a scale overlay without chord degrees, replace it completely with chord overlay
        if (existing.type === 'scale' && !existing.chordDegrees) {
          combined.set(key, overlay);
        } else {
          // Merge chord degrees and scale degrees from both overlays
          const mergedChordDegrees = existing.chordDegrees || overlay.chordDegrees
            ? new Set<ScaleDegree>([
                ...(existing.chordDegrees || []),
                ...(overlay.chordDegrees || []),
              ])
            : undefined;
          
          const mergedScaleDegrees = existing.scaleDegrees || overlay.scaleDegrees
            ? new Set<ScaleDegree>([
                ...(existing.scaleDegrees || []),
                ...(overlay.scaleDegrees || []),
              ])
            : undefined;
          
          // Merge note positions (prefer overlay's positions if they exist)
          const mergedNotePositions = new Map<ScaleDegree, number>();
          if (existing.notePositions) {
            for (const [degree, pos] of existing.notePositions) {
              mergedNotePositions.set(degree, pos);
            }
          }
          if (overlay.notePositions) {
            for (const [degree, pos] of overlay.notePositions) {
              mergedNotePositions.set(degree, pos);
            }
          }
          
          combined.set(key, {
            ...overlay,
            chordDegrees: mergedChordDegrees,
            scaleDegrees: mergedScaleDegrees,
            notePositions: mergedNotePositions.size > 0 ? mergedNotePositions : undefined,
            type: overlay.type === 'root' || existing.type === 'root' ? 'root' : 'chord',
          });
        }
      } else {
        combined.set(key, overlay);
      }
    } else if (overlay.type === 'scale') {
      // For scale overlays, merge scale degrees if they exist
      if (existing) {
        // Merge scale degrees
        const mergedScaleDegrees = existing.scaleDegrees || overlay.scaleDegrees
          ? new Set<ScaleDegree>([
              ...(existing.scaleDegrees || []),
              ...(overlay.scaleDegrees || []),
            ])
          : undefined;
        
        // Preserve existing overlay type and merge scale degrees
        combined.set(key, {
          ...existing,
          scaleDegrees: mergedScaleDegrees,
        });
      } else {
        combined.set(key, overlay);
      }
    }
  }
  
  return combined;
}

