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
  // Check if in count-in phase
  const isCountIn = isPlaying && currentBeat < 0;

  // Calculate which beat circle to highlight
  let activeBeatIndex = -1;
  let countInNumber = 0;

  if (isPlaying) {
    if (isCountIn) {
      // During count-in, show countdown numbers
      // Beat -4 = 1, -3 = 2, -2 = 3, -1 = 4 (for 4-beat count-in)
      const countInBeat = Math.floor(currentBeat);
      countInNumber = Math.abs(countInBeat);
      activeBeatIndex = (beatsPerMeasure - countInNumber) % beatsPerMeasure;
    } else {
      // Regular playback
      activeBeatIndex = Math.floor(currentBeat % beatsPerMeasure);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3 p-4 bg-gray-800 rounded-lg border border-gray-700">
      <div className="text-2xl font-bold text-white">
        {isCountIn ? 'GET READY' : currentChordName}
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
      {isCountIn && (
        <div className="text-4xl font-bold text-blue-400 animate-pulse">
          {countInNumber}
        </div>
      )}
    </div>
  );
}
