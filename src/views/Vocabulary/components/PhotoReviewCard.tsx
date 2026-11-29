import type { ReactNode } from 'react';
import type { PartOfSpeech } from '../../../services/api';
import {
  formatPartOfSpeech,
  PARTS_OF_SPEECH,
} from '../../../utils/partOfSpeech';
import { normalizeCategoryName } from '../../../utils/categoryName';
import { normalizeTermCase } from '../../../utils/termCase';
import { describeWarnings, type ReviewRow } from '../../../utils/photoImport';

export const CATEGORY_LIST_ID = 'photo-review-categories';

const inputClass =
  'w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand';

// The label wraps its input, so tapping the label focuses the field.
function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-500">
        {label}
      </span>
      {children}
    </label>
  );
}

export function PhotoReviewCard({
  row,
  targetLanguageName,
  nativeLanguageName,
  targetLanguageCode,
  nativeLanguageCode,
  isNewCategory,
  showErrors,
  selectMode,
  selected,
  onSelectChange,
  onChange,
}: {
  row: ReviewRow;
  targetLanguageName: string;
  nativeLanguageName: string;
  targetLanguageCode: string;
  nativeLanguageCode: string;
  isNewCategory: boolean;
  // Only true after a failed save attempt, so empty fields aren't red before the learner acts.
  showErrors: boolean;
  // While choosing entries to change in bulk, the checkbox selects the entry instead of
  // deciding whether it is added.
  selectMode: boolean;
  selected: boolean;
  onSelectChange: (selected: boolean) => void;
  onChange: (patch: Partial<ReviewRow>) => void;
}) {
  const warnings = describeWarnings(row);
  const missingTarget =
    showErrors && row.included && row.targetTerm.trim() === '';
  const missingNative =
    showErrors && row.included && row.nativeTerm.trim() === '';

  return (
    <li
      className={`rounded-xl border p-4 ${
        selectMode && selected
          ? 'border-brand ring-2 ring-brand'
          : 'border-neutral-200'
      } ${row.included ? 'bg-white' : 'bg-neutral-50'}`}
    >
      <div className="flex items-start gap-3">
        {selectMode ? (
          <input
            type="checkbox"
            checked={selected}
            disabled={!row.included}
            onChange={(event) => onSelectChange(event.target.checked)}
            aria-label={
              row.included
                ? `Select ${row.targetTerm || 'this entry'}`
                : `${row.targetTerm || 'This entry'} won't be added`
            }
            className="mt-2 h-4 w-4 shrink-0 accent-brand disabled:opacity-40"
          />
        ) : (
          <input
            type="checkbox"
            checked={row.included}
            onChange={(event) => onChange({ included: event.target.checked })}
            aria-label={`Add ${row.targetTerm || 'this entry'}`}
            className="mt-2 h-4 w-4 shrink-0 accent-brand"
          />
        )}

        <div className="min-w-0 flex-1">
          {row.duplicateOf && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-sm">
              <p className="text-neutral-700">
                <span className="font-medium">Already in your bank:</span>{' '}
                <span dir="auto">{row.duplicateOf.targetTerm}</span>
                {' — '}
                {row.duplicateOf.nativeTerm}
                {row.duplicateOf.categories.length > 0 &&
                  ` (${row.duplicateOf.categories.join(', ')})`}
                {row.included && (
                  <span className="block text-xs text-neutral-500">
                    This will be added as a separate entry.
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => onChange({ included: !row.included })}
                className="shrink-0 rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
              >
                {row.included ? "Don't add" : 'Add anyway'}
              </button>
            </div>
          )}

          <fieldset
            disabled={!row.included}
            className={`min-w-0 ${row.included ? '' : 'opacity-50'}`}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Field label={targetLanguageName}>
                  <input
                    type="text"
                    dir="auto"
                    value={row.targetTerm}
                    onChange={(event) =>
                      onChange({ targetTerm: event.target.value })
                    }
                    onBlur={() =>
                      onChange({
                        targetTerm: normalizeTermCase(row.targetTerm, {
                          languageCode: targetLanguageCode,
                          partOfSpeech: row.partOfSpeech,
                        }),
                      })
                    }
                    className={`${inputClass} text-base ${
                      missingTarget ? 'border-red-400' : ''
                    }`}
                  />
                </Field>
                {missingTarget && (
                  <p className="mt-1 text-xs text-red-600">Required</p>
                )}
              </div>
              <div>
                <Field label={nativeLanguageName}>
                  <input
                    type="text"
                    value={row.nativeTerm}
                    onChange={(event) =>
                      onChange({ nativeTerm: event.target.value })
                    }
                    onBlur={() =>
                      onChange({
                        nativeTerm: normalizeTermCase(row.nativeTerm, {
                          languageCode: nativeLanguageCode,
                          partOfSpeech: row.partOfSpeech,
                        }),
                      })
                    }
                    className={`${inputClass} text-base ${
                      missingNative ? 'border-red-400' : ''
                    }`}
                  />
                </Field>
                {missingNative && (
                  <p className="mt-1 text-xs text-red-600">Required</p>
                )}
              </div>
              <Field label="Part of speech">
                <select
                  value={row.partOfSpeech}
                  onChange={(event) => {
                    // The part of speech decides how a word is capitalized, so a change here
                    // can change how the word and its meaning are shown.
                    const partOfSpeech = event.target.value as PartOfSpeech;
                    onChange({
                      partOfSpeech,
                      targetTerm: normalizeTermCase(row.targetTerm, {
                        languageCode: targetLanguageCode,
                        partOfSpeech,
                      }),
                      nativeTerm: normalizeTermCase(row.nativeTerm, {
                        languageCode: nativeLanguageCode,
                        partOfSpeech,
                      }),
                    });
                  }}
                  className={inputClass}
                >
                  {PARTS_OF_SPEECH.map((pos) => (
                    <option key={pos} value={pos}>
                      {formatPartOfSpeech(pos)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label={
                  <>
                    Category
                    {isNewCategory && (
                      <span className="ml-2 rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand uppercase">
                        New
                      </span>
                    )}
                  </>
                }
              >
                <input
                  type="text"
                  list={CATEGORY_LIST_ID}
                  value={row.category}
                  placeholder="None"
                  onChange={(event) =>
                    onChange({ category: event.target.value })
                  }
                  onBlur={() =>
                    onChange({ category: normalizeCategoryName(row.category) })
                  }
                  className={inputClass}
                />
              </Field>
            </div>

            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-medium text-brand select-none">
                Pronunciation, notes and example
              </summary>
              <div className="mt-3 grid grid-cols-1 gap-3">
                <Field label="Pronunciation guide">
                  <input
                    type="text"
                    value={row.transliteration}
                    onChange={(event) =>
                      onChange({ transliteration: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Example sentence">
                  <input
                    type="text"
                    dir="auto"
                    value={row.exampleSentence}
                    onChange={(event) =>
                      onChange({ exampleSentence: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label={`Example translation (${nativeLanguageName})`}>
                  <input
                    type="text"
                    value={row.exampleTranslation}
                    onChange={(event) =>
                      onChange({ exampleTranslation: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Notes">
                  <input
                    type="text"
                    value={row.notes}
                    onChange={(event) =>
                      onChange({ notes: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
              </div>
            </details>
          </fieldset>

          {warnings.length > 0 && row.included && (
            <ul className="mt-3 space-y-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {warnings.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}
