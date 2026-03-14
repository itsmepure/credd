# CREDD AI FRONTEND API INTEGRATION IMPLEMENTATION

## 1. API layer structure

The frontend API layer lives under `src/lib/api/` and is organized as follows:

- **`client.ts`** – Reusable API client:
  - Reads `NEXT_PUBLIC_API_BASE_URL` (fallback: `http://localhost:3001`)
  - `apiGet<T>(path)`, `apiPost<T>(path, body?)`, `apiPatch<T>(path, body?)`
  - Sends `Content-Type: application/json`
  - Unwraps backend `{ success: true, data }` and returns `data`
  - On non-OK or `success: false`, throws `ApiError` with `code`, `message`, and optional `statusCode`

- **`errors.ts`** – Normalized frontend errors:
  - `ApiError` class (`code`, `message`, `statusCode`)
  - `isBackendErrorBody()` and `BackendErrorBody` type for response shape

- **`types.ts`** – Shared API types:
  - `ApiSuccess<T>`, `ApiErrorResponse`, `ApiResponse<T>`, `isApiSuccess()`

- **`queryClient.ts`** – TanStack Query:
  - Default `QueryClient` (30s staleTime, 1 retry, no refetch on window focus)
  - Centralized `queryKeys` for monitoring, agents, accounts, cards, policies, transactions, approvals, auditLogs

- **`endpoints/`** – Domain-specific API modules:
  - `monitoring.ts` – overview, transactions summary, approvals summary, agents activity, recent activity
  - `agents.ts` – list, getById, create
  - `accounts.ts` – list, getById, listByAgent, create, updateStatus
  - `cards.ts` – list, getById, listByAccount, create, updateStatus, toggleSpending
  - `policies.ts` – list, getById, create, updateStatus, listAssignments, createAssignment
  - `transactions.ts` – list(limit?), getById, listByAccount, listByAgent, attempt
  - `approvals.ts` – list(status?), getById, getByTransactionId, approve, decline
  - `auditLogs.ts` – list(params?), getById, listByEntity

- **`index.ts`** – Re-exports client, errors, types, queryClient, and all endpoint modules.

---

## 2. Pages connected to backend

| Page            | Data source(s)                                                                 | Notes |
|-----------------|---------------------------------------------------------------------------------|-------|
| **Overview**    | Monitoring: overview, transactions summary, approvals summary, agents activity, recent activity | Stat cards, approvals panel, recent activity feed, top agents from API. Chart and system health remain static/mock. |
| **Agents**      | `GET /api/v1/agents`                                                           | Table: name, status, created, updated. Stats derived from list. |
| **Accounts**    | `GET /api/v1/accounts`                                                         | Table: name, agentId, currency, balances, status, ref, updated. Stats and “largest balances” from list. |
| **Cards**       | `GET /api/v1/cards`                                                             | Table: card ref/id, agent/account ids, last4, brand, status, spending, updated. Side panels from list. |
| **Policies**    | `GET /api/v1/policies`, `GET /api/v1/policy-assignments`                        | Table: name, type, status, assignment count, updated. Stats from policies + assignments. |
| **Transactions**| `GET /api/v1/transactions?limit=200`, monitoring transactions summary          | Table: id, agentId, amount, currency, decision, approval status, requested at. Stats from monitoring summary. |
| **Approvals**   | `GET /api/v1/approvals`, monitoring approvals summary                          | Table: approval id, transaction id, status, reason, requested/reviewed at. Stats from monitoring. |
| **Audit Logs**  | `GET /api/v1/audit-logs?limit=200`                                             | Table: id, entity type/id, action, actor, time. Stats derived from list (total, today, transaction/policy counts). |

**Settings** and **Merchants** are unchanged (no backend wiring).

---

## 3. Hooks and query modules

All under `src/hooks/api/`:

- **`useMonitoring.ts`** – `useMonitoringOverview`, `useTransactionsSummary`, `useApprovalsSummary`, `useAgentsActivity`, `useRecentActivity(limit?)`
- **`useAgents.ts`** – `useAgents`, `useAgent(id)`, `useCreateAgent()`
- **`useAccounts.ts`** – `useAccounts`, `useAccount(id)`, `useAccountsByAgent(agentId)`, `useCreateAccount()`, `useUpdateAccountStatus()`
- **`useCards.ts`** – `useCards`, `useCard(id)`, `useCardsByAccount(accountId)`, `useCreateCard()`, `useUpdateCardStatus()`, `useToggleCardSpending()`
- **`usePolicies.ts`** – `usePolicies`, `usePolicy(id)`, `usePolicyAssignments()`, `useCreatePolicy()`, `useUpdatePolicyStatus()`
- **`useTransactions.ts`** – `useTransactions(limit?)`, `useTransaction(id)`, `useTransactionsByAccount`, `useTransactionsByAgent`, `useAttemptTransaction()`
- **`useApprovals.ts`** – `useApprovals(status?)`, `useApproval(id)`, `useApprovalByTransaction(transactionId)`, `useApproveApproval()`, `useDeclineApproval()`
- **`useAuditLogs.ts`** – `useAuditLogs(params?)`, `useAuditLog(id)`, `useAuditLogsByEntity(entityType, entityId, limit?)`

