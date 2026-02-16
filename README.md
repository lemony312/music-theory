# Music Theory - Guitar Fretboard Visualizer

A production-ready Next.js 14+ application for visualizing music theory on the guitar fretboard. This application provides an interactive, visual representation of scales, modes, and chords on a standard-tuned guitar (EADGBE).

## Features

- **Interactive Fretboard**: Visualize notes, scales, and chords on a guitar fretboard
- **Key Context**: Set the key (major or natural minor) and see relative relationships
- **Mode Positions**: View different modal positions (Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian)
- **Chord Visualization**: Highlight diatonic triads and 7th chords
- **Deterministic Logic**: All music theory calculations are pure functions with no external dependencies
- **Data-Driven Tuning**: Guitar tuning is configurable (currently set to standard EADGBE)

## Tech Stack

- **Next.js 14+** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Vitest** for testing

## Installation

1. Install dependencies:
```bash
npm install
```

## Development

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing

Run tests with Vitest:

```bash
npm test
```

Run tests in UI mode:

```bash
npm run test:ui
```

## Project Structure

```
src/
├── music/              # Pure music theory functions
│   ├── types.ts        # Type definitions
│   ├── notes.ts        # Note manipulation
│   ├── intervals.ts    # Interval calculations
│   ├── scales.ts       # Scale generation
│   ├── modes.ts        # Mode calculations
│   ├── chords.ts       # Chord generation
│   ├── tuning.ts       # Guitar tuning definitions
│   ├── positions.ts    # Fretboard position calculations
│   ├── fretboard.ts    # Fretboard mapping
│   ├── overlays.ts     # Overlay/highlighting logic
│   └── __tests__/      # Test files
├── ui/                 # React UI components
│   ├── KeyControls.tsx
│   ├── PositionControls.tsx
│   ├── ChordControls.tsx
│   ├── Fretboard.tsx
│   ├── Legend.tsx
│   └── SelectedChordsPanel.tsx
└── app/                # Next.js app directory
    ├── layout.tsx
    ├── page.tsx
    └── globals.css
```

## Default State

The application starts with:
- **Key Context**: C major
- **Scale Displayed**: A natural minor (relative minor of C)
- **Position**: Aeolian (degree 6 relative to C major)
- **View**: Single zoomed fretboard position (frets 0-12)
- **Chord Set**: Triads
- **Active Chord**: I chord of key context (C major)

## Music Theory Logic

All music theory calculations are implemented as pure functions in `/src/music`. These functions:
- Have no side effects
- Are deterministic and reproducible
- Do not depend on external music theory libraries
- Can be easily tested and verified

### Key Concepts

- **Scales**: Major and natural minor scales are generated using interval patterns
- **Modes**: Modes are derived from major scale degrees
- **Chords**: Diatonic triads and 7th chords are generated based on scale degrees
- **Fretboard Mapping**: Notes are mapped to fretboard positions based on tuning

## Testing

The test suite verifies:
- C major scale generation
- A natural minor scale generation
- Correct diatonic triads and 7ths in C major
- Correct Aeolian position notes for A natural minor
- Correct fretboard mapping for standard tuning at frets 0 and 12

## Build

Build for production:

```bash
npm run build
```

Start production server:

```bash
npm start
```

## License

MIT



