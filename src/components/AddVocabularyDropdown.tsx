import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function AddVocabularyDropdown() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex min-h-11 items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark md:min-h-0 md:px-4"
      >
        <span className="md:hidden">+ Add</span>
        <span className="hidden md:inline">+ Add Vocabulary</span>
        <ChevronIcon />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-64 rounded-md border border-neutral-200 bg-white py-1 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              navigate('/vocabulary/add');
            }}
            className="block w-full px-4 py-2.5 text-left hover:bg-neutral-50"
          >
            <span className="block text-sm font-medium text-neutral-900">
              Add new word or phrase
            </span>
            <span className="block text-xs text-neutral-500">Add manually</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              navigate('/vocabulary/import');
            }}
            className="block w-full px-4 py-2.5 text-left hover:bg-neutral-50"
          >
            <span className="block text-sm font-medium text-neutral-900">
              Import list
            </span>
            <span className="block text-xs text-neutral-500">
              Upload a CSV file
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              navigate('/vocabulary/photo');
            }}
            className="block w-full px-4 py-2.5 text-left hover:bg-neutral-50"
          >
            <span className="block text-sm font-medium text-neutral-900">
              Import from photo
            </span>
            <span className="block text-xs text-neutral-500">
              Take or upload a picture of a word list
            </span>
          </button>
          <button
            type="button"
            disabled
            className="block w-full cursor-not-allowed px-4 py-2.5 text-left opacity-50"
          >
            <span className="block text-sm font-medium text-neutral-900">
              Import from AI
            </span>
            <span className="block text-xs text-neutral-500">
              Extract from notes, PDF, or text
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
