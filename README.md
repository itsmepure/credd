# Credd AI

**Financial infrastructure for autonomous AI agents.**

Credd AI is a financial control platform that gives each AI agent its own financial identity: accounts, virtual cards, programmable spending rules, approval workflows, and full auditability. Organizations can safely let AI agents perform financial operations while enforcing policies, monitoring activity, and requiring human approval when needed.

---

## Overview

AI agents that spend money need a **financial identity** and **guardrails**. Credd AI provides the infrastructure to:

- **Assign each agent** its own accounts and virtual cards
- **Enforce policies** such as spending limits, merchant allowlists/blocklists, and approval requirements
- **Evaluate every transaction** in real time and decide: Allow, Deny, or send to human review
- **Support human-in-the-loop** approval workflows for high-risk or policy-triggered decisions
- **Record every action** in audit logs for compliance and debugging

The system acts as a **financial control layer** between AI systems and money. Instead of giving agents raw payment credentials, you give them a Credd identity; the platform applies your rules and keeps a full trail of what happened.

---

## Core Features

### Agent identity

Each AI agent is represented as an **Agent** with a unique ID, name, status (active, inactive, suspended, pending), and optional external reference. Agents are the top-level owners of financial resources.

### Credd accounts

**Accounts** belong to an agent and hold balance and currency. Each account has a status (active, frozen, closed), balance and available balance (stored in minor units), and an optional external account reference. Accounts are the ledger for agent funds.

### Virtual cards

**Cards** are linked to an agent and an account. They have last4, brand, network, status, and a **spending enabled** flag. Cards can be frozen or have spending turned off without closing the account. They are the payment instrument used in transaction attempts.

### Policy engine

**Policies** define rules that apply to agents, accounts, or cards. Supported policy types include:

- **Spend limit** — cap amount per period
- **Merchant allowlist / blocklist** — restrict which merchants can be paid
- **Approval required** — force transactions to human review
- **Time window** — allow spending only within configured times

Policies are assigned to a target (agent, account, or card) with a priority. The **transaction engine** evaluates all applicable policies for each attempt and produces a single decision.

### Transaction engine

When a **transaction** is attempted, the backend:

1. Validates agent, account, and optional card and merchant
2. Loads all policies that apply to that context
3. Evaluates each policy (amount, merchant, time, etc.)
4. **Resolves** the combined outcomes into one decision: **ALLOW**, **DENY**, or **REVIEW**
5. If ALLOW → transaction is approved immediately; if DENY → declined with reason; if REVIEW → an **approval request** is created and the transaction stays pending until a human approves or declines

### Approval workflows

**Approval requests** are created when the policy engine returns REVIEW. They capture the transaction ID, requester, reason, and status (PENDING, APPROVED, DECLINED). Operators use the dashboard to approve or decline with an optional reason. The transaction is then updated and audit events are emitted.

### Real-time monitoring

The **monitoring** API exposes an overview, transaction and approval summaries, agent activity, and recent activity. The dashboard uses this for the Overview page and operational visibility.

### Audit logs

Every significant action (agent/account/card creation or update, policy changes, transaction attempts, approval decisions) is written to **audit logs** with entity type, entity ID, action, actor, optional trace ID, and payload. Logs can be filtered by entity type, action, and time for compliance and debugging.

---

## System Architecture

High-level components:

| Layer | Description |
|-------|-------------|
| **Agent identity** | Agents as top-level owners; status and external ref |
| **Accounts** | Per-agent accounts with balance, currency, status |
| **Cards** | Virtual cards linked to account/agent; spending toggle |
| **Policy engine** | Policy types, assignments, and evaluation at transaction time |
| **Transaction engine** | Attempt → load policies → evaluate → resolve → ALLOW/DENY/REVIEW |
| **Approval system** | Approval requests for REVIEW; approve/decline API and dashboard flows |
| **Monitoring** | Overview, summaries, and activity for operators |
| **Audit logs** | Immutable event log for all domain actions |

**Transaction flow:**

```
Transaction attempt
  → Validate agent, account, card, merchant
  → Load policies for (agent, account, card)
  → Evaluate each policy (amount, merchant, time, etc.)
  → Resolve outcomes → Decision (ALLOW / DENY / REVIEW)
  → If ALLOW: mark transaction approved, emit events, audit
  → If DENY: mark declined with reason, emit events, audit
  → If REVIEW: create approval request, mark pending, audit
  → Human approves/declines → update transaction, emit events, audit
```

