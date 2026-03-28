'use client';

import type { Key, NoteName, ScaleType, ScaleDegree } from '@/music/types';
import {
  getCircleOrder,
  getRelativeMinorRoot,
  getNextFifth,
  getPrevFifth,
  getKeySignatureNotes,
} from '@/music/circleOfFifths';
import { SCALE_DEGREE_COLORS } from '@/ui/colors';

type CircleOfFifthsProps = {
  currentKey: Key;
  onKeySelect: (root: NoteName, scale: ScaleType) => void;
};

const RADIUS_PERCENT = 40;
const CENTER = 50;
const NODE_MIN_WIDTH = 92;

function positionOnCircle(index: number) {
  const angleDeg = index * 30 - 90;
  const angleRad = (angleDeg * Math.PI) / 180;
  const x = CENTER + RADIUS_PERCENT * Math.cos(angleRad);
  const y = CENTER + RADIUS_PERCENT * Math.sin(angleRad);
  return { x, y };
}

function getParentMajorForMinor(minorRoot: NoteName): NoteName | null {
  const circleOrder = getCircleOrder();
  return circleOrder.find((M) => getRelativeMinorRoot(M) === minorRoot) ?? null;
}

/** Map circle index 0–11 to scale degree 1–7 for fretboard-aligned colors. */
function getDegreeForCircleIndex(i: number): ScaleDegree {
  return ((i % 7) + 1) as ScaleDegree;
}

export default function CircleOfFifths({ currentKey, onKeySelect }: CircleOfFifthsProps) {
  const circleOrder = getCircleOrder();
  const majorRootForRelations =
    currentKey.scale === 'major'
      ? currentKey.root
      : getParentMajorForMinor(currentKey.root);
  const relationshipLabel =
    majorRootForRelations != null
      ? `V: ${getNextFifth(majorRootForRelations)} · IV: ${getPrevFifth(majorRootForRelations)} · Rel: ${getRelativeMinorRoot(majorRootForRelations)}m`
      : null;
  const scaleNotesForCurrent =
    currentKey.scale === 'major'
      ? getKeySignatureNotes(currentKey.root, 'major')
      : getKeySignatureNotes(currentKey.root, 'naturalMinor');
  const keySigSharps = scaleNotesForCurrent.filter((n) => n.includes('#'));

  return (
    <div className="flex flex-col gap-3 w-full max-w-full">
      <h3 className="text-lg font-semibold text-slate-800">Circle of 5ths</h3>
      <div
        className="relative w-full max-w-[min(480px,100%)] mx-auto aspect-square select-none"
        style={{ minHeight: 340 }}
      >
        {/* Circular track */}
        <div
          className="absolute rounded-full border-2 border-slate-200 bg-slate-100/90 pointer-events-none circle-track"
          style={{
            left: '50%',
            top: '50%',
            width: `${RADIUS_PERCENT * 2}%`,
            height: `${RADIUS_PERCENT * 2}%`,
            transform: 'translate(-50%, -50%)',
          }}
          aria-hidden
        />
        {circleOrder.map((majorRoot, i) => {
          const minorRoot = getRelativeMinorRoot(majorRoot);
          const dominant = getNextFifth(majorRoot);
          const subdominant = getPrevFifth(majorRoot);
          const isMajorSelected =
            currentKey.root === majorRoot && currentKey.scale === 'major';
          const isMinorSelected =
            currentKey.scale === 'naturalMinor' && currentKey.root === minorRoot;
          const { x, y } = positionOnCircle(i);
          const degree = getDegreeForCircleIndex(i);
          const colors = SCALE_DEGREE_COLORS[degree];
          const bgUnselected = colors.gradients[0];
          const selectedRing = `ring-2 ${colors.border} ring-offset-1`;

          return (
            <div
              key={majorRoot}
              className="absolute flex flex-col items-center justify-center gap-0 text-center circle-node"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: 'translate(-50%, -50%)',
                minWidth: NODE_MIN_WIDTH,
              }}
            >
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => onKeySelect(majorRoot, 'major')}
                  className={`
                    rounded-md px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap
                    min-w-[3.25rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-1
                    ${bgUnselected} ${colors.text} border ${colors.border}
                    ${isMajorSelected ? selectedRing : 'hover:opacity-90'}
                  `}
                  aria-label={`Select ${majorRoot} major`}
                  aria-pressed={isMajorSelected}
                >
                  {majorRoot}
                </button>
                <button
                  type="button"
                  onClick={() => onKeySelect(minorRoot, 'naturalMinor')}
                  className={`
                    rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap
                    min-w-[3.25rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-1
                    ${bgUnselected} ${colors.text} border ${colors.border}
                    ${isMinorSelected ? selectedRing : 'hover:opacity-90'}
                  `}
                  aria-label={`Select ${minorRoot} minor`}
                  aria-pressed={isMinorSelected}
                >
                  {minorRoot}m
                </button>
              </div>
              <div
                className="text-[10px] text-slate-500 leading-snug mt-1.5 w-[92px] min-w-0 whitespace-normal break-words text-center"
                title={(() => {
                  const scaleNotes = getKeySignatureNotes(majorRoot, 'major');
                  const sharps = scaleNotes.filter((n) => n.includes('#'));
                  const scaleStr = scaleNotes.join(', ');
                  const sigStr = sharps.length > 0 ? ` Key sig: ${sharps.join(', ')}.` : '';
                  return `V: ${dominant} (dominant), IV: ${subdominant} (subdominant), Relative: ${minorRoot}m. Scale: ${scaleStr}.${sigStr}`;
                })()}
                aria-hidden
              >
                V: {dominant} · IV: {subdominant} · Rel: {minorRoot}m
              </div>
            </div>
          );
        })}
      </div>
      {relationshipLabel != null && (
        <div className="mt-1 px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 shadow-sm">
          <div className="font-semibold text-slate-800 mb-1">
            Current key: {currentKey.root} {currentKey.scale === 'major' ? 'major' : 'natural minor'}
          </div>
          <div className="text-xs text-slate-600 leading-relaxed">{relationshipLabel}</div>
          <div className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Scale: {scaleNotesForCurrent.join(', ')}
            {keySigSharps.length > 0 && (
              <span className="ml-1"> · Key sig: {keySigSharps.join(', ')}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
