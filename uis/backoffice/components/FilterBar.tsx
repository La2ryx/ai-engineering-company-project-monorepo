"use client";
import { getStatusColor, getStageColor } from "@/lib/colors";

interface FilterBarProps {
  status: string;
  stage: string;
  search: string;
  /** All possible status values for the dropdown */
  statusOptions: { value: string; label: string }[];
  /** All possible stage values for the dropdown */
  stageOptions: { value: string; label: string }[];
  onChange: (updates: { status?: string; stage?: string; search?: string }) => void;
  onClear: () => void;
}

export function FilterBar({
  status,
  stage,
  search,
  statusOptions,
  stageOptions,
  onChange,
  onClear,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap gap-3 items-end mb-6">
      {/* Status filter */}
      <div className="min-w-[160px] flex-1">
        <label className="block text-xs font-semibold mb-1 text-slate-500">
          Status
        </label>
        <select
          className="select"
          value={status}
          onChange={(e) => onChange({ status: e.target.value })}
        >
          <option value="">All</option>
          {statusOptions.map((opt) => {
            const c = getStatusColor(opt.value);
            return (
              <option key={opt.value} value={opt.value} style={{ background: c.bg, color: c.text }}>
                {opt.label}
              </option>
            );
          })}
        </select>
      </div>

      {/* Stage filter */}
      <div className="min-w-[160px] flex-1">
        <label className="block text-xs font-semibold mb-1 text-slate-500">
          Stage
        </label>
        <select
          className="select"
          value={stage}
          onChange={(e) => onChange({ stage: e.target.value })}
        >
          <option value="">All</option>
          {stageOptions.map((opt) => {
            const c = getStageColor(opt.value);
            return (
              <option key={opt.value} value={opt.value} style={{ background: c.bg, color: c.text }}>
                {opt.label}
              </option>
            );
          })}
        </select>
      </div>

      {/* Search */}
      <div className="min-w-[200px] flex-1">
        <label className="block text-xs font-semibold mb-1 text-slate-500">
          Search
        </label>
        <input
          className="input"
          type="search"
          placeholder="Name, email, position…"
          value={search}
          onChange={(e) => onChange({ search: e.target.value })}
        />
      </div>

      {/* Clear */}
      <div>
        <label className="block text-xs invisible">&nbsp;</label>
        <button className="btn btn-secondary" onClick={onClear}>
          Clear Filters
        </button>
      </div>
    </div>
  );
}
