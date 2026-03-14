import type { ReactNode } from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: ReactNode;
}

export function StatCard({ label, value, subtext, icon }: StatCardProps) {
  return (
    <div className="rounded-card border border-border bg-surface-1 p-5 shadow-soft transition-colors hover:border-border-subtle">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-text-muted">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-text-primary">
            {value}
          </p>
          {subtext && (
            <p className="mt-0.5 text-xs text-text-muted">{subtext}</p>
          )}
        </div>
        {icon && (
          <div className="rounded-lg bg-surface-2 p-2.5 text-text-muted" aria-hidden>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
