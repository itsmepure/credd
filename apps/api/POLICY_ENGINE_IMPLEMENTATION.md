# CREDD AI POLICY ENGINE IMPLEMENTATION

**Date:** 2025-03-14  
**Scope:** Policy management and assignment layer — policies, assignments, config validation, events

---

## 1. Implemented Endpoints

| Method | Path | Description |
|--------|------|-------------|
| **POST** | `/api/v1/policies` | Create policy (body: name, type, description?, config) |
| **GET** | `/api/v1/policies` | List all policies |
| **GET** | `/api/v1/policies/:id` | Get policy by ID |
| **PATCH** | `/api/v1/policies/:id/status` | Update policy status (body: { status }) |
| **POST** | `/api/v1/policy-assignments` | Assign policy to target (body: policyId, targetType, targetId, priority?) |
| **GET** | `/api/v1/policy-assignments` | List all policy assignments |
| **GET** | `/api/v1/policies/:id/assignments` | List assignments for a policy |
| **GET** | `/api/v1/agents/:agentId/policies` | List policies assigned to an agent |
| **GET** | `/api/v1/accounts/:accountId/policies` | List policies assigned to an account |
| **GET** | `/api/v1/cards/:cardId/policies` | List policies assigned to a card |

All responses use the standardized format: `{ success: true, data: ... }` or `{ success: false, error: { code, message } }`.

---

## 2. Service Methods

| Method | Description |
|--------|-------------|
| `createPolicy(input)` | Creates policy with status=active; emits `policy.created` |
| `getPolicyById(id)` | Returns policy or throws NotFoundError |
| `listPolicies()` | Returns all policies (ordered by createdAt desc) |
| `updatePolicyStatus(id, { status })` | Validates active↔disabled transition; emits `policy.status_changed` |
| `assignPolicy(input)` | Validates policy exists, target exists, no duplicate; default priority 100; emits `policy.assigned` |
| `listPolicyAssignments()` | Returns all assignments |
| `listAssignmentsByPolicyId(policyId)` | Validates policy exists; returns its assignments |
| `listPoliciesByAgent(agentId)` | Validates agent exists; returns policies assigned to agent |
| `listPoliciesByAccount(accountId)` | Validates account exists; returns policies assigned to account |
| `listPoliciesByCard(cardId)` | Validates card exists; returns policies assigned to card |

---

## 3. Repository Methods

| Method | Description |
|--------|-------------|
| `createPolicy(input)` | Prisma `policy.create`; defaults status=active |
| `getPolicyById(id)` | Prisma `policy.findUnique` |
| `listPolicies()` | Prisma `policy.findMany` ordered by createdAt desc |
| `updatePolicyStatus(id, input)` | Prisma `policy.update` |
| `createPolicyAssignment(input)` | Prisma `policyAssignment.create`; priority default 100 |
| `listPolicyAssignments()` | Prisma `policyAssignment.findMany` |
| `listAssignmentsByPolicyId(policyId)` | Prisma `policyAssignment.findMany` where policyId |
| `listPoliciesByTarget(targetType, targetId)` | Joins PolicyAssignment + Policy; returns Policy[] |
| `findExistingAssignment(policyId, targetType, targetId)` | Prisma `policyAssignment.findFirst` for duplicate check |

Repository is the only layer that uses Prisma.

---

## 4. Policy Config Validation Rules

Discriminated validation by `type`; invalid config or type/config mismatch returns VALIDATION_ERROR.

| Type | Config shape |
|------|----------------|
| **SPEND_LIMIT** | `{ limitMinor: number (int ≥ 0), interval: "daily" \| "weekly" \| "monthly" }` |
| **MERCHANT_ALLOWLIST** | `{ merchantIds: string[] }` (each UUID) |
| **MERCHANT_BLOCKLIST** | `{ merchantIds: string[] }` (each UUID) |
| **APPROVAL_REQUIRED** | `{ thresholdMinor: number (int ≥ 0) }` |
| **TIME_WINDOW** | `{ startHour: 0–23, endHour: 0–23, timezone: string (1–64 chars) }` |

Implemented in `schemas.ts` via `z.discriminatedUnion("type", [...])` and `validatePolicyConfig(type, config)` used in the controller before create.

---

