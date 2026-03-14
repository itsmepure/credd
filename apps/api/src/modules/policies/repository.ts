import { prisma } from "../../lib/prisma.js";
import type {
  Policy,
  PolicyAssignment,
  CreatePolicyInput,
  UpdatePolicyStatusInput,
  CreatePolicyAssignmentInput,
  PolicyTargetType,
} from "./types.js";

function toPolicy(row: {
  id: string;
  name: string;
  type: string;
  status: string;
  description: string | null;
  configJson: unknown;
  createdAt: Date;
  updatedAt: Date;
}): Policy {
  return {
    id: row.id,
    name: row.name,
    type: row.type as Policy["type"],
    status: row.status as Policy["status"],
    description: row.description,
    configJson:
      row.configJson != null && typeof row.configJson === "object"
        ? (row.configJson as object)
        : {},
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toAssignment(row: {
  id: string;
  policyId: string;
  targetType: string;
  targetId: string;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}): PolicyAssignment {
  return {
    id: row.id,
    policyId: row.policyId,
    targetType: row.targetType as PolicyTargetType,
    targetId: row.targetId,
    priority: row.priority,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const policiesRepository = {
  async createPolicy(input: CreatePolicyInput): Promise<Policy> {
    const row = await prisma.policy.create({
      data: {
        name: input.name,
        type: input.type,
        status: "active",
        description: input.description ?? null,
        configJson: input.config as object,
      },
    });
    return toPolicy(row);
  },

  async getPolicyById(id: string): Promise<Policy | null> {
    const row = await prisma.policy.findUnique({
      where: { id },
    });
    return row ? toPolicy(row) : null;
  },

  async listPolicies(): Promise<Policy[]> {
    const rows = await prisma.policy.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toPolicy);
  },

  async updatePolicyStatus(
    id: string,
    input: UpdatePolicyStatusInput
  ): Promise<Policy> {
    const row = await prisma.policy.update({
      where: { id },
      data: { status: input.status },
    });
    return toPolicy(row);
  },

  async createPolicyAssignment(
    input: CreatePolicyAssignmentInput
  ): Promise<PolicyAssignment> {
    const row = await prisma.policyAssignment.create({
      data: {
        policyId: input.policyId,
        targetType: input.targetType,
        targetId: input.targetId,
        priority: input.priority ?? 100,
      },
    });
    return toAssignment(row);
  },

  async listPolicyAssignments(): Promise<PolicyAssignment[]> {
    const rows = await prisma.policyAssignment.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toAssignment);
  },

  async listAssignmentsByPolicyId(policyId: string): Promise<PolicyAssignment[]> {
    const rows = await prisma.policyAssignment.findMany({
      where: { policyId },
      orderBy: [{ priority: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(toAssignment);
  },

  async listPoliciesByTarget(
    targetType: PolicyTargetType,
    targetId: string
  ): Promise<Policy[]> {
    const rows = await prisma.policyAssignment.findMany({
      where: { targetType, targetId },
      orderBy: { priority: "asc" },
      include: { policy: true },
    });
    return rows.map((r) => toPolicy(r.policy));
  },

  async findExistingAssignment(
    policyId: string,
    targetType: PolicyTargetType,
    targetId: string
  ): Promise<PolicyAssignment | null> {
    const row = await prisma.policyAssignment.findFirst({
      where: { policyId, targetType, targetId },
    });
    return row ? toAssignment(row) : null;
  },
};
