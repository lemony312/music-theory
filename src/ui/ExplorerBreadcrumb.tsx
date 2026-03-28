'use client';

import type { Chord } from '@/music/types';
import { formatChordNameShort } from '@/music/notation';

export type FocusNode =
  | { kind: 'key'; root: string; scale: string }
  | { kind: 'mode'; root: string; mode: string; parentKey: { root: string; scale: string } }
  | { kind: 'chord'; chord: Chord; degree: number; inKey: { root: string; scale: string } }
  | { kind: 'progressions'; subKind: 'templates' };

type Props = {
  stack: FocusNode[];
  onNavigate: (index: number) => void;
};

function formatNodeLabel(node: FocusNode): string {
  if (node.kind === 'key') {
    const scaleLabel = node.scale === 'major' ? 'Major' : node.scale === 'naturalMinor' ? 'Minor' : node.scale;
    return `${node.root} ${scaleLabel}`;
  }
  if (node.kind === 'mode') {
    const modeLabel = node.mode.charAt(0).toUpperCase() + node.mode.slice(1);
    return `${node.root} ${modeLabel}`;
  }
  if (node.kind === 'progressions') {
    if (node.subKind === 'templates') return 'Progression Templates';
    return 'Progressions';
  }
  // chord
  return formatChordNameShort(node.chord);
}

export default function ExplorerBreadcrumb({ stack, onNavigate }: Props) {
  return (
    <nav className="flex items-center gap-1 text-sm text-slate-600 mb-3 flex-wrap">
      {stack.map((node, index) => {
        const isLast = index === stack.length - 1;
        return (
          <span key={index} className="flex items-center gap-1">
            {index > 0 && <span className="text-slate-400 mx-1">&gt;</span>}
            {isLast ? (
              <span className="font-bold text-slate-900">{formatNodeLabel(node)}</span>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate(index)}
                className="hover:text-blue-600 hover:underline transition-colors"
              >
                {formatNodeLabel(node)}
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
}
