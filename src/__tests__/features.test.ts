import { describe, expect, it, jest } from '@jest/globals';
import { serializeCsvBackup, parseBackup, serializeBackup } from '../services/backup';
import { calculateStreak } from '../domain/streaks';
import { shiftDateKey } from '../domain/dates';
import { durationForPlan, recommendOnboardingPlan } from '../domain/plans';
import { DEFAULT_DATA } from '../data/defaults';
import { FastSession } from '../domain/types';

// ts-jest hoists jest.mock above the imports, so backup.ts never loads the native clipboard module.
jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn(),
  getStringAsync: jest.fn(),
}));

const sessionOn = (date: string, index: number): FastSession => ({
  sessionId: String(index),
  planId: '16-8',
  startedAt: Date.parse(`${date}T00:00:00Z`),
  endedAt: Date.parse(`${date}T16:00:00Z`),
  targetDurationMs: 16 * 60 * 60 * 1000,
  completed: true,
});

describe('joker day streaks', () => {
  const now = Date.parse('2026-10-14T15:00:00Z');
  const sessions = ['2026-10-12', '2026-10-11', '2026-10-10'].map(sessionOn);

  it('bridges a single missed day when the joker date is used', () => {
    expect(calculateStreak(sessions, now, 'UTC')).toBe(0);
    expect(calculateStreak(sessions, now, 'UTC', '2026-10-13')).toBe(3);
  });

  it('protects the streak for the whole joker day even before today\'s fast is logged', () => {
    const throughYesterday = ['2026-10-13', '2026-10-12', '2026-10-11'].map(sessionOn);
    expect(calculateStreak(throughYesterday, now, 'UTC', '2026-10-14')).toBe(3);
  });

  it('does not let an old joker day revive an already broken streak', () => {
    const later = Date.parse('2026-10-16T15:00:00Z');
    expect(calculateStreak(sessions, later, 'UTC', '2026-10-13')).toBe(0);
  });

  it('counts consecutive completed days without a joker day', () => {
    const active = ['2026-10-14', '2026-10-13', '2026-10-12'].map(sessionOn);
    expect(calculateStreak(active, now, 'UTC', null)).toBe(3);
  });

  it('shifts calendar date keys across month boundaries', () => {
    expect(shiftDateKey('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('fasting plans', () => {
  it('recommends a conservative daily plan from fasting experience', () => {
    expect(recommendOnboardingPlan('new')).toBe('12-12');
    expect(recommendOnboardingPlan('some')).toBe('14-10');
    expect(recommendOnboardingPlan('experienced')).toBe('16-8');
    expect(recommendOnboardingPlan('')).toBe('12-12');
  });

  it('derives durations for the expanded plan set', () => {
    expect(durationForPlan('12-12')).toBe(12 * 60 * 60 * 1000);
    expect(durationForPlan('omad')).toBe(23 * 60 * 60 * 1000);
    expect(durationForPlan('24-0')).toBe(24 * 60 * 60 * 1000);
    expect(durationForPlan('custom', 30)).toBe(30 * 60 * 60 * 1000);
  });

  it('rejects out-of-range custom durations', () => {
    expect(() => durationForPlan('custom', 0)).toThrow('Fast duration must be between 1 and 72 hours.');
    expect(() => durationForPlan('custom', 73)).toThrow('Fast duration must be between 1 and 72 hours.');
  });
});

describe('backup formats', () => {
  const data = {
    ...DEFAULT_DATA,
    measurements: [{
      id: 'm1',
      at: Date.parse('2026-10-14T08:30:00Z'),
      weightKg: 82.456,
      waistCm: 90,
      note: 'a "quote"',
    }],
    weights: [{
      id: 'w1',
      at: Date.parse('2026-10-14T09:00:00Z'),
      value: 180,
      unit: 'lb' as const,
      note: '',
    }],
  };

  it('writes a quoted header and escapes measurement notes', () => {
    const lines = serializeCsvBackup(data).split('\n');
    expect(lines[0]).toBe('"type","date","time","weightKg","waistCm","bodyFatPercent","bodyWaterPercent","muscleKg","boneKg","note"');
    expect(lines[1]).toContain('"measurement","2026-10-14","08:30","82.46","90"');
    expect(lines[1]).toContain('"a ""quote"""');
  });

  it('converts pound entries to kilograms in the weightKg column', () => {
    const lines = serializeCsvBackup(data).split('\n');
    expect(lines[2]).toContain('"weight","2026-10-14","09:00","81.65"');
  });

  it('round-trips a JSON backup and backfills missing measurements from older files', () => {
    expect(parseBackup(serializeBackup(data), DEFAULT_DATA)?.measurements).toHaveLength(1);
    const legacy = { ...data } as Partial<typeof data>;
    delete legacy.measurements;
    const restored = parseBackup(JSON.stringify(legacy), DEFAULT_DATA);
    expect(restored?.measurements).toEqual([]);
    expect(parseBackup('not json', DEFAULT_DATA)).toBeNull();
  });
});
