/**
 * Roman numeral / degree-to-label formatting.
 * Single source for scale degree and chord Roman numeral strings.
 */

import type { Chord, ChordQuality, ChordType, ScaleType } from './types';
import { getNoteIndex } from './notes';

export type GetDegreeLabelOptions = {
  quality?: ChordQuality;
  chordType?: ChordType;
  scaleType?: ScaleType;
  forScale?: boolean;
  borrowed?: boolean;
};

/**
 * Returns the Roman numeral label for a scale degree (1–7).
 * - Use lowercase for minor/diminished (ii, iii, vi, vii°), uppercase for major (I, IV, V).
 * - Diminished triad: ° (e.g. vii°). Half-diminished 7: ø (e.g. viiø7).
 * - If forScale is true, returns only the scale-degree Roman (e.g. I, ii, ..., vii°) with no 7th suffix.
 * - If borrowed is true, returns bVI, bVII, or iv (and 7th suffix when chordType is seventh).
 */
export function getDegreeLabel(
  degree: number,
  options?: GetDegreeLabelOptions
): string {
  if (degree < 1 || degree > 7) return String(degree);

  const scaleType = options?.scaleType ?? 'major';
  const chordType = options?.chordType ?? 'triad';
  const quality = options?.quality;
  const forScale = options?.forScale ?? false;
  const borrowed = options?.borrowed ?? false;

  const isMajorScale = scaleType === 'major';

  // Borrowed chords (from parallel minor in major key): bVI, bVII, iv
  if (borrowed && isMajorScale) {
    if (degree === 6) {
      const base = 'bVI';
      if (forScale || chordType === 'triad') return base;
      return base + 'maj7';
    }
    if (degree === 7) {
      const base = 'bVII';
      if (forScale || chordType === 'triad') return base;
      return base + '7';
    }
    if (degree === 4 && quality === 'minor') {
      const base = 'iv';
      if (forScale || chordType === 'triad') return base;
      return base + '7';
    }
  }

  // Scale-only (no 7th suffix): I, ii, ..., vii°
  if (forScale) {
    if (isMajorScale) {
      const scaleNumerals = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
      return scaleNumerals[degree - 1];
    }
    const minorScaleNumerals = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
    return minorScaleNumerals[degree - 1];
  }

  // Chord Roman numeral (triad or seventh) from diatonic quality
  const effectiveQuality = quality ?? diatonicQuality(degree, scaleType, chordType);
  const isMinor = effectiveQuality === 'minor';
  const isDiminished = effectiveQuality === 'diminished';

  if (isMajorScale) {
    const triadNumerals = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    let numeral = triadNumerals[degree - 1];

    if (chordType === 'seventh') {
      // Major key 7ths: Imaj7, ii7, iii7, IVmaj7, V7, vi7, viiø7
      if (degree === 1) numeral = 'Imaj7';
      else if (degree === 4) numeral = 'IVmaj7';
      else if (degree === 5) numeral = 'V7';
      else if (degree === 7) numeral = 'viiø7'; // half-diminished
      else numeral = numeral.replace('°', '') + '7';
    }
    return numeral;
  }

  // Natural minor
  const minorTriadNumerals = ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];
  let numeral = minorTriadNumerals[degree - 1];

  if (chordType === 'seventh') {
    // Natural minor 7ths: i7, iiø7, IIImaj7, iv7, v7, VImaj7, VII7
    if (degree === 1) numeral = 'i7';
    else if (degree === 2) numeral = 'iiø7';
    else if (degree === 3) numeral = 'IIImaj7';
    else if (degree === 6) numeral = 'VImaj7';
    else if (degree === 7) numeral = 'VII7';
    else numeral = numeral.replace('°', '') + '7';
  }
  return numeral;
}

/**
 * Quality symbol for display: '' for major, 'm' for minor, '°' for diminished, '+' for augmented.
 */
export function getQualitySymbol(quality: ChordQuality): string {
  switch (quality) {
    case 'minor': return 'm';
    case 'diminished': return '°';
    case 'augmented': return '+';
    default: return '';
  }
}

/**
 * Short chord name from a Chord object: e.g. "Cmaj7", "Am", "G7", "B°7".
 * Distinguishes major 7th from dominant 7th by inspecting the 7th interval.
 */
export function formatChordNameShort(chord: Chord): string {
  let name = chord.root + getQualitySymbol(chord.quality);

  if (chord.type === 'seventh') {
    if (chord.quality === 'major' && chord.notes.length === 4) {
      const rootIdx = getNoteIndex(chord.root);
      const seventhIdx = getNoteIndex(chord.notes[3]);
      const interval = ((seventhIdx - rootIdx) % 12 + 12) % 12;
      name += interval === 10 ? '7' : 'maj7';
    } else {
      name += '7';
    }
  }

  return name;
}

function diatonicQuality(degree: number, scaleType: ScaleType, chordType: ChordType): ChordQuality {
  if (scaleType === 'major') {
    const triad: ChordQuality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
    return triad[degree - 1];
  }
  const triad: ChordQuality[] = ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'];
  return triad[degree - 1];
}
