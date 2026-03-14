# CREDD AI MUTATIONS UI LAYER IMPLEMENTATION

## 1. Mutation flows implemented

| # | Flow | Trigger | UI | Endpoint | Notes |
|---|------|---------|-----|----------|--------|
| 1 | **Create Agent** | Agents page · "Create Agent" (header + empty state) | FormModal | `POST /api/v1/agents` | Fields: name, status. Success toast, close, refetch agents + monitoring. |
| 2 | **Create Account** | Accounts page · "Create Account" | FormDrawer | `POST /api/v1/accounts` | Fields: agentId (select from API), name, currency, accountRef optional. |
| 3 | **Create Card** | Cards page · "Create Card" | FormDrawer | `POST /api/v1/cards` | Fields: agentId, accountId (filtered by agent), last4 (4 digits), brand, network, cardRef optional. |
| 4 | **Create Policy** | Policies page · "Create policy" | FormDrawer | `POST /api/v1/policies` | Fields: name, type, description optional. Config is dynamic by type (see below). |
| 5 | **Assign Policy** | Policies page · "Assign policy" (header) or row "Assign" | FormModal | `POST /api/v1/policy-assignments` | Fields: policyId (preselect from row when opened from row), targetType, targetId (options by type), priority. |
| 6 | **Update Account Status** | Accounts table · "Status" action | FormModal | `PATCH /api/v1/accounts/:id/status` | Select new status (active / frozen / closed). |
| 7 | **Update Card Status** | Cards table · "Status" action | FormModal | `PATCH /api/v1/cards/:id/status` | Select new status (active / frozen / terminated). |
| 8 | **Toggle Card Spending** | Cards table · "Enable spending" / "Disable spending" | ConfirmDialog | `PATCH /api/v1/cards/:id/spending` | Confirm then set `spendingEnabled` to opposite of current. |
| 9 | **Attempt Transaction** | Transactions page · "Attempt transaction" | FormDrawer | `POST /api/v1/transactions/attempt` | Agent, account (by agent), card optional (by account), direction (DEBIT/CREDIT), amount (minor), currency, merchantId optional. Success toast includes decision. |
| 10 | **Approve Request** | Approvals table · "Approve" (PENDING rows) | FormModal | `POST /api/v1/approvals/:id/approve` | reviewerId, decisionReason optional. |
| 11 | **Decline Request** | Approvals table · "Decline" (PENDING rows) | FormModal | `POST /api/v1/approvals/:id/decline` | reviewerId, decisionReason required. |

**Create Policy config by type**

- **SPEND_LIMIT:** limitMinor (number), interval (daily | weekly | monthly).
- **MERCHANT_ALLOWLIST / MERCHANT_BLOCKLIST:** merchantIds (comma-separated text, parsed to array).
- **APPROVAL_REQUIRED:** thresholdMinor (number).
- **TIME_WINDOW:** startHour, endHour (0–23), timezone.

---

## 2. Reusable form/action components created

All under `src/components/ui/` (and used by forms under `src/components/forms/`):

| Component | Purpose |
|-----------|--------|
| **FormModal** | Centered modal with title, optional description, and children (form content). Width: sm / md / lg. Backdrop close + Escape. |
| **FormDrawer** | Right-side drawer with title, optional description, scrollable body. Same close behavior. |
| **FormField** | Label, optional hint, error message, and a single child (input/select/textarea). Optional `htmlFor`. |
| **FormSection** | Section title + optional description + children. Used to group policy config. |
| **SubmitBar** | Border-top area with optional error line, submit button (with loading state), cancel button, and optional extra actions. |
| **ConfirmDialog** | Modal with title, description, optional body, confirm + cancel. Variant: primary or danger. Loading state. |
| **InlineError** | Short error text in danger color. |
| **Input** | Styled text input; `error` prop for border; `forwardRef` for react-hook-form. |
| **SelectField** | Styled select with `options`, optional `placeholder`, `error`; `forwardRef`. |
| **TextareaField** | Styled textarea; `error`; `forwardRef`. |

These are exported from `@/components/ui` and used consistently across all mutation forms.

---

## 3. Validation / form strategy

