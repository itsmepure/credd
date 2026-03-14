-- CreateEnum
CREATE TYPE "AgentStatus" AS ENUM ('active', 'inactive', 'suspended', 'pending');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('active', 'frozen', 'closed');

-- CreateEnum
CREATE TYPE "CardStatus" AS ENUM ('active', 'frozen', 'terminated');

-- CreateEnum
CREATE TYPE "PolicyType" AS ENUM ('SPEND_LIMIT', 'MERCHANT_ALLOWLIST', 'MERCHANT_BLOCKLIST', 'APPROVAL_REQUIRED', 'TIME_WINDOW');

-- CreateEnum
CREATE TYPE "PolicyStatus" AS ENUM ('active', 'disabled');

-- CreateEnum
CREATE TYPE "PolicyTargetType" AS ENUM ('AGENT', 'ACCOUNT', 'CARD');

-- CreateEnum
CREATE TYPE "TransactionDirection" AS ENUM ('DEBIT', 'CREDIT');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('attempted', 'pending', 'approved', 'declined', 'settled', 'reversed');

-- CreateEnum
CREATE TYPE "TransactionDecision" AS ENUM ('ALLOW', 'DENY', 'REVIEW', 'NONE');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('NOT_REQUIRED', 'PENDING', 'APPROVED', 'DECLINED');

-- CreateEnum
CREATE TYPE "ApprovalRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'DECLINED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "AuditLogAction" AS ENUM ('AGENT_CREATED', 'AGENT_UPDATED', 'ACCOUNT_CREATED', 'CARD_CREATED', 'POLICY_CREATED', 'TRANSACTION_ATTEMPTED', 'TRANSACTION_APPROVED', 'TRANSACTION_DECLINED', 'APPROVAL_REQUESTED', 'APPROVAL_DECIDED');

-- CreateTable
CREATE TABLE "Agent" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" "AgentStatus" NOT NULL DEFAULT 'pending',
    "externalRef" TEXT,
    "description" TEXT,
    "metadata_json" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Agent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "account_ref" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "AccountStatus" NOT NULL DEFAULT 'active',
    "balance_minor" INTEGER NOT NULL DEFAULT 0,
    "available_balance_minor" INTEGER NOT NULL DEFAULT 0,
    "metadata_json" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Card" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "card_ref" TEXT,
    "last4" TEXT,
    "brand" TEXT,
    "network" TEXT,
    "status" "CardStatus" NOT NULL DEFAULT 'active',
    "spending_enabled" BOOLEAN NOT NULL DEFAULT true,
    "metadata_json" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Card_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Merchant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "merchant_ref" TEXT,
    "mcc" TEXT,
    "country_code" TEXT,
    "metadata_json" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Merchant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Policy" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "PolicyType" NOT NULL,
    "status" "PolicyStatus" NOT NULL DEFAULT 'active',
    "description" TEXT,
    "config_json" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Policy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyAssignment" (
    "id" TEXT NOT NULL,
    "policy_id" TEXT NOT NULL,
    "target_type" "PolicyTargetType" NOT NULL,
    "target_id" TEXT NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PolicyAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "card_id" TEXT,
    "merchant_id" TEXT,
    "transaction_ref" TEXT,
    "direction" "TransactionDirection" NOT NULL,
    "amount_minor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "TransactionStatus" NOT NULL DEFAULT 'attempted',
    "decision" "TransactionDecision" NOT NULL DEFAULT 'NONE',
    "approval_status" "ApprovalStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
    "requested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMP(3),
    "settled_at" TIMESTAMP(3),
    "declined_reason" TEXT,
    "metadata_json" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApprovalRequest" (
    "id" TEXT NOT NULL,
    "transaction_id" TEXT NOT NULL,
    "status" "ApprovalRequestStatus" NOT NULL DEFAULT 'PENDING',
    "requested_by_type" TEXT NOT NULL,
    "requested_reason" TEXT,
    "reviewer_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "decision_reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApprovalRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "action" "AuditLogAction" NOT NULL,
    "actor_type" TEXT NOT NULL,
    "actor_id" TEXT,
    "trace_id" TEXT,
    "payload_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Agent_externalRef_key" ON "Agent"("externalRef");

-- CreateIndex
CREATE INDEX "Agent_externalRef_idx" ON "Agent"("externalRef");

-- CreateIndex
CREATE UNIQUE INDEX "Account_account_ref_key" ON "Account"("account_ref");

-- CreateIndex
CREATE INDEX "Account_agent_id_idx" ON "Account"("agent_id");

-- CreateIndex
CREATE UNIQUE INDEX "Card_card_ref_key" ON "Card"("card_ref");

-- CreateIndex
CREATE INDEX "Card_agent_id_idx" ON "Card"("agent_id");

-- CreateIndex
CREATE INDEX "Card_account_id_idx" ON "Card"("account_id");

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_merchant_ref_key" ON "Merchant"("merchant_ref");

-- CreateIndex
CREATE INDEX "PolicyAssignment_policy_id_idx" ON "PolicyAssignment"("policy_id");

-- CreateIndex
CREATE INDEX "PolicyAssignment_target_type_target_id_idx" ON "PolicyAssignment"("target_type", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_transaction_ref_key" ON "Transaction"("transaction_ref");

-- CreateIndex
CREATE INDEX "Transaction_agent_id_idx" ON "Transaction"("agent_id");

-- CreateIndex
CREATE INDEX "Transaction_account_id_idx" ON "Transaction"("account_id");

-- CreateIndex
CREATE INDEX "Transaction_card_id_idx" ON "Transaction"("card_id");

-- CreateIndex
CREATE INDEX "Transaction_merchant_id_idx" ON "Transaction"("merchant_id");

-- CreateIndex
CREATE INDEX "Transaction_status_idx" ON "Transaction"("status");

-- CreateIndex
CREATE INDEX "Transaction_approval_status_idx" ON "Transaction"("approval_status");

-- CreateIndex
CREATE UNIQUE INDEX "ApprovalRequest_transaction_id_key" ON "ApprovalRequest"("transaction_id");

-- CreateIndex
CREATE INDEX "ApprovalRequest_transaction_id_idx" ON "ApprovalRequest"("transaction_id");

-- CreateIndex
CREATE INDEX "AuditLog_entity_type_entity_id_idx" ON "AuditLog"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "AuditLog_created_at_idx" ON "AuditLog"("created_at");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Card" ADD CONSTRAINT "Card_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Card" ADD CONSTRAINT "Card_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyAssignment" ADD CONSTRAINT "PolicyAssignment_policy_id_fkey" FOREIGN KEY ("policy_id") REFERENCES "Policy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "Card"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "Merchant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApprovalRequest" ADD CONSTRAINT "ApprovalRequest_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
