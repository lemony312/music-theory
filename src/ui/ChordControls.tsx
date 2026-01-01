'use client';

import type { ChordType } from '@/music/types';

type ChordControlsProps = {
  chordType: ChordType;
  onChordTypeChange: (type: ChordType) => void;
};

const CHORD_TYPES: { value: ChordType; label: string }[] = [
  { value: 'triad', label: 'Triads' },
  { value: 'seventh', label: '7th Chords' },
];

export default function ChordControls({
  chordType,
  onChordTypeChange,
}: ChordControlsProps) {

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
    </div>
  );
}

