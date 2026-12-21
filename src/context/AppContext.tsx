import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from '@/components/useColorScheme';
import { getAppRepository, setAppRepository, SQLiteAppRepository } from '../data/repository';
import { createCloudRepository } from '../data/cloudRepository';
import { DEFAULT_DATA } from '../data/defaults';
import { durationForPlan } from '../domain/plans';
import { createFast, createManualFast, finishFast } from '../domain/timer';
import { localDateKey } from '../domain/dates';
import { AppData, BodyMeasurement, DayCheckIn, FastingExperience, FastSession, MealEntry, OnboardingGoal, OnboardingSchedule, PlanId, WeightEntry, WeightUnit } from '../domain/types';
import { isRTL, Language, translations, TranslationKey } from '../services/i18n';
import { copyBackup, parseBackup, readBackup } from '../services/backup';
import { cancelScheduledNotifications, requestNotificationPermission, scheduleFastNotifications } from '../services/notifications';
import { darkTokens, lightTokens, ThemeTokens } from '../theme/tokens';
import { useAuth } from './AuthContext';

interface AppContextValue {
  data: AppData;
  hydrated: boolean;
  now: number;
  language: Language;
  rtl: boolean;
  isDark: boolean;
  t: (key: TranslationKey) => string;
  theme: ThemeTokens;
  commit: (next: AppData) => Promise<void>;
  startFast: () => Promise<void>;
  endFast: () => Promise<void>;
  finishEating: () => Promise<void>;
  selectPlan: (planId: PlanId, customHours?: number) => Promise<void>;
  saveCheckIn: (checkIn: DayCheckIn) => Promise<void>;
  addWater: (amount: number) => Promise<void>;
  saveWeight: (entry: WeightEntry) => Promise<void>;
  saveMeasurement: (entry: BodyMeasurement) => Promise<void>;
  deleteMeasurement: (id: string) => Promise<void>;
  saveMeal: (entry: MealEntry) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  deleteHistory: (sessionId: string) => Promise<void>;
  editHistory: (sessionId: string, startedAt: number, endedAt: number) => Promise<void>;
  setLanguage: (language: Language) => Promise<void>;
  setWeightUnit: (unit: WeightUnit) => Promise<void>;
  setTheme: (theme: AppData['settings']['theme']) => Promise<void>;
  setReminder: (key: keyof AppData['settings']['notifications'], enabled: boolean) => Promise<void>;
  completeOnboarding: (goal: OnboardingGoal, fastingExperience: FastingExperience, schedule: OnboardingSchedule, planId: PlanId) => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackupFromClipboard: () => Promise<boolean>;
  resetLocalData: () => Promise<void>;
  activateJokerDay: () => Promise<void>;
  logSpecialOccasion: (startedAt: number, endedAt: number) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const { user } = useAuth();

