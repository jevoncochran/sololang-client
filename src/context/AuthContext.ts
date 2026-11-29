import { createContext } from 'react';
import type { Language, LanguageEnrollment, Me } from '../services/api';

export interface AuthContextValue {
  isLoading: boolean;
  user: Me | null;
  enrollments: LanguageEnrollment[];
  currentEnrollment: LanguageEnrollment | null;
  nativeLanguage: Language | null;
  setCurrentEnrollmentId: (id: string) => void;
  logout: () => void;
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
