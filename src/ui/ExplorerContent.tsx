'use client';

import { useState, useEffect } from 'react';
import type { NoteName, ScaleType, Key, ChordType, Chord, Mode } from '@/music/types';
import ExplorerBreadcrumb from '@/ui/ExplorerBreadcrumb';
import type { FocusNode } from '@/ui/ExplorerBreadcrumb';
import KeyFocusView from '@/ui/KeyFocusView';
import ModeFocusView from '@/ui/ModeFocusView';
import ChordFocusView from '@/ui/ChordFocusView';
import ProgressionTemplatesView from '@/ui/ProgressionTemplatesView';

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
          chordType={chordType}
          onNavigate={handleNavigate}
          onKeyChange={onKeyChange}
          onDiagramChordSelect={onDiagramChordSelect}
        />
      )}

      {currentNode.kind === 'mode' && (
        <ModeFocusView
          root={currentNode.root as NoteName}
          mode={currentNode.mode as Mode}
          parentKey={{
            root: currentNode.parentKey.root as NoteName,
            scale: currentNode.parentKey.scale as ScaleType,
          }}
          onNavigate={handleNavigate}
          onKeyChange={onKeyChange}
        />
      )}

      {currentNode.kind === 'chord' && (
        <ChordFocusView
          chord={currentNode.chord}
          degree={currentNode.degree}
          inKey={{
            root: currentNode.inKey.root as NoteName,
            scale: currentNode.inKey.scale as ScaleType,
          }}
          chordType={chordType}
          onNavigate={handleNavigate}
          onKeyChange={onKeyChange}
          onDiagramChordSelect={onDiagramChordSelect}
        />
      )}

      {currentNode.kind === 'progressions' && currentNode.subKind === 'templates' && (
        <ProgressionTemplatesView
          keyContext={currentKeyContext}
          chordType={chordType}
          onDiagramChordSelect={onDiagramChordSelect}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}
