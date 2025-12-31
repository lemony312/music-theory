'use client';

import type { ScaleDegree } from '@/music/types';

type ScaleDegreeInputProps = {
  value: string;
  onChange: (value: string) => void;
  showOnlyCustomGroups: boolean;
  onShowOnlyCustomGroupsChange: (value: boolean) => void;
  enableCustomHighlight: boolean;
  onEnableCustomHighlightChange: (value: boolean) => void;
};

export default function ScaleDegreeInput({
  value,
  onChange,
  showOnlyCustomGroups,
  onShowOnlyCustomGroupsChange,
  enableCustomHighlight,
  onEnableCustomHighlightChange,
}: ScaleDegreeInputProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Highlight Scale Degrees
          </label>
          <label className="flex items-center gap-1 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={enableCustomHighlight}
              onChange={(e) => onEnableCustomHighlightChange(e.target.checked)}
              className="w-4 h-4"
            />
            <span>Enable</span>
          </label>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., [1,3,5] [2,4,6] or 1 3 5"
          disabled={!enableCustomHighlight}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        <p className="text-xs text-gray-500">
          Enter groups like [1,3,5] [2,4,6] or individual degrees like 1 3 5
        </p>
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={showOnlyCustomGroups}
          onChange={(e) => onShowOnlyCustomGroupsChange(e.target.checked)}
          disabled={!enableCustomHighlight}
          className="w-4 h-4 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <span className={!enableCustomHighlight ? 'text-gray-400' : ''}>Show only custom groups (hide chords)</span>
      </label>
    </div>
  );
}

