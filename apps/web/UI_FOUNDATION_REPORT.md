# Credd AI — UI Foundation Report

## 1. Design System Summary (Midnight Ledger)

**Theme:** Dark-first, premium fintech / AI operations control console.

**Fonts:**
- **Primary:** Geist Sans (via `geist/font/sans`) — applied as default `font-sans`
- **Monospace / data:** Geist Mono (via `geist/font/mono`) — available as `font-mono`

**Color tokens (Tailwind + CSS variables):**
- **Backgrounds:** `background` (#0B1020), `background-secondary` (#12182B), `background-tertiary` (#182033)
- **Surfaces:** `surface-1`, `surface-2`, `surface-3` for cards and panels
- **Borders:** `border`, `border-subtle`
- **Text:** `text-primary`, `text-secondary`, `text-muted`
- **Accent:** `accent-primary`, `accent-primary-hover`, `accent-cyan`
- **Status:** `status-success`, `status-warning`, `status-danger`, `status-info`

**Radius:** `rounded-card` (16px), `rounded-input` (12px), `rounded-button` (10px)

**Shadows:** `shadow-soft`, `shadow-soft-lg`, `shadow-soft-xl`

**Spacing:** `sidebar` (16rem), `topbar` (3.5rem) for layout.

---

## 2. Reusable UI Components

| Component        | Purpose |
|-----------------|---------|
| **Button**      | Primary, secondary, ghost variants; rounded-button, focus ring |
| **PageHeader**  | Page title, optional description, optional actions slot |
| **StatCard**    | Label, value, optional subtext, optional icon |
| **SectionCard** | Card with title, optional description, optional actions, body slot |
| **StatusBadge** | success, warning, danger, info, neutral, pending |
| **DataTableShell** | Table wrapper with header row; accepts body rows as children |
| **EmptyState**  | Icon, title, description, optional action |
| **SearchInput** | Search field with leading search icon, rounded-input |
| **FilterBar**   | Flex wrapper for filter controls |
| **Icons**       | IconOverview, IconAgents, IconAccounts, IconCards, IconPolicies, IconTransactions, IconApprovals, IconMerchants, IconAuditLogs, IconSettings |

---

## 3. Frontend Folder Structure

```
apps/web/
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind + design tokens
│   │   ├── layout.tsx           # Root layout (Geist fonts)
│   │   ├── page.tsx             # Landing → dashboard CTA
│   │   └── (dashboard)/
│   │       ├── layout.tsx       # DashboardShell wrapper
│   │       ├── overview/
│   │       │   └── page.tsx
│   │       ├── agents/
│   │       ├── accounts/
│   │       ├── cards/
│   │       ├── policies/
│   │       ├── transactions/
│   │       ├── approvals/
│   │       ├── merchants/
│   │       ├── audit-logs/
│   │       └── settings/
│   │           └── page.tsx (each)
│   └── components/
│       ├── layout/
│       │   ├── dashboard-shell.tsx
│       │   ├── sidebar.tsx
│       │   ├── topbar.tsx
│       │   ├── mobile-nav.tsx
│       │   └── index.ts
│       └── ui/
│           ├── button.tsx
│           ├── page-header.tsx
│           ├── stat-card.tsx
│           ├── section-card.tsx
│           ├── status-badge.tsx
│           ├── data-table-shell.tsx
│           ├── empty-state.tsx
│           ├── search-input.tsx
│           ├── filter-bar.tsx
│           ├── icons.tsx
│           └── index.ts
├── tailwind.config.ts
├── next.config.js
└── tsconfig.json                # paths: { "@/*": ["./src/*"] }
```

---

## 4. Implemented Pages

| Route         | Page content |
|---------------|--------------|
| `/`           | Landing with “Go to dashboard” CTA |
| `/overview`   | Stat cards, recent transactions table, system health, recent activity, pending approvals (mock data) |
| `/agents`     | PageHeader, FilterBar + SearchInput, SectionCard with EmptyState |
| `/accounts`   | Same pattern |
| `/cards`      | Same pattern |
| `/policies`   | Same pattern |
| `/transactions` | PageHeader, FilterBar, SectionCard with DataTableShell (empty message) |
| `/approvals`  | PageHeader, SectionCard with EmptyState |
| `/merchants`  | PageHeader, FilterBar, SectionCard with EmptyState |
| `/audit-logs` | PageHeader, FilterBar, SectionCard with DataTableShell (empty message) |
| `/settings`   | PageHeader, SectionCard with placeholder copy |

---

## 5. Responsiveness

- **Sidebar:** Fixed left on `lg` and up (`w-sidebar`). Hidden below `lg`; navigation moves to **mobile nav** (hamburger in topbar → overlay + slide-out menu).
- **Topbar:** Full width; on small screens shows hamburger + current route label; `pl-sidebar` on `lg` so content aligns with main area.
- **Main content:** `p-4` on small screens, `p-6` on `lg`.
- **Overview:** Stat grid `sm:grid-cols-2 xl:grid-cols-4`; main content `lg:grid-cols-3` with recent transactions in 2 columns and side panels in 1.
- **Tables:** `overflow-x-auto` and `min-w-[600px]` (or similar) so they scroll horizontally on small viewports.
- **FilterBar / SearchInput:** Search input `w-full sm:w-64` so it stacks or stays compact by breakpoint.

---

## 6. Build and Run

- **Build:** `npm run build` in `apps/web` completes successfully (Next.js 14.2).
- **Run:** `npm run dev` (or `npm run dev --workspace=apps/web` from root) — frontend runs on port 3000; all listed routes render with the shared dashboard shell and Midnight Ledger styling.

---

## Notes

- No extra UI library was added; Tailwind + custom components only.
- Geist is loaded via the `geist` package with `transpilePackages: ["geist"]` in `next.config.js`.
- Path alias `@/*` → `./src/*` is set in `tsconfig.json`.
- Overview uses **mock static data** only; no API calls yet.
- Shell is provided by `(dashboard)/layout.tsx`; individual pages only render their content.
