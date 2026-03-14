"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";

const baseClass =
  "w-full rounded-input border border-border bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary resize-y min-h-[80px]";

export interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  function TextareaField({ className = "", error, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={`${baseClass} ${error ? "border-status-danger" : ""} ${className}`}
        {...props}
      />
    );
  }
);
