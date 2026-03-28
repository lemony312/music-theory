'use client';

import type { ChordShape } from '@/music/types';

type ChordDiagramProps = {
  shape: ChordShape;
  label?: string;
  maxFrets?: number;
};

export default function ChordDiagram({ shape, label, maxFrets = 5 }: ChordDiagramProps) {
  const strings = shape.strings;
  const startFret = shape.startFret ?? 0;
  const rootString = shape.rootString;

  // Fret range to display — must include every fretted position (no clipped dots)
  const frettedValues = strings.filter((s): s is number => s !== 'x' && s !== 0).map(Number);
  const minFret = frettedValues.length ? Math.min(...frettedValues) : 0;
  const maxFret = frettedValues.length ? Math.max(...frettedValues) : 4;
  const displayMin = startFret > 0 ? startFret : 0;
  const span = maxFret - displayMin + 1;
  const numFrets = Math.min(6, Math.max(1, Math.max(span, maxFrets)));
  const displayMax = displayMin + numFrets - 1;
  const showNut = startFret === 0;

  const stringCount = 6;
  const cellWidth = 14;
  const cellHeight = 18;
  const nutHeight = 4;
  const diagramWidth = (stringCount - 1) * cellWidth;
  const rowHeight = cellHeight;
  const headerHeight = 20;
  const fretRows = showNut ? 1 + numFrets : numFrets;
  const diagramHeight = headerHeight + (showNut ? nutHeight : 0) + fretRows * rowHeight;

  // Padding so circles (r=7), X/O text above nut, and stroke are never clipped
  const padX = 10;
  const padTop = 10;
  const padBottom = 10;
  const viewWidth = diagramWidth + 2 * padX;
  const viewHeight = diagramHeight + padTop + padBottom;

  /** Y position for the center of a fret (where the dot goes). */
  const getFretDotY = (fret: number): number => {
    if (showNut) {
      if (fret === 0) return headerHeight + nutHeight / 2;
      return headerHeight + nutHeight + (fret - 0.5) * rowHeight;
    }
    return headerHeight + (fret - displayMin + 0.5) * rowHeight;
  };

  /** Y position for a fret line (boundary between frets). */
  const getFretLineY = (fretIndex: number): number => {
    if (showNut) return headerHeight + nutHeight + fretIndex * rowHeight;
    return headerHeight + fretIndex * rowHeight;
  };

  const getStringX = (stringIndex: number): number => stringIndex * cellWidth;

  return (
    <div className="inline-flex flex-col items-center gap-1 overflow-visible">
      {label && <div className="text-sm font-semibold text-slate-800">{label}</div>}
      {startFret > 0 && (
        <div className="text-xs text-slate-500 font-mono">fr. {startFret}</div>
      )}
      <svg
        width={viewWidth}
        height={viewHeight}
        viewBox={`${-padX} ${-padTop} ${viewWidth} ${viewHeight}`}
        overflow="visible"
        className="shrink-0"
        preserveAspectRatio="xMidYMin meet"
        aria-label={label ? `Chord diagram: ${label}` : 'Chord diagram'}
      >
        {/* Above nut: X and O */}
        {showNut && (
          <g>
            {strings.map((s, i) => {
              const x = getStringX(i);
              const isMute = s === 'x';
              const isOpen = s === 0;
              return (
                <g key={i}>
                  {isMute && (
                    <text
                      x={x}
                      y={headerHeight - 2}
                      textAnchor="middle"
                      className="fill-slate-600 font-sans text-sm font-bold"
                    >
                      X
                    </text>
                  )}
                  {isOpen && (
                    <text
                      x={x}
                      y={headerHeight - 2}
                      textAnchor="middle"
                      className="fill-slate-600 font-sans text-sm"
                    >
                      O
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* Nut (thick line when open position) */}
        {showNut && (
          <line
            x1={0}
            y1={headerHeight + nutHeight}
            x2={diagramWidth}
            y2={headerHeight + nutHeight}
            stroke="currentColor"
            strokeWidth={3}
            className="text-slate-800"
          />
        )}

        {/* Fret lines (boundaries between frets) */}
        {Array.from({ length: numFrets }, (_, i) => {
          const lineIndex = showNut ? i + 1 : i + 1;
          const y = getFretLineY(lineIndex);
          return (
            <line
              key={i}
              x1={0}
              y1={y}
              x2={diagramWidth}
              y2={y}
              stroke="currentColor"
              strokeWidth={1}
              className="text-slate-600"
            />
          );
        })}

        {/* String lines (vertical) */}
        {strings.map((_, i) => {
          const x = getStringX(i);
          const yStart = headerHeight;
          const yEnd = diagramHeight;
          return (
            <line
              key={i}
              x1={x}
              y1={yStart}
              x2={x}
              y2={yEnd}
              stroke="currentColor"
              strokeWidth={1}
              className="text-slate-600"
            />
          );
        })}

        {/* Dots for fretted positions */}
        {strings.map((s, stringIndex) => {
          if (s === 'x' || s === 0) return null;
          const fret = Number(s);
          const x = getStringX(stringIndex);
          const y = getFretDotY(fret);
          const isRoot = rootString !== undefined && stringIndex === rootString;
          return (
            <g key={stringIndex}>
              {isRoot ? (
                <>
                  <circle cx={x} cy={y} r={7} className="fill-blue-200 stroke-blue-600 stroke-2" />
                  <circle cx={x} cy={y} r={4} className="fill-blue-600" />
                </>
              ) : (
                <circle cx={x} cy={y} r={5} className="fill-slate-700" />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
