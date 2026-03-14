"use client";

export interface InlineErrorProps {
  message: string;
  className?: string;
}

export function InlineError({ message, className = "" }: InlineErrorProps) {
  return (
    <p className={`text-xs text-status-danger ${className}`} role="alert">
      {message}
    </p>
  );
}
