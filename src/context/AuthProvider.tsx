import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  getLanguageEnrollments,
  getLanguages,
  getMe,
  type Language,
  type LanguageEnrollment,
  type Me,
} from '../services/api';
import { clearToken, getToken } from '../services/auth-storage';
import { AuthContext } from './AuthContext';

const CURRENT_ENROLLMENT_KEY = 'sololang.currentEnrollmentId';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<Me | null>(null);
  const [enrollments, setEnrollments] = useState<LanguageEnrollment[]>([]);
  const [nativeLanguage, setNativeLanguage] = useState<Language | null>(null);
  const [currentEnrollmentId, setCurrentEnrollmentIdState] = useState<
    string | null
  >(() => localStorage.getItem(CURRENT_ENROLLMENT_KEY));

  const load = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setEnrollments([]);
      setNativeLanguage(null);
      setIsLoading(false);
      return;
    }

    try {
      const [me, myEnrollments, languages] = await Promise.all([
        getMe(),
        getLanguageEnrollments(),
        getLanguages(),
      ]);
      setUser(me);
      setEnrollments(myEnrollments);
      setNativeLanguage(
        languages.find(
          (language) => language.id === me.profile.nativeLanguageId,
        ) ?? null,
      );
    } catch {
      clearToken();
      setUser(null);
      setEnrollments([]);
      setNativeLanguage(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetching the current user on mount, not synchronizing with an external
    // subscription, so the stricter set-state-in-effect rule doesn't apply here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const setCurrentEnrollmentId = (id: string) => {
    localStorage.setItem(CURRENT_ENROLLMENT_KEY, id);
    setCurrentEnrollmentIdState(id);
  };

  const logout = () => {
    clearToken();
    localStorage.removeItem(CURRENT_ENROLLMENT_KEY);
    setUser(null);
    setEnrollments([]);
    setNativeLanguage(null);
    setCurrentEnrollmentIdState(null);
  };

  const currentEnrollment =
    enrollments.find((e) => e.id === currentEnrollmentId) ??
    enrollments[0] ??
    null;

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        user,
        enrollments,
        currentEnrollment,
        nativeLanguage,
        setCurrentEnrollmentId,
        logout,
        refresh: load,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
