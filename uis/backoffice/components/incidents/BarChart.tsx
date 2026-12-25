'use client';

import React from 'react';
import { pct } from '@/lib/incidents';

/**
 * Shared BarChart component — eliminates duplicated BreakdownSection across incident pages.
 * Wrapped in React.memo for performance.
 * Part of BO-3 fix.
 */

interface BarChartProps {
  title: string;
  data: Record<string, number>;
  order: string[];
  total: number;
  colorClass?: string;
}

export const BarChart = React.memo(function BarChart({
  title,
  data,
  order,
  total,
  colorClass = 'bg-[var(--color-primary-light)]',
}: BarChartProps) {
  const maxCount = Math.max(...order.map((k) => data[k] ?? 0), 1);

  return (
    <section className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      <div className="space-y-2">
        {order.map((key) => {
          const count = data[key] ?? 0;
          const barWidth = maxCount > 0 ? (count / maxCount) * 100 : 0;
          return (
            <div key={key} className="flex items-center gap-3">
              <span className="w-32 shrink-0 text-sm font-medium">{key}</span>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded h-6 overflow-hidden">
                <div
                  className={`${colorClass} h-full rounded transition-all`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <span className="font-mono text-sm w-16 text-right">
                {count}
                <span className="text-[var(--color-text-muted)]">
                  {' '}({pct(count, total)})
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
});
