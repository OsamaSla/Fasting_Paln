import { beforeEach, afterEach, expect, it, jest } from '@jest/globals';
import { isValidElement, ReactNode, useRef, useState } from 'react';
import { router } from 'expo-router';
import TodayScreen from '../app/(tabs)/index';
import SpecialOccasionScreen from '../app/specialOccasion';
import { Button, Field } from '../components/AppUI';
import { AppProvider, useApp } from '../context/AppContext';
import { DEFAULT_DATA } from '../data/defaults';
import { getAppRepository } from '../data/repository';
import { createManualFast } from '../domain/timer';
import { AppData } from '../domain/types';
import { lightTokens } from '../theme/tokens';

// Isolated handler tests, not native rendering tests. Hooks are driven explicitly;
// navigation, authentication and persistence never contact production services.
jest.mock('react', () => ({
  ...jest.requireActual<typeof import('react')>('react'),
  useState: jest.fn(), useRef: jest.fn(), useEffect: jest.fn(),
  useMemo: (callback: () => unknown) => callback(),
  useCallback: (callback: unknown) => callback,
}));
jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', TextInput: 'TextInput', Pressable: 'Pressable', ScrollView: 'ScrollView',
  Platform: { OS: 'web' }, StyleSheet: { create: (styles: unknown) => styles },
}));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: 'SafeAreaView' }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn() } }));
jest.mock('@/components/useColorScheme', () => ({ useColorScheme: () => 'light' }), { virtual: true });
jest.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
jest.mock('../data/cloudRepository', () => ({ createCloudRepository: jest.fn() }));
jest.mock('../services/backup', () => ({}));
jest.mock('../services/notifications', () => ({}));
jest.mock('../services/feedback', () => ({}));
jest.mock('../components/TimerRing', () => ({ TimerRing: 'TimerRing' }));
jest.mock('../context/AppContext', () => ({
  ...jest.requireActual<typeof import('../context/AppContext')>('../context/AppContext'),
  useApp: jest.fn(),
}));
jest.mock('../data/repository', () => ({ getAppRepository: jest.fn() }));

type Props = { children?: ReactNode; [key: string]: unknown };
let states: unknown[];
let cursor: number;
let refs: { current: unknown }[];
let refCursor: number;
const save = jest.fn<(data: AppData) => Promise<void>>();
const log = jest.fn<(start: number, end: number) => Promise<void>>();
const context = () => ({
  data: DEFAULT_DATA, now: Date.now(), theme: lightTokens, rtl: false,
  t: (key: string) => key, logSpecialOccasion: log,
});

function render(component: () => ReactNode) {
  cursor = 0;
  refCursor = 0;
  return component();
}

function find(node: ReactNode, predicate: (type: unknown, props: Props) => boolean): Props {
  if (isValidElement<Props>(node)) {
    if (predicate(node.type, node.props)) return node.props;
    for (const child of [node.props.children].flat()) {
      const result = find(child, predicate);
      if (Object.keys(result).length) return result;
    }
  }
  return {};
}

function form() {
  return render(SpecialOccasionScreen);
}

function enter(start = '08:00', end = '10:00') {
  const tree = form();
  (find(tree, (type, props) => type === Field && props.accessibilityLabel === 'startTime').onChangeText as (v: string) => void)(start);
  (find(tree, (type, props) => type === Field && props.accessibilityLabel === 'endTime').onChangeText as (v: string) => void)(end);
}

function submit(tree = form()) {
  return (find(tree, (type) => type === Button).onPress as () => Promise<void>)();
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers().setSystemTime(new Date(2026, 11, 20, 15));
  states = [];
  refs = [];
  jest.mocked(useState).mockImplementation(((initial: unknown) => {
    const index = cursor++;
    if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
    return [states[index], (value: unknown) => { states[index] = value; }];
  }) as typeof useState);
  jest.mocked(useRef).mockImplementation(((initial: unknown) => {
    const index = refCursor++;
    return refs[index] ?? (refs[index] = { current: initial });
  }) as typeof useRef);
  jest.mocked(useApp).mockReturnValue(context() as unknown as ReturnType<typeof useApp>);
  jest.mocked(getAppRepository).mockReturnValue({ save, load: jest.fn(), reset: jest.fn() } as ReturnType<typeof getAppRepository>);
  save.mockResolvedValue(undefined);
  log.mockResolvedValue(undefined);
});

