import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  auth,
  signInWithGoogle as firebaseSignIn,
  logOutUser,
  onAuthStateChanged,
  type User,
} from '../services/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<User>;
  signOutUser: () => Promise<void>;
  isSyncing: boolean;
  setIsSyncing: (val: boolean) => void;
  lastSyncTime: string | null;
  setLastSyncTime: (val: string | null) => void;
  syncError: string | null;
  setSyncError: (val: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        setSyncError(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSignInWithGoogle = async () => {
    try {
      setSyncError(null);
      const loggedUser = await firebaseSignIn();
      setUser(loggedUser);
      return loggedUser;
    } catch (err: any) {
      setSyncError(err.message || 'Erro ao realizar login.');
      throw err;
    }
  };

  const handleSignOut = async () => {
    try {
      await logOutUser();
      setUser(null);
      setLastSyncTime(null);
      setSyncError(null);
    } catch (err: any) {
      setSyncError(err.message || 'Erro ao desconectar.');
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithGoogle: handleSignInWithGoogle,
        signOutUser: handleSignOut,
        isSyncing,
        setIsSyncing,
        lastSyncTime,
        setLastSyncTime,
        syncError,
        setSyncError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
