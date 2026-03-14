"use client";

import { forwardRef, type InputHTMLAttributes } from "react";

const baseClass =
  "w-full rounded-input border border-border bg-surface-2 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className = "", error, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`${baseClass} ${error ? "border-status-danger" : ""} ${className}`}
        {...props}
      />
    );
  }
);
