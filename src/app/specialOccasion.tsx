import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { Screen, Card, Button, Field, Heading, Label, Muted } from '../components/AppUI';
import { parseManualFastTimes } from '../domain/timer';

export default function SpecialOccasionScreen() {
  const { t, theme, logSpecialOccasion } = useApp();
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);

  const submit = async () => {
    if (submitting.current) return;
    let times;
    try {
      times = parseManualFastTimes(start, end);
    } catch {
      setError(t('specialTimesHelp'));
      return;
    }
    setError(null);
    submitting.current = true;
    setSaving(true);
    try {
      await logSpecialOccasion(times.startedAt, times.endedAt);
      router.replace('/history');
    } catch {
      setError(t('specialSaveError'));
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };

  return (
    <Screen>
      <View style={local.top}>
        <Text style={[local.logo, { color: theme.text }]}>daywell</Text>
      </View>
      <View style={local.body}>
        <Heading>{t('specialOccasion')}</Heading>
        <Card>
          <Label>{t('startTime')}</Label>
          <Field value={start} onChangeText={setStart} placeholder="08:00" accessibilityLabel={t('startTime')} editable={!saving} autoCorrect={false} maxLength={5} />
          <Label>{t('endTime')}</Label>
          <Field value={end} onChangeText={setEnd} placeholder="10:00" accessibilityLabel={t('endTime')} editable={!saving} autoCorrect={false} maxLength={5} />
          {error ? <Muted>{error}</Muted> : null}
          <Button onPress={submit} disabled={saving}>{t(saving ? 'specialSaving' : 'logSpecial')}</Button>
        </Card>
        <Muted>{t('specialTimesHelp')}</Muted>
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'flex-end' },
  logo: { fontSize: 26, fontWeight: '800', letterSpacing: -1 },
  body: { flex: 1, justifyContent: 'center', gap: 18 },
});
