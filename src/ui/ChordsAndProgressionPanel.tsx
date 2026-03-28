'use client';

import { useState, useEffect, useRef } from 'react';
import type { Chord, Key, ScaleDegree, ChordType, NoteName, ScaleType } from '@/music/types';
import { getChordDegrees } from '@/music/chords';
import { getScaleDegree, getScaleDegreeWithDecimal } from '@/music/degrees';
import { getDegreeLabel, formatChordNameShort } from '@/music/notation';
import type { GeneratedChord } from '@/music/progressionGenerator';
import type { ProgressionPreset, ProgressionToggles } from '@/music/progressionRules';
import { generateProgression } from '@/music/progressionGenerator';
import { getSecondaryDominantsForKey } from '@/music/secondaryDominants';
import { getNextFifth, getPrevFifth, getKeySignatureNotes } from '@/music/circleOfFifths';
import { getChordShapesForChord } from '@/music/chordShapes';
import CircleOfFifths from '@/ui/CircleOfFifths';
import ChordDiagram from '@/ui/ChordDiagram';


type SecondaryDominantsAndKeyChangeProps = {
  keyContext: Key;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
  onChordHover?: (chord: Chord | null) => void;
};

function SecondaryDominantsAndKeyChangeContent({ keyContext, onKeyChange, onChordHover }: SecondaryDominantsAndKeyChangeProps) {
  const secondaryDominants = getSecondaryDominantsForKey(keyContext);
  const upFifth = getNextFifth(keyContext.root);
  const downFifth = getPrevFifth(keyContext.root);
  const currentScale = getKeySignatureNotes(keyContext.root, keyContext.scale === 'major' ? 'major' : 'naturalMinor');
  const upScale = getKeySignatureNotes(upFifth, 'major');
  const downScale = getKeySignatureNotes(downFifth, 'major');

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold text-slate-800">Secondary Dominants & Key Change</h3>

      {/* Secondary dominants — major key only */}
      <section>
        <h4 className="text-sm font-semibold text-slate-700 mb-2">Secondary dominants in {keyContext.root} major</h4>
        {keyContext.scale === 'major' ? (
          <div className="flex flex-wrap gap-3">
            {secondaryDominants.map((entry) => (
              <div
                key={entry.roman}
                onMouseEnter={() => onChordHover?.(entry.dominantChord)}
                onMouseLeave={() => onChordHover?.(null)}
                className="flex flex-col gap-1.5 p-3 rounded-lg border-2 border-slate-200 bg-slate-50 shadow-sm min-w-[140px]"
              >
                <div className="font-semibold text-slate-800">{entry.roman}</div>
                <div className="text-sm font-mono text-slate-700">
                  {formatChordNameShort(entry.dominantChord)} → {entry.targetRoman} ({formatChordNameShort(entry.resolutionChord)})
                </div>
                <div className="text-xs text-slate-500 leading-snug">{entry.tip}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Notes: {entry.dominantChord.notes.join(', ')}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-600">
            Secondary dominants are shown in major keys. Switch to a major key (e.g. via Circle of 5ths) to see V7/ii through V7/vi.
          </p>
        )}
      </section>

      {/* Key change */}
      <section>
        <h4 className="text-sm font-semibold text-slate-700 mb-2">Key change (modulation)</h4>
        <div className="flex flex-col gap-2 text-sm text-slate-700">
          <div className="p-3 rounded-lg border border-slate-200 bg-white">
            <div className="font-medium text-slate-800">Modulate up a 5th (clockwise on the circle)</div>
            <div className="mt-1">
              {keyContext.root} → <strong>{upFifth}</strong> (add one sharp). Scale: {upScale.join(', ')}
            </div>
            {onKeyChange && (
              <button
                type="button"
                onClick={() => onKeyChange(upFifth, 'major')}
                className="mt-2 px-2 py-1 text-xs font-medium rounded bg-blue-500 text-white hover:bg-blue-600"
              >
                Switch to {upFifth} major
              </button>
            )}
          </div>
          <div className="p-3 rounded-lg border border-slate-200 bg-white">
            <div className="font-medium text-slate-800">Modulate down a 5th (counter-clockwise)</div>
            <div className="mt-1">
              {keyContext.root} → <strong>{downFifth}</strong>. Scale: {downScale.join(', ')}
            </div>
            {onKeyChange && (
              <button
                type="button"
                onClick={() => onKeyChange(downFifth, 'major')}
                className="mt-2 px-2 py-1 text-xs font-medium rounded bg-blue-500 text-white hover:bg-blue-600"
              >
                Switch to {downFifth} major
              </button>
            )}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Current key scale: {currentScale.join(', ')}
          </div>
        </div>
      </section>
    </div>
  );
}

type ChordsAndProgressionPanelProps = {
  chords: Chord[];
  activeDegrees: Set<number>;
  onChordSelect: (degree: number) => void;
  onActiveDegreesChange?: (degrees: Set<number>) => void; // Direct set function for tab switching
  onProgressionChordSelect?: (chord: GeneratedChord, isSelected: boolean) => void;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
  keyContext: Key;
  chordType: ChordType;
};

type TabType = 'chords' | 'progression' | 'circle' | 'secondary';

export default function ChordsAndProgressionPanel({
  chords,
  activeDegrees,
  onChordSelect,
  onActiveDegreesChange,
  onProgressionChordSelect,
  onKeyChange,
  keyContext,
  chordType,
}: ChordsAndProgressionPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('chords');
  const prevTabRef = useRef<TabType>('chords');
  
  // Separate state for active degrees in each tab
  // Initialize both tabs with empty sets (no default selection)
  const [chordsTabActiveDegrees, setChordsTabActiveDegrees] = useState<Set<number>>(new Set());
  const [progressionTabActiveDegrees, setProgressionTabActiveDegrees] = useState<Set<number>>(new Set());
  const [selectedProgressionChordIds, setSelectedProgressionChordIds] = useState<Set<string>>(new Set());
  const hasGeneratedProgression = useRef(false);
  
  // Refs to track the saved state for each tab (updated synchronously)
  // These are used when switching tabs to read the correct stored values
  const chordsTabSavedDegreesRef = useRef<Set<number>>(new Set());
  const progressionTabSavedDegreesRef = useRef<Set<number>>(new Set());
  const circleTabSavedDegreesRef = useRef<Set<number>>(new Set());
  
  // Keep refs in sync with state (for reading current values)
  useEffect(() => {
    chordsTabSavedDegreesRef.current = chordsTabActiveDegrees;
  }, [chordsTabActiveDegrees]);
  
  useEffect(() => {
    progressionTabSavedDegreesRef.current = progressionTabActiveDegrees;
  }, [progressionTabActiveDegrees]);
  
  // Progression generator state
  const [length, setLength] = useState<4 | 8 | 12>(8);
  const [preset, setPreset] = useState<ProgressionPreset>('tensionRelease');
  const [toggles, setToggles] = useState<ProgressionToggles>({
    secondaryDominants: false,
    borrowed: false,
    deceptiveCadence: false
  });
  const [seed, setSeed] = useState<string>('');
  const [seedUsed, setSeedUsed] = useState<string>('');
  const [showSeedInput, setShowSeedInput] = useState<boolean>(false);
  const [hoveredChord, setHoveredChord] = useState<Chord | null>(null);
  const [diagramVariantIndex, setDiagramVariantIndex] = useState(0);

  // Delay before showing diagram (avoid jitter on quick mouse pass)
  const HOVER_SHOW_MS = 400;
  const HOVER_HIDE_MS = 250;
  const showTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearShowTimeout = () => {
    if (showTimeoutRef.current != null) {
      clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }
  };
  const clearHideTimeout = () => {
    if (hideTimeoutRef.current != null) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  const handleChordHoverStart = (chord: Chord) => {
    clearHideTimeout();
    clearShowTimeout();
    showTimeoutRef.current = setTimeout(() => {
      showTimeoutRef.current = null;
      setHoveredChord(chord);
    }, HOVER_SHOW_MS);
  };
  const handleChordHoverEnd = () => {
    clearShowTimeout();
    // Do NOT clear hoveredChord here — only clear when leaving the diagram+content zone
  };
  const handleDiagramZoneEnter = () => {
    clearHideTimeout();
  };
  const handleDiagramZoneLeave = () => {
    clearHideTimeout();
    hideTimeoutRef.current = setTimeout(() => {
      hideTimeoutRef.current = null;
      setHoveredChord(null);
    }, HOVER_HIDE_MS);
  };

  // Reset to first shape when hovered chord changes
  useEffect(() => {
    setDiagramVariantIndex(0);
  }, [hoveredChord]);

  useEffect(() => {
    return () => {
      clearShowTimeout();
      clearHideTimeout();
    };
  }, []);
  const [generatedProgression, setGeneratedProgression] = useState<{
    chords: GeneratedChord[];
    explanations: Array<{ stepIndex: number | [number, number]; ruleTag: string; humanText: string }>;
  } | null>(null);

  // When tab changes, save current parent state to the tab we're leaving, then restore the active tab's state
  useEffect(() => {
    // Only sync if we're actually switching tabs (not on initial mount)
    if (prevTabRef.current !== activeTab) {
      const previousTab = prevTabRef.current;
      const savedState = new Set(activeDegrees);

      // Save current parent state to the tab we're leaving
      if (previousTab === 'chords') {
        setChordsTabActiveDegrees(savedState);
        chordsTabSavedDegreesRef.current = savedState;
      } else if (previousTab === 'progression') {
        setProgressionTabActiveDegrees(savedState);
        progressionTabSavedDegreesRef.current = savedState;
      } else if (previousTab === 'circle') {
        circleTabSavedDegreesRef.current = savedState;
      }
      // secondary tab has no degree state; don't save when leaving it

      // Restore the active tab's state to parent (only for chords and progression; circle/secondary leave as-is)
      if ((activeTab === 'chords' || activeTab === 'progression') && onActiveDegreesChange) {
        const targetState =
          activeTab === 'chords'
            ? new Set(chordsTabSavedDegreesRef.current)
            : new Set(progressionTabSavedDegreesRef.current);
        onActiveDegreesChange(targetState);
      }
    }

    prevTabRef.current = activeTab;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Auto-generate progression when first switching to progression tab
  useEffect(() => {
    if (activeTab === 'progression' && !hasGeneratedProgression.current) {
      try {
        // Generate a random seed if seed is empty
        const currentSeed = seed.trim();
        const seedToUse = currentSeed || Math.random().toString(36).substring(2, 15);
        if (!currentSeed) {
          setSeed(seedToUse);
        }
        
        // Track the seed that was actually used
        setSeedUsed(seedToUse);
        
        const result = generateProgression({
          key: keyContext,
          scaleType: keyContext.scale,
          length,
          preset,
          toggles,
          seed: seedToUse,
          chordType: chordType
        });
        setGeneratedProgression(result);
        hasGeneratedProgression.current = true;
      } catch (error) {
        console.error('Error generating progression:', error);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, keyContext, length, preset, toggles, chordType]);

  // Reset generation flag when key or chordType changes to allow regeneration
  useEffect(() => {
    hasGeneratedProgression.current = false;
    setSeedUsed(''); // Clear seed used display
  }, [keyContext, chordType]);

  const handleGenerate = () => {
    // If seed input is hidden, always generate a new random seed
    // Otherwise, use provided seed or generate one if empty
    let seedToUse: string;
    if (!showSeedInput) {
      // Seed input is hidden - always generate new random seed
      seedToUse = Math.random().toString(36).substring(2, 15);
    } else {
      // Seed input is visible - use provided seed or generate if empty
      seedToUse = seed.trim() || Math.random().toString(36).substring(2, 15);
      // Update seed state if we generated a new one
      if (!seed.trim()) {
        setSeed(seedToUse);
      }
    }
    
    // Track the seed that was actually used
    setSeedUsed(seedToUse);
    
    const result = generateProgression({
      key: keyContext,
      scaleType: keyContext.scale,
      length,
      preset,
      toggles,
      seed: seedToUse,
      chordType: chordType
    });
    setGeneratedProgression(result);
    hasGeneratedProgression.current = true;
  };


  const handleChordsTabChordClick = (degree: number) => {
    const newDegrees = new Set(chordsTabActiveDegrees);
    if (newDegrees.has(degree)) {
      newDegrees.delete(degree);
    } else {
      newDegrees.add(degree);
    }
    setChordsTabActiveDegrees(newDegrees);
    chordsTabSavedDegreesRef.current = newDegrees; // Update saved ref synchronously
    
    // Update parent immediately if this tab is active
    if (activeTab === 'chords' && onActiveDegreesChange) {
      onActiveDegreesChange(newDegrees);
    }
  };

  const handleProgressionChordClick = (chord: GeneratedChord) => {
    // Use relatedDegree if degree is null (for secondary dominants, borrowed chords)
    const targetDegree = chord.degree ?? chord.relatedDegree;
    
    // Check if this progression chord is currently selected
    const wasChordSelected = selectedProgressionChordIds.has(chord.id);
    const isChordSelected = !wasChordSelected;
    
    // Update progression chord selection state
    setSelectedProgressionChordIds(prev => {
      const newSet = new Set(prev);
      if (wasChordSelected) {
        newSet.delete(chord.id);
      } else {
        newSet.add(chord.id);
      }
      return newSet;
    });
    
    if (targetDegree !== null && targetDegree >= 1 && targetDegree <= 7) {
      const newDegrees = new Set(progressionTabActiveDegrees);
      if (wasChordSelected) {
        newDegrees.delete(targetDegree);
      } else {
        // Allow multiple selections
        newDegrees.add(targetDegree);
      }
      setProgressionTabActiveDegrees(newDegrees);
      progressionTabSavedDegreesRef.current = newDegrees; // Update saved ref synchronously
      
      // Update parent immediately if this tab is active
      if (activeTab === 'progression' && onActiveDegreesChange) {
        onActiveDegreesChange(newDegrees);
      }
    }
    
    // Also notify parent about the progression chord selection for highlighting
    if (onProgressionChordSelect) {
      onProgressionChordSelect(chord, isChordSelected);
    }
  };

  const getRelatedDegreeLabel = (chord: GeneratedChord): string | null => {
    if (chord.degree !== null) {
      return null; // Has direct degree, no need for related degree label
    }
    
    if (chord.relatedDegree !== null) {
      const degree = chord.relatedDegree;
      if (chord.tags.includes('secondaryDominant')) {
        // Secondary dominants resolve to their target: show as →2, →3, etc.
        return `→${degree}`;
      } else if (chord.tags.includes('borrowed')) {
        // Borrowed chords: show the degree with flat symbol
        // bVI (degree 6) -> 6♭, bVII (degree 7) -> 7♭, iv (degree 4) -> 4
        if (degree === 6 || degree === 7) {
          return `${degree}♭`;
        }
        return `${degree}`;
      }
    }
    
    return null;
  };



  const formatChordDegrees = (degrees: (number | null)[]): string => {
    const validDegrees = degrees.filter((d): d is number => d !== null);
    return validDegrees.join(' - ');
  };

  const formatProgressionChordDegrees = (chord: GeneratedChord): string => {
    // Show all chord notes with sharp/flat notation for notes outside the scale
    const parts: Array<{ degree: number; display: string }> = [];
    
    for (const note of chord.notes) {
      // Try to get exact scale degree first
      const exactDegree = getScaleDegree(note, keyContext);
      if (exactDegree !== null) {
        parts.push({ degree: exactDegree, display: exactDegree.toString() });
      } else {
        // Note not in scale - get decimal degree (e.g., 4.5 for F# between F and G)
        const decimalDegree = getScaleDegreeWithDecimal(note, keyContext);
        if (decimalDegree !== null) {
          // Convert decimal to sharp notation (always default to sharp as requested)
          // For notes at 0.5 or above, we could use upper degree with flat,
          // but user requested always default to sharp, so use lower degree with sharp
          const lowerDegree = Math.floor(decimalDegree);
          const fractionalPart = decimalDegree - lowerDegree;
          
          // Always use lower degree with sharp for consistency
          // This means 2.5 -> 2#, 4.5 -> 4#, etc.
          parts.push({ degree: lowerDegree, display: `${lowerDegree}#` });
        } else {
          // Fallback: show note name if we can't calculate decimal
          parts.push({ degree: 0, display: note });
        }
      }
    }
    
    // Sort by degree for better readability
    parts.sort((a, b) => {
      if (a.degree !== b.degree) {
        return a.degree - b.degree;
      }
      // If same degree, prefer natural over sharp/flat
      const aHasAccidental = a.display.includes('#') || a.display.includes('♭');
      const bHasAccidental = b.display.includes('#') || b.display.includes('♭');
      if (aHasAccidental && !bHasAccidental) return 1;
      if (!aHasAccidental && bHasAccidental) return -1;
      return 0;
    });
    
    return parts.map(p => p.display).join(' - ');
  };

  const tabs: Array<{ id: TabType; label: string }> = [
    { id: 'chords', label: 'Diatonic Chords' },
    { id: 'progression', label: 'Progression Generator' },
    { id: 'circle', label: 'Circle of 5ths' },
    { id: 'secondary', label: 'Secondary Dominants & Key Change' }
  ];
  
  const currentTabIndex = tabs.findIndex(tab => tab.id === activeTab);
  const canGoPrev = currentTabIndex > 0;
  const canGoNext = currentTabIndex < tabs.length - 1;

  const handlePrevTab = () => {
    if (canGoPrev) {
      setActiveTab(tabs[currentTabIndex - 1].id);
    }
  };

  const handleNextTab = () => {
    if (canGoNext) {
      setActiveTab(tabs[currentTabIndex + 1].id);
    }
  };

  const handleTabChange = (newTab: TabType) => {
    try {
      setActiveTab(newTab);
    } catch (error) {
      console.error('Error changing tab:', error);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Tab Navigation with Arrows */}
      <div className="flex items-center justify-between border-b border-gray-200">
        {/* Left Arrow */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handlePrevTab();
          }}
          disabled={!canGoPrev}
          className={`px-3 py-2 rounded transition-colors ${
            canGoPrev
              ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              : 'text-gray-300 cursor-not-allowed'
          }`}
          aria-label="Previous tab"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Tabs */}
        <div className="flex flex-1 justify-center">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleTabChange(tab.id);
              }}
              className={`px-6 py-3 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleNextTab();
          }}
          disabled={!canGoNext}
          className={`px-3 py-2 rounded transition-colors ${
            canGoNext
              ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              : 'text-gray-300 cursor-not-allowed'
          }`}
          aria-label="Next tab"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Unified zone: diagram + tab content so moving from chord to diagram doesn't hide */}
      <div
        className="min-w-0 overflow-visible"
        onMouseEnter={handleDiagramZoneEnter}
        onMouseLeave={handleDiagramZoneLeave}
      >
        {/* Chord diagram area (hover a chord long enough to show) */}
        {hoveredChord && (() => {
          const rawShapes = getChordShapesForChord(hoveredChord);
          if (rawShapes.length === 0) return null;
          // Pop first, then Jazz, so familiar shapes appear before jazz voicings
          const shapes = [...rawShapes].sort((a, b) => {
            const order = (s: typeof a) => (s.style === 'jazz' ? 1 : 0);
            return order(a) - order(b);
          });
          const safeIndex = Math.min(diagramVariantIndex, Math.max(0, shapes.length - 1));
          const selectedShape = shapes[safeIndex];
          const diagramKey = `${hoveredChord.root}-${hoveredChord.quality}-${hoveredChord.type}-${safeIndex}`;
          return (
            <div className="flex flex-col items-center gap-2 py-3 px-4 rounded-lg border border-slate-200 bg-slate-50/80 mb-4 shrink-0 overflow-visible">
              <div className="text-sm font-medium text-slate-700">
                {formatChordNameShort(hoveredChord)} — chord diagram
              </div>
              {shapes.length > 1 ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="text-xs text-slate-500">Shape:</span>
                  <div className="flex flex-wrap gap-1">
                    {shapes.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setDiagramVariantIndex(i)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                          i === safeIndex
                            ? 'bg-blue-500 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {s.style === 'jazz' ? (
                          <span className={i === safeIndex ? 'text-blue-200' : 'text-amber-600'}>Jazz</span>
                        ) : (
                          <span className={i === safeIndex ? 'text-blue-200' : 'text-slate-500'}>Pop</span>
                        )}
                        <span>{s.variantLabel ?? `Shape ${i + 1}`}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              <ChordDiagram
                key={diagramKey}
                shape={selectedShape}
                label={undefined}
                maxFrets={5}
              />
            </div>
          );
        })()}

        {/* Tab Content */}
        <div className="min-h-[200px]">
        {activeTab === 'chords' ? (
          /* Diatonic Chords View */
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-gray-800">Diatonic Chords</h3>
            <div className="flex flex-wrap gap-3">
              {chords.map((chord, index) => {
                const degree = index + 1;
                const isActive = chordsTabActiveDegrees.has(degree);
                const chordLabel = `${getDegreeLabel(degree, { forScale: true, scaleType: keyContext.scale })} ${formatChordNameShort(chord)}`;
                const chordDegrees = getChordDegrees(chord, keyContext);
                const degreesDisplay = formatChordDegrees(chordDegrees);

                return (
                  <div
                    key={degree}
                    onMouseEnter={() => handleChordHoverStart(chord)}
                    onMouseLeave={handleChordHoverEnd}
                    className={`flex flex-col items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                      isActive
                        ? 'bg-blue-500 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <button
                      onClick={() => handleChordsTabChordClick(degree)}
                      className="font-semibold text-center"
                    >
                      {chordLabel}
                    </button>
                    <div className={`text-lg font-bold font-mono tracking-wider ${
                      isActive ? 'text-blue-100' : 'text-gray-600'
                    }`}>
                      {degreesDisplay}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'progression' ? (
          /* Progression Generator View */
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-gray-800">Progression Generator</h3>
            
            {/* Output - Show above controls */}
            {generatedProgression && (
              <div className="space-y-4 mb-6">
                {/* Progression List */}
                <div>
                  <h4 className="text-md font-semibold text-gray-800 mb-3">
                    Progression
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {generatedProgression.chords.map((chord, index) => {
                      const targetDegree = chord.degree ?? chord.relatedDegree;
                      const isActive = selectedProgressionChordIds.has(chord.id);
                      const relatedLabel = getRelatedDegreeLabel(chord);
                      return (
                        <button
                          key={`${chord.id}-${index}`}
                          type="button"
                          onClick={() => handleProgressionChordClick(chord)}
                          onMouseEnter={() => handleChordHoverStart(chord.chord)}
                          onMouseLeave={handleChordHoverEnd}
                          title={chord.tags.join(', ')}
                          className={`flex flex-col items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors cursor-pointer ${
                            isActive
                              ? 'ring-2 ring-blue-500 ring-offset-2 shadow-md'
                              : ''
                          } ${
                            isActive && chord.tags.includes('nonDiatonic')
                              ? 'bg-purple-300 border-purple-500 text-purple-900'
                              : isActive
                              ? 'bg-blue-200 border-blue-400 text-blue-900'
                              : chord.tags.includes('nonDiatonic')
                              ? 'bg-purple-100 border-purple-300 text-purple-800 hover:bg-purple-200'
                              : 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100'
                          }`}
                        >
                          <span className="font-semibold text-center flex items-center gap-1">
                            {chord.roman}
                            {relatedLabel && (
                              <span className="text-xs font-normal opacity-75">{relatedLabel}</span>
                            )}
                          </span>
                          <div className="text-sm">
                            {chord.name}
                            {chord.chord.type === 'seventh' && !chord.name.endsWith('7') && (
                              <span className="ml-1 text-xs opacity-75">(7th)</span>
                            )}
                          </div>
                          <div className={`text-lg font-bold font-mono tracking-wider ${
                            isActive ? 'opacity-90' : 'opacity-70'
                          }`}>
                            {formatProgressionChordDegrees(chord)}
                            {chord.chord.type === 'seventh' && chord.notes.length !== 4 && (
                              <span className="ml-2 text-xs text-red-500">⚠ Missing notes</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Explanation */}
                {generatedProgression.explanations.length > 0 && (
                  <div>
                    <h4 className="text-md font-semibold text-gray-800 mb-3">
                      Explanation
                    </h4>
                    <div className="space-y-2 text-sm text-gray-700">
                      {generatedProgression.explanations.map((explanation, index) => (
                        <p key={index} className="leading-relaxed">
                          {explanation.humanText}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Controls */}
            <div className="flex flex-col gap-4">
              {/* Length and Generate */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Length
                </label>
                <div className="flex gap-2 items-center">
                  {([4, 8, 12] as const).map((len) => (
                    <button
                      key={len}
                      onClick={() => setLength(len)}
                      className={`px-4 py-2 rounded ${
                        length === len
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {len}
                    </button>
                  ))}
                  <button
                    onClick={handleGenerate}
                    className="px-2 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 text-xs font-medium"
                  >
                    Generate
                  </button>
                </div>
              </div>

              {/* Preset */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preset
                </label>
                <select
                  value={preset}
                  onChange={(e) => setPreset(e.target.value as ProgressionPreset)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="tensionRelease">Tension→Release</option>
                  <option value="sadIntrospective">Sad/Introspective</option>
                  <option value="brightPop">Bright/Pop</option>
                  <option value="jazzy">Jazzy</option>
                </select>
              </div>

              {/* Toggles */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Options
                </label>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={toggles.secondaryDominants}
                      onChange={(e) =>
                        setToggles({ ...toggles, secondaryDominants: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Secondary Dominants</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={toggles.borrowed}
                      onChange={(e) =>
                        setToggles({ ...toggles, borrowed: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Borrowed (Parallel Minor)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={toggles.deceptiveCadence}
                      onChange={(e) =>
                        setToggles({ ...toggles, deceptiveCadence: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Deceptive Cadence</span>
                  </label>
                </div>
              </div>

              {/* Seed (optional, toggleable) */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Seed
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowSeedInput(!showSeedInput)}
                    className={`px-2 py-1 text-xs rounded ${
                      showSeedInput
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {showSeedInput ? 'Hide' : 'Show'}
                  </button>
                </div>
                {showSeedInput && (
                  <div>
                    <input
                      type="text"
                      value={seed}
                      onChange={(e) => setSeed(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Leave empty for random..."
                    />
                    {generatedProgression && seedUsed && (
                      <p className="text-xs text-gray-500 mt-1">
                        Seed used: <span className="font-mono">{seedUsed}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === 'circle' ? (
          <CircleOfFifths
            currentKey={keyContext}
            onKeySelect={(root, scale) => {
              onKeyChange?.(root, scale);
            }}
          />
        ) : (
          /* Secondary Dominants & Key Change */
          <SecondaryDominantsAndKeyChangeContent
            keyContext={keyContext}
            onKeyChange={onKeyChange}
            onChordHover={(chord) => {
              if (chord) handleChordHoverStart(chord);
              else handleChordHoverEnd();
            }}
          />
        )}
        </div>
      </div>
    </div>
  );
}

