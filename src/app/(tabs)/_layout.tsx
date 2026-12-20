import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useApp } from '../../context/AppContext';

export default function TabLayout() {
  const { theme, t } = useApp();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        // 5 tabs must fit ~411dp wide Galaxy S26 and narrower phones without wrapping labels.
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarItemStyle: { paddingHorizontal: 2 },
        tabBarAllowFontScaling: false,
        // Keep the tab bar from covering focused inputs when the keyboard opens on tall phones.
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          // Height and bottom gesture-bar inset come from React Navigation's safe-area defaults.
          elevation: 0,
        },
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}>
      <Tabs.Screen name="index" options={{ title: t('home'), tabBarLabel: t('home'), tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>◉</Text>, headerShown: false }} />
      <Tabs.Screen name="history" options={{ title: t('history'), tabBarLabel: t('history'), tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>▤</Text>, headerShown: false }} />
      <Tabs.Screen name="plans" options={{ title: t('plan'), tabBarLabel: t('planTab'), tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>◌</Text>, headerShown: false }} />
      <Tabs.Screen name="nutrition" options={{ title: t('food'), tabBarLabel: t('food'), tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⌁</Text>, headerShown: false }} />
      <Tabs.Screen name="settings" options={{ title: t('settings'), tabBarLabel: t('settings'), tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⚙</Text>, headerShown: false }} />
    </Tabs>
  );
}
