"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";

export interface CommandItem {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  keywords?: string[];
}

const NAV_COMMANDS: CommandItem[] = [
  { id: "overview", label: "Go to Overview", href: "/overview", keywords: ["overview", "home", "dashboard"] },
  { id: "agents", label: "Go to Agents", href: "/agents", keywords: ["agents"] },
  { id: "accounts", label: "Go to Accounts", href: "/accounts", keywords: ["accounts"] },
  { id: "cards", label: "Go to Cards", href: "/cards", keywords: ["cards"] },
  { id: "policies", label: "Go to Policies", href: "/policies", keywords: ["policies"] },
  { id: "transactions", label: "Go to Transactions", href: "/transactions", keywords: ["transactions"] },
  { id: "approvals", label: "Go to Approvals", href: "/approvals", keywords: ["approvals"] },
  { id: "audit-logs", label: "Go to Audit Logs", href: "/audit-logs", keywords: ["audit", "logs"] },
  { id: "create-agent", label: "Create Agent", href: "/agents?open=create", keywords: ["create", "agent"] },
  { id: "create-account", label: "Create Account", href: "/accounts?open=create", keywords: ["create", "account"] },
  { id: "attempt-tx", label: "Attempt Transaction", href: "/transactions?open=attempt", keywords: ["attempt", "transaction"] },
];

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const allCommands = NAV_COMMANDS;

  const commands = useMemo(() => {
    if (!q.trim()) return allCommands;
    const lower = q.trim().toLowerCase();
    return allCommands.filter(
      (c) =>
        c.label.toLowerCase().includes(lower) ||
        c.keywords?.some((k) => k.includes(lower))
    );
  }, [q, allCommands]);

  const run = useCallback(
    (item: CommandItem) => {
      if (item.href) {
        onClose();
        router.push(item.href);
      } else if (item.onSelect) {
        onClose();
        item.onSelect();
      }
    },
    [onClose, router]
  );

  useEffect(() => {
    if (!open) return;
    setQ("");
    setSelectedIndex(0);
  }, [open]);

  useEffect(() => {
    setSelectedIndex((i) => (commands.length ? Math.min(i, commands.length - 1) : 0));
  }, [commands.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % commands.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + commands.length) % commands.length);
        return;
      }
      if (e.key === "Enter" && commands[selectedIndex]) {
        e.preventDefault();
        run(commands[selectedIndex]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, commands, selectedIndex, run, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] p-4">
      <div
        className="absolute inset-0 bg-black/60"
        role="presentation"
        aria-hidden
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal
        aria-label="Command palette"
        className="relative w-full max-w-lg rounded-card border border-border bg-surface-1 shadow-strong overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center border-b border-border px-4">
          <span className="text-text-muted shrink-0" aria-hidden>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search or run a command..."
            aria-label="Search commands"
            className="flex-1 min-w-0 border-0 bg-transparent py-3 pl-3 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
            autoFocus
          />
          <kbd className="hidden rounded border border-border bg-surface-2 px-1.5 py-0.5 text-xs text-text-muted sm:inline-block">Esc</kbd>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto py-2">
          {commands.length === 0 ? (
            <li className="px-4 py-3 text-sm text-text-muted">No commands found.</li>
          ) : (
            commands.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => run(item)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full px-4 py-2.5 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary ${
                    i === selectedIndex ? "bg-surface-2 text-text-primary" : "text-text-secondary hover:bg-surface-2/50"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
