import type { Key, ScaleType, ChordType, NoteName, ChordQuality, Chord } from './types';
import { SeededPRNG } from './prng';
import { getTransitionRules, type ProgressionPreset, type ProgressionToggles } from './progressionRules';
import { getChordByDegree, generateSeventh, generateTriad } from './chords';
import { generateScale, getRelativeMinor } from './scales';
import { applyInterval } from './intervals';
import { getScaleDegree } from './degrees';
import { getHarmonyFunction } from './harmonyFunctions';
import { getDegreeLabel } from './notation';
import { getNoteIndex } from './notes';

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
      
      const roman = getDegreeLabel(currentDegree!, { quality: chord.quality, chordType, scaleType, borrowed: tags.includes('borrowed') });
      
      generatedChord = {
        id: `chord-${i}`,
        roman,
        name: formatChordName(chord.root, chord.quality, chordType, chord),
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
  const targetRoman = getDegreeLabel(targetDegree, { forScale: true, scaleType });
  const roman = `V7/${targetRoman}`;

  return {
    id: `chord-${index}`,
    roman,
    name: formatChordName(chord.root, chord.quality, 'seventh', chord),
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

  // Roman numeral with flat if needed (bVI, bVII, iv)
  const roman = getDegreeLabel(degree, { quality: chord.quality, chordType, scaleType: 'major', borrowed: true });

  return {
    id: `chord-${index}`,
    roman,
    name: formatChordName(chord.root, chord.quality, chordType, chord),
    scaleDegrees,
    notes: chord.notes,
    tags: ['borrowed', 'nonDiatonic'],
    degree: null, // Borrowed chords don't have a direct degree in the key
    relatedDegree: degree, // The parallel minor degree (4, 6, or 7) this corresponds to
    chord
  };
}

/**
 * Format chord name (e.g., "Cmaj7", "Am", "G7")
 * When a full Chord is provided, inspects the 7th interval to distinguish
 * major 7th (Cmaj7) from dominant 7th (C7).
 */
function formatChordName(
  root: NoteName,
  quality: ChordQuality,
  chordType: ChordType,
  chord?: Chord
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
    if (quality === 'major' && chord && chord.notes.length === 4) {
      // Distinguish dominant 7th (major triad + minor 7th) from major 7th (major triad + major 7th)
      const rootIdx = getNoteIndex(root);
      const seventhIdx = getNoteIndex(chord.notes[3]);
      const interval = ((seventhIdx - rootIdx) % 12 + 12) % 12;
      if (interval === 10) {
        // Minor 7th = dominant 7th (e.g., G7)
        name += '7';
      } else {
        // Major 7th (e.g., Cmaj7)
        name += 'maj7';
      }
    } else {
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

