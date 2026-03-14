import type { ReactNode } from "react";

export interface FilterBarProps {
  children: ReactNode;
}

export function FilterBar({ children }: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 min-w-0">
      {children}
    </div>
  );
}
