# CREDD AI AUDIT LOGS AND MONITORING IMPLEMENTATION

## 1. Implemented Audit Log Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/audit-logs` | List audit logs with optional query filters |
| GET | `/api/v1/audit-logs/:id` | Get a single audit log by ID |
| GET | `/api/v1/entities/:entityType/:entityId/audit-logs` | List audit logs for a specific entity |

**Query parameters for GET /api/v1/audit-logs (optional):**

- `entityType` — filter by entity type (e.g. AGENT, ACCOUNT, CARD, POLICY, TRANSACTION, APPROVAL_REQUEST, POLICY_ASSIGNMENT)
- `entityId` — filter by entity ID
- `action` — filter by action (e.g. AGENT_CREATED, ACCOUNT_CREATED)
- `actorType` — filter by actor type
- `actorId` — filter by actor ID
- `limit` — max number of records (1–500, default 100)

There is no public POST endpoint for audit logs. Logs are created only internally via the event bus subscriber.

---

## 2. Implemented Monitoring Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/monitoring/overview` | System-wide counts (agents, accounts, cards, policies, transactions, pending approvals) |
| GET | `/api/v1/monitoring/transactions/summary` | Transaction counts by status and approval state |
| GET | `/api/v1/monitoring/approvals/summary` | Approval request counts by status |
| GET | `/api/v1/monitoring/agents/activity` | Per-agent activity (account/card/transaction counts) |
| GET | `/api/v1/monitoring/recent-activity` | Recent audit log entries (default limit 20) |

**Query parameters for GET /api/v1/monitoring/recent-activity (optional):**

- `limit` — number of recent records (1–100, default 20)

---

## 3. Audit Log Creation Strategy

**Event bus subscription (no changes to existing services).**

- The audit log module subscribes to all relevant domain events in `subscribeAuditLogToEvents()` (called from `auditLogsModule` on app startup).
- For each event, the subscriber builds a `CreateAuditLogEntry` (entityType, entityId, action, actorType, payloadJson) and calls `auditLogsService.createAuditLog()`.
- Failures in the subscriber are caught and ignored (`catch(() => {})`) so a logging failure does not affect the main flow.
- No service outside the audit log module creates audit logs directly; all creation goes through this single subscriber.

**Event → audit log mapping:**

| Event | entityType | entityId | action |
|-------|------------|----------|--------|
| agent.created | AGENT | agentId | AGENT_CREATED |
| agent.updated | AGENT | agentId | AGENT_UPDATED |
| account.created | ACCOUNT | accountId | ACCOUNT_CREATED |
| account.status_changed | ACCOUNT | accountId | ACCOUNT_STATUS_CHANGED |
| card.created | CARD | cardId | CARD_CREATED |
| card.status_changed | CARD | cardId | CARD_STATUS_CHANGED |
| card.spending_toggled | CARD | cardId | CARD_SPENDING_TOGGLED |
| policy.created | POLICY | policyId | POLICY_CREATED |
| policy.updated | POLICY | policyId | POLICY_UPDATED |
| policy.status_changed | POLICY | policyId | POLICY_STATUS_CHANGED |
| policy.assigned | POLICY_ASSIGNMENT | assignmentId | POLICY_ASSIGNED |
| transaction.attempted | TRANSACTION | transactionId | TRANSACTION_ATTEMPTED |
| transaction.approved | TRANSACTION | transactionId | TRANSACTION_APPROVED |
| transaction.declined | TRANSACTION | transactionId | TRANSACTION_DECLINED |
| approval.requested | APPROVAL_REQUEST | approvalId | APPROVAL_REQUESTED |
| approval.approved | APPROVAL_REQUEST | approvalId | APPROVAL_APPROVED |
| approval.declined | APPROVAL_REQUEST | approvalId | APPROVAL_DECLINED |

`actorType` is set to `"SYSTEM"` for all entries (no user context yet).

---

## 4. Repository Methods Added

**Audit logs (`auditLogsRepository`):**

