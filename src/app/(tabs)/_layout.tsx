import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';

export default function TabLayout() {
  const { theme, t } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        // 5 tabs must fit ~411dp wide Galaxy S26 and narrower phones without wrapping labels.
        tabBarLabelStyle: { fontSize: 11, lineHeight: 16, fontWeight: '600' },
        tabBarItemStyle: { paddingHorizontal: 2 },
        tabBarAllowFontScaling: false,
        // Keep the tab bar from covering focused inputs when the keyboard opens on tall phones.
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          // The default 49dp bar leaves only ~10dp for the label after the 28dp icon
          // and paddings, clipping Arabic/Hebrew glyphs. Reserve a full 16dp line plus
          // breathing room; BottomTabBar still adds the gesture-bar inset via paddingBottom.
          height: 62 + insets.bottom,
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
