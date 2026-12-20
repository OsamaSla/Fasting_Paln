import { AppData } from '../domain/types';
import { DEFAULT_DATA } from './defaults';

export interface AppRepository {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
  reset(): Promise<void>;
}

const DATA_KEY = 'daywell.app.v1';

export class SQLiteAppRepository implements AppRepository {
  async load(): Promise<AppData> {
    const stored = typeof window === 'undefined' ? null : window.localStorage.getItem(DATA_KEY);
    if (!stored) return DEFAULT_DATA;
    try {
      return { ...DEFAULT_DATA, ...JSON.parse(stored) } as AppData;
    } catch {
      return DEFAULT_DATA;
    }
  }

  async save(data: AppData): Promise<void> {
    if (typeof window !== 'undefined') window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }

  async reset(): Promise<void> {
    if (typeof window !== 'undefined') window.localStorage.removeItem(DATA_KEY);
  }
}

let currentRepo: AppRepository = new SQLiteAppRepository();

export function setAppRepository(repo: AppRepository): void {
  currentRepo = repo;
}

export function getAppRepository(): AppRepository {
  return currentRepo;
}

