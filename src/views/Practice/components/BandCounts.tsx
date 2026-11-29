import type { VocabularyCounts } from '../../../services/api';
import { PROFICIENCY_BAND_STYLES } from '../../../utils/proficiency';

const BANDS = [
  { band: 'RED', key: 'red', hint: 'learning' },
  { band: 'YELLOW', key: 'yellow', hint: 'getting there' },
  { band: 'GREEN', key: 'green', hint: 'known' },
] as const;

// How many words are in each color.
export function BandCounts({ counts }: { counts: VocabularyCounts | null }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {BANDS.map(({ band, key, hint }) => (
        <div
          key={band}
          className="rounded-2xl border border-neutral-200 bg-white p-4"
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${PROFICIENCY_BAND_STYLES[band].dot}`}
            />
            <span className="text-sm font-medium text-neutral-700">
              {PROFICIENCY_BAND_STYLES[band].label}
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-neutral-900">
            {counts ? counts[key] : '–'}
          </p>
          <p className="text-xs text-neutral-500">{hint}</p>
        </div>
      ))}
    </div>
  );
}
