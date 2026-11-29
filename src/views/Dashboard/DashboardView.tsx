import { useEffect, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { getVocabularyCounts, type VocabularyCounts } from '../../services/api';
import { getLanguageDisplayName } from '../../utils/languageDisplayName';
import { StatCard } from './components/StatCard';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardView() {
  const { user, currentEnrollment } = useAuth();
  const [counts, setCounts] = useState<VocabularyCounts | null>(null);

  useEffect(() => {
    if (!currentEnrollment) {
      return;
    }
    getVocabularyCounts({ languageEnrollmentId: currentEnrollment.id })
      .then(setCounts)
      .catch(() => setCounts(null));
  }, [currentEnrollment]);

  const languageName = currentEnrollment
    ? getLanguageDisplayName(currentEnrollment.language.code)
    : null;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-neutral-900">
        {getGreeting()}, {user?.profile.firstName}! 👋
      </h1>
      <p className="mt-1 text-neutral-500">
        {languageName
          ? `Let's continue your ${languageName} learning journey.`
          : 'Add a language to get started.'}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-neutral-500"
            >
              <path
                d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          value={counts?.total ?? '—'}
          label="Vocabulary Items"
          sublabel="Total words & phrases"
        />
        <StatCard
          icon={<span className="h-2.5 w-2.5 rounded-full bg-red-500" />}
          value={counts?.red ?? '—'}
          label="Red (Difficult)"
          sublabel="Need more practice"
          sublabelClassName="text-red-600"
        />
        <StatCard
          icon={<span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />}
          value={counts?.yellow ?? '—'}
          label="Yellow (Learning)"
          sublabel="Getting there"
          sublabelClassName="text-yellow-600"
        />
        <StatCard
          icon={<span className="h-2.5 w-2.5 rounded-full bg-green-500" />}
          value={counts?.green ?? '—'}
          label="Green (Known)"
          sublabel="Well done!"
          sublabelClassName="text-green-600"
        />
      </div>
    </div>
  );
}