afterEach(() => { jest.useRealTimers(); });

it('attaches navigation to the visible Today button, through the actual shared Button', () => {
  const props = find(render(TodayScreen), (type, props) => type === Button && props.children === 'logSpecial');
  const pressable = Button(props as Parameters<typeof Button>[0]);
  (pressable.props.onPress as () => void)();
  expect(router.push).toHaveBeenCalledWith('/specialOccasion');
});

it('blocks invalid times without saving or navigating', async () => {
  enter('10:00', '08:00');
  await submit();
  expect(log).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
  expect(states[2]).toBe('specialTimesHelp');
  expect(find(form(), (_type, props) => props.children === 'specialTimesHelp').children).toBe('specialTimesHelp');
});

it('saves exact timestamps and opens History only after persistence succeeds', async () => {
  enter();
  let complete!: () => void;
  log.mockImplementationOnce(() => new Promise<void>((resolve) => { complete = resolve; }));
  const tree = form();
  const pending = submit(tree);
  await submit(tree); // Rapid second tap, before a re-render.
  expect(log).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith(new Date(2026, 11, 20, 8).getTime(), new Date(2026, 11, 20, 10).getTime());
  expect(find(form(), (type) => type === Button).disabled).toBe(true);
  expect(router.replace).not.toHaveBeenCalled();
  complete();
  await pending;
  expect(router.replace).toHaveBeenCalledWith('/history');
});

it('keeps inputs on a failed save, shows an error and permits retry', async () => {
  enter();
  log.mockRejectedValueOnce(new Error('offline'));
  await submit();
  const tree = form();
  expect(find(tree, (_type, props) => props.children === 'specialSaveError').children).toBe('specialSaveError');
  expect(find(tree, (type, props) => type === Field && props.accessibilityLabel === 'startTime').value).toBe('08:00');
  expect(find(tree, (type) => type === Button).disabled).toBe(false);
  expect(router.replace).not.toHaveBeenCalled();
  await submit();
  expect(router.replace).toHaveBeenCalledWith('/history');
});

function provider() {
  const element = render(() => AppProvider({ children: null }));
  if (!isValidElement<{ value: ReturnType<typeof useApp> }>(element)) throw new Error('Missing provider');
  return element.props.value;
}

it('persists history without altering the active timer or plan and deduplicates repeated logs', async () => {
  const initial = { ...DEFAULT_DATA, timerState: 'fasting' as const, activeFast: {
    sessionId: 'active', planId: '16-8' as const, startedAt: Date.now(), targetDurationMs: 57_600_000,
  } };
  states[0] = initial;
  const start = new Date(2026, 11, 20, 8).getTime();
  const end = new Date(2026, 11, 20, 10).getTime();
  await provider().logSpecialOccasion(start, end);
  expect(save).toHaveBeenCalledWith({ ...initial, history: [createManualFast(start, end)] });
  expect(provider().data.activeFast).toBe(initial.activeFast);
  expect(provider().data.selectedPlanId).toBe(initial.selectedPlanId);
  await provider().logSpecialOccasion(start, end);
  expect(provider().data.history).toHaveLength(1);
});

it('does not add a phantom History entry if persistence fails', async () => {
  save.mockRejectedValueOnce(new Error('offline'));
  const initial = provider().data;
  await expect(provider().logSpecialOccasion(Date.now() - 7_200_000, Date.now() - 3_600_000)).rejects.toThrow('offline');
  expect(provider().data).toBe(initial);
});
