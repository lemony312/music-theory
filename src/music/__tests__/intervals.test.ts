import { describe, it, expect } from 'vitest';
import {
  getIntervalSemitones,
  applyInterval,
  getIntervalFromSemitones,
} from '../intervals';
import type { Interval, NoteName } from '../types';

describe('getIntervalSemitones', () => {
  const allIntervals: [Interval, number][] = [
    ['unison', 0],
    ['minor2', 1],
    ['major2', 2],
    ['minor3', 3],
    ['major3', 4],
    ['perfect4', 5],
    ['tritone', 6],
    ['perfect5', 7],
    ['minor6', 8],
    ['major6', 9],
    ['minor7', 10],
    ['major7', 11],
    ['octave', 12],
  ];

  it.each(allIntervals)('%s maps to %i semitones', (interval, expectedSemitones) => {
    expect(getIntervalSemitones(interval)).toBe(expectedSemitones);
  });
});

describe('applyInterval', () => {
  describe('from C', () => {
    const cases: [Interval, NoteName][] = [
      ['unison', 'C'],
      ['minor2', 'C#'],
      ['major2', 'D'],
      ['minor3', 'D#'],
      ['major3', 'E'],
      ['perfect4', 'F'],
      ['tritone', 'F#'],
      ['perfect5', 'G'],
      ['minor6', 'G#'],
      ['major6', 'A'],
      ['minor7', 'A#'],
      ['major7', 'B'],
      ['octave', 'C'],
    ];

    it.each(cases)('C + %s = %s', (interval, expected) => {
      expect(applyInterval('C', interval)).toBe(expected);
    });
  });

  describe('from E', () => {
    it('E + major3 = G#', () => {
      expect(applyInterval('E', 'major3')).toBe('G#');
    });

    it('E + perfect5 = B', () => {
      expect(applyInterval('E', 'perfect5')).toBe('B');
    });

    it('E + minor3 = G', () => {
      expect(applyInterval('E', 'minor3')).toBe('G');
    });
  });

  describe('from G#', () => {
    it('G# + major3 = C', () => {
      expect(applyInterval('G#', 'major3')).toBe('C');
    });

    it('G# + perfect5 = D#', () => {
      expect(applyInterval('G#', 'perfect5')).toBe('D#');
    });

    it('G# + minor2 = A', () => {
      expect(applyInterval('G#', 'minor2')).toBe('A');
    });
  });

  describe('from B (wrap-around)', () => {
    it('B + minor2 = C', () => {
      expect(applyInterval('B', 'minor2')).toBe('C');
    });

    it('B + major3 = D#', () => {
      expect(applyInterval('B', 'major3')).toBe('D#');
    });

    it('B + major2 = C#', () => {
      expect(applyInterval('B', 'major2')).toBe('C#');
    });

    it('B + perfect5 = F#', () => {
      expect(applyInterval('B', 'perfect5')).toBe('F#');
    });

    it('B + octave = B', () => {
      expect(applyInterval('B', 'octave')).toBe('B');
    });
  });
});

describe('getIntervalFromSemitones', () => {
  const roundTrip: [number, Interval][] = [
    [0, 'unison'],
    [1, 'minor2'],
    [2, 'major2'],
    [3, 'minor3'],
    [4, 'major3'],
    [5, 'perfect4'],
    [6, 'tritone'],
    [7, 'perfect5'],
    [8, 'minor6'],
    [9, 'major6'],
    [10, 'minor7'],
    [11, 'major7'],
  ];

  it.each(roundTrip)('%i semitones maps to %s', (semitones, expectedInterval) => {
    expect(getIntervalFromSemitones(semitones)).toBe(expectedInterval);
  });

  it('maps 12 semitones to unison (normalizes via mod 12)', () => {
    // The implementation normalizes 12 % 12 = 0, which maps to unison, not octave
    expect(getIntervalFromSemitones(12)).toBe('unison');
  });

  it('normalizes negative values via modular arithmetic', () => {
    // -1 mod 12 => 11 => major7
    expect(getIntervalFromSemitones(-1)).toBe('major7');
    // -5 mod 12 => 7 => perfect5
    expect(getIntervalFromSemitones(-5)).toBe('perfect5');
    // -12 mod 12 => 0 => unison
    expect(getIntervalFromSemitones(-12)).toBe('unison');
  });

  it('normalizes values greater than 12 via modular arithmetic', () => {
    // 13 mod 12 => 1 => minor2
    expect(getIntervalFromSemitones(13)).toBe('minor2');
    // 19 mod 12 => 7 => perfect5
    expect(getIntervalFromSemitones(19)).toBe('perfect5');
    // 24 mod 12 => 0 => unison
    expect(getIntervalFromSemitones(24)).toBe('unison');
  });

  it('round-trips correctly with getIntervalSemitones for 0-11', () => {
    for (let i = 0; i <= 11; i++) {
      const interval = getIntervalFromSemitones(i);
      expect(getIntervalSemitones(interval)).toBe(i);
    }
  });
});
