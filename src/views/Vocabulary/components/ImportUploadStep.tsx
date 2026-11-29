import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { parseCsvFile, type ParsedCsv } from '../../../utils/vocabularyImport';

export function ImportUploadStep({
  onParsed,
}: {
  onParsed: (csv: ParsedCsv) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setError(null);
    setIsParsing(true);
    try {
      const parsed = await parseCsvFile(file);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setError(
          "Could not find any columns or rows in that file. Make sure it's a valid CSV with a header row.",
        );
        return;
      }
      onParsed(parsed);
    } catch {
      setError("Could not read that file. Make sure it's a valid CSV.");
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
      <h2 className="text-lg font-semibold text-neutral-900">
        Upload a CSV file
      </h2>
      <p className="mt-1 text-sm text-neutral-500">
        Export your spreadsheet as a CSV file, then upload it here. You'll be
        able to map your columns to the right fields next.
      </p>

      <div className="mt-6">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isParsing}
          className="rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {isParsing ? 'Reading file...' : 'Choose CSV file'}
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </div>
  );
}
