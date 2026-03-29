import type { Lesson } from '@/music/lessonTypes';
import type { NoteName } from '@/music/types';
import { lessonToSchedule, generateMetronomeSchedule, getChordIndexAtBeat, beatToSeconds, secondsToBeat } from './scheduler';
import type { ScheduledEvent, ScheduledMetronomeClick } from './scheduler';
import { playChordVoices, playMetronomeClick } from './synth';

export type AudioEngineState = 'stopped' | 'playing' | 'paused';

export type AudioEngineCallbacks = {
  onBeatChange?: (beat: number, chordIndex: number) => void;
  onStateChange?: (state: AudioEngineState) => void;
  onComplete?: () => void;
};

/**
 * Audio engine for lesson playback
 * Uses Web Audio API with lookahead scheduling for precise timing
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private state: AudioEngineState = 'stopped';
  private lesson: Lesson | null = null;
  private callbacks: AudioEngineCallbacks = {};

  private schedule: ScheduledEvent[] = [];
  private metronomeSchedule: ScheduledMetronomeClick[] = [];

  private startTime: number = 0; // AudioContext.currentTime when playback started
  private pauseOffset: number = 0; // how far into the lesson we paused (in beats)

  private loopEnabled: boolean = false;
  private metronomeEnabled: boolean = true;

  private rafId: number | null = null; // requestAnimationFrame ID
  private schedulerTimerId: number | null = null; // setTimeout ID for lookahead

  private nextEventIndex: number = 0; // next unscheduled event
  private nextMetronomeIndex: number = 0; // next unscheduled metronome click
  private lastReportedChordIndex: number = -1; // to avoid duplicate callbacks

  private readonly LOOKAHEAD_MS = 100; // Schedule 100ms ahead
  private readonly SCHEDULE_INTERVAL_MS = 25; // Run scheduler every 25ms

  /**
   * Load a lesson and prepare for playback
   */
  loadLesson(lesson: Lesson, callbacks: AudioEngineCallbacks = {}): void {
    this.stop();
    this.lesson = lesson;
    this.callbacks = callbacks;
    this.schedule = lessonToSchedule(lesson);
    this.metronomeSchedule = generateMetronomeSchedule(lesson);
    this.pauseOffset = -lesson.config.countInBeats;
    this.resetIndices();
  }

  /**
   * Start or resume playback
   */
  play(): void {
    if (!this.lesson) return;
    if (this.state === 'playing') return;

    // Create AudioContext if needed
    if (!this.ctx) {
      // @ts-ignore: Safari compatibility
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
    }

    // Resume if suspended (iOS/Safari requirement)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // Calculate start time based on pause offset
    this.startTime = this.ctx.currentTime - beatToSeconds(this.pauseOffset + this.lesson.config.countInBeats, this.lesson.config.bpm);

    this.state = 'playing';
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange('playing');
    }

    // Start lookahead scheduler
    this.startScheduler();

    // Start visual sync loop
    this.startVisualLoop();
  }

  /**
   * Pause playback
   */
  pause(): void {
    if (this.state !== 'playing') return;

    this.pauseOffset = this.getCurrentBeat();
    this.stopScheduler();
    this.stopVisualLoop();

    this.state = 'paused';
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange('paused');
    }
  }

  /**
   * Stop playback and reset to beginning
   */
  stop(): void {
    if (!this.lesson) return;

    this.stopScheduler();
    this.stopVisualLoop();

    this.pauseOffset = -this.lesson.config.countInBeats;
    this.resetIndices();

    this.state = 'stopped';
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange('stopped');
    }
  }

  /**
   * Enable or disable looping
   */
  setLoop(enabled: boolean): void {
    this.loopEnabled = enabled;
  }

  /**
   * Enable or disable metronome
   */
  setMetronomeEnabled(enabled: boolean): void {
    this.metronomeEnabled = enabled;
  }

  /**
   * Get current playback position in beats
   */
  getCurrentBeat(): number {
    if (!this.lesson || !this.ctx || this.state !== 'playing') {
      return this.pauseOffset;
    }

    const elapsed = this.ctx.currentTime - this.startTime;
    const beat = secondsToBeat(elapsed, this.lesson.config.bpm) - this.lesson.config.countInBeats;
    return beat;
  }

  /**
   * Get current state
   */
  getState(): AudioEngineState {
    return this.state;
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }

  /**
   * Reset event indices
   */
  private resetIndices(): void {
    this.nextEventIndex = 0;
    this.nextMetronomeIndex = 0;
    this.lastReportedChordIndex = -1;
  }

  /**
   * Start the lookahead scheduler
   */
  private startScheduler(): void {
    this.schedulerTimerId = window.setTimeout(() => this.scheduleLoop(), 0);
  }

  /**
   * Stop the lookahead scheduler
   */
  private stopScheduler(): void {
    if (this.schedulerTimerId !== null) {
      clearTimeout(this.schedulerTimerId);
      this.schedulerTimerId = null;
    }
  }

  /**
   * Lookahead scheduling loop (runs every 25ms)
   */
  private scheduleLoop(): void {
    if (!this.ctx || !this.lesson || this.state !== 'playing') {
      return;
    }

    const currentTime = this.ctx.currentTime;
    const lookAheadTime = currentTime + this.LOOKAHEAD_MS / 1000;

    // Schedule chord events
    while (this.nextEventIndex < this.schedule.length) {
      const event = this.schedule[this.nextEventIndex];
      const eventTime = this.startTime + event.startTime + beatToSeconds(this.lesson.config.countInBeats, this.lesson.config.bpm);

      if (eventTime > lookAheadTime) {
        break; // Event is beyond lookahead window
      }

      // Schedule the event
      playChordVoices(
        this.ctx,
        event.notes as NoteName[],
        3, // baseOctave
        eventTime,
        event.duration,
        event.velocity,
        event.voices
      );

      this.nextEventIndex++;
    }

    // Schedule metronome clicks
    // Note: Count-in clicks are always played, even if metronome is disabled
    while (this.nextMetronomeIndex < this.metronomeSchedule.length) {
      const click = this.metronomeSchedule[this.nextMetronomeIndex];
      const clickTime = this.startTime + click.time + beatToSeconds(this.lesson.config.countInBeats, this.lesson.config.bpm);

      if (clickTime > lookAheadTime) {
        break; // Click is beyond lookahead window
      }

      // Play count-in clicks even when metronome is off, regular clicks only when metronome is on
      const isCountIn = click.beat < 0;
      if (isCountIn || this.metronomeEnabled) {
        playMetronomeClick(this.ctx, clickTime, click.isDownbeat);
      }

      this.nextMetronomeIndex++;
    }

    // Check if we've reached the end
    const currentBeat = this.getCurrentBeat();
    if (currentBeat >= this.lesson.totalBeats) {
      if (this.loopEnabled) {
        // Reset and continue
        this.pauseOffset = -this.lesson.config.countInBeats;
        this.startTime = this.ctx.currentTime;
        this.resetIndices();
      } else {
        // Stop and notify completion
        this.stop();
        if (this.callbacks.onComplete) {
          this.callbacks.onComplete();
        }
        return;
      }
    }

    // Schedule next iteration
    this.schedulerTimerId = window.setTimeout(() => this.scheduleLoop(), this.SCHEDULE_INTERVAL_MS);
  }

  /**
   * Start the visual sync loop
   */
  private startVisualLoop(): void {
    this.rafId = requestAnimationFrame(() => this.visualLoop());
  }

  /**
   * Stop the visual sync loop
   */
  private stopVisualLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Visual sync loop (runs every frame)
   */
  private visualLoop(): void {
    if (!this.lesson || this.state !== 'playing') {
      return;
    }

    const currentBeat = this.getCurrentBeat();
    const chordIndex = getChordIndexAtBeat(this.lesson, currentBeat);

    // Report beat changes
    if (chordIndex !== this.lastReportedChordIndex) {
      this.lastReportedChordIndex = chordIndex;
      if (this.callbacks.onBeatChange) {
        this.callbacks.onBeatChange(currentBeat, chordIndex);
      }
    }

    // Continue loop
    this.rafId = requestAnimationFrame(() => this.visualLoop());
  }
}
