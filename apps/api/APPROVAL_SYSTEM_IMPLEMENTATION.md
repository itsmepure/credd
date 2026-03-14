# CREDD AI APPROVAL SYSTEM IMPLEMENTATION

## 1. Implemented Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/approvals` | List approval requests (optional `?status=PENDING` filter) |
| GET | `/api/v1/approvals/:id` | Get approval request by ID |
| POST | `/api/v1/approvals/:id/approve` | Approve a pending request |
| POST | `/api/v1/approvals/:id/decline` | Decline a pending request |
| GET | `/api/v1/transactions/:id/approval` | Get the approval request for a transaction |

**Route registration order:** The approvals module is registered **before** the transactions module in `app.ts` so that `GET /api/v1/transactions/:id/approval` is matched before the generic `GET /api/v1/transactions/:id`, avoiding incorrect param capture.

---

## 2. Service Methods

- **`listApprovals(status?: string)`** — Returns all approval requests, optionally filtered by status (e.g. `PENDING`).
- **`getApprovalById(id)`** — Returns a single approval request; throws `NotFoundError` if missing.
- **`getApprovalByTransactionId(transactionId)`** — Returns the approval request for a transaction; throws `NotFoundError` if none.
- **`approveApprovalRequest(id, input)`** — Validates approval is PENDING and transaction is PENDING, then performs atomic approve (approval + transaction update), emits events, returns `{ approval, transaction }`.
- **`declineApprovalRequest(id, input)`** — Same validation, atomic decline, event emission, returns `{ approval, transaction }`.

---

## 3. Repository Methods

- **`getApprovalById(id)`** — Prisma `findUnique`; returns domain `ApprovalRequest` or `null`.
- **`listApprovals(status?)`** — Prisma `findMany` with optional status filter; returns `ApprovalRequest[]`.
- **`getApprovalByTransactionId(transactionId)`** — Prisma `findUnique` on `transactionId`; returns approval or `null`.
- **`getTransactionById(id)`** — Prisma `findUnique` on Transaction; returns domain `Transaction` or `null`.
- **`approveApprovalRequest(id, input)`** — Runs inside `prisma.$transaction`: conditional `updateMany` on ApprovalRequest where `id` and `status: PENDING`; if no row updated, throws (already processed / not found); else loads approval and updates Transaction (approvalStatus, status, decision, processedAt). Returns `{ approval, transaction }`.
- **`declineApprovalRequest(id, input)`** — Same pattern: conditional `updateMany` on approval (PENDING only), then update Transaction (approvalStatus, status, decision, declinedReason, processedAt). Returns `{ approval, transaction }`.

---

## 4. Approval Workflow Rules

1. **Existence:** Approval request and related transaction must exist.
2. **Status:** Approval request must be `PENDING` before approve/decline.
3. **Transaction approval state:** Transaction must have `approvalStatus === "PENDING"` before final decision.
4. **Approve:**  
   - ApprovalRequest: `status = APPROVED`, `reviewerId`, `reviewedAt = now`, `decisionReason` (optional).  
   - Transaction: `approvalStatus = APPROVED`, `status = approved`, `decision = ALLOW`, `processedAt = now`.
5. **Decline:**  
   - ApprovalRequest: `status = DECLINED`, `reviewerId`, `reviewedAt = now`, `decisionReason` (required).  
   - Transaction: `approvalStatus = DECLINED`, `status = declined`, `decision = DENY`, `declinedReason = decisionReason`, `processedAt = now`.
6. **Double-processing:** If the approval is already APPROVED or DECLINED, the service returns a 400 with a clear message; the repository uses conditional `updateMany(where: { id, status: "PENDING" })` so concurrent requests are also safe (one succeeds, others get 0 rows and throw, then mapped to 400 in service).

---

## 5. Atomic Update Strategy

- **Prisma transaction:** Both approval and transaction updates run inside a single `prisma.$transaction(async (tx) => { ... })`.
- **Conditional update:** Approve/decline use `updateMany({ where: { id, status: "PENDING" }, data: { ... } })`. If `count === 0`, the repository throws; the service catches and converts to `AppError(ErrorCodes.BAD_REQUEST, message, 400)` so the API returns a consistent error for “already processed” or “not found”.
- No direct Prisma in controllers or business logic; repository is the only layer that touches the DB.

---

## 6. Events Emitted

- **On approve:**  
  - `approval.approved` — payload: `{ approvalId, transactionId }`.  
  - `transaction.approved` — payload: `{ transactionId }`.
- **On decline:**  
  - `approval.declined` — payload: `{ approvalId, transactionId, reason? }`.  
  - `transaction.declined` — payload: `{ transactionId, reason? }`.

Event types are defined in `src/core/events/eventTypes.ts` and emitted from `src/modules/approvals/events.ts` in the service after a successful approve/decline.

---

## 7. Example Request/Response Payloads

