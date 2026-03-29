import { describe, it, expect } from 'vitest';
import { RHYTHM_PATTERNS, getRhythmPatternById, getRhythmPatternsForTimeSignature } from '../rhythmPatterns';

describe('rhythmPatterns', () => {
  it('has at least 8 patterns', () => {
    expect(RHYTHM_PATTERNS.length).toBeGreaterThanOrEqual(8);
  });

  it('all patterns have valid events', () => {
    for (const pattern of RHYTHM_PATTERNS) {
      expect(pattern.events.length).toBeGreaterThan(0);

      for (const event of pattern.events) {
        expect(event.beatOffset).toBeGreaterThanOrEqual(0);
        expect(event.beatOffset).toBeLessThan(pattern.beatsSpan);
        expect(event.velocity).toBeGreaterThanOrEqual(0);
        expect(event.velocity).toBeLessThanOrEqual(1);
        expect(['all', 'bass', 'treble']).toContain(event.voices);
      }
    }
  });

  it('all patterns have non-empty name and id', () => {
    for (const pattern of RHYTHM_PATTERNS) {
      expect(pattern.name).toBeTruthy();
      expect(pattern.id).toBeTruthy();
      expect(pattern.beatsSpan).toBeGreaterThan(0);
    }
  });

  it('getRhythmPatternById returns correct pattern', () => {
    const pattern = getRhythmPatternById('whole-pad');
    expect(pattern).toBeDefined();
    expect(pattern?.id).toBe('whole-pad');
    expect(pattern?.beatsSpan).toBe(4);
  });

  it('getRhythmPatternById returns undefined for unknown id', () => {
    const pattern = getRhythmPatternById('unknown-pattern-xyz');
    expect(pattern).toBeUndefined();
  });

  it('getRhythmPatternsForTimeSignature returns only 4-beat patterns for 4/4', () => {
    const patterns = getRhythmPatternsForTimeSignature({ beatsPerMeasure: 4, beatUnit: 4 });
    expect(patterns.length).toBeGreaterThan(0);

    for (const pattern of patterns) {
      expect(pattern.beatsSpan).toBe(4);
    }
  });

  it('getRhythmPatternsForTimeSignature returns only 3-beat patterns for 3/4', () => {
    const patterns = getRhythmPatternsForTimeSignature({ beatsPerMeasure: 3, beatUnit: 4 });
    expect(patterns.length).toBeGreaterThan(0);

    for (const pattern of patterns) {
      expect(pattern.beatsSpan).toBe(3);
    }
  });
});
