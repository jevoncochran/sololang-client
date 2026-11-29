import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import type { BulkCreateResult } from '../../services/api';
import {
  mapRow,
  type ImportField,
  type MappedVocabularyRow,
  type ParsedCsv,
} from '../../utils/vocabularyImport';
import { ImportMappingStep } from './components/ImportMappingStep';
import { ImportPreviewStep } from './components/ImportPreviewStep';
import { ImportUploadStep } from './components/ImportUploadStep';

type ImportStep = 'upload' | 'map' | 'preview' | 'done';

export function ImportVocabularyView() {
  const { currentEnrollment } = useAuth();
  const [step, setStep] = useState<ImportStep>('upload');
  const [csv, setCsv] = useState<ParsedCsv | null>(null);
  const [mappedRows, setMappedRows] = useState<MappedVocabularyRow[]>([]);
  const [result, setResult] = useState<BulkCreateResult | null>(null);

  const handleParsed = (parsed: ParsedCsv) => {
    setCsv(parsed);
    setStep('map');
  };

  const handleMapped = (mapping: Record<string, ImportField>) => {
    if (!csv) {
      return;
    }
    setMappedRows(csv.rows.map((row) => mapRow(row, mapping)));
    setStep('preview');
  };

  const handleImported = (importResult: BulkCreateResult) => {
    setResult(importResult);
    setStep('done');
  };

  return (
    <div>
      <Link
        to="/vocabulary"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
      >
        <BackArrowIcon />
        Back to vocabulary
      </Link>

      <h1 className="mt-4 text-2xl font-semibold text-neutral-900">
        Import Vocabulary
      </h1>
      <p className="mt-1 text-neutral-500">Bulk-add words from a CSV file.</p>

      <div className="mt-6 max-w-3xl">
        {step === 'upload' && <ImportUploadStep onParsed={handleParsed} />}

        {step === 'map' && csv && (
          <ImportMappingStep
            csv={csv}
            onBack={() => setStep('upload')}
            onContinue={handleMapped}
          />
        )}

        {step === 'preview' && currentEnrollment && (
          <ImportPreviewStep
            rows={mappedRows}
            languageEnrollmentId={currentEnrollment.id}
            onBack={() => setStep('map')}
            onImported={handleImported}
          />
        )}

        {step === 'done' && result && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-neutral-900">
              Import complete
            </h2>
            <p className="mt-2 text-neutral-600">
              {result.created} word{result.created === 1 ? '' : 's'} imported
              successfully.
            </p>
            {result.skipped > 0 && (
              <p className="mt-1 text-sm text-red-600">
                {result.skipped} row{result.skipped === 1 ? '' : 's'} could not
                be imported.
              </p>
            )}
            <Link
              to="/vocabulary"
              className="mt-6 inline-block rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
            >
              Back to vocabulary
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function BackArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M19 12H5M12 19l-7-7 7-7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
