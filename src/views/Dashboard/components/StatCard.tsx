import type { ReactNode } from 'react';

export function StatCard({
  icon,
  value,
  label,
  sublabel,
  sublabelClassName = 'text-neutral-500',
}: {
  icon: ReactNode;
  value: number | string;
  label: string;
  sublabel: string;
  sublabelClassName?: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100">
        {icon}
      </div>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
      <p className="text-sm font-medium text-neutral-700">{label}</p>
      <p className={`text-xs ${sublabelClassName}`}>{sublabel}</p>
    </div>
  );
}
