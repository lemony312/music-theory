import { describe, it, expect } from 'vitest';
import {
  getNextFifth,
  getPrevFifth,
  getCircleOrder,
  getCircleDistance,
  getRelativeMinorRoot,
  getKeySignatureNotes,
} from '../circleOfFifths';
import { generateScale } from '../scales';

describe('circleOfFifths', () => {
  describe('getNextFifth', () => {
    it('C -> G', () => {
      expect(getNextFifth('C')).toBe('G');
    });
    it('G -> D', () => {
      expect(getNextFifth('G')).toBe('D');
    });
    it('F -> C', () => {
      expect(getNextFifth('F')).toBe('C');
    });
  });

  describe('getPrevFifth', () => {
    it('C -> F', () => {
      expect(getPrevFifth('C')).toBe('F');
    });
    it('G -> C', () => {
      expect(getPrevFifth('G')).toBe('C');
    });
  });

  describe('getCircleOrder', () => {
    it('has length 12', () => {
      expect(getCircleOrder()).toHaveLength(12);
    });
    it('starts with C', () => {
      expect(getCircleOrder()[0]).toBe('C');
    });
    it('each step is a perfect 5th', () => {
      const order = getCircleOrder();
      for (let i = 0; i < order.length - 1; i++) {
        expect(getNextFifth(order[i])).toBe(order[i + 1]);
      }
      expect(getNextFifth(order[11])).toBe(order[0]);
    });
  });

  describe('getCircleDistance', () => {
    it('same key returns 0', () => {
      expect(getCircleDistance('C', 'C')).toBe(0);
    });
    it('one step clockwise returns 1', () => {
      expect(getCircleDistance('C', 'G')).toBe(1);
    });
    it('one step counter-clockwise returns 1', () => {
      expect(getCircleDistance('C', 'F')).toBe(1);
    });
    it('opposite side returns 6', () => {
      expect(getCircleDistance('C', 'F#')).toBe(6);
    });
    it('symmetric', () => {
      expect(getCircleDistance('G', 'C')).toBe(1);
      expect(getCircleDistance('C', 'G')).toBe(1);
    });
  });

  describe('getRelativeMinorRoot', () => {
    it('C -> A', () => {
      expect(getRelativeMinorRoot('C')).toBe('A');
    });
    it('G -> E', () => {
      expect(getRelativeMinorRoot('G')).toBe('E');
    });
  });

  describe('getKeySignatureNotes', () => {
    it('C major matches generateScale first 7 notes', () => {
      const fromCircle = getKeySignatureNotes('C', 'major');
      const fromScale = generateScale('C', 'major').slice(0, 7);
      expect(fromCircle).toEqual(fromScale);
    });
    it('A natural minor matches generateScale first 7 notes', () => {
      const fromCircle = getKeySignatureNotes('A', 'naturalMinor');
      const fromScale = generateScale('A', 'naturalMinor').slice(0, 7);
      expect(fromCircle).toEqual(fromScale);
    });
  });
});
