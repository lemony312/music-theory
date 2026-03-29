'use client';

import type { VoiceLeadingAnnotation } from '@/music/lessonTypes';
import type { Chord } from '@/music/types';

type VoiceLeadingDisplayProps = {
  annotation: VoiceLeadingAnnotation;
  fromChord: { roman: string; chord: Chord };
  toChord: { roman: string; chord: Chord };
};

export default function VoiceLeadingDisplay({
  annotation,
  fromChord,
  toChord,
}: VoiceLeadingDisplayProps) {
  const smoothnessBadge = annotation.smoothness <= 3
    ? 'bg-green-600 text-white'
    : annotation.smoothness <= 6
    ? 'bg-yellow-600 text-white'
    : 'bg-red-600 text-white';

  return (
    <div className="flex flex-col gap-3 p-4 bg-gray-800 rounded-lg border border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-white">
          {fromChord.roman} → {toChord.roman}
        </h4>
        <span className={`px-3 py-1 rounded text-sm font-semibold ${smoothnessBadge}`}>
          Smoothness: {annotation.smoothness}
        </span>
      </div>

      {/* Common tones */}
      {annotation.commonTones.length > 0 && (
        <div>
          <h5 className="text-sm font-semibold text-gray-300 mb-2">Common Tones (hold)</h5>
          <div className="flex flex-wrap gap-2">
            {annotation.commonTones.map((note, idx) => (
              <span
                key={idx}
                className="px-2 py-1 rounded bg-green-700 text-green-100 text-sm font-mono"
              >
                {note}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Motions */}
      {annotation.motions.length > 0 && (
        <div>
          <h5 className="text-sm font-semibold text-gray-300 mb-2">Voice Motions</h5>
          <div className="flex flex-col gap-1">
            {annotation.motions.map((motion, idx) => {
              const direction = motion.semitones > 0 ? '↑' : '↓';
              const semitoneText = Math.abs(motion.semitones) === 1
                ? '1 semitone'
                : `${Math.abs(motion.semitones)} semitones`;

              return (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-sm text-gray-300"
                >
                  <span className="font-mono">{motion.from}</span>
                  <span className="text-gray-500">→</span>
                  <span className="font-mono">{motion.to}</span>
                  <span className="text-gray-500">
                    ({direction} {semitoneText})
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Guide tones */}
      {annotation.guideTones && (
        <div>
          <h5 className="text-sm font-semibold text-gray-300 mb-2">Guide Tone Resolution</h5>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <span className="font-semibold">3rd:</span>
              <span className="font-mono">{annotation.guideTones.thirdResolution.from}</span>
              <span className="text-gray-500">→</span>
              <span className="font-mono">{annotation.guideTones.thirdResolution.to}</span>
              <span className="text-gray-500">({annotation.guideTones.thirdResolution.motion})</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <span className="font-semibold">7th:</span>
              <span className="font-mono">{annotation.guideTones.seventhResolution.from}</span>
              <span className="text-gray-500">→</span>
              <span className="font-mono">{annotation.guideTones.seventhResolution.to}</span>
              <span className="text-gray-500">({annotation.guideTones.seventhResolution.motion})</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
