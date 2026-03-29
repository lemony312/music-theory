'use client';

type BeatIndicatorProps = {
  beatsPerMeasure: number;
  currentBeat: number; // can be fractional, -1 means stopped
  currentChordName: string;
  isPlaying: boolean;
};

export default function BeatIndicator({
  beatsPerMeasure,
  currentBeat,
  currentChordName,
  isPlaying,
}: BeatIndicatorProps) {
  // Calculate which beat circle to highlight
  const activeBeatIndex = isPlaying && currentBeat >= 0
    ? Math.floor(currentBeat % beatsPerMeasure)
    : -1;

  return (
    <div className="flex flex-col items-center gap-3 p-4 bg-gray-800 rounded-lg border border-gray-700">
      <div className="text-2xl font-bold text-white">
        {currentChordName}
      </div>
      <div className="flex gap-2">
        {Array.from({ length: beatsPerMeasure }, (_, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-colors ${
              i === activeBeatIndex ? 'bg-blue-500' : 'bg-gray-600'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
