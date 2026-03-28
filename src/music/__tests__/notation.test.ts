import { describe, it, expect } from 'vitest';
import { getDegreeLabel } from '../notation';

describe('notation', () => {
  describe('getDegreeLabel', () => {
    describe('forScale (major)', () => {
      it('returns I, ii, iii, IV, V, vi, vii° for degrees 1-7', () => {
        expect(getDegreeLabel(1, { forScale: true })).toBe('I');
        expect(getDegreeLabel(2, { forScale: true })).toBe('ii');
        expect(getDegreeLabel(3, { forScale: true })).toBe('iii');
        expect(getDegreeLabel(4, { forScale: true })).toBe('IV');
        expect(getDegreeLabel(5, { forScale: true })).toBe('V');
        expect(getDegreeLabel(6, { forScale: true })).toBe('vi');
        expect(getDegreeLabel(7, { forScale: true })).toBe('vii°');
      });
    });

    describe('major scale chords', () => {
      it('returns correct triads', () => {
        expect(getDegreeLabel(1, { scaleType: 'major', chordType: 'triad' })).toBe('I');
        expect(getDegreeLabel(7, { scaleType: 'major', chordType: 'triad' })).toBe('vii°');
      });
      it('returns correct 7ths with half-diminished as ø', () => {
        expect(getDegreeLabel(1, { scaleType: 'major', chordType: 'seventh' })).toBe('Imaj7');
        expect(getDegreeLabel(5, { scaleType: 'major', chordType: 'seventh' })).toBe('V7');
        expect(getDegreeLabel(7, { scaleType: 'major', chordType: 'seventh' })).toBe('viiø7');
      });
    });

    describe('natural minor', () => {
      it('returns correct triads and 7ths', () => {
        expect(getDegreeLabel(1, { scaleType: 'naturalMinor', chordType: 'triad' })).toBe('i');
        expect(getDegreeLabel(2, { scaleType: 'naturalMinor', chordType: 'triad' })).toBe('ii°');
        expect(getDegreeLabel(2, { scaleType: 'naturalMinor', chordType: 'seventh' })).toBe('iiø7');
        expect(getDegreeLabel(7, { scaleType: 'naturalMinor', chordType: 'seventh' })).toBe('VII7');
      });
    });

    describe('borrowed', () => {
      it('returns bVI, bVII, iv for borrowed chords', () => {
        expect(getDegreeLabel(6, { scaleType: 'major', borrowed: true })).toBe('bVI');
        expect(getDegreeLabel(7, { scaleType: 'major', borrowed: true })).toBe('bVII');
        expect(getDegreeLabel(4, { scaleType: 'major', quality: 'minor', borrowed: true })).toBe('iv');
        expect(getDegreeLabel(6, { scaleType: 'major', chordType: 'seventh', borrowed: true })).toBe('bVImaj7');
        expect(getDegreeLabel(7, { scaleType: 'major', chordType: 'seventh', borrowed: true })).toBe('bVII7');
        expect(getDegreeLabel(4, { scaleType: 'major', quality: 'minor', chordType: 'seventh', borrowed: true })).toBe('iv7');
      });
    });
  });
});
