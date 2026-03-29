'use client';

type TransportBarProps = {
  state: 'stopped' | 'playing' | 'paused';
  bpm: number;
  currentBeat: number;
  totalBeats: number;
  loop: boolean;
  metronome: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onLoopToggle: () => void;
  onMetronomeToggle: () => void;
  onBpmChange: (bpm: number) => void;
  practiceMode?: boolean;
  practiceLevel?: number;
  totalLevels?: number;
  practiceBpm?: number;
};

export default function TransportBar({
  state,
  bpm,
  currentBeat,
  totalBeats,
  loop,
  metronome,
  onPlay,
  onPause,
  onStop,
  onLoopToggle,
  onMetronomeToggle,
  onBpmChange,
  practiceMode = false,
  practiceLevel = 1,
  totalLevels = 4,
  practiceBpm = bpm,
}: TransportBarProps) {
  const progress = totalBeats > 0 ? Math.max(0, Math.min(100, (currentBeat / totalBeats) * 100)) : 0;

  // Determine badge color based on level
  const getLevelColor = (level: number) => {
    if (level === 1) return 'bg-green-600';
    if (level === 2) return 'bg-yellow-600';
    if (level === 3) return 'bg-orange-600';
    return 'bg-red-600';
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-gray-800 rounded-lg border border-gray-700">
      {/* Transport controls */}
      <div className="flex items-center gap-2">
        {/* Play/Pause button */}
        {state === 'playing' ? (
          <button
            type="button"
            onClick={onPause}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors font-semibold"
          >
            ⏸ Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlay}
            className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 transition-colors font-semibold"
          >
            ▶ Play
          </button>
        )}

        {/* Stop button */}
        <button
          type="button"
          onClick={onStop}
          className="px-4 py-2 rounded bg-gray-700 text-white hover:bg-gray-600 transition-colors font-semibold"
        >
          ⏹ Stop
        </button>

        {/* Loop toggle */}
        <button
          type="button"
          onClick={onLoopToggle}
          className={`px-3 py-2 rounded transition-colors font-semibold ${
            loop
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          Loop
        </button>

        {/* Metronome toggle */}
        <button
          type="button"
          onClick={onMetronomeToggle}
          className={`px-3 py-2 rounded transition-colors font-semibold ${
            metronome
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          Click
        </button>

        {/* BPM control */}
        <div className="flex items-center gap-1 ml-4">
          <button
            type="button"
            onClick={() => onBpmChange(Math.max(40, bpm - 5))}
            className="px-2 py-2 rounded bg-gray-700 text-white hover:bg-gray-600 transition-colors font-bold"
          >
            -
          </button>
          <div className="px-4 py-2 bg-gray-900 text-white rounded font-mono font-semibold min-w-[80px] text-center">
            {bpm} BPM
          </div>
          <button
            type="button"
            onClick={() => onBpmChange(Math.min(200, bpm + 5))}
            className="px-2 py-2 rounded bg-gray-700 text-white hover:bg-gray-600 transition-colors font-bold"
          >
            +
          </button>
        </div>

        {/* Practice Level Badge */}
        {practiceMode && (
          <div className={`px-3 py-2 rounded font-semibold text-white ml-2 ${getLevelColor(practiceLevel)}`}>
            Level {practiceLevel}/{totalLevels} — {practiceBpm} BPM
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
