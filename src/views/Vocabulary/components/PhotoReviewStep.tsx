import { useEffect, useMemo, useState } from 'react';
import {
  ApiError,
  bulkCreateVocabularyItems,
  getCategories,
  type BulkCreateResult,
  type PhotoImportResult,
} from '../../../services/api';
import {
  groupByCategory,
  isRowValid,
  needsAttention,
  toBulkItem,
  toReviewRow,
  type ReviewRow,
} from '../../../utils/photoImport';
import { normalizeCategoryName } from '../../../utils/categoryName';
import { CategorySelectionBar } from './CategorySelectionBar';
import { CATEGORY_LIST_ID, PhotoReviewCard } from './PhotoReviewCard';

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export function PhotoReviewStep({
  result,
  languageEnrollmentId,
  targetLanguageName,
  nativeLanguageName,
  targetLanguageCode,
  nativeLanguageCode,
  onSaved,
  onStartOver,
}: {
  result: PhotoImportResult;
  languageEnrollmentId: string;
  targetLanguageName: string;
  nativeLanguageName: string;
  targetLanguageCode: string;
  nativeLanguageCode: string;
  onSaved: (saved: BulkCreateResult) => void;
  onStartOver: () => void;
}) {
  const [rows, setRows] = useState<ReviewRow[]>(() =>
    result.items.map((item) =>
      toReviewRow(item, { targetLanguageCode, nativeLanguageCode }),
    ),
  );
  // Names of the learner's existing categories. null until loaded (or if loading fails), in
  // which case we simply don't mark any category as "New".
  const [existingCategoryNames, setExistingCategoryNames] = useState<
    string[] | null
  >(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  // Bulk category change: choose entries by hand, then give them all one category.
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkNotice, setBulkNotice] = useState<string | null>(null);
  // Category names the learner typed in bulk, so they can be reused from the suggestions.
  const [typedCategoryNames, setTypedCategoryNames] = useState<string[]>([]);

  useEffect(() => {
    getCategories()
      .then((categories) =>
        setExistingCategoryNames(categories.map((c) => c.name)),
      )
      .catch(() => setExistingCategoryNames(null));
  }, []);

  const existingKeys = useMemo(
    () => new Set((existingCategoryNames ?? []).map((n) => n.toLowerCase())),
    [existingCategoryNames],
  );

  // Suggestions offered in each category field: the learner's categories, plus any new ones
  // the AI proposed for this page.
  const categoryOptions = useMemo(() => {
    const names = new Map<string, string>();
    for (const name of existingCategoryNames ?? []) {
      names.set(name.toLowerCase(), name);
    }
    for (const item of result.items) {
      const suggested = item.suggestedCategory
        ? normalizeCategoryName(item.suggestedCategory.name)
        : '';
      if (suggested && !names.has(suggested.toLowerCase())) {
        names.set(suggested.toLowerCase(), suggested);
      }
    }
    for (const name of typedCategoryNames) {
      if (!names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
    }
    return [...names.values()].sort((a, b) => a.localeCompare(b));
  }, [existingCategoryNames, result.items, typedCategoryNames]);

  const updateRow = (index: number, patch: Partial<ReviewRow>) =>
    setRows((current) =>
      current.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );

  // Only entries that will be added can be selected, so drop any that were unticked since.
  const selectedIndices = rows.flatMap((row, index) =>
    row.included && selected.has(index) ? [index] : [],
  );
  const categoryGroups = useMemo(() => groupByCategory(rows), [rows]);

  const changeSelection = (indices: number[]) => {
    setSelected(new Set(indices));
    setBulkNotice(null);
  };

  const toggleSelectMode = (on: boolean) => {
    setSelectMode(on);
    setSelected(new Set());
    setBulkCategory('');
    setBulkNotice(null);
  };

  const applyBulkCategory = () => {
    const typed = normalizeCategoryName(bulkCategory);
    if (!typed || selectedIndices.length === 0) return;
    // Category names are always lowercase, so a typed name is lowercased. A category that
    // already exists keeps its stored spelling.
    const name =
      categoryOptions.find(
        (option) => normalizeCategoryName(option) === typed,
      ) ?? typed;
    const targets = new Set(selectedIndices);
    setRows((current) =>
      current.map((row, i) =>
        targets.has(i) ? { ...row, category: name } : row,
      ),
    );
    setTypedCategoryNames((current) => [...current, name]);
    setBulkNotice(
      `Category set to "${name}" on ${plural(targets.size, 'entry', 'entries')}.`,
    );
    setSelected(new Set());
    setBulkCategory('');
  };

  const included = rows.filter((row) => row.included);
  const duplicateCount = rows.filter((row) => row.duplicateOf).length;
  const attentionCount = included.filter(needsAttention).length;

  const handleSave = async () => {
    setSaveError(null);
    if (included.some((row) => !isRowValid(row))) {
      setShowErrors(true);
      setSaveError(
        'Some entries are missing a word or a meaning. Fill them in, or untick them.',
      );
      return;
    }

    setIsSaving(true);
    try {
      const saved = await bulkCreateVocabularyItems({
        languageEnrollmentId,
        items: included.map((row) =>
          toBulkItem(row, result.meta.promptVersion),
        ),
      });
      onSaved(saved);
    } catch (error) {
      setSaveError(
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleStartOver = () => {
    if (window.confirm('Discard this review and start over?')) {
      onStartOver();
    }
  };

  if (result.items.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-neutral-900">
          No words found
        </h2>
        <p className="mt-2 text-sm text-neutral-500">
          {result.pageNotes ?? "We couldn't find any vocabulary in that photo."}
        </p>
        <button
          type="button"
          onClick={onStartOver}
          className="mt-6 rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          Try another photo
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-neutral-900">
        Review what we found
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        {plural(result.items.length, 'entry', 'entries')} found
        {duplicateCount > 0 && `, ${duplicateCount} already in your bank`}
        {attentionCount > 0 && `, ${attentionCount} to double-check`}. Nothing
        is added until you save.
      </p>
      {result.pageNotes && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {result.pageNotes}
        </p>
      )}

      <datalist id={CATEGORY_LIST_ID}>
        {categoryOptions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {selectMode ? (
        <CategorySelectionBar
          groups={categoryGroups}
          includedCount={included.length}
          selectedCount={selectedIndices.length}
          category={bulkCategory}
          notice={bulkNotice}
          onCategoryChange={setBulkCategory}
          onSelectAll={() =>
            changeSelection(rows.flatMap((row, i) => (row.included ? [i] : [])))
          }
          onSelectNone={() => changeSelection([])}
          onSelectGroup={changeSelection}
          onApply={applyBulkCategory}
          onDone={() => toggleSelectMode(false)}
        />
      ) : (
        included.length > 1 && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => toggleSelectMode(true)}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Select entries
            </button>
          </div>
        )
      )}

      <ul className="mt-4 space-y-3">
        {rows.map((row, index) => (
          <PhotoReviewCard
            key={index}
            row={row}
            targetLanguageName={targetLanguageName}
            nativeLanguageName={nativeLanguageName}
            targetLanguageCode={targetLanguageCode}
            nativeLanguageCode={nativeLanguageCode}
            isNewCategory={
              existingCategoryNames !== null &&
              row.category.trim() !== '' &&
              !existingKeys.has(row.category.trim().toLowerCase())
            }
            showErrors={showErrors}
            selectMode={selectMode}
            selected={selected.has(index)}
            onSelectChange={(isSelected) => {
              setSelected((current) => {
                const next = new Set(current);
                if (isSelected) next.add(index);
                else next.delete(index);
                return next;
              });
              setBulkNotice(null);
            }}
            onChange={(patch) => updateRow(index, patch)}
          />
        ))}
      </ul>

      <div className="sticky bottom-0 mt-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-md">
        {saveError && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {saveError}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleStartOver}
            disabled={isSaving}
            className="rounded-md px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-60"
          >
            Start over
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || included.length === 0}
            className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
          >
            {isSaving
              ? 'Saving...'
              : `Add ${plural(included.length, 'word', 'words')}`}
          </button>
        </div>
      </div>
    </div>
  );
}
