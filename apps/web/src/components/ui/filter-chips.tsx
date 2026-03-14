"use client";

export interface FilterChipItem {
  key: string;
  label: string;
  value: string;
}

export interface FilterChipsProps {
  items: FilterChipItem[];
  onRemove: (key: string) => void;
  onClearAll?: () => void;
  resultCount?: number;
  resultLabel?: string;
  clearAllLabel?: string;
}

export function FilterChips({
  items,
  onRemove,
  onClearAll,
  resultCount,
  resultLabel = "results",
  clearAllLabel = "Clear all",
}: FilterChipsProps) {
  if (items.length === 0 && resultCount == null) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map(({ key, label, value }) => (
        <span
          key={`${key}-${value}`}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2.5 py-1 text-xs"
        >
          <span className="text-text-muted">{label}:</span>
          <span className="text-text-primary">{value}</span>
          <button
            type="button"
            onClick={() => onRemove(key)}
            className="rounded p-0.5 text-text-muted hover:bg-surface-3 hover:text-text-primary"
            aria-label={`Remove ${label} filter`}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </span>
      ))}
      {resultCount != null && (
        <span className="text-xs text-text-muted">
          {resultCount} {resultLabel}
        </span>
      )}
      {onClearAll && items.length > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-medium text-accent-primary hover:text-accent-primary-hover"
        >
          {clearAllLabel}
        </button>
      )}
    </div>
  );
}
