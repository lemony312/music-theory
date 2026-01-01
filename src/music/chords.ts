import type { NoteName, Chord, ChordQuality, ChordType, Key, ScaleType } from './types';
import { generateScale, getRelativeMinor, getRelativeMajor } from './scales';
import { applyInterval } from './intervals';
import { getScaleDegree } from './degrees';

/**
 * Pure functions for chord generation
 */

// Chord quality intervals for triads
const TRIAD_INTERVALS: Record<ChordQuality, { third: 'major3' | 'minor3'; fifth: 'perfect5' | 'tritone' | 'minor6' }> = {
  major: { third: 'major3', fifth: 'perfect5' },
  minor: { third: 'minor3', fifth: 'perfect5' },
  diminished: { third: 'minor3', fifth: 'tritone' }, // diminished 5th = tritone
  augmented: { third: 'major3', fifth: 'minor6' }, // augmented 5th = minor 6th
};

// Seventh chord intervals
const SEVENTH_INTERVALS: Record<ChordQuality, 'minor7' | 'major7'> = {
  major: 'major7',
  minor: 'minor7',
  diminished: 'minor7',
  augmented: 'major7',
};

/**
 * Generate a triad chord
 */
export function generateTriad(root: NoteName, quality: ChordQuality): Chord {
  const intervals = TRIAD_INTERVALS[quality];
  const third = applyInterval(root, intervals.third);
  const fifth = applyInterval(root, intervals.fifth);
  
  return {
    root,
    quality,
    type: 'triad',
    notes: [root, third, fifth],
  };
}

/**
 * Generate a seventh chord
 */
export function generateSeventh(root: NoteName, quality: ChordQuality): Chord {
  const triad = generateTriad(root, quality);
  const seventhInterval = SEVENTH_INTERVALS[quality];
  const seventh = applyInterval(root, seventhInterval);
  
  return {
    root,
    quality,
    type: 'seventh',
    notes: [...triad.notes, seventh],
  };
}

/**
 * Generate a chord based on type
 */
export function generateChord(root: NoteName, quality: ChordQuality, type: ChordType): Chord {
  return type === 'triad' ? generateTriad(root, quality) : generateSeventh(root, quality);
}

/**
 * Get diatonic chord quality for a scale degree in a major key
 */
export function getDiatonicTriadQuality(degree: number, scaleType: ScaleType): ChordQuality {
  if (scaleType === 'major') {
    // Major scale: I, IV, V are major; ii, iii, vi are minor; vii° is diminished
    const qualities: ChordQuality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
    return qualities[degree - 1];
  } else {
    // Natural minor scale: i, iv, v are minor; III, VI, VII are major; ii° is diminished
    const qualities: ChordQuality[] = ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'];
    return qualities[degree - 1];
  }
}

/**
 * Get diatonic seventh chord quality for a scale degree in a major key
 */
export function getDiatonicSeventhQuality(degree: number, scaleType: ScaleType): ChordQuality {
  if (scaleType === 'major') {
    // Major scale sevenths: I^7, ii7, iii7, IV^7, V7, vi7, vii°7
    const qualities: ChordQuality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
    return qualities[degree - 1];
  } else {
    // Natural minor scale sevenths
    const qualities: ChordQuality[] = ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'];
    return qualities[degree - 1];
  }
}

/**
 * Generate all diatonic triads for a key
 */
export function generateDiatonicTriads(key: Key): Chord[] {
  const scale = generateScale(key.root, key.scale);
  const chords: Chord[] = [];
  
  for (let i = 0; i < 7; i++) {
    const root = scale[i];
    const degree = i + 1;
    const quality = getDiatonicTriadQuality(degree, key.scale);
    chords.push(generateTriad(root, quality));
  }
  
  return chords;
}

/**
 * Generate all diatonic seventh chords for a key
 */
export function generateDiatonicSevenths(key: Key): Chord[] {
  const scale = generateScale(key.root, key.scale);
  const chords: Chord[] = [];
  
  for (let i = 0; i < 7; i++) {
    const root = scale[i];
    const degree = i + 1;
    const quality = getDiatonicSeventhQuality(degree, key.scale);
    chords.push(generateSeventh(root, quality));
  }
  
  return chords;
}

/**
 * Get chord by degree in a key
 */
