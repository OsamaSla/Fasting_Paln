import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { Screen, Card, Button, Heading, Label, Muted, styles } from '../../components/AppUI';
import { TimerRing } from '../../components/TimerRing';
import { timerSnapshot } from '../../domain/timer';
import { formatDuration, localDateKey } from '../../domain/dates';
import { calculateStreak } from '../../domain/streaks';
import { getPlan } from '../../domain/plans';
import { confirmAction } from '../../services/feedback';
import { planDescriptionKey } from '../../services/i18n';

export default function TodayScreen() {
  const { data, now, t, theme, rtl, startFast, endFast, finishEating, addWater, activateJokerDay } = useApp();
  const snapshot = useMemo(() => timerSnapshot(data.activeFast, data.timerState, now), [data.activeFast, data.timerState, now]);
  const plan = getPlan(data.selectedPlanId);
  const todayKey = localDateKey(now);
  const today = data.checkIns.find((entry) => entry.dateKey === todayKey);
  const streak = calculateStreak(data.history, now, undefined, data.jokerDateKey);
  const jokerUsedToday = data.jokerDateKey === todayKey;
  const action = data.timerState === 'fasting' ? endFast : data.timerState === 'eating' ? finishEating : startFast;
  const actionLabel = data.timerState === 'fasting' ? t('end') : data.timerState === 'eating' ? t('finishEating') : t('start');
  const rowDirection = rtl ? 'row-reverse' : 'row';
  const askForJoker = () => {
    confirmAction(t('jokerDay'), t('jokerConfirm'), t('jokerUse'), t('cancel'), () => {
      void activateJokerDay();
    });
  };

  return (
    <Screen>
      <View style={[local.header, { flexDirection: rowDirection }]}>
        <View>
          <Muted>{t('today')}</Muted>
          <Heading>{t('home')}</Heading>
        </View>
        <View style={[local.streak, { backgroundColor: theme.primarySoft }]}>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>{streak} {t('streak')}</Text>
        </View>
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <TimerRing snapshot={snapshot} />
        <Muted>{snapshot.state === 'fasting' ? `${formatDuration(snapshot.elapsedMs)} ${t('elapsed')}` : t('educational')}</Muted>
        <Button onPress={action}>{actionLabel}</Button>
      </Card>

      <Pressable onPress={() => router.push('/plans')}>
        <Card>
          <View style={[styles.row, { flexDirection: rowDirection }]}>
            <View>
              <Muted>{t('plan')}</Muted>
              <Text style={[local.plan, { color: theme.text }]}>{plan.name}</Text>
            </View>
            <Text style={{ color: theme.primary, fontSize: 24 }}>›</Text>
          </View>
          <Muted>{t(planDescriptionKey(plan.id))}</Muted>
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push('/specialOccasion')}>
        <Card>
          <Muted>{t('specialOccasion')}</Muted>
          <Button variant="secondary">{t('logSpecial')}</Button>
        </Card>
      </Pressable>

      <Card>
        <View style={[styles.row, { flexDirection: rowDirection }]}>
          <View style={{ flex: 1 }}>
            <Label>{t('jokerDay')}</Label>
            <Muted>{jokerUsedToday ? t('jokerActive') : t('jokerConfirm')}</Muted>
          </View>
          {jokerUsedToday ? null : (
            <Button variant="secondary" onPress={askForJoker}>{t('jokerUse')}</Button>
          )}
        </View>
      </Card>

      <Card>
        <View style={[styles.row, { flexDirection: rowDirection }]}>
          <View>
            <Muted>{t('water')}</Muted>
            <Text style={[local.plan, { color: theme.text }]}>{today?.waterMl ?? 0} / {today?.waterGoalMl ?? 2000} ml</Text>
          </View>
          <Text style={{ color: theme.primary, fontSize: 28 }}>◒</Text>
        </View>
        <View style={[styles.row, { flexDirection: rowDirection }]}>
          <Button variant="secondary" onPress={() => addWater(250)}>+250 ml</Button>
          <Button variant="ghost" onPress={() => router.push('/history')}>{t('weight')}</Button>
        </View>
      </Card>
    </Screen>
  );
}

const local = StyleSheet.create({
  header: { alignItems: 'center', justifyContent: 'space-between' },
  streak: { borderRadius: 100, paddingHorizontal: 12, paddingVertical: 8 },
  plan: { fontSize: 24, fontWeight: '700', marginTop: 3 },
});
