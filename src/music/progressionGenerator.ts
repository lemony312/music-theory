import type { Key, ScaleType, ChordType, NoteName, ChordQuality, Chord } from './types';
import { SeededPRNG } from './prng';
import { getTransitionRules, type ProgressionPreset, type ProgressionToggles } from './progressionRules';
import { getChordByDegree, generateSeventh, generateTriad } from './chords';
import { generateScale, getRelativeMinor } from './scales';
import { applyInterval } from './intervals';
import { getScaleDegree } from './degrees';
import { getHarmonyFunction } from './harmonyFunctions';

/**
 * Generated chord in a progression
 */
export type GeneratedChord = {
  id: string;
  roman: string;
  name: string;
  scaleDegrees: number[];
  notes: NoteName[];
  tags: string[];
  degree: number | null; // null for secondary dominants/borrowed chords that don't map to a single degree
  relatedDegree: number | null; // The degree this chord relates to (target for secondary dominants, parallel degree for borrowed)
  chord: Chord; // The actual chord object
};

/**
 * Explanation for a progression step or range
 */
export type Explanation = {
  stepIndex: number | [number, number]; // Single step or range
  ruleTag: string;
  humanText: string;
};

/**
 * Progression generation result
 */
export type ProgressionResult = {
  chords: GeneratedChord[];
  explanations: Explanation[];
};

/**
 * Options for progression generation
 */
export type ProgressionOptions = {
  key: Key;
  scaleType: ScaleType;
  length: number;
  preset: ProgressionPreset;
  toggles: ProgressionToggles;
  seed: string;
  chordType?: ChordType; // Default to 'triad'
};

/**
 * Generate a chord progression
 */
export function generateProgression(options: ProgressionOptions): ProgressionResult {
  const {
    key,
    scaleType,
    length,
    preset,
    toggles,
    seed,
    chordType = 'triad'
  } = options;

  const prng = new SeededPRNG(seed);
  const rules = getTransitionRules(preset, scaleType, toggles);
  const scale = generateScale(key.root, scaleType);
  const chords: GeneratedChord[] = [];
  const explanations: Explanation[] = [];

  let currentDegree: number | null = null;
  let lastTransitionDegree: number | null = null; // Track the degree we transitioned to

  for (let i = 0; i < length; i++) {
    // Get available transitions from current degree
    const availableRules = rules.filter(rule => rule.fromDegree === currentDegree);
    
    if (availableRules.length === 0) {
      // Fallback: go to tonic
      currentDegree = 1;
    } else {
      // Weighted random choice
      const chosenRule = prng.weightedChoice(
        availableRules.map(rule => ({
          value: rule,
          weight: rule.weight
        }))
      );
      currentDegree = chosenRule.toDegree;
    }

    // Find the rule that was used (for tags)
    const rule = availableRules.find(r => r.toDegree === currentDegree) || 
                 rules.find(r => r.fromDegree === currentDegree && r.toDegree === currentDegree);
    const tags = rule?.tags || [];
    
    // Track the degree we're transitioning to (for next iteration)
    lastTransitionDegree = currentDegree;
    
    let generatedChord: GeneratedChord;
    
    // Check for special chord types
    if (tags.includes('secondaryDominant') && toggles.secondaryDominants) {
      generatedChord = generateSecondaryDominant(
        currentDegree!,
        key,
        scaleType,
        chordType,
        i
      );
    } else if (tags.includes('borrowed') && toggles.borrowed && scaleType === 'major') {
      generatedChord = generateBorrowedChord(
        currentDegree!,
        key,
        chordType,
        i
      );
    } else {
      // Regular diatonic chord
      const chord = getChordByDegree(key, currentDegree!, chordType);
      const scaleDegrees = chord.notes
        .map(note => getScaleDegree(note, key))
        .filter((deg): deg is number => deg !== null);
      
      const roman = getRomanNumeral(currentDegree!, chord.quality, chordType, scaleType, tags);
      
      generatedChord = {
        id: `chord-${i}`,
        roman,
        name: formatChordName(chord.root, chord.quality, chordType),
        scaleDegrees,
        notes: chord.notes,
        tags: tags.length > 0 ? tags : ['diatonic'],
        degree: currentDegree,
        relatedDegree: currentDegree, // For diatonic chords, related degree is the same
        chord
      };
    }

    chords.push(generatedChord);

    // Update currentDegree for next iteration
    // For secondary dominants and borrowed chords, we still want to continue from the target degree
    // So currentDegree remains as the target degree
    currentDegree = lastTransitionDegree;

    // Generate explanation for this step
    if (i > 0) {
      const prevChord = chords[i - 1];
      const explanation = generateExplanation(
        prevChord,
        generatedChord,
        i,
        scaleType
      );
      if (explanation) {
        explanations.push(explanation);
      }
    }
  }

  return { chords, explanations };
}

