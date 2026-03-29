'use client';

import { useState } from 'react';
import type { NoteName, ScaleType, Key, Mode, ChordType, Chord } from '@/music/types';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import { getNextFifth, getPrevFifth, getCircleDistance } from '@/music/circleOfFifths';
import { generateScale, getRelativeMinor, getRelativeMajor } from '@/music/scales';
import { getModeRoot } from '@/music/modes';
import { getModeBrightness } from '@/music/modeAnalysis';
import { generateDiatonicTriads, generateDiatonicSevenths } from '@/music/chords';
import { getDegreeLabel, formatChordNameShort } from '@/music/notation';
import { getHarmonyFunction } from '@/music/harmonyFunctions';
import { PROGRESSION_TEMPLATES, filterTemplates } from '@/music/progressionTemplates';
import InlineChordDiagram from '@/ui/InlineChordDiagram';

type Props = {
  keyContext: Key;
  chordType: ChordType;
  onNavigate: (node: FocusNode) => void;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
  onDiagramChordSelect?: (chord: Chord) => void;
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

function brightnessBadgeColor(brightness: number): string {
  if (brightness >= 1) return 'bg-yellow-100 text-yellow-800';
  if (brightness === 0) return 'bg-green-100 text-green-800';
  if (brightness >= -2) return 'bg-blue-100 text-blue-800';
  return 'bg-purple-100 text-purple-800';
}

function getHarmonyFunctionColor(func: string): string {
  switch (func) {
    case 'tonic':
      return 'bg-blue-100 text-blue-800';
    case 'predominant':
      return 'bg-yellow-100 text-yellow-800';
    case 'dominant':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getHarmonyFunctionLabel(func: string): string {
  return func.charAt(0).toUpperCase() + func.slice(1);
}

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

export default function KeyFocusView({
  keyContext,
  chordType,
  onNavigate,
  onKeyChange,
  onDiagramChordSelect
}: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [collapsedModes, setCollapsedModes] = useState(false);
  const [diatonicCollapsed, setDiatonicCollapsed] = useState(false);
  const [templatesCollapsed, setTemplatesCollapsed] = useState(false);
  const scaleNotes = generateScale(keyContext.root, keyContext.scale).slice(0, 7);
  const relatedKeys = getRelatedKeys(keyContext);

  // Get featured progression templates (easy to intermediate)
  const featuredTemplates = filterTemplates(PROGRESSION_TEMPLATES, { maxDifficulty: 2 }).slice(0, 6);

  // Get modes from the current key (using major scale as parent)
  const parentRoot = keyContext.scale === 'major' ? keyContext.root : getRelativeMajor(keyContext.root);
  const modes = ALL_MODES.map((mode) => ({
    mode,
    root: getModeRoot(parentRoot, mode),
    brightness: getModeBrightness(mode),
  }));

  // Get diatonic chords
  const diatonicChords = chordType === 'triad'
    ? generateDiatonicTriads(keyContext)
    : generateDiatonicSevenths(keyContext);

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

      {/* Modes */}
      <div>
        <button
          type="button"
          onClick={() => setCollapsedModes(!collapsedModes)}
          className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform ${collapsedModes ? '' : 'rotate-90'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Modes (from {parentRoot} Major)
        </button>

        {!collapsedModes && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {modes.map((m) => (
              <div
                key={m.mode}
                onClick={() =>
                  onNavigate({
                    kind: 'mode',
                    root: m.root,
                    mode: m.mode,
                    parentKey: { root: parentRoot, scale: 'major' },
                  })
                }
                className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    {m.root} {capitalizeMode(m.mode)}
                  </span>
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${brightnessBadgeColor(m.brightness)}`}
                  >
                    {m.brightness > 0 ? '+' : ''}
                    {m.brightness}
                  </span>
                </div>
                <span className="text-sm text-slate-600">
                  {m.mode === 'ionian' ? 'Major scale' : m.mode === 'aeolian' ? 'Natural minor' : `Mode ${ALL_MODES.indexOf(m.mode) + 1}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Diatonic Chords */}
      <div>
        <button
          type="button"
          onClick={() => setDiatonicCollapsed(!diatonicCollapsed)}
          className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform ${diatonicCollapsed ? '' : 'rotate-90'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Diatonic Chords
        </button>

        {!diatonicCollapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {diatonicChords.map((chord, index) => {
              const degree = index + 1;
              const roman = getDegreeLabel(degree, {
                scaleType: keyContext.scale,
                chordType
              });
              const chordName = formatChordNameShort(chord);
              const harmonyFunc = getHarmonyFunction(degree, keyContext.scale);
              const harmonyLabel = getHarmonyFunctionLabel(harmonyFunc);
              const harmonyColor = getHarmonyFunctionColor(harmonyFunc);

              return (
                <div
                  key={`${chord.root}-${degree}`}
                  onClick={() => {
                    if (onDiagramChordSelect) {
                      onDiagramChordSelect(chord);
                    }
                    onNavigate({
                      kind: 'chord',
                      chord,
                      degree,
                      inKey: { root: keyContext.root, scale: keyContext.scale },
                    });
                  }}
                  className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">{roman}</span>
                    <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${harmonyColor}`}>
                      {harmonyLabel}
                    </span>
                  </div>
                  <span className="text-sm text-slate-600">{chordName}</span>
                  <div className="flex justify-center mt-2">
                    <InlineChordDiagram chord={chord} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Featured Progression Templates */}
      <div>
        <button
          type="button"
          onClick={() => setTemplatesCollapsed(!templatesCollapsed)}
          className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform ${templatesCollapsed ? '' : 'rotate-90'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Featured Progression Templates
        </button>

        {!templatesCollapsed && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {featuredTemplates.map((template) => (
                <div
                  key={template.id}
                  onClick={() =>
                    onNavigate({ kind: 'progressions', subKind: 'templates' })
                  }
                  className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-semibold text-slate-800 text-sm leading-tight">{template.name}</span>
                    <span className="text-xs text-slate-600" title={`Difficulty: ${template.difficulty}/5`}>
                      {'★'.repeat(template.difficulty)}{'☆'.repeat(5 - template.difficulty)}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-600">
                    {template.numerals.join(' - ')}
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {template.genres.slice(0, 2).map(genre => (
                      <span
                        key={genre}
                        className="text-xs px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-medium"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'progressions', subKind: 'templates' })}
              className="w-full py-2 px-4 text-sm font-medium rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
            >
              See All {PROGRESSION_TEMPLATES.length} Templates
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
