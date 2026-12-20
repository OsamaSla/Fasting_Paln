import { beforeEach, expect, it, jest } from '@jest/globals';
import { getDoc, setDoc } from 'firebase/firestore';
import { createCloudRepository } from '../data/cloudRepository';
import { DEFAULT_DATA } from '../data/defaults';

// Real SDK path validation, mocked I/O: no account or network access.
jest.mock('../services/firebase', () => {
  const { initializeApp } = jest.requireActual<typeof import('firebase/app')>('firebase/app');
  const { getFirestore } = jest.requireActual<typeof import('firebase/firestore')>('firebase/firestore');
  return { db: getFirestore(initializeApp({ projectId: 'daywell-offline-test' }, 'repository-test')) };
});
jest.mock('firebase/firestore', () => ({
  ...jest.requireActual<typeof import('firebase/firestore')>('firebase/firestore'),
  getDoc: jest.fn(),
  setDoc: jest.fn<() => Promise<void>>(),
}));

beforeEach(() => { jest.clearAllMocks(); });

it('constructs a valid document reference matching the existing owner rule', async () => {
  const repo = createCloudRepository('test-user');
  await repo.save(DEFAULT_DATA);
  const [ref, data] = jest.mocked(setDoc).mock.calls[0];
  expect(ref.path).toBe('users/test-user');
  expect(data).toBe(DEFAULT_DATA);
});

it('loads account history from the same user document', async () => {
  const stored = { ...DEFAULT_DATA, onboardingComplete: true };
  jest.mocked(getDoc).mockResolvedValue({ exists: () => true, data: () => stored } as never);
  expect(await createCloudRepository('test-user').load()).toBe(stored);
  expect(jest.mocked(getDoc).mock.calls[0][0].path).toBe('users/test-user');
});

it('returns defaults for an account without a document', async () => {
  jest.mocked(getDoc).mockResolvedValue({ exists: () => false } as never);
  expect(await createCloudRepository('new-user').load()).toBe(DEFAULT_DATA);
});

it('propagates persistence errors so the form can offer a retry', async () => {
  jest.mocked(setDoc).mockRejectedValueOnce(new Error('offline'));
  await expect(createCloudRepository('test-user').save(DEFAULT_DATA)).rejects.toThrow('offline');
});
