'use client';

import { useState, useEffect } from 'react';

type PositionControlsProps = {
  startFret: number;
  endFret: number;
  onFretRangeChange: (start: number, end: number) => void;
};

export default function PositionControls({
  startFret,
  endFret,
  onFretRangeChange,
}: PositionControlsProps) {
  // Local state for input values to allow typing without immediate validation
  const [startInput, setStartInput] = useState(String(startFret));
  const [endInput, setEndInput] = useState(String(endFret));

  // Sync local state when props change
  useEffect(() => {
    setStartInput(String(startFret));
  }, [startFret]);

  useEffect(() => {
    setEndInput(String(endFret));
  }, [endFret]);

  const handleStartBlur = () => {
    const newStart = Number(startInput);
    if (!isNaN(newStart) && newStart >= 0 && newStart <= 24 && newStart < endFret) {
      onFretRangeChange(newStart, endFret);
    } else {
      // Reset to current value if invalid
      setStartInput(String(startFret));
    }
  };

  const handleEndBlur = () => {
    const newEnd = Number(endInput);
    if (!isNaN(newEnd) && newEnd >= 0 && newEnd <= 24 && newEnd > startFret) {
      onFretRangeChange(startFret, newEnd);
    } else {
      // Reset to current value if invalid
      setEndInput(String(endFret));
    }
  };

  const handleStartKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleStartBlur();
    }
  };

  const handleEndKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleEndBlur();
    }
  };

  return (
    <div className="flex gap-4 items-center">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Fret Range</label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            min="0"
            max="24"
            value={startInput}
            onChange={(e) => {
              const value = e.target.value;
              // Allow empty string or valid numbers
              if (value === '' || (!isNaN(Number(value)) && Number(value) >= 0)) {
                setStartInput(value);
              }
            }}
            onBlur={handleStartBlur}
            onKeyDown={handleStartKeyDown}
            className="w-20 px-2 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-600">to</span>
          <input
            type="number"
            min="0"
            max="24"
            value={endInput}
            onChange={(e) => {
              const value = e.target.value;
              // Allow empty string or valid numbers
              if (value === '' || (!isNaN(Number(value)) && Number(value) >= 0)) {
                setEndInput(value);
              }
            }}
            onBlur={handleEndBlur}
            onKeyDown={handleEndKeyDown}
            className="w-20 px-2 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-500 ml-2">
            ({endFret - startFret + 1} frets)
          </span>
        </div>
        <div className="flex gap-2 mt-1">
          <button
            onClick={() => {
              const newStart = Math.max(0, startFret - 1);
              onFretRangeChange(newStart, endFret);
            }}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
            disabled={startFret === 0}
          >
            ← Start
          </button>
          <button
            onClick={() => {
              const newStart = Math.min(24, startFret + 1);
              if (newStart < endFret) {
                onFretRangeChange(newStart, endFret);
              }
            }}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
            disabled={startFret >= endFret - 1}
          >
            Start →
          </button>
          <button
            onClick={() => {
              const newEnd = Math.max(0, endFret - 1);
              if (newEnd > startFret) {
                onFretRangeChange(startFret, newEnd);
              }
            }}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
            disabled={endFret <= startFret + 1}
          >
            ← End
          </button>
          <button
            onClick={() => {
              const newEnd = Math.min(24, endFret + 1);
              onFretRangeChange(startFret, newEnd);
            }}
            className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
            disabled={endFret === 24}
          >
            End →
          </button>
        </div>
      </div>
    </div>
  );
}

