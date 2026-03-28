import { describe, it, expect } from 'vitest';
import {
  parseScaleDegreeGroups,
  combineOverlays,
  createScaleOverlay,
  createMultiChordOverlay,
  type Overlay,
} from '../overlays';
import { STANDARD_TUNING } from '../tuning';
import { generateScale } from '../scales';
import type { FretboardPosition, ScaleDegree, Chord, Key, NoteName } from '../types';

// ---------------------------------------------------------------------------
// parseScaleDegreeGroups
// ---------------------------------------------------------------------------
describe('parseScaleDegreeGroups', () => {
  it('returns empty array for empty string', () => {
    expect(parseScaleDegreeGroups('')).toEqual([]);
  });

  it('returns empty array for whitespace-only string', () => {
    expect(parseScaleDegreeGroups('   ')).toEqual([]);
  });

  it('parses a single number', () => {
    expect(parseScaleDegreeGroups('3')).toEqual([[3]]);
  });

  it('parses comma-separated degrees into one group', () => {
    expect(parseScaleDegreeGroups('1,3,5')).toEqual([[1, 3, 5]]);
  });

  it('parses space-separated degrees into one group', () => {
    expect(parseScaleDegreeGroups('1 3 5')).toEqual([[1, 3, 5]]);
  });

  it('parses bracket groups', () => {
    expect(parseScaleDegreeGroups('[1,3,5] [2,4,6]')).toEqual([
      [1, 3, 5],
      [2, 4, 6],
    ]);
  });

  it('parses mixed bracket group and standalone number', () => {
    // Standalone "7" outside brackets is ignored when brackets are present
    // because the bracket regex only captures inside brackets
    const result = parseScaleDegreeGroups('[1,3,5] 7');
    // The "7" is outside brackets, so in bracket mode only bracketed groups are returned
    expect(result).toEqual([[1, 3, 5]]);
  });

  it('parses bracket group with single degree', () => {
    expect(parseScaleDegreeGroups('[7]')).toEqual([[7]]);
  });

  it('filters out non-numeric input', () => {
    expect(parseScaleDegreeGroups('abc')).toEqual([]);
  });

  it('filters out degree 0 (not a valid scale degree)', () => {
    expect(parseScaleDegreeGroups('0')).toEqual([]);
  });

  it('filters out degree 8 (out of range)', () => {
    expect(parseScaleDegreeGroups('8')).toEqual([]);
  });

  it('keeps valid degrees and filters invalid ones in mixed input', () => {
    expect(parseScaleDegreeGroups('0,1,8,3,abc,5')).toEqual([[1, 3, 5]]);
  });

  it('handles extra whitespace around values', () => {
    expect(parseScaleDegreeGroups('  1 , 3 , 5  ')).toEqual([[1, 3, 5]]);
  });

  it('handles extra whitespace around bracket groups', () => {
    expect(parseScaleDegreeGroups('  [ 1, 3, 5 ]  [ 2 , 4 ]  ')).toEqual([
      [1, 3, 5],
      [2, 4],
    ]);
  });

  it('filters out empty bracket group with only invalid values', () => {
    expect(parseScaleDegreeGroups('[0,8,abc]')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// combineOverlays
// ---------------------------------------------------------------------------
describe('combineOverlays', () => {
  const pos = (s: number, f: number): FretboardPosition => ({ string: s, fret: f });

  it('returns empty map for empty array', () => {
    const result = combineOverlays([]);
    expect(result.size).toBe(0);
  });

  it('preserves a single scale overlay as-is', () => {
    const overlay: Overlay = {
      position: pos(0, 3),
      type: 'scale',
      note: 'G',
      scaleDegrees: new Set<ScaleDegree>([5]),
    };
    const result = combineOverlays([overlay]);
    expect(result.size).toBe(1);
    const entry = result.get('0-3')!;
    expect(entry.type).toBe('scale');
    expect(entry.note).toBe('G');
    expect(entry.scaleDegrees).toEqual(new Set([5]));
  });

  it('chord overlay overwrites scale overlay at the same position', () => {
    const scaleOverlay: Overlay = {
      position: pos(1, 2),
      type: 'scale',
      note: 'B',
    };
    const chordOverlay: Overlay = {
      position: pos(1, 2),
      type: 'chord',
      note: 'B',
      chordDegrees: new Set<ScaleDegree>([1]),
    };
    const result = combineOverlays([scaleOverlay, chordOverlay]);
    const entry = result.get('1-2')!;
    expect(entry.type).toBe('chord');
    expect(entry.chordDegrees).toEqual(new Set([1]));
  });

  it('root overlay takes precedence over chord overlay', () => {
    const chordOverlay: Overlay = {
      position: pos(2, 0),
      type: 'chord',
      note: 'D',
      chordDegrees: new Set<ScaleDegree>([2]),
    };
    const rootOverlay: Overlay = {
      position: pos(2, 0),
      type: 'root',
      note: 'D',
      chordDegrees: new Set<ScaleDegree>([5]),
    };
    const result = combineOverlays([chordOverlay, rootOverlay]);
    const entry = result.get('2-0')!;
    expect(entry.type).toBe('root');
  });

  it('merges chordDegrees when two chord overlays share a position', () => {
    const overlay1: Overlay = {
      position: pos(3, 5),
      type: 'chord',
      note: 'E',
      chordDegrees: new Set<ScaleDegree>([1]),
    };
    const overlay2: Overlay = {
      position: pos(3, 5),
      type: 'chord',
      note: 'E',
      chordDegrees: new Set<ScaleDegree>([3]),
    };
    const result = combineOverlays([overlay1, overlay2]);
    const entry = result.get('3-5')!;
    expect(entry.chordDegrees).toEqual(new Set([1, 3]));
  });

  it('merges scaleDegrees when two scale overlays share a position', () => {
    const overlay1: Overlay = {
      position: pos(0, 1),
      type: 'scale',
      note: 'F',
      scaleDegrees: new Set<ScaleDegree>([4]),
    };
    const overlay2: Overlay = {
      position: pos(0, 1),
      type: 'scale',
      note: 'F',
      scaleDegrees: new Set<ScaleDegree>([1]),
    };
    const result = combineOverlays([overlay1, overlay2]);
    const entry = result.get('0-1')!;
    expect(entry.scaleDegrees).toEqual(new Set([4, 1]));
  });

  it('merges notePositions from two chord overlays at the same position', () => {
    const overlay1: Overlay = {
      position: pos(4, 3),
      type: 'chord',
      note: 'E',
      chordDegrees: new Set<ScaleDegree>([1]),
      notePositions: new Map<ScaleDegree, number>([[1, 2]]),
    };
    const overlay2: Overlay = {
      position: pos(4, 3),
      type: 'chord',
      note: 'E',
      chordDegrees: new Set<ScaleDegree>([6]),
      notePositions: new Map<ScaleDegree, number>([[6, 0]]),
    };
    const result = combineOverlays([overlay1, overlay2]);
    const entry = result.get('4-3')!;
    expect(entry.notePositions).toBeDefined();
    expect(entry.notePositions!.get(1)).toBe(2);
    expect(entry.notePositions!.get(6)).toBe(0);
  });

  it('scale overlay added after chord overlay preserves chord type', () => {
    const chordOverlay: Overlay = {
      position: pos(0, 5),
      type: 'chord',
      note: 'A',
      chordDegrees: new Set<ScaleDegree>([6]),
    };
    const scaleOverlay: Overlay = {
      position: pos(0, 5),
      type: 'scale',
      note: 'A',
      scaleDegrees: new Set<ScaleDegree>([6]),
    };
    const result = combineOverlays([chordOverlay, scaleOverlay]);
    const entry = result.get('0-5')!;
    // Chord type should be preserved; scale overlay shouldn't downgrade it
    expect(entry.type).toBe('chord');
    expect(entry.scaleDegrees).toEqual(new Set([6]));
  });
});

// ---------------------------------------------------------------------------
// createScaleOverlay
// ---------------------------------------------------------------------------
describe('createScaleOverlay', () => {
  const cMajorScale = generateScale('C', 'major'); // C D E F G A B C
  const cMajorKey: Key = { root: 'C', scale: 'major' };

  // Build some positions across strings and frets for the low E string (string 0)
  // Standard tuning string 0 = E: fret 0=E, 1=F, 2=F#, 3=G, 4=G#, 5=A, ...8=C
  const lowEPositions: FretboardPosition[] = Array.from({ length: 13 }, (_, fret) => ({
    string: 0,
    fret,
  }));

  it('produces overlays only for notes in the scale', () => {
    const overlays = createScaleOverlay(STANDARD_TUNING, cMajorScale, lowEPositions);
    const overlayNotes = overlays.map((o) => o.note);
    // All overlay notes should be in C major (no sharps/flats)
    for (const note of overlayNotes) {
      expect(cMajorScale).toContain(note);
    }
  });

  it('every overlay has type "scale"', () => {
    const overlays = createScaleOverlay(STANDARD_TUNING, cMajorScale, lowEPositions);
    for (const overlay of overlays) {
      expect(overlay.type).toBe('scale');
    }
  });

  it('positions not in the scale get no overlay', () => {
    const overlays = createScaleOverlay(STANDARD_TUNING, cMajorScale, lowEPositions);
    const overlayFrets = new Set(overlays.map((o) => o.position.fret));
    // String 0 fret 1 = F (in C major), fret 2 = F# (NOT in C major)
    expect(overlayFrets.has(1)).toBe(true); // F
    expect(overlayFrets.has(2)).toBe(false); // F#
  });

  it('includes correct note names', () => {
    // String 0, fret 0 = E; fret 3 = G; fret 5 = A
    const positions: FretboardPosition[] = [
      { string: 0, fret: 0 },
      { string: 0, fret: 3 },
      { string: 0, fret: 5 },
    ];
    const overlays = createScaleOverlay(STANDARD_TUNING, cMajorScale, positions);
    expect(overlays).toHaveLength(3);
    expect(overlays[0].note).toBe('E');
    expect(overlays[1].note).toBe('G');
    expect(overlays[2].note).toBe('A');
  });

  it('adds scaleDegrees when key is provided', () => {
    const positions: FretboardPosition[] = [
      { string: 0, fret: 8 }, // C on low E string
    ];
    const overlays = createScaleOverlay(STANDARD_TUNING, cMajorScale, positions, cMajorKey);
    expect(overlays).toHaveLength(1);
    expect(overlays[0].scaleDegrees).toEqual(new Set([1])); // C is degree 1 in C major
  });

  it('does not add scaleDegrees when key is omitted', () => {
    const positions: FretboardPosition[] = [{ string: 0, fret: 8 }];
    const overlays = createScaleOverlay(STANDARD_TUNING, cMajorScale, positions);
    expect(overlays[0].scaleDegrees).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// createMultiChordOverlay
// ---------------------------------------------------------------------------
describe('createMultiChordOverlay', () => {
  const cMajorKey: Key = { root: 'C', scale: 'major' };

  // C major chord: C E G
  const cMajorChord: Chord = {
    root: 'C',
    quality: 'major',
    type: 'triad',
    notes: ['C', 'E', 'G'],
  };

  // Build positions that include C, E, and G on various strings
  // String 1 (A string): fret 3 = C, fret 7 = E
  // String 2 (D string): fret 5 = G
  // String 0 (low E string): fret 8 = C, fret 0 = E, fret 3 = G
  const positions: FretboardPosition[] = [
    { string: 0, fret: 0 },  // E
    { string: 0, fret: 3 },  // G
    { string: 0, fret: 8 },  // C
    { string: 1, fret: 3 },  // C
    { string: 1, fret: 7 },  // E
    { string: 2, fret: 5 },  // G
    { string: 0, fret: 1 },  // F - not in C major chord
  ];

  it('creates overlays for chord tones only', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    // F (fret 1) should not appear
    const notes = overlays.map((o) => o.note);
    expect(notes).not.toContain('F');
    // C, E, G should all appear
    expect(notes).toContain('C');
    expect(notes).toContain('E');
    expect(notes).toContain('G');
  });

  it('marks root note with type "root"', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    const rootOverlays = overlays.filter((o) => o.note === 'C');
    for (const ov of rootOverlays) {
      expect(ov.type).toBe('root');
    }
  });

  it('marks non-root chord tones with type "chord"', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    const nonRootOverlays = overlays.filter((o) => o.note !== 'C');
    for (const ov of nonRootOverlays) {
      expect(ov.type).toBe('chord');
    }
  });

  it('sets chordDegrees to the degree of the chord', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    for (const ov of overlays) {
      expect(ov.chordDegrees).toEqual(new Set([1]));
    }
  });

  it('sets scaleDegrees based on note in key', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    const cOverlay = overlays.find((o) => o.note === 'C')!;
    expect(cOverlay.scaleDegrees).toEqual(new Set([1]));
    const eOverlay = overlays.find((o) => o.note === 'E')!;
    expect(eOverlay.scaleDegrees).toEqual(new Set([3]));
    const gOverlay = overlays.find((o) => o.note === 'G')!;
    expect(gOverlay.scaleDegrees).toEqual(new Set([5]));
  });

  it('tracks notePositions (root=0, 3rd=1, 5th=2)', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    const cOverlay = overlays.find((o) => o.note === 'C')!;
    expect(cOverlay.notePositions!.get(1)).toBe(0); // C is index 0 (root) in chord degree 1
    const eOverlay = overlays.find((o) => o.note === 'E')!;
    expect(eOverlay.notePositions!.get(1)).toBe(1); // E is index 1 (3rd)
    const gOverlay = overlays.find((o) => o.note === 'G')!;
    expect(gOverlay.notePositions!.get(1)).toBe(2); // G is index 2 (5th)
  });

  it('handles multiple chords and merges chordDegrees for shared notes', () => {
    // C major (degree 1): C E G
    // A minor (degree 6): A C E  — shares C and E with C major
    const aMinorChord: Chord = {
      root: 'A',
      quality: 'minor',
      type: 'triad',
      notes: ['A', 'C', 'E'],
    };
    const chords = new Map<ScaleDegree, Chord>([
      [1, cMajorChord],
      [6, aMinorChord],
    ]);

    // Include A as well
    const extendedPositions: FretboardPosition[] = [
      ...positions,
      { string: 0, fret: 5 }, // A
    ];

    const overlays = createMultiChordOverlay(
      STANDARD_TUNING,
      chords,
      extendedPositions,
      cMajorKey
    );

    // E is in both C major and A minor → chordDegrees should include 1 and 6
    const eOverlay = overlays.find((o) => o.note === 'E')!;
    expect(eOverlay.chordDegrees!.has(1)).toBe(true);
    expect(eOverlay.chordDegrees!.has(6)).toBe(true);

    // C is in both chords → chordDegrees should include 1 and 6
    const cOverlay = overlays.find((o) => o.note === 'C')!;
    expect(cOverlay.chordDegrees!.has(1)).toBe(true);
    expect(cOverlay.chordDegrees!.has(6)).toBe(true);

    // C is root of C major but not root of A minor, so it should be 'root'
    expect(cOverlay.type).toBe('root');

    // A is root of A minor only
    const aOverlay = overlays.find((o) => o.note === 'A')!;
    expect(aOverlay.type).toBe('root');
    expect(aOverlay.chordDegrees).toEqual(new Set([6]));

    // G is only in C major
    const gOverlay = overlays.find((o) => o.note === 'G')!;
    expect(gOverlay.chordDegrees).toEqual(new Set([1]));
  });

  it('returns no overlays for positions with notes not in any chord', () => {
    const chords = new Map<ScaleDegree, Chord>([[1, cMajorChord]]);
    const nonChordPositions: FretboardPosition[] = [
      { string: 0, fret: 1 },  // F
      { string: 0, fret: 2 },  // F#
      { string: 0, fret: 6 },  // A#
    ];
    const overlays = createMultiChordOverlay(
      STANDARD_TUNING,
      chords,
      nonChordPositions,
      cMajorKey
    );
    expect(overlays).toHaveLength(0);
  });

  it('returns empty array when no chords are active', () => {
    const chords = new Map<ScaleDegree, Chord>();
    const overlays = createMultiChordOverlay(STANDARD_TUNING, chords, positions, cMajorKey);
    expect(overlays).toHaveLength(0);
  });
});
