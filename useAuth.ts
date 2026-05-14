import { useState, useEffect, useCallback } from "react";
import { User } from "firebase/auth";
import {
  subscribeToAuth,
  loginWithEmail,
  registerWithEmail,
  logout as firebaseLogout,
  resetPassword,
  isFirebaseConfigured,
} from "../lib/firebase";

export interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isConfigured: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  clearError: () => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isConfigured = isFirebaseConfigured();

  useEffect(() => {
    if (!isConfigured) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = subscribeToAuth((authUser) => {
      setUser(authUser);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [isConfigured]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (email: string, password: string, displayName: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await registerWithEmail(email, password, displayName);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await firebaseLogout();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    setError(null);
    try {
      await resetPassword(email);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      throw new Error(message);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isConfigured,
    error,
    login,
    register,
    logout,
    sendResetEmail,
    clearError,
  };
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const code = (err as { code?: string }).code;
    switch (code) {
      case "auth/invalid-email":
        return "Format email tidak valid";
      case "auth/user-disabled":
        return "Akun ini telah dinonaktifkan";
      case "auth/user-not-found":
        return "Email tidak terdaftar";
      case "auth/wrong-password":
        return "Password salah";
      case "auth/invalid-credential":
        return "Email atau password salah";
      case "auth/email-already-in-use":
        return "Email sudah digunakan";
      case "auth/weak-password":
        return "Password terlalu lemah (minimal 6 karakter)";
      case "auth/operation-not-allowed":
        return "Metode login tidak diizinkan";
      case "auth/too-many-requests":
        return "Terlalu banyak percobaan. Coba lagi nanti";
      default:
        return err.message;
    }
  }
  return "Terjadi kesalahan";
}