### GET /api/v1/approvals

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "transactionId": "uuid",
      "status": "PENDING",
      "requestedByType": "POLICY",
      "requestedReason": "Approval required by policy",
      "reviewerId": null,
      "reviewedAt": null,
      "decisionReason": null,
      "createdAt": "2025-03-14T00:00:00.000Z",
      "updatedAt": "2025-03-14T00:00:00.000Z"
    }
  ]
}
```

### GET /api/v1/approvals?status=PENDING

Same shape; `data` is filtered to approvals with `status === "PENDING"`.

### GET /api/v1/approvals/:id

**Response (200):** `{ "success": true, "data": { ...approvalRequest } }`  
**Response (404):** `{ "success": false, "error": { "code": "NOT_FOUND", "message": "Approval request ... not found" } }`

### GET /api/v1/transactions/:id/approval

**Response (200):** `{ "success": true, "data": { ...approvalRequest } }`  
**Response (404):** `{ "success": false, "error": { "code": "NOT_FOUND", "message": "No approval request found for transaction ..." } }`

### POST /api/v1/approvals/:id/approve

**Request:**
```json
{
  "reviewerId": "ops-user-001",
  "decisionReason": "Approved after manual review"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "approval": {
      "id": "uuid",
      "transactionId": "uuid",
      "status": "APPROVED",
      "requestedByType": "POLICY",
      "requestedReason": "...",
      "reviewerId": "ops-user-001",
      "reviewedAt": "2025-03-14T00:00:00.000Z",
      "decisionReason": "Approved after manual review",
      "createdAt": "...",
      "updatedAt": "..."
    },
    "transaction": {
      "id": "uuid",
      "decision": "ALLOW",
      "status": "approved",
      "approvalStatus": "APPROVED",
      "processedAt": "2025-03-14T00:00:00.000Z",
      "declinedReason": null,
      ...
    }
  }
}
```

### POST /api/v1/approvals/:id/decline

**Request:**
```json
{
  "reviewerId": "ops-user-001",
  "decisionReason": "Merchant category not allowed for this workflow"
}
```

**Response (200):** Same shape as approve; `data.approval.status` is `DECLINED`, `data.transaction.decision` is `DENY`, `data.transaction.declinedReason` is the provided `decisionReason`.

**Error (400 — already processed):**
```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Approval request is already APPROVED"
  }
}
```

**Error (400 — invalid payload):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "decisionReason is required for decline"
  }
}
```

---

## 8. Validation (Zod)

- **ApprovalIdParam:** `id` — required UUID.
- **TransactionApprovalParam:** `id` — required UUID (transaction ID for `GET /api/v1/transactions/:id/approval`).
- **ApproveApprovalRequest:** `reviewerId` required non-empty string; `decisionReason` optional (max 1000 chars).
- **DeclineApprovalRequest:** `reviewerId` required; `decisionReason` required (min 1, max 1000 chars).

---

## 9. Error Cases (Standardized)

- **Approval request not found** — `NotFoundError` → 404, `NOT_FOUND`.
- **Transaction not found** — `NotFoundError` → 404, `NOT_FOUND`.
- **Approval already processed** — `AppError` → 400, `BAD_REQUEST`, message e.g. "Approval request is already APPROVED".
- **Transaction not pending approval** — `AppError` → 400, `BAD_REQUEST`, "Transaction is not pending approval".
- **Invalid payload (validation)** — 400, `VALIDATION_ERROR`, Zod error message.

---

## 10. Module Structure

```
src/modules/approvals/
  index.ts       — re-exports module, service, repository, types
  module.ts      — registers approvalRoutes with Fastify
  routes.ts      — GET/POST routes listed above
  controller.ts  — HTTP only: Zod parse, call service, sendSuccess/sendError
  service.ts     — business rules, event emission, error mapping
  repository.ts  — Prisma only: CRUD + atomic approve/decline
  schemas.ts     — Zod schemas and inferred types
  types.ts       — ApprovalRequest, ApproveApprovalInput, DeclineApprovalInput, etc.
  events.ts      — approval.approved, approval.declined, transaction.approved, transaction.declined
```

---

## 11. Confirmation: Backend Compiles and Runs

- **TypeScript:** `npx tsc --noEmit` completes successfully.
- **Architecture:** Routes → controller → service → repository; no Prisma in controller or service business logic; events emitted from service after successful approve/decline.
- **Verification:** With the database and env configured, you can:
  1. `GET /api/v1/approvals` — list (and optionally filter by status).
  2. `GET /api/v1/approvals/:id` — get by ID.
  3. `GET /api/v1/transactions/:id/approval` — get approval for a transaction.
  4. `POST /api/v1/approvals/:id/approve` with body `{ reviewerId, decisionReason? }` — approval and transaction become APPROVED/approved.
  5. `POST /api/v1/approvals/:id/decline` with body `{ reviewerId, decisionReason }` — approval and transaction become DECLINED/declined, `declinedReason` set.
  6. Calling approve or decline again on the same approval returns 400 with “already processed”.

Authentication, role checks, notification delivery, async workflow engine, and UI were not implemented, as specified.
