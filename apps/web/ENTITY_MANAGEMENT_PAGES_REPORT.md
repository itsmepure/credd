# Credd AI — Entity Management Pages Implementation

## 1. Summary of All Three Pages

**Agents** (`/agents`) — Manage AI agents. Page header with Create Agent (primary) and Export (secondary). Four summary cards: Total agents (24), Active (18), Inactive (4), Suspended (2). Toolbar: search by name/ref, status filter (All / Active / Inactive / Suspended). Main table: Agent name, Status, External ref, Accounts count, Cards count, Last activity, Created, Actions (View). Right column: “Suspended agents” and “Recently added” insight cards. Mock data: Treasury Agent, Ops Agent, Research Agent, Growth Agent, Support Agent, Compliance Agent.

**Accounts** (`/accounts`) — Manage financial accounts. Page header with Create Account (primary) and View Balances (secondary). Four summary cards: Total accounts (34), Active (31), Frozen (2), Total managed balance ($284,750). Toolbar: search by name/ref, status filter, currency filter (USD/EUR/GBP). Main table: Account name, Agent, Currency, Balance, Available balance, Status, Account ref, Updated, Actions (View). Right column: “Largest balances” and “Accounts needing attention” (frozen or zero available). Balances in USD with two decimals; refs in monospace.

**Cards** (`/cards`) — Manage virtual cards. Page header with Create Card (primary) and View Card Activity (secondary). Four summary cards: Total cards (62), Active (56), Frozen (4), Spending disabled (6). Toolbar: search by ref/agent/account, status filter, spending filter (On/Off). Main table: Card (masked label), Agent, Account, Last 4, Brand/network, Status, Spending (On/Off badge), Updated, Actions (View). Right column: “Spending disabled” (active cards with spending off) and “Recently frozen”. Card identity shown as “Treasury •••• 4821”; last4 and spending use BooleanBadge.

All pages use the existing design system (Midnight Ledger), shared layout, and no backend calls.

---

## 2. Components Created or Improved

**New components**

| Component | Path | Purpose |
|-----------|------|--------|
| **SelectFilter** | `src/components/ui/select-filter.tsx` | Styled native `<select>` for toolbars (status, currency, spending). Options array, placeholder, same radius/border as SearchInput. |
| **BooleanBadge** | `src/components/ui/boolean-badge.tsx` | On/Off (or custom labels) with success/gray styling for spending and similar flags. |
| **MonospaceValue** | `src/components/ui/monospace-value.tsx` | Wrapper for refs/IDs with `font-mono text-xs text-text-secondary`. |

**Updated**

| Component | Change |
|-----------|--------|
| **DataTableShell** | Table `min-width` increased from 600px to 800px for 8–9 column entity tables. |
| **ui/index** | Exports for SelectFilter, BooleanBadge, MonospaceValue. |

**Reused as-is**

- PageHeader, StatCard, SectionCard, StatusBadge, DataTableShell, SearchInput, FilterBar, LinkButton, icons.

---

## 3. Page-by-Page Section Breakdown

### Agents (`/agents`)

| Section | Content |
|--------|--------|
| Header | Title “Agents”, subtitle, Create Agent (primary), Export (secondary). |
| Summary | 4 StatCards: Total agents, Active, Inactive, Suspended (with icons). |
| Toolbar | SearchInput (name or ref), SelectFilter (All statuses / Active / Inactive / Suspended). |
| Main table | 8 columns; status badge (success/warning/neutral/pending); external ref via MonospaceValue or “—”; View link to `/agents/:id`. |
| Side panels | Suspended agents (list + status); Recently added (name + createdAt). |

### Accounts (`/accounts`)

| Section | Content |
|--------|--------|
| Header | Title “Accounts”, subtitle, Create Account (primary), View Balances (secondary). |
| Summary | 4 StatCards: Total accounts, Active, Frozen, Total managed balance. |
| Toolbar | SearchInput (name or ref), SelectFilter (status), SelectFilter (currency). |
| Main table | 9 columns; balance/available with `formatMoney(cents)`; currency and account ref in monospace; View link to `/accounts/:id`. |
| Side panels | Largest balances (name + balance); Accounts needing attention (frozen or zero available). |

### Cards (`/cards`)

| Section | Content |
|--------|--------|
| Header | Title “Cards”, subtitle, Create Card (primary), View Card Activity (secondary). |
| Summary | 4 StatCards: Total cards, Active, Frozen, Spending disabled. |
| Toolbar | SearchInput (ref/agent/account), SelectFilter (status), SelectFilter (Spending on/off). |
| Main table | 9 columns; card label masked; Last 4 as “•••• 4821”; BooleanBadge for spending; View link to `/cards/:id`. |
| Side panels | Spending disabled (active cards with spending off); Recently frozen. |

---

## 4. Mock Data Structure Notes

**Agents**

- `MockAgent`: id, name, status (active | inactive | suspended | pending), externalRef | null, accountsCount, cardsCount, lastActivity, createdAt.
- Summary: total, active, inactive, suspended.
- Status options and recent/suspended lists derived from same mock array.

**Accounts**

- `MockAccount`: id, name, agentName, currency, balanceCents, availableCents, status (active | frozen | closed), accountRef | null, updatedAt.
- Money stored in cents; displayed via `formatMoney(cents)`.
- Summary: total, active, frozen, totalBalance (formatted string).
- Largest balances and “needing attention” derived by filter/sort on same array.

**Cards**

- `MockCard`: id, cardLabel (e.g. “Treasury •••• 4821”), agentName, accountName, last4, brand, network, status (active | frozen | terminated), spendingEnabled, updatedAt.
- Summary: total, active, frozen, spendingDisabled.
- Spending-disabled and recently frozen lists from same mock array.

All mock data is defined in the page files and typed with interfaces. No shared mock module was added so each page stays self-contained; a future step could centralize types and data.

---

## 5. Responsiveness Notes

- **Headers:** Actions use `flex flex-wrap gap-2` so primary/secondary buttons wrap on small screens.
- **Summary cards:** `grid gap-4 sm:grid-cols-2 lg:grid-cols-4` — 1 column → 2 → 4.
- **Toolbar:** FilterBar is `flex flex-wrap gap-3`. Search and selects use `w-full sm:w-*` so they stack on narrow viewports and sit inline on larger.
- **Main content:** `grid gap-6 lg:grid-cols-3` with table in `lg:col-span-2` and insight cards in one column; on smaller screens table and cards stack.
- **Tables:** DataTableShell has `overflow-x-auto` and table `min-w-[800px]` so wide tables scroll horizontally on small screens without breaking layout.
- **Insight cards:** Lists use truncation and shrink-0 where needed so refs and amounts don’t overflow.

---

## 6. Build and Run

- **Build:** `npm run build` in `apps/web` completes successfully.
- **Run:** `npm run dev` (or `npm run dev:web` from repo root). Navigate to `/agents`, `/accounts`, `/cards` to use the new entity management pages with mock data only; no backend integration.
