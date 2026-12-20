import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polyline } from 'react-native-svg';
import { useApp } from '../../context/AppContext';
import { localDateKey } from '../../domain/dates';
import { BodyMeasurement } from '../../domain/types';
import { confirmAction, notify } from '../../services/feedback';
import { TranslationKey } from '../../services/i18n';
import { ThemeTokens } from '../../theme/tokens';
import { Button, Card, Field, Heading, Label, Muted, Screen, styles } from '../../components/AppUI';

export default function HistoryScreen() {
  const { data, now, t, theme, rtl, saveCheckIn, saveWeight, saveMeasurement, deleteMeasurement, deleteHistory, editHistory } = useApp();
  const insets = useSafeAreaInsets();
  const rowDirection = rtl ? 'row-reverse' : 'row';
  const dateKey = localDateKey(now);
  const checkIn = data.checkIns.find((entry) => entry.dateKey === dateKey) ?? { dateKey, waterMl: 0, waterGoalMl: 2000, note: '' };
  const [note, setNote] = useState(checkIn.note);
  const [weight, setWeight] = useState('');
  const [bodyWeight, setBodyWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [bodyWater, setBodyWater] = useState('');
  const [muscle, setMuscle] = useState('');
  const [bone, setBone] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const editing = data.history.find((entry) => entry.sessionId === editId);
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const displayedHistory = useMemo(() => data.history.slice(0, 20), [data.history]);

  const saveWeightEntry = async () => {
    const value = Number(weight);
    if (!Number.isFinite(value) || value <= 0) return;
    await saveWeight({ id: `${Date.now()}`, at: Date.now(), value, unit: data.settings.weightUnit, note });
    setWeight('');
  };

  const saveBodyMeasurement = async () => {
    const candidates = {
      weightKg: Number(bodyWeight),
      waistCm: Number(waist),
      bodyFatPercent: Number(bodyFat),
      bodyWaterPercent: Number(bodyWater),
      muscleKg: Number(muscle),
      boneKg: Number(bone),
    };
    // Empty inputs parse as 0, so only strictly positive values are stored.
    const values = Object.fromEntries(Object.entries(candidates).filter(([, value]) => Number.isFinite(value) && value > 0));
    if (Object.keys(values).length === 0) return;
    await saveMeasurement({ id: `${Date.now()}`, at: Date.now(), ...values, note });
    setBodyWeight('');
    setWaist('');
    setBodyFat('');
    setBodyWater('');
    setMuscle('');
    setBone('');
  };

  const openEdit = (sessionId: string, startedAt: number, endedAt: number) => {
    setEditId(sessionId);
    setStartText(new Date(startedAt).toISOString().slice(0, 16));
    setEndText(new Date(endedAt).toISOString().slice(0, 16));
  };

  const saveEdit = async () => {
    if (!editId) return;
    try {
      await editHistory(editId, Date.parse(`${startText}:00Z`), Date.parse(`${endText}:00Z`));
      setEditId(null);
    } catch {
      notify(t('history'), t('validTimes'));
    }
  };

  const askDeleteHistory = (sessionId: string) => {
    confirmAction(t('delete'), `${t('delete')}?`, t('delete'), t('cancel'), () => {
      void deleteHistory(sessionId);
    });
  };

  const measurementSummary = (entry: BodyMeasurement) => [
    entry.weightKg !== undefined ? `${entry.weightKg} kg` : null,
    entry.waistCm !== undefined ? `${entry.waistCm} cm` : null,
    entry.bodyFatPercent !== undefined ? `${t('bodyFat')} ${entry.bodyFatPercent}%` : null,
    entry.bodyWaterPercent !== undefined ? `${t('bodyWater')} ${entry.bodyWaterPercent}%` : null,
    entry.muscleKg !== undefined ? `${t('muscle')} ${entry.muscleKg} kg` : null,
    entry.boneKg !== undefined ? `${t('bone')} ${entry.boneKg} kg` : null,
  ].filter(Boolean).join(' · ');

  return (
    <Screen>
      <Heading eyebrow={t('history')}>{t('weight')}</Heading>

      <Card>
        <Label>{t('water')}</Label>
        <Text style={[local.big, { color: theme.text }]}>{checkIn.waterMl} ml</Text>
        <View style={[styles.row, { flexDirection: rowDirection }]}>
          <Button variant="secondary" onPress={() => saveCheckIn({ ...checkIn, waterMl: checkIn.waterMl + 250 })}>+250 ml</Button>
          <Button variant="secondary" onPress={() => saveCheckIn({ ...checkIn, waterMl: Math.max(0, checkIn.waterMl - 250) })}>−250 ml</Button>
        </View>
        <Field value={note} onChangeText={setNote} placeholder={t('notePlaceholder')} onBlur={() => saveCheckIn({ ...checkIn, note })} />
      </Card>

      <Card>
        <Label>{t('weight')}</Label>
        <View style={[styles.row, { flexDirection: rowDirection }]}>
          <Field style={{ flex: 1 }} value={weight} onChangeText={setWeight} placeholder={t('weightPlaceholder')} keyboardType="decimal-pad" />
          <Text style={{ color: theme.muted }}>{data.settings.weightUnit}</Text>
        </View>
        <Button onPress={saveWeightEntry}>{t('save')}</Button>
      </Card>

      <Card>
        <Label>{t('measurements')}</Label>
        <Muted>{t('bodyProgress')}</Muted>
        <View style={local.grid}>
          <Field style={local.half} value={bodyWeight} onChangeText={setBodyWeight} placeholder={`${t('weightPlaceholder')} (kg)`} keyboardType="decimal-pad" />
          <Field style={local.half} value={waist} onChangeText={setWaist} placeholder={`${t('waist')} (cm)`} keyboardType="decimal-pad" />
          <Field style={local.half} value={bodyFat} onChangeText={setBodyFat} placeholder={`${t('bodyFat')} (%)`} keyboardType="decimal-pad" />
          <Field style={local.half} value={bodyWater} onChangeText={setBodyWater} placeholder={`${t('bodyWater')} (%)`} keyboardType="decimal-pad" />
          <Field style={local.half} value={muscle} onChangeText={setMuscle} placeholder={`${t('muscle')} (kg)`} keyboardType="decimal-pad" />
          <Field style={local.half} value={bone} onChangeText={setBone} placeholder={`${t('bone')} (kg)`} keyboardType="decimal-pad" />
        </View>
        <Button onPress={saveBodyMeasurement}>{t('addMeasurement')}</Button>

        {data.measurements.length > 0 ? <MeasurementChart measurements={data.measurements} theme={theme} t={t} /> : null}

        {data.measurements.slice(0, 3).map((entry) => (
          <View key={entry.id} style={[styles.row, { flexDirection: rowDirection }]}>
            <View style={{ flex: 1 }}>
              <Muted>{new Date(entry.at).toLocaleDateString()}</Muted>
              <Text style={{ color: theme.text }}>{measurementSummary(entry)}</Text>
            </View>
            <Pressable onPress={() => deleteMeasurement(entry.id)}>
              <Text style={{ color: theme.danger, fontWeight: '700' }}>{t('delete')}</Text>
            </Pressable>
          </View>
        ))}
      </Card>

      <Heading>{t('history')}</Heading>
      {displayedHistory.length === 0 ? <Muted>{t('noHistory')}</Muted> : displayedHistory.map((session) => (
        <Card key={session.sessionId}>
          <View style={[styles.row, { flexDirection: rowDirection }]}>
            <View style={{ flex: 1 }}>
              <Text style={[local.name, { color: theme.text }]}>{session.completed ? '✓ ' : ''}{new Date(session.endedAt).toLocaleDateString()}</Text>
              <Muted>{t('started')}: {new Date(session.startedAt).toLocaleString()}</Muted>
              <Muted>{t('ended')}: {new Date(session.endedAt).toLocaleString()}</Muted>
            </View>
            <View style={{ gap: 8 }}>
              <Pressable onPress={() => openEdit(session.sessionId, session.startedAt, session.endedAt)}>
                <Text style={{ color: theme.primary, fontWeight: '700' }}>{t('edit')}</Text>
              </Pressable>
              <Pressable onPress={() => askDeleteHistory(session.sessionId)}>
                <Text style={{ color: theme.danger, fontWeight: '700' }}>{t('delete')}</Text>
              </Pressable>
            </View>
          </View>
        </Card>
      ))}

      <Modal visible={Boolean(editing)} transparent animationType="slide" onRequestClose={() => setEditId(null)}>
        <View style={[local.modal, { paddingBottom: 16 + insets.bottom }]}>
          <Card>
            <Heading>{t('edit')}</Heading>
            <Label>{t('started')}</Label>
            <Field value={startText} onChangeText={setStartText} placeholder="2026-12-20T08:00" />
            <Label>{t('ended')}</Label>
            <Field value={endText} onChangeText={setEndText} placeholder="2026-12-20T16:00" />
            <Button onPress={saveEdit}>{t('save')}</Button>
            <Button variant="ghost" onPress={() => setEditId(null)}>{t('cancel')}</Button>
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

function MeasurementChart({ measurements, theme, t }: { measurements: BodyMeasurement[]; theme: ThemeTokens; t: (key: TranslationKey) => string }) {
  // Oldest of the latest eight entries first, so time moves left to right.
  const points = measurements.slice(0, 8).reverse();
  const xFor = (index: number) => 16 + index * (228 / Math.max(1, points.length - 1));

  // Weight (kg) and waist (cm) use different units, so each series is scaled to
  // its own range. The chart compares each metric's own trend, not raw values.
  const seriesPoints = (pick: (entry: BodyMeasurement) => number | undefined) => {
    const series = points
      .map((entry, index) => ({ index, value: pick(entry) }))
      .filter((item): item is { index: number; value: number } => typeof item.value === 'number');
    if (series.length === 0) return [];
    const values = series.map((item) => item.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(1, max - min);
    return series.map((item) => `${xFor(item.index)},${126 - ((item.value - min) / span) * 104}`);
  };

  const weightPoints = seriesPoints((entry) => entry.weightKg);
  const waistPoints = seriesPoints((entry) => entry.waistCm);

  return (
    <View style={{ gap: 6 }}>
      <Svg width="100%" height={145} viewBox="0 0 260 145">
        {weightPoints.length > 1 ? <Polyline points={weightPoints.join(' ')} fill="none" stroke={theme.primary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
        {waistPoints.length > 1 ? <Polyline points={waistPoints.join(' ')} fill="none" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </Svg>
      <Muted>
        {weightPoints.length > 1 ? <Text style={{ color: theme.primary }}>● {t('weightPlaceholder')}  </Text> : null}
        {waistPoints.length > 1 ? <Text style={{ color: theme.accent }}>● {t('waist')}  </Text> : null}
        {weightPoints.length < 2 && waistPoints.length < 2 ? t('bodyProgress') : null}
      </Muted>
    </View>
  );
}

const local = StyleSheet.create({
  big: { fontSize: 30, fontWeight: '700' },
  name: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  half: { flex: 1, minWidth: '45%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modal: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)', padding: 16 },
});
