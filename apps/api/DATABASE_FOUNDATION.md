# Credd AI — Database & Persistence Foundation

## Summary

Prisma ORM and a production-minded PostgreSQL schema are in place. The agents module uses Prisma for persistence; other modules have repository scaffolding ready for implementation.

## Prisma Setup

- **Schema:** `prisma/schema.prisma`
- **Client:** Singleton in `src/lib/prisma.ts` (dev hot-reload safe)
- **Migrations:** `prisma/migrations/` — initial migration `20250314000000_init_core_financial_schema`
- **Scripts (from repo root or `apps/api`):**
  - `npm run prisma:generate` — generate Prisma client
  - `npm run prisma:migrate` — run migrations (dev; requires DB)
  - `npm run prisma:push` — push schema without migration files
  - `npm run prisma:studio` — open Prisma Studio
  - `npm run prisma:seed` — run seed script

`DATABASE_URL` is read from the environment (e.g. `.env`). Example: `postgresql://credd:credd@localhost:5432/credd`.

## Schema Overview

| Model | Purpose |
|-------|---------|
| **Agent** | AI agent identity (name, status, optional externalRef, metadata) |
| **Account** | Financial account per agent (currency, balanceMinor, availableBalanceMinor) |
| **Card** | Virtual card linked to account/agent (last4, brand, status, spendingEnabled) |
| **Merchant** | Merchant descriptors (name, mcc, countryCode) |
| **Policy** | Policy definition (type, configJson) |
| **PolicyAssignment** | Policy attached to agent/account/card (targetType, targetId, priority) |
| **Transaction** | Transaction record (direction, amountMinor, status, decision, approvalStatus) |
| **ApprovalRequest** | Approval request per transaction (status, reviewerId, decisionReason) |
| **AuditLog** | Append-only audit events (entityType, entityId, action, actorType, payloadJson) |

IDs are UUIDs (`@default(uuid())`). Timestamps: `createdAt`, `updatedAt`; `AuditLog` has `created_at` only. Money uses integer minor units (`balanceMinor`, `amountMinor`, etc.). Indexes and unique constraints are in place as specified.

## Enum Alignment with `packages/shared`

Prisma enums use **lowercase values** where the API or shared package exposes the same (e.g. `AgentStatus`: `active`, `pending`, `suspended`, `inactive`). That matches `@credd-ai/shared` `AgentStatus` (`Active = "active"`, etc.), so no mapping layer is needed for agent status in the API. Other enums (e.g. `PolicyType`, `TransactionDirection`) use the values required by the domain and may be mapped in the API if shared enums are introduced later.

## Repository Integration

- **Agents:** Full Prisma implementation in `modules/agents/repository.ts`. `findAll`, `findById`, `create`; `create` uses DB-generated UUID. Service and events unchanged; responses and errors stay standardized.
- **Accounts, Cards, Policies, Transactions, Approvals, Merchants:** Repository files with `findAll()` using Prisma; modules still return empty arrays until business logic is added.
- **Audit logs:** `modules/auditLogs/repository.ts` with `create(entry)` for append-only audit entries. Ready for event consumers to persist audit events.

## Migration Status

- Initial migration SQL is in `prisma/migrations/20250314000000_init_core_financial_schema/migration.sql`.
- Apply with PostgreSQL running: set `DATABASE_URL`, then from `apps/api`: `npm run prisma:migrate` (or `npx prisma migrate deploy` in CI).
- If the DB is empty and you prefer not to use migrations: `npm run prisma:push` to sync the schema.

## Seeding

- **Script:** `prisma/seed.ts` (run via `npm run prisma:seed` from `apps/api` or root with workspace).
- Seeds: 2 agents, 1 account, 1 card, 1 policy (all with fixed UUIDs for stable dev data).
- Requires DB and applied migration (or pushed schema).

## Verification

1. Start PostgreSQL (e.g. `infra/docker-compose up -d`).
2. Set `DATABASE_URL` in `.env`.
3. From `apps/api`: `npm run prisma:migrate` then `npm run prisma:seed`.
4. Start API: `npm run dev:api` (from repo root).
5. Test: `GET /health`, `GET /api/v1/health`, `GET /api/v1/agents`, `POST /api/v1/agents` (body: `{ "name": "Test" }`), `GET /api/v1/agents/:id`.

## Assumptions

- PostgreSQL is used for all relational data; Redis is not part of this step.
- No auth: no user/session tables or auth middleware.
- No banking/card-issuing provider integration: schema is ready for future references (e.g. `transactionRef`, `cardRef`).
- Policy evaluation is not implemented; only policy and assignment storage exists.
- Audit log is append-only; no update/delete. Event-to-audit wiring (e.g. on `agent.created`) can be added in a follow-up step.
