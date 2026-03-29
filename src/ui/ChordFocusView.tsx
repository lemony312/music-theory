'use client';

import { useState } from 'react';
import type { Chord, ChordType, Key, NoteName, ScaleType } from '@/music/types';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import { getDiatonicSubstitutions, getTritoneSubstitution } from '@/music/chordSubstitutions';
import { getHarmonyFunction } from '@/music/harmonyFunctions';
import { formatChordNameShort, getDegreeLabel } from '@/music/notation';
import { generateScale } from '@/music/scales';
import { getScaleDegree } from '@/music/degrees';
import { getCommonTones, getVoiceLeadingSmoothness, getStepwiseMotions, analyzeGuideTones } from '@/music/voiceLeading';
import { getChordByDegree } from '@/music/chords';
import InlineChordDiagram from '@/ui/InlineChordDiagram';

type Props = {
  chord: Chord;
  degree: number;
  inKey: Key;
  chordType: ChordType;
  onNavigate: (node: FocusNode) => void;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
  onDiagramChordSelect?: (chord: Chord) => void;
};

type ChordInKey = {
  keyRoot: NoteName;
  keyScale: ScaleType;
  degree: number;
  roman: string;
};

const ALL_MAJOR_KEYS: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function getHarmonyFunctionLabel(func: string): string {
  return func.charAt(0).toUpperCase() + func.slice(1);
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

function findChordInKey(
  chord: Chord,
  keyRoot: NoteName,
  keyScale: ScaleType,
  chordType: ChordType
): { degree: number; roman: string } | null {
  const scale = generateScale(keyRoot, keyScale);

  // Find which scale degree has the chord root
  const degree = scale.findIndex(note => note === chord.root);
  if (degree === -1) {
    return null;
  }

  const degreeNum = degree + 1;

  // Get the expected quality for this degree
  const roman = getDegreeLabel(degreeNum, { scaleType: keyScale, chordType });

  return { degree: degreeNum, roman };
}

export default function ChordFocusView({
  chord,
  degree,
  inKey,
  chordType,
  onNavigate,
  onKeyChange,
  onDiagramChordSelect,
}: Props) {
  const [diatonicCollapsed, setDiatonicCollapsed] = useState(false);
  const [tritoneCollapsed, setTritoneCollapsed] = useState(false);
  const [otherKeysCollapsed, setOtherKeysCollapsed] = useState(false);
  const [voiceLeadingCollapsed, setVoiceLeadingCollapsed] = useState(false);

  const chordName = formatChordNameShort(chord);
  const harmonyFunc = getHarmonyFunction(degree, inKey.scale);
  const harmonyLabel = getHarmonyFunctionLabel(harmonyFunc);
  const harmonyColor = getHarmonyFunctionColor(harmonyFunc);

  // Get diatonic substitutions
  const diatonicSubs = getDiatonicSubstitutions(chord, inKey, chordType);

  // Get tritone substitution (only for dominant 7ths)
  const tritoneSub = getTritoneSubstitution(chord);

  // Find this chord in other keys
  const chordInOtherKeys: ChordInKey[] = [];
  ALL_MAJOR_KEYS.forEach((keyRoot) => {
    const result = findChordInKey(chord, keyRoot, 'major', chordType);
    if (result && !(keyRoot === inKey.root && inKey.scale === 'major')) {
      chordInOtherKeys.push({
        keyRoot,
        keyScale: 'major',
        degree: result.degree,
        roman: result.roman,
      });
    }
  });

  // Voice leading analysis to all diatonic chords
  const voiceLeadingAnalysis = [];
  for (let targetDegree = 1; targetDegree <= 7; targetDegree++) {
    if (targetDegree === degree) continue; // Skip current chord

    const targetChord = getChordByDegree(inKey, targetDegree, chordType);
    const commonTones = getCommonTones(chord, targetChord);
    const smoothness = getVoiceLeadingSmoothness(chord, targetChord);
    const stepwiseMotions = getStepwiseMotions(chord, targetChord);
    const guideTones = analyzeGuideTones(chord, targetChord);

    voiceLeadingAnalysis.push({
      degree: targetDegree,
      chord: targetChord,
      commonTones,
      smoothness,
      stepwiseMotions,
      guideTones,
    });
  }

  // Sort by smoothness (smoothest first)
  voiceLeadingAnalysis.sort((a, b) => a.smoothness - b.smoothness);

  const handleChordClick = (targetChord: Chord, targetDegree: number) => {
    if (onDiagramChordSelect) {
      onDiagramChordSelect(targetChord);
    }
    onNavigate({
      kind: 'chord',
      chord: targetChord,
      degree: targetDegree,
      inKey: { root: inKey.root, scale: inKey.scale },
    });
  };

  const getSmoothnessColor = (score: number): string => {
    if (score <= 3) return 'bg-green-100 text-green-800 border-green-200';
    if (score <= 6) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800">
          Chord: {chordName}
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Notes: {chord.notes.join(' - ')}
        </p>
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-xs font-medium px-2 py-1 rounded ${harmonyColor}`}>
            {harmonyLabel} Function
          </span>
        </div>
        <div className="flex justify-center mt-3">
          <InlineChordDiagram chord={chord} />
        </div>
      </div>

      {/* Diatonic Substitutions */}
      {diatonicSubs.length > 0 && (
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
            Diatonic Substitutions
          </button>

          {!diatonicCollapsed && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {diatonicSubs.map((sub) => {
                const subChordName = formatChordNameShort(sub.chord);
                return (
                  <div
                    key={`${sub.chord.root}-${sub.degree}`}
                    onClick={() => handleChordClick(sub.chord, sub.degree)}
                    className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">{sub.roman}</span>
                      <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                        {sub.sharedNotes.length} shared
                      </span>
                    </div>
                    <span className="text-sm text-slate-600">{subChordName}</span>
                    <span className="text-xs text-slate-500">
                      Shared: {sub.sharedNotes.join(', ')}
                    </span>
                    <div className="flex justify-center mt-2">
                      <InlineChordDiagram chord={sub.chord} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tritone Substitution */}
      {tritoneSub && (
        <div>
          <button
            type="button"
            onClick={() => setTritoneCollapsed(!tritoneCollapsed)}
            className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform ${tritoneCollapsed ? '' : 'rotate-90'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Tritone Substitution
          </button>

          {!tritoneCollapsed && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                onClick={() => {
                  if (onDiagramChordSelect) {
                    onDiagramChordSelect(tritoneSub);
                  }
                }}
                className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
              >
                <span className="font-semibold text-slate-800">
                  {formatChordNameShort(tritoneSub)}
                </span>
                <span className="text-sm text-slate-600">
                  Notes: {tritoneSub.notes.join(' - ')}
                </span>
                <span className="text-xs text-slate-500">
                  Tritone (6 semitones) from {chord.root}
                </span>
                <div className="flex justify-center mt-2">
                  <InlineChordDiagram chord={tritoneSub} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Voice Leading */}
      {voiceLeadingAnalysis.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setVoiceLeadingCollapsed(!voiceLeadingCollapsed)}
            className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform ${voiceLeadingCollapsed ? '' : 'rotate-90'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Voice Leading
          </button>

          {!voiceLeadingCollapsed && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {voiceLeadingAnalysis.map((analysis) => {
                const targetChordName = formatChordNameShort(analysis.chord);
                const roman = getDegreeLabel(analysis.degree, { scaleType: inKey.scale, chordType });
                const smoothnessColor = getSmoothnessColor(analysis.smoothness);

                return (
                  <div
                    key={`vl-${analysis.degree}`}
                    onClick={() => handleChordClick(analysis.chord, analysis.degree)}
                    className={`flex flex-col gap-2 p-3 rounded-lg border ${smoothnessColor} hover:opacity-80 cursor-pointer transition-opacity shadow-sm`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">{roman}</span>
                      <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-white bg-opacity-60">
                        Score: {analysis.smoothness}
                      </span>
                    </div>
                    <span className="text-sm text-slate-700">{targetChordName}</span>

                    <div className="flex justify-center mt-2">
                      <InlineChordDiagram chord={analysis.chord} />
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div>
                        Common tones: {analysis.commonTones.length > 0 ? analysis.commonTones.join(', ') : 'none'}
                      </div>

                      {analysis.stepwiseMotions.length > 0 && (
                        <div>
                          Motions:
                          <ul className="ml-2 mt-0.5 space-y-0.5">
                            {analysis.stepwiseMotions.map((motion, idx) => (
                              <li key={idx}>
                                {motion.from} → {motion.to} ({motion.semitones}st)
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {analysis.guideTones && (
                        <div className="mt-1 pt-1 border-t border-slate-300">
                          <div className="font-medium">Guide Tones:</div>
                          <ul className="ml-2 mt-0.5 space-y-0.5">
                            <li>
                              3rd: {analysis.guideTones.thirdResolution.from} → {analysis.guideTones.thirdResolution.to}
                              <span className="ml-1 text-slate-500">({analysis.guideTones.thirdResolution.motion})</span>
                            </li>
                            <li>
                              7th: {analysis.guideTones.seventhResolution.from} → {analysis.guideTones.seventhResolution.to}
                              <span className="ml-1 text-slate-500">({analysis.guideTones.seventhResolution.motion})</span>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* This Chord in Other Keys */}
      {chordInOtherKeys.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setOtherKeysCollapsed(!otherKeysCollapsed)}
            className="flex items-center gap-2 text-md font-semibold text-slate-700 mb-3 hover:text-slate-900 transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform ${otherKeysCollapsed ? '' : 'rotate-90'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            This Chord in Other Keys
          </button>

          {!otherKeysCollapsed && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {chordInOtherKeys.map((keyInfo) => (
                <div
                  key={`${keyInfo.keyRoot}-${keyInfo.keyScale}`}
                  onClick={() =>
                    onNavigate({ kind: 'key', root: keyInfo.keyRoot, scale: keyInfo.keyScale })
                  }
                  className="flex flex-col gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      {keyInfo.keyRoot} Major
                    </span>
                    <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                      {keyInfo.roman}
                    </span>
                  </div>
                  {onKeyChange && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onKeyChange(keyInfo.keyRoot, keyInfo.keyScale);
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
      )}
    </div>
  );
}
