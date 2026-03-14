"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconOverview,
  IconAgents,
  IconAccounts,
  IconCards,
  IconPolicies,
  IconTransactions,
  IconApprovals,
  IconMerchants,
  IconAuditLogs,
  IconSettings,
} from "../ui/icons";

const navItems = [
  { href: "/overview", label: "Overview", icon: IconOverview },
  { href: "/agents", label: "Agents", icon: IconAgents },
  { href: "/accounts", label: "Accounts", icon: IconAccounts },
  { href: "/cards", label: "Cards", icon: IconCards },
  { href: "/policies", label: "Policies", icon: IconPolicies },
  { href: "/transactions", label: "Transactions", icon: IconTransactions },
  { href: "/approvals", label: "Approvals", icon: IconApprovals },
  { href: "/merchants", label: "Merchants", icon: IconMerchants },
  { href: "/audit-logs", label: "Audit Logs", icon: IconAuditLogs },
  { href: "/settings", label: "Settings", icon: IconSettings },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-1 text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        {open ? (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <nav className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-background-secondary p-4" aria-label="Main navigation">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <Link
                href="/overview"
                className="font-semibold text-text-primary"
                onClick={() => setOpen(false)}
              >
                Credd AI
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-text-muted hover:bg-surface-1 hover:text-text-primary"
                aria-label="Close menu"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ul className="mt-4 space-y-0.5">
              {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href || (href !== "/overview" && pathname.startsWith(href));
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isActive ? "bg-surface-2 text-text-primary" : "text-text-muted hover:bg-surface-1"
                      }`}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}
