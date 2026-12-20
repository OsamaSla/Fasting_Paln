import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Web app config for the dedicated daywell-fasting Firebase project.
// These are public client keys (safe to embed); access control is enforced by Firebase Auth.
export const firebaseConfig = {
  apiKey: 'AIzaSyAoo9SzN8097tMo6OG4oFTmHe_Arhdi8Do',
  authDomain: 'daywell-fasting.firebaseapp.com',
  projectId: 'daywell-fasting',
  storageBucket: 'daywell-fasting.firebasestorage.app',
  messagingSenderId: '1053904984872',
  appId: '1:1053904984872:web:fef38b8845b2b92a8c8e1d',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
