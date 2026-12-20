import { describe, expect, it } from '@jest/globals';
import { createFast, createManualFast, editFast, finishFast, parseManualFastTimes, timerSnapshot } from '../domain/timer';
import { calculateStreak } from '../domain/streaks';
import { localDateKey } from '../domain/dates';
import { FastSession } from '../domain/types';

describe('fast timer', () => {
  const start = 1_700_000_000_000;
  const duration = 16 * 60 * 60 * 1000;
  const active = createFast('16-8', start, duration, 'session-1');

  it('keeps elapsed time anchored to persisted timestamps and completes at the goal', () => {
    expect(timerSnapshot(active, 'fasting', start + 3 * 60 * 60 * 1000).elapsedMs).toBe(3 * 60 * 60 * 1000);
    const finished = timerSnapshot(active, 'fasting', start + duration);
    expect(finished.state).toBe('completed');
    expect(finished.progress).toBe(1);
    expect(finished.remainingMs).toBe(0);
  });

  it('rejects invalid timestamp edits and updates the duration from valid edits', () => {
    expect(() => editFast(active, start + 100, start, start + duration)).toThrow('End time must be after start time.');
    expect(() => editFast(active, start, start + duration, start - 1)).toThrow('Fast timestamps cannot be in the future.');
    const edited = editFast(active, start + 1_000, start + 2 * duration, start + 2 * duration);
    expect(edited.startedAt).toBe(start + 1_000);
    expect(edited.targetDurationMs).toBe(2 * duration - 1_000);
  });

  it('records early endings as incomplete', () => {
    expect(finishFast(active, start + duration / 2, false).completed).toBe(false);
  });

  it('creates a completed one-off fast for special occasions', () => {
    const startedAt = start;
    const endedAt = start + 2 * 60 * 60 * 1000;
    const manual = createManualFast(startedAt, endedAt);
    expect(manual.planId).toBe('custom');
    expect(manual.completed).toBe(true);
    expect(manual.targetDurationMs).toBe(endedAt - startedAt);
    expect(() => createManualFast(startedAt, startedAt)).toThrow('End time must be after start time.');
  });
});

describe('special-occasion clock validation', () => {
  const now = new Date(2026, 11, 20, 15, 0).getTime();

  it('parses both inputs on today in local time', () => {
    expect(parseManualFastTimes(' 08:05 ', '10:30', now)).toEqual({
      startedAt: new Date(2026, 11, 20, 8, 5).getTime(),
      endedAt: new Date(2026, 11, 20, 10, 30).getTime(),
    });
  });

  it.each([
    ['', '10:00'], ['8:00', '10:00'], ['08:60', '10:00'], ['24:00', '10:00'],
    ['08:00', '08:00'], ['10:00', '08:00'], ['22:00', '06:00'], ['08:00', '16:00'],
  ])('rejects invalid or unfinished interval %s–%s', (start, end) => {
    expect(() => parseManualFastTimes(start, end, now)).toThrow();
  });

  it('accepts an end at the current minute', () => {
    expect(parseManualFastTimes('14:00', '15:00', now).endedAt).toBe(now);
  });

  it('rejects future completed sessions at the domain boundary', () => {
    const future = Date.now() + 60_000;
    expect(() => createManualFast(future - 60_000, future)).toThrow('future');
  });
});

describe('local dates and streaks', () => {
  it('uses calendar dates across DST changes instead of fixed local 24 hour steps', () => {
    const beforeSpringForward = Date.parse('2026-03-08T06:30:00Z');
    const afterSpringForward = Date.parse('2026-03-09T05:30:00Z');
    expect(localDateKey(beforeSpringForward, 'America/New_York')).toBe('2026-03-08');
    expect(localDateKey(afterSpringForward, 'America/New_York')).toBe('2026-03-09');
  });

  it('counts consecutive completed days, including a fast completed today or yesterday', () => {
    const now = Date.parse('2026-10-14T15:00:00Z');
    const sessions: FastSession[] = ['2026-10-14', '2026-10-13', '2026-10-12'].map((date, index) => ({
      sessionId: String(index), planId: '16-8', startedAt: Date.parse(`${date}T00:00:00Z`),
      endedAt: Date.parse(`${date}T16:00:00Z`), targetDurationMs: 16 * 60 * 60 * 1000, completed: true,
    }));
    expect(calculateStreak(sessions, now, 'UTC')).toBe(3);
    expect(calculateStreak(sessions.slice(1), now, 'UTC')).toBe(2);
    expect(calculateStreak(sessions.slice(2), now, 'UTC')).toBe(0);
  });
});