- **Library:** `react-hook-form` + `@hookform/resolvers/zod` + `zod`.
- **Pattern:** Each form defines a Zod schema and uses `useForm<FormData>({ resolver: zodResolver(schema), defaultValues })`. Fields are registered with `register()` or used with `watch()` for dependent dropdowns (e.g. account by agent, card by account).
- **Client-side:** All required fields and formats (e.g. last4 length and digits, amount > 0, reviewer reason for decline) are validated before submit. Backend errors are surfaced via toast and/or SubmitBar error.
- **Policy config:** Config is built in the form from type-specific fields and sent as a single `config` object; no separate Zod discriminated union on the client (backend validates shape).

---

## 4. Toast / feedback strategy

- **Library:** `sonner`.
- **Setup:** `ToastProvider` in root layout renders `<Toaster />` with theme-friendly classNames (e.g. `rounded-card`, `border`, `bg-surface-1`, success/error border accents).
- **Usage:**
  - **Success:** `toast.success("Agent created")` (and similar for each mutation). Attempt transaction also includes a short description (e.g. decision + amount).
  - **Error:** `toast.error(message)` with `message` from `e instanceof Error ? e.message : "..."` for failed mutations.
- **No redesign:** Toasts are minimal and aligned with the existing design system.

---

## 5. Query invalidation strategy

Mutations use existing TanStack Query hooks; invalidation is already implemented there:

- **Create Agent:** `queryKeys.agents.all`, `queryKeys.monitoring.overview`.
- **Create Account:** `accounts.all`, `monitoring.overview`.
- **Create Card:** `cards.all`, `monitoring.overview`.
- **Create Policy:** `policies.all`, `monitoring.overview`.
- **Assign Policy:** `policies.assignments`, `policies.all` (via new `useCreatePolicyAssignment`).
- **Update Account Status:** `accounts.all`, `accounts.detail(id)`, `monitoring.overview`.
- **Update Card Status / Toggle Spending:** `cards.all`, `cards.detail(id)`.
- **Attempt Transaction:** `transactions.all`, `monitoring.overview`, `monitoring.transactionsSummary`, `approvals.all`.
- **Approve / Decline:** `approvals.all`, `approvals.detail(id)`, `monitoring.overview`, `monitoring.approvalsSummary`, `transactions.all`.

No extra invalidation logic was added in the UI layer; it is centralized in the hooks.

---

## 6. New dependencies added

- **react-hook-form** – Form state and validation wiring.
- **@hookform/resolvers** – Zod resolver for react-hook-form.
- **zod** – Schema and validation (used in forms and optionally elsewhere).
- **sonner** – Toasts for success and error feedback.

---

## 7. UX decisions

- **Modals vs drawers:** Create Agent and Assign Policy use modals (compact). Create Account, Create Card, Create Policy, and Attempt Transaction use drawers to allow longer forms without crowding.
- **Row actions:** Accounts: "Status" + "View". Cards: "Status", "Enable/Disable spending" (when active), "View". Policies: "Assign" + "View". Approvals: "Approve" and "Decline" for PENDING; "View" otherwise.
- **Cascading selects:** Account and card options are filtered by selected agent and account so only valid combinations are submitted.
- **Assign policy preselect:** Opening "Assign" from a policy row preselects that policy in the Assign Policy form (and resets form when modal opens).
- **Toggle spending:** Single confirm dialog with clear copy (e.g. "Enable card spending?" / "Disable card spending?") and current state shown.
- **Approve/Decline:** Same layout (reviewerId + reason); decline requires reason. Approval ID and transaction ID are shown in the modal description.
- **Attempt transaction:** Direction (DEBIT/CREDIT) is required to match backend. Success path closes the drawer and shows a toast with decision and amount; no in-drawer result view to keep the flow simple.

---

## 8. Confirmation: frontend compiles and runs

- **Build:** `npm run build` in `apps/web` completes successfully.
- **Static generation:** All dashboard routes build (agents, accounts, cards, policies, transactions, approvals, etc.).
- **Types:** No `any` in the new form or mutation code; payloads and responses are typed via existing API types and Zod schemas.

To verify flows manually:

1. Start API and web app (e.g. `npm run dev` in repo root or `npm run dev:web` in `apps/web`).
2. Use each trigger (header buttons, row actions) and submit with valid data; confirm toasts and list/overview refresh.
3. Test validation (e.g. empty name, invalid last4, missing decline reason) and backend error handling (e.g. invalid IDs) to confirm messages and loading states.
