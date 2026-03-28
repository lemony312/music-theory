'use client';

import { useState, useMemo } from 'react';
import type { Key, ChordType, Chord } from '@/music/types';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import {
  PROGRESSION_TEMPLATES,
  filterTemplates,
  resolveTemplate,
  type MoodTag,
  type ProgressionTemplate,
} from '@/music/progressionTemplates';
import { formatChordNameShort } from '@/music/notation';

type Props = {
  keyContext: Key;
  chordType: ChordType;
  onDiagramChordSelect?: (chord: Chord) => void;
  onNavigate?: (node: FocusNode) => void;
};

const GENRE_OPTIONS = [
  'all',
  'pop',
  'rock',
  'jazz',
  'blues',
  'classical',
  'metal',
  'film',
  'game',
  'r&b',
  'folk',
] as const;

const MOOD_OPTIONS: (MoodTag | 'all')[] = [
  'all',
  'bright',
  'dark',
  'dreamy',
  'tense',
  'resolved',
  'melancholic',
  'triumphant',
  'mysterious',
  'aggressive',
  'peaceful',
  'nostalgic',
  'epic',
  'playful',
  'sophisticated',
  'anxious',
  'floating',
  'driving',
  'yearning',
  'bittersweet',
];

function difficultyStars(difficulty: number): string {
  return '★'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
}

function moodBadgeColor(mood: MoodTag): string {
  switch (mood) {
    case 'bright':
    case 'triumphant':
    case 'playful':
      return 'bg-yellow-100 text-yellow-800';
    case 'dark':
    case 'aggressive':
    case 'anxious':
      return 'bg-slate-700 text-white';
    case 'dreamy':
    case 'floating':
    case 'peaceful':
      return 'bg-blue-100 text-blue-800';
    case 'tense':
    case 'mysterious':
      return 'bg-purple-100 text-purple-800';
    case 'melancholic':
    case 'bittersweet':
    case 'yearning':
      return 'bg-indigo-100 text-indigo-800';
    case 'epic':
    case 'sophisticated':
      return 'bg-emerald-100 text-emerald-800';
    default:
      return 'bg-slate-100 text-slate-800';
  }
}

function TemplateCard({
  template,
  keyContext,
  chordType,
  onSelect,
}: {
  template: ProgressionTemplate;
  keyContext: Key;
  chordType: ChordType;
  onSelect?: (chord: Chord) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const chords = useMemo(
    () => resolveTemplate(template, keyContext, chordType),
    [template, keyContext, chordType]
  );

  return (
    <div className="flex flex-col gap-3 p-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors shadow-sm">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-slate-800 text-sm leading-tight">{template.name}</h4>
          <span className="text-xs text-slate-600 whitespace-nowrap" title={`Difficulty: ${template.difficulty}/5`}>
            {difficultyStars(template.difficulty)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {template.genres.map(genre => (
            <span
              key={genre}
              className="text-xs px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-medium"
            >
              {genre}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {template.moods.map(mood => (
            <span
              key={mood}
              className={`text-xs px-2 py-0.5 rounded font-medium ${moodBadgeColor(mood)}`}
            >
              {mood}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm font-mono text-slate-700">
            {template.numerals.join(' - ')}
          </span>
          {template.usesNonDiatonic && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 font-medium">
              borrowed
            </span>
          )}
        </div>

        <p className="text-xs text-slate-600 italic">{template.emotionalArc}</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="px-3 py-1.5 text-sm font-medium rounded bg-slate-700 text-white hover:bg-slate-800 transition-colors"
        >
          {expanded ? 'Hide' : 'Show'} Chords
        </button>
        {onSelect && chords[0] && (
          <button
            type="button"
            onClick={() => onSelect(chords[0]!)}
            className="px-3 py-1.5 text-sm font-medium rounded bg-blue-500 text-white hover:bg-blue-600 transition-colors"
          >
            Apply
          </button>
        )}
      </div>

      {expanded && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
          {chords.map((chord, idx) => (
            <div
              key={idx}
              className={`px-3 py-2 rounded text-sm font-semibold ${
                chord
                  ? 'bg-blue-50 text-blue-900 border border-blue-200'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {chord ? formatChordNameShort(chord) : '?'}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProgressionTemplatesView({
  keyContext,
  chordType,
  onDiagramChordSelect,
  onNavigate,
}: Props) {
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [moodFilter, setMoodFilter] = useState<MoodTag | 'all'>('all');
  const [maxDifficulty, setMaxDifficulty] = useState<number>(5);

  const filteredTemplates = useMemo(() => {
    const filters: {
      genre?: string;
      mood?: MoodTag;
      maxDifficulty?: number;
    } = {};

    if (genreFilter !== 'all') filters.genre = genreFilter;
    if (moodFilter !== 'all') filters.mood = moodFilter;
    if (maxDifficulty < 5) filters.maxDifficulty = maxDifficulty;

    return filterTemplates(PROGRESSION_TEMPLATES, filters);
  }, [genreFilter, moodFilter, maxDifficulty]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-2">
          Progression Templates
        </h3>
        <p className="text-sm text-slate-600">
          Explore {PROGRESSION_TEMPLATES.length} classic progressions across genres. Filter by style, mood, and difficulty.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-lg bg-slate-100">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Genre</label>
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {GENRE_OPTIONS.map(genre => (
              <option key={genre} value={genre}>
                {genre === 'all' ? 'All Genres' : genre}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Mood</label>
          <select
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value as MoodTag | 'all')}
            className="w-full px-3 py-2 text-sm rounded border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {MOOD_OPTIONS.map(mood => (
              <option key={mood} value={mood}>
                {mood === 'all' ? 'All Moods' : mood}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Max Difficulty: {maxDifficulty}
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map(level => (
              <button
                key={level}
                type="button"
                onClick={() => setMaxDifficulty(level)}
                className={`flex-1 py-2 text-sm font-semibold rounded transition-colors ${
                  level <= maxDifficulty
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-slate-300 text-slate-500 hover:bg-slate-400'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-slate-600">
        Showing {filteredTemplates.length} of {PROGRESSION_TEMPLATES.length} templates
      </div>

      {/* Template grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map(template => (
          <TemplateCard
            key={template.id}
            template={template}
            keyContext={keyContext}
            chordType={chordType}
            onSelect={onDiagramChordSelect}
          />
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <p className="text-lg">No templates match your filters.</p>
          <p className="text-sm mt-1">Try adjusting your genre, mood, or difficulty settings.</p>
        </div>
      )}
    </div>
  );
}
