import type { VocabularyItem } from '../../../services/api';
import {
  describeLastPracticed,
  formatLastPracticed,
} from '../../../utils/lastPracticed';
import { formatPartOfSpeech } from '../../../utils/partOfSpeech';
import {
  formatProficiency,
  getProficiencyBand,
  PROFICIENCY_BAND_STYLES,
} from '../../../utils/proficiency';

export function VocabularyTable({
  items,
  isRtl,
}: {
  items: VocabularyItem[];
  isRtl: boolean;
}) {
  if (items.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-neutral-500">
        No vocabulary items match these filters yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-neutral-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-medium tracking-wide text-neutral-500 uppercase">
          <tr>
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                disabled
                className="rounded border-neutral-300"
              />
            </th>
            <th className="px-4 py-3">Word / Phrase</th>
            <th className="px-4 py-3">Transliteration</th>
            <th className="px-4 py-3">Translation</th>
            <th className="px-4 py-3">Part of Speech</th>
            <th className="px-4 py-3">Categories</th>
            <th className="px-4 py-3">Proficiency</th>
            <th className="px-4 py-3">Last Practiced</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {items.map((item) => {
            const band =
              PROFICIENCY_BAND_STYLES[getProficiencyBand(item.proficiency)];
            return (
              <tr key={item.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    disabled
                    className="rounded border-neutral-300"
                  />
                </td>
                <td
                  className="px-4 py-3 font-medium text-neutral-900"
                  dir={isRtl ? 'rtl' : 'ltr'}
                >
                  {item.targetTerm}
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  {item.transliteration ?? '—'}
                </td>
                <td className="px-4 py-3 text-neutral-700">
                  {item.nativeTerm}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                    {formatPartOfSpeech(item.partOfSpeech)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {item.categories.map((category) => (
                      <span
                        key={category.id}
                        className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand"
                      >
                        {category.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`flex items-center gap-1.5 font-medium ${band.text}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${band.dot}`} />
                    {formatProficiency(item.proficiency)}
                  </span>
                </td>
                <td
                  className="px-4 py-3 text-neutral-500"
                  title={describeLastPracticed(item.lastPracticedAt)}
                >
                  {formatLastPracticed(item.lastPracticedAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
