'use client';

import type { Chord, Key } from '@/music/types';
import { getChordDegrees } from '@/music/chords';

type SelectedChordsPanelProps = {
  chords: Chord[];
  activeDegrees: Set<number>;
  onChordSelect: (degree: number) => void;
  keyContext: Key;
};

export default function SelectedChordsPanel({
  chords,
  activeDegrees,
  onChordSelect,
  keyContext,
}: SelectedChordsPanelProps) {
  const getDegreeLabel = (degree: number): string => {
    const labels = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    return labels[degree - 1] || String(degree);
  };

  const getQualitySymbol = (quality: string): string => {
    switch (quality) {
      case 'major':
        return '';
      case 'minor':
        return 'm';
      case 'diminished':
        return '°';
      case 'augmented':
        return '+';
      default:
        return '';
    }
  };

  const getTypeSymbol = (type: string): string => {
    return type === 'seventh' ? '7' : '';
  };

  const formatChordDegrees = (degrees: (number | null)[]): string => {
    const validDegrees = degrees.filter((d): d is number => d !== null);
    return validDegrees.join(' - ');
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold text-gray-800">Diatonic Chords</h3>
      <div className="flex flex-wrap gap-3">
        {chords.map((chord, index) => {
          const degree = index + 1;
          const isActive = activeDegrees.has(degree);
          const chordLabel = `${getDegreeLabel(degree)} ${chord.root}${getQualitySymbol(chord.quality)}${getTypeSymbol(chord.type)}`;
          const chordDegrees = getChordDegrees(chord, keyContext);
          const degreesDisplay = formatChordDegrees(chordDegrees);

          return (
            <div
              key={degree}
              className={`flex flex-col items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                isActive
                  ? 'bg-blue-500 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <button
                onClick={() => onChordSelect(degree)}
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
  );
}

