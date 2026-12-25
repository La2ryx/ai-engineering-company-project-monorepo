'use client';

/**
 * Shared StatCard component — eliminates duplication across incident pages.
 * Part of BO-3 fix.
 */

interface StatCardProps {
  label: string;
  value: number;
  color?: string;
}

export function StatCard({ label, value, color = 'text-sky-600 dark:text-sky-400' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 text-center">
      <p className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wide">
        {label}
      </p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}
