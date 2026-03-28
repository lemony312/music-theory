'use client';

import { useState, useEffect } from 'react';
import type { NoteName, ScaleType, Key, ChordType, Chord } from '@/music/types';
import ExplorerBreadcrumb from '@/ui/ExplorerBreadcrumb';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import KeyFocusView from '@/ui/KeyFocusView';

type Props = {
  keyContext: Key;
  onKeyChange?: (root: NoteName, scale: ScaleType) => void;
  onDiagramChordSelect?: (chord: Chord) => void;
  chordType: ChordType;
};

function makeKeyNode(root: string, scale: string): FocusNode {
  return { kind: 'key', root, scale };
}

export default function ExplorerContent({
  keyContext,
  onKeyChange,
  onDiagramChordSelect,
  chordType,
}: Props) {
  const [focusStack, setFocusStack] = useState<FocusNode[]>([
    makeKeyNode(keyContext.root, keyContext.scale),
  ]);

  // Reset stack when keyContext changes externally
  useEffect(() => {
    setFocusStack([makeKeyNode(keyContext.root, keyContext.scale)]);
  }, [keyContext.root, keyContext.scale]);

  const handleNavigate = (node: FocusNode) => {
    setFocusStack((prev) => [...prev, node]);
  };

  const handleBreadcrumbNavigate = (index: number) => {
    setFocusStack((prev) => prev.slice(0, index + 1));
  };

  const currentNode = focusStack[focusStack.length - 1];

  // Build key context from current focus node
  const currentKeyContext: Key =
    currentNode.kind === 'key'
      ? { root: currentNode.root as NoteName, scale: currentNode.scale as ScaleType }
      : keyContext;

  return (
    <div className="flex flex-col gap-4">
      <ExplorerBreadcrumb stack={focusStack} onNavigate={handleBreadcrumbNavigate} />

      {currentNode.kind === 'key' && (
        <KeyFocusView
          keyContext={currentKeyContext}
          onNavigate={handleNavigate}
          onKeyChange={onKeyChange}
        />
      )}

      {/* Mode and Chord views will be added in later phases */}
    </div>
  );
}
