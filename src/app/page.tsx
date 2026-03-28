'use client';

import { useState, useMemo, useCallback } from 'react';
import type { NoteName, ScaleType, ChordType, ScaleDegree, Key, Chord } from '@/music/types';
import type { Overlay } from '@/music/overlays';
import type { GeneratedChord } from '@/music/progressionGenerator';
import { STANDARD_TUNING } from '@/music/tuning';
import { generateScale } from '@/music/scales';
import { generateFretboardNotes } from '@/music/fretboard';
import { createScaleOverlay, createMultiChordOverlay, combineOverlays, parseScaleDegreeGroups, createScaleDegreeGroupOverlay, createProgressionChordOverlay } from '@/music/overlays';
import { getChordByDegree, generateDiatonicTriads, generateDiatonicSevenths, getChordDegrees } from '@/music/chords';
import { getChordShapesForChord } from '@/music/chordShapes';
import type { ChordOverlayData } from '@/ui/FretboardChordOverlay';
import KeyControls from '@/ui/KeyControls';
import PositionControls from '@/ui/PositionControls';
import ChordControls from '@/ui/ChordControls';
import ScaleDegreeInput from '@/ui/ScaleDegreeInput';
import Fretboard from '@/ui/Fretboard';
import Legend from '@/ui/Legend';
import ChordsAndProgressionPanel from '@/ui/ChordsAndProgressionPanel';
import ChordDiagram from '@/ui/ChordDiagram';
import { formatChordNameShort } from '@/music/notation';

