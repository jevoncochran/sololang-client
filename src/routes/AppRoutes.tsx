import { Navigate, Route, Routes } from 'react-router-dom';
import { RegisterView } from '../views/Register';
import { LoginView } from '../views/Login';
import { DashboardView } from '../views/Dashboard';
import {
  VocabularyView,
  AddVocabularyView,
  ImportVocabularyView,
  PhotoImportView,
} from '../views/Vocabulary';
import { PracticeSessionView, PracticeView } from '../views/Practice';
import { DashboardLayout } from '../components/DashboardLayout';
import { RequireAuth } from './RequireAuth';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/register" element={<RegisterView />} />
      <Route path="/login" element={<LoginView />} />

      <Route
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route path="/dashboard" element={<DashboardView />} />
        <Route path="/vocabulary" element={<VocabularyView />} />
        <Route path="/vocabulary/add" element={<AddVocabularyView />} />
        <Route path="/vocabulary/import" element={<ImportVocabularyView />} />
        <Route path="/vocabulary/photo" element={<PhotoImportView />} />
        <Route path="/practice" element={<PracticeView />} />
      </Route>

      {/* A session is full screen, with no sidebar. */}
      <Route
        path="/practice/session/:id"
        element={
          <RequireAuth>
            <PracticeSessionView />
          </RequireAuth>
        }
      />

      <Route path="/" element={<Navigate to="/register" replace />} />
    </Routes>
  );
}
