import { localDateKey, shiftDateKey } from './dates';
import { FastSession } from './types';

export function calculateStreak(sessions: FastSession[], now: number, timeZone?: string, jokerDateKey?: string | null): number {
  const completedDates = new Set(
    sessions.filter((session) => session.completed).map((session) => localDateKey(session.endedAt, timeZone)),
  );
  if (completedDates.size === 0) return 0;

  const today = localDateKey(now, timeZone);
  let streak = 0;
  // A streak may be active today or still alive from yesterday. Walk backwards
  // one calendar day at a time so a single joker day can bridge a missed day.
  let cursor = today;
  for (let step = 0; step < 3650; step += 1) {
    if (completedDates.has(cursor)) {
      streak += 1;
      cursor = shiftDateKey(cursor, -1);
      continue;
    }
    if (jokerDateKey && jokerDateKey === cursor) {
      cursor = shiftDateKey(cursor, -1);
      continue;
    }
    if (streak === 0 && cursor === today) {
      // No fast logged today yet: give yesterday a chance to be the streak's last day.
      cursor = shiftDateKey(cursor, -1);
      continue;
    }
    break;
  }
  return streak;
}
