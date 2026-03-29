/**
 * Core type definitions for music theory
 */

export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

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
export type ChordType = 'triad' | 'seventh' | 'ninth' | 'eleventh' | 'thirteenth' | 'sixth' | 'sus2' | 'sus4' | 'add9' | 'altered';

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

/** Per-string: 'x' = mute, 0 = open, 1+ = fret. Low E (string 0) to high E (string 5). */
export type ChordShapeString = 'x' | 0 | number;

/** Style hint for chord shape: pop/rock (open, CAGED) vs jazz (movable 4-note voicings). */
export type ChordShapeStyle = 'pop' | 'jazz';

export type ChordShape = {
  /** One per string, low E to high E */
  strings: [ChordShapeString, ChordShapeString, ChordShapeString, ChordShapeString, ChordShapeString, ChordShapeString];
  /** If set, diagram shows from this fret (e.g. 5 for "fr. 5") */
  startFret?: number;
  /** Which string has the root (0–5) for styling */
  rootString?: number;
  /** Human label for this variant, e.g. "Root on 6th" */
  variantLabel?: string;
  /** Optional: pop (open/barre) vs jazz (movable voicing) for grouping/badges */
  style?: ChordShapeStyle;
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



