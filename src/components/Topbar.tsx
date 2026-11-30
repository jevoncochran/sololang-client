import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { getVocabularyItems, type VocabularyItem } from '../services/api';
import { AddVocabularyDropdown } from './AddVocabularyDropdown';

export function Topbar() {
  const { currentEnrollment } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<VocabularyItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentEnrollment || query.trim().length === 0) {
      // Clearing derived search state when the query empties out, not
      // synchronizing with an external subscription.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timeout = setTimeout(() => {
      getVocabularyItems({
        languageEnrollmentId: currentEnrollment.id,
        search: query,
      })
        .then((items) => {
          setResults(items);
          setIsOpen(true);
        })
        .catch(() => setResults([]));
    }, 250);

    return () => clearTimeout(timeout);
  }, [query, currentEnrollment]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-3 md:gap-6 md:px-8 md:py-4">
      <div ref={containerRef} className="relative min-w-0 flex-1 md:max-w-sm">
        {/* 16px text on phones: iOS Safari zooms the page when you tap a field with smaller text. */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Search vocabulary..."
          className="w-full rounded-lg border border-neutral-300 px-3.5 py-2 text-base text-neutral-900 md:text-sm placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
        />
        {isOpen && (
          <div className="absolute z-10 mt-1 w-full rounded-lg border border-neutral-200 bg-white shadow-lg">
            {results.length === 0 ? (
              <p className="px-3.5 py-3 text-sm text-neutral-500">
                No matches found
              </p>
            ) : (
              <ul className="max-h-72 overflow-y-auto py-1">
                {results.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between px-3.5 py-2 text-sm hover:bg-neutral-50"
                  >
                    <span className="font-medium text-neutral-900">
                      {item.targetTerm}
                    </span>
                    <span className="text-neutral-500">{item.nativeTerm}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <BellIcon />
        <AddVocabularyDropdown />
      </div>
    </header>
  );
}

function BellIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="hidden text-neutral-400 md:block"
    >
      <path
        d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 20a2 2 0 0 0 4 0" strokeLinecap="round" />
    </svg>
  );
}
