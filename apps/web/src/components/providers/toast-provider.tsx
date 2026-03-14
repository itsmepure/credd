"use client";

import { Toaster } from "sonner";

const toastOptions = {
  classNames: {
    toast: "rounded-card border border-border bg-surface-1 text-text-primary shadow-soft",
    title: "text-sm font-medium",
    description: "text-xs text-text-muted",
    success: "border-status-success/30",
    error: "border-status-danger/30",
  },
};

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={toastOptions}
      closeButton
      richColors={false}
    />
  );
}
