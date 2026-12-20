import * as Clipboard from 'expo-clipboard';
import { AppData } from '../domain/types';

const BACKUP_PREFIX = 'DAYWELL_BACKUP_V1\n';

export function serializeBackup(data: AppData): string {
  return `${BACKUP_PREFIX}${JSON.stringify(data)}`;
}

export function parseBackup(raw: string, fallback: AppData): AppData | null {
  try {
    const payload = raw.startsWith(BACKUP_PREFIX) ? raw.slice(BACKUP_PREFIX.length) : raw;
    const value = JSON.parse(payload) as Partial<AppData>;
    if (!value || typeof value !== 'object' || !Array.isArray(value.history) || !Array.isArray(value.checkIns) || !Array.isArray(value.weights)) return null;
    return {
      ...fallback,
      ...value,
      // Backups created before body measurements existed have no measurements key.
      measurements: Array.isArray(value.measurements) ? value.measurements : fallback.measurements,
      settings: { ...fallback.settings, ...(value.settings ?? {}) },
    } as AppData;
  } catch {
    return null;
  }
}

export async function copyBackup(data: AppData): Promise<void> {
  await Clipboard.setStringAsync(serializeBackup(data));
}

export async function readBackup(): Promise<string> {
  return Clipboard.getStringAsync();
}

const POUNDS_TO_KG = 0.45359237;
const CSV_HEADER = ['type', 'date', 'time', 'weightKg', 'waistCm', 'bodyFatPercent', 'bodyWaterPercent', 'muscleKg', 'boneKg', 'note'];

const toIsoParts = (at: number) => {
  const iso = new Date(at).toISOString();
  return [iso.slice(0, 10), iso.slice(11, 16)] as const;
};

const roundKg = (value: number) => Math.round(value * 100) / 100;

const quote = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;

export function serializeCsvBackup(data: AppData): string {
  const rows: string[][] = [CSV_HEADER];
  data.measurements.forEach((entry) => {
    const [date, time] = toIsoParts(entry.at);
    rows.push([
      'measurement', date, time,
      entry.weightKg === undefined ? '' : String(roundKg(entry.weightKg)),
      entry.waistCm === undefined ? '' : String(entry.waistCm),
      entry.bodyFatPercent === undefined ? '' : String(entry.bodyFatPercent),
      entry.bodyWaterPercent === undefined ? '' : String(entry.bodyWaterPercent),
      entry.muscleKg === undefined ? '' : String(entry.muscleKg),
      entry.boneKg === undefined ? '' : String(entry.boneKg),
      entry.note,
    ]);
  });
  data.weights.forEach((entry) => {
    const [date, time] = toIsoParts(entry.at);
    // The column is always kilograms, so pound entries are converted first.
    const weightKg = entry.unit === 'lb' ? entry.value * POUNDS_TO_KG : entry.value;
    rows.push(['weight', date, time, String(roundKg(weightKg)), '', '', '', '', '', entry.note]);
  });
  return rows.map((row) => row.map(quote).join(',')).join('\n');
}

export async function copyCsvBackup(data: AppData): Promise<void> {
  await Clipboard.setStringAsync(serializeCsvBackup(data));
}
