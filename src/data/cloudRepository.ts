import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import type { AppData } from '../domain/types';
import { DEFAULT_DATA } from './defaults';
import type { AppRepository } from './repository';

// Firestore-backed repository for a signed-in user. App data is stored at
// users/{uid}, matching the owner-only document rule in firestore.rules.
export function createCloudRepository(uid: string): AppRepository {
  const ref = doc(db, 'users', uid);
  return {
    async load() {
      const snap = await getDoc(ref);
      if (snap.exists()) return snap.data() as AppData;
      return DEFAULT_DATA;
    },
    async save(data: AppData) {
      await setDoc(ref, data);
    },
    async reset() {
      await setDoc(ref, { ...DEFAULT_DATA });
    },
  };
}
