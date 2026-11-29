import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import {
  ApiError,
  createPracticeSession,
  getCategories,
  type Category,
  type DirectionSetting,
  type ExerciseType,
  type PartOfSpeech,
  type VocabularyCounts,
} from '../../../services/api';
import { getLanguageDisplayName } from '../../../utils/languageDisplayName';
import {
  formatPartOfSpeech,
  PARTS_OF_SPEECH,
} from '../../../utils/partOfSpeech';
import {
  PRACTICE_CHOICES,
  rememberSession,
  SESSION_SIZES,
  wordsAvailable,
} from '../practiceOptions';

const selectClass =
  'mt-3 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand';

function Segment<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; description?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-neutral-900">
        {label}
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-flow-col sm:auto-cols-fr">
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`min-h-12 rounded-xl border px-4 py-2 text-left text-sm transition-colors ${
              option.value === value
                ? 'border-brand bg-brand/5 ring-1 ring-brand'
                : 'border-neutral-300 bg-white hover:bg-neutral-50'
            }`}
          >
            <span className="block font-medium text-neutral-900">
              {option.label}
            </span>
            {option.description && (
              <span className="block text-xs text-neutral-500">
                {option.description}
              </span>
            )}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function StartPracticeForm({
  counts,
}: {
  counts: VocabularyCounts | null;
}) {
  const { currentEnrollment, nativeLanguage } = useAuth();
  const navigate = useNavigate();

  const [choiceKey, setChoiceKey] = useState('ALL');
  const [categoryId, setCategoryId] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech | ''>('');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [direction, setDirection] = useState<DirectionSetting>('BOTH');
  // 'MIX' leaves the choice of question type to the app.
  const [kind, setKind] = useState<'MIX' | ExerciseType>('MIX');
  const [categories, setCategories] = useState<Category[]>([]);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enrollmentId = currentEnrollment?.id;
  useEffect(() => {
    if (!enrollmentId) return;
    getCategories({ languageEnrollmentId: enrollmentId })
      .then((all) => setCategories(all.filter((c) => (c.itemCount ?? 0) > 0)))
      .catch(() => setCategories([]));
  }, [enrollmentId]);

  const choice = PRACTICE_CHOICES.find((c) => c.key === choiceKey)!;
  const targetName = currentEnrollment
    ? getLanguageDisplayName(currentEnrollment.language.code)
    : 'Target language';
  const nativeName = nativeLanguage
    ? getLanguageDisplayName(nativeLanguage.code)
    : 'Your language';

  const missingPick =
    (choice.needs === 'category' && !categoryId) ||
    (choice.needs === 'partOfSpeech' && !partOfSpeech);
  const hasNoWords = counts !== null && counts.total === 0;

  const start = async () => {
    if (!currentEnrollment || missingPick) return;
    setError(null);
    setIsStarting(true);
    try {
      const session = await createPracticeSession({
        languageEnrollmentId: currentEnrollment.id,
        requestType: choice.requestType,
        categoryId: choice.needs === 'category' ? categoryId : undefined,
        partOfSpeech:
          choice.needs === 'partOfSpeech' && partOfSpeech
            ? partOfSpeech
            : undefined,
        questionCount,
        direction,
        questionTypes: kind === 'MIX' ? undefined : [kind],
      });
      rememberSession(session.id);
      navigate(`/practice/session/${session.id}`);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Something went wrong. Please try again.',
      );
      setIsStarting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-neutral-900">
        Start a practice session
      </h2>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold text-neutral-900">
          What do you want to practice?
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {PRACTICE_CHOICES.map((option) => {
            const available = wordsAvailable(option, counts);
            const isEmpty = available === 0;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={option.key === choiceKey}
                disabled={isEmpty}
                onClick={() => setChoiceKey(option.key)}
                className={`min-h-14 rounded-xl border px-4 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  option.key === choiceKey
                    ? 'border-brand bg-brand/5 ring-1 ring-brand'
                    : 'border-neutral-300 bg-white hover:bg-neutral-50'
                }`}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-neutral-900">
                    {option.label}
                  </span>
                  {available !== null && (
                    <span className="text-xs text-neutral-500">
                      {available}
                    </span>
                  )}
                </span>
                <span className="block text-xs text-neutral-500">
                  {isEmpty ? 'No words right now.' : option.description}
                </span>
              </button>
            );
          })}
        </div>

        {choice.needs === 'category' && (
          <select
            aria-label="Category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={selectClass}
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name} ({category.itemCount})
              </option>
            ))}
          </select>
        )}
        {choice.needs === 'partOfSpeech' && (
          <select
            aria-label="Part of speech"
            value={partOfSpeech}
            onChange={(event) =>
              setPartOfSpeech(event.target.value as PartOfSpeech | '')
            }
            className={selectClass}
          >
            <option value="">Choose a part of speech</option>
            {PARTS_OF_SPEECH.map((pos) => (
              <option key={pos} value={pos}>
                {formatPartOfSpeech(pos)}
              </option>
            ))}
          </select>
        )}
      </fieldset>

      <div className="mt-6">
        <Segment
          label="How many questions?"
          value={questionCount}
          onChange={setQuestionCount}
          options={SESSION_SIZES.map((size) => ({
            value: size,
            label: String(size),
          }))}
        />
      </div>

      <div className="mt-6">
        <Segment<DirectionSetting>
          label="Which way?"
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'BOTH', label: 'Mix both', description: 'Recommended' },
            {
              value: 'WORD_TO_MEANING',
              label: `${targetName} → ${nativeName}`,
              description: 'See the word, give the meaning',
            },
            {
              value: 'MEANING_TO_WORD',
              label: `${nativeName} → ${targetName}`,
              description: 'See the meaning, give the word',
            },
          ]}
        />
      </div>

      <div className="mt-6">
        <Segment<'MIX' | ExerciseType>
          label="What kind of questions?"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'MIX', label: 'A mix', description: 'Recommended' },
            {
              value: 'FLASHCARD',
              label: 'Flashcards',
              description: 'Flip and swipe',
            },
            {
              value: 'MULTIPLE_CHOICE',
              label: 'Multiple choice',
              description: 'Pick the answer',
            },
            {
              value: 'TRANSLATION',
              label: 'Typing',
              description: 'Type the answer',
            },
            {
              value: 'MATCHING',
              label: 'Matching',
              description: 'Connect the pairs',
            },
          ]}
        />
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={start}
        disabled={isStarting || missingPick || hasNoWords || !currentEnrollment}
        className="mt-6 w-full rounded-md bg-brand px-5 py-3 text-base font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60 sm:w-auto"
      >
        {isStarting ? 'Starting...' : 'Start practice'}
      </button>
    </div>
  );
}
