import { describe, it, expect } from 'vitest';
import {
  getNoteIndex,
  getNoteFromIndex,
  transposeNote,
  getIntervalSemitones,
  areNotesEqual,
} from '../notes';
import type { NoteName } from '../types';

describe('getNoteIndex', () => {
  const expectedMapping: [NoteName, number][] = [
    ['C', 0],
    ['C#', 1],
    ['D', 2],
    ['D#', 3],
    ['E', 4],
    ['F', 5],
    ['F#', 6],
    ['G', 7],
    ['G#', 8],
    ['A', 9],
    ['A#', 10],
    ['B', 11],
  ];

  it.each(expectedMapping)('maps %s to index %i', (note, expectedIndex) => {
    expect(getNoteIndex(note)).toBe(expectedIndex);
  });
});

describe('getNoteFromIndex', () => {
  const expectedMapping: [number, NoteName][] = [
    [0, 'C'],
    [1, 'C#'],
    [2, 'D'],
    [3, 'D#'],
    [4, 'E'],
    [5, 'F'],
    [6, 'F#'],
    [7, 'G'],
    [8, 'G#'],
    [9, 'A'],
    [10, 'A#'],
    [11, 'B'],
  ];

  it.each(expectedMapping)('maps index %i to %s', (index, expectedNote) => {
    expect(getNoteFromIndex(index)).toBe(expectedNote);
  });

  it('wraps indices greater than 11', () => {
    expect(getNoteFromIndex(12)).toBe('C');
    expect(getNoteFromIndex(13)).toBe('C#');
    expect(getNoteFromIndex(23)).toBe('B');
    expect(getNoteFromIndex(24)).toBe('C');
  });

  it('handles negative indices with wrap-around', () => {
    expect(getNoteFromIndex(-1)).toBe('B');
    expect(getNoteFromIndex(-2)).toBe('A#');
    expect(getNoteFromIndex(-12)).toBe('C');
    expect(getNoteFromIndex(-13)).toBe('B');
  });
});

describe('transposeNote', () => {
  it('transposes up by positive semitones', () => {
    expect(transposeNote('C', 4)).toBe('E');
    expect(transposeNote('C', 7)).toBe('G');
    expect(transposeNote('A', 3)).toBe('C');
  });

  it('transposes down by negative semitones', () => {
    expect(transposeNote('E', -4)).toBe('C');
    expect(transposeNote('G', -7)).toBe('C');
    expect(transposeNote('D', -2)).toBe('C');
  });

  it('wraps B + 1 semitone to C', () => {
    expect(transposeNote('B', 1)).toBe('C');
  });

  it('wraps C - 1 semitone to B', () => {
    expect(transposeNote('C', -1)).toBe('B');
  });

  it('returns the same note when transposing by 0 semitones', () => {
    expect(transposeNote('C', 0)).toBe('C');
    expect(transposeNote('F#', 0)).toBe('F#');
    expect(transposeNote('B', 0)).toBe('B');
  });

  it('returns the same note when transposing by 12 semitones (full octave)', () => {
    expect(transposeNote('C', 12)).toBe('C');
    expect(transposeNote('G#', 12)).toBe('G#');
  });

  it('handles large transpositions', () => {
    expect(transposeNote('C', 25)).toBe('C#');
    expect(transposeNote('C', -25)).toBe('B');
  });
});

describe('getIntervalSemitones', () => {
  it('returns 7 semitones from C to G', () => {
    expect(getIntervalSemitones('C', 'G')).toBe(7);
  });

  it('returns 5 semitones from G to C (ascending)', () => {
    expect(getIntervalSemitones('G', 'C')).toBe(5);
  });

  it('returns 0 for the same note', () => {
    expect(getIntervalSemitones('C', 'C')).toBe(0);
    expect(getIntervalSemitones('F#', 'F#')).toBe(0);
  });

  it('satisfies symmetry: interval(A,B) + interval(B,A) = 12 for different notes', () => {
    const pairs: [NoteName, NoteName][] = [
      ['C', 'E'],
      ['D', 'A'],
      ['F#', 'B'],
      ['G#', 'D#'],
    ];
    for (const [a, b] of pairs) {
      expect(getIntervalSemitones(a, b) + getIntervalSemitones(b, a)).toBe(12);
    }
  });

  it('computes correct intervals for all chromatic neighbors', () => {
    expect(getIntervalSemitones('C', 'C#')).toBe(1);
    expect(getIntervalSemitones('E', 'F')).toBe(1);
    expect(getIntervalSemitones('B', 'C')).toBe(1);
  });
});

describe('areNotesEqual', () => {
  it('returns true for the same note', () => {
    expect(areNotesEqual('C', 'C')).toBe(true);
    expect(areNotesEqual('F#', 'F#')).toBe(true);
    expect(areNotesEqual('B', 'B')).toBe(true);
  });

  it('returns false for different notes', () => {
    expect(areNotesEqual('C', 'D')).toBe(false);
    expect(areNotesEqual('E', 'F')).toBe(false);
    expect(areNotesEqual('A', 'A#')).toBe(false);
  });
});
