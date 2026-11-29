import { useState } from 'react';
import {
  guessFieldForHeader,
  IMPORT_FIELD_LABELS,
  type ImportField,
  type ParsedCsv,
} from '../../../utils/vocabularyImport';

const FIELD_OPTIONS: ImportField[] = [
  'targetTerm',
  'nativeTerm',
  'transliteration',
  'partOfSpeech',
  'categories',
  'notes',
  'exampleSentence',
  'exampleTranslation',
  'ignore',
];

export function ImportMappingStep({
  csv,
  onBack,
  onContinue,
}: {
  csv: ParsedCsv;
  onBack: () => void;
  onContinue: (mapping: Record<string, ImportField>) => void;
}) {
  const [mapping, setMapping] = useState<Record<string, ImportField>>(() => {
    const initial: Record<string, ImportField> = {};
    for (const header of csv.headers) {
      initial[header] = guessFieldForHeader(header);
    }
    return initial;
  });

  const hasTargetTerm = Object.values(mapping).includes('targetTerm');
  const hasNativeTerm = Object.values(mapping).includes('nativeTerm');
  const canContinue = hasTargetTerm && hasNativeTerm;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-neutral-900">
        Map your columns
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        Tell us which column is which. We've made a best guess below — adjust
        anything that's wrong.
      </p>

      <div className="mt-6 space-y-3">
        {csv.headers.map((header) => (
          <div
            key={header}
            className="flex items-center gap-4 rounded-md border border-neutral-200 p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-neutral-900">
                {header}
              </p>
              <p className="mt-0.5 truncate text-xs text-neutral-500">
                e.g. "{csv.rows[0]?.[header] || '—'}"
              </p>
            </div>
            <select
              value={mapping[header]}
              onChange={(e) =>
                setMapping((current) => ({
                  ...current,
                  [header]: e.target.value as ImportField,
                }))
              }
              className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            >
              {FIELD_OPTIONS.map((field) => (
                <option key={field} value={field}>
                  {IMPORT_FIELD_LABELS[field]}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {!canContinue && (
        <p className="mt-4 text-sm text-red-600">
          At least one column must be mapped to "Word or phrase" and one to
          "Translation" to continue.
        </p>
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
          disabled={!canContinue}
          onClick={() => onContinue(mapping)}
          className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          Continue to preview
        </button>
      </div>
    </div>
  );
}