- `create(entry)` — append-only create; returns new log ID.
- `getById(id)` — fetch one log by ID; returns domain `AuditLog` or null.
- `list(filter)` — list logs with optional entityType, entityId, action, actorType, actorId, limit; ordered by `createdAt` desc.
- `listByEntity(entityType, entityId, limit)` — list logs for one entity; ordered by `createdAt` desc.

**Monitoring (`monitoringRepository`):**

- `getOverview()` — Prisma count/aggregate for agents (total + active), accounts (total + active), cards (total + active), policies (total + active), transactions (total), approval requests (pending).
- `getTransactionSummary()` — counts for total, status=approved, status=declined, status=pending, approvalStatus=PENDING.
- `getApprovalsSummary()` — counts for total, PENDING, APPROVED, DECLINED approval requests.
- `getAgentsActivity()` — agents with `_count` for accounts, cards, transactions; returns agentId, agentName, status, accountCount, cardCount, transactionCount.
- `getRecentActivity(limit)` — recent `AuditLog` rows ordered by `createdAt` desc, mapped to `RecentActivityItem` (id, entityType, entityId, action, actorType, actorId, createdAt, payloadJson).

---

## 5. Monitoring Summaries Implemented

- **Overview:** totalAgents, activeAgents, totalAccounts, activeAccounts, totalCards, activeCards, totalPolicies, activePolicies, totalTransactions, pendingApprovals.
- **Transactions summary:** totalTransactions, approvedTransactions (status=approved), declinedTransactions (status=declined), pendingTransactions (status=pending), reviewPendingTransactions (approvalStatus=PENDING).
- **Approvals summary:** totalApprovalRequests, pendingApprovalRequests, approvedApprovalRequests, declinedApprovalRequests.
- **Agents activity:** one row per agent with agentId, agentName, status, accountCount, cardCount, transactionCount.
- **Recent activity:** list of recent audit log records with id, entityType, entityId, action, actorType, actorId, createdAt, payloadJson; default limit 20, max 100 via query.

---

## 6. Example Request/Response Payloads

### GET /api/v1/audit-logs

**Request:** `GET /api/v1/audit-logs?entityType=AGENT&limit=10`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "entityType": "AGENT",
      "entityId": "agent-uuid",
      "action": "AGENT_CREATED",
      "actorType": "SYSTEM",
      "actorId": null,
      "traceId": null,
      "payloadJson": { "agentId": "agent-uuid", "name": "My Agent" },
      "createdAt": "2025-03-14T12:00:00.000Z"
    }
  ]
}
```

### GET /api/v1/audit-logs/:id

**Response (200):** `{ "success": true, "data": { ...auditLog } }`  
**Response (404):** `{ "success": false, "error": { "code": "NOT_FOUND", "message": "Audit log ... not found" } }`

### GET /api/v1/entities/:entityType/:entityId/audit-logs

**Request:** `GET /api/v1/entities/ACCOUNT/account-uuid/audit-logs?limit=20`

**Response (200):** `{ "success": true, "data": [ ...auditLogs ] }`

### GET /api/v1/monitoring/overview

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalAgents": 5,
    "activeAgents": 4,
    "totalAccounts": 10,
    "activeAccounts": 9,
    "totalCards": 8,
    "activeCards": 7,
    "totalPolicies": 3,
    "activePolicies": 3,
    "totalTransactions": 42,
    "pendingApprovals": 2
  }
}
```

### GET /api/v1/monitoring/transactions/summary

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalTransactions": 42,
    "approvedTransactions": 30,
    "declinedTransactions": 8,
    "pendingTransactions": 2,
    "reviewPendingTransactions": 2
  }
}
```

### GET /api/v1/monitoring/approvals/summary

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalApprovalRequests": 5,
    "pendingApprovalRequests": 2,
    "approvedApprovalRequests": 2,
    "declinedApprovalRequests": 1
  }
}
```

