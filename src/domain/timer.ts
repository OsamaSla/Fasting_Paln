import { ActiveFast, FastSession, TimerState } from './types';

export interface TimerSnapshot {
  state: TimerState;
  elapsedMs: number;
  remainingMs: number;
  progress: number;
  endsAt: number | null;
}

export function timerSnapshot(activeFast: ActiveFast | null, state: TimerState, now: number): TimerSnapshot {
  if (!activeFast || (state !== 'fasting' && state !== 'completed')) {
    return { state, elapsedMs: 0, remainingMs: 0, progress: 0, endsAt: null };
  }
  const elapsedMs = Math.max(0, now - activeFast.startedAt);
  const remainingMs = Math.max(0, activeFast.targetDurationMs - elapsedMs);
  const reachedGoal = elapsedMs >= activeFast.targetDurationMs;
  return {
    state: reachedGoal ? 'completed' : state,
    elapsedMs,
    remainingMs,
    progress: Math.min(1, elapsedMs / activeFast.targetDurationMs),
    endsAt: activeFast.startedAt + activeFast.targetDurationMs,
  };
}

export function createFast(planId: ActiveFast['planId'], startedAt: number, targetDurationMs: number, sessionId: string): ActiveFast {
  if (!Number.isFinite(startedAt) || startedAt > Date.now() + 60_000) throw new RangeError('Start time must be valid and not in the future.');
  if (!Number.isFinite(targetDurationMs) || targetDurationMs < 60_000 || targetDurationMs > 72 * 60 * 60 * 1000) throw new RangeError('Duration must be between one minute and 72 hours.');
  if (!sessionId.trim()) throw new Error('Session id is required.');
  return { sessionId, planId, startedAt, targetDurationMs };
}

export function editFast(activeFast: ActiveFast, startedAt: number, endedAt: number, now: number): ActiveFast {
  if (![startedAt, endedAt, now].every(Number.isFinite)) throw new RangeError('Timestamps must be valid numbers.');
  if (startedAt > now || endedAt > now) throw new RangeError('Fast timestamps cannot be in the future.');
  if (endedAt <= startedAt) throw new RangeError('End time must be after start time.');
  const targetDurationMs = endedAt - startedAt;
  if (targetDurationMs > 72 * 60 * 60 * 1000) throw new RangeError('A fast cannot exceed 72 hours.');
  return { ...activeFast, startedAt, targetDurationMs };
}

export function finishFast(activeFast: ActiveFast, endedAt: number, completed: boolean): FastSession {
  if (!Number.isFinite(endedAt) || endedAt <= activeFast.startedAt) throw new RangeError('End time must be after start time.');
  return { ...activeFast, endedAt, completed: completed && endedAt - activeFast.startedAt >= activeFast.targetDurationMs };
}

// Creates a completed, one-off fast session with explicit start/end timestamps.
// Used for "special occasions" that are separate from the selected plan.
export function createManualFast(startedAt: number, endedAt: number): FastSession {
  if (![startedAt, endedAt].every(Number.isFinite)) throw new RangeError('Timestamps must be valid numbers.');
  if (endedAt <= startedAt) throw new RangeError('End time must be after start time.');
  if (endedAt > Date.now()) throw new RangeError('A completed fast cannot end in the future.');
  if (endedAt - startedAt > 72 * 60 * 60 * 1000) throw new RangeError('A fast cannot exceed 72 hours.');
  return {
    sessionId: `manual-${startedAt}-${endedAt}`,
    planId: 'custom',
    startedAt,
    endedAt,
    targetDurationMs: endedAt - startedAt,
    completed: true,
  };
}

// Interpret both clock inputs against the same local day, even near midnight.
export function parseManualFastTimes(start: string, end: string, now = Date.now()) {
  const today = new Date(now);
  const parse = (value: string) => {
    const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
    if (!match) throw new RangeError('Use HH:MM times.');
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) throw new RangeError('Invalid clock time.');
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes);
    if (date.getHours() !== hours || date.getMinutes() !== minutes) throw new RangeError('Invalid local time.');
    return date.getTime();
  };
  const startedAt = parse(start);
  const endedAt = parse(end);
  if (endedAt <= startedAt || endedAt > now) throw new RangeError('Use a completed fast from today.');
  return { startedAt, endedAt };
}

