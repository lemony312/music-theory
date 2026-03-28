/**
 * Pure function: ChordShape → SVG string (no React).
 * Mirrors ChordDiagram.tsx logic for use in Node script.
 * Shape: { strings: [s0..s5], startFret?, rootString?, variantLabel? }
 * Values: 'x' | 0 | number (fret)
 */
function chordShapeToSvg(shape, maxFrets = 5) {
  const strings = shape.strings;
  const startFret = shape.startFret ?? 0;
  const rootString = shape.rootString;

  const frettedValues = strings.filter((s) => s !== 'x' && s !== 0).map(Number);
  const maxFret = frettedValues.length ? Math.max(...frettedValues) : 4;
  const displayMin = startFret > 0 ? startFret : 0;
  const span = maxFret - displayMin + 1;
  const numFrets = Math.min(6, Math.max(1, Math.max(span, maxFrets)));
  const showNut = startFret === 0;

  const cellWidth = 14;
  const cellHeight = 18;
  const nutHeight = 4;
  const diagramWidth = 5 * cellWidth;
  const headerHeight = 20;
  const fretRows = showNut ? 1 + numFrets : numFrets;
  const diagramHeight = headerHeight + (showNut ? nutHeight : 0) + fretRows * cellHeight;

  const padX = 10;
  const padTop = 10;
  const padBottom = 10;
  const viewWidth = diagramWidth + 2 * padX;
  const viewHeight = diagramHeight + padTop + padBottom;

  function getFretDotY(fret) {
    if (showNut) {
      if (fret === 0) return headerHeight + nutHeight / 2;
      return headerHeight + nutHeight + (fret - 0.5) * cellHeight;
    }
    return headerHeight + (fret - displayMin + 0.5) * cellHeight;
  }
  function getFretLineY(fretIndex) {
    if (showNut) return headerHeight + nutHeight + fretIndex * cellHeight;
    return headerHeight + fretIndex * cellHeight;
  }
  function getStringX(i) {
    return i * cellWidth;
  }

  const parts = [];

  // SVG open
  parts.push(
    `<svg width="${viewWidth}" height="${viewHeight}" viewBox="${-padX} ${-padTop} ${viewWidth} ${viewHeight}" overflow="visible" preserveAspectRatio="xMidYMin meet">`
  );

  // X and O above nut
  if (showNut) {
    strings.forEach((s, i) => {
      const x = getStringX(i);
      if (s === 'x') parts.push(`<text x="${x}" y="${headerHeight - 2}" text-anchor="middle" fill="#475569" font-size="14" font-weight="bold">X</text>`);
      if (s === 0) parts.push(`<text x="${x}" y="${headerHeight - 2}" text-anchor="middle" fill="#475569" font-size="14">O</text>`);
    });
  }

  // Nut
  if (showNut) {
    parts.push(`<line x1="0" y1="${headerHeight + nutHeight}" x2="${diagramWidth}" y2="${headerHeight + nutHeight}" stroke="#334155" stroke-width="3"/>`);
  }

  // Fret lines
  for (let i = 0; i < numFrets; i++) {
    const y = getFretLineY(i + 1);
    parts.push(`<line x1="0" y1="${y}" x2="${diagramWidth}" y2="${y}" stroke="#475569" stroke-width="1"/>`);
  }

  // String lines
  strings.forEach((_, i) => {
    const x = getStringX(i);
    parts.push(`<line x1="${x}" y1="${headerHeight}" x2="${x}" y2="${diagramHeight}" stroke="#475569" stroke-width="1"/>`);
  });

  // Dots
  strings.forEach((s, stringIndex) => {
    if (s === 'x' || s === 0) return;
    const fret = Number(s);
    const x = getStringX(stringIndex);
    const y = getFretDotY(fret);
    const isRoot = rootString !== undefined && stringIndex === rootString;
    if (isRoot) {
      parts.push(`<circle cx="${x}" cy="${y}" r="7" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="4" fill="#2563eb"/>`);
    } else {
      parts.push(`<circle cx="${x}" cy="${y}" r="5" fill="#334155"/>`);
    }
  });

  parts.push('</svg>');
  return parts.join('\n');
}

module.exports = { chordShapeToSvg };
