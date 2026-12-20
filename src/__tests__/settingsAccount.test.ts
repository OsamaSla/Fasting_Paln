import { expect, it, jest, beforeEach } from '@jest/globals';
import { isValidElement, ReactNode } from 'react';
import { router } from 'expo-router';
import SettingsScreen from '../app/(tabs)/settings';
import { Button } from '../components/AppUI';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { DEFAULT_DATA } from '../data/defaults';

jest.mock('react-native', () => ({ Text: 'Text', View: 'View' }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn() } }));
jest.mock('../components/AppUI', () => ({
  Button: 'Button', Card: 'Card', Heading: 'Heading', Label: 'Label', Muted: 'Muted', Screen: 'Screen',
  styles: { chipRow: 'chipRow', row: 'row' },
}));
jest.mock('../context/AppContext', () => ({ useApp: jest.fn() }));
jest.mock('../context/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../services/backup', () => ({ copyCsvBackup: jest.fn() }));
jest.mock('../services/feedback', () => ({ confirmAction: jest.fn(), notify: jest.fn() }));

type Props = { children?: ReactNode; onPress?: () => void };

function findButton(node: ReactNode, label: string): Props | undefined {
  if (!isValidElement<Props>(node)) return undefined;
  if (node.type === Button && node.props.children === label) return node.props;
  for (const child of [node.props.children].flat()) {
    const found = findButton(child, label);
    if (found) return found;
  }
}

const signOutUser = jest.fn<() => Promise<void>>();

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useApp).mockReturnValue({
    data: DEFAULT_DATA, t: (key: string) => key, theme: {}, rtl: false,
    setLanguage: jest.fn(), setWeightUnit: jest.fn(), setTheme: jest.fn(), setReminder: jest.fn(),
    exportBackup: jest.fn(), importBackupFromClipboard: jest.fn(), resetLocalData: jest.fn(),
  } as unknown as ReturnType<typeof useApp>);
  signOutUser.mockResolvedValue(undefined);
});

it('opens the sign-in and create-account screen when signed out', () => {
  jest.mocked(useAuth).mockReturnValue({ user: null, signOutUser } as unknown as ReturnType<typeof useAuth>);
  const button = findButton(SettingsScreen(), 'signIn');
  expect(button).toBeDefined();
  expect(findButton(SettingsScreen(), 'signOut')).toBeUndefined();
  button?.onPress?.();
  expect(router.push).toHaveBeenCalledWith('/account');
});

it('shows sign out only for an authenticated user', () => {
  jest.mocked(useAuth).mockReturnValue({ user: { email: 'person@example.com' }, signOutUser } as unknown as ReturnType<typeof useAuth>);
  const button = findButton(SettingsScreen(), 'signOut');
  expect(button).toBeDefined();
  expect(findButton(SettingsScreen(), 'signIn')).toBeUndefined();
  button?.onPress?.();
  expect(signOutUser).toHaveBeenCalledTimes(1);
});
