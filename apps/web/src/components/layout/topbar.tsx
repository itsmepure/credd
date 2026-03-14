"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileNav } from "./mobile-nav";
import { useCommandPalette } from "@/components/providers/command-palette-provider";

const routeLabels: Record<string, string> = {
  overview: "Overview",
  agents: "Agents",
  accounts: "Accounts",
  cards: "Cards",
  policies: "Policies",
  transactions: "Transactions",
  approvals: "Approvals",
  merchants: "Merchants",
  "audit-logs": "Audit Logs",
  settings: "Settings",
};

export function Topbar() {
  const pathname = usePathname();
  const segment = pathname.split("/")[1] || "overview";
  const label = routeLabels[segment] ?? "Dashboard";
  const { setOpen: openCommandPalette } = useCommandPalette();

  return (
    <header className="sticky top-0 z-30 flex h-topbar shrink-0 items-center border-b border-border bg-background-secondary px-4 lg:pl-sidebar">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MobileNav />
          <Link
            href="/overview"
            className="hidden items-center gap-2 font-semibold text-text-primary sm:flex lg:hidden"
          >
            <span className="text-accent-primary">Credd</span>
            <span>AI</span>
          </Link>
          <span className="text-sm text-text-muted">{label}</span>
        </div>
        <button
          type="button"
          onClick={() => openCommandPalette(true)}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface-1 px-2.5 py-1.5 text-xs text-text-muted hover:bg-surface-2 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          title="Open command palette (Ctrl+K)"
          aria-label="Open command palette"
        >
          <span className="hidden sm:inline">Search...</span>
          <kbd className="rounded border border-border bg-surface-2 px-1.5 font-mono text-[10px]">⌘K</kbd>
        </button>
      </div>
    </header>
  );
}
