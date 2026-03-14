# CREDD AI TRANSACTION ENGINE IMPLEMENTATION

**Date:** 2025-03-14  
**Scope:** Policy-aware transaction attempt, persistence, approval request creation, events

---

## 1. Implemented Endpoints

| Method | Path | Description |
|--------|------|-------------|
| **POST** | `/api/v1/transactions/attempt` | Attempt a transaction; returns transaction, decision, and optional approvalRequest |
| **GET** | `/api/v1/transactions` | List transactions (optional `?limit=100`, max 500) |
| **GET** | `/api/v1/transactions/:id` | Get transaction by ID |
| **GET** | `/api/v1/accounts/:accountId/transactions` | List transactions for account (optional `?limit`) |
| **GET** | `/api/v1/agents/:agentId/transactions` | List transactions for agent (optional `?limit`) |

All responses use the standardized format: `{ success: true, data: ... }` or `{ success: false, error: { code, message } }`.

---

## 2. Service Methods

| Method | Description |
|--------|-------------|
| `attemptTransaction(input)` | Validates entities and operational readiness; loads active policies for card/account/agent; evaluates policies; resolves decision; persists transaction; creates ApprovalRequest when decision is REVIEW; emits events. Returns `{ transaction, decision, approvalRequest }`. |
| `getTransactionById(id)` | Returns transaction or throws NotFoundError |
| `listTransactions(limit?)` | Returns transactions (default limit 100) |
| `listTransactionsByAccount(accountId, limit?)` | Validates account exists; returns its transactions |
| `listTransactionsByAgent(agentId, limit?)` | Validates agent exists; returns agent’s transactions |

---

## 3. Repository Methods

| Method | Description |
|--------|-------------|
| `createTransaction(data)` | Prisma `transaction.create` with status, decision, approvalStatus, processedAt, declinedReason as needed |
| `getTransactionById(id)` | Prisma `transaction.findUnique` |
| `listTransactions(limit)` | Prisma `transaction.findMany` ordered by requestedAt desc |
| `listTransactionsByAccount(accountId, limit)` | Prisma `transaction.findMany` where accountId |
| `listTransactionsByAgent(agentId, limit)` | Prisma `transaction.findMany` where agentId |
| `createApprovalRequest(data)` | Prisma `approvalRequest.create` (transactionId, requestedByType, requestedReason, status PENDING) |
| `listPoliciesForTransactionContext(agentId, accountId, cardId)` | Loads PolicyAssignment + Policy for AGENT/agentId, ACCOUNT/accountId, and optionally CARD/cardId; filters to active policies; returns policies with priority, sorted by priority ascending |

Repository is the only layer that uses Prisma. Merchants repository has `findById` for merchant existence check.

---

## 4. Policy Evaluation Rules Implemented

Implemented in `engine/policyEvaluator.ts`:

| Policy Type | Behavior |
|-------------|----------|
| **SPEND_LIMIT** | If `amountMinor > limitMinor` → DENY; else ALLOW. No historical spend aggregation. |
| **MERCHANT_ALLOWLIST** | If `merchantId` missing or not in `merchantIds` → DENY; else ALLOW. |
| **MERCHANT_BLOCKLIST** | If `merchantId` in `merchantIds` → DENY; else ALLOW. |
| **APPROVAL_REQUIRED** | If `amountMinor >= thresholdMinor` → REVIEW; else ALLOW. |
| **TIME_WINDOW** | Current hour in timezone (via `Intl.DateTimeFormat`) outside [startHour, endHour) → DENY; else ALLOW. |

Invalid or missing config for a policy type is treated as ALLOW (skip) so one bad policy does not block the transaction.

---

## 5. Decision Precedence Rules

Implemented in `engine/decisionResolver.ts`:

1. If **any** policy outcome is **DENY** → final decision **DENY**.
2. Else if **any** policy outcome is **REVIEW** → final decision **REVIEW**.
3. Else → final decision **ALLOW**.

---

## 6. Events Emitted

| Event | When | Payload |
|-------|------|---------|
| `transaction.attempted` | Always after transaction record is created | `{ transactionId, amount }` |
| `transaction.approved` | When final decision is ALLOW | `{ transactionId }` |
| `transaction.declined` | When final decision is DENY | `{ transactionId, reason? }` |
| `approval.requested` | When final decision is REVIEW | `{ approvalId, amount? }` |

Events are published from the service layer via `transactionEvents`, using the existing event bus.