## 5. Assignment Rules

- **Policy must exist** — getPolicyById; else NotFoundError.
- **Target entity must exist** — AGENT → agentsRepository.findById; ACCOUNT → accountsRepository.getAccountById; CARD → cardsRepository.getCardById; else NotFoundError.
- **No duplicate assignment** — findExistingAssignment(policyId, targetType, targetId); if found, AppError BAD_REQUEST "This policy is already assigned to this target".
- **Priority** — default 100 when not provided (schema default 100; repository uses input.priority ?? 100).

---

## 6. Events Emitted

| Event | When | Payload |
|-------|------|---------|
| `policy.created` | After policy is created | `{ policyId, type }` |
| `policy.updated` | Reserved for future use | `{ policyId }` |
| `policy.status_changed` | After status update | `{ policyId, previousStatus, newStatus }` |
| `policy.assigned` | After assignment is created | `{ assignmentId, policyId, targetType, targetId }` |

Events are published from the service layer via `policyEvents`, using the existing event bus in `core/events`.

---

## 7. Example Request/Response Payloads

**POST /api/v1/policies** (201 Created)

Request:

```json
{
  "name": "Daily Spend Limit",
  "type": "SPEND_LIMIT",
  "description": "Daily limit for autonomous spending",
  "config": {
    "limitMinor": 500000,
    "interval": "daily"
  }
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Daily Spend Limit",
    "type": "SPEND_LIMIT",
    "status": "active",
    "description": "Daily limit for autonomous spending",
    "configJson": { "limitMinor": 500000, "interval": "daily" },
    "createdAt": "2025-03-14T12:00:00.000Z",
    "updatedAt": "2025-03-14T12:00:00.000Z"
  }
}
```

**POST /api/v1/policy-assignments** (201 Created)

Request:

```json
{
  "policyId": "uuid",
  "targetType": "ACCOUNT",
  "targetId": "uuid",
  "priority": 100
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "policyId": "uuid",
    "targetType": "ACCOUNT",
    "targetId": "uuid",
    "priority": 100,
    "createdAt": "2025-03-14T12:00:00.000Z",
    "updatedAt": "2025-03-14T12:00:00.000Z"
  }
}
```

**GET /api/v1/agents/:agentId/policies** (200 OK) — `data` is an array of Policy objects.

**Error (policy not found, invalid config, invalid transition, target not found, duplicate assignment, validation):**

```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "This policy is already assigned to this target"
  }
}
```

---

## 8. Module Structure

```
src/modules/policies/
  index.ts       — exports module, service, repository, types
  module.ts      — registers policy and assignment routes
  routes.ts      — all POST/GET/PATCH route definitions
  controller.ts  — Zod validation, validatePolicyConfig for create, sendSuccess/sendError
  service.ts     — business rules, target validation, duplicate check, event emission
  repository.ts  — Prisma for Policy and PolicyAssignment, toPolicy/toAssignment mapping
  schemas.ts     — createPolicy (with refine), policyIdParam, updatePolicyStatus,
                   createPolicyAssignment (priority default 100), agentIdParam, accountIdParam, cardIdParam,
                   policyConfigSchema (discriminated union), validatePolicyConfig()
  types.ts       — Policy, PolicyAssignment, CreatePolicyInput, UpdatePolicyStatusInput,
                   CreatePolicyAssignmentInput, PolicyType, PolicyStatus, PolicyTargetType
  events.ts      — policyEvents.emitCreated, emitUpdated, emitStatusChanged, emitAssigned
```

---

## 9. Confirmation: Backend Compiles and Runs

- **TypeScript:** `npx tsc --noEmit` completes with no errors.
- **Patterns:** Routes → controller → service → repository; controller uses response helpers and Zod; service uses repositories and event bus; repository uses Prisma only.
- **Config validation:** Create policy validates config with discriminated union; controller calls `validatePolicyConfig(type, config)` before create and returns 400 on failure.
- **Errors:** Policy not found, target not found → NotFoundError (NOT_FOUND, 404). Invalid config, invalid status transition, duplicate assignment → AppError (BAD_REQUEST, 400). Invalid payload → sendError VALIDATION_ERROR (400).

The Policy Engine is implemented and ready for transaction evaluation to consume policies and assignments.
