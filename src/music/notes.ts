import type { NoteName } from './types';

/**
 * Pure functions for note manipulation
 */

const NOTE_ORDER: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Get the semitone index of a note (0-11)
 */
export function getNoteIndex(note: NoteName): number {
  return NOTE_ORDER.indexOf(note);
}

/**
 * Get a note name from its semitone index (0-11)
 */
export function getNoteFromIndex(index: number): NoteName {
  const normalizedIndex = ((index % 12) + 12) % 12;
  return NOTE_ORDER[normalizedIndex];
}

/**
 * Transpose a note by a given number of semitones
 */
export function transposeNote(note: NoteName, semitones: number): NoteName {
  const currentIndex = getNoteIndex(note);
  const newIndex = currentIndex + semitones;
  return getNoteFromIndex(newIndex);
}

/**
 * Get the interval in semitones between two notes
 */
export function getIntervalSemitones(from: NoteName, to: NoteName): number {
  const fromIndex = getNoteIndex(from);
  const toIndex = getNoteIndex(to);
  return ((toIndex - fromIndex) % 12 + 12) % 12;
}

/**
 * Check if two notes are enharmonically equivalent
 */
export function areNotesEqual(note1: NoteName, note2: NoteName): boolean {
  return getNoteIndex(note1) === getNoteIndex(note2);
}



