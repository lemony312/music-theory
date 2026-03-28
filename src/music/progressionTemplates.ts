import type { Chord, ChordType, Key, NoteName, ChordQuality } from './types';
import { getChordByDegree, generateTriad, generateSeventh, generateDominantSeventh } from './chords';
import { generateScale } from './scales';
import { transposeNote, getNoteFromIndex, getNoteIndex } from './notes';

export type MoodTag =
  | 'bright' | 'dark' | 'dreamy' | 'tense' | 'resolved'
  | 'melancholic' | 'triumphant' | 'mysterious' | 'aggressive'
  | 'peaceful' | 'nostalgic' | 'epic' | 'playful' | 'sophisticated'
  | 'anxious' | 'floating' | 'driving' | 'yearning' | 'bittersweet'
  | 'dramatic';

export type ProgressionTemplate = {
  id: string;
  name: string;
  numerals: string[];
  genres: string[];
  moods: MoodTag[];
  difficulty: number;
  emotionalArc: string;
  usesNonDiatonic: boolean;
};

export const PROGRESSION_TEMPLATES: ProgressionTemplate[] = [
  // Pop/Rock
  {
    id: 'four-chords',
    name: 'Four Chords (Axis of Awesome)',
    numerals: ['I', 'V', 'vi', 'IV'],
    genres: ['pop', 'rock'],
    moods: ['bright', 'triumphant', 'nostalgic'],
    difficulty: 1,
    emotionalArc: 'Anthemic buildup then wistful turn',
    usesNonDiatonic: false,
  },
  {
    id: '50s-progression',
    name: '50s Progression',
    numerals: ['I', 'vi', 'IV', 'V'],
    genres: ['doo-wop', 'pop', 'oldies'],
    moods: ['nostalgic', 'bright', 'playful'],
    difficulty: 1,
    emotionalArc: 'Sweet nostalgic yearning',
    usesNonDiatonic: false,
  },
  {
    id: 'punk-progression',
    name: 'Punk Progression',
    numerals: ['I', 'V', 'bVII', 'IV'],
    genres: ['punk', 'rock'],
    moods: ['aggressive', 'driving', 'bright'],
    difficulty: 2,
    emotionalArc: 'Energetic power progression',
    usesNonDiatonic: true,
  },
  {
    id: 'grunge',
    name: 'Grunge',
    numerals: ['I', 'bIII', 'bVI', 'IV'],
    genres: ['grunge', 'alternative'],
    moods: ['dark', 'aggressive', 'anxious'],
    difficulty: 3,
    emotionalArc: 'Dark and angsty',
    usesNonDiatonic: true,
  },
  {
    id: 'power-pop',
    name: 'Power Pop',
    numerals: ['I', 'III', 'IV', 'iv'],
    genres: ['pop', 'rock'],
    moods: ['yearning', 'bittersweet', 'bright'],
    difficulty: 3,
    emotionalArc: 'Rising yearning with bittersweet fall',
    usesNonDiatonic: true,
  },
  {
    id: 'creep',
    name: 'Creep Progression',
    numerals: ['I', 'III', 'IV', 'iv'],
    genres: ['alternative', 'rock'],
    moods: ['bittersweet', 'melancholic', 'yearning'],
    difficulty: 3,
    emotionalArc: 'Rising hope then melancholic fall',
    usesNonDiatonic: true,
  },

  // Jazz
  {
    id: 'jazz-ii-v-i',
    name: 'Jazz ii-V-I',
    numerals: ['ii', 'V', 'I'],
    genres: ['jazz', 'bebop'],
    moods: ['sophisticated', 'resolved', 'playful'],
    difficulty: 2,
    emotionalArc: 'Sophisticated tension to resolution',
    usesNonDiatonic: false,
  },
  {
    id: 'jazz-turnaround',
    name: 'Jazz Turnaround',
    numerals: ['iii', 'vi', 'ii', 'V'],
    genres: ['jazz', 'standards'],
    moods: ['sophisticated', 'tense', 'floating'],
    difficulty: 2,
    emotionalArc: 'Circular motion back to tonic',
    usesNonDiatonic: false,
  },
  {
    id: 'rhythm-changes',
    name: 'Rhythm Changes',
    numerals: ['I', 'vi', 'ii', 'V'],
    genres: ['jazz', 'swing'],
    moods: ['playful', 'sophisticated', 'bright'],
    difficulty: 2,
    emotionalArc: 'Classic swing feel',
    usesNonDiatonic: false,
  },
  {
    id: 'modal-vamp',
    name: 'Modal Vamp (Dorian)',
    numerals: ['i', 'IV'],
    genres: ['jazz', 'latin', 'fusion'],
    moods: ['floating', 'peaceful', 'sophisticated'],
    difficulty: 2,
    emotionalArc: 'Floating Dorian groove',
    usesNonDiatonic: true,
  },
  {
    id: 'tritone-sub',
    name: 'Tritone Substitution',
    numerals: ['ii', 'bII', 'I'],
    genres: ['jazz', 'bebop'],
    moods: ['sophisticated', 'mysterious', 'resolved'],
    difficulty: 4,
    emotionalArc: 'Chromatic descent to resolution',
    usesNonDiatonic: true,
  },

  // Blues
  {
    id: 'basic-blues',
    name: 'Basic Blues (simplified)',
    numerals: ['I', 'IV', 'I', 'V'],
    genres: ['blues', 'rock'],
    moods: ['driving', 'nostalgic', 'playful'],
    difficulty: 1,
    emotionalArc: 'Traditional blues storytelling',
    usesNonDiatonic: false,
  },
  {
    id: 'minor-blues',
    name: 'Minor Blues',
    numerals: ['i', 'iv', 'i', 'V'],
    genres: ['blues', 'jazz'],
    moods: ['dark', 'melancholic', 'driving'],
    difficulty: 2,
    emotionalArc: 'Dark bluesy feel',
    usesNonDiatonic: false,
  },

  // Classical
  {
    id: 'circle-progression',
    name: 'Circle Progression',
    numerals: ['I', 'IV', 'vii', 'iii', 'vi', 'ii', 'V', 'I'],
    genres: ['classical', 'baroque'],
    moods: ['resolved', 'sophisticated', 'peaceful'],
    difficulty: 3,
    emotionalArc: 'Smooth descending circle motion',
    usesNonDiatonic: false,
  },
  {
    id: 'andalusian',
    name: 'Andalusian Cadence',
    numerals: ['i', 'bVII', 'bVI', 'v'],
    genres: ['flamenco', 'rock', 'metal'],
    moods: ['dark', 'dramatic', 'mysterious'],
    difficulty: 3,
    emotionalArc: 'Descending Spanish drama',
    usesNonDiatonic: true,
  },

  // Film/Game
  {
    id: 'heroic',
    name: 'Heroic (Star Wars)',
    numerals: ['I', 'bVI', 'bVII', 'I'],
    genres: ['film', 'orchestral'],
    moods: ['epic', 'triumphant', 'bright'],
    difficulty: 3,
    emotionalArc: 'Powerful heroic statement',
    usesNonDiatonic: true,
  },
  {
    id: 'mystery',
    name: 'Mystery',
    numerals: ['I', 'bII', 'I'],
    genres: ['film', 'ambient'],
    moods: ['mysterious', 'tense', 'dark'],
    difficulty: 3,
    emotionalArc: 'Half-step rocking tension',
    usesNonDiatonic: true,
  },
  {
    id: 'medieval',
    name: 'Medieval (Fantasy)',
    numerals: ['i', 'bVII', 'bVI', 'bVII'],
    genres: ['game', 'folk', 'fantasy'],
    moods: ['dark', 'mysterious', 'epic'],
    difficulty: 2,
    emotionalArc: 'Ancient modal atmosphere',
    usesNonDiatonic: true,
  },
  {
    id: 'boss-battle',
    name: 'Boss Battle',
    numerals: ['i', 'bII', 'i', 'bVII'],
    genres: ['game', 'metal'],
    moods: ['aggressive', 'tense', 'dark'],
    difficulty: 4,
    emotionalArc: 'Phrygian intensity',
    usesNonDiatonic: true,
  },
  {
    id: 'ethereal',
    name: 'Ethereal (Ghibli)',
    numerals: ['I', 'bVI', 'IV', 'bII'],
    genres: ['film', 'anime', 'ambient'],
    moods: ['dreamy', 'floating', 'peaceful'],
    difficulty: 4,
    emotionalArc: 'Floating chromatic magic',
    usesNonDiatonic: true,
  },

  // More Pop/Rock variations
  {
    id: 'vi-IV-I-V',
    name: 'vi-IV-I-V (Sad Pop)',
    numerals: ['vi', 'IV', 'I', 'V'],
    genres: ['pop', 'indie'],
    moods: ['melancholic', 'bittersweet', 'nostalgic'],
    difficulty: 1,
    emotionalArc: 'Starts sad, resolves hopefully',
    usesNonDiatonic: false,
  },
  {
    id: 'I-V-IV',
    name: 'I-V-IV (Three Chord)',
    numerals: ['I', 'V', 'IV'],
    genres: ['folk', 'rock', 'country'],
    moods: ['bright', 'peaceful', 'playful'],
    difficulty: 1,
    emotionalArc: 'Simple uplifting feel',
    usesNonDiatonic: false,
  },
  {
    id: 'I-vi-iii-IV',
    name: 'I-vi-iii-IV (Smooth)',
    numerals: ['I', 'vi', 'iii', 'IV'],
    genres: ['pop', 'r&b'],
    moods: ['peaceful', 'sophisticated', 'nostalgic'],
    difficulty: 2,
    emotionalArc: 'Smooth stepwise descent',
    usesNonDiatonic: false,
  },

  // More Jazz
  {
    id: 'minor-ii-v-i',
    name: 'Minor ii-V-i',
    numerals: ['ii', 'V', 'i'],
    genres: ['jazz', 'latin'],
    moods: ['sophisticated', 'melancholic', 'resolved'],
    difficulty: 3,
    emotionalArc: 'Minor key resolution',
    usesNonDiatonic: false,
  },
  {
    id: 'coltrane-changes',
    name: 'Coltrane Changes',
    numerals: ['I', 'bIII', 'V', 'I'],
    genres: ['jazz', 'avant-garde'],
    moods: ['sophisticated', 'mysterious', 'tense'],
    difficulty: 5,
    emotionalArc: 'Major third cycle exploration',
    usesNonDiatonic: true,
  },
  {
    id: 'backdoor-progression',
    name: 'Backdoor Progression',
    numerals: ['IV', 'bVII', 'I'],
    genres: ['jazz', 'rock'],
    moods: ['sophisticated', 'resolved', 'peaceful'],
    difficulty: 3,
    emotionalArc: 'Smooth backdoor resolution',
    usesNonDiatonic: true,
  },

  // More Film/Anime
  {
    id: 'royal-road',
    name: 'Royal Road (J-Pop)',
    numerals: ['IV', 'V', 'iii', 'vi'],
    genres: ['j-pop', 'anime', 'pop'],
    moods: ['bittersweet', 'yearning', 'nostalgic'],
    difficulty: 2,
    emotionalArc: 'Anime longing and hope',
    usesNonDiatonic: false,
  },
  {
    id: 'epic-minor',
    name: 'Epic Minor',
    numerals: ['i', 'bVI', 'bIII', 'bVII'],
    genres: ['film', 'game', 'metal'],
    moods: ['epic', 'triumphant', 'dark'],
    difficulty: 3,
    emotionalArc: 'Powerful cinematic sweep',
    usesNonDiatonic: true,
  },

  // Additional variations
  {
    id: 'I-bVII-IV',
    name: 'Mixolydian Rock',
    numerals: ['I', 'bVII', 'IV'],
    genres: ['rock', 'blues-rock'],
    moods: ['driving', 'bright', 'playful'],
    difficulty: 2,
    emotionalArc: 'Bluesy swagger',
    usesNonDiatonic: true,
  },
  {
    id: 'i-iv-v',
    name: 'Minor Rock',
    numerals: ['i', 'iv', 'v'],
    genres: ['rock', 'metal', 'punk'],
    moods: ['dark', 'aggressive', 'driving'],
    difficulty: 1,
    emotionalArc: 'Raw minor energy',
    usesNonDiatonic: false,
  },
  {
    id: 'neo-soul',
    name: 'Neo-Soul',
    numerals: ['I', 'IV', 'iii', 'vi'],
    genres: ['r&b', 'soul', 'neo-soul'],
    moods: ['sophisticated', 'peaceful', 'nostalgic'],
    difficulty: 2,
    emotionalArc: 'Smooth warm descent',
    usesNonDiatonic: false,
  },
];

