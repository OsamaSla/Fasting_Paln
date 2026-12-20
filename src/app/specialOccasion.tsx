import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../context/AppContext';
import { Screen, Card, Button, Heading, Label, Muted } from '../components/AppUI';

function parseClockToday(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0).getTime();
}

export default function SpecialOccasionScreen() {
  const { t, logSpecialOccasion } = useApp();
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const startedAt = parseClockToday(start);
    const endedAt = parseClockToday(end);
    if (startedAt === null || endedAt === null || endedAt <= startedAt) {
      setError(t('validTimes'));
      return;
    }
    setError(null);
    await logSpecialOccasion(startedAt, endedAt);
    router.back();
  };

  return (
    <Screen>
      <View style={local.top}>
        <Text style={local.logo}>daywell</Text>
      </View>
      <View style={local.body}>
        <Heading>{t('specialOccasion')}</Heading>
        <Card>
          <Label>{t('startTime')}</Label>
          <TextInput value={start} onChangeText={setStart} placeholder="18:00" style={styles.input} />
          <Label>{t('endTime')}</Label>
          <TextInput value={end} onChangeText={setEnd} placeholder="20:00" style={styles.input} />
          {error ? <Muted>{error}</Muted> : null}
          <Button onPress={submit}>{t('logSpecial')}</Button>
        </Card>
        <Muted>{t('validTimes')}</Muted>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ input: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 16 } });
const local = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'flex-end' },
  logo: { fontSize: 26, fontWeight: '800', letterSpacing: -1 },
  body: { flex: 1, justifyContent: 'center', gap: 18 },
});