The backend is **modular** (one module per domain), **API-first** (REST under `/api/v1`), and uses **event-driven** patterns (e.g. transaction and approval events) for audit and future integrations.

---

## Dashboard Overview

The frontend is an **operator control console** for managing agents, accounts, cards, policies, transactions, and approvals.

| Section | Purpose |
|--------|--------|
| **Overview** | Summary metrics, health, recent activity, and charts |
| **Agents** | List agents, create agent, open detail drawer, sort/filter/paginate |
| **Accounts** | List accounts, create account, update status, detail drawer |
| **Cards** | List cards, create card, update status, toggle spending, detail drawer |
| **Policies** | List policies, create policy, assign to agent/account/card |
| **Transactions** | List transactions, attempt transaction, detail drawer, filters |
| **Approvals** | List approval requests, approve/decline, detail drawer |
| **Merchants** | List merchants (created when referenced by transactions) |
| **Audit logs** | List audit events with filters and detail drawer |
| **Settings** | Placeholder for platform preferences |

The UI includes a shared design system, detail drawers for inspecting a single record, URL-synced table state (search, filters, sort, pagination) where applicable, a command palette (Ctrl/Cmd+K), and consistent create/action flows with toasts and error handling.

---

## Tech Stack

| Area | Technologies |
|------|--------------|
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, React Query (TanStack Query), React Hook Form, Zod, Sonner (toasts) |
| **Backend** | Node.js, TypeScript, Fastify, Prisma |
| **Database** | PostgreSQL |
| **Infrastructure** | Docker Compose (PostgreSQL, Redis for local dev) |

The repo is a **monorepo** with npm workspaces: `apps/web`, `apps/api`, and `packages/shared` (shared enums and types).

---

## Getting Started

### Prerequisites

- **Node.js** 18 or later
- **Docker & Docker Compose** (for local PostgreSQL and Redis)
- **npm** (for install and scripts)

### 1. Clone the repository

```bash
git clone <repository-url>
cd creddai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment variables

Copy the example env and adjust if needed:

```bash
cp .env.example .env
```

Required for local runs:

- `DATABASE_URL` — PostgreSQL connection string (default in `.env.example`: `postgresql://credd:credd@localhost:5432/credd`)
- `REDIS_URL` — Redis connection string (default: `redis://localhost:6379`)
- `NEXT_PUBLIC_API_BASE_URL` — Backend URL for the frontend (default: `http://localhost:3001`)

Optional: `API_PORT` (default `3001`), `API_HOST`, `NODE_ENV`, `LOG_LEVEL`.

### 4. Start infrastructure

From the repo root:

```bash
cd infra
docker-compose up -d
```

This starts PostgreSQL on port 5432 and Redis on 6379.

### 5. Database setup

From the repo root:

```bash
cd apps/api
npm run prisma:migrate
npm run prisma:seed
```

Or, if you prefer to push the schema without migrations: `npm run prisma:push` then `npm run prisma:seed`.

### 6. Run the application

**Option A — Run API and web together:**

```bash
npm run dev
```

**Option B — Run separately:**

- Terminal 1 (API): `npm run dev:api` — Fastify on port 3001
- Terminal 2 (Web): `npm run dev:web` — Next.js on port 3000

Open the dashboard at **http://localhost:3000**. The Overview and entity pages will call the API at `NEXT_PUBLIC_API_BASE_URL` (default http://localhost:3001).

---

## Environment Variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string for Prisma (required for API). |
| `REDIS_URL` | Redis connection string (used by backend config; required if the API uses Redis). |
| `API_PORT` | Port the API listens on (default `3001`). |
| `API_HOST` | Host the API binds to (default `0.0.0.0`). |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the API used by the Next.js app (e.g. `http://localhost:3001`). Must be set for the frontend to talk to the backend. |
| `NODE_ENV` | `development` or `production`. |
| `LOG_LEVEL` | Log level for the API (e.g. `info`). |

---

## Development Workflow

### Running the backend

