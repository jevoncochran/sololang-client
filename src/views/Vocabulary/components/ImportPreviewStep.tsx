import { useState } from 'react';
import {
  ApiError,
  bulkCreateVocabularyItems,
  type BulkCreateResult,
} from '../../../services/api';
import { formatPartOfSpeech } from '../../../utils/partOfSpeech';
import type { MappedVocabularyRow } from '../../../utils/vocabularyImport';

const PREVIEW_LIMIT = 50;

export function ImportPreviewStep({
  rows,
  languageEnrollmentId,
  onBack,
  onImported,
}: {
  rows: MappedVocabularyRow[];
  languageEnrollmentId: string;
  onBack: () => void;
  onImported: (result: BulkCreateResult) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validRows = rows.filter((row) => row.isValid);
  const invalidCount = rows.length - validRows.length;

  const handleImport = async () => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const result = await bulkCreateVocabularyItems({
        languageEnrollmentId,
        items: validRows.map((row) => ({
          targetTerm: row.targetTerm,
          nativeTerm: row.nativeTerm,
          partOfSpeech: row.partOfSpeech,
          transliteration: row.transliteration,
          notes: row.notes,
          exampleSentence: row.exampleSentence,
          exampleTranslation: row.exampleTranslation,
          source: 'IMPORT',
          categoryNames: row.categoryNames,
        })),
      });
      onImported(result);
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-neutral-900">
        Preview & confirm
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        {validRows.length} row{validRows.length === 1 ? '' : 's'} ready to
        import
        {invalidCount > 0 &&
          `, ${invalidCount} row${invalidCount === 1 ? '' : 's'} will be skipped (missing word/phrase or translation)`}
        .
      </p>

      <div className="mt-4 max-h-96 overflow-auto rounded-md border border-neutral-200">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 border-b border-neutral-200 bg-neutral-50 text-xs font-medium tracking-wide text-neutral-500 uppercase">
            <tr>
              <th className="px-3 py-2">Word/Phrase</th>
              <th className="px-3 py-2">Translation</th>
              <th className="px-3 py-2">Part of Speech</th>
              <th className="px-3 py-2">Categories</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.slice(0, PREVIEW_LIMIT).map((row, index) => (
              <tr key={index} className={row.isValid ? '' : 'bg-red-50'}>
                <td className="px-3 py-2 text-neutral-900">
                  {row.targetTerm || '—'}
                </td>
                <td className="px-3 py-2 text-neutral-700">
                  {row.nativeTerm || '—'}
                </td>
                <td className="px-3 py-2 text-neutral-700">
                  {formatPartOfSpeech(row.partOfSpeech)}
                </td>
                <td className="px-3 py-2 text-neutral-700">
                  {row.categoryNames.join(', ') || '—'}
                </td>
                <td className="px-3 py-2">
                  {row.isValid ? (
                    <span className="text-green-600">Ready</span>
                  ) : (
                    <span className="text-red-600">{row.validationError}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > PREVIEW_LIMIT && (
          <p className="border-t border-neutral-200 px-3 py-2 text-xs text-neutral-500">
            Showing first {PREVIEW_LIMIT} of {rows.length} rows. All valid rows
            will be imported.
          </p>
        )}
      </div>

      {submitError && (
        <p className="mt-4 text-sm text-red-600">{submitError}</p>
      )}

      <div className="mt-6 flex justify-between border-t border-neutral-200 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleImport}
          disabled={isSubmitting || validRows.length === 0}
          className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {isSubmitting
            ? 'Importing...'
            : `Import ${validRows.length} word${validRows.length === 1 ? '' : 's'}`}
        </button>
      </div>
    </div>
  );
}