/**
 * Filter progression templates by genre, mood, and difficulty
 */
export function filterTemplates(
  templates: ProgressionTemplate[],
  filters: {
    genre?: string;
    mood?: MoodTag;
    maxDifficulty?: number;
  }
): ProgressionTemplate[] {
  return templates.filter(template => {
    if (filters.genre && !template.genres.some(g =>
      g.toLowerCase().includes(filters.genre!.toLowerCase())
    )) {
      return false;
    }

    if (filters.mood && !template.moods.includes(filters.mood)) {
      return false;
    }

    if (filters.maxDifficulty !== undefined && template.difficulty > filters.maxDifficulty) {
      return false;
    }

    return true;
  });
}

type ParsedNumeral = {
  degree: number;
  isMajor: boolean;
  isFlat: boolean;
  isSharp: boolean;
};

/**
 * Parse a Roman numeral string into degree and quality information
 */
function parseNumeral(numeral: string): ParsedNumeral | null {
  const trimmed = numeral.trim();

  // Extract prefix (b or #)
  let isFlat = false;
  let isSharp = false;
  let remainder = trimmed;

  if (remainder.startsWith('b')) {
    isFlat = true;
    remainder = remainder.slice(1);
  } else if (remainder.startsWith('#')) {
    isSharp = true;
    remainder = remainder.slice(1);
  }

  // Determine if uppercase (major) or lowercase (minor)
  const firstChar = remainder.charAt(0);
  const isMajor = firstChar === firstChar.toUpperCase();

  // Extract degree (convert Roman to number)
  // Must check longer numerals first to avoid matching 'V' when 'VII' is intended
  const romanNumerals = [
    'VII', 'VII', 'III', 'VI', 'IV', 'II', 'I', 'V',
  ];

  const upperRemainder = remainder.toUpperCase();
  for (const roman of romanNumerals) {
    if (upperRemainder.startsWith(roman)) {
      const romanToNumber: Record<string, number> = {
        'I': 1,
        'II': 2,
        'III': 3,
        'IV': 4,
        'V': 5,
        'VI': 6,
        'VII': 7,
      };
      const degree = romanToNumber[roman];
      if (degree) {
        return { degree, isMajor, isFlat, isSharp };
      }
    }
  }

  return null;
}

