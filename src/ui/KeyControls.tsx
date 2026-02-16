'use client';

import type { NoteName, ScaleType } from '@/music/types';

type KeyControlsProps = {
  keyRoot: NoteName;
  scaleType: ScaleType;
  onKeyRootChange: (root: NoteName) => void;
  onScaleTypeChange: (type: ScaleType) => void;
};

const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALE_TYPES: { value: ScaleType; label: string }[] = [
  { value: 'major', label: 'Major' },
  { value: 'naturalMinor', label: 'Natural Minor' },
];

export default function KeyControls({
  keyRoot,
  scaleType,
  onKeyRootChange,
  onScaleTypeChange,
}: KeyControlsProps) {
  return (
    <div className="flex gap-4 items-center">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Key Root</label>
        <select
          value={keyRoot}
          onChange={(e) => onKeyRootChange(e.target.value as NoteName)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {NOTE_NAMES.map((note) => (
            <option key={note} value={note}>
              {note}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Scale Type</label>
        <select
          value={scaleType}
          onChange={(e) => onScaleTypeChange(e.target.value as ScaleType)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {SCALE_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}



