import type { ScaleType } from './types';
import { getHarmonyFunction } from './harmonyFunctions';

/**
 * Progression preset types
 */
export type ProgressionPreset = 
  | 'tensionRelease'
  | 'sadIntrospective'
  | 'brightPop'
  | 'jazzy';

/**
 * Toggle options for progression generation
 */
export type ProgressionToggles = {
  secondaryDominants: boolean;
  borrowed: boolean; // Parallel minor borrowed chords
  deceptiveCadence: boolean;
};

/**
 * Transition rule with weight
 */
export type TransitionRule = {
  fromDegree: number | null; // null means start of progression
  toDegree: number;
  weight: number;
  tags?: string[];
};

/**
 * Get transition rules for a preset
 */
export function getTransitionRules(
  preset: ProgressionPreset,
  scaleType: ScaleType,
  toggles: ProgressionToggles
): TransitionRule[] {
  const rules: TransitionRule[] = [];

  // Base diatonic transitions
  const baseRules = getBaseTransitionRules(scaleType);
  rules.push(...baseRules);

  // Preset-specific weight adjustments
  applyPresetWeights(rules, preset, scaleType);

  // Add secondary dominants if enabled
  if (toggles.secondaryDominants && scaleType === 'major') {
    rules.push(...getSecondaryDominantRules(scaleType));
  }

  // Add borrowed chords if enabled (only for major keys)
  if (toggles.borrowed && scaleType === 'major') {
    rules.push(...getBorrowedChordRules());
  }

  // Add deceptive cadence if enabled
  if (toggles.deceptiveCadence) {
    rules.push(...getDeceptiveCadenceRules(scaleType));
  }

  return rules;
}

/**
 * Base transition rules following common voice leading
 */
function getBaseTransitionRules(scaleType: ScaleType): TransitionRule[] {
  const rules: TransitionRule[] = [];

  if (scaleType === 'major') {
    // Common progressions in major
    // I can go to many places
    rules.push({ fromDegree: 1, toDegree: 2, weight: 1.0 });
    rules.push({ fromDegree: 1, toDegree: 4, weight: 1.0 });
    rules.push({ fromDegree: 1, toDegree: 5, weight: 1.2 });
    rules.push({ fromDegree: 1, toDegree: 6, weight: 0.8 });

    // ii -> V (strong)
    rules.push({ fromDegree: 2, toDegree: 5, weight: 1.5 });
    rules.push({ fromDegree: 2, toDegree: 6, weight: 0.6 });

    // iii -> vi or IV
    rules.push({ fromDegree: 3, toDegree: 6, weight: 1.0 });
    rules.push({ fromDegree: 3, toDegree: 4, weight: 0.8 });

    // IV -> V or I
    rules.push({ fromDegree: 4, toDegree: 5, weight: 1.3 });
    rules.push({ fromDegree: 4, toDegree: 1, weight: 1.0 });
    rules.push({ fromDegree: 4, toDegree: 2, weight: 0.7 });

    // V -> I (strongest)
    rules.push({ fromDegree: 5, toDegree: 1, weight: 2.0 });
    rules.push({ fromDegree: 5, toDegree: 6, weight: 0.5 }); // Deceptive cadence base

    // vi -> IV or ii or V
    rules.push({ fromDegree: 6, toDegree: 4, weight: 1.0 });
    rules.push({ fromDegree: 6, toDegree: 2, weight: 0.9 });
    rules.push({ fromDegree: 6, toDegree: 5, weight: 0.8 });

    // vii° -> I
    rules.push({ fromDegree: 7, toDegree: 1, weight: 1.2 });

    // Starting chords
    rules.push({ fromDegree: null, toDegree: 1, weight: 1.5 });
    rules.push({ fromDegree: null, toDegree: 4, weight: 0.8 });
    rules.push({ fromDegree: null, toDegree: 6, weight: 0.7 });
  } else {
    // Natural minor progressions
    rules.push({ fromDegree: 1, toDegree: 4, weight: 1.0 });
    rules.push({ fromDegree: 1, toDegree: 5, weight: 0.8 });
    rules.push({ fromDegree: 1, toDegree: 7, weight: 0.7 });

    rules.push({ fromDegree: 4, toDegree: 1, weight: 1.2 });
    rules.push({ fromDegree: 4, toDegree: 5, weight: 1.0 });
    rules.push({ fromDegree: 4, toDegree: 7, weight: 0.9 });

    rules.push({ fromDegree: 5, toDegree: 1, weight: 1.5 });
    rules.push({ fromDegree: 7, toDegree: 1, weight: 1.3 });

    rules.push({ fromDegree: null, toDegree: 1, weight: 1.5 });
    rules.push({ fromDegree: null, toDegree: 4, weight: 0.8 });
  }

  return rules;
}

/**
 * Apply preset-specific weight adjustments
 */
