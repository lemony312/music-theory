/**
 * Generate a single HTML file with chord diagrams for one root note (e.g. C).
 * Run: npx tsx scripts/generate-chord-svgs.ts
 * Output: chord-diagrams.html (human viewable)
 */

import { getChordShapesForChord } from '../src/music/chordShapes';
import { generateTriad, generateSeventh, generateDominantSeventh } from '../src/music/chords';
import type { Chord, NoteName } from '../src/music/types';
import { chordShapeToSvg } from './chord-shape-to-svg.js';
import * as fs from 'fs';
import * as path from 'path';

/** Only chords for this root are generated (e.g. C → C, Cm, Cmaj7, Cm7, C7). */
const ROOT_NOTE: NoteName = 'C';

const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function formatChordLabel(chord: Chord): string {
  let name = chord.root;
  if (chord.quality === 'minor') name += 'm';
  else if (chord.quality === 'diminished') name += '°';
  else if (chord.quality === 'augmented') name += '+';
  if (chord.type === 'seventh') {
    if (chord.quality === 'major') {
      const seventhIndex = (chord.notes[3] && NOTE_NAMES.indexOf(chord.notes[3] as NoteName)) ?? -1;
      const rootIndex = NOTE_NAMES.indexOf(chord.root);
      const interval = ((seventhIndex - rootIndex) % 12 + 12) % 12;
      name += interval === 10 ? '7' : 'maj7'; // minor 7th = 10 semitones → dominant 7
    } else {
      name += '7';
    }
  }
  return name;
}

function buildChordList(): { chord: Chord; label: string }[] {
  const root = ROOT_NOTE;
  const list: { chord: Chord; label: string }[] = [
    { chord: generateTriad(root, 'major'), label: '' },
    { chord: generateTriad(root, 'minor'), label: '' },
    { chord: generateSeventh(root, 'major'), label: '' },
    { chord: generateSeventh(root, 'minor'), label: '' },
    { chord: generateDominantSeventh(root), label: '' },
  ];
  return list.map(({ chord }) => ({ chord, label: formatChordLabel(chord) }));
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function generateHtml(): string {
  const chords = buildChordList();
  const sections: string[] = [];

  sections.push(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>Chord diagrams reference</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 1rem; }
    h1 { color: #0f172a; }
    .chord-section { margin-bottom: 2rem; }
    .chord-name { font-size: 1.25rem; font-weight: 600; color: #1e293b; margin-bottom: 0.5rem; }
    .shapes { display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start; }
    .shape-block { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; padding: 0.5rem; background: #fff; border-radius: 8px; border: 1px solid #e2e8f0; }
    .shape-label { font-size: 0.75rem; color: #64748b; }
  </style>
</head>
<body>
  <h1>Chord diagrams reference — ${escapeHtml(ROOT_NOTE)}</h1>
  <p>Chords for ${escapeHtml(ROOT_NOTE)} only. Notation: low E → high E; root = blue ring.</p>
`);

  for (const { chord, label } of chords) {
    const shapes = getChordShapesForChord(chord);
    if (shapes.length === 0) continue;

    sections.push(`  <section class="chord-section" id="chord-${escapeHtml(label.replace(/[#°]/g, (c) => (c === '#' ? 'sharp' : c === '°' ? 'dim' : c)))}">`);
    sections.push(`    <div class="chord-name">${escapeHtml(label)}</div>`);
    sections.push(`    <div class="shapes">`);

    shapes.forEach((shape, idx) => {
      const variantLabel = shape.variantLabel ?? `Shape ${idx + 1}`;
      const styleLabel = shape.style ? ` [${shape.style}]` : '';
      sections.push(`      <div class="shape-block">`);
      sections.push(`        <span class="shape-label">${escapeHtml(variantLabel)}${escapeHtml(styleLabel)}${shape.startFret != null ? ` — fr.${shape.startFret}` : ''}</span>`);
      sections.push(`        <div>${chordShapeToSvg(shape)}</div>`);
      sections.push(`      </div>`);
    });

    sections.push(`    </div>`);
    sections.push(`  </section>`);
  }

  sections.push(`</body>\n</html>`);
  return sections.join('\n');
}

const outPath = path.join(process.cwd(), 'chord-diagrams.html');
fs.writeFileSync(outPath, generateHtml(), 'utf8');
console.log(`Wrote ${outPath}`);
