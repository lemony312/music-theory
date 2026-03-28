/**
 * Color scheme for scale degrees 1-7.
 * Single source of truth for degree-based coloring across all UI components.
 * Each scale degree gets a distinct base color, with gradient variations for chord notes.
 * Gradient levels: 0=root (darkest), 1=3rd, 2=5th, 3=7th (lightest).
 */

import type { ScaleDegree } from '@/music/types';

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
