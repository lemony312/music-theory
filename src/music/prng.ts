/**
 * Seeded PRNG for deterministic randomness
 * Uses mulberry32 algorithm for fast, good-quality randomness
 */

/**
 * Hash a string to a 32-bit integer
 */
export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash >>> 0; // Ensure unsigned
}

/**
 * Mulberry32 PRNG - fast, good quality
 */
export class SeededPRNG {
  private state: number;

  constructor(seed: number | string) {
    if (typeof seed === 'string') {
      this.state = hashString(seed);
    } else {
      this.state = seed >>> 0; // Ensure unsigned
    }
  }

  /**
   * Generate next random number in range [0, 1)
   */
  next(): number {
    let t = this.state += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

  /**
   * Generate random integer in range [min, max] (inclusive)
   */
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /**
   * Choose a random element from an array using weighted probabilities
   */
  weightedChoice<T>(choices: Array<{ value: T; weight: number }>): T {
    const totalWeight = choices.reduce((sum, choice) => sum + choice.weight, 0);
    let random = this.next() * totalWeight;
    
    for (const choice of choices) {
      random -= choice.weight;
      if (random <= 0) {
        return choice.value;
      }
    }
    
    // Fallback (shouldn't happen)
    return choices[choices.length - 1].value;
  }
}