  useEffect(() => {
    let mounted = true;
    const repo = user ? createCloudRepository(user.uid) : new SQLiteAppRepository();
    setAppRepository(repo);
    repo.load().then((stored) => {
      if (mounted) {
        setData(stored);
        setHydrated(true);
      }
    });
    return () => { mounted = false; };
  }, [user]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const commit = useCallback(async (next: AppData) => {
    setData(next);
    await getAppRepository().save(next);
  }, []);

  const startFast = useCallback(async () => {
    const startedAt = Date.now();
    const targetDurationMs = durationForPlan(data.selectedPlanId, data.customFastHours);
    const activeFast = createFast(data.selectedPlanId, startedAt, targetDurationMs, `${startedAt}-${Math.random().toString(36).slice(2)}`);
    const next = { ...data, timerState: 'fasting' as const, activeFast };
    await commit(next);
    if (data.settings.notifications.halfway || data.settings.notifications.goal) {
      const allowed = await requestNotificationPermission();
      if (allowed) {
        await scheduleFastNotifications(startedAt, targetDurationMs, data.settings.notifications, {
          halfway: 'You are halfway through this fast.',
          goal: 'Your fasting goal is complete.',
        });
      }
    }
  }, [commit, data]);

  const endFast = useCallback(async () => {
    if (!data.activeFast) return;
    const endedAt = Date.now();
    const completed = endedAt - data.activeFast.startedAt >= data.activeFast.targetDurationMs;
    const session = finishFast(data.activeFast, endedAt, completed);
    await cancelScheduledNotifications();
    await commit({ ...data, timerState: session.completed ? 'completed' : 'eating', activeFast: null, history: [session, ...data.history] });
  }, [commit, data]);

  const finishEating = useCallback(async () => {
    await commit({ ...data, timerState: 'idle' });
  }, [commit, data]);

  const selectPlan = useCallback(async (planId: PlanId, customHours?: number) => {
    await commit({ ...data, selectedPlanId: planId, customFastHours: customHours ?? data.customFastHours });
  }, [commit, data]);

  const saveCheckIn = useCallback(async (checkIn: DayCheckIn) => {
    const rest = data.checkIns.filter((entry) => entry.dateKey !== checkIn.dateKey);
    await commit({ ...data, checkIns: [checkIn, ...rest] });
  }, [commit, data]);

  const addWater = useCallback(async (amount: number) => {
    const dateKey = localDateKey(Date.now());
    const current = data.checkIns.find((entry) => entry.dateKey === dateKey) ?? { dateKey, waterMl: 0, waterGoalMl: 2000, note: '' };
    await saveCheckIn({ ...current, waterMl: Math.max(0, current.waterMl + amount) });
  }, [data.checkIns, saveCheckIn]);

  const saveWeight = useCallback(async (entry: WeightEntry) => {
    await commit({ ...data, weights: [entry, ...data.weights] });
  }, [commit, data]);

  const saveMeasurement = useCallback(async (entry: BodyMeasurement) => {
    await commit({ ...data, measurements: [entry, ...data.measurements] });
  }, [commit, data]);

  const deleteMeasurement = useCallback(async (id: string) => {
    await commit({ ...data, measurements: data.measurements.filter((entry) => entry.id !== id) });
  }, [commit, data]);

  const saveMeal = useCallback(async (entry: MealEntry) => {
    await commit({ ...data, meals: [entry, ...data.meals] });
  }, [commit, data]);

  const deleteMeal = useCallback(async (id: string) => {
    await commit({ ...data, meals: data.meals.filter((meal) => meal.id !== id) });
  }, [commit, data]);

  const deleteHistory = useCallback(async (sessionId: string) => {
    await commit({ ...data, history: data.history.filter((session) => session.sessionId !== sessionId) });
  }, [commit, data]);

  const editHistory = useCallback(async (sessionId: string, startedAt: number, endedAt: number) => {
    const existing = data.history.find((session) => session.sessionId === sessionId);
    if (!existing) return;
    const duration = endedAt - startedAt;
    if (startedAt >= endedAt || duration > 72 * 60 * 60 * 1000) throw new RangeError('History timestamps are invalid.');
    const updated: FastSession = { ...existing, startedAt, endedAt, targetDurationMs: duration, completed: existing.completed && duration >= existing.targetDurationMs };
    await commit({ ...data, history: data.history.map((session) => session.sessionId === sessionId ? updated : session) });
  }, [commit, data]);

  const setLanguage = useCallback(async (language: Language) => {
    await commit({ ...data, settings: { ...data.settings, language } });
  }, [commit, data]);

  const setWeightUnit = useCallback(async (weightUnit: WeightUnit) => {
    await commit({ ...data, settings: { ...data.settings, weightUnit } });
  }, [commit, data]);

  const setTheme = useCallback(async (theme: AppData['settings']['theme']) => {
    await commit({ ...data, settings: { ...data.settings, theme } });
  }, [commit, data]);

  const setReminder = useCallback(async (key: keyof AppData['settings']['notifications'], enabled: boolean) => {
    await commit({ ...data, settings: { ...data.settings, notifications: { ...data.settings.notifications, [key]: enabled } } });
  }, [commit, data]);

  const completeOnboarding = useCallback(async (goal: OnboardingGoal, fastingExperience: FastingExperience, schedule: OnboardingSchedule, planId: PlanId) => {
    await commit({ ...data, goal, fastingExperience, schedule, selectedPlanId: planId, onboardingComplete: true });
  }, [commit, data]);

  const exportBackup = useCallback(async () => {
    await copyBackup(data);
  }, [data]);

  const importBackupFromClipboard = useCallback(async () => {
    const imported = parseBackup(await readBackup(), data);
    if (!imported) return false;
    await commit(imported);
    return true;
  }, [commit, data]);

  const resetLocalData = useCallback(async () => {
    await getAppRepository().reset();
    await commit({ ...DEFAULT_DATA, settings: { ...DEFAULT_DATA.settings, language: data.settings.language } });
  }, [commit, data.settings.language]);

  const activateJokerDay = useCallback(async () => {
    await commit({ ...data, jokerDateKey: localDateKey(Date.now()) });
  }, [commit, data]);

  const logSpecialOccasion = useCallback(async (startedAt: number, endedAt: number) => {
    const session = createManualFast(startedAt, endedAt);
    const next = { ...data, history: [session, ...data.history.filter((entry) => entry.sessionId !== session.sessionId)] };
    // Do not show an unsaved entry as successful when persistence fails.
    await getAppRepository().save(next);
    setData(next);
  }, [data]);

  const language = data.settings.language;
  const themePreference = data.settings.theme === 'system' ? systemScheme : data.settings.theme;
  const value = useMemo<AppContextValue>(() => ({
    data, hydrated, now, language, rtl: isRTL(language), isDark: themePreference === 'dark', t: (key) => translations[language][key],
    theme: themePreference === 'dark' ? darkTokens : lightTokens, commit, startFast, endFast, finishEating,
    selectPlan, saveCheckIn, addWater, saveWeight, saveMeasurement, deleteMeasurement, saveMeal, deleteMeal, deleteHistory, editHistory, setLanguage, setWeightUnit, setTheme,
    setReminder, completeOnboarding, exportBackup, importBackupFromClipboard, resetLocalData, activateJokerDay, logSpecialOccasion,
  }), [data, hydrated, now, language, themePreference, commit, startFast, endFast, finishEating, selectPlan, saveCheckIn, addWater, saveWeight, saveMeasurement, deleteMeasurement, saveMeal, deleteMeal, deleteHistory, editHistory, setLanguage, setWeightUnit, setTheme, setReminder, completeOnboarding, exportBackup, importBackupFromClipboard, resetLocalData, activateJokerDay, logSpecialOccasion]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}

