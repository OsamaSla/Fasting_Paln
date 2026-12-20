import { PropsWithChildren, ReactNode } from 'react';
import { Platform, Pressable, PressableProps, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  const { theme, rtl } = useApp();
  const content = <View style={[styles.content, { direction: rtl ? 'rtl' : 'ltr' }]}>{children}</View>;
  // Android 15/16 (including Galaxy S26) draws edge-to-edge, so the status bar,
  // punch-hole camera and gesture bar must be padded with real safe-area insets.
  // react-native's own SafeAreaView is iOS-only and deprecated.
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top', 'bottom', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>
          {content}
        </ScrollView>
      ) : content}
    </SafeAreaView>
  );
}

export function Heading({ children, eyebrow }: { children: ReactNode; eyebrow?: string }) {
  const { theme, rtl } = useApp();
  return <View style={{ alignItems: rtl ? 'flex-end' : 'flex-start' }}>{eyebrow ? <Text style={[styles.eyebrow, { color: theme.primary }]}>{eyebrow.toUpperCase()}</Text> : null}<Text style={[styles.heading, { color: theme.text }]}>{children}</Text></View>;
}

export function Card({ children, style }: PropsWithChildren<{ style?: object }>) {
  const { theme } = useApp();
  return <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }, style]}>{children}</View>;
}

export function Button({ children, variant = 'primary', ...props }: PressableProps & { children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' }) {
  const { theme } = useApp();
  return <Pressable {...props} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.75 : 1 }, variant === 'primary' ? { backgroundColor: theme.primary } : variant === 'secondary' ? { backgroundColor: theme.primarySoft } : { backgroundColor: 'transparent' }]}><Text style={[styles.buttonText, { color: variant === 'primary' ? '#FFFFFF' : theme.primary }]}>{children}</Text></Pressable>;
}

export function Label({ children }: PropsWithChildren) {
  const { theme, rtl } = useApp();
  return <Text style={[styles.label, { color: theme.text, textAlign: rtl ? 'right' : 'left' }]}>{children}</Text>;
}

export function Muted({ children }: PropsWithChildren) {
  const { theme, rtl } = useApp();
  return <Text style={[styles.muted, { color: theme.muted, textAlign: rtl ? 'right' : 'left' }]}>{children}</Text>;
}

export function Field(props: TextInputProps) {
  const { theme, rtl } = useApp();
  return <TextInput {...props} placeholderTextColor={theme.muted} style={[styles.field, { color: theme.text, backgroundColor: theme.surfaceAlt, borderColor: theme.border, textAlign: rtl ? 'right' : 'left' }, props.style]} />;
}

export const styles = StyleSheet.create({
  safe: { flex: 1 }, scroll: { flexGrow: 1, paddingBottom: 36 }, content: { width: '100%', maxWidth: 720, alignSelf: 'center', flexGrow: 1, paddingHorizontal: 20, paddingTop: 18, gap: 16 }, card: { borderWidth: 1, borderRadius: 24, padding: 18, gap: 12 }, heading: { fontSize: 30, fontWeight: '700', letterSpacing: -0.5 }, eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginBottom: 6 }, button: { minHeight: 50, borderRadius: 16, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' }, buttonText: { fontSize: 16, fontWeight: '700' }, label: { fontSize: 16, fontWeight: '700' }, muted: { fontSize: 14, lineHeight: 20 }, field: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 16 }, row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }, chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { borderRadius: 100, paddingVertical: 9, paddingHorizontal: 13 }, chipText: { fontSize: 14, fontWeight: '700' }, divider: { height: 1 }, small: { fontSize: 12 }, });

