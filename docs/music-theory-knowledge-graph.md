# Music Theory Knowledge Graph: Complete Research

## 1. Key Relationship Taxonomy

### 1.1 Key Relationship Types

| Type | Example (from C) | Circle Distance | Shared Notes | Character |
|------|-------------------|-----------------|-------------|-----------|
| Relative major/minor | C major <-> A minor | 0 | 7/7 | Same notes, different root emphasis |
| Parallel major/minor | C major <-> C minor | 3 | 4/7 | Same root, 3 notes change (3,6,7) |
| Dominant (up 5th) | C -> G | 1 | 6/7 | Brightening, +1 sharp |
| Subdominant (down 5th) | C -> F | 1 | 6/7 | Warming, +1 flat |
| Chromatic mediant (M3 up) | C -> E major | 4 | 3/7 | Bright, uplifting, cinematic |
| Chromatic mediant (m3 up) | C -> D# major | 3 | 4/7 | Dark, dramatic, film music |
| Chromatic mediant (M3 down) | C -> G# major | 4 | 3/7 | Dark, dramatic |
| Tritone | C -> F# | 6 | 1/7 | Maximum distance, disorientation |
| Half-step up | C -> C# | 5 | 2/7 | Energy boost, "truck driver" |
| Whole-step up | C -> D | 2 | 5/7 | Fresh energy, new chapter |
| Common-tone | varies | varies | varies | Smooth distant modulation via held notes |
| Enharmonic | varies | varies | varies | Reinterpreting chord function |

### 1.2 Key Distance Map (All 12 from C Major)

| Target Key | Circle Distance | Shared Notes | Relationship |
|-----------|----------------|-------------|--------------|
| C | 0 | 7 | Unison |
| G | 1 | 6 | Dominant (V) |
| F | 1 | 6 | Subdominant (IV) |
| D | 2 | 5 | V of V |
| A# | 2 | 5 | IV of IV |
| A | 3 | 4 | Parallel of vi / chromatic mediant |
| D# | 3 | 4 | Chromatic mediant (minor 3rd up) |
| E | 4 | 3 | Chromatic mediant (major 3rd up) |
| G# | 4 | 3 | Chromatic mediant (minor 3rd down) |
| B | 5 | 2 | Leading tone key |
| C# | 5 | 2 | Half-step up |
| F# | 6 | 1 | Tritone |

### 1.3 Closely Related Keys (5 per key)

From any major key, the 5 closely related keys (all share 6+ notes):
- Dominant (V): C -> G major
- Subdominant (IV): C -> F major
- Relative minor: C -> A minor
- Relative minor of dominant: C -> E minor
- Relative minor of subdominant: C -> D minor

---

## 2. Modal Interchange & Borrowing

### 2.1 From Parallel Minor (into major key)

