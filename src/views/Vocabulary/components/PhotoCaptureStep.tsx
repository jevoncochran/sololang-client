import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  ApiError,
  importVocabularyFromPhoto,
  type PhotoImportResult,
} from '../../../services/api';
import { preparePhoto, PhotoReadError } from '../../../utils/preparePhoto';

type Status = 'idle' | 'preparing' | 'reading';

// Phones and tablets can open the camera directly. On a computer the same control would just
// open the file picker twice over, so only show it where there is a touch screen.
const hasTouchScreen =
  typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;

export function PhotoCaptureStep({
  languageEnrollmentId,
  targetLanguageName,
  nativeLanguageName,
  onRead,
}: {
  languageEnrollmentId: string;
  targetLanguageName: string;
  nativeLanguageName: string | null;
  onRead: (result: PhotoImportResult) => void;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  // The shrunk photo, kept in memory only so a failed attempt can be retried without picking
  // it again. It is never saved anywhere.
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const photoUrlRef = useRef<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const libraryInputRef = useRef<HTMLInputElement>(null);

  // Swaps the photo being shown and frees the browser memory held by the previous preview.
  const replacePhoto = (file: File | null) => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
    }
    const url = file ? URL.createObjectURL(file) : null;
    photoUrlRef.current = url;
    setPhoto(file && url ? { file, url } : null);
  };

  useEffect(
    () => () => {
      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
      }
    },
    [],
  );

  const isBusy = status !== 'idle';

  const readPhoto = async (prepared: File) => {
    setError(null);
    setStatus('reading');
    try {
      const result = await importVocabularyFromPhoto({
        languageEnrollmentId,
        image: prepared,
      });
      onRead(result);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Could not reach the server. Check your connection and try again.',
      );
      setStatus('idle');
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so choosing the same file again still triggers a change.
    event.target.value = '';
    if (!file) {
      return;
    }

    setError(null);
    replacePhoto(null);
    setStatus('preparing');
    let prepared: File;
    try {
      prepared = await preparePhoto(file);
    } catch (caught) {
      setError(
        caught instanceof PhotoReadError
          ? caught.message
          : "We couldn't read that file as a photo.",
      );
      setStatus('idle');
      return;
    }
    replacePhoto(prepared);
    await readPhoto(prepared);
  };

  const languagePair = nativeLanguageName
    ? `${targetLanguageName} words with their ${nativeLanguageName} meanings`
    : `${targetLanguageName} words with their meanings`;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
      <h2 className="text-lg font-semibold text-neutral-900">
        Photograph your word list
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        Take or upload a picture of a page with {languagePair}. You'll review
        everything we find before anything is added.
      </p>

      {photo && (
        <img
          src={photo.url}
          alt="Your photo"
          className="mx-auto mt-6 max-h-64 rounded-md border border-neutral-200 object-contain"
        />
      )}

      <div role="status" aria-live="polite" className="mt-6">
        {isBusy ? (
          <div className="flex flex-col items-center gap-2">
            <Spinner />
            <p className="text-sm font-medium text-neutral-900">
              {status === 'preparing'
                ? 'Preparing your photo...'
                : 'Reading your photo...'}
            </p>
            {status === 'reading' && (
              <p className="text-sm text-neutral-500">
                This can take up to a minute. Please keep this page open.
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {hasTouchScreen && (
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
              >
                Take a photo
              </button>
            )}
            <button
              type="button"
              onClick={() => libraryInputRef.current?.click()}
              className={
                hasTouchScreen
                  ? 'rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50'
                  : 'rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark'
              }
            >
              {hasTouchScreen ? 'Choose from library' : 'Choose a photo'}
            </button>
            {error && photo && (
              <button
                type="button"
                onClick={() => readPhoto(photo.file)}
                className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
              >
                Try again
              </button>
            )}
          </div>
        )}
      </div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={libraryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <ul className="mx-auto mt-8 max-w-md space-y-1 text-left text-xs text-neutral-500">
        <li>For the best results, lay the page flat in good light.</li>
        <li>Fill the frame with the list, and keep the text upright.</li>
        <li>
          SoloLang doesn't keep your photo. It's shrunk on your device, sent to
          an AI service to be read, then discarded.
        </li>
      </ul>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-6 w-6 animate-spin text-brand"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-25"
      />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
