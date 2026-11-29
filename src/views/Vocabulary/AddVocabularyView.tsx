import { useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../context/useAuth';
import {
  ApiError,
  createVocabularyItem,
  getCategories,
  type Category,
  type PartOfSpeech,
} from '../../services/api';
import { getLanguageDisplayName } from '../../utils/languageDisplayName';
import { formatPartOfSpeech, PARTS_OF_SPEECH } from '../../utils/partOfSpeech';

const addVocabularySchema = z.object({
  targetTerm: z.string().min(1, 'This field is required'),
  nativeTerm: z.string().min(1, 'Translation is required'),
  partOfSpeech: z.enum(PARTS_OF_SPEECH as [PartOfSpeech, ...PartOfSpeech[]], {
    message: 'Select a part of speech',
  }),
  transliteration: z.string().optional(),
  exampleSentence: z.string().optional(),
  exampleTranslation: z.string().optional(),
  notes: z.string().optional(),
});

type AddVocabularyFormValues = z.infer<typeof addVocabularySchema>;

export function AddVocabularyView() {
  const navigate = useNavigate();
  const { currentEnrollment, nativeLanguage } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [addAnother, setAddAnother] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddVocabularyFormValues>({
    resolver: zodResolver(addVocabularySchema),
  });

  const values = watch();

  const toggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  };

  const onSubmit = async (formValues: AddVocabularyFormValues) => {
    if (!currentEnrollment) {
      return;
    }
    setSubmitError(null);
    try {
      await createVocabularyItem({
        languageEnrollmentId: currentEnrollment.id,
        ...formValues,
        categoryIds: selectedCategoryIds,
      });

      if (addAnother) {
        reset();
        setSelectedCategoryIds([]);
      } else {
        navigate('/vocabulary');
      }
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    }
  };

  const handleFormKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  const languageName = currentEnrollment
    ? getLanguageDisplayName(currentEnrollment.language.code)
    : 'target language';
  const nativeLanguageName = nativeLanguage
    ? getLanguageDisplayName(nativeLanguage.code)
    : 'your language';
  const selectedCategories = categories.filter((category) =>
    selectedCategoryIds.includes(category.id),
  );

  return (
    <div>
      <Link
        to="/vocabulary"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
      >
        <BackArrowIcon />
        Back to vocabulary
      </Link>

      <h1 className="mt-4 text-2xl font-semibold text-neutral-900">
        Add a New Word or Phrase
      </h1>
      <p className="mt-1 text-neutral-500">
        Add a single vocabulary item manually.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={handleFormKeyDown}
          className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6"
          noValidate
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="nativeTerm"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Translation
              </label>
              <input
                id="nativeTerm"
                type="text"
                className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                {...register('nativeTerm')}
              />
              {errors.nativeTerm && (
                <p className="mt-1.5 text-sm text-red-600">
                  {errors.nativeTerm.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="targetTerm"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                {languageName} word or phrase
              </label>
              <input
                id="targetTerm"
                type="text"
                className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                {...register('targetTerm')}
              />
              {errors.targetTerm && (
                <p className="mt-1.5 text-sm text-red-600">
                  {errors.targetTerm.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="transliteration"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Transliteration (optional)
              </label>
              <input
                id="transliteration"
                type="text"
                placeholder="e.g. kitaab"
                className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                {...register('transliteration')}
              />
            </div>
            <div>
              <label
                htmlFor="partOfSpeech"
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Part of speech
              </label>
              <select
                id="partOfSpeech"
                defaultValue=""
                className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
                {...register('partOfSpeech')}
              >
                <option value="" disabled>
                  Select part of speech
                </option>
                {PARTS_OF_SPEECH.map((pos) => (
                  <option key={pos} value={pos}>
                    {formatPartOfSpeech(pos)}
                  </option>
                ))}
              </select>
              {errors.partOfSpeech && (
                <p className="mt-1.5 text-sm text-red-600">
                  {errors.partOfSpeech.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-neutral-700">
              Categories
            </span>
            <div className="flex flex-wrap gap-2 rounded-md border border-neutral-300 p-2.5">
              {categories.length === 0 && (
                <span className="text-sm text-neutral-400">
                  No categories yet
                </span>
              )}
              {categories.map((category) => {
                const isSelected = selectedCategoryIds.includes(category.id);
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-brand bg-brand/10 text-brand'
                        : 'border-neutral-300 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="exampleSentence"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Example sentence (optional)
            </label>
            <textarea
              id="exampleSentence"
              rows={3}
              placeholder={`Write an example sentence in ${languageName}...`}
              className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              {...register('exampleSentence')}
            />
          </div>

          <div>
            <label
              htmlFor="exampleTranslation"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Example translation (optional)
            </label>
            <textarea
              id="exampleTranslation"
              rows={3}
              placeholder={`Translate the example sentence into ${nativeLanguageName}...`}
              className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              {...register('exampleTranslation')}
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-1.5 block text-sm font-medium text-neutral-700"
            >
              Notes (optional)
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Add any notes, tips, or context..."
              className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              {...register('notes')}
            />
          </div>

          {submitError && <p className="text-sm text-red-600">{submitError}</p>}

          <div className="flex items-center justify-between border-t border-neutral-200 pt-4">
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={addAnother}
                onChange={(e) => setAddAnother(e.target.checked)}
                className="rounded border-neutral-300"
              />
              Add another item after saving
            </label>

            <div className="flex gap-3">
              <Link
                to="/vocabulary"
                className="rounded-md px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
              >
                Save vocabulary
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-neutral-900">Preview</h3>
            <p className="mt-1 text-xs text-neutral-500">
              This is how your vocabulary item will appear in your list.
            </p>
            <div className="mt-4 rounded-lg border border-neutral-200 p-4">
              <p
                className="text-lg font-semibold text-neutral-900"
                dir={currentEnrollment?.language.isRtl ? 'rtl' : 'ltr'}
              >
                {values.targetTerm || '—'}
              </p>
              {values.transliteration && (
                <p className="text-brand">{values.transliteration}</p>
              )}
              <p className="mt-1 text-neutral-600">
                {values.nativeTerm || '—'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {values.partOfSpeech && (
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                    {formatPartOfSpeech(values.partOfSpeech)}
                  </span>
                )}
                {selectedCategories.map((category) => (
                  <span
                    key={category.id}
                    className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand"
                  >
                    {category.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-neutral-900">Tips</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-neutral-600">
              <li>
                Add example sentences to remember how the word is used in
                context.
              </li>
              <li>Use categories to keep your vocabulary organized.</li>
              <li>You can always edit or reorganize later.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-neutral-900">
              Keyboard tips
            </h3>
            <dl className="mt-2 space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <dt>
                  <kbd className="rounded border border-neutral-300 bg-neutral-50 px-1.5 py-0.5 text-xs">
                    Tab
                  </kbd>
                </dt>
                <dd className="text-neutral-500">Move to next field</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>
                  <kbd className="rounded border border-neutral-300 bg-neutral-50 px-1.5 py-0.5 text-xs">
                    ⌘ + Enter
                  </kbd>
                </dt>
                <dd className="text-neutral-500">Save vocabulary</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

function BackArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M19 12H5M12 19l-7-7 7-7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
