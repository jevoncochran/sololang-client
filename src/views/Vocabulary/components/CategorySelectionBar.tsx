import type { CategoryGroup } from '../../../utils/photoImport';
import { CATEGORY_LIST_ID } from './PhotoReviewCard';

const chipClass =
  'rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50';

/**
 * Shown while choosing entries to change in bulk: quick-select shortcuts, a count, and the
 * category to give the selected entries.
 */
export function CategorySelectionBar({
  groups,
  includedCount,
  selectedCount,
  category,
  notice,
  onCategoryChange,
  onSelectAll,
  onSelectNone,
  onSelectGroup,
  onApply,
  onDone,
}: {
  groups: CategoryGroup[];
  includedCount: number;
  selectedCount: number;
  category: string;
  notice: string | null;
  onCategoryChange: (category: string) => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  onSelectGroup: (indices: number[]) => void;
  onApply: () => void;
  onDone: () => void;
}) {
  const canApply = selectedCount > 0 && category.trim() !== '';

  return (
    <div className="sticky top-0 z-10 mt-4 space-y-3 rounded-xl border border-brand/40 bg-white p-4 shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-neutral-500">Select:</span>
        <button type="button" onClick={onSelectAll} className={chipClass}>
          All ({includedCount})
        </button>
        <button type="button" onClick={onSelectNone} className={chipClass}>
          None
        </button>
        {groups.map((group) => (
          <button
            key={group.label}
            type="button"
            onClick={() => onSelectGroup(group.indices)}
            className={chipClass}
          >
            {group.label} ({group.indices.length})
          </button>
        ))}
        <button
          type="button"
          onClick={onDone}
          className="ml-auto rounded-md px-3 py-1 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
        >
          Done
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="shrink-0 text-sm font-medium text-neutral-900">
          {selectedCount} selected
        </p>
        <input
          type="text"
          list={CATEGORY_LIST_ID}
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && canApply) {
              event.preventDefault();
              onApply();
            }
          }}
          placeholder="Category for the selected entries"
          aria-label="Category for the selected entries"
          className="w-full flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
        />
        <button
          type="button"
          onClick={onApply}
          disabled={!canApply}
          className="rounded-md bg-brand px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
        >
          Apply
        </button>
      </div>

      {notice && (
        <p role="status" className="text-xs font-medium text-green-700">
          {notice}
        </p>
      )}
    </div>
  );
}
