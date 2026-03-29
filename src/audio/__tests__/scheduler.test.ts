import { describe, it, expect } from 'vitest';
import { beatToSeconds, secondsToBeat, lessonToSchedule, generateMetronomeSchedule, getChordIndexAtBeat } from '../scheduler';
import type { Lesson } from '@/music/lessonTypes';

describe('scheduler', () => {
  describe('beatToSeconds', () => {
    it('converts beats to seconds at 120 BPM', () => {
      expect(beatToSeconds(4, 120)).toBe(2.0);
    });

    it('converts beats to seconds at 60 BPM', () => {
      expect(beatToSeconds(1, 60)).toBe(1.0);
    });

    it('handles zero beats', () => {
      expect(beatToSeconds(0, 100)).toBe(0.0);
    });

    it('handles fractional beats', () => {
      expect(beatToSeconds(0.5, 120)).toBe(0.25);
    });
  });

  describe('secondsToBeat', () => {
    it('converts seconds to beats at 120 BPM', () => {
      expect(secondsToBeat(2.0, 120)).toBe(4.0);
    });

    it('converts seconds to beats at 60 BPM', () => {
      expect(secondsToBeat(1.0, 60)).toBe(1.0);
    });

    it('is inverse of beatToSeconds', () => {
      expect(secondsToBeat(beatToSeconds(3, 90), 90)).toBeCloseTo(3);
    });

    it('handles zero seconds', () => {
      expect(secondsToBeat(0, 100)).toBe(0.0);
    });
  });

  describe('lessonToSchedule', () => {
    const mockLesson: Lesson = {
      config: {
        id: 'test-lesson',
        name: 'Test Lesson',
        description: 'Test',
        difficulty: 1,
        key: { root: 'C', scale: 'major' },
        chordType: 'triad',
        bpm: 120,
        timeSignature: { beatsPerMeasure: 4, beatUnit: 4 },
        countInBeats: 4,
      },
      chords: [
        {
          chord: { root: 'C', quality: 'major', type: 'triad', notes: ['C', 'E', 'G'] },
          roman: 'I',
          durationBeats: 4,
          rhythmPattern: {
            id: 'test',
            name: 'Test',
            beatsSpan: 4,
            events: [{ beatOffset: 0, velocity: 0.8, voices: 'all' }],
          },
        },
        {
          chord: { root: 'G', quality: 'major', type: 'triad', notes: ['G', 'B', 'D'] },
          roman: 'V',
          durationBeats: 4,
          rhythmPattern: {
            id: 'test',
            name: 'Test',
            beatsSpan: 4,
            events: [{ beatOffset: 0, velocity: 0.8, voices: 'all' }],
          },
        },
      ],
      voiceLeading: [],
      totalBeats: 8,
      totalMeasures: 2,
    };

    it('returns correct number of events', () => {
      const schedule = lessonToSchedule(mockLesson);
      expect(schedule.length).toBe(2);
    });

    it('schedules first chord at beat 0', () => {
      const schedule = lessonToSchedule(mockLesson);
      expect(schedule[0].startBeat).toBe(0);
      expect(schedule[0].chordIndex).toBe(0);
      expect(schedule[0].notes).toEqual(['C', 'E', 'G']);
    });

    it('schedules second chord at beat 4', () => {
      const schedule = lessonToSchedule(mockLesson);
      expect(schedule[1].startBeat).toBe(4);
      expect(schedule[1].chordIndex).toBe(1);
      expect(schedule[1].notes).toEqual(['G', 'B', 'D']);
    });

    it('converts beat times to seconds', () => {
      const schedule = lessonToSchedule(mockLesson);
      expect(schedule[0].startTime).toBe(beatToSeconds(0, 120));
      expect(schedule[1].startTime).toBe(beatToSeconds(4, 120));
    });

    it('includes velocity and voices from beat events', () => {
      const schedule = lessonToSchedule(mockLesson);
      expect(schedule[0].velocity).toBe(0.8);
      expect(schedule[0].voices).toBe('all');
    });

    it('handles multiple events per chord', () => {
      const lessonWithMultipleEvents: Lesson = {
        ...mockLesson,
        chords: [
          {
            chord: { root: 'C', quality: 'major', type: 'triad', notes: ['C', 'E', 'G'] },
            roman: 'I',
            durationBeats: 4,
            rhythmPattern: {
              id: 'test',
              name: 'Test',
              beatsSpan: 4,
              events: [
                { beatOffset: 0, velocity: 0.8, voices: 'all' },
                { beatOffset: 2, velocity: 0.6, voices: 'treble' },
              ],
            },
          },
        ],
        totalBeats: 4,
        totalMeasures: 1,
      };

      const schedule = lessonToSchedule(lessonWithMultipleEvents);
      expect(schedule.length).toBe(2);
      expect(schedule[0].startBeat).toBe(0);
      expect(schedule[1].startBeat).toBe(2);
      expect(schedule[0].duration).toBeCloseTo(beatToSeconds(2, 120));
    });
  });

  describe('generateMetronomeSchedule', () => {
    const mockLesson: Lesson = {
      config: {
        id: 'test-lesson',
        name: 'Test Lesson',
        description: 'Test',
        difficulty: 1,
        key: { root: 'C', scale: 'major' },
        chordType: 'triad',
        bpm: 120,
        timeSignature: { beatsPerMeasure: 4, beatUnit: 4 },
        countInBeats: 4,
      },
      chords: [
        {
          chord: { root: 'C', quality: 'major', type: 'triad', notes: ['C', 'E', 'G'] },
          roman: 'I',
          durationBeats: 4,
          rhythmPattern: {
            id: 'test',
            name: 'Test',
            beatsSpan: 4,
            events: [{ beatOffset: 0, velocity: 0.8, voices: 'all' }],
          },
        },
        {
          chord: { root: 'G', quality: 'major', type: 'triad', notes: ['G', 'B', 'D'] },
          roman: 'V',
          durationBeats: 4,
          rhythmPattern: {
            id: 'test',
            name: 'Test',
            beatsSpan: 4,
            events: [{ beatOffset: 0, velocity: 0.8, voices: 'all' }],
          },
        },
      ],
      voiceLeading: [],
      totalBeats: 8,
      totalMeasures: 2,
    };

    it('generates clicks for count-in and lesson duration', () => {
      const schedule = generateMetronomeSchedule(mockLesson);
      // 4 count-in beats + 8 lesson beats = 12 clicks
      expect(schedule.length).toBe(12);
    });

    it('includes negative beats for count-in', () => {
      const schedule = generateMetronomeSchedule(mockLesson);
      expect(schedule[0].beat).toBe(-4);
      expect(schedule[1].beat).toBe(-3);
      expect(schedule[2].beat).toBe(-2);
      expect(schedule[3].beat).toBe(-1);
    });

    it('marks downbeats correctly in count-in', () => {
      const schedule = generateMetronomeSchedule(mockLesson);
      // First count-in beat is downbeat
      expect(schedule[0].isDownbeat).toBe(true);
      expect(schedule[1].isDownbeat).toBe(false);
      expect(schedule[2].isDownbeat).toBe(false);
      expect(schedule[3].isDownbeat).toBe(false);
    });

    it('marks downbeats on measure boundaries', () => {
      const schedule = generateMetronomeSchedule(mockLesson);
      const beat0Click = schedule.find((c) => c.beat === 0);
      const beat4Click = schedule.find((c) => c.beat === 4);
      const beat1Click = schedule.find((c) => c.beat === 1);

      expect(beat0Click?.isDownbeat).toBe(true);
      expect(beat4Click?.isDownbeat).toBe(true);
      expect(beat1Click?.isDownbeat).toBe(false);
    });

    it('converts beats to time correctly', () => {
      const schedule = generateMetronomeSchedule(mockLesson);
      const beat0Click = schedule.find((c) => c.beat === 0);
      expect(beat0Click?.time).toBe(0);

      const beat4Click = schedule.find((c) => c.beat === 4);
      expect(beat4Click?.time).toBe(beatToSeconds(4, 120));
    });
  });

  describe('getChordIndexAtBeat', () => {
    const mockLesson: Lesson = {
      config: {
        id: 'test-lesson',
        name: 'Test Lesson',
        description: 'Test',
        difficulty: 1,
        key: { root: 'C', scale: 'major' },
        chordType: 'triad',
        bpm: 120,
        timeSignature: { beatsPerMeasure: 4, beatUnit: 4 },
        countInBeats: 4,
      },
      chords: [
        {
          chord: { root: 'C', quality: 'major', type: 'triad', notes: ['C', 'E', 'G'] },
          roman: 'I',
          durationBeats: 4,
          rhythmPattern: {
            id: 'test',
            name: 'Test',
            beatsSpan: 4,
            events: [{ beatOffset: 0, velocity: 0.8, voices: 'all' }],
          },
        },
        {
          chord: { root: 'G', quality: 'major', type: 'triad', notes: ['G', 'B', 'D'] },
          roman: 'V',
          durationBeats: 4,
          rhythmPattern: {
            id: 'test',
            name: 'Test',
            beatsSpan: 4,
            events: [{ beatOffset: 0, velocity: 0.8, voices: 'all' }],
          },
        },
      ],
      voiceLeading: [],
      totalBeats: 8,
      totalMeasures: 2,
    };

    it('returns first chord index during count-in', () => {
      expect(getChordIndexAtBeat(mockLesson, -4)).toBe(0);
      expect(getChordIndexAtBeat(mockLesson, -1)).toBe(0);
    });

    it('returns correct index for first chord', () => {
      expect(getChordIndexAtBeat(mockLesson, 0)).toBe(0);
      expect(getChordIndexAtBeat(mockLesson, 3)).toBe(0);
    });

    it('returns correct index for second chord', () => {
      expect(getChordIndexAtBeat(mockLesson, 4)).toBe(1);
      expect(getChordIndexAtBeat(mockLesson, 7)).toBe(1);
    });

    it('returns last chord index when past end', () => {
      expect(getChordIndexAtBeat(mockLesson, 100)).toBe(1);
    });
  });
});
