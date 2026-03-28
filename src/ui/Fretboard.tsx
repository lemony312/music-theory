'use client';

import type { Tuning, FretboardPosition, Key, NoteName, Chord, ScaleDegree } from '@/music/types';
import type { Overlay } from '@/music/overlays';
import { SCALE_DEGREE_COLORS } from '@/ui/colors';
import { getNoteAtPosition } from '@/music/fretboard';
import { getScaleDegree, getScaleDegreeWithDecimal } from '@/music/degrees';
import { generateScale } from '@/music/scales';
import { getDegreeLabel } from '@/music/notation';
import FretboardChordOverlay from '@/ui/FretboardChordOverlay';
import type { ChordOverlayData } from '@/ui/FretboardChordOverlay';

type FretboardProps = {
  tuning: Tuning;
  startFret: number;
  endFret: number;
  overlays: Map<string, Overlay>;
  keyContext: Key;
  scaleNotePositions?: Set<string>;
  activeChords?: Map<ScaleDegree, Chord>;
  showNoteNames?: boolean;
  chordOverlay?: ChordOverlayData | null;
  onOverlayVariantChange?: (index: number) => void;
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
  chordOverlay,
  onOverlayVariantChange,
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
    return getDegreeLabel(degree, { forScale: true, scaleType: keyContext.scale });
  };

  // Check if a fret should have a dot marker (standard positions: 3, 5, 7, 9, 12)
  const hasFretMarker = (fret: number): boolean => {
    return fret === 3 || fret === 5 || fret === 7 || fret === 9 || fret === 12;
  };

  // Check if fret 12 (double marker)
  const isFret12 = (fret: number): boolean => {
    return fret === 12;
  };

  // Render a note marker as a circular dot
  const renderNoteMarker = (
    position: FretboardPosition,
    overlay: Overlay | null,
    isInScale: boolean,
    isEmphasized: boolean,
    isHidden: boolean,
    isNonScaleNote: boolean
  ) => {
    const note = getNoteAtPosition(tuning, position);
    const displayValue = getDisplayValue(position);
    const chordDegrees = overlay?.chordDegrees ? Array.from(overlay.chordDegrees).sort((a, b) => a - b) : [];
    const scaleDegrees = overlay?.scaleDegrees ? Array.from(overlay.scaleDegrees).sort((a, b) => a - b) : [];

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

    // Check if chords are selected
    const hasChordSelection = activeChords && activeChords.size > 0;
    
    // Check if this note is part of a selected chord
    // Note is selected if it has chordDegrees that match activeChords
    const isPartOfSelectedChord = hasChordSelection && chordDegrees.length > 0 && 
      chordDegrees.some(deg => activeChords?.has(deg));
    
    // Determine what to use for coloring:
    // - If note is part of a selected chord, use chord degree colors with gradient based on position
    // - Otherwise, use scale degree colors
    // When chords are selected, prioritize chord degrees for selected notes, scale degrees for others
    const degreesForColoring = isPartOfSelectedChord && chordDegrees.length > 0 
      ? chordDegrees 
      : (scaleDegrees.length > 0 ? scaleDegrees : chordDegrees);
    
    // Custom groups create overlays with chordDegrees (even when chords aren't selected)
    const hasCustomGroupSelection = overlay && (chordDegrees.length > 0 || scaleDegrees.length > 0) && 
      (!hasChordSelection || (chordDegrees.length > 0 && !chordDegrees.some(deg => activeChords?.has(deg))));
    const hasSelection = hasChordSelection || hasCustomGroupSelection;
    
    // Check if this note is part of the selection (for opacity)
    const isSelected = hasSelection && (isPartOfSelectedChord || (chordDegrees.length > 0 || scaleDegrees.length > 0));
    
    // Apply reduced opacity to non-selected scale notes when chords are selected
    // This grays out scale notes that aren't part of the selected chords
    const opacityClass = hasChordSelection && !isPartOfSelectedChord && isInScale ? 'opacity-25' : '';

    // Single chord/degree - render as solid circle
    if (degreesForColoring.length === 1) {
      const degree = degreesForColoring[0];
      const colors = SCALE_DEGREE_COLORS[degree];
      const notePosition = overlay?.notePositions?.get(degree) ?? 0;
      const gradientIndex = Math.min(Math.max(notePosition, 0), 3);
      const bgColor = colors.gradients[gradientIndex];
      
      return (
        <div
          className={`note-dot absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center z-[30] transition-all hover:scale-110 ${bgColor} ${isRootNote ? `ring-2 ${colors.border} ring-offset-1` : ''} ${isHidden ? 'opacity-30' : ''} ${opacityClass}`}
          style={{
            width: isEmphasized ? '36px' : '32px',
            height: isEmphasized ? '36px' : '32px',
          }}
          title={tooltipText}
        >
          <div className="flex flex-col items-center">
            <span className={`text-sm font-bold ${colors.text} drop-shadow-lg`} style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.8)' }}>
              {showNoteNames ? note : displayValue}
            </span>
            {!showNoteNames && displayValue !== note && (
              <span className={`text-[10px] font-medium ${colors.text} opacity-75 drop-shadow-lg`} style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)' }}>
                {note}
              </span>
            )}
          </div>
        </div>
      );
    }

    // Multiple chords/degrees - render as segmented ring
    if (degreesForColoring.length > 1) {
      const segmentAngle = 360 / degreesForColoring.length;
      const radius = isEmphasized ? 18 : 16;
      const strokeWidth = 4;

      // Convert Tailwind color class to hex for SVG
      const getColorHex = (colorClass: string): string => {
        const colorMap: Record<string, string> = {
          'bg-green-700': '#15803d', 'bg-green-500': '#22c55e', 'bg-green-400': '#4ade80', 'bg-green-300': '#86efac',
          'bg-blue-700': '#1d4ed8', 'bg-blue-500': '#3b82f6', 'bg-blue-400': '#60a5fa', 'bg-blue-300': '#93c5fd',
          'bg-purple-700': '#7e22ce', 'bg-purple-500': '#a855f7', 'bg-purple-400': '#c084fc', 'bg-purple-300': '#d8b4fe',
          'bg-red-700': '#b91c1c', 'bg-red-500': '#ef4444', 'bg-red-400': '#f87171', 'bg-red-300': '#fca5a5',
          'bg-orange-700': '#c2410c', 'bg-orange-500': '#f97316', 'bg-orange-400': '#fb923c', 'bg-orange-300': '#fdba74',
          'bg-yellow-700': '#a16207', 'bg-yellow-500': '#eab308', 'bg-yellow-400': '#facc15', 'bg-yellow-300': '#fde047',
          'bg-pink-700': '#be185d', 'bg-pink-500': '#ec4899', 'bg-pink-400': '#f472b6', 'bg-pink-300': '#f9a8d4',
        };
        return colorMap[colorClass] || '#6b7280';
      };

      return (
        <div
          className={`note-dot absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[30] transition-all hover:scale-110 ${opacityClass}`}
          style={{
            width: `${radius * 2}px`,
            height: `${radius * 2}px`,
          }}
          title={tooltipText}
        >
          <svg width={radius * 2} height={radius * 2} className="transform -rotate-90">
            {degreesForColoring.map((degree, index) => {
              const colors = SCALE_DEGREE_COLORS[degree];
              const notePosition = overlay?.notePositions?.get(degree) ?? 0;
              const gradientIndex = Math.min(Math.max(notePosition, 0), 3);
              const bgColor = colors.gradients[gradientIndex];
              
              const strokeColor = getColorHex(bgColor);
              const startAngle = index * segmentAngle;
              const endAngle = (index + 1) * segmentAngle;
              const startAngleRad = (startAngle * Math.PI) / 180;
              const endAngleRad = (endAngle * Math.PI) / 180;
              
              const x1 = radius + radius * Math.cos(startAngleRad);
              const y1 = radius + radius * Math.sin(startAngleRad);
              const x2 = radius + radius * Math.cos(endAngleRad);
              const y2 = radius + radius * Math.sin(endAngleRad);
              
              const largeArcFlag = segmentAngle > 180 ? 1 : 0;
              
              return (
                <path
                  key={degree}
                  d={`M ${radius} ${radius} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                  fill={strokeColor}
                  stroke={isRootNote ? getColorHex(colors.border.replace('border-', 'bg-')) : 'none'}
                  strokeWidth={isRootNote ? 2 : 0}
                />
              );
            })}
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-[31]">
            <span className={`text-xs font-bold text-white ${isHidden ? 'opacity-30' : ''}`} style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.8)' }}>
              {showNoteNames ? note : displayValue}
            </span>
            {!showNoteNames && displayValue !== note && (
              <span className={`text-[8px] font-medium text-white opacity-75 ${isHidden ? 'opacity-20' : ''}`} style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)' }}>
                {note}
              </span>
            )}
          </div>
        </div>
      );
    }

    // Overlay exists but no degrees for coloring (e.g., progression chord non-scale notes)
    // Try to get scale degree for scale notes, otherwise use neutral color
    if (overlay && degreesForColoring.length === 0) {
      // If this is a scale note, get its scale degree for coloring
      if (isInScale) {
        const noteScaleDegree = getScaleDegree(note, keyContext);
        const scaleDegreeColors = (noteScaleDegree !== null && noteScaleDegree >= 1 && noteScaleDegree <= 7) 
          ? SCALE_DEGREE_COLORS[noteScaleDegree as ScaleDegree] 
          : null;
        
        if (scaleDegreeColors) {
          // Gray out if chords are selected and this note is not part of any selected chord
          const shouldGrayOut = hasChordSelection && !isPartOfSelectedChord;
          const grayOutClass = shouldGrayOut ? 'opacity-25' : '';
          
          return (
            <div
              className={`note-dot absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center z-[30] transition-all hover:scale-110 ${scaleDegreeColors.gradients[2]} ${scaleDegreeColors.text} ${isHidden ? 'opacity-30' : ''} ${grayOutClass}`}
              style={{
                width: isEmphasized ? '36px' : '32px',
                height: isEmphasized ? '36px' : '32px',
              }}
              title={tooltipText || note}
            >
              <div className="flex flex-col items-center">
                <span className="text-sm font-bold text-white drop-shadow-lg" style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.8)' }}>
                  {showNoteNames ? note : displayValue}
                </span>
                {!showNoteNames && displayValue !== note && (
                  <span className="text-[10px] font-medium text-white opacity-75 drop-shadow-lg" style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)' }}>
                    {note}
                  </span>
                )}
              </div>
            </div>
          );
        }
      }
      
      // Use a neutral color for non-scale notes that are part of progression chords
      const isRoot = overlay.type === 'root';
      return (
        <div
          className={`note-dot absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center z-[30] transition-all hover:scale-110 ${isRoot ? 'bg-purple-600 ring-2 ring-purple-700 ring-offset-1' : 'bg-purple-500'} ${isHidden ? 'opacity-30' : ''} ${opacityClass}`}
          style={{
            width: isEmphasized ? '36px' : '32px',
            height: isEmphasized ? '36px' : '32px',
          }}
          title={tooltipText || note}
        >
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-white drop-shadow-lg" style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.8)' }}>
              {showNoteNames ? note : displayValue}
            </span>
            {!showNoteNames && displayValue !== note && (
              <span className="text-[10px] font-medium text-white opacity-75 drop-shadow-lg" style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)' }}>
                {note}
              </span>
            )}
          </div>
        </div>
      );
    }

    // No overlay but scale note - render subtle dot for all scale notes
    // This ensures all scale notes are displayed even without overlays
    if (isInScale) {
      // Get scale degree for coloring if available
      const noteScaleDegree = getScaleDegree(note, keyContext);
      const scaleDegreeColors = (noteScaleDegree !== null && noteScaleDegree >= 1 && noteScaleDegree <= 7) 
        ? SCALE_DEGREE_COLORS[noteScaleDegree as ScaleDegree] 
        : null;
      
      // Gray out if chords are selected and this note is not part of any selected chord
      const shouldGrayOut = hasChordSelection && !isPartOfSelectedChord;
      const grayOutClass = shouldGrayOut ? 'opacity-25' : '';
      
      return (
        <div
          className={`note-dot absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center z-[30] ${scaleDegreeColors ? `${scaleDegreeColors.gradients[2]} ${scaleDegreeColors.text}` : 'bg-gray-400 bg-opacity-40'} ${grayOutClass}`}
          style={{
            width: isEmphasized ? '32px' : '28px',
            height: isEmphasized ? '32px' : '28px',
          }}
          title={tooltipText}
        >
          <div className="flex flex-col items-center">
            <span className={`text-xs font-medium ${scaleDegreeColors ? 'text-white' : 'text-gray-700'}`} style={{ textShadow: scaleDegreeColors ? '0 1px 3px rgba(0, 0, 0, 0.8)' : '0 1px 2px rgba(255, 255, 255, 0.8)' }}>
              {showNoteNames ? note : displayValue}
            </span>
            {!showNoteNames && displayValue !== note && (
              <span className={`text-[8px] font-medium ${scaleDegreeColors ? 'text-white opacity-75' : 'text-gray-600 opacity-75'}`} style={{ textShadow: scaleDegreeColors ? '0 1px 2px rgba(0, 0, 0, 0.8)' : '0 1px 2px rgba(255, 255, 255, 0.8)' }}>
                {note}
              </span>
            )}
          </div>
        </div>
      );
    }

    // Non-scale note without overlay - don't render
    return null;
  };

  const getDisplayValue = (position: FretboardPosition): string => {
    const note = getNoteAtPosition(tuning, position);
    const degree = getScaleDegree(note, keyContext);
    if (degree !== null) {
      return String(degree);
    }
    // Note not in scale - get decimal degree and convert to sharp notation
    const decimalDegree = getScaleDegreeWithDecimal(note, keyContext);
    if (decimalDegree !== null) {
      const lowerDegree = Math.floor(decimalDegree);
      return `${lowerDegree}#`;
    }
    // Fallback: show note name
    return note;
  };

  // Calculate fret width
  const getFretWidth = (fret: number): number => {
    return fret === 0 ? 90 : baseFretWidth;
  };

  return (
    <div className="flex flex-col items-center w-full relative">
      <div
        className="fretboard-container relative rounded-lg overflow-hidden shadow-xl"
        style={{ 
          width: `${containerWidth}px`,
          minWidth: 'fit-content',
          background: 'linear-gradient(to bottom, #8b5a3c 0%, #7a4a2d 30%, #6b4423 60%, #5a2d0a 100%)',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
        }}
      >
        {/* Fret numbers - guitar style (1, 3, 5, etc.) */}
        <div className="flex pt-4 pb-2 px-4">
          <div className="w-20 flex-shrink-0"></div>
          {Array.from({ length: numFrets }, (_, i) => startFret + i).map((fret) => {
            const fretWidth = getFretWidth(fret);
            // Show 0, 1, 3, 5, 7, 9, 12, and then every odd number
            const shouldShowNumber = fret === 0 || fret === 1 || fret === 12 || (fret > 1 && fret % 2 === 1);
            
            return (
              <div
                key={fret}
                className="fret-number text-center"
                style={{ width: `${fretWidth}px` }}
              >
                {shouldShowNumber && (
                  <span className={`text-xs font-bold ${fret === 12 ? 'text-amber-300' : 'text-amber-100'} drop-shadow-md`}>
                    {fret}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Fretboard surface with strings */}
        <div className="relative px-4 pb-4">
          {/* Fret dividers - full height across all strings, positioned between frets */}
          <div className="absolute left-20 top-0 bottom-4 z-[1]" style={{ pointerEvents: 'none' }}>
            {Array.from({ length: numFrets }, (_, i) => {
              // Skip divider at the start (nut position)
              if (i === 0) return null;
              
              // Calculate cumulative width up to this fret position
              let leftPosition = 0;
              for (let j = 0; j < i; j++) {
                const currentFret = startFret + j;
                leftPosition += getFretWidth(currentFret);
              }
              
              return (
                <div
                  key={`divider-${startFret + i}`}
                  className="fret-divider absolute top-0 bottom-0 w-1 bg-gray-800 opacity-80"
                  style={{
                    left: `${leftPosition}px`,
                    boxShadow: '1px 0 2px rgba(0, 0, 0, 0.3)',
                  }}
                ></div>
              );
            })}
            {/* Divider at the end of the last fret */}
            {(() => {
              let totalWidth = 0;
              for (let j = 0; j < numFrets; j++) {
                const currentFret = startFret + j;
                totalWidth += getFretWidth(currentFret);
              }
              return (
                <div
                  key="divider-end"
                  className="fret-divider absolute top-0 bottom-0 w-1 bg-gray-800 opacity-80"
                  style={{
                    left: `${totalWidth}px`,
                    boxShadow: '1px 0 2px rgba(0, 0, 0, 0.3)',
                  }}
                ></div>
              );
            })()}
          </div>

          {/* Strings - rendered from high to low (top to bottom) */}
          {Array.from({ length: numStrings }, (_, index) => {
            // Reverse the order: high E (index 5) to low E (index 0)
            const stringIndex = numStrings - 1 - index;
            const stringNote = tuning.strings[stringIndex];
            
            return (
              <div key={stringIndex} className="relative flex items-center string-line" style={{ height: '48px' }}>
                {/* String label */}
                <div className="w-20 flex-shrink-0 text-center font-bold text-amber-100 drop-shadow-md z-10">
                  {stringNote}
                </div>
                
                {/* Fret spaces with notes */}
                <div className="flex-1 flex relative" style={{ height: '48px' }}>
                  {Array.from({ length: numFrets }, (_, fretOffset) => {
                    const fret = startFret + fretOffset;
                    const position: FretboardPosition = { string: stringIndex, fret };
                    const positionKey = `${stringIndex}-${fret}`;
                    const isInScalePosition = scaleNotePositions ? scaleNotePositions.has(positionKey) : true;
                    const overlay = getOverlayForPosition(position);
                    const note = getNoteAtPosition(tuning, position);
                    const isInScaleNote = scaleNoteSet.has(note);
                    const isNonScaleNote = !isInScaleNote && !overlay;
                    const isEmphasized = isInScalePosition;
                    const isHidden = !isInScaleNote && !overlay;
                    const fretWidth = getFretWidth(fret);

                    return (
                      <div
                        key={fret}
                        className="fret-space relative flex-shrink-0"
                        style={{ 
                          width: `${fretWidth}px`, 
                          height: '48px',
                        }}
                      >
                        {/* Note marker */}
                        {renderNoteMarker(position, overlay, isInScaleNote, isEmphasized, isHidden, isNonScaleNote)}
                      </div>
                    );
                  })}
                  
                  {/* String line (horizontal) - behind notes */}
                  <div 
                    className="string-line absolute top-1/2 left-0 right-0 h-0.5 bg-gray-100 opacity-60 z-0"
                    style={{ transform: 'translateY(-50%)' }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Fret markers (dots on the side) - positioned at fret centers */}
        <div className="absolute left-2 top-0 bottom-0 z-5" style={{ paddingTop: '64px', paddingBottom: '16px' }}>
          {Array.from({ length: numFrets }, (_, i) => {
            const fret = startFret + i;
            if (!hasFretMarker(fret)) return null;
            
            // Calculate position: each fret takes up equal space, marker is at the center of the fret
            const fretPosition = (i + 0.5) / numFrets;
            const markerTop = `${fretPosition * 100}%`;
            
            return (
              <div
                key={fret}
                className="fret-marker absolute"
                style={{
                  top: markerTop,
                  transform: 'translateY(-50%)',
                }}
              >
                <div
                  className={`rounded-full bg-amber-200 ${isFret12(fret) ? 'w-3 h-3 ring-2 ring-amber-300' : 'w-2 h-2'} opacity-80 shadow-sm`}
                ></div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Chord shape overlay — rendered as sibling of fretboard-container to avoid overflow-hidden */}
      {chordOverlay && onOverlayVariantChange && (
        <div
          className="absolute inset-0 pointer-events-none z-[40]"
          style={{ width: `${containerWidth}px` }}
        >
          <FretboardChordOverlay
            overlay={chordOverlay}
            onVariantChange={onOverlayVariantChange}
            startFret={startFret}
            endFret={endFret}
          />
        </div>
      )}
    </div>
  );
}

