import { beforeEach, expect, it, jest } from '@jest/globals';
import { isValidElement, ReactNode } from 'react';
import { Stack } from 'expo-router';
import RootLayout from '../app/_layout';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

// Check the actual layout's options in both auth states, without Firebase I/O.
jest.mock('react', () => ({
  ...jest.requireActual<typeof import('react')>('react'),
  useEffect: jest.fn(),
}));
jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-splash-screen', () => ({ preventAutoHideAsync: jest.fn(), hideAsync: jest.fn() }));
jest.mock('expo-status-bar', () => ({ StatusBar: 'StatusBar' }));
jest.mock('react-native-reanimated', () => ({}));
jest.mock('../../assets/fonts/SpaceMono-Regular.ttf', () => ({}));
jest.mock('@/components/useColorScheme', () => ({ useColorScheme: () => 'light' }), { virtual: true });
jest.mock('expo-router', () => ({
  Stack: Object.assign(() => null, { Screen: 'Stack.Screen' }),
  ThemeProvider: 'ThemeProvider', DefaultTheme: {}, DarkTheme: {},
  router: { replace: jest.fn() }, useSegments: () => ['(tabs)'],
}));
jest.mock('../context/AppContext', () => ({ AppProvider: 'AppProvider', useApp: jest.fn() }));
jest.mock('../context/AuthContext', () => ({ AuthProvider: 'AuthProvider', useAuth: jest.fn() }));

type Props = { children?: ReactNode; name?: string; options?: { headerShown?: boolean; title?: string } };

function find(node: ReactNode, name: string): Props | undefined {
  if (!isValidElement<Props>(node)) return undefined;
  if (node.type === Stack.Screen && node.props.name === name) return node.props;
  for (const child of [node.props.children].flat()) {
    const result = find(child, name);
    if (result) return result;
  }
}

function renderNavigator() {
  let node: ReactNode = RootLayout();
  // Providers wrap the inner navigator; invoke it directly with mocked hooks.
  for (let depth = 0; depth < 3; depth++) {
    if (!isValidElement<Props>(node)) throw new Error('Missing root navigator');
    if (typeof node.type === 'function') return (node.type as () => ReactNode)();
    node = node.props.children;
  }
  throw new Error('Missing root navigator');
}

beforeEach(() => { jest.clearAllMocks(); });

it.each([
  [null, 'Today', 'Special occasion'],
  [{ uid: 'test-user' }, 'Today', 'Special occasion'],
  [null, 'اليوم', 'مناسبة خاصة'],
  [{ uid: 'test-user' }, 'اليوم', 'مناسبة خاصة'],
  [null, 'היום', 'אירוע מיוחד'],
  [{ uid: 'test-user' }, 'היום', 'אירוע מיוחד'],
])('keeps tab headers hidden and titles localized for auth=%j, home=%s', (user, home, special) => {
  jest.mocked(useAuth).mockReturnValue({ initializing: false, user } as ReturnType<typeof useAuth>);
  jest.mocked(useApp).mockReturnValue({
    hydrated: true, data: { onboardingComplete: true }, isDark: false,
    t: (key: string) => ({ home, specialOccasion: special })[key as 'home' | 'specialOccasion'],
  } as unknown as ReturnType<typeof useApp>);
  const tree = renderNavigator();
  expect(find(tree, '(tabs)')?.options).toEqual({ headerShown: false, title: home });
  expect(find(tree, 'specialOccasion')?.options).toEqual({ title: special });
  expect(find(tree, 'account')?.options?.headerShown).toBe(false);
  expect(find(tree, 'onboarding')?.options?.headerShown).toBe(false);
});
