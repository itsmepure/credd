"use client";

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

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-sidebar flex-col border-r border-border bg-background-secondary lg:flex">
      <div className="flex h-topbar items-center border-b border-border px-5">
        <Link
          href="/overview"
          className="flex items-center gap-2 font-semibold text-text-primary"
        >
          <span className="text-accent-primary">Credd</span>
          <span>AI</span>
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-3" aria-label="Main navigation">
        <ul className="space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href !== "/overview" && pathname.startsWith(href));
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary ${
                    isActive
                      ? "bg-surface-2 text-text-primary"
                      : "text-text-muted hover:bg-surface-1 hover:text-text-secondary"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      isActive ? "text-accent-primary" : "text-text-muted"
                    }`}
                    aria-hidden
                  />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
