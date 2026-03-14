import type { ReactNode } from "react";

export interface ApprovalsSummaryCardProps {
  pendingCount: number;
  approvedToday: number;
  declinedToday: number;
  averageReviewTime?: string;
  action?: ReactNode;
}

export function ApprovalsSummaryCard({
  pendingCount,
  approvedToday,
  declinedToday,
  averageReviewTime,
  action,
}: ApprovalsSummaryCardProps) {
  const stats = [
    { label: "Pending", value: pendingCount, highlight: pendingCount > 0 },
    { label: "Approved today", value: approvedToday },
    { label: "Declined today", value: declinedToday },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {stats.map(({ label, value, highlight }) => (
          <div
            key={label}
            className={`rounded-lg border px-3 py-2.5 text-center transition-colors ${
              highlight
                ? "border-accent-primary/40 bg-accent-primary/5"
                : "border-border bg-surface-2/30"
            }`}
          >
            <p className="text-lg font-semibold tabular-nums text-text-primary">
              {value}
            </p>
            <p className="text-xs text-text-muted">{label}</p>
          </div>
        ))}
      </div>
      {averageReviewTime && (
        <p className="text-xs text-text-muted">
          Avg. review time: <span className="font-mono text-text-secondary">{averageReviewTime}</span>
        </p>
      )}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