function applyPresetWeights(
  rules: TransitionRule[],
  preset: ProgressionPreset,
  scaleType: ScaleType
): void {
  switch (preset) {
    case 'tensionRelease':
      // Emphasize V -> I, ii -> V
      rules.forEach(rule => {
        if (rule.fromDegree === 5 && rule.toDegree === 1) {
          rule.weight *= 1.5;
        }
        if (rule.fromDegree === 2 && rule.toDegree === 5) {
          rule.weight *= 1.3;
        }
        if (rule.fromDegree === 4 && rule.toDegree === 5) {
          rule.weight *= 1.2;
        }
      });
      break;

    case 'sadIntrospective':
      // Prefer minor chords, avoid strong cadences
      rules.forEach(rule => {
        if (rule.toDegree === 6 || rule.toDegree === 2 || rule.toDegree === 3) {
          rule.weight *= 1.3;
        }
        if (rule.fromDegree === 5 && rule.toDegree === 1) {
          rule.weight *= 0.5; // Less strong cadences
        }
        if (rule.toDegree === 1) {
          rule.weight *= 0.7; // Less frequent tonic
        }
      });
      break;

    case 'brightPop':
      // Prefer I, IV, V progressions, major chords
      rules.forEach(rule => {
        if (rule.toDegree === 1 || rule.toDegree === 4 || rule.toDegree === 5) {
          rule.weight *= 1.2;
        }
        if (rule.toDegree === 6 || rule.toDegree === 2) {
          rule.weight *= 0.7;
        }
      });
      break;

    case 'jazzy':
      // More complex progressions, secondary dominants preferred
      rules.forEach(rule => {
        if (rule.toDegree === 2 || rule.toDegree === 3 || rule.toDegree === 6) {
          rule.weight *= 1.1; // More movement to minor chords
        }
      });
      break;
  }
}

/**
 * Get secondary dominant rules (V7/target)
 * Secondary dominants resolve to their target chord
 */
function getSecondaryDominantRules(scaleType: ScaleType): TransitionRule[] {
  if (scaleType !== 'major') return [];

  const rules: TransitionRule[] = [];
  
  // V7/ii -> ii
  rules.push({
    fromDegree: null, // Can start with secondary dominant
    toDegree: 2,
    weight: 0.3,
    tags: ['secondaryDominant']
  });

  // V7/iii -> iii
  rules.push({
    fromDegree: null,
    toDegree: 3,
    weight: 0.2,
    tags: ['secondaryDominant']
  });

  // V7/IV -> IV
  rules.push({
    fromDegree: null,
    toDegree: 4,
    weight: 0.4,
    tags: ['secondaryDominant']
  });

  // V7/V -> V (common)
  rules.push({
    fromDegree: null,
    toDegree: 5,
    weight: 0.5,
    tags: ['secondaryDominant']
  });

  // V7/vi -> vi
  rules.push({
    fromDegree: null,
    toDegree: 6,
    weight: 0.3,
    tags: ['secondaryDominant']
  });

  // Can also come after other chords
  [1, 2, 4, 5, 6].forEach(from => {
    [2, 3, 4, 5, 6].forEach(to => {
      if (from !== to) {
        rules.push({
          fromDegree: from,
          toDegree: to,
          weight: 0.2,
          tags: ['secondaryDominant']
        });
      }
    });
  });

  return rules;
}

/**
 * Get borrowed chord rules (from parallel minor in major keys)
 * iv, bVII, bVI in major keys
 */
function getBorrowedChordRules(): TransitionRule[] {
  const rules: TransitionRule[] = [];

  // iv (borrowed from parallel minor) - degree 4 but minor quality
  // This will be handled in the generator by checking the tag
  rules.push({
    fromDegree: 1,
    toDegree: 4,
    weight: 0.3,
    tags: ['borrowed']
  });
  rules.push({
    fromDegree: 4,
    toDegree: 1,
    weight: 0.4,
    tags: ['borrowed']
  });

  // bVII (flat 7, borrowed) - degree 7 but major quality
  rules.push({
    fromDegree: 1,
    toDegree: 7,
    weight: 0.3,
    tags: ['borrowed']
  });
  rules.push({
    fromDegree: 4,
    toDegree: 7,
    weight: 0.4,
    tags: ['borrowed']
  });
  rules.push({
    fromDegree: 7,
    toDegree: 1,
    weight: 0.5,
    tags: ['borrowed']
  });

  // bVI (flat 6, borrowed) - degree 6 but major quality
  rules.push({
    fromDegree: 1,
    toDegree: 6,
    weight: 0.3,
    tags: ['borrowed']
  });
  rules.push({
    fromDegree: 4,
    toDegree: 6,
    weight: 0.3,
    tags: ['borrowed']
  });
  rules.push({
    fromDegree: 6,
    toDegree: 1,
    weight: 0.4,
    tags: ['borrowed']
  });

  return rules;
}

/**
 * Get deceptive cadence rules (V -> vi instead of V -> I)
 */
function getDeceptiveCadenceRules(scaleType: ScaleType): TransitionRule[] {
  const rules: TransitionRule[] = [];

  if (scaleType === 'major') {
    // V -> vi (deceptive cadence)
    rules.push({
      fromDegree: 5,
      toDegree: 6,
      weight: 0.6,
      tags: ['deceptiveCadence']
    });
  } else {
    // In minor: v -> VI
    rules.push({
      fromDegree: 5,
      toDegree: 6,
      weight: 0.6,
      tags: ['deceptiveCadence']
    });
  }

  return rules;
}



