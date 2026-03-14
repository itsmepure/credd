import type { ReactNode } from "react";

export interface MonospaceValueProps {
  children: ReactNode;
  className?: string;
}

export function MonospaceValue({ children, className = "" }: MonospaceValueProps) {
  return (
    <span className={`font-mono text-xs text-text-secondary ${className}`}>
      {children}
    </span>
  );
}
