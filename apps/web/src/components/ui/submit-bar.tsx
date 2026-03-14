"use client";

import type { ReactNode } from "react";

export interface SubmitBarProps {
  isLoading?: boolean;
  submitLabel?: string;
  loadingLabel?: string;
  onCancel: () => void;
  cancelLabel?: string;
  error?: string;
  children?: ReactNode;
}

export function SubmitBar({
  isLoading = false,
  submitLabel = "Save",
  loadingLabel,
  onCancel,
  cancelLabel = "Cancel",
  error,
  children,
}: SubmitBarProps) {
  const loadingText = loadingLabel ?? (submitLabel === "Create" || submitLabel?.toLowerCase().startsWith("create") ? "Creating…" : "Saving…");
  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4">
      {error && (
        <p className="text-sm text-status-danger" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className="rounded-button bg-accent-primary px-4 py-2 text-sm font-medium text-white hover:bg-accent-primary-hover disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
        >
          {isLoading ? loadingText : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="rounded-button border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-3 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
        >
          {cancelLabel}
        </button>
        {children}
      </div>
    </div>
  );
}