- **Dev (watch):** `npm run dev:api` from root, or `npm run dev` from `apps/api` (uses `tsx watch`).
- **Build:** `npm run build` from `apps/api` (Prisma generate + TypeScript compile).
- **Start (prod):** `node dist/server.js` after build.

### Running the frontend

- **Dev:** `npm run dev:web` from root, or `npm run dev` from `apps/web` (Next.js on port 3000).
- **Build:** `npm run build` from `apps/web`.
- **Start (prod):** `npm run start` from `apps/web` after build.

### Database migrations

- Create/apply migrations: from `apps/api`, run `npm run prisma:migrate`.
- Push schema without migration files: `npm run prisma:push`.
- Open Prisma Studio: `npm run prisma:studio`.
- Seed: `npm run prisma:seed`.

### Code structure

- **Backend:** Domain logic lives under `apps/api/src/modules/<domain>` (e.g. `agents`, `accounts`, `cards`, `policies`, `transactions`, `approvals`, `auditLogs`, `monitoring`, `merchants`). Each module typically has `controller`, `service`, `repository`, `routes`, `schemas`, `types`, and optionally `events`. Shared app wiring is in `config`, `core`, `lib`, and `plugins`.
- **Frontend:** Next.js App Router under `apps/web/src/app`; dashboard routes under `(dashboard)`. Reusable UI in `components` (layout, ui, forms, drawers, providers). API client and React Query hooks in `lib/api` and `hooks/api`.
- **Shared:** `packages/shared` holds shared enums and types used by both API and web; build with `npm run build` in that package.

### Adding a new domain module (API)

1. Add a folder under `apps/api/src/modules/<name>` with `module.ts`, `routes.ts`, `controller.ts`, `service.ts`, `repository.ts`, `schemas.ts`, `types.ts` (and `events.ts` if needed).
2. Register the module in `apps/api/src/app.ts` (e.g. `await app.register(myModule)`).
3. Add any new Prisma models and run migrations.

---

## Folder Structure

```
creddai/
├── apps/
│   ├── api/                    # Backend (Fastify + Prisma)
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Database schema and enums
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   └── src/
│   │       ├── config/         # Env and app config
│   │       ├── core/           # Errors, events, HTTP helpers, constants
│   │       ├── lib/            # Prisma client, event wiring
│   │       ├── modules/        # Domain modules (agents, accounts, cards, etc.)
│   │       ├── plugins/        # CORS, error handler, logger, not-found
│   │       ├── routes/         # Health and other global routes
│   │       ├── app.ts          # Build Fastify app and register modules
│   │       └── server.ts       # Start server and graceful shutdown
│   │
│   └── web/                    # Frontend (Next.js)
│       ├── src/
│       │   ├── app/            # App Router pages and layouts
│       │   │   ├── (dashboard)/ # Dashboard layout and pages
│       │   │   ├── layout.tsx
│       │   │   └── page.tsx
│       │   ├── components/     # Layout, UI, forms, drawers, providers
│       │   ├── hooks/          # React Query and table state hooks
│       │   └── lib/            # API client, formatters, query keys
│       └── package.json
│
├── packages/
│   └── shared/                 # Shared types and enums
│       └── src/
│           └── index.ts
│
├── infra/
│   └── docker-compose.yml      # PostgreSQL and Redis for local dev
│
├── .env.example
├── package.json                # Workspace root and scripts
├── tsconfig.base.json
└── README.md
```

---

## API Overview

The backend exposes REST APIs under the **`/api/v1`** prefix. The frontend uses `NEXT_PUBLIC_API_BASE_URL` (e.g. `http://localhost:3001`) and calls these endpoints.

