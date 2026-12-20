import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Language } from '../../services/i18n';
import { copyCsvBackup } from '../../services/backup';
import { confirmAction, notify } from '../../services/feedback';
import { Button, Card, Heading, Label, Muted, Screen, styles } from '../../components/AppUI';

export default function SettingsScreen() {
  const { data, t, theme, rtl, setLanguage, setWeightUnit, setTheme, setReminder, exportBackup, importBackupFromClipboard, resetLocalData } = useApp();
  const { user, signOutUser } = useAuth();
  const rowDirection = rtl ? 'row-reverse' : 'row';
  const languageOptions: [Language, string][] = [['en', t('english')], ['he', t('hebrew')], ['ar', t('arabic')]];
  const themeOptions: [typeof data.settings.theme, string][] = [['system', t('system')], ['light', t('light')], ['dark', t('dark')]];
  const reminderOptions: [keyof typeof data.settings.notifications, string][] = [
    ['start', t('startReminder')], ['halfway', t('halfwayReminder')], ['goal', t('goalReminder')],
  ];

  const exportJson = async () => {
    await exportBackup();
    notify(t('export'), t('backupCopied'));
  };

  const exportCsv = async () => {
    await copyCsvBackup(data);
    notify(t('exportCsv'), t('csvCopied'));
  };

  const importBackup = async () => {
    const ok = await importBackupFromClipboard();
    notify(t('import'), ok ? t('backupImported') : t('invalidBackup'));
  };

  const askReset = () => {
    confirmAction(t('reset'), t('reset'), t('reset'), t('cancel'), () => {
      void resetLocalData().then(() => router.replace('/onboarding'));
    });
  };

  return (
    <Screen>
      <Heading eyebrow={t('settings')}>{t('settings')}</Heading>

      <Card>
        <Muted>{t('language')}</Muted>
        <View style={styles.chipRow}>
          {languageOptions.map(([value, label]) => (
            <Button key={value} variant={data.settings.language === value ? 'primary' : 'secondary'} onPress={() => setLanguage(value)}>{label}</Button>
          ))}
        </View>
      </Card>

      <Card>
        <Muted>{t('units')}</Muted>
        <View style={styles.chipRow}>
          <Button variant={data.settings.weightUnit === 'kg' ? 'primary' : 'secondary'} onPress={() => setWeightUnit('kg')}>{t('kg')}</Button>
          <Button variant={data.settings.weightUnit === 'lb' ? 'primary' : 'secondary'} onPress={() => setWeightUnit('lb')}>{t('lb')}</Button>
        </View>
      </Card>

      <Card>
        <Muted>{t('system')}</Muted>
        <View style={styles.chipRow}>
          {themeOptions.map(([value, label]) => (
            <Button key={value} variant={data.settings.theme === value ? 'primary' : 'secondary'} onPress={() => setTheme(value)}>{label}</Button>
          ))}
        </View>
      </Card>

      <Card>
        <Muted>{t('notifications')}</Muted>
        {reminderOptions.map(([key, label]) => (
          <View key={key} style={[styles.row, { flexDirection: rowDirection }]}>
            <Text style={{ color: theme.text, flex: 1 }}>{label}</Text>
            <Button variant={data.settings.notifications[key] ? 'primary' : 'secondary'} onPress={() => setReminder(key, !data.settings.notifications[key])}>
              {data.settings.notifications[key] ? t('on') : t('off')}
            </Button>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={{ color: theme.primary, fontSize: 19, fontWeight: '700' }}>{t('premium')}</Text>
        <Muted>{t('premiumCopy')}</Muted>
        <Button variant="secondary" onPress={() => notify(t('premium'), t('premiumCopy'))}>{t('restore')}</Button>
      </Card>

      <Card>
        <Label>{t('healthConnect')}</Label>
        <Muted>{t('healthConnectCopy')}</Muted>
        <Button variant="secondary" onPress={() => notify(t('healthConnect'), t('comingSoon'))}>{t('comingSoon')}</Button>
      </Card>

      <Card>
        <Muted>{t('localBackup')}</Muted>
        <Button variant="secondary" onPress={exportJson}>{t('export')}</Button>
        <Button variant="secondary" onPress={exportCsv}>{t('exportCsv')}</Button>
        <Button variant="secondary" onPress={importBackup}>{t('import')}</Button>
        <Button variant="ghost" onPress={askReset}>{t('reset')}</Button>
      </Card>

      <Card>
        <Muted>{t('account')}</Muted>
        {user ? (
          <>
            <Muted>{user.email ?? user.displayName ?? ''}</Muted>
            <Button variant="secondary" onPress={() => void signOutUser()}>{t('signOut')}</Button>
          </>
        ) : (
          <Button variant="secondary" onPress={() => router.push('/account')}>
            {t('signIn')}
          </Button>
        )}
      </Card>
    </Screen>
  );
}