/**
 * Generate a secondary dominant chord (V7/target)
 */
function generateSecondaryDominant(
  targetDegree: number,
  key: Key,
  scaleType: ScaleType,
  chordType: ChordType,
  index: number
): GeneratedChord {
  // Get the target chord's root
  const scale = generateScale(key.root, scaleType);
  const targetRoot = scale[targetDegree - 1];
  
  // Find the dominant of the target (V of target)
  // The dominant is a perfect 5th above the target
  const dominantRoot = applyInterval(targetRoot, 'perfect5');
  
  // Create a dominant 7th chord (major triad + minor 7th)
  const triad = generateTriad(dominantRoot, 'major');
  const seventh = applyInterval(dominantRoot, 'minor7');
  const chord: Chord = {
    root: dominantRoot,
    quality: 'major',
    type: 'seventh',
    notes: [...triad.notes, seventh]
  };

  // Calculate scale degrees relative to the original key
  const scaleDegrees = chord.notes
    .map(note => getScaleDegree(note, key))
    .filter((deg): deg is number => deg !== null);

  // Roman numeral: V7/target (e.g., V7/ii)
  const targetRoman = getRomanNumeral(targetDegree, 'major', 'triad', scaleType, []);
  const roman = `V7/${targetRoman}`;

  return {
    id: `chord-${index}`,
    roman,
    name: formatChordName(chord.root, chord.quality, 'seventh'),
    scaleDegrees,
    notes: chord.notes,
    tags: ['secondaryDominant', 'nonDiatonic'],
    degree: null, // Secondary dominants don't have a single degree in the key
    relatedDegree: targetDegree, // The degree this secondary dominant resolves to
    chord
  };
}

/**
 * Generate a borrowed chord from parallel minor
 */
function generateBorrowedChord(
  degree: number,
  key: Key,
  chordType: ChordType,
  index: number
): GeneratedChord {
  // Get the parallel minor key (same root, different scale)
  // Parallel minor of C major is C minor (not A minor, which is relative)
  const parallelMinorKey: Key = {
    root: key.root,
    scale: 'naturalMinor'
  };

  // Get the chord from parallel minor
  const chord = getChordByDegree(parallelMinorKey, degree, chordType);

  // Calculate scale degrees relative to the original major key
  const scaleDegrees = chord.notes
    .map(note => getScaleDegree(note, key))
    .filter((deg): deg is number => deg !== null);

  // Roman numeral with flat if needed
  let roman: string;
  if (degree === 6) {
    roman = 'bVI';
  } else if (degree === 7) {
    roman = 'bVII';
  } else if (degree === 4) {
    roman = 'iv'; // Lowercase for minor
  } else {
    roman = getRomanNumeral(degree, chord.quality, chordType, 'major', ['borrowed']);
  }

  // Add flat symbol if needed
  if (degree === 6 || degree === 7) {
    // Already handled in roman above
  }

  return {
    id: `chord-${index}`,
    roman,
    name: formatChordName(chord.root, chord.quality, chordType),
    scaleDegrees,
    notes: chord.notes,
    tags: ['borrowed', 'nonDiatonic'],
    degree: null, // Borrowed chords don't have a direct degree in the key
    relatedDegree: degree, // The parallel minor degree (4, 6, or 7) this corresponds to
    chord
  };
}

/**
 * Get Roman numeral for a degree
 */
