export type TimerState = 'idle' | 'fasting' | 'eating' | 'completed';
export type WeightUnit = 'kg' | 'lb';
export type PlanId = '12-12' | '14-10' | '16-8' | '18-6' | '20-4' | 'omad' | '24-0' | '5-2' | 'custom';
export type OnboardingGoal = 'general' | 'consistency' | 'mindful' | '';
export type FastingExperience = 'new' | 'some' | 'experienced' | '';
export type OnboardingSchedule = 'morning' | 'midday' | 'evening' | '';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FastingPlan {
  id: PlanId;
  name: string;
  fastingHours: number;
  eatingHours: number;
  description: string;
  weeklyFastDays?: number;
}

export interface FastSession {
  sessionId: string;
  planId: PlanId;
  startedAt: number;
  endedAt: number;
  targetDurationMs: number;
  completed: boolean;
}

export interface ActiveFast {
  sessionId: string;
  planId: PlanId;
  startedAt: number;
  targetDurationMs: number;
}

export interface WeightEntry {
  id: string;
  at: number;
  value: number;
  unit: WeightUnit;
  note: string;
}

export interface BodyMeasurement {
  id: string;
  at: number;
  weightKg?: number;
  waistCm?: number;
  bodyFatPercent?: number;
  bodyWaterPercent?: number;
  muscleKg?: number;
  boneKg?: number;
  note: string;
}

export interface MealEntry {
  id: string;
  at: number;
  name: string;
  calories: number;
  mealType: MealType;
  note: string;
}

export interface DayCheckIn {
  dateKey: string;
  waterMl: number;
  waterGoalMl: number;
  note: string;
}

export interface AppSettings {
  weightUnit: WeightUnit;
  notifications: { start: boolean; halfway: boolean; goal: boolean };
  theme: 'system' | 'light' | 'dark';
  language: 'en' | 'he' | 'ar';
}

export interface AppData {
  timerState: TimerState;
  activeFast: ActiveFast | null;
  selectedPlanId: PlanId;
  customFastHours: number;
  history: FastSession[];
  checkIns: DayCheckIn[];
  weights: WeightEntry[];
  measurements: BodyMeasurement[];
  meals: MealEntry[];
  settings: AppSettings;
  onboardingComplete: boolean;
  goal: OnboardingGoal;
  fastingExperience: FastingExperience;
  schedule: OnboardingSchedule;
  jokerDateKey: string | null;
}

