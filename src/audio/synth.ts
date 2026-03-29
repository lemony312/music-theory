import type { NoteName } from '@/music/types';
import { getNoteIndex } from '@/music/notes';

/**
 * Convert note name + octave to frequency in Hz
 * A4 = 440Hz. Use equal temperament: freq = 440 * 2^((midiNote - 69) / 12)
 * where midiNote = (octave + 1) * 12 + semitoneIndex
 */
export function noteToFrequency(note: NoteName, octave: number): number {
  const semitoneIndex = getNoteIndex(note);
  const midiNote = (octave + 1) * 12 + semitoneIndex;
  return 440 * Math.pow(2, (midiNote - 69) / 12);
}

/**
 * Determine octave for each chord note relative to root
 * Root goes in baseOctave. Other notes go in the nearest octave at or above root.
 * If a note's semitone index < root's, it wraps to baseOctave+1.
 */
export function getChordFrequencies(notes: NoteName[], baseOctave: number): number[] {
  if (notes.length === 0) return [];

  const rootIndex = getNoteIndex(notes[0]);

  return notes.map((note, i) => {
    const noteIndex = getNoteIndex(note);
    const octave = i === 0 ? baseOctave : (noteIndex < rootIndex ? baseOctave + 1 : baseOctave);
    return noteToFrequency(note, octave);
  });
}

/**
 * Create a chord sound using Web Audio API oscillators
 * Uses triangle wave with a gentle low-pass filter for warm guitar-like tone
 * ADSR envelope: attack 15ms, decay 100ms, sustain 0.5, release 300ms
 * voiceType: 'all' plays all notes, 'bass' plays only the root (first note),
 *            'treble' plays all notes except root
 */
export function playChordVoices(
  ctx: AudioContext,
  notes: NoteName[],
  baseOctave: number,
  startTime: number,
  duration: number,
  velocity: number,
  voiceType: 'all' | 'bass' | 'treble'
): void {
  if (notes.length === 0) return;

  const frequencies = getChordFrequencies(notes, baseOctave);

  // Determine which frequencies to play based on voice type
  const indicesToPlay: number[] = [];
  if (voiceType === 'all') {
    indicesToPlay.push(...frequencies.keys());
  } else if (voiceType === 'bass') {
    indicesToPlay.push(0); // Only root
  } else if (voiceType === 'treble') {
    // All except root
    for (let i = 1; i < frequencies.length; i++) {
      indicesToPlay.push(i);
    }
  }

  // ADSR timing
  const attack = 0.015;  // 15ms
  const decay = 0.1;     // 100ms
  const sustain = 0.5;   // 0.5 level
  const release = 0.3;   // 300ms

  const peakGain = velocity;
  const sustainGain = velocity * sustain;

  const attackEnd = startTime + attack;
  const decayEnd = attackEnd + decay;
  const releaseStart = startTime + duration;
  const releaseEnd = releaseStart + release;

  // Determine strum stagger
  // For 'all' or 'treble' with multiple notes, stagger start times by 8ms per note
  const shouldStrum = (voiceType === 'all' || voiceType === 'treble') && indicesToPlay.length > 1;
  const strumStagger = shouldStrum ? 0.008 : 0; // 8ms between notes

  // Create oscillator and envelope for each frequency
  for (let idx = 0; idx < indicesToPlay.length; idx++) {
    const i = indicesToPlay[idx];
    const frequency = frequencies[i];

    // Apply strum stagger to start time
    const noteStartTime = startTime + (idx * strumStagger);
    const noteAttackEnd = noteStartTime + attack;
    const noteDecayEnd = noteAttackEnd + decay;
    const noteReleaseStart = noteStartTime + duration;
    const noteReleaseEnd = noteReleaseStart + release;

    // Create oscillator
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = frequency;

    // Create gain node for ADSR envelope
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, noteStartTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, noteAttackEnd);
    gainNode.gain.exponentialRampToValueAtTime(Math.max(sustainGain, 0.001), noteDecayEnd);
    gainNode.gain.setValueAtTime(sustainGain, noteReleaseStart);
    gainNode.gain.exponentialRampToValueAtTime(0.001, noteReleaseEnd);

    // Create low-pass filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2000;
    filter.Q.value = 1;

    // Connect: oscillator -> gain -> filter -> destination
    osc.connect(gainNode);
    gainNode.connect(filter);
    filter.connect(ctx.destination);

    // Schedule start and stop
    osc.start(noteStartTime);
    osc.stop(noteReleaseEnd + 0.1); // Stop slightly after release completes
  }
}

/**
 * Create a metronome click sound
 * Downbeat: 880Hz sine, 30ms duration, velocity 0.5
 * Upbeat: 660Hz sine, 20ms duration, velocity 0.3
 */
export function playMetronomeClick(
  ctx: AudioContext,
  time: number,
  isDownbeat: boolean
): void {
  const frequency = isDownbeat ? 880 : 660;
  const clickDuration = isDownbeat ? 0.03 : 0.02;
  const velocity = isDownbeat ? 0.5 : 0.3;

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = frequency;

  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(velocity, time);
  gainNode.gain.exponentialRampToValueAtTime(0.001, time + clickDuration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + clickDuration + 0.01);
}
