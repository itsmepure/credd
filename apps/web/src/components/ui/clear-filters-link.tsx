"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export interface ClearFiltersLinkProps {
  className?: string;
}

export function ClearFiltersLink({ className = "" }: ClearFiltersLinkProps) {
  const pathname = usePathname();
  return (
    <Link
      href={pathname}
      className={`text-xs font-medium text-text-muted hover:text-text-secondary ${className}`}
    >
      Clear filters
    </Link>
  );
}
