'use client';

import { useState } from 'react';
import type { NoteName, ScaleType, Key } from '@/music/types';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import { getNextFifth, getPrevFifth, getCircleDistance } from '@/music/circleOfFifths';
import { generateScale, getRelativeMinor, getRelativeMajor } from '@/music/scales';

type Props = {
  keyContext: Key;
  onNavigate: (node: FocusNode) => void;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
};

type RelatedKey = {
  root: NoteName;
  scale: ScaleType;
  label: string;
  relationship: string;
  distance: number;
  sharedCount: number;
};

function getScaleLabel(scale: ScaleType): string {
  if (scale === 'major') return 'Major';
  if (scale === 'naturalMinor') return 'Minor';
  return scale;
}

function countSharedNotes(rootA: NoteName, scaleA: ScaleType, rootB: NoteName, scaleB: ScaleType): number {
  const notesA = new Set(generateScale(rootA, scaleA).slice(0, 7));
  const notesB = generateScale(rootB, scaleB).slice(0, 7);
  return notesB.filter(n => notesA.has(n)).length;
}

function getRelatedKeys(keyContext: Key): RelatedKey[] {
  const { root, scale } = keyContext;
  const isMajor = scale === 'major';
  const results: RelatedKey[] = [];

  // 1. Dominant (up a 5th)
  const dominant = getNextFifth(root);
  results.push({
    root: dominant,
    scale: 'major',
    label: `${dominant} Major`,
    relationship: 'Dominant (V)',
    distance: getCircleDistance(root, dominant),
    sharedCount: countSharedNotes(root, scale, dominant, 'major'),
  });

  // 2. Subdominant (down a 5th)
  const subdominant = getPrevFifth(root);
  results.push({
    root: subdominant,
    scale: 'major',
    label: `${subdominant} Major`,
    relationship: 'Subdominant (IV)',
    distance: getCircleDistance(root, subdominant),
    sharedCount: countSharedNotes(root, scale, subdominant, 'major'),
  });

  // 3. Relative minor/major
  if (isMajor) {
    const relMinor = getRelativeMinor(root);
    results.push({
      root: relMinor,
      scale: 'naturalMinor',
      label: `${relMinor} Minor`,
      relationship: 'Relative Minor',
      distance: 0,
      sharedCount: countSharedNotes(root, scale, relMinor, 'naturalMinor'),
    });
  } else {
    const relMajor = getRelativeMajor(root);
    results.push({
      root: relMajor,
      scale: 'major',
      label: `${relMajor} Major`,
      relationship: 'Relative Major',
      distance: 0,
      sharedCount: countSharedNotes(root, scale, relMajor, 'major'),
    });
  }

  // 4. Parallel major/minor
  if (isMajor) {
    results.push({
      root,
      scale: 'naturalMinor',
      label: `${root} Minor`,
      relationship: 'Parallel Minor',
      distance: 3,
      sharedCount: countSharedNotes(root, scale, root, 'naturalMinor'),
    });
  } else {
    results.push({
      root,
      scale: 'major',
      label: `${root} Major`,
      relationship: 'Parallel Major',
      distance: 3,
      sharedCount: countSharedNotes(root, scale, root, 'major'),
    });
  }

  // 5. Relative minor of dominant
  const relMinorDom = getRelativeMinor(dominant);
  results.push({
    root: relMinorDom,
    scale: 'naturalMinor',
    label: `${relMinorDom} Minor`,
    relationship: 'Relative Minor of Dominant',
    distance: getCircleDistance(root, relMinorDom),
    sharedCount: countSharedNotes(root, scale, relMinorDom, 'naturalMinor'),
  });

  // 6. Relative minor of subdominant
  const relMinorSub = getRelativeMinor(subdominant);
  results.push({
    root: relMinorSub,
    scale: 'naturalMinor',
    label: `${relMinorSub} Minor`,
    relationship: 'Relative Minor of Subdominant',
    distance: getCircleDistance(root, relMinorSub),
    sharedCount: countSharedNotes(root, scale, relMinorSub, 'naturalMinor'),
  });

  return results;
}

function distanceBadgeColor(distance: number): string {
  if (distance === 0) return 'bg-green-100 text-green-800';
  if (distance === 1) return 'bg-blue-100 text-blue-800';
  if (distance <= 3) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}

export default function KeyFocusView({ keyContext, onNavigate, onKeyChange }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const scaleNotes = generateScale(keyContext.root, keyContext.scale).slice(0, 7);
  const relatedKeys = getRelatedKeys(keyContext);

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800">
          Key: {keyContext.root} {getScaleLabel(keyContext.scale)}
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Scale notes: {scaleNotes.join(' - ')}
        </p>
      </div>

      {/* Nearby Keys */}
      <div>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform ${collapsed ? '' : 'rotate-90'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Nearby Keys
        </button>

        {!collapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedKeys.map((rk) => (
              <div
                key={`${rk.root}-${rk.scale}-${rk.relationship}`}
                onClick={() =>
                  onNavigate({ kind: 'key', root: rk.root, scale: rk.scale })
                }
                className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{rk.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${distanceBadgeColor(rk.distance)}`}>
                      dist {rk.distance}
                    </span>
                    <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                      {rk.sharedCount}/7 shared
                    </span>
                  </div>
                </div>
                <span className="text-sm text-slate-600">{rk.relationship}</span>
                {onKeyChange && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onKeyChange(rk.root, rk.scale);
                    }}
                    className="self-start mt-1 px-2 py-1 text-xs font-medium rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                  >
                    Apply
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
