# Credd AI — Operational Control Pages Implementation

## 1. Summary of All Four Pages

**Policies** (`/policies`) — Manage financial control policies. Header: Create policy (primary), Assign policy (secondary). Metrics: Total policies (12), Active (10), Disabled (2), Assignments (28). Toolbar: search by policy name, status filter, type filter, Clear filters. Table: Policy name, Type (PolicyTypeBadge), Scope, Status, Assigned count, Last updated, Created by, Actions (View). Mock policies: Treasury daily cap, API merchant allowlist, High-risk blocklist, Research approval gate, Business hours only, Legacy velocity limit (disabled).

**Transactions** (`/transactions`) — View agent financial activity. Header: Export (primary), Overview (secondary). Metrics: Total transactions (1247), Approved (982), Declined (156), Pending review (109), Today's volume ($12,480). Toolbar: search by transaction ID, decision filter, approval status filter, Clear filters. Table: Transaction ID (monospace), Agent, Merchant, Amount (strong), Currency, Decision (DecisionBadge), Approval (ApprovalStatusBadge), Timestamp, Actions (View). Mock rows: Treasury→AWS (Approved), Research→Anthropic (Pending), Growth→Ad Platform (Declined), Ops→OpenAI, etc.

**Approvals** (`/approvals`) — Human-in-the-loop review. Header: Review queue (primary), View transactions (secondary). Metrics: Pending (7), Approved today (14), Declined today (3), Avg. review time (4m 32s). Toolbar: search by approval ID, status filter, Clear filters. Table: Approval ID, Agent, Merchant, Amount, Requested reason, Status, Requested at, Reviewed at, Actions. Pending rows use a light warning background; actions show Approve, Decline, Details. Processed rows show View only.

**Audit Logs** (`/audit-logs`) — Traceability and activity history. Header: Export (primary), Refresh (secondary). Metrics: Total events (4521), Today (186), Transaction events (1247), Policy events (312). Toolbar: search by entity/action, entity type filter, action filter, Clear filters. Table: Event ID, Entity type, Entity ID, Action, Actor type, Actor ID, Timestamp (no action column). Mock events: agent.created, policy.assigned, transaction.attempted, approval.approved, card.spending_disabled, account.created, etc.

All pages use the existing design system, SectionCard, DataTableShell, StatCard, PageHeader, FilterBar, SearchInput, SelectFilter. No backend connection.

---

## 2. Reusable Components Created

| Component | Path | Purpose |
|-----------|------|--------|
| **DecisionBadge** | `src/components/ui/decision-badge.tsx` | Renders ALLOW (success), DENY (danger), REVIEW (pending) using StatusBadge. |
| **ApprovalStatusBadge** | `src/components/ui/approval-status-badge.tsx` | Renders NONE (neutral), PENDING (pending), APPROVED (success), DECLINED (danger). |
| **PolicyTypeBadge** | `src/components/ui/policy-type-badge.tsx` | Renders policy type with human-readable label (Spend limit, Merchant allowlist, etc.) and neutral surface style. |
| **ClearFiltersLink** | `src/components/ui/clear-filters-link.tsx` | Client component: link that navigates to current pathname to “clear” filters (no state yet). |

All badge components are used on the operational pages; ClearFiltersLink is used in the FilterBar on all four pages.

---

## 3. Table Structure per Page

**Policies**

- Headers: Policy name, Type, Scope, Status, Assigned, Last updated, Created by, Actions.
- Cells: name (font-medium), PolicyTypeBadge, scope text, StatusBadge (active/disabled), assigned count (monospace), dates, View link.

**Transactions**

- Headers: Transaction ID, Agent, Merchant, Amount, Currency, Decision, Approval, Timestamp, Actions.
- Cells: MonospaceValue (id), agent/merchant text, amount (font-medium tabular-nums), currency (monospace), DecisionBadge, ApprovalStatusBadge, timestamp, View link.

**Approvals**

- Headers: Approval ID, Agent, Merchant, Amount, Requested reason, Status, Requested at, Reviewed at, Actions.
- Cells: MonospaceValue (id), agent/merchant, amount (strong), reason (truncate), StatusBadge (pending/approved/declined), dates, action block: for PENDING show Approve + Decline buttons + Details link; otherwise View link.
- Pending rows: `bg-status-warning/5` so they stand out.

**Audit logs**

- Headers: Event ID, Entity type, Entity ID, Action, Actor type, Actor ID, Timestamp.
- Cells: MonospaceValue (id, entityId, actorId), entityType/actorType as text, action in font-mono, timestamp. No Actions column.

---

## 4. Mock Data Design

**Policies**

- `MockPolicy`: id, name, type (PolicyType), scope (string), status (active | disabled), assignedCount, updatedAt, createdBy.
- Types: SPEND_LIMIT, MERCHANT_ALLOWLIST, MERCHANT_BLOCKLIST, APPROVAL_REQUIRED, TIME_RESTRICTION, VELOCITY_LIMIT.
- Scopes: Agent, Account, Card, Organization.

**Transactions**

- `MockTransaction`: id, agentName, merchant, amountCents, currency, decision (ALLOW | DENY | REVIEW), approvalStatus (ApprovalStatus), timestamp.
- Amounts in cents; displayed with `formatAmount(cents)`.
- Examples align with spec: Treasury→AWS (Approved), Research→Anthropic (Pending), Growth→Ad Platform (Declined).

**Approvals**

- `MockApproval`: id, agentName, merchant, amountCents, requestedReason | null, status (PENDING | APPROVED | DECLINED), requestedAt, reviewedAt | null.
- Mix of pending and processed rows; pending rows get Approve/Decline/Details in the table.

**Audit logs**

- `MockAuditLog`: id, entityType, entityId, action, actorType, actorId | null, timestamp.
- Actions: agent.created, policy.assigned, transaction.attempted, approval.approved, card.spending_disabled, account.created, transaction.declined, approval.requested.

All mock data is defined and typed in the respective page files; no shared mock module. Empty state can be added later by conditionally rendering either the table rows or a single row with a colspan and an empty-state message (same pattern as in other dashboard tables).

---

## 5. Responsiveness

- **Headers:** Actions use `flex flex-wrap gap-2` so primary/secondary buttons wrap on small screens.
- **Metrics:** `grid gap-4 sm:grid-cols-2 lg:grid-cols-4` (policies, approvals, audit-logs); transactions use `lg:grid-cols-5` for five cards.
- **Toolbar:** FilterBar is `flex flex-wrap gap-3`; search and selects use `w-full sm:w-*` so they stack on narrow viewports.
- **Tables:** DataTableShell provides `overflow-x-auto` and `min-w-[800px]` so wide tables scroll horizontally on small screens.
- **Approvals action column:** Action group (Approve, Decline, Details) uses `flex flex-wrap gap-1.5` so buttons wrap in narrow columns.

---

## 6. Build and Run

- **Build:** `npm run build` in `apps/web` completes successfully.
- **Run:** `npm run dev` (or `npm run dev:web` from repo root). Open `/policies`, `/transactions`, `/approvals`, `/audit-logs` to use the operational pages with mock data only; no backend integration.
