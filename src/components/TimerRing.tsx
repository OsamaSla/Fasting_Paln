import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { TimerSnapshot } from '../domain/timer';
import { formatDuration } from '../domain/dates';

export function TimerRing({ snapshot }: { snapshot: TimerSnapshot }) {
  const { theme, t } = useApp();
  const size = 236;
  const stroke = 13;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - snapshot.progress);
  const label = snapshot.state === 'completed' ? t('completed') : snapshot.state === 'fasting' ? t('fasting') : snapshot.state === 'eating' ? t('eating') : t('ready');
  return <View style={styles.wrap}><Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}><Circle cx={size / 2} cy={size / 2} r={radius} stroke={theme.surfaceAlt} strokeWidth={stroke} fill="none" /><Circle cx={size / 2} cy={size / 2} r={radius} stroke={theme.primary} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={offset} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></Svg><View style={styles.center}><Text style={[styles.time, { color: theme.text }]}>{formatDuration(snapshot.state === 'fasting' ? snapshot.remainingMs : snapshot.elapsedMs)}</Text><Text style={[styles.label, { color: theme.muted }]}>{label}</Text></View></View>;
}

const styles = StyleSheet.create({ wrap: { width: 236, height: 236, alignSelf: 'center', justifyContent: 'center', alignItems: 'center' }, center: { position: 'absolute', alignItems: 'center', gap: 5 }, time: { fontSize: 34, fontWeight: '700', letterSpacing: -1 }, label: { fontSize: 14, fontWeight: '600' } });