export default function Home() {
  // Default state: C major key context
  const [keyRoot, setKeyRoot] = useState<NoteName>('C');
  const [scaleType, setScaleType] = useState<ScaleType>('major');
  const [startFret, setStartFret] = useState(0);
  const [endFret, setEndFret] = useState(9);
  const [chordType, setChordType] = useState<ChordType>('triad');
  const [activeDegrees, setActiveDegrees] = useState<Set<ScaleDegree>>(new Set());
  const [showNoteNames, setShowNoteNames] = useState(false);
  const [scaleDegreeInput, setScaleDegreeInput] = useState<string>('');
  const [showOnlyCustomGroups, setShowOnlyCustomGroups] = useState(false);
  const [enableCustomHighlight, setEnableCustomHighlight] = useState(true);
  const [selectedProgressionChords, setSelectedProgressionChords] = useState<Set<string>>(new Set());
  const [progressionChordsMap, setProgressionChordsMap] = useState<Map<string, GeneratedChord>>(new Map());

  // Chord diagram selection state — which chord's shapes are displayed
  const [diagramChord, setDiagramChord] = useState<Chord | null>(null);
  const [diagramVariantIndex, setDiagramVariantIndex] = useState(0);


  const key: Key = useMemo(() => ({ root: keyRoot, scale: scaleType }), [keyRoot, scaleType]);

  // Default diagram chord to the I chord when key/chordType changes
  const defaultChord = useMemo(() => getChordByDegree({ root: keyRoot, scale: scaleType }, 1, chordType), [keyRoot, scaleType, chordType]);

  // The chord whose shapes are shown — defaults to I chord
  const activeDiagramChord = diagramChord ?? defaultChord;

  // Build chord overlay data from the selected chord
  const chordOverlay = useMemo((): ChordOverlayData | null => {
    const rawShapes = getChordShapesForChord(activeDiagramChord);
    if (rawShapes.length === 0) return null;
    const shapes = [...rawShapes].sort((a, b) => (a.style === 'jazz' ? 1 : 0) - (b.style === 'jazz' ? 1 : 0));
    const idx = Math.min(diagramVariantIndex, shapes.length - 1);
    return { chord: activeDiagramChord, shape: shapes[idx], shapes, variantIndex: idx };
  }, [activeDiagramChord, diagramVariantIndex]);

  const handleDiagramChordSelect = useCallback((chord: Chord) => {
    setDiagramChord(chord);
    setDiagramVariantIndex(0);
  }, []);

  const handleOverlayVariantChange = useCallback((index: number) => {
    setDiagramVariantIndex(index);
  }, []);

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

  // Create overlays for progression chords (to highlight notes including sharps/flats)
  const progressionChordOverlays = useMemo(() => {
    if (showOnlyCustomGroups || selectedProgressionChords.size === 0) {
      return [];
    }

    const selected = Array.from(selectedProgressionChords)
      .map((id) => progressionChordsMap.get(id))
      .filter((g): g is GeneratedChord => g !== undefined);

    return createProgressionChordOverlay(STANDARD_TUNING, selected, positions, key);
  }, [selectedProgressionChords, progressionChordsMap, positions, showOnlyCustomGroups, key]);

  // Create overlays for ALL scale notes in the current range (not just 3NPS)
  // This ensures color coding works when frets are expanded
  const overlays = useMemo(() => {
    const scaleOverlays = createScaleOverlay(STANDARD_TUNING, scaleNotes, positions, key);
    
    // Only include chord overlays if not showing only custom groups
    // But exclude chord overlays if we have progression chords selected (progression chords take precedence)
    const chordOverlays = (!showOnlyCustomGroups && activeChords.size > 0 && selectedProgressionChords.size === 0)
      ? createMultiChordOverlay(STANDARD_TUNING, activeChords, positions, key)
      : [];
    
    // Use group overlay if groups are detected and custom highlight is enabled
    const scaleDegreeOverlays: Overlay[] = (enableCustomHighlight && scaleDegreeGroups.length > 0)
      ? createScaleDegreeGroupOverlay(STANDARD_TUNING, scaleDegreeGroups, positions, key)
      : [];
    
    // Put progression chord overlays LAST so they take precedence when combined
    const allOverlays = [...scaleOverlays, ...chordOverlays, ...scaleDegreeOverlays, ...progressionChordOverlays];
    return combineOverlays(allOverlays);
  }, [scaleNotes, activeChords, positions, key, startFret, endFret, scaleDegreeGroups, showOnlyCustomGroups, enableCustomHighlight, progressionChordOverlays, selectedProgressionChords]);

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
            chordOverlay={chordOverlay}
            onOverlayVariantChange={handleOverlayVariantChange}
          />
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <ChordsAndProgressionPanel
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
            onActiveDegreesChange={(degrees) => {
              // Directly set the active degrees (used for tab switching)
              const scaleDegrees = new Set<ScaleDegree>();
              degrees.forEach(deg => {
                if (deg >= 1 && deg <= 7) {
                  scaleDegrees.add(deg as ScaleDegree);
                }
              });
              setActiveDegrees(scaleDegrees);
            }}
            onProgressionChordSelect={(chord, isSelected) => {
              if (isSelected) {
                setProgressionChordsMap(prev => {
                  const newMap = new Map(prev);
                  newMap.set(chord.id, chord);
                  return newMap;
                });
                setSelectedProgressionChords(prev => new Set(prev).add(chord.id));
              } else {
                setProgressionChordsMap(prev => {
                  const newMap = new Map(prev);
                  newMap.delete(chord.id);
                  return newMap;
                });
                setSelectedProgressionChords(prev => {
                  const newSet = new Set(prev);
                  newSet.delete(chord.id);
                  return newSet;
                });
              }
            }}
            onKeyChange={(root, scale) => {
              setKeyRoot(root);
              setScaleType(scale);
            }}
            onDiagramChordSelect={handleDiagramChordSelect}
            keyContext={key}
            chordType={chordType}
          />
        </div>

        {/* Chord Shapes — always visible, click chord cards above to change */}
        {chordOverlay && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Chord Shapes — {formatChordNameShort(chordOverlay.chord)}
            </h2>
            <p className="text-xs text-gray-500 mb-3">Click a chord card above to view its shapes. Click a shape to show it on the fretboard.</p>
            <div className="flex gap-4 flex-wrap">
              {chordOverlay.shapes.map((shape, i) => (
                <div
                  key={i}
                  className={`cursor-pointer rounded-lg border-2 transition-colors ${
                    i === chordOverlay.variantIndex
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                  onClick={() => handleOverlayVariantChange(i)}
                >
                  <ChordDiagram
                    shape={shape}
                    label={shape.variantLabel ?? `${shape.style === 'jazz' ? 'Jazz' : 'Pop'} ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

