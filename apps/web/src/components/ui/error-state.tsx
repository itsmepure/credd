import type { ReactNode } from "react";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  action?: ReactNode;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  action,
}: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-card border border-border border-status-danger/30 bg-surface-1/50 py-12 px-6 text-center"
      role="alert"
      aria-live="assertive"
    >
      <p className="text-sm font-medium text-text-primary">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-text-muted">{message}</p>
      {(onRetry || action) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-button border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
              aria-label="Retry"
            >
              Try again
            </button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
