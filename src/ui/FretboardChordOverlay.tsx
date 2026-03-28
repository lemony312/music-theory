'use client';

import type { Chord, ChordShape } from '@/music/types';
import { formatChordNameShort } from '@/music/notation';

export type ChordOverlayData = {
  chord: Chord;
  shape: ChordShape;
  shapes: ChordShape[];
  variantIndex: number;
};

type Props = {
  overlay: ChordOverlayData;
  onVariantChange: (index: number) => void;
  startFret: number;
  endFret: number;
};

// Must match Fretboard.tsx layout constants exactly
const STRING_LABEL_WIDTH = 80; // w-20
const PADDING_X = 16; // px-4
const FRET_0_WIDTH = 90;
const FRET_WIDTH = 120;
const STRING_HEIGHT = 48;
const NUM_STRINGS = 6;
// Fret number row: pt-4 (16) + pb-2 (8) + text line (~16) = ~40px
const FRET_NUMBER_ROW_HEIGHT = 40;

function getFretWidth(fret: number): number {
  return fret === 0 ? FRET_0_WIDTH : FRET_WIDTH;
}

/** Get the X pixel position for the center of a fret cell, relative to the container left edge. */
function getFretCenterX(fret: number, startFret: number): number {
  let x = STRING_LABEL_WIDTH + PADDING_X;
  for (let f = startFret; f < fret; f++) {
    x += getFretWidth(f);
  }
  return x + getFretWidth(fret) / 2;
}

/** Get the left edge X of a fret cell. */
function getFretLeftX(fret: number, startFret: number): number {
  let x = STRING_LABEL_WIDTH + PADDING_X;
  for (let f = startFret; f < fret; f++) {
    x += getFretWidth(f);
  }
  return x;
}

/** Get the Y pixel position for the center of a string row (string 0=low E at bottom, 5=high E at top). */
function getStringCenterY(stringIndex: number): number {
  const visualRow = NUM_STRINGS - 1 - stringIndex;
  return FRET_NUMBER_ROW_HEIGHT + visualRow * STRING_HEIGHT + STRING_HEIGHT / 2;
}

const DOT_SIZE = 28;
const ROOT_DOT_SIZE = 32;

export default function FretboardChordOverlay({ overlay, onVariantChange, startFret, endFret }: Props) {
  const { chord, shape, shapes, variantIndex } = overlay;
  const strings = shape.strings;

  // Determine fret range used by this shape
  const frettedValues = strings
    .filter((s): s is number => typeof s === 'number' && s > 0)
    .map(Number);
  const minFret = frettedValues.length > 0 ? Math.min(...frettedValues) : 0;
  const maxFret = frettedValues.length > 0 ? Math.max(...frettedValues) : 0;

  // Highlight band boundaries
  const bandMinFret = Math.max(minFret, startFret);
  const bandMaxFret = Math.min(maxFret, endFret);
  const hasBand = bandMinFret <= bandMaxFret;

  const bandLeft = hasBand ? getFretLeftX(bandMinFret, startFret) : 0;
  const bandRight = hasBand ? getFretLeftX(bandMaxFret, startFret) + getFretWidth(bandMaxFret) : 0;
  const bandTop = FRET_NUMBER_ROW_HEIGHT;
  const bandHeight = NUM_STRINGS * STRING_HEIGHT;

  // Label position — center of the highlight band, above fretboard
  const labelCenterX = hasBand ? (bandLeft + bandRight) / 2 : getFretCenterX(startFret, startFret);

  return (
    <>
      {/* Chord label + variant selector above the fretboard */}
      <div
        className="absolute pointer-events-auto z-[50] flex flex-col items-center gap-1"
        style={{
          left: labelCenterX,
          top: 0,
          transform: 'translate(-50%, -100%)',
          paddingBottom: 4,
        }}
      >
        <div className="bg-slate-800/90 text-white text-xs font-semibold px-2.5 py-1 rounded shadow whitespace-nowrap">
          {formatChordNameShort(chord)}
          {shape.variantLabel && (
            <span className="ml-1.5 font-normal opacity-75">— {shape.variantLabel}</span>
          )}
        </div>
        {shapes.length > 1 && (
          <div className="flex gap-1">
            {shapes.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onVariantChange(i)}
                className={`px-2 py-0.5 text-[10px] font-medium rounded border transition-colors ${
                  i === variantIndex
                    ? 'bg-blue-500 text-white border-blue-600'
                    : 'bg-white/90 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {s.style === 'jazz' ? 'J' : 'P'}{i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Highlight band */}
      {hasBand && (
        <div
          className="absolute rounded-sm pointer-events-none"
          style={{
            left: bandLeft,
            top: bandTop,
            width: bandRight - bandLeft,
            height: bandHeight,
            backgroundColor: 'rgba(59, 130, 246, 0.12)',
            border: '2px solid rgba(59, 130, 246, 0.3)',
            borderRadius: 6,
            zIndex: 35,
          }}
        />
      )}

      {/* Chord shape dots */}
      {strings.map((stringValue, stringIndex) => {
        const fret = typeof stringValue === 'number' ? stringValue : -1;
        const isMuted = stringValue === 'x';
        const isOpen = stringValue === 0;
        const isRoot = shape.rootString !== undefined && stringIndex === shape.rootString;

        // Skip muted strings (show X marker separately)
        if (isMuted) {
          // Render X at the left edge
          const y = getStringCenterY(stringIndex);
          return (
            <div
              key={stringIndex}
              className="absolute pointer-events-none z-[42] flex items-center justify-center"
              style={{
                left: STRING_LABEL_WIDTH + PADDING_X + getFretWidth(startFret) / 2,
                top: y,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <span className="text-red-400 font-bold text-sm drop-shadow" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>✕</span>
            </div>
          );
        }

        // Check if fret is in visible range
        if (fret < startFret || fret > endFret) return null;

        const cx = getFretCenterX(fret, startFret);
        const cy = getStringCenterY(stringIndex);
        const size = isRoot ? ROOT_DOT_SIZE : DOT_SIZE;

        return (
          <div
            key={stringIndex}
            className={`absolute pointer-events-none z-[42] rounded-full flex items-center justify-center transition-opacity duration-200 ${
              isRoot
                ? 'bg-blue-500 ring-2 ring-blue-300 ring-offset-1 ring-offset-transparent'
                : isOpen
                ? 'bg-transparent border-2 border-cyan-400'
                : 'bg-cyan-500'
            }`}
            style={{
              left: cx,
              top: cy,
              width: size,
              height: size,
              transform: 'translate(-50%, -50%)',
              boxShadow: isOpen ? 'none' : '0 2px 6px rgba(0,0,0,0.4)',
            }}
          >
            {isOpen && (
              <span className="text-cyan-300 font-bold text-xs" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>O</span>
            )}
          </div>
        );
      })}
    </>
  );
}
