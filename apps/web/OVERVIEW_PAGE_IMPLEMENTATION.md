# Credd AI — Overview Page Implementation

## 1. Overview Page Design Summary

The **Overview** page at `/overview` is the main operational control center for the Credd AI admin console. It uses the existing **Midnight Ledger** design system (dark-first, premium surfaces, subtle borders, Geist Sans/Mono) and is built from reusable components.

**Sections implemented:**

1. **Page header** — Title “Overview”, subtitle describing the page, primary action “Create Agent” (→ `/agents`), secondary action “View Transactions” (→ `/transactions`).

2. **Summary metrics row** — Five metric cards in a responsive grid (2 cols on small, 5 on large):
   - Total agents (24, 18 active)
   - Active accounts (31, of 34 total)
   - Active cards (56, of 62 total)
   - Pending approvals (7, require review)
   - Today’s volume ($12,480, 124 transactions)

3. **Main insight area** — Responsive grid (2/3 + 1/3 on large screens):
   - **Left:** Transaction activity — SectionCard with a 7-day volume **AreaChart** (Recharts), accent-primary fill, minimal styling.
   - **Right (stacked):** Approvals summary (pending, approved today, declined today, avg. review time, “Review approvals” CTA) and System health (API, Policy engine, Approval queue, Monitoring with status badges).

4. **Recent transactions preview** — SectionCard + DataTableShell with columns: Agent, Merchant, Amount, Decision, Status, Time. Five mock rows (e.g. Treasury Agent / AWS Billing / $1,240 / Approved). Decision and status use **StatusBadge** (success / danger / pending).

5. **Recent activity feed** — SectionCard with **ActivityFeed**: audit-log style items (policy assigned, transaction routed for approval, account created, card spending disabled, etc.) with message, entity ID, and time.

6. **Top active agents** — SectionCard with **TopAgentsPanel**: ranked list (name + transaction count).

7. **Pending approvals panel** — SectionCard with table: Agent, Merchant/context, Amount, Requested time, “Review” button (→ `/approvals`). Four mock rows.

All data is **mock static**; no backend calls.

---

## 2. Components Created or Updated

**New components**

| Component | Path | Purpose |
|-----------|------|--------|
| **ActivityFeed** | `src/components/ui/activity-feed.tsx` | Vertical list of audit-style items (message, entity, time; optional icon). |
| **HealthStatusCard** | `src/components/ui/health-status-card.tsx` | List of service names + status badges (operational, healthy, stable, attention). |
| **ApprovalsSummaryCard** | `src/components/ui/approvals-summary-card.tsx` | Compact panel: pending / approved today / declined today counts, optional avg. review time, optional CTA. |
| **ActivityChart** | `src/components/overview/activity-chart.tsx` | Client component: Recharts AreaChart, 7-day volume, Credd palette, responsive. |
| **TopAgentsPanel** | `src/components/overview/top-agents-panel.tsx` | Ranked list of agents with transaction count. |

**Updated components**

| Component | Change |
|-----------|--------|
| **Button** | Extracted shared `baseStyles`; added **LinkButton** (Next.js `Link` with same variants) for nav actions. |
| **PageHeader** | Used as-is; Overview passes `actions` with two LinkButtons. |
| **StatCard, SectionCard, StatusBadge, DataTableShell** | Used as-is on Overview. |

---

## 3. Overview Page Section Breakdown

| Section | Content |
|--------|--------|
| Header | Title, subtitle, Create Agent (primary), View Transactions (secondary). |
| Metrics | 5 StatCards: agents, accounts, cards, pending approvals, today volume. |
| Transaction activity | SectionCard + ActivityChart (7-day volume). |
| Approvals summary | SectionCard + ApprovalsSummaryCard + “Review approvals” link. |
| System health | SectionCard + HealthStatusCard (4 services). |
| Recent transactions | SectionCard + DataTableShell (5 rows, Agent → Time). |
| Recent activity | SectionCard + ActivityFeed (6 events). |
| Top active agents | SectionCard + TopAgentsPanel (5 agents). |
| Pending approvals | SectionCard + table (4 rows, Review → `/approvals`). |

---

## 4. Responsiveness

- **Metrics:** `grid gap-4 sm:grid-cols-2 lg:grid-cols-5` — 1 col → 2 → 5.
- **Main insight:** `lg:grid-cols-3` with chart in `lg:col-span-2`; on small screens chart and side panels stack.
- **Recent transactions + activity + top agents:** `lg:grid-cols-3` with transactions in `lg:col-span-2`; activity and top agents stack on the right on large, below on small.
- **Tables:** `overflow-x-auto` and `min-w-[520px]` / `min-w-[600px]` so tables scroll horizontally on narrow viewports.
- **Header actions:** `flex flex-wrap gap-2` so buttons wrap on small screens.
- **Chart:** `ResponsiveContainer` with fixed height `h-[240px] min-h-[200px]` for consistent layout and Recharts during SSR.

---

## 5. New Dependencies

- **recharts** — Used only for the Overview activity chart (AreaChart). No other chart libraries added.

---

## 6. Build and Run

- **Build:** `npm run build` in `apps/web` completes successfully.
- **Run:** `npm run dev` (or from repo root `npm run dev:web`) — frontend runs on port 3000; `/overview` renders all sections with mock data.

---

## Mock Data Summary

- **Metrics:** 24 agents, 31 active accounts, 56 active cards, 7 pending approvals, $12,480 today volume.
- **Health:** API, Policy engine, Approval queue, Monitoring (operational/healthy/stable).
- **Approvals summary:** 7 pending, 14 approved today, 3 declined today, avg. 4m 32s.
- **Recent transactions:** 5 rows (e.g. Treasury/Research/Growth/Ops agents, AWS/Anthropic/Ad Platform/OpenAI/Stripe).
- **Activity:** 6 events (policy assigned, approval routed, account created, card disabled, blocklist activated, approval request).
- **Pending approvals:** 4 rows with “Review” → `/approvals`.
- **Top agents:** 5 agents with transaction counts (42, 28, 19, 15, 8).
