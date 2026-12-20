import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Button, Card, Field, Heading, Label, Muted, Screen } from '../components/AppUI';

export default function AccountScreen() {
  const { t, theme } = useApp();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email || !password) {
      setError(t('errorRequired'));
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError(t('errorInvalidEmail'));
      return;
    }
    if (password.length < 6) {
      setError(t('errorShortPassword'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, displayName || email.split('@')[0]);
      }
      router.replace('/(tabs)');
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code;
      if (code === 'auth/email-already-in-use') setError(t('errorEmailInUse'));
      else if (code === 'auth/weak-password') setError(t('errorShortPassword'));
      else setError(t('errorWrongPassword'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={local.top}>
        <Text style={[local.logo, { color: theme.primary }]}>daywell</Text>
      </View>
      <View style={local.body}>
        <Heading>{t('account')}</Heading>
        <Card>
          <Label>{t('email')}</Label>
          <Field value={email} onChangeText={setEmail} placeholder={t('email')} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
          <Label>{t('password')}</Label>
          <Field value={password} onChangeText={setPassword} placeholder={t('password')} secureTextEntry />
          {mode === 'signup' ? (
            <>
              <Label>{t('displayName')}</Label>
              <Field value={displayName} onChangeText={setDisplayName} placeholder={t('displayName')} />
            </>
          ) : null}
          {error ? <Muted>{error}</Muted> : null}
          <Button onPress={submit} disabled={busy}>{busy ? '...' : mode === 'signin' ? t('signIn') : t('signUp')}</Button>
        </Card>
        <Muted>{mode === 'signin' ? t('noAccount') : t('haveAccount')}</Muted>
        <View style={local.modeRow}>
          <Pressable style={[local.modeChip, mode === 'signin' ? { borderColor: theme.primary } : {}]} onPress={() => { setMode('signin'); setError(null); }}>
            <Text style={[local.modeText, { color: mode === 'signin' ? theme.primary : theme.muted }]}>{t('signIn')}</Text>
          </Pressable>
          <Pressable style={[local.modeChip, mode === 'signup' ? { borderColor: theme.primary } : {}]} onPress={() => { setMode('signup'); setError(null); }}>
            <Text style={[local.modeText, { color: mode === 'signup' ? theme.primary : theme.muted }]}>{t('signUp')}</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'flex-end' },
  logo: { fontSize: 26, fontWeight: '800', letterSpacing: -1 },
  body: { flex: 1, justifyContent: 'center', gap: 18 },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeChip: { borderWidth: 1, borderRadius: 100, paddingVertical: 9, paddingHorizontal: 13 },
  modeText: { fontSize: 14, fontWeight: '700' },
});