function getRomanNumeral(
  degree: number,
  quality: ChordQuality,
  chordType: ChordType,
  scaleType: ScaleType,
  tags: string[]
): string {
  const isMajor = scaleType === 'major';
  const isMinor = quality === 'minor';
  const isDiminished = quality === 'diminished';

  let numeral: string;

  if (isMajor) {
    const numerals = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    numeral = numerals[degree - 1];
    
    // Handle borrowed chords
    if (tags.includes('borrowed')) {
      if (degree === 4 && isMinor) {
        numeral = 'iv';
      } else if (degree === 6) {
        numeral = 'bVI';
      } else if (degree === 7) {
        numeral = 'bVII';
      }
    }
  } else {
    const numerals = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
    numeral = numerals[degree - 1];
  }

  // Add 7th chord symbols
  if (chordType === 'seventh') {
    if (isMajor) {
      if (degree === 1) {
        numeral = numeral.replace('I', 'Imaj7');
      } else if (degree === 4) {
        numeral = numeral.replace('IV', 'IVmaj7');
      } else if (degree === 5) {
        numeral = numeral.replace('V', 'V7');
      } else if (degree === 7 && isDiminished) {
        // vii°7 (half-diminished 7th) - keep the ° symbol
        numeral = numeral + '7'; // 'vii°' + '7' = 'vii°7'
      } else {
        numeral = numeral.replace('°', '') + '7';
      }
    } else {
      if (degree === 3 || degree === 6 || degree === 7) {
        numeral = numeral + 'maj7';
      } else if (degree === 2 && isDiminished) {
        // ii°7 (half-diminished 7th) - keep the ° symbol
        numeral = numeral + '7'; // 'ii°' + '7' = 'ii°7'
      } else {
        numeral = numeral.replace('°', '') + '7';
      }
    }
  }

  return numeral;
}

/**
 * Format chord name (e.g., "Cmaj7", "Am", "G7")
 */
function formatChordName(
  root: NoteName,
  quality: ChordQuality,
  chordType: ChordType
): string {
  let name = root;
  
  if (quality === 'minor') {
    name += 'm';
  } else if (quality === 'diminished') {
    name += '°';
  } else if (quality === 'augmented') {
    name += '+';
  }

  if (chordType === 'seventh') {
    if (quality === 'diminished') {
      // Diminished 7th: B°7 (half-diminished would be Bø7, but we use °7 for simplicity)
      name += '7';
    } else if (quality === 'major') {
      // Check if it's a dominant 7th (major triad + minor 7th)
      // For now, we'll use '7' for dominant and 'maj7' for major 7th
      // This is a simplification - in practice, V7 is dominant, I^7 is major 7th
      name += '7';
    } else {
      // Minor or augmented 7th
      name += '7';
    }
  }

  return name;
}

/**
 * Generate explanation text for a transition
 */
function generateExplanation(
  fromChord: GeneratedChord,
  toChord: GeneratedChord,
  stepIndex: number,
  scaleType: ScaleType
): Explanation | null {
  const tags = toChord.tags;

  if (tags.includes('secondaryDominant')) {
    return {
      stepIndex,
      ruleTag: 'secondaryDominant',
      humanText: `A secondary dominant (${toChord.roman}) creates tension that resolves to the following chord, adding harmonic color and forward motion.`
    };
  }

  if (tags.includes('borrowed')) {
    return {
      stepIndex,
      ruleTag: 'borrowed',
      humanText: `The borrowed chord ${toChord.roman} (from the parallel minor) adds a darker, more introspective color to the progression.`
    };
  }

  if (tags.includes('deceptiveCadence')) {
    return {
      stepIndex,
      ruleTag: 'deceptiveCadence',
      humanText: `A deceptive cadence (${fromChord.roman} → ${toChord.roman}) creates surprise by avoiding the expected resolution to the tonic.`
    };
  }

  // Check for strong cadence
  if (fromChord.degree === 5 && toChord.degree === 1) {
    return {
      stepIndex,
      ruleTag: 'authenticCadence',
      humanText: `A strong authentic cadence (${fromChord.roman} → ${toChord.roman}) provides a satisfying resolution and sense of completion.`
    };
  }

  // Check for predominant -> dominant
  const fromFunc = fromChord.degree ? getHarmonyFunction(fromChord.degree, scaleType) : null;
  const toFunc = toChord.degree ? getHarmonyFunction(toChord.degree, scaleType) : null;

  if (fromFunc === 'predominant' && toFunc === 'dominant') {
    return {
      stepIndex,
      ruleTag: 'predominantDominant',
      humanText: `The progression moves from predominant (${fromChord.roman}) to dominant (${toChord.roman}), building tension before resolution.`
    };
  }

  return null;
}

