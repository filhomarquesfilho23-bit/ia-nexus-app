import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserSyncPayload } from '../types';

// Initialize Firebase App singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore with specific database ID if provided
export const db: Firestore = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Google Auth Provider setup
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

/**
 * Sign in with Google using popup (safe inside Web & Android webviews)
 */
export const signInWithGoogle = async (): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error('Erro ao autenticar com Google no Firebase:', error);
    let friendlyMessage = 'Falha ao conectar com o Google.';
    if (error.code === 'auth/popup-closed-by-user') {
      friendlyMessage = 'A janela de login do Google foi fechada antes de concluir.';
    } else if (error.code === 'auth/cancelled-popup-request') {
      friendlyMessage = 'Solicitação de login cancelada.';
    } else if (error.code === 'auth/popup-blocked') {
      friendlyMessage = 'O navegador bloqueou o pop-up de login. Permita pop-ups para continuar.';
    } else if (error.code === 'auth/network-request-failed') {
      friendlyMessage = 'Erro de conexão de rede ao contatar o Firebase Auth.';
    }
    const customErr = new Error(friendlyMessage);
    (customErr as any).code = error.code;
    throw customErr;
  }
};

/**
 * Sign out current user
 */
export const logOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Erro ao desconectar usuário:', error);
    throw error;
  }
};

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        cleaned[key] = stripUndefinedDeep(val);
      }
    }
    return cleaned as T;
  }
  return value;
}

/**
 * Save user synchronization state to Firestore
 */
export const saveUserSyncData = async (data: UserSyncPayload): Promise<void> => {
  if (!auth.currentUser || auth.currentUser.uid !== data.userId) {
    return;
  }
  try {
    const docRef = doc(db, 'users', data.userId, 'sync', 'data');
    const cleanPayload = stripUndefinedDeep(data);
    await setDoc(docRef, cleanPayload, { merge: true });
  } catch (error) {
    console.error('Erro ao salvar dados de sincronização no Firestore:', error);
    throw error;
  }
};

/**
 * Fetch one-time user sync state
 */
export const fetchUserSyncData = async (userId: string): Promise<UserSyncPayload | null> => {
  try {
    const docRef = doc(db, 'users', userId, 'sync', 'data');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserSyncPayload;
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar dados do Firestore:', error);
    return null;
  }
};

/**
 * Subscribe in real-time to user synchronization state
 */
export const subscribeUserSyncData = (
  userId: string,
  onUpdate: (data: UserSyncPayload | null) => void,
  onError?: (err: Error) => void
) => {
  const docRef = doc(db, 'users', userId, 'sync', 'data');
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as UserSyncPayload);
      } else {
        onUpdate(null);
      }
    },
    (err) => {
      console.warn('Aviso no listener do Firestore:', err);
      if (onError) onError(err);
    }
  );
};

export { onAuthStateChanged };
export type { User };
