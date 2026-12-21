import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { FastingExperience, OnboardingGoal, OnboardingSchedule, PlanId } from '../domain/types';
import { getPlan, recommendOnboardingPlan } from '../domain/plans';
import { Language, TranslationKey } from '../services/i18n';
import { Button, Card, Heading, Muted, Screen, styles } from '../components/AppUI';

const ALTERNATIVE_PLANS: PlanId[] = ['12-12', '14-10', '16-8'];

export default function OnboardingScreen() {
  const { t, theme, data, rtl, setLanguage, completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<OnboardingGoal>(data.goal || 'general');
  const [experience, setExperience] = useState<FastingExperience>(data.fastingExperience || 'new');
  const [schedule, setSchedule] = useState<OnboardingSchedule>(data.schedule || 'morning');
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(() => recommendOnboardingPlan(data.fastingExperience || 'new'));

  const finish = async () => {
    await completeOnboarding(goal, experience, schedule, selectedPlan);
    router.replace('/(tabs)');
  };

  const question = step === 1
    ? { title: t('goalQuestion'), selected: goal, options: [['general', 'general'], ['consistency', 'consistency'], ['mindful', 'mindful']] as [OnboardingGoal, TranslationKey][] }
    : step === 2
      ? { title: t('experienceQuestion'), selected: experience, options: [['new', 'experienceNew'], ['some', 'experienceSome'], ['experienced', 'experienceExperienced']] as [FastingExperience, TranslationKey][] }
      : { title: t('scheduleQuestion'), selected: schedule, options: [['morning', 'routineMorning'], ['midday', 'routineMidday'], ['evening', 'routineEvening']] as [OnboardingSchedule, TranslationKey][] };

  const chooseAnswer = (value: string) => {
    if (step === 1) setGoal(value as OnboardingGoal);
    if (step === 2) {
      const nextExperience = value as FastingExperience;
      setExperience(nextExperience);
      setSelectedPlan(recommendOnboardingPlan(nextExperience));
    }
    if (step === 3) setSchedule(value as OnboardingSchedule);
  };

  const reasonKey: TranslationKey = selectedPlan === '12-12' ? 'recommendationReason12' : selectedPlan === '14-10' ? 'recommendationReason14' : 'recommendationReason16';
  const goalLabel: TranslationKey = goal === 'consistency' ? 'consistency' : goal === 'mindful' ? 'mindful' : 'general';
  const scheduleLabel: TranslationKey = schedule === 'midday' ? 'routineMidday' : schedule === 'evening' ? 'routineEvening' : 'routineMorning';
  const rowDirection = rtl ? 'row-reverse' : 'row';

  return (
    <Screen>
      <View style={[local.top, { flexDirection: rowDirection }]}>
        <Text style={[local.logo, { color: theme.primary }]}>daywell</Text>
        <View style={styles.chipRow}>
          {([['en', 'EN'], ['he', 'עברית'], ['ar', 'العربية']] as [Language, string][]).map(([value, label]) => (
            <Pressable key={value} accessibilityRole="button" onPress={() => setLanguage(value)} style={[local.language, { backgroundColor: data.settings.language === value ? theme.primarySoft : 'transparent' }]}>
              <Text style={{ color: theme.primary, fontWeight: '700' }}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={local.body}>
        <Text style={[local.mark, { color: theme.accent }]}>✦</Text>
        {step === 0 ? (
          <>
            <Heading>{t('onboardingTitle')}</Heading>
            <Muted>{t('onboardingCopy')}</Muted>
            <Card><Muted>{t('educational')}</Muted></Card>
          </>
        ) : step < 4 ? (
          <>
            <Heading>{question.title}</Heading>
            <View style={{ gap: 10 }}>
              {question.options.map(([value, label]) => {
                const selected = question.selected === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => chooseAnswer(value)}
                    style={[local.option, { borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primarySoft : theme.surface }]}
                  >
                    <Text style={{ color: theme.text, fontSize: 17, fontWeight: '600', textAlign: rtl ? 'right' : 'left' }}>{t(label)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : (
          <>
            <Heading>{t('recommendationTitle')}</Heading>
            <Muted>{t('recommendationCopy')}</Muted>
            <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
              <Text style={[local.planName, { color: theme.text, textAlign: rtl ? 'right' : 'left' }]}>{getPlan(selectedPlan).name}</Text>
              <Muted>{t(reasonKey)}</Muted>
              <Muted>{t('focusLabel')}: {t(goalLabel)} · {t('firstMealLabel')}: {t(scheduleLabel)}</Muted>
            </Card>
            <Muted>{t('recommendationAlternatives')}</Muted>
            <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
              {ALTERNATIVE_PLANS.map((planId) => {
                const selected = selectedPlan === planId;
                return (
                  <Pressable
                    key={planId}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => setSelectedPlan(planId)}
                    style={[local.planChoice, { borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primarySoft : theme.surface }]}
                  >
                    <Text style={{ color: theme.text, fontWeight: '700' }}>{getPlan(planId).name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </View>

      <View style={local.bottom}>
        {step > 0 ? <Button variant="ghost" onPress={() => setStep(step - 1)}>{t('back')}</Button> : null}
        <Button onPress={step < 4 ? () => setStep(step + 1) : finish}>{step < 4 ? t('continue') : t('start')}</Button>
        {step === 0 ? <Button variant="ghost" onPress={finish}>{t('skip')}</Button> : null}
        <Text style={[local.progress, { color: theme.muted }]}>{step === 0 ? '1 / 4' : `${Math.min(step, 4)} / 4`}</Text>
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  top: { justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontSize: 26, fontWeight: '800', letterSpacing: -1 },
  language: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 100 },
  body: { flex: 1, justifyContent: 'center', gap: 18 },
  mark: { fontSize: 30 },
  option: { minHeight: 58, borderWidth: 1, borderRadius: 16, justifyContent: 'center', paddingHorizontal: 16 },
  planName: { fontSize: 26, fontWeight: '800' },
  planChoice: { minHeight: 44, borderWidth: 1, borderRadius: 100, paddingVertical: 10, paddingHorizontal: 16, justifyContent: 'center' },
  bottom: { gap: 10 },
  progress: { textAlign: 'center', fontSize: 13 },
});
