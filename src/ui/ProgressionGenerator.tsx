'use client';

import { useState, useMemo } from 'react';
import type { Key, ScaleType, ScaleDegree } from '@/music/types';
import type { ProgressionPreset, ProgressionToggles } from '@/music/progressionRules';
import { generateProgression, type GeneratedChord } from '@/music/progressionGenerator';

type ProgressionGeneratorProps = {
  keyContext: Key;
  onChordSelect: (degree: ScaleDegree) => void;
};

export default function ProgressionGenerator({
  keyContext,
  onChordSelect
}: ProgressionGeneratorProps) {
  const [length, setLength] = useState<4 | 8 | 12>(8);
  const [preset, setPreset] = useState<ProgressionPreset>('tensionRelease');
  const [toggles, setToggles] = useState<ProgressionToggles>({
    secondaryDominants: false,
    borrowed: false,
    deceptiveCadence: false
  });
  const [seed, setSeed] = useState<string>('default');
  const [generatedProgression, setGeneratedProgression] = useState<{
    chords: GeneratedChord[];
    explanations: Array<{ stepIndex: number | [number, number]; ruleTag: string; humanText: string }>;
  } | null>(null);

  const handleGenerate = () => {
    const result = generateProgression({
      key: keyContext,
      scaleType: keyContext.scale,
      length,
      preset,
      toggles,
      seed,
      chordType: 'triad'
    });
    setGeneratedProgression(result);
  };

  const handleRandomizeSeed = () => {
    const newSeed = Math.random().toString(36).substring(2, 15);
    setSeed(newSeed);
  };

  const handleChordClick = (chord: GeneratedChord) => {
    // If the chord has a degree, select it
    // For secondary dominants and borrowed chords, we can't select them directly
    // but we could select their target/resolution if needed
    if (chord.degree !== null && chord.degree >= 1 && chord.degree <= 7) {
      onChordSelect(chord.degree as ScaleDegree);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold text-gray-800">Progression Generator</h3>
      
      {/* Controls */}
      <div className="flex flex-col gap-4">
        {/* Length */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Length
          </label>
          <div className="flex gap-2">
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

        {/* Seed */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seed
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter seed..."
            />
            <button
              onClick={handleRandomizeSeed}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              Randomize
            </button>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-medium"
        >
          Generate
        </button>
      </div>

      {/* Output */}
      {generatedProgression && (
        <div className="mt-6 space-y-4">
          {/* Progression List */}
          <div>
            <h4 className="text-md font-semibold text-gray-800 mb-3">
              Progression
            </h4>
            <div className="flex flex-wrap gap-3">
              {generatedProgression.chords.map((chord, index) => (
                <button
                  key={chord.id}
                  onClick={() => handleChordClick(chord)}
                  className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                    chord.tags.includes('nonDiatonic')
                      ? 'bg-purple-100 border-purple-300 text-purple-800 hover:bg-purple-200'
                      : 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100'
                  }`}
                  title={chord.tags.join(', ')}
                >
                  <div className="font-semibold">{chord.roman}</div>
                  <div className="text-sm">{chord.name}</div>
                </button>
              ))}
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
    </div>
  );
}

