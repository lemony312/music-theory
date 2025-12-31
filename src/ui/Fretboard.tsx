'use client';

import type { Tuning, FretboardPosition, Key, NoteName, Chord, ScaleDegree } from '@/music/types';
import type { Overlay } from '@/music/overlays';
import { SCALE_DEGREE_COLORS } from '@/music/overlays';
import { getNoteAtPosition } from '@/music/fretboard';
import { getScaleDegree } from '@/music/degrees';
import { generateScale } from '@/music/scales';

type FretboardProps = {
  tuning: Tuning;
  startFret: number;
  endFret: number;
  overlays: Map<string, Overlay>;
  keyContext: Key;
  scaleNotePositions?: Set<string>;
  activeChords?: Map<ScaleDegree, Chord>;
  showNoteNames?: boolean;
};

export default function Fretboard({
  tuning,
  startFret,
  endFret,
  overlays,
  keyContext,
  scaleNotePositions,
  activeChords,
  showNoteNames = false,
}: FretboardProps) {
  const numStrings = tuning.strings.length;
  const numFrets = endFret - startFret + 1;
  
  // Optimal number of frets (5 frets)
  const OPTIMAL_FRETS = 5;
  
  // Calculate container width - optimized for 5 frets
  const baseFretWidth = 120; // Base width per fret in pixels
  const containerWidth = OPTIMAL_FRETS * baseFretWidth;

  // Get scale notes for checking if a note is in scale
  const scaleNotes = generateScale(keyContext.root, keyContext.scale).slice(0, 7);
  const scaleNoteSet = new Set(scaleNotes);

  const getOverlayForPosition = (position: FretboardPosition): Overlay | null => {
    const key = `${position.string}-${position.fret}`;
    return overlays.get(key) || null;
  };

  const getChordLabel = (degree: ScaleDegree): string => {
    return degree === 1 ? 'I' : degree === 2 ? 'ii' : degree === 3 ? 'iii' : degree === 4 ? 'IV' : degree === 5 ? 'V' : degree === 6 ? 'vi' : 'vii°';
  };

  const renderNoteCell = (position: FretboardPosition, overlay: Overlay | null, isInScale: boolean, isEmphasized: boolean, isHidden: boolean, isNonScaleNote: boolean, showFretDivider: boolean) => {
    const note = getNoteAtPosition(tuning, position);
    const displayValue = getDisplayValue(position);
    const chordDegrees = overlay?.chordDegrees ? Array.from(overlay.chordDegrees).sort((a, b) => a - b) : [];
    const scaleDegrees = overlay?.scaleDegrees ? Array.from(overlay.scaleDegrees).sort((a, b) => a - b) : [];

    // Check if this is the 0 fret (open position)
    const isOpenFret = position.fret === 0;

    // Build tooltip text
    const tooltipParts: string[] = [];
    if (chordDegrees.length > 0) {
      const chordLabels = chordDegrees.map(deg => {
        const chord = activeChords?.get(deg);
        const label = getChordLabel(deg);
        const isNoteRoot = chord && note === chord.root;
        return `${label}${isNoteRoot ? ' (root)' : ''}`;
      });
      tooltipParts.push(`Chords: ${chordLabels.join(', ')}`);
    }
    if (scaleDegrees.length > 0) {
      tooltipParts.push(`Scale degrees: ${scaleDegrees.join(', ')}`);
    }
    if (isInScale) {
      tooltipParts.push(`Scale note: ${note}`);
    }
    const tooltipText = tooltipParts.join(' | ');

    // Base styling
    const baseClasses = `relative ${isHidden ? 'bg-gray-50' : ''}`;
    const textSize = isNonScaleNote || isHidden ? 'text-xs' : (isEmphasized ? 'text-base' : 'text-sm');
    const textOpacity = isNonScaleNote || isHidden ? 'opacity-20' : (isEmphasized ? '' : 'opacity-60');
    const textColor = isNonScaleNote || isHidden ? 'text-gray-400' : '';

    // Determine background for non-chord notes
    let defaultBgClass = 'bg-white';
    if (overlay?.type === 'scale') {
      defaultBgClass = 'bg-yellow-200';
    } else if (!isInScale) {
      defaultBgClass = 'bg-gray-100';
    }

    // Determine if this is a root note for any chord
    let isRootNote = false;
    if (chordDegrees.length > 0) {
      for (const degree of chordDegrees) {
        const chord = activeChords?.get(degree);
        if (chord && note === chord.root) {
          isRootNote = true;
          break;
        }
      }
    }

    // Use chord degrees for coloring when chords are selected (prioritize chord highlighting)
    // Otherwise use scale degrees (for scale degree input feature)
    // This ensures chord notes are colored by which chord they belong to, not their note's scale degree
    const degreesForColoring = chordDegrees.length > 0 ? chordDegrees : scaleDegrees;

    // Always create 8 quadrants (4 columns x 2 rows)
    const TOTAL_QUADRANTS = 8;
    const COLS = 4;
    const ROWS = 2;

    // Adjust width and height for 0 fret
    const fretWidth = isOpenFret ? 90 : baseFretWidth;
    const fretHeight = isOpenFret ? 'h-12' : 'h-16';

    return (
      <div
        key={`${position.string}-${position.fret}`}
        className={`${baseClasses} ${textSize} ${textOpacity} ${textColor}`}
        style={{ width: `${fretWidth}px` }}
        title={tooltipText}
      >
        {showFretDivider && (
          <div className="absolute left-0 top-0 bottom-0 w-px bg-gray-300 z-0"></div>
        )}
        
        {/* Container with 8-quadrant grid */}
        <div className={`relative ${fretHeight} overflow-hidden`}>
          {/* 8-quadrant grid background */}
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-2">
            {Array.from({ length: TOTAL_QUADRANTS }, (_, quadrantIndex) => {
              // Determine which scale degree (if any) this quadrant belongs to
              let scaleDegree: ScaleDegree | null = null;
              
              if (degreesForColoring.length > 0) {
                // Divide 8 quadrants evenly among scale degrees
                const quadrantsPerDegree = Math.floor(TOTAL_QUADRANTS / degreesForColoring.length);
                const remainder = TOTAL_QUADRANTS % degreesForColoring.length;
                
                // Calculate which scale degree this quadrant belongs to
                let cumulativeQuadrants = 0;
                for (let i = 0; i < degreesForColoring.length; i++) {
                  const degreeQuadrantCount = quadrantsPerDegree + (i < remainder ? 1 : 0);
                  if (quadrantIndex < cumulativeQuadrants + degreeQuadrantCount) {
                    scaleDegree = degreesForColoring[i];
                    break;
                  }
                  cumulativeQuadrants += degreeQuadrantCount;
                }
              }

              // Determine background color based on scale degree and note position
              let bgClass = defaultBgClass;
              let borderClass = '';
              if (scaleDegree) {
                const colors = SCALE_DEGREE_COLORS[scaleDegree];
                
                // Get note position in chord for this degree (0=root, 1=3rd, 2=5th, 3=7th)
                // Default to root (0) if not found or if using scale degree input
                const notePosition = overlay?.notePositions?.get(scaleDegree) ?? 0;
                // Clamp to valid gradient index (0-3)
                const gradientIndex = Math.min(Math.max(notePosition, 0), 3);
                
                // Use gradient color based on note position
                bgClass = colors.gradients[gradientIndex];
                
                if (isRootNote) {
                  borderClass = `border-2 ${colors.border}`;
                }
              }

              return (
                <div
                  key={quadrantIndex}
                  className={`${bgClass} ${borderClass} border-gray-300 border-opacity-30`}
                  style={{ borderWidth: '0.5px' }}
                />
              );
            })}
          </div>

          {/* Scale degree/number on top - always visible */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <span className={`font-bold drop-shadow-md ${textColor || (degreesForColoring.length > 0 ? 'text-white' : 'text-gray-900')}`}>
              {showNoteNames ? note : displayValue}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const getDisplayValue = (position: FretboardPosition): string => {
    const note = getNoteAtPosition(tuning, position);
    const degree = getScaleDegree(note, keyContext);
    return degree !== null ? String(degree) : note;
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div 
        className="flex flex-col bg-amber-50 rounded-lg p-6 border-2 border-amber-200"
        style={{ 
          width: `${containerWidth}px`,
          minWidth: 'fit-content'
        }}
      >
        {/* Fret numbers */}
        <div className="flex mb-3">
          <div className="w-20 flex-shrink-0"></div>
          {Array.from({ length: numFrets }, (_, i) => startFret + i).map((fret) => {
            const isOpenFret = fret === 0;
            const fretWidth = isOpenFret ? 90 : baseFretWidth;
            return (
              <div
                key={fret}
                className={`text-center ${isOpenFret ? 'text-xs' : 'text-sm'} font-semibold text-gray-700 py-2`}
                style={{ width: `${fretWidth}px` }}
              >
                {fret}
              </div>
            );
          })}
        </div>

        {/* Strings - rendered from high to low (top to bottom) */}
        {Array.from({ length: numStrings }, (_, index) => {
          // Reverse the order: high E (index 5) to low E (index 0)
          const stringIndex = numStrings - 1 - index;
          const stringNote = tuning.strings[stringIndex];
          return (
            <div key={stringIndex} className="flex items-center mb-2">
              {/* String label */}
              <div className="w-20 flex-shrink-0 text-center font-bold text-gray-800 bg-amber-50 py-3">
                {stringNote}
              </div>
              
              {/* Frets */}
              {Array.from({ length: numFrets }, (_, fretOffset) => {
                const fret = startFret + fretOffset;
                const position: FretboardPosition = { string: stringIndex, fret };
                const positionKey = `${stringIndex}-${fret}`;
                const isInScalePosition = scaleNotePositions ? scaleNotePositions.has(positionKey) : true;
                const overlay = getOverlayForPosition(position);
                const note = getNoteAtPosition(tuning, position);
                const isInScaleNote = scaleNoteSet.has(note);
                const isNonScaleNote = !isInScaleNote && !overlay;
                // Emphasize scale notes, reduce emphasis for non-scale notes
                const isEmphasized = isInScalePosition;
                const isHidden = !isInScaleNote && !overlay;
                const showFretDivider = fretOffset > 0;

                return renderNoteCell(position, overlay, isInScaleNote, isEmphasized, isHidden, isNonScaleNote, showFretDivider);
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

