'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import type { Key, ChordType, Chord } from '@/music/types';
import type { Lesson, TimeSignature } from '@/music/lessonTypes';
import type { ProgressionTemplate } from '@/music/progressionTemplates';
import type { AudioEngineState, AudioEngineCallbacks } from '@/audio/audioEngine';
import { PROGRESSION_TEMPLATES, filterTemplates } from '@/music/progressionTemplates';
import { generateLesson, getDefaultBpmForDifficulty } from '@/music/lessonGenerator';
import BeatIndicator from '@/ui/BeatIndicator';
import TransportBar from '@/ui/TransportBar';
import VoiceLeadingDisplay from '@/ui/VoiceLeadingDisplay';
import { formatChordNameShort } from '@/music/notation';

type LessonViewProps = {
  keyContext: Key;
  chordType: ChordType;
  onDiagramChordSelect?: (chord: Chord) => void;
};

function difficultyStars(difficulty: number): string {
  return '★'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
}

export default function LessonView({
  keyContext,
  chordType,
  onDiagramChordSelect,
}: LessonViewProps) {
  // Template selection state
  const [selectedTemplate, setSelectedTemplate] = useState<ProgressionTemplate | null>(null);
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<number>(5);

  // Lesson configuration state
  const [bpm, setBpm] = useState<number>(100);
  const [timeSignature, setTimeSignature] = useState<TimeSignature>({ beatsPerMeasure: 4, beatUnit: 4 });
  const [beatsPerChord, setBeatsPerChord] = useState<number>(4);
  const [rhythmStyle, setRhythmStyle] = useState<'pad' | 'strum' | 'bass-strum'>('strum');

  // Lesson and playback state
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [engineState, setEngineState] = useState<AudioEngineState>('stopped');
  const [currentBeat, setCurrentBeat] = useState<number>(-1);
  const [currentChordIndex, setCurrentChordIndex] = useState<number>(0);
  const [loop, setLoop] = useState<boolean>(true);
  const [metronome, setMetronome] = useState<boolean>(true);
  const [showVoiceLeading, setShowVoiceLeading] = useState<boolean>(true);

  // Refs for persistent instances
  const engineRef = useRef<any>(null);
  const lessonRef = useRef<Lesson | null>(null);

  // Extract unique genres from templates
  const availableGenres = useMemo(() => {
    const genres = new Set<string>();
    PROGRESSION_TEMPLATES.forEach(t => t.genres.forEach(g => genres.add(g)));
    return ['all', ...Array.from(genres).sort()];
  }, []);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    const filters: { genre?: string; maxDifficulty?: number } = {};
    if (genreFilter !== 'all') filters.genre = genreFilter;
    if (difficultyFilter < 5) filters.maxDifficulty = difficultyFilter;
    return filterTemplates(PROGRESSION_TEMPLATES, filters);
  }, [genreFilter, difficultyFilter]);

  // Initialize AudioEngine on mount (client-side only)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Dynamic import to ensure client-side only
    import('@/audio/audioEngine').then(({ AudioEngine }) => {
      const engine = new AudioEngine();
      engineRef.current = engine;
    });

    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
    };
  }, []);

  // Update BPM when template changes
  useEffect(() => {
    if (selectedTemplate) {
      setBpm(getDefaultBpmForDifficulty(selectedTemplate.difficulty));
    }
  }, [selectedTemplate]);

  // Generate lesson when parameters change
  useEffect(() => {
    if (!selectedTemplate) {
      setLesson(null);
      return;
    }

    // Stop playback if playing
    if (engineRef.current && engineState === 'playing') {
      engineRef.current.stop();
    }

    // Generate new lesson
    const newLesson = generateLesson(selectedTemplate, keyContext, chordType, {
      bpm,
      timeSignature,
      beatsPerChord,
      rhythmStyle,
    });

    setLesson(newLesson);
    lessonRef.current = newLesson;
  }, [selectedTemplate, keyContext, chordType, bpm, timeSignature, beatsPerChord, rhythmStyle]);

  // Load lesson into engine when lesson changes
  useEffect(() => {
    if (!lesson || !engineRef.current) return;

    const callbacks: AudioEngineCallbacks = {
      onBeatChange: (beat, chordIndex) => {
        setCurrentBeat(beat);
        setCurrentChordIndex(chordIndex);
        // Update fretboard with current chord
        if (lessonRef.current && chordIndex >= 0 && chordIndex < lessonRef.current.chords.length) {
          onDiagramChordSelect?.(lessonRef.current.chords[chordIndex].chord);
        }
      },
      onStateChange: (state) => setEngineState(state),
      onComplete: () => {
        setEngineState('stopped');
        setCurrentBeat(-1);
        setCurrentChordIndex(0);
      },
    };

    engineRef.current.loadLesson(lesson, callbacks);
  }, [lesson, onDiagramChordSelect]);

  // Handlers
  const handlePlay = () => {
    engineRef.current?.play();
  };

  const handlePause = () => {
    engineRef.current?.pause();
  };

  const handleStop = () => {
    engineRef.current?.stop();
    setCurrentBeat(-1);
    setCurrentChordIndex(0);
  };

  const handleBpmChange = (newBpm: number) => {
    setBpm(newBpm);
  };

  const handleLoopToggle = () => {
    const newLoop = !loop;
    setLoop(newLoop);
    engineRef.current?.setLoop(newLoop);
  };

  const handleMetronomeToggle = () => {
    const newMetronome = !metronome;
    setMetronome(newMetronome);
    engineRef.current?.setMetronomeEnabled(newMetronome);
  };

  const handleTemplateSelect = (template: ProgressionTemplate) => {
    setSelectedTemplate(template);
  };

  // Calculate current chord name for beat indicator
  const currentChordName = lesson && lesson.chords[currentChordIndex]
    ? formatChordNameShort(lesson.chords[currentChordIndex].chord)
    : '--';

  return (
    <div className="flex flex-col gap-6">
      <h3 className="text-lg font-semibold text-gray-800">Lesson</h3>

      {/* Template Selector */}
      <section className="flex flex-col gap-3">
        <h4 className="text-md font-semibold text-gray-700">Select a Progression</h4>

        {/* Filters */}
        <div className="flex gap-3 items-center">
          <div className="flex-1">
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableGenres.map((genre) => (
                <option key={genre} value={genre}>
                  {genre === 'all' ? 'All Genres' : genre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-1">
            <span className="text-sm text-gray-600 mr-2">Difficulty:</span>
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficultyFilter(level)}
                className={`px-2 py-1 text-sm rounded transition-colors ${
                  level <= difficultyFilter
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-500'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Template list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
          {filteredTemplates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => handleTemplateSelect(template)}
              className={`flex flex-col gap-2 p-3 rounded-lg border-2 text-left transition-colors ${
                selectedTemplate?.id === template.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <span className="font-semibold text-sm text-gray-800">{template.name}</span>
                <span className="text-xs text-gray-600">{difficultyStars(template.difficulty)}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {template.genres.map((genre) => (
                  <span
                    key={genre}
                    className="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700"
                  >
                    {genre}
                  </span>
                ))}
              </div>
              <div className="text-xs font-mono text-gray-600">
                {template.numerals.join(' - ')}
              </div>
            </button>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">
            No templates match your filters.
          </p>
        )}

        {!selectedTemplate && filteredTemplates.length > 0 && (
          <p className="text-sm text-gray-500 text-center py-2">
            Select a progression to begin
          </p>
        )}
      </section>

      {/* Lesson Controls (visible when template selected) */}
      {selectedTemplate && (
        <section className="flex flex-col gap-3 p-4 bg-gray-100 rounded-lg">
          <h4 className="text-md font-semibold text-gray-700">Lesson Settings</h4>

          <div className="flex flex-wrap gap-4">
            {/* Time Signature */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Time Signature
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTimeSignature({ beatsPerMeasure: 4, beatUnit: 4 })}
                  className={`px-3 py-1 rounded text-sm ${
                    timeSignature.beatsPerMeasure === 4
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  4/4
                </button>
                <button
                  type="button"
                  onClick={() => setTimeSignature({ beatsPerMeasure: 3, beatUnit: 4 })}
                  className={`px-3 py-1 rounded text-sm ${
                    timeSignature.beatsPerMeasure === 3
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  3/4
                </button>
              </div>
            </div>

            {/* Beats per Chord */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Beats per Chord
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setBeatsPerChord(2)}
                  className={`px-3 py-1 rounded text-sm ${
                    beatsPerChord === 2
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  2
                </button>
                <button
                  type="button"
                  onClick={() => setBeatsPerChord(4)}
                  className={`px-3 py-1 rounded text-sm ${
                    beatsPerChord === 4
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  4
                </button>
              </div>
            </div>

            {/* Rhythm Style */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Rhythm Style
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRhythmStyle('pad')}
                  className={`px-3 py-1 rounded text-sm ${
                    rhythmStyle === 'pad'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  Pad
                </button>
                <button
                  type="button"
                  onClick={() => setRhythmStyle('strum')}
                  className={`px-3 py-1 rounded text-sm ${
                    rhythmStyle === 'strum'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  Strum
                </button>
                <button
                  type="button"
                  onClick={() => setRhythmStyle('bass-strum')}
                  className={`px-3 py-1 rounded text-sm ${
                    rhythmStyle === 'bass-strum'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  Bass-Strum
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Transport + Beat Indicator (visible when lesson generated) */}
      {lesson && (
        <section className="flex flex-col gap-3">
          <TransportBar
            state={engineState}
            bpm={bpm}
            currentBeat={Math.max(0, currentBeat)}
            totalBeats={lesson.totalBeats}
            loop={loop}
            metronome={metronome}
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            onLoopToggle={handleLoopToggle}
            onMetronomeToggle={handleMetronomeToggle}
            onBpmChange={handleBpmChange}
          />

          <BeatIndicator
            beatsPerMeasure={timeSignature.beatsPerMeasure}
            currentBeat={currentBeat}
            currentChordName={currentChordName}
            isPlaying={engineState === 'playing'}
          />
        </section>
      )}

      {/* Chord Strip (visible when lesson generated) */}
      {lesson && (
        <section>
          <h4 className="text-md font-semibold text-gray-700 mb-2">Progression</h4>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {lesson.chords.map((lessonChord, idx) => (
              <div
                key={idx}
                className={`flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all min-w-[100px] ${
                  idx === currentChordIndex
                    ? 'border-blue-500 bg-blue-50 scale-105'
                    : 'border-gray-300 bg-white'
                }`}
              >
                <div className={`text-lg font-bold ${
                  idx === currentChordIndex ? 'text-blue-700' : 'text-gray-700'
                }`}>
                  {lessonChord.roman}
                </div>
                <div className={`text-sm ${
                  idx === currentChordIndex ? 'text-blue-600' : 'text-gray-600'
                }`}>
                  {formatChordNameShort(lessonChord.chord)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Voice Leading Panel (visible when lesson generated and enabled) */}
      {lesson && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-semibold text-gray-700">Voice Leading Analysis</h4>
            <button
              type="button"
              onClick={() => setShowVoiceLeading(!showVoiceLeading)}
              className={`px-3 py-1 rounded text-sm ${
                showVoiceLeading
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300'
              }`}
            >
              {showVoiceLeading ? 'Hide' : 'Show'}
            </button>
          </div>

          {showVoiceLeading && (
            <div>
              {currentChordIndex > 0 ? (
                <VoiceLeadingDisplay
                  annotation={lesson.voiceLeading[currentChordIndex - 1]}
                  fromChord={{
                    roman: lesson.chords[currentChordIndex - 1].roman,
                    chord: lesson.chords[currentChordIndex - 1].chord,
                  }}
                  toChord={{
                    roman: lesson.chords[currentChordIndex].roman,
                    chord: lesson.chords[currentChordIndex].chord,
                  }}
                />
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  Play to see voice leading between chords
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
