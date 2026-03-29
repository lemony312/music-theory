import type { Lesson, BeatEvent } from '@/music/lessonTypes';

export type ScheduledEvent = {
  notes: string[];         // NoteName[] from chord
  startBeat: number;       // absolute beat position
  startTime: number;       // absolute time in seconds
  duration: number;        // in seconds
  velocity: number;
  voices: 'all' | 'bass' | 'treble';
  chordIndex: number;      // which chord in the lesson
};

export type ScheduledMetronomeClick = {
  time: number;            // in seconds
  beat: number;            // absolute beat position
  isDownbeat: boolean;
};

/**
 * Convert beat number to seconds at given BPM
 */
export function beatToSeconds(beat: number, bpm: number): number {
  return beat * (60 / bpm);
}

/**
 * Convert seconds to beat number at given BPM
 */
export function secondsToBeat(seconds: number, bpm: number): number {
  return seconds * (bpm / 60);
}

/**
 * Convert a full Lesson into a flat array of scheduled audio events
 * Walk through lesson.chords, for each chord accumulate beat offset,
 * then for each BeatEvent in the chord's rhythmPattern, create a ScheduledEvent
 */
export function lessonToSchedule(lesson: Lesson): ScheduledEvent[] {
  const schedule: ScheduledEvent[] = [];
  let currentBeat = 0;

  for (let chordIndex = 0; chordIndex < lesson.chords.length; chordIndex++) {
    const lessonChord = lesson.chords[chordIndex];
    const events = lessonChord.rhythmPattern.events;

    for (let eventIndex = 0; eventIndex < events.length; eventIndex++) {
      const event = events[eventIndex];
      const startBeat = currentBeat + event.beatOffset;
      const startTime = beatToSeconds(startBeat, lesson.config.bpm);

      // Calculate duration: time until next event or end of chord
      let duration: number;
      if (eventIndex < events.length - 1) {
        // Duration until next event
        const nextEvent = events[eventIndex + 1];
        const nextBeat = currentBeat + nextEvent.beatOffset;
        duration = beatToSeconds(nextBeat - startBeat, lesson.config.bpm);
      } else {
        // Last event: duration until end of chord
        const remainingBeats = lessonChord.durationBeats - event.beatOffset;
        duration = beatToSeconds(remainingBeats, lesson.config.bpm);
      }

      schedule.push({
        notes: lessonChord.chord.notes,
        startBeat,
        startTime,
        duration,
        velocity: event.velocity,
        voices: event.voices,
        chordIndex,
      });
    }

    currentBeat += lessonChord.durationBeats;
  }

  return schedule;
}

/**
 * Generate metronome clicks for the entire lesson duration
 * One click per beat, with downbeat on every beatsPerMeasure boundary
 * Also includes count-in beats (lesson.config.countInBeats before beat 0)
 */
export function generateMetronomeSchedule(lesson: Lesson): ScheduledMetronomeClick[] {
  const schedule: ScheduledMetronomeClick[] = [];
  const { bpm, timeSignature, countInBeats } = lesson.config;
  const { beatsPerMeasure } = timeSignature;

  const startBeat = -countInBeats;
  const endBeat = lesson.totalBeats;

  for (let beat = startBeat; beat < endBeat; beat++) {
    // Determine if this is a downbeat
    // During count-in (beat < 0), first beat is downbeat, rest are upbeats
    // After count-in, downbeat on every beatsPerMeasure boundary
    let isDownbeat: boolean;
    if (beat < 0) {
      // Count-in phase: first beat is downbeat
      isDownbeat = (beat === startBeat);
    } else {
      // Regular lesson: downbeat on measure boundaries
      isDownbeat = (beat % beatsPerMeasure === 0);
    }

    schedule.push({
      time: beatToSeconds(beat, bpm),
      beat,
      isDownbeat,
    });
  }

  return schedule;
}

/**
 * Get which chord index is active at a given beat position
 */
export function getChordIndexAtBeat(lesson: Lesson, beat: number): number {
  if (beat < 0) {
    // Count-in phase: return first chord
    return 0;
  }

  let currentBeat = 0;
  for (let i = 0; i < lesson.chords.length; i++) {
    const chordDuration = lesson.chords[i].durationBeats;
    if (beat < currentBeat + chordDuration) {
      return i;
    }
    currentBeat += chordDuration;
  }

  // Past the end: return last chord
  return lesson.chords.length - 1;
}