| Area | Endpoints (examples) | Description |
|------|----------------------|-------------|
| **Health** | `GET /api/v1/health` | Liveness/readiness. |
| **Agents** | `GET/POST /api/v1/agents`, `GET /api/v1/agents/:id` | List, create, get by ID. |
| **Accounts** | `GET/POST /api/v1/accounts`, `GET /api/v1/accounts/:id`, `PATCH .../status`, `GET /api/v1/agents/:agentId/accounts` | CRUD, status, list by agent. |
| **Cards** | `GET/POST /api/v1/cards`, `GET /api/v1/cards/:id`, `PATCH .../status`, `PATCH .../spending`, `GET /api/v1/accounts/:accountId/cards` | CRUD, status, spending toggle, list by account. |
| **Policies** | `GET/POST /api/v1/policies`, `GET /api/v1/policies/:id`, `POST /api/v1/policy-assignments`, `GET /api/v1/policy-assignments`, `GET .../agents/:id/policies`, etc. | Create/list policies, assignments, list by agent/account/card. |
| **Transactions** | `POST /api/v1/transactions/attempt`, `GET /api/v1/transactions`, `GET /api/v1/transactions/:id`, `GET .../accounts/:accountId/transactions`, `GET .../agents/:agentId/transactions` | Attempt transaction, list, list by account/agent. |
| **Approvals** | `GET /api/v1/approvals`, `GET /api/v1/approvals/:id`, `POST /api/v1/approvals/:id/approve`, `POST /api/v1/approvals/:id/decline`, `GET /api/v1/transactions/:id/approval` | List requests, get by ID, approve, decline, get by transaction. |
| **Merchants** | `GET /api/v1/merchants` | List merchants (e.g. referenced by transactions). |
| **Audit logs** | `GET /api/v1/audit-logs`, `GET /api/v1/audit-logs/:id`, `GET /api/v1/entities/:entityType/:entityId/audit-logs` | List events, get by ID, list by entity. |
| **Monitoring** | `GET /api/v1/monitoring/overview`, `GET /api/v1/monitoring/transactions/summary`, `GET /api/v1/monitoring/approvals/summary`, `GET /api/v1/monitoring/agents/activity`, `GET /api/v1/monitoring/recent-activity` | Overview, summaries, and activity for the dashboard. |

Request/response shapes and error format are defined in the backend schemas and consumed by the frontend API client and hooks.

---

## UI Screens

| Page | Purpose |
|------|--------|
| **Overview** | High-level metrics, health, transaction/approval summaries, recent activity, and charts. |
| **Agents** | Table of agents with search, status filter, sort, pagination; create agent; detail drawer. |
| **Accounts** | Table of accounts; create account; update status; detail drawer; side panels (e.g. largest balances). |
| **Cards** | Table of cards; create card; update status; toggle spending; detail drawer. |
| **Policies** | List policies; create policy; assign policy to agent/account/card; assign button per row. |
| **Transactions** | List transactions; attempt transaction (drawer); filters (e.g. decision, approval status); detail drawer. |
| **Approvals** | List approval requests; approve/decline with reason; detail drawer and contextual actions. |
| **Audit logs** | List audit events with filters; detail drawer with event payload. |
| **Merchants** | List merchants. |
| **Settings** | Placeholder for platform and account preferences. |

---

## Security Model

- **Policy enforcement:** Every transaction attempt is evaluated against assigned policies. No bypass; the engine resolves to a single ALLOW/DENY/REVIEW.
- **Human approval:** When the result is REVIEW, funds are not moved until an operator approves or declines the request in the dashboard (or via API).
- **Audit logging:** Domain actions are written to audit logs (who, what, when, entity) to support compliance and forensics.
- **Transaction monitoring:** The monitoring API and dashboard give operators visibility into attempts, decisions, and approvals so they can spot anomalies and respond.

Authentication and authorization (e.g. user identity, API keys, roles) are not implemented in the current codebase; the README and architecture assume they will be added for production.

---

## Future Roadmap

Possible directions (not commitments):

- **Organization and workspace model** — Multi-tenant workspaces and org-level settings.
- **User roles and permissions** — Role-based access for operators and auditors.
- **Real-time monitoring** — Live updates (e.g. WebSockets or SSE) for transactions and approvals.
- **External payment providers** — Integrations to move money (e.g. cards, ACH) based on Credd decisions.
- **Advanced analytics** — Reporting, trends, and export for finance and compliance.

---

## Contributing

1. Open an **issue** for bugs, feature ideas, or documentation improvements.
2. **Fork** the repo and create a branch for your change.
3. Make your changes; keep the existing code style and run `npm run lint` and `npm run format` where applicable.
4. **Test** locally (start infra, run API and web, run Prisma migrations/seed if needed).
5. Open a **pull request** with a clear description and reference any issues.

---

## License

Proprietary. All rights reserved.
