# CREDD AI CARDS SYSTEM IMPLEMENTATION

**Date:** 2025-03-14  
**Scope:** Full Cards domain — routes, controller, service, repository, events, validation

---

## 1. Implemented Endpoints

| Method | Path | Description |
|--------|------|-------------|
| **POST** | `/api/v1/cards` | Create card (body: agentId, accountId, last4, brand?, network?, cardRef?, metadata?) |
| **GET** | `/api/v1/cards` | List all cards |
| **GET** | `/api/v1/cards/:id` | Get card by ID |
| **GET** | `/api/v1/accounts/:accountId/cards` | List cards for an account |
| **PATCH** | `/api/v1/cards/:id/status` | Update card status (body: { status }) |
| **PATCH** | `/api/v1/cards/:id/spending` | Enable or disable spending (body: { spendingEnabled }) |

All responses use the standardized format: `{ success: true, data: ... }` or `{ success: false, error: { code, message } }`.

---

## 2. Service Methods

| Method | Description |
|--------|-------------|
| `createCard(input)` | Validates agent exists, account exists, and account belongs to agent; creates card with status=active, spendingEnabled=true; emits `card.created` |
| `getCardById(id)` | Returns card or throws NotFoundError |
| `listCards()` | Returns all cards (ordered by createdAt desc) |
| `listCardsByAccount(accountId)` | Validates account exists; returns cards for that account |
| `updateCardStatus(id, { status })` | Validates card exists and status transition is allowed; updates; emits `card.status_changed` |
| `toggleSpending(id, { spendingEnabled })` | Validates card exists and is not terminated; updates spendingEnabled; emits `card.spending_toggled` |

---

## 3. Repository Methods

| Method | Description |
|--------|-------------|
| `createCard(input)` | Prisma `card.create` with agentId, accountId, last4, optional brand/network/cardRef/metadata; defaults: status=active, spendingEnabled=true |
| `getCardById(id)` | Prisma `card.findUnique`; returns domain Card or null |
| `listCards()` | Prisma `card.findMany` ordered by createdAt desc |
| `listCardsByAccount(accountId)` | Prisma `card.findMany` where accountId, ordered by createdAt desc |
| `updateCardStatus(id, { status })` | Prisma `card.update`; returns updated Card |
| `updateSpendingEnabled(id, { spendingEnabled })` | Prisma `card.update`; returns updated Card |

Repository is the only layer that uses Prisma.

---

## 4. Events Emitted

| Event | When | Payload |
|-------|------|---------|
| `card.created` | After card is created in DB | `{ cardId, agentId, accountId }` |
| `card.status_changed` | After status is updated | `{ cardId, previousStatus, newStatus }` |
| `card.spending_toggled` | After spendingEnabled is updated | `{ cardId, spendingEnabled }` |

Events are published from the service layer via `cardEvents`, using the existing event bus in `core/events`.

---

## 5. Status Lifecycle Rules

- **active** → **frozen** or **terminated** allowed  
- **frozen** → **active** allowed  
- **terminated** → no transition (invalid)

Invalid transitions throw `AppError` with code `BAD_REQUEST` and HTTP 400.

**Spending toggle:** Allowed only when card status is not `terminated`; otherwise throws `AppError` (BAD_REQUEST, 400).

---

## 6. Example API Responses

**Success (e.g. POST create, GET one/list, PATCH status/spending):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "agentId": "uuid",
    "accountId": "uuid",
    "cardRef": null,
    "last4": "4242",
    "brand": "visa",
    "network": "visa",
    "status": "active",
    "spendingEnabled": true,
    "metadataJson": null,
    "createdAt": "2025-03-14T12:00:00.000Z",
    "updatedAt": "2025-03-14T12:00:00.000Z"
  }
}
```

**Error (agent/account/card not found, account-agent mismatch, invalid transition, validation):**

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

## 7. Module Structure

```
src/modules/cards/
  index.ts       — exports module, service, repository, types
  module.ts      — registers card routes with Fastify
  routes.ts      — POST/GET/PATCH route definitions
  controller.ts  — request validation, service calls, sendSuccess/sendError
  service.ts     — business rules, agent/account checks, status transitions, spending toggle, event emission
  repository.ts  — Prisma CRUD, toCard mapping
  schemas.ts     — Zod: createCard (last4 exactly 4 digits), cardIdParam, accountCardsParam, updateCardStatus, toggleCardSpending
  types.ts       — Card, CreateCardInput, UpdateCardStatusInput, ToggleCardSpendingInput
  events.ts      — cardEvents.emitCreated, emitStatusChanged, emitSpendingToggled
```

---

## 8. Error Cases Handled

- **Agent not found** — NotFoundError (NOT_FOUND, 404)  
- **Account not found** — NotFoundError (NOT_FOUND, 404)  
- **Account-agent mismatch** — AppError (BAD_REQUEST, 400)  
- **Card not found** — NotFoundError (NOT_FOUND, 404)  
- **Invalid status transition** — AppError (BAD_REQUEST, 400)  
- **Toggle spending on terminated card** — AppError (BAD_REQUEST, 400)  
- **Invalid payload** — sendError (VALIDATION_ERROR, 400)  

---

## 9. Confirmation: Backend Compiles

- **TypeScript:** `npx tsc --noEmit` completes with no errors.
- **Patterns:** Routes → controller → service → repository; controller uses response helpers only; service uses agents/accounts/cards repositories and event bus; repository uses Prisma only.
- **Validation:** CreateCardRequest (agentId, accountId UUIDs; last4 exactly 4 digits; optional brand, network, cardRef, metadata), CardIdParam, AccountCardsParam, UpdateCardStatusRequest (status enum), ToggleCardSpendingRequest (spendingEnabled boolean) are validated with Zod in the controller.

The Credd AI backend Cards system is implemented and ready for use and for extending with transactions and policy enforcement.
