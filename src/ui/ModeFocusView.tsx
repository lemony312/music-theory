'use client';

import { useState } from 'react';
import type { NoteName, ScaleType, Mode } from '@/music/types';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import { generateMajorScale } from '@/music/scales';
import { getModeFromMajorKey, getModeRoot } from '@/music/modes';
import {
  getModeBrightness,
  getModeCharacteristic,
  getModeMood,
  diffScaleNotes,
} from '@/music/modeAnalysis';

type Props = {
  root: NoteName;
  mode: Mode;
  parentKey: { root: NoteName; scale: ScaleType };
  onNavigate: (node: FocusNode) => void;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
};

const ALL_MODES: Mode[] = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
];

function capitalizeMode(mode: Mode): string {
  return mode.charAt(0).toUpperCase() + mode.slice(1);
}

function brightnessBadgeColor(brightness: number): string {
  if (brightness >= 1) return 'bg-yellow-100 text-yellow-800';
  if (brightness === 0) return 'bg-green-100 text-green-800';
  if (brightness >= -2) return 'bg-blue-100 text-blue-800';
  return 'bg-purple-100 text-purple-800';
}

export default function ModeFocusView({
  root,
  mode,
  parentKey,
  onNavigate,
  onKeyChange,
}: Props) {
  const [collapsedSiblings, setCollapsedSiblings] = useState(false);

  const modeNotes = getModeFromMajorKey(parentKey.root, mode).slice(0, 7);
  const brightness = getModeBrightness(mode);
  const characteristic = getModeCharacteristic(mode);
  const mood = getModeMood(mode);

  // Compare to parent major scale
  const parentScale = generateMajorScale(parentKey.root);
  const diff = diffScaleNotes(parentScale, modeNotes);

  // Get sibling modes (all modes from the same parent key)
  const siblingModes = ALL_MODES.filter((m) => m !== mode).map((m) => ({
    mode: m,
    root: getModeRoot(parentKey.root, m),
    brightness: getModeBrightness(m),
  }));

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800">
          Mode: {root} {capitalizeMode(mode)}
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Parent key: {parentKey.root} {parentKey.scale === 'major' ? 'Major' : 'Minor'}
        </p>
        <p className="text-sm text-slate-600">Scale notes: {modeNotes.join(' - ')}</p>
      </div>

      {/* Mode Properties */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Brightness */}
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50">
          <span className="text-sm font-semibold text-slate-700">Brightness</span>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-medium px-2 py-1 rounded ${brightnessBadgeColor(brightness)}`}
            >
              {brightness > 0 ? '+' : ''}
              {brightness}
            </span>
            <span className="text-xs text-slate-600">
              {brightness > 0
                ? 'Bright'
                : brightness === 0
                  ? 'Neutral'
                  : brightness >= -2
                    ? 'Medium dark'
                    : 'Very dark'}
            </span>
          </div>
        </div>

        {/* Characteristic */}
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50">
          <span className="text-sm font-semibold text-slate-700">Characteristic</span>
          <span className="text-sm text-slate-800 font-mono">{characteristic}</span>
        </div>

        {/* Mood */}
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 sm:col-span-2">
          <span className="text-sm font-semibold text-slate-700">Mood</span>
          <span className="text-sm text-slate-600">{mood}</span>
        </div>
      </div>

      {/* What Changed */}
      <div className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50">
        <span className="text-sm font-semibold text-slate-700">
          What Changed (vs {parentKey.root} Major)
        </span>
        {diff.added.length === 0 && diff.removed.length === 0 ? (
          <span className="text-sm text-slate-600">No changes (same as parent major scale)</span>
        ) : (
          <div className="flex flex-col gap-1 text-sm">
            {diff.removed.length > 0 && (
              <div>
                <span className="text-red-700 font-medium">Removed: </span>
                <span className="text-slate-800">{diff.removed.join(', ')}</span>
              </div>
            )}
            {diff.added.length > 0 && (
              <div>
                <span className="text-green-700 font-medium">Added: </span>
                <span className="text-slate-800">{diff.added.join(', ')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Apply Key Button */}
      {onKeyChange && (
        <button
          type="button"
          onClick={() => onKeyChange(root, 'major')}
          className="self-start px-4 py-2 text-sm font-medium rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
        >
          Apply {root} {capitalizeMode(mode)} as Key
        </button>
      )}

      {/* Sibling Modes */}
      <div>
        <button
          type="button"
          onClick={() => setCollapsedSiblings(!collapsedSiblings)}
          className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform ${collapsedSiblings ? '' : 'rotate-90'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Sibling Modes (from {parentKey.root} Major)
        </button>

        {!collapsedSiblings && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {siblingModes.map((sm) => (
              <div
                key={sm.mode}
                onClick={() =>
                  onNavigate({
                    kind: 'mode',
                    root: sm.root,
                    mode: sm.mode,
                    parentKey,
                  })
                }
                className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    {sm.root} {capitalizeMode(sm.mode)}
                  </span>
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${brightnessBadgeColor(sm.brightness)}`}
                  >
                    {sm.brightness > 0 ? '+' : ''}
                    {sm.brightness}
                  </span>
                </div>
                <span className="text-sm text-slate-600">{getModeCharacteristic(sm.mode)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
