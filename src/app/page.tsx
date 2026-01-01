'use client';

import { useState, useMemo, useEffect } from 'react';
import type { NoteName, ScaleType, ChordType, ScaleDegree, Key, Chord } from '@/music/types';
import type { Overlay } from '@/music/overlays';
import type { GeneratedChord } from '@/music/progressionGenerator';
import { STANDARD_TUNING } from '@/music/tuning';
import { generateScale } from '@/music/scales';
import { generateFretboardNotes, getNoteAtPosition } from '@/music/fretboard';
import { getScaleDegree } from '@/music/degrees';
import { createScaleOverlay, createMultiChordOverlay, combineOverlays, createScaleDegreeOverlay, parseScaleDegreeGroups, createScaleDegreeGroupOverlay } from '@/music/overlays';
import { getChordByDegree, generateDiatonicTriads, generateDiatonicSevenths, getChordDegrees } from '@/music/chords';
import KeyControls from '@/ui/KeyControls';
import PositionControls from '@/ui/PositionControls';
import ChordControls from '@/ui/ChordControls';
import ScaleDegreeInput from '@/ui/ScaleDegreeInput';
import Fretboard from '@/ui/Fretboard';
import Legend from '@/ui/Legend';
import ChordsAndProgressionPanel from '@/ui/ChordsAndProgressionPanel';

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

  // Create overlays for progression chords (to highlight notes including sharps/flats)
  const progressionChordOverlays = useMemo(() => {
    if (showOnlyCustomGroups || selectedProgressionChords.size === 0) {
      return [];
    }
    
    const overlays: Overlay[] = [];
    const allProgressionNotes = new Set<NoteName>();
    const rootNotes = new Set<NoteName>();
    
    // Collect all notes from selected progression chords
    for (const chordId of selectedProgressionChords) {
      const genChord = progressionChordsMap.get(chordId);
      if (genChord) {
        // Add all notes from this chord
        for (const note of genChord.chord.notes) {
          allProgressionNotes.add(note);
        }
        // Track root notes
        rootNotes.add(genChord.chord.root);
      }
    }
    
    // Create maps from note to all related degrees and note positions (for multi-color display and gradient)
    const noteToRelatedDegrees = new Map<NoteName, Set<ScaleDegree>>();
    const noteToPositions = new Map<NoteName, Map<ScaleDegree, number>>(); // Map note -> (degree -> position in chord)
    
    for (const chordId of selectedProgressionChords) {
      const genChord = progressionChordsMap.get(chordId);
      if (genChord && genChord.relatedDegree !== null && genChord.relatedDegree >= 1 && genChord.relatedDegree <= 7) {
        const relatedDegree = genChord.relatedDegree as ScaleDegree;
        // Map all notes in this chord to the related degree for consistent coloring
        for (let noteIndex = 0; noteIndex < genChord.chord.notes.length; noteIndex++) {
          const note = genChord.chord.notes[noteIndex];
          
          // Track all related degrees for this note
          if (!noteToRelatedDegrees.has(note)) {
            noteToRelatedDegrees.set(note, new Set<ScaleDegree>());
          }
          noteToRelatedDegrees.get(note)!.add(relatedDegree);
          
          // Track note position in each chord (0=root, 1=3rd, 2=5th, 3=7th)
          if (!noteToPositions.has(note)) {
            noteToPositions.set(note, new Map<ScaleDegree, number>());
          }
          noteToPositions.get(note)!.set(relatedDegree, noteIndex);
        }
      }
    }
    
    // Create overlays for notes that belong to progression chords
    // This ensures non-scale notes (like C# in A7/V7/ii, D# and F# in B7) are highlighted
    for (const position of positions) {
      const note = getNoteAtPosition(STANDARD_TUNING, position);
      
      if (allProgressionNotes.has(note)) {
        const isRoot = rootNotes.has(note);
        // Get scale degree if the note is in scale
        const noteScaleDegree = getScaleDegree(note, key);
        // Get all related degrees for this note (for multi-color display when note belongs to multiple chords)
        const relatedDegrees = noteToRelatedDegrees.get(note);
        // Get note positions for gradient coloring
        const notePositions = noteToPositions.get(note);
        
        overlays.push({
          position,
          type: isRoot ? 'root' : 'chord',
          note,
          // Use chordDegrees to store all related degrees so notes shared by multiple chords show multiple colors
          // This ensures non-scale notes (like C#) get the same color as their chords
          chordDegrees: relatedDegrees && relatedDegrees.size > 0 ? relatedDegrees : undefined,
          // Set scaleDegrees if note is in scale (for proper degree-based coloring when in scale)
          scaleDegrees: noteScaleDegree !== null ? new Set([noteScaleDegree as ScaleDegree]) : undefined,
          // Track note positions for gradient coloring (root=0, 3rd=1, 5th=2, 7th=3)
          notePositions: notePositions && notePositions.size > 0 ? notePositions : undefined,
        });
      }
    }
    
    return overlays;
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
                setSelectedProgressionChords(prev => {
                  const newSet = new Set(prev);
                  newSet.delete(chord.id);
                  return newSet;
                });
              }
            }}
            keyContext={key}
            chordType={chordType}
          />
        </div>
      </div>
    </main>
  );
}

