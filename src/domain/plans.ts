import { FastingExperience, FastingPlan, PlanId } from './types';

export const PLANS: FastingPlan[] = [
  { id: '12-12', name: '12:12', fastingHours: 12, eatingHours: 12, description: 'A gentle starting rhythm.' },
  { id: '14-10', name: '14:10', fastingHours: 14, eatingHours: 10, description: 'A flexible everyday plan.' },
  { id: '16-8', name: '16:8', fastingHours: 16, eatingHours: 8, description: 'A balanced daily rhythm.' },
  { id: '18-6', name: '18:6', fastingHours: 18, eatingHours: 6, description: 'A longer fasting window.' },
  { id: '20-4', name: '20:4', fastingHours: 20, eatingHours: 4, description: 'A compact eating window.' },
  { id: 'omad', name: 'OMAD', fastingHours: 23, eatingHours: 1, description: 'One meal a day.' },
  { id: '24-0', name: '24 hour', fastingHours: 24, eatingHours: 0, description: 'A full day fast.' },
  { id: '5-2', name: '5:2', fastingHours: 24, eatingHours: 24, weeklyFastDays: 2, description: 'Track two lighter intake days each week.' },
  { id: 'custom', name: 'Custom', fastingHours: 14, eatingHours: 10, description: 'Choose a duration that fits your day.' },
];

export const DEFAULT_PLAN_ID: PlanId = '16-8';

export function recommendOnboardingPlan(experience: FastingExperience): PlanId {
  if (experience === 'experienced') return '16-8';
  if (experience === 'some') return '14-10';
  return '12-12';
}

export function getPlan(id: PlanId): FastingPlan {
  return PLANS.find((plan) => plan.id === id) ?? PLANS.find((plan) => plan.id === DEFAULT_PLAN_ID) ?? PLANS[0];
}

export function durationForPlan(id: PlanId, customHours?: number): number {
  const hours = id === 'custom' ? customHours ?? getPlan(id).fastingHours : getPlan(id).fastingHours;
  if (!Number.isFinite(hours) || hours < 1 || hours > 72) throw new RangeError('Fast duration must be between 1 and 72 hours.');
  return Math.round(hours * 60 * 60 * 1000);
}

