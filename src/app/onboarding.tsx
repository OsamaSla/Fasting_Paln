import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { Language } from '../services/i18n';
import { Button, Card, Heading, Muted, Screen, styles } from '../components/AppUI';

export default function OnboardingScreen() {
  const { t, theme, data, setLanguage, completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(data.goal || 'general');
  const [schedule, setSchedule] = useState(data.schedule || 'morning');
  const finish = async () => { await completeOnboarding(goal, schedule); router.replace('/(tabs)'); };
  const options = step === 1 ? [["general", t('general')], ["consistency", t('consistency')], ["mindful", t('mindful')]] : [["morning", t('morning')], ["midday", t('midday')], ["evening", t('evening')]];
  return <Screen><View style={local.top}><Text style={[local.logo, { color: theme.primary }]}>daywell</Text><View style={styles.chipRow}>{([['en', 'EN'], ['he', 'עברית'], ['ar', 'العربية']] as [Language, string][]).map(([value, label]) => <Pressable key={value} onPress={() => setLanguage(value)} style={[local.language, { backgroundColor: data.settings.language === value ? theme.primarySoft : 'transparent' }]}><Text style={{ color: theme.primary, fontWeight: '700' }}>{label}</Text></Pressable>)}</View></View><View style={local.body}><Text style={[local.mark, { color: theme.accent }]}>✦</Text>{step === 0 ? <><Heading>{t('onboardingTitle')}</Heading><Muted>{t('onboardingCopy')}</Muted><Card><Muted>{t('educational')}</Muted></Card></> : <><Heading>{step === 1 ? t('goalQuestion') : t('scheduleQuestion')}</Heading><View style={{ gap: 10 }}>{options.map(([value, label]) => <Pressable key={value} onPress={() => step === 1 ? setGoal(value) : setSchedule(value)} style={[local.option, { borderColor: (step === 1 ? goal : schedule) === value ? theme.primary : theme.border, backgroundColor: (step === 1 ? goal : schedule) === value ? theme.primarySoft : theme.surface }]}><Text style={{ color: theme.text, fontSize: 17, fontWeight: '600' }}>{label}</Text></Pressable>)}</View></>}</View><View style={local.bottom}><Button onPress={step < 2 ? () => setStep(step + 1) : finish}>{step < 2 ? t('continue') : t('start')}</Button>{step === 0 ? <Button variant="ghost" onPress={finish}>{t('skip')}</Button> : null}<Text style={[local.progress, { color: theme.muted }]}>{step + 1} / 3</Text></View></Screen>;
}

const local = StyleSheet.create({ top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, logo: { fontSize: 26, fontWeight: '800', letterSpacing: -1 }, language: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 100 }, body: { flex: 1, justifyContent: 'center', gap: 18 }, mark: { fontSize: 30 }, option: { minHeight: 58, borderWidth: 1, borderRadius: 16, justifyContent: 'center', paddingHorizontal: 16 }, bottom: { gap: 10 }, progress: { textAlign: 'center', fontSize: 13 } });

