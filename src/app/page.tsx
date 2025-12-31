'use client';

import { useState, useMemo, useEffect } from 'react';
import type { NoteName, ScaleType, ChordType, ScaleDegree, Key, Chord } from '@/music/types';
import type { Overlay } from '@/music/overlays';
import { STANDARD_TUNING } from '@/music/tuning';
import { generateScale } from '@/music/scales';
import { generateFretboardNotes } from '@/music/fretboard';
import { createScaleOverlay, createMultiChordOverlay, combineOverlays, createScaleDegreeOverlay, parseScaleDegreeGroups, createScaleDegreeGroupOverlay } from '@/music/overlays';
import { getChordByDegree, generateDiatonicTriads, generateDiatonicSevenths, getChordDegrees } from '@/music/chords';
import KeyControls from '@/ui/KeyControls';
import PositionControls from '@/ui/PositionControls';
import ChordControls from '@/ui/ChordControls';
import ScaleDegreeInput from '@/ui/ScaleDegreeInput';
import Fretboard from '@/ui/Fretboard';
import Legend from '@/ui/Legend';
import SelectedChordsPanel from '@/ui/SelectedChordsPanel';

export default function Home() {
  // Default state: C major key context
  const [keyRoot, setKeyRoot] = useState<NoteName>('C');
  const [scaleType, setScaleType] = useState<ScaleType>('major');
  const [startFret, setStartFret] = useState(0);
  const [endFret, setEndFret] = useState(9);
  const [chordType, setChordType] = useState<ChordType>('triad');
  const [activeDegrees, setActiveDegrees] = useState<Set<ScaleDegree>>(new Set([1]));
  const [showNoteNames, setShowNoteNames] = useState(false);
  const [scaleDegreeInput, setScaleDegreeInput] = useState<string>('');
  const [showOnlyCustomGroups, setShowOnlyCustomGroups] = useState(false);
  const [enableCustomHighlight, setEnableCustomHighlight] = useState(true);

  const key: Key = useMemo(() => ({ root: keyRoot, scale: scaleType }), [keyRoot, scaleType]);

  // Get scale notes for the key
  const scaleNotes = useMemo(() => {
    return generateScale(key.root, key.scale).slice(0, 7);
  }, [key]);

  // Generate fretboard notes
  const fretboardNotes = useMemo(() => {
    return generateFretboardNotes(STANDARD_TUNING, startFret, endFret);
  }, [startFret, endFret]);

  // Create a set of scale note positions for quick lookup (all scale notes in the fret range)
  const scaleNotePositionSet = useMemo(() => {
    const positionSet = new Set<string>();
    const scaleNoteSet = new Set(scaleNotes);
    for (const note of fretboardNotes) {
      if (scaleNoteSet.has(note.note)) {
        positionSet.add(`${note.position.string}-${note.position.fret}`);
      }
    }
    return positionSet;
  }, [scaleNotes, fretboardNotes]);

  // Get all positions in the fret range
  const positions = useMemo(() => {
    return fretboardNotes.map((note) => note.position);
  }, [fretboardNotes]);

  // Generate diatonic chords
  const diatonicChords = useMemo(() => {
    return chordType === 'triad'
      ? generateDiatonicTriads(key)
      : generateDiatonicSevenths(key);
  }, [key, chordType]);

  // Get active chords
  const activeChords = useMemo(() => {
    const chords = new Map<ScaleDegree, Chord>();
    for (const degree of activeDegrees) {
      chords.set(degree, getChordByDegree(key, degree, chordType));
    }
    return chords;
  }, [key, activeDegrees, chordType]);

  // Parse scale degree input into groups (e.g., [1,3,5] [2,4,6]) or individual degrees
  const scaleDegreeGroups = useMemo(() => {
    return parseScaleDegreeGroups(scaleDegreeInput);
  }, [scaleDegreeInput]);

  // Create overlays for ALL scale notes in the current range (not just 3NPS)
  // This ensures color coding works when frets are expanded
  const overlays = useMemo(() => {
    const scaleOverlays = createScaleOverlay(STANDARD_TUNING, scaleNotes, positions);
    
    // Only include chord overlays if not showing only custom groups
    const chordOverlays = (!showOnlyCustomGroups && activeChords.size > 0)
      ? createMultiChordOverlay(STANDARD_TUNING, activeChords, positions, key)
      : [];
    
    // Use group overlay if groups are detected and custom highlight is enabled
    const scaleDegreeOverlays: Overlay[] = (enableCustomHighlight && scaleDegreeGroups.length > 0)
      ? createScaleDegreeGroupOverlay(STANDARD_TUNING, scaleDegreeGroups, positions, key)
      : [];
    
    const allOverlays = [...scaleOverlays, ...chordOverlays, ...scaleDegreeOverlays];
    return combineOverlays(allOverlays);
  }, [scaleNotes, activeChords, positions, key, startFret, endFret, scaleDegreeGroups, showOnlyCustomGroups, enableCustomHighlight]);

  const handleFretRangeChange = (start: number, end: number) => {
    setStartFret(start);
    setEndFret(end);
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Guitar Fretboard - Music Theory</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Controls</h2>
          <div className="flex flex-col gap-4">
            <KeyControls
              keyRoot={keyRoot}
              scaleType={scaleType}
              onKeyRootChange={setKeyRoot}
              onScaleTypeChange={setScaleType}
            />
            <PositionControls
              startFret={startFret}
              endFret={endFret}
              onFretRangeChange={handleFretRangeChange}
            />
            <ChordControls
              chordType={chordType}
              onChordTypeChange={setChordType}
              activeDegrees={activeDegrees}
              onActiveDegreesChange={setActiveDegrees}
            />
            <ScaleDegreeInput
              value={scaleDegreeInput}
              onChange={setScaleDegreeInput}
              showOnlyCustomGroups={showOnlyCustomGroups}
              onShowOnlyCustomGroupsChange={setShowOnlyCustomGroups}
              enableCustomHighlight={enableCustomHighlight}
              onEnableCustomHighlightChange={setEnableCustomHighlight}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Fretboard</h2>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={showNoteNames}
                  onChange={(e) => setShowNoteNames(e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Show Note Names</span>
              </label>
              <div className="text-sm text-gray-600">
                <span className="font-semibold">Key Context:</span> {keyRoot} {scaleType === 'major' ? 'Major' : 'Natural Minor'}
              </div>
            </div>
          </div>
          <div className="mb-4">
            <Legend />
          </div>
          <Fretboard
            tuning={STANDARD_TUNING}
            startFret={startFret}
            endFret={endFret}
            overlays={overlays}
            keyContext={key}
            scaleNotePositions={scaleNotePositionSet}
            activeChords={activeChords}
            showNoteNames={showNoteNames}
          />
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <SelectedChordsPanel
            chords={diatonicChords}
            activeDegrees={activeDegrees}
            onChordSelect={(degree) => {
              const newDegrees = new Set(activeDegrees);
              const scaleDegree = degree as ScaleDegree;
              if (newDegrees.has(scaleDegree)) {
                newDegrees.delete(scaleDegree);
              } else {
                newDegrees.add(scaleDegree);
              }
              setActiveDegrees(newDegrees);
            }}
            keyContext={key}
          />
        </div>
      </div>
    </main>
  );
}

