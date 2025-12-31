'use client';

import type { ChordType, ScaleDegree } from '@/music/types';

type ChordControlsProps = {
  chordType: ChordType;
  onChordTypeChange: (type: ChordType) => void;
  activeDegrees: Set<ScaleDegree>;
  onActiveDegreesChange: (degrees: Set<ScaleDegree>) => void;
};

const CHORD_TYPES: { value: ChordType; label: string }[] = [
  { value: 'triad', label: 'Triads' },
  { value: 'seventh', label: '7th Chords' },
];

const SCALE_DEGREES: ScaleDegree[] = [1, 2, 3, 4, 5, 6, 7];

const getDegreeLabel = (degree: ScaleDegree): string => {
  return degree === 1 ? 'I' : degree === 2 ? 'ii' : degree === 3 ? 'iii' : degree === 4 ? 'IV' : degree === 5 ? 'V' : degree === 6 ? 'vi' : 'vii°';
};

export default function ChordControls({
  chordType,
  onChordTypeChange,
  activeDegrees,
  onActiveDegreesChange,
}: ChordControlsProps) {
  const handleDegreeToggle = (degree: ScaleDegree) => {
    const newDegrees = new Set(activeDegrees);
    if (newDegrees.has(degree)) {
      newDegrees.delete(degree);
    } else {
      newDegrees.add(degree);
    }
    onActiveDegreesChange(newDegrees);
  };

  return (
    <div className="flex gap-4 items-center">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Chord Set</label>
        <select
          value={chordType}
          onChange={(e) => onChordTypeChange(e.target.value as ChordType)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {CHORD_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Active Chords</label>
        <div className="flex gap-2 flex-wrap">
          {SCALE_DEGREES.map((degree) => {
            const isActive = activeDegrees.has(degree);
            return (
              <button
                key={degree}
                onClick={() => handleDegreeToggle(degree)}
                className={`px-3 py-2 rounded-md border-2 transition-colors text-sm font-semibold ${
                  isActive
                    ? 'bg-blue-500 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {getDegreeLabel(degree)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

