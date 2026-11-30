import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import type { BulkCreateResult, PhotoImportResult } from '../../services/api';
import { getLanguageDisplayName } from '../../utils/languageDisplayName';
import { PhotoCaptureStep } from './components/PhotoCaptureStep';
import { PhotoReviewStep } from './components/PhotoReviewStep';

// Keyed by the active language, so switching language starts a fresh import instead of saving
// a half-reviewed photo into the wrong language.
export function PhotoImportView() {
  const { currentEnrollment } = useAuth();
  return <PhotoImport key={currentEnrollment?.id ?? 'none'} />;
}

function PhotoImport() {
  const { currentEnrollment, nativeLanguage } = useAuth();
  const [result, setResult] = useState<PhotoImportResult | null>(null);
  const [saved, setSaved] = useState<BulkCreateResult | null>(null);

  const startOver = () => {
    setResult(null);
    setSaved(null);
  };

  const targetLanguageName = currentEnrollment
    ? getLanguageDisplayName(currentEnrollment.language.code)
    : '';
  const nativeLanguageName = nativeLanguage
    ? getLanguageDisplayName(nativeLanguage.code)
    : null;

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
        Import from Photo
      </h1>
      <p className="mt-1 text-neutral-500">
        Add words by taking or uploading a picture of a vocabulary list.
      </p>

      <div className="mt-6 max-w-3xl">
        {!currentEnrollment && (
          <p className="text-sm text-neutral-500">
            Choose a language to study first.
          </p>
        )}

        {currentEnrollment && !result && (
          <PhotoCaptureStep
            languageEnrollmentId={currentEnrollment.id}
            targetLanguageName={targetLanguageName}
            nativeLanguageName={nativeLanguageName}
            onRead={setResult}
          />
        )}

        {currentEnrollment && result && !saved && (
          <PhotoReviewStep
            result={result}
            languageEnrollmentId={currentEnrollment.id}
            targetLanguageName={targetLanguageName}
            nativeLanguageName={nativeLanguageName ?? 'Meaning'}
            targetLanguageCode={currentEnrollment.language.code}
            nativeLanguageCode={nativeLanguage?.code ?? ''}
            onSaved={setSaved}
            onStartOver={startOver}
          />
        )}

        {saved && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-neutral-900">
              Words added
            </h2>
            <p className="mt-2 text-neutral-600">
              {saved.created} word{saved.created === 1 ? '' : 's'} added to your
              vocabulary.
            </p>
            {saved.skipped > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {saved.skipped} entr{saved.skipped === 1 ? 'y' : 'ies'} could
                not be added.
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/vocabulary"
                className="rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
              >
                Back to vocabulary
              </Link>
              <button
                type="button"
                onClick={startOver}
                className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Add another photo
              </button>
            </div>
          </div>
        )}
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
