import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import {
  ApiError,
  createLanguageEnrollment,
  getLanguages,
  type Language,
} from '../services/api';
import { getLanguageDisplayName } from '../utils/languageDisplayName';

/**
 * "Add a language" control for the sidebar. Lists the languages the learner isn't studying yet
 * (never their native language), enrolls them in the chosen one, and switches to it.
 */
export function AddLanguage() {
  const { enrollments, nativeLanguage, setCurrentEnrollmentId, refresh } =
    useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [languages, setLanguages] = useState<Language[] | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enrolledIds = new Set(enrollments.map((e) => e.languageId));
  const available = (languages ?? [])
    .filter(
      (language) =>
        !enrolledIds.has(language.id) && language.id !== nativeLanguage?.id,
    )
    .map((language) => ({
      id: language.id,
      label: getLanguageDisplayName(language.code),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const open = () => {
    setIsOpen(true);
    setError(null);
    if (languages === null) {
      getLanguages()
        .then(setLanguages)
        .catch(() => setError('Could not load languages. Please try again.'));
    }
  };

  const close = () => {
    setIsOpen(false);
    setSelectedId('');
    setError(null);
  };

  const add = async () => {
    if (!selectedId) return;
    setIsSaving(true);
    setError(null);
    try {
      const created = await createLanguageEnrollment({
        languageId: selectedId,
      });
      await refresh();
      setCurrentEnrollmentId(created.id);
      close();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={open}
        className="mt-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-brand hover:bg-neutral-100"
      >
        <span aria-hidden="true">+</span>
        Add a language
      </button>
    );
  }

  return (
    <div className="mt-2 space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
      <label
        htmlFor="add-language"
        className="block text-xs font-medium text-neutral-500"
      >
        Language to learn
      </label>
      <select
        id="add-language"
        value={selectedId}
        onChange={(event) => setSelectedId(event.target.value)}
        disabled={languages === null || isSaving}
        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
      >
        <option value="">
          {languages === null ? 'Loading...' : 'Select a language'}
        </option>
        {available.map((language) => (
          <option key={language.id} value={language.id}>
            {language.label}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={add}
          disabled={!selectedId || isSaving}
          className="flex-1 rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {isSaving ? 'Adding...' : 'Add'}
        </button>
        <button
          type="button"
          onClick={close}
          disabled={isSaving}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