Each list/detail hook uses TanStack Query; mutations invalidate the relevant query keys (e.g. agents list, monitoring overview) after success.

---

## 4. Loading / error / empty state strategy

- **Loading**
  - **Stat cards:** `StatCardsSkeleton` (configurable count) while overview/domain list or summary is loading.
  - **Tables:** `TableSkeleton` (configurable rows/cols) while list data is loading.
  - **Inline:** Short “Loading…” text where a single section depends on one query (e.g. approvals summary, recent activity).

- **Error**
  - **Page-level:** `ErrorState` with message from `error instanceof Error ? error.message : "..."` and optional `onRetry` that calls `refetch()` for the failing query (or multiple refetches where several queries are used).

- **Empty**
  - **Tables/lists:** `EmptyState` with title, description, and optional primary action (e.g. “Create Agent”, “Create Account”) when the list array is empty.

Reusable components: `TableSkeleton`, `ErrorState`, `StatCardsSkeleton`, `EmptyState` (existing). All integrated pages use this pattern consistently.

---

## 5. Mutations prepared or implemented

- **Implemented (API + hooks):**
  - Agents: `useCreateAgent()` → `POST /api/v1/agents`
  - Accounts: `useCreateAccount()`, `useUpdateAccountStatus()` → `POST /api/v1/accounts`, `PATCH /api/v1/accounts/:id/status`
  - Cards: `useCreateCard()`, `useUpdateCardStatus()`, `useToggleCardSpending()` → create, status, spending endpoints
  - Policies: `useCreatePolicy()`, `useUpdatePolicyStatus()` → create, status; `usePolicyAssignments()` for list
  - Transactions: `useAttemptTransaction()` → `POST /api/v1/transactions/attempt`
  - Approvals: `useApproveApproval()`, `useDeclineApproval()` → approve/decline; both invalidate approvals and related queries

- **UI wiring:** Buttons/forms for create agent, create account, create card, update account/card status, attempt transaction, approve/decline are not added in this pass. The hooks and API layer are ready so these actions can be connected to modals or detail pages without changing the API layer.

---

## 6. New dependencies added

- **`@tanstack/react-query`** – Used for all server state (queries and mutations), with a single `QueryClient` and `QueryClientProvider` in the root layout.

No other new runtime dependencies.

---

## 7. Data mapping / formatting

- **`src/lib/formatters.ts`**
  - **`formatMinorToCurrency(minor, currency?)`** – Converts minor units to display string (e.g. USD).
  - **`formatDate(iso)`** – Short date (e.g. “Mar 14, 2025”).
  - **`formatDateTime(iso)`** – Date and time; “Today” for same calendar day.
  - **`relativeTime(iso)`** – “just now”, “5 min ago”, “2 hr ago”, “3 days ago”, or fallback to `formatDate`.

- **Status and decision mapping**
  - **`DecisionBadge`** – Supports `ALLOW`, `DENY`, `REVIEW`, `NONE` (backend `TransactionDecision`).
  - **`ApprovalStatusBadge`** – Supports `NONE`, `NOT_REQUIRED`, `PENDING`, `APPROVED`, `DECLINED` (backend approval status).
  - **`PolicyTypeBadge`** – Labels for backend policy types (including `TIME_WINDOW`).

- **IDs and refs:** Tables use existing `MonospaceValue` or truncated IDs (e.g. `id.slice(0, 8)…`) where the API returns UUIDs. No new monospace/ref helpers were added beyond existing components.

---

## 8. Environment

- **`NEXT_PUBLIC_API_BASE_URL`** – Backend base URL (no trailing slash). Not set: client uses `http://localhost:3001`.
- **`apps/web/.env.example`** – Documents `NEXT_PUBLIC_API_BASE_URL` for local development.

No extra env validation was added; the client uses the default when the env is missing.

---

## 9. Confirmation: frontend compiles and runs

- **Build:** `npm run build` in `apps/web` completes successfully.
- **Static generation:** All listed dashboard routes are generated (overview, agents, accounts, cards, policies, transactions, approvals, audit-logs, plus merchants, settings, and landing).
- **Recharts:** The overview activity chart may log a width/height warning during static generation; layout and runtime behavior are unchanged.

To run against the real backend:

1. Set `NEXT_PUBLIC_API_BASE_URL` if the API is not on `http://localhost:3001`.
2. Start the API (e.g. `npm run dev:api` from repo root).
3. Start the web app: `npm run dev` in `apps/web` (or `npm run dev:web` from root).

Empty API responses show empty states; errors show `ErrorState` with retry; loading shows skeletons or “Loading…” as above.