### GET /api/v1/monitoring/agents/activity

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "agentId": "uuid",
      "agentName": "Trading Agent",
      "status": "active",
      "accountCount": 2,
      "cardCount": 1,
      "transactionCount": 15
    }
  ]
}
```

### GET /api/v1/monitoring/recent-activity

**Request:** `GET /api/v1/monitoring/recent-activity?limit=20`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "log-uuid",
      "entityType": "TRANSACTION",
      "entityId": "tx-uuid",
      "action": "TRANSACTION_ATTEMPTED",
      "actorType": "SYSTEM",
      "actorId": null,
      "createdAt": "2025-03-14T12:00:00.000Z",
      "payloadJson": { "transactionId": "tx-uuid", "amount": 1000 }
    }
  ]
}
```

---

## 7. Which Existing Workflows Now Generate Audit Logs

All of the following domain events are subscribed to by the audit log module; when they are published, an audit log record is created:

- **Agents:** create agent, update agent  
- **Accounts:** create account, change account status  
- **Cards:** create card, change card status, toggle spending  
- **Policies:** create policy, update policy, change policy status, assign policy to target  
- **Transactions:** transaction attempted, transaction approved, transaction declined  
- **Approvals:** approval requested, approval approved, approval declined  

So after implementation:

- Creating an agent → `AGENT_CREATED` audit log  
- Creating an account → `ACCOUNT_CREATED` audit log  
- Creating a card → `CARD_CREATED` audit log  
- Assigning a policy → `POLICY_ASSIGNED` audit log  
- Attempting a transaction → `TRANSACTION_ATTEMPTED` audit log  
- Approving/declining an approval request → `APPROVAL_APPROVED` / `APPROVAL_DECLINED` audit log  

(and the rest of the listed events similarly).

---

## 8. Audit Log Actions (Prisma Enum)

The `AuditLogAction` enum in the schema was extended with:

- ACCOUNT_STATUS_CHANGED  
- CARD_STATUS_CHANGED  
- CARD_SPENDING_TOGGLED  
- POLICY_UPDATED  
- POLICY_STATUS_CHANGED  
- POLICY_ASSIGNED  
- APPROVAL_APPROVED  
- APPROVAL_DECLINED  

Existing values (AGENT_CREATED, AGENT_UPDATED, ACCOUNT_CREATED, CARD_CREATED, POLICY_CREATED, TRANSACTION_ATTEMPTED, TRANSACTION_APPROVED, TRANSACTION_DECLINED, APPROVAL_REQUESTED, APPROVAL_DECIDED) are unchanged. A migration was added: `prisma/migrations/20250314010000_extend_audit_log_action/migration.sql`.

---

## 9. Module Layout

**Audit logs:** `src/modules/auditLogs/`

- index.ts, module.ts, routes.ts, controller.ts, service.ts, repository.ts, schemas.ts, types.ts, events.ts  
- `events.ts` defines `subscribeAuditLogToEvents()` and is invoked from `module.ts` after registering routes.

**Monitoring:** `src/modules/monitoring/`

- index.ts, module.ts, routes.ts, controller.ts, service.ts, repository.ts, schemas.ts, types.ts  

Both modules are registered in `app.ts` (auditLogs then monitoring).

---

## 10. Error Handling

- **Audit logs:** Invalid ID or entity params → 400 VALIDATION_ERROR. Audit log not found → 404 NOT_FOUND.  
- **Monitoring:** All endpoints return 200 with data; empty or zero counts are valid (e.g. zero agents, empty recent activity). Invalid query (e.g. recent-activity limit out of range) → 400 VALIDATION_ERROR.

---

## 11. Confirmation: Backend Compiles and Runs

- **TypeScript:** `npx tsc --noEmit` completes successfully.  
- **Prisma:** Schema is updated and a migration was added for the new `AuditLogAction` values. If `prisma generate` fails with EPERM on Windows (file lock), retry with no other process using the client.  
- **Architecture:** Routes → controller → service → repository; no Prisma in controllers; audit log creation only via event subscriber; monitoring is read-only.

No frontend, websockets, real-time push, external analytics, or message queue were added. The implementation is read-focused for audit logs and monitoring and fits the existing backend design.
