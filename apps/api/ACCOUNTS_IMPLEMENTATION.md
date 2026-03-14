# CREDD AI ACCOUNTS SYSTEM IMPLEMENTATION

**Date:** 2025-03-14  
**Scope:** Full Accounts domain — routes, controller, service, repository, events, validation

---

## 1. Implemented Endpoints

| Method | Path | Description |
|--------|------|-------------|
| **POST** | `/api/v1/accounts` | Create account (body: agentId, name, currency?, accountRef?, metadata?) |
| **GET** | `/api/v1/accounts` | List all accounts |
| **GET** | `/api/v1/accounts/:id` | Get account by ID |
| **GET** | `/api/v1/agents/:agentId/accounts` | List accounts owned by agent |
| **PATCH** | `/api/v1/accounts/:id/status` | Update account status (body: { status }) |

All responses use the standardized format: `{ success: true, data: ... }` or `{ success: false, error: { code, message } }`.

---

## 2. Service Methods

| Method | Description |
|--------|-------------|
| `createAccount(input)` | Validates agent exists via agents repository, creates account with defaults (status=active, balanceMinor=0, availableBalanceMinor=0), emits `account.created` |
| `getAccountById(id)` | Returns account or throws NotFoundError |
| `listAccounts()` | Returns all accounts (ordered by createdAt desc) |
| `listAccountsByAgent(agentId)` | Validates agent exists, returns accounts for that agent |
| `updateAccountStatus(id, { status })` | Validates account exists and status transition is allowed, updates, emits `account.status_changed` |

---

## 3. Repository Methods

| Method | Description |
|--------|-------------|
| `createAccount(input)` | Prisma `account.create` with agentId, name, currency, optional accountRef/metadata; defaults: status=active, balanceMinor=0, availableBalanceMinor=0 |
| `getAccountById(id)` | Prisma `account.findUnique`; returns domain Account or null |
| `listAccounts()` | Prisma `account.findMany` ordered by createdAt desc |
| `listAccountsByAgent(agentId)` | Prisma `account.findMany` where agentId, ordered by createdAt desc |
| `updateAccountStatus(id, { status })` | Prisma `account.update`; returns updated Account |

Repository only uses Prisma; no direct use of Prisma in controller or service except agent existence checks via `agentsRepository.findById`.

---

## 4. Events Emitted

| Event | When | Payload |
|-------|------|---------|
| `account.created` | After account is created in DB | `{ accountId, agentId, currency }` |
| `account.status_changed` | After status is updated | `{ accountId, previousStatus, newStatus }` |

Events are published from the service layer via `accountEvents.emitCreated` and `accountEvents.emitStatusChanged`, using the existing event bus in `core/events`.

---

## 5. Status Lifecycle Rules

- **active** → **frozen** allowed  
- **active** → **closed** allowed  
- **frozen** → **active** allowed  
- **closed** → no transition (invalid)

Invalid transitions throw `AppError` with code `BAD_REQUEST` and HTTP 400.

---

## 6. Example API Responses

**POST /api/v1/accounts** (201 Created)

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "agentId": "uuid",
    "name": "Primary USD",
    "accountRef": null,
    "currency": "USD",
    "status": "active",
    "balanceMinor": 0,
    "availableBalanceMinor": 0,
    "metadataJson": null,
    "createdAt": "2025-03-14T12:00:00.000Z",
    "updatedAt": "2025-03-14T12:00:00.000Z"
  }
}
```

**GET /api/v1/accounts** (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "agentId": "uuid",
      "name": "Primary USD",
      "accountRef": null,
      "currency": "USD",
      "status": "active",
      "balanceMinor": 0,
      "availableBalanceMinor": 0,
      "metadataJson": null,
      "createdAt": "2025-03-14T12:00:00.000Z",
      "updatedAt": "2025-03-14T12:00:00.000Z"
    }
  ]
}
```

**GET /api/v1/accounts/:id** (200 OK) — same shape as one account in the list above.

**GET /api/v1/agents/:agentId/accounts** (200 OK) — same as list, filtered by agent.

**PATCH /api/v1/accounts/:id/status** (200 OK) — same as single account; `status` and `updatedAt` reflect the update.

**Error (e.g. Agent not found, Account not found, Invalid status transition, Validation)** (4xx)

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Agent <id> not found"
  }
}
```

---

## 7. Module Structure

```
src/modules/accounts/
  index.ts       — exports module, service, repository, types
  module.ts      — registers account routes with Fastify
  routes.ts      — POST/GET/PATCH route definitions
  controller.ts  — request validation, service calls, sendSuccess/sendError
  service.ts     — business rules, agent checks, status transitions, event emission
  repository.ts  — Prisma CRUD, toAccount mapping
  schemas.ts     — Zod: createAccount, accountIdParam, agentAccountsParam, updateAccountStatus
  types.ts       — Account, CreateAccountInput, UpdateAccountStatusInput
  events.ts      — accountEvents.emitCreated, accountEvents.emitStatusChanged
```

---

## 8. Confirmation: Backend Compiles

- **TypeScript:** `npx tsc --noEmit` completes with no errors.
- **Patterns:** Routes → controller → service → repository; controller uses response helpers; service uses repositories and event bus; repository uses Prisma only.
- **Validation:** CreateAccountRequest (agentId UUID, name, currency 3-letter uppercase, optional accountRef/metadata), AccountIdParam, AgentAccountsParam, UpdateAccountStatusRequest (status enum) are validated with Zod in the controller.
- **Errors:** Agent not found, account not found → NotFoundError (NOT_FOUND, 404). Invalid status transition → AppError (BAD_REQUEST, 400). Invalid payload → sendError VALIDATION_ERROR (400).

The Credd AI backend with the Accounts system is ready for use and for extending with Cards and Policy Engine on top of accounts.
