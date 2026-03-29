'use client';

import { useState } from 'react';
import type { Chord } from '@/music/types';
import { getChordShapesForChord } from '@/music/chordShapes';
import ChordDiagram from '@/ui/ChordDiagram';

type InlineChordDiagramProps = {
  chord: Chord;
  width?: number;
  height?: number;
};

export default function InlineChordDiagram({
  chord,
  width = 80,
  height = 90,
}: InlineChordDiagramProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const shapes = getChordShapesForChord(chord);

  if (shapes.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-xs text-gray-500 bg-gray-800 rounded border border-gray-700"
        style={{ width, height: height + 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        No shapes
      </div>
    );
  }

  const currentShape = shapes[currentIndex];
  const hasMultiple = shapes.length > 1;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? shapes.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === shapes.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className="flex flex-col items-center gap-1"
      style={{ width: width + 20 }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Diagram */}
      <div className="scale-75 origin-center">
        <ChordDiagram
          shape={currentShape}
          label=""
          maxFrets={5}
        />
      </div>

      {/* Controls */}
      {hasMultiple && (
        <div className="flex items-center justify-center gap-2 w-full">
          <button
            type="button"
            onClick={handlePrev}
            className="text-xs px-1 text-gray-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Previous shape"
          >
            &lt;
          </button>
          <span className="text-xs text-gray-500 font-mono">
            {currentIndex + 1}/{shapes.length}
          </span>
          <button
            type="button"
            onClick={handleNext}
            className="text-xs px-1 text-gray-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Next shape"
          >
            &gt;
          </button>
        </div>
      )}

      {/* Variant label */}
      {currentShape.variantLabel && (
        <div className="text-xs text-gray-500 truncate w-full text-center px-1">
          {currentShape.variantLabel}
        </div>
      )}
    </div>
  );
}