export function getChordByDegree(key: Key, degree: number, chordType: ChordType): Chord {
  const scale = generateScale(key.root, key.scale);
  const root = scale[degree - 1];
  
  if (chordType === 'triad') {
    const quality = getDiatonicTriadQuality(degree, key.scale);
    return generateTriad(root, quality);
  } else {
    // For 7th chords, check if it's a dominant 7th (V7 in major, VII7 in natural minor)
    const isDominant7th = (key.scale === 'major' && degree === 5) || 
                          (key.scale === 'naturalMinor' && degree === 7);
    
    if (isDominant7th) {
      // Dominant 7th: major triad + minor 7th
      const triad = generateTriad(root, 'major');
      const seventh = applyInterval(root, 'minor7');
      return {
        root,
        quality: 'major', // Still major quality for the triad
        type: 'seventh',
        notes: [...triad.notes, seventh],
      };
    } else {
      const quality = getDiatonicSeventhQuality(degree, key.scale);
      return generateSeventh(root, quality);
    }
  }
}

/**
 * Get the scale degrees that compose a chord in a key
 */
export function getChordDegrees(chord: Chord, key: Key): (number | null)[] {
  return chord.notes.map(note => getScaleDegree(note, key));
}

/**
 * Diatonic chord with Roman numeral and scale degrees
 */
export type DiatonicChord = {
  romanNumeral: string;
  scaleDegrees: number[];
  notes: NoteName[];
  root: NoteName;
  quality: ChordQuality;
  type: ChordType;
};

/**
 * Get Roman numeral for a scale degree
 */
function getRomanNumeral(degree: number, quality: ChordQuality, type: ChordType, scaleType: ScaleType): string {
  const isMajor = scaleType === 'major';
  const numerals = isMajor 
    ? ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
    : ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
  
  let numeral = numerals[degree - 1];
  
  if (type === 'seventh') {
    // Add 7th chord symbols
    if (isMajor) {
      const seventhSymbols = ['maj7', '7', '7', 'maj7', '7', '7', 'ø7'];
      numeral = numeral.replace('°', '') + seventhSymbols[degree - 1];
    } else {
      const seventhSymbols = ['7', 'ø7', 'maj7', '7', '7', 'maj7', '7'];
      numeral = numeral.replace('°', '') + seventhSymbols[degree - 1];
    }
  }
  
  return numeral;
}

/**
 * Get diatonic chords for a key
 */
export function getDiatonicChords(key: Key, scaleType: ScaleType, chordSet: ChordType): DiatonicChord[] {
  // Determine the root for the scale pattern
  // If requesting natural minor from a major key, use relative minor
  // If requesting major from a minor key, use relative major
  let scaleRoot = key.root;
  if (key.scale === 'major' && scaleType === 'naturalMinor') {
    scaleRoot = getRelativeMinor(key.root);
  } else if (key.scale === 'naturalMinor' && scaleType === 'major') {
    scaleRoot = getRelativeMajor(key.root);
  }
  
  const scale = generateScale(scaleRoot, scaleType);
  const chords: DiatonicChord[] = [];
  
  for (let i = 0; i < 7; i++) {
    const root = scale[i];
    const degree = i + 1;
    const triadQuality = getDiatonicTriadQuality(degree, scaleType);
    
    let chord: Chord;
    if (chordSet === 'triad') {
      chord = generateTriad(root, triadQuality);
    } else {
      // For 7th chords, check if it's a dominant 7th (V7 in major, VII7 in natural minor)
      const isDominant7th = (scaleType === 'major' && degree === 5) || 
                            (scaleType === 'naturalMinor' && degree === 7);
      
      if (isDominant7th) {
        // Dominant 7th: major triad + minor 7th
        const triad = generateTriad(root, 'major');
        const seventh = applyInterval(root, 'minor7');
        chord = {
          root,
          quality: 'major', // Still major quality for the triad
          type: 'seventh',
          notes: [...triad.notes, seventh],
        };
      } else {
        const quality = getDiatonicSeventhQuality(degree, scaleType);
        chord = generateSeventh(root, quality);
      }
    }
    
    // Get scale degrees for each note in the chord relative to the key's scale
    // Always use the original key's scale for degree calculation
    const keyForDegrees: Key = {
      root: key.root,
      scale: key.scale,
    };
    const scaleDegrees = chord.notes
      .map(note => {
        const degree = getScaleDegree(note, keyForDegrees);
        return degree;
      })
      .filter((deg): deg is number => deg !== null);
    
    const romanNumeral = getRomanNumeral(degree, chord.quality, chordSet, scaleType);
    
    chords.push({
      romanNumeral,
      scaleDegrees,
      notes: chord.notes,
      root: chord.root,
      quality: chord.quality,
      type: chord.type,
    });
  }
  
  return chords;
}

