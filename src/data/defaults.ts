import { AppData } from '../domain/types';

export const DEFAULT_DATA: AppData = {
  timerState: 'idle',
  activeFast: null,
  selectedPlanId: '16-8',
  customFastHours: 14,
  history: [],
  checkIns: [],
  weights: [],
  measurements: [],
  meals: [],
  settings: { weightUnit: 'kg', notifications: { start: true, halfway: true, goal: true }, theme: 'system', language: 'en' },
  onboardingComplete: false,
  goal: '',
  fastingExperience: '',
  schedule: '',
  jokerDateKey: null,
};

