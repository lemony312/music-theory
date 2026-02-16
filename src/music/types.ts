/**
 * Core type definitions for music theory
 */

export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export type Note = {
  name: NoteName;
  octave: number;
};

export type Interval = 
  | 'unison' 
  | 'minor2' 
  | 'major2' 
  | 'minor3' 
  | 'major3' 
  | 'perfect4' 
  | 'tritone' 
  | 'perfect5' 
  | 'minor6' 
  | 'major6' 
  | 'minor7' 
  | 'major7' 
  | 'octave';

export type ScaleType = 'major' | 'naturalMinor' | 'harmonicMinor' | 'melodicMinor';

export type Mode = 
  | 'ionian'    // 1 - Major
  | 'dorian'    // 2
  | 'phrygian'  // 3
  | 'lydian'    // 4
  | 'mixolydian' // 5
  | 'aeolian'   // 6 - Natural Minor
  | 'locrian';  // 7

export type ChordQuality = 'major' | 'minor' | 'diminished' | 'augmented';
export type ChordType = 'triad' | 'seventh';

export type Chord = {
  root: NoteName;
  quality: ChordQuality;
  type: ChordType;
  notes: NoteName[];
};

export type Tuning = {
  strings: NoteName[];
  name: string;
};

export type FretboardPosition = {
  string: number; // 0-indexed, 0 = lowest string
  fret: number;
};

export type FretboardNote = {
  position: FretboardPosition;
  note: NoteName;
};

export type ScaleDegree = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Key = {
  root: NoteName;
  scale: ScaleType;
};



