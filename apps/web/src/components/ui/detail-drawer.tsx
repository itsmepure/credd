"use client";

import type { ReactNode } from "react";

export interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  width?: "sm" | "md" | "lg";
}

const widthClass = { sm: "max-w-full sm:max-w-sm", md: "max-w-full sm:max-w-md", lg: "max-w-full sm:max-w-lg" };

export function DetailDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = "md",
}: DetailDrawerProps) {
  if (!open) return null;
  const titleId = "detail-drawer-title";
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/60"
        role="presentation"
        aria-hidden
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        className={`relative w-full max-h-full ${widthClass[width]} border-l border-border bg-surface-1 shadow-strong flex flex-col max-h-full min-w-0`}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
      >
        <div className="shrink-0 flex items-start justify-between gap-2 border-b border-border px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-base font-semibold text-text-primary truncate">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-text-muted truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-surface-2 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            aria-label="Close panel"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">{children}</div>
      </div>
    </div>
  );
}

export interface DetailDrawerSectionProps {
  title: string;
  children: ReactNode;
}

export function DetailDrawerSection({ title, children }: DetailDrawerSectionProps) {
  return (
    <div className="border-b border-border px-4 py-4 last:border-b-0 sm:px-5">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-text-muted mb-3">
        {title}
      </h3>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

export interface DetailDrawerFieldProps {
  label: string;
  value: ReactNode;
  mono?: boolean;
}

export function DetailDrawerField({ label, value, mono }: DetailDrawerFieldProps) {
  const display = value ?? "—";
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-text-muted">{label}</span>
      <span className={mono ? "font-mono text-xs text-text-primary break-all" : "text-sm text-text-primary"}>
        {display}
      </span>
    </div>
  );
}