---

## 7. Approval Request Behavior

- Created **only** when final decision is **REVIEW**.
- Fields: `transactionId`, `requestedByType: "SYSTEM"`, `requestedReason` (decision reason string), `status: PENDING`.
- Returned in the attempt response as `data.approvalRequest` (null when decision is ALLOW or DENY).

---

## 8. Example Request/Response Payloads

**POST /api/v1/transactions/attempt** (201 Created)

Request:

```json
{
  "agentId": "uuid",
  "accountId": "uuid",
  "cardId": "uuid",
  "merchantId": "uuid",
  "amountMinor": 150000,
  "currency": "USD",
  "direction": "DEBIT",
  "metadata": { "source": "agent-runtime" }
}
```

Response (ALLOW):

```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "uuid",
      "agentId": "uuid",
      "accountId": "uuid",
      "cardId": "uuid",
      "merchantId": "uuid",
      "direction": "DEBIT",
      "amountMinor": 150000,
      "currency": "USD",
      "status": "approved",
      "decision": "ALLOW",
      "approvalStatus": "NOT_REQUIRED",
      "requestedAt": "...",
      "processedAt": "...",
      "declinedReason": null,
      "metadataJson": { "source": "agent-runtime" },
      "createdAt": "...",
      "updatedAt": "..."
    },
    "decision": {
      "result": "ALLOW",
      "reason": "All policies allowed",
      "matchedPolicies": [
        { "policyId": "uuid", "policyType": "SPEND_LIMIT", "outcome": "ALLOW" }
      ]
    },
    "approvalRequest": null
  }
}
```

Response (REVIEW) — same structure; `transaction.status` = `"pending"`, `transaction.decision` = `"REVIEW"`, `transaction.approvalStatus` = `"PENDING"`, `decision.result` = `"REVIEW"`, and `approvalRequest` is the created ApprovalRequest object.

**GET /api/v1/transactions** (200) — `data` is an array of Transaction objects.

**Error (agent/account/card/merchant not found, account-agent/card-account/card-agent mismatch, account/card not active, card spending disabled, validation):**

```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Account does not belong to the provided agent"
  }
}
```

---

## 9. Module Structure

```
src/modules/transactions/
  index.ts         — exports module, service, repository, types, AttemptTransactionResult
  module.ts        — registers transaction routes
  routes.ts        — POST attempt, GET list, GET by id, GET by account, GET by agent
  controller.ts    — Zod validation, getLimit from query, sendSuccess/sendError
  service.ts       — attemptTransaction (validation, policy load, evaluate, resolve, persist, approval, events), get/list methods
  repository.ts    — createTransaction, getTransactionById, list*, createApprovalRequest, listPoliciesForTransactionContext
  schemas.ts       — transactionAttemptSchema, transactionIdParamSchema, accountTransactionsParamSchema, agentTransactionsParamSchema
  types.ts         — Transaction, ApprovalRequest, TransactionAttemptInput, PolicyOutcome, MatchedPolicy, TransactionDecisionResult, PolicyWithPriority
  events.ts        — emitAttempted, emitApproved, emitDeclined, emitApprovalRequested
  engine/
    policyEvaluator.ts  — evaluatePolicy(policy, ctx) → { outcome, reason }
    decisionResolver.ts — resolveDecision(matchedPolicies) → { result, reason }
```

---

## 10. Error Cases Handled

- Agent not found, Account not found, Card not found, Merchant not found → NotFoundError (NOT_FOUND, 404).
- Account does not belong to agent, Card does not belong to account/agent → AppError (BAD_REQUEST, 400).
- Account not active, Card not active, Card spending disabled → AppError (BAD_REQUEST, 400).
- Invalid payload → sendError (VALIDATION_ERROR, 400).

---

## 11. Confirmation: Backend Compiles and Runs

- **TypeScript:** `npx tsc --noEmit` completes with no errors.
- **Separation of concerns:** Routes → controller → service → repository; controller does not use Prisma; service uses repositories and engine helpers; repository and merchantsRepository use Prisma only.
- **No settlement, external payment providers, or complex balance mutation** — only transaction and approval request persistence and event emission.
- **Deterministic and extensible:** Policy evaluation is in one place; new policy types can be added in the evaluator; decision precedence is centralized in the resolver.

The Transaction Engine is implemented and ready for use; transaction evaluation is policy-aware and ready for future audit and settlement integration.