/**
 * Resolve a progression template to concrete chords in a given key
 */
export function resolveTemplate(
  template: ProgressionTemplate,
  key: Key,
  chordType: ChordType
): (Chord | null)[] {
  const scale = generateScale(key.root, key.scale);

  return template.numerals.map(numeral => {
    const parsed = parseNumeral(numeral);
    if (!parsed) return null;

    const { degree, isMajor, isFlat, isSharp } = parsed;

    // Handle borrowed/non-diatonic chords (bVII, bVI, bIII, bII, etc.)
    if (isFlat) {
      let semitones = 0;
      if (degree === 2) semitones = 1;   // bII (Neapolitan)
      else if (degree === 3) semitones = 3;  // bIII
      else if (degree === 6) semitones = 8;  // bVI
      else if (degree === 7) semitones = 10; // bVII
      else return null;

      const rootNote = transposeNote(key.root, semitones);
      const quality: ChordQuality = isMajor ? 'major' : 'minor';

      if (chordType === 'triad') {
        return generateTriad(rootNote, quality);
      } else {
        // For 7th chords, borrowed major chords often use dominant 7th
        if (isMajor && (degree === 7 || degree === 6)) {
          return generateDominantSeventh(rootNote);
        }
        return generateSeventh(rootNote, quality);
      }
    }

    if (isSharp) {
      const naturalSemitones = [0, 2, 4, 5, 7, 9, 11][degree - 1];
      const rootNote = transposeNote(key.root, naturalSemitones + 1);
      const quality: ChordQuality = isMajor ? 'major' : 'minor';

      if (chordType === 'triad') {
        return generateTriad(rootNote, quality);
      } else {
        return generateSeventh(rootNote, quality);
      }
    }

    // Handle standard diatonic chords (I-VII)
    if (degree >= 1 && degree <= 7) {
      const root = scale[degree - 1];

      // Check if numeral case matches diatonic quality
      try {
        const diatonicChord = getChordByDegree(key, degree, chordType);
        const diatonicMajor = diatonicChord.quality === 'major';

        // If case matches diatonic, use getChordByDegree (handles special cases like V7)
        if (isMajor === diatonicMajor) {
          return diatonicChord;
        }

        // Otherwise, it's a borrowed chord (e.g., III in major, iv in major)
        const quality: ChordQuality = isMajor ? 'major' : 'minor';

        if (chordType === 'triad') {
          return generateTriad(root, quality);
        } else {
          // For 7th chords, use dominant 7th for major V
          if (isMajor && degree === 5) {
            return generateDominantSeventh(root);
          }
          return generateSeventh(root, quality);
        }
      } catch {
        return null;
      }
    }

    return null;
  });
}