In C major, borrowing from C minor (C, D, D#, F, G, G#, A#):

| Borrowed Chord | Notes | Function | Feeling | Common Progressions |
|---------------|-------|----------|---------|---------------------|
| iv (Fm) | F, G#, C | Predominant | Melancholy, bittersweet | I-iv-I, I-IV-iv-I |
| bVI (G#) | G#, C, D# | Predominant/color | Dramatic, epic, lifting | I-bVI-bVII-I, bVI-bVII-I |
| bVII (A#) | A#, D, F | Dominant substitute | Rock power, anticipation | bVI-bVII-I, I-bVII-IV-I |
| bIII (D#) | D#, G, A# | Tonic substitute | Dark, modal, epic | I-bIII-bVII-I |
| v (Gm) | G, A#, D | Weak dominant | Ambiguous, floating | I-v-IV-I |
| i (Cm) | C, D#, G | Tonic | Dark tonic arrival | IV-iv-i (picardy reverse) |

**Currently implemented**: iv, bVI, bVII. **Not yet**: bIII, v, i.

### 2.2 From Specific Modes

**Lydian borrowing (#4)** -- From C Lydian:
- **II (D major)**: The "Lydian II chord." Bright, floating, dreamy. Film scores, Radiohead. I-II-I = "magic" ascending sound.

**Mixolydian borrowing (b7)** -- From C Mixolydian:
- **bVII (A#)**: Rock/blues power chord. Overlaps with parallel minor borrowing.
- **v (Gm)**: Minor dominant, bluesy and ambiguous.

**Dorian borrowing (in minor)** -- From A Dorian:
- **IV (D major)**: The signature Dorian chord. Warm, soulful. i-IV = quintessential Dorian ("Oye Como Va").

**Phrygian borrowing (b2)** -- From A Phrygian:
- **bII (A# major)**: The **Neapolitan chord**. Exotic, Spanish/flamenco. bII6 -> V -> i. Very idiomatic on guitar in E minor (F major as bII = easy open chord).

**Harmonic Minor borrowing** -- From A harmonic minor:
- **V (E major)**: Strong dominant with leading tone. Most important for authentic cadences in minor.
- **vii dim (G# dim)**: Leading-tone diminished, strong pull to i.
- **III+ (C aug)**: Augmented tonic substitute, chromatic ascending line.

---

## 3. Chord Substitution Network

### 3.1 Diatonic Substitutions (C Major)

| Original | Substitutes | Shared Notes | Effect |
|----------|-----------|-------------|--------|
| I (C-E-G) | iii (E-G-B) | E, G | Softer, ambiguous tonic |
| I (C-E-G) | vi (A-C-E) | C, E | Minor color, melancholic |
| IV (F-A-C) | ii (D-F-A) | F, A | Smoother predominant (jazz) |
| IV (F-A-C) | vi (A-C-E) | A, C | Darker subdominant |
| V (G-B-D) | vii dim (B-D-F) | B, D | Leading-tone sub, lighter |
| V (G-B-D) | iii (E-G-B) | G, B | Very weak "back door" |

**Rule**: Any chord within the same functional group (tonic: I, iii, vi; predominant: ii, IV; dominant: V, vii dim) can substitute for another.

### 3.2 Tritone Substitution

V7 and bII7 share the same tritone (3rd and 7th swap roles):
- V7 = G7 (G, B, D, F) -- tritone = B-F
- bII7 = C#7 (C#, F, G#, B) -- tritone = F-B (same pitches)
- Creates chromatic bass: C#7 -> C (half-step descent)

Full tritone sub map from C major:

| Original V7 | Tritone Sub | Resolves To | Bass Motion |
|-------------|------------|------------|-------------|
| G7 (V7) | C#7 | C (I) | C# -> C |
| A7 (V7/ii) | D#7 | Dm (ii) | D# -> D |
| B7 (V7/iii) | F7 | Em (iii) | F -> E |
| C7 (V7/IV) | F#7 | F (IV) | F# -> F |
| D7 (V7/V) | G#7 | G (V) | G# -> G |
| E7 (V7/vi) | A#7 | Am (vi) | A# -> A |

### 3.3 Secondary ii-V Pairs

Full ii-V-I approach to each target:
- ii-V/ii = Em7-A7 -> Dm
- ii-V/iii = F#m7-B7 -> Em
- ii-V/IV = Gm7-C7 -> F
- ii-V/V = Am7-D7 -> G
- ii-V/vi = Bm7-E7 -> Am

### 3.4 Secondary Leading-Tone Chords

- vii dim/ii = C# dim -> Dm
- vii dim/iii = D# dim -> Em
- vii dim/IV = E dim -> F
- vii dim/V = F# dim -> G
- vii dim/vi = G# dim -> Am

### 3.5 Special Chords

**Neapolitan (bII)**: In C: C# major, first inversion (F bass). Intense predominant. bII6 -> V -> I.

**Augmented Sixth Chords** (built on G# in C):

| Type | Notes | Character |
|------|-------|-----------|
| Italian (It+6) | G#, C, F# | Simplest, 3 notes |
| French (Fr+6) | G#, C, D, F# | Whole-tone color |
| German (Ger+6) | G#, C, D#, F# | Richest, enharmonic to V7/bII |

**Common-Tone Diminished**: #I dim7, #IV dim7, #V dim7. Chromatic embellishment where bass moves by half step.

---

## 4. Emotional/Mood Mapping

### 4.1 Mode Brightness Spectrum

| Mode | Alteration | Brightness | Character | Guitar Context |
|------|-----------|-----------|-----------|----------------|
| Lydian | #4 | +1 (brightest) | Dreamy, floating, wonderment | Film scores, Satriani |
| Ionian | none | 0 | Happy, stable, confident | Pop, country |
| Mixolydian | b7 | -1 | Bluesy-bright, swagger | Blues-rock, Grateful Dead |
| Dorian | b3, b7 | -2 | Cool minor, funky, soulful | Jazz, funk, Santana |
| Aeolian | b3, b6, b7 | -3 | Sad, heavy, serious | Metal, classical minor |
| Phrygian | b2, b3, b6, b7 | -4 | Dark, exotic, Spanish | Flamenco, metal |
| Locrian | b2, b3, b5, b6, b7 | -5 | Unstable, horror | Rarely used; metal riffs |

### 4.2 Key Change Direction Emotions

| Direction | Feeling | Example |
|-----------|---------|---------|
| Up half step | Energy boost, excitement | Final chorus key change |
| Up whole step | Fresh energy, new chapter | Bridge to final chorus |
| Up minor 3rd | Dramatic, cinematic | Film score modulation |
| Up major 3rd | Majestic, transcendent | Chromatic mediant shift |
| Up perfect 4th | Subdominant warmth | Verse to chorus |
| Up perfect 5th | Brightening, energy | Modulating to dominant |
| Down minor 3rd | Darkening, introspective | Major to relative minor |

### 4.3 Chord Quality Emotions

| Quality | Character |
|---------|-----------|
| Major triad | Happy, stable, bright |
| Minor triad | Sad, introspective, complex |
| Diminished triad | Tense, anxious, leading |
| Augmented triad | Mysterious, dreamlike, eerie |
| Major 7th | Dreamy, sophisticated, nostalgic |
| Dominant 7th | Tense, bluesy, funky |
| Minor 7th | Mellow, smooth, cool |
| Half-diminished 7th | Yearning, jazz sophistication |
| Diminished 7th | High tension, dramatic, gothic |

### 4.4 Progression Archetype Emotions

| Progression | Numerals | Emotional Arc | Genre |
|------------|----------|--------------|-------|
| Axis of Awesome | I-V-vi-IV | Anthemic, uplifting then wistful | Pop |
| 50s | I-vi-IV-V | Nostalgic, sweet | Doo-wop |
| Andalusian | i-bVII-bVI-v | Descending drama, Spanish | Flamenco, rock |
| Royal Road | IV-V-iii-vi | Bittersweet, anime longing | J-pop |
| Jazz ii-V-I | ii7-V7-I7 | Sophisticated resolution | Jazz |
| 12-bar blues | I-I-I-I-IV-IV-I-I-V-IV-I-V | Gritty, storytelling | Blues |
| Epic minor | i-bVI-bIII-bVII | Powerful, cinematic, heroic | Film, game, metal |
| Creep | I-III-IV-iv | Rising then bittersweet fall | Alt-rock |
| Neo-soul | Imaj7-IV7-iii7-vi7 | Smooth, warm | R&B |

---

## 5. Voice Leading

### 5.1 Common Tones (C Major Diatonic)

| From -> To | Common Tones | Motion Type |
|-----------|-------------|-------------|
| I -> vi | C, E stay | Very smooth (1 step) |
| I -> iii | E, G stay | Smooth (1 step) |
| I -> IV | C stays | Smooth (2 steps) |
| ii -> V | D stays | Strong (all stepwise) |
| V -> I | None (triads) | Leading tone B->C resolves |
| V -> vi | None | Deceptive -- B still resolves up |

### 5.2 Guide Tone Voice Leading (7th Chords)

In ii-V-I (Dm7-G7-Cmaj7):
```
Dm7:    3rd = F,  7th = C
G7:     3rd = B,  7th = F    (F stays, C->B half step)
Cmaj7:  3rd = E,  7th = B    (B stays, F->E half step)
```

Pattern: 7th resolves down by half step to become 3rd of next chord. 3rd stays or moves by half step to become 7th.

### 5.3 Bass Line Patterns

| Pattern | Example in C | Effect |
|---------|-------------|--------|
| Descending stepwise | C-B-A-G | Smooth, baroque |
| Ascending stepwise | C-D-E-F | Building, rising |
| Circle of 4ths | C-F-B-E-A-D-G-C | Strong harmonic motion |
| Pedal point | C-C-C-C (over I-IV-V-I) | Grounding |
| Chromatic descent | C-B-A#-A | Romantic "lament bass" |

---

## 6. Progression Catalog

### Pop/Rock
- Four Chords: I-V-vi-IV (anthemic)
- 50s: I-vi-IV-V (nostalgic)
- Punk: I-V-bVII-IV (energetic)
- Grunge: I-bIII-bVI-IV (dark, angsty)
- Power Pop: I-III-IV-iv (yearning)

### Jazz
- ii-V-I Major: ii7-V7-Imaj7
- ii-V-i Minor: iiDim7-V7-i7
- Turnaround: iii7-vi7-ii7-V7
- Rhythm Changes: Imaj7-vi7-ii7-V7
- Tritone Sub: ii7-bII7-I
- Coltrane Changes: I-bIII-V-I (major 3rd cycle)
- Modal Vamp: i7-IV7 (Dorian)

### Blues
- Basic 12-bar: I-I-I-I / IV-IV-I-I / V-IV-I-V
- Jazz Blues: I7-IV7-I7-I7 / IV7-#IVdim-I7-vi7 / ii7-V7-I7-V7
- Minor Blues: i7-i7-i7-i7 / iv7-iv7-i7-i7 / bVI7-V7-i7-V7

### Classical
- Circle progression: I-IV-vii-iii-vi-ii-V-I
- Neapolitan cadence: bII6-V-i
- Augmented 6th cadence: +6-V-I

### Film/Game
- Heroic: I-bVI-bVII-I (Star Wars)
- Mystery: I-bII-I (half-step rocking)
- Medieval: i-bVII-bVI-bVII (fantasy)
- Boss battle: i-bII-i-bVII (Phrygian)
- Ethereal: Imaj7-bVImaj7-IVmaj7-bIImaj7 (Ghibli)

---

## 7. Proposed TypeScript Data Model

```typescript
import type { NoteName, Chord, ChordQuality, ChordType, Key, ScaleType, Mode, ScaleDegree } from './types';

// --- Node Types ---

export type KeyNode = {
  kind: 'key';
  root: NoteName;
  scale: ScaleType;
  id: string; // "C-major", "A-naturalMinor"
};

export type ChordNode = {
  kind: 'chord';
  root: NoteName;
  quality: ChordQuality;
  type: ChordType;
  extension?: string;
  id: string;
};

export type ModeNode = {
  kind: 'mode';
  root: NoteName;
  mode: Mode;
  id: string;
};

export type GraphNode = KeyNode | ChordNode | ModeNode;

// --- Edge Types ---

export type KeyRelationshipType =
  | 'relative' | 'parallel' | 'dominant' | 'subdominant'
  | 'chromaticMediant' | 'tritone' | 'commonTone'
  | 'enharmonic' | 'halfStep' | 'wholeStep';

export type ChordFunctionType =
  | 'tonic' | 'predominant' | 'dominant'
  | 'tonicSubstitute' | 'predominantSubstitute' | 'dominantSubstitute'
  | 'secondaryDominant' | 'secondaryLeadingTone'
  | 'borrowed' | 'neapolitan' | 'augmentedSixth'
  | 'commonToneDiminished' | 'chromaticApproach' | 'tritoneSub';

export type SubstitutionType =
  | 'diatonic' | 'tritone' | 'relativeMinor'
  | 'modalInterchange' | 'diminishedApproach' | 'chromaticApproach';

export type KeyRelationshipEdge = {
  edgeType: 'keyRelationship';
  from: string;
  to: string;
  relationship: KeyRelationshipType;
  distance: number;        // 0-6 circle of fifths
  sharedNoteCount: number;
  sharedNotes: NoteName[];
  pivotChords: ChordNode[];
  smoothness: number;      // 1-10
  description: string;
};

export type ChordSubstitutionEdge = {
  edgeType: 'chordSubstitution';
  original: string;
  substitute: string;
  substitutionType: SubstitutionType;
  sharedNotes: NoteName[];
  similarity: number;      // 1-10
  colorChange: string;
};

export type ChordTransitionEdge = {
  edgeType: 'chordTransition';
  from: string;
  to: string;
  inKey: string;
  voiceLeading: {
    commonTones: NoteName[];
    stepwiseMotions: Array<{ from: NoteName; to: NoteName; interval: number }>;
    smoothness: number;
  };
  guideTones?: {
    thirdResolution: { from: NoteName; to: NoteName; motion: 'stays' | 'stepDown' | 'stepUp' };
    seventhResolution: { from: NoteName; to: NoteName; motion: 'stays' | 'stepDown' | 'stepUp' };
  };
};

// --- Mood/Emotion ---

export type MoodTag =
  | 'bright' | 'dark' | 'dreamy' | 'tense' | 'resolved'
  | 'melancholic' | 'triumphant' | 'mysterious' | 'aggressive'
  | 'peaceful' | 'nostalgic' | 'epic' | 'playful' | 'sophisticated'
  | 'anxious' | 'floating' | 'driving' | 'yearning' | 'bittersweet';

// --- Progression Templates ---

export type ProgressionTemplate = {
  id: string;
  name: string;
  numerals: string[];
  genres: string[];
  moods: MoodTag[];
  difficulty: number;       // 1-5
  emotionalArc: string;
  usesNonDiatonic: boolean;
  techniques?: ('borrowed' | 'secondaryDominant' | 'tritoneSub' | 'modalInterchange' | 'chromaticMediant')[];
};

// --- Knowledge Graph ---

export type MusicKnowledgeGraph = {
  nodes: {
    keys: Map<string, KeyNode>;
    chords: Map<string, ChordNode>;
    modes: Map<string, ModeNode>;
  };
  edges: {
    keyRelationships: KeyRelationshipEdge[];
    substitutions: ChordSubstitutionEdge[];
    transitions: ChordTransitionEdge[];
  };
  progressions: ProgressionTemplate[];
};

// --- Query Interface ---

export type ExplorationQuery = {
  currentKey?: Key;
  currentChord?: Chord;
  currentMode?: { root: NoteName; mode: Mode };
  maxDistance?: number;
  smoothnessMin?: number;
  moods?: MoodTag[];
  allowNonDiatonic?: boolean;
};

export function buildGraphForKey(key: Key): MusicKnowledgeGraph;
export function exploreFrom(graph: MusicKnowledgeGraph, query: ExplorationQuery): ExplorationResult;
export function analyzeVoiceLeading(from: Chord, to: Chord): ChordTransitionEdge['voiceLeading'];
```

---

## 8. Implementation Priority

### Tier 1: Highest (builds on existing code)
1. **Chord Substitution Network** -- diatonic subs + tritone subs
2. **Voice Leading Analyzer** -- common tones, stepwise motion (new `voiceLeading.ts`)
3. **Extended Modal Interchange** -- add bIII, Dorian IV, harmonic minor V
4. **Progression Templates Library** -- 30-50 named archetypes with mood/genre tags

### Tier 2: High (moderate new code)
5. **Key Relationship Graph** -- distance map + pivot chord finder
6. **Mood/Emotion Tagging** -- static data mapping concepts to mood tags
7. **Neapolitan & Augmented Sixth Chords** -- new chord types

### Tier 3: Medium (significant infrastructure)
8. **Full Knowledge Graph** -- `MusicKnowledgeGraph` + query functions
9. **Secondary ii-V Pairs** -- extend secondary dominants
10. **Chromatic Approach Chords** -- advanced jazz/classical

### Tier 4: Future
11. **Bass Line Pattern Detection**
12. **Harmonic Rhythm Analysis**
13. **Enharmonic Modulation** (requires flat-name support)

---

## 9. Guitar-Specific Considerations

### Open String Resonance by Key
| Key | Open Strings in Scale | Guitar-Friendliness |
|-----|----------------------|---------------------|
| E minor | All 6 | Best resonance |
| A minor | 5 of 6 | Very friendly |
| G major | 5 of 6 | Classic folk/rock |
| C major | 5 of 6 | Beginner-friendly |
| D major | Good support | Country/folk |
| E major | E, A, B strings | Rock/blues standard |

### CAGED & Key Changes
Chromatic mediant relationships are particularly effective on guitar: the same barre chord shape slides up/down 3-4 frets for a dramatic key change (E-form barre: C at fret 8 -> E at fret 12 -> G# at fret 4).

### Practical Borrowed Chords on Guitar
- **bVII in E major (D major)**: Open chord -- trivial
- **bVI in E major (C major)**: Open chord -- trivial
- **bII in E minor (F major)**: Very common, idiomatic for Spanish/flamenco
- **Dorian IV in A minor (D major)**: Open D -- most natural modal interchange
