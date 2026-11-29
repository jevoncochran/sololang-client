import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import {
  getCategories,
  getVocabularyCounts,
  getVocabularyItems,
  type Category,
  type PartOfSpeech,
  type ProficiencyBand,
  type VocabularyCounts,
  type VocabularyItem,
} from '../../services/api';
import { getLanguageDisplayName } from '../../utils/languageDisplayName';
import { formatPartOfSpeech, PARTS_OF_SPEECH } from '../../utils/partOfSpeech';
import { VocabularyTable } from './components/VocabularyTable';

type BandTab = 'ALL' | ProficiencyBand;

export function VocabularyView() {
  const { currentEnrollment } = useAuth();
  const [counts, setCounts] = useState<VocabularyCounts | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<VocabularyItem[]>([]);

  const [activeTab, setActiveTab] = useState<BandTab>('ALL');
  const [categoryId, setCategoryId] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech | ''>('');

  useEffect(() => {
    if (!currentEnrollment) {
      return;
    }
    getVocabularyCounts({ languageEnrollmentId: currentEnrollment.id })
      .then(setCounts)
      .catch(() => setCounts(null));
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, [currentEnrollment]);

  useEffect(() => {
    if (!currentEnrollment) {
      return;
    }
    getVocabularyItems({
      languageEnrollmentId: currentEnrollment.id,
      ...(activeTab !== 'ALL' && { proficiencyBand: activeTab }),
      ...(categoryId && { categoryId }),
      ...(partOfSpeech && { partOfSpeech }),
    })
      .then(setItems)
      .catch(() => setItems([]));
  }, [currentEnrollment, activeTab, categoryId, partOfSpeech]);

  const languageName = currentEnrollment
    ? getLanguageDisplayName(currentEnrollment.language.code)
    : null;

  const tabs: { key: BandTab; label: string }[] = [
    { key: 'ALL', label: 'All' },
    { key: 'RED', label: `Red${counts ? ` (${counts.red})` : ''}` },
    { key: 'YELLOW', label: `Yellow${counts ? ` (${counts.yellow})` : ''}` },
    { key: 'GREEN', label: `Green${counts ? ` (${counts.green})` : ''}` },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-neutral-900">Vocabulary</h1>
      <p className="mt-1 text-neutral-500">
        {languageName
          ? `Your personal ${languageName} vocabulary bank.`
          : 'Your personal vocabulary bank.'}
      </p>

      <div className="mt-6 flex items-end justify-between border-b border-neutral-200">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-brand text-brand'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mb-3 rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
        >
          Export
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={partOfSpeech}
          onChange={(e) => setPartOfSpeech(e.target.value as PartOfSpeech | '')}
          className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-700 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
        >
          <option value="">All parts of speech</option>
          {PARTS_OF_SPEECH.map((pos) => (
            <option key={pos} value={pos}>
              {formatPartOfSpeech(pos)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4">
        <VocabularyTable
          items={items}
          isRtl={currentEnrollment?.language.isRtl ?? false}
        />
      </div>
    </div>
  );
}
