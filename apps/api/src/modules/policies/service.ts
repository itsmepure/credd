import type {
  Policy,
  PolicyAssignment,
  CreatePolicyInput,
  UpdatePolicyStatusInput,
  CreatePolicyAssignmentInput,
  PolicyTargetType,
} from "./types.js";
import { policiesRepository } from "./repository.js";
import { policyEvents } from "./events.js";
import { agentsRepository } from "../agents/repository.js";
import { accountsRepository } from "../accounts/repository.js";
import { cardsRepository } from "../cards/repository.js";
import { NotFoundError } from "../../core/errors/index.js";
import { AppError } from "../../core/errors/index.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  active: ["disabled"],
  disabled: ["active"],
};

export const policiesService = {
  async createPolicy(input: CreatePolicyInput): Promise<Policy> {
    const policy = await policiesRepository.createPolicy(input);
    policyEvents.emitCreated(policy.id, policy.type);
    return policy;
  },

  async getPolicyById(id: string): Promise<Policy> {
    const policy = await policiesRepository.getPolicyById(id);
    if (!policy) {
      throw new NotFoundError(`Policy ${id} not found`);
    }
    return policy;
  },

  async listPolicies(): Promise<Policy[]> {
    return policiesRepository.listPolicies();
  },

  async updatePolicyStatus(
    id: string,
    input: UpdatePolicyStatusInput
  ): Promise<Policy> {
    const policy = await policiesRepository.getPolicyById(id);
    if (!policy) {
      throw new NotFoundError(`Policy ${id} not found`);
    }
    const allowed = VALID_STATUS_TRANSITIONS[policy.status];
    if (!allowed?.includes(input.status)) {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        `Invalid status transition from ${policy.status} to ${input.status}. Allowed: ${allowed?.join(", ") ?? "none"}`,
        400
      );
    }
    const updated = await policiesRepository.updatePolicyStatus(id, input);
    policyEvents.emitStatusChanged(policy.id, policy.status, updated.status);
    return updated;
  },

  async assignPolicy(input: CreatePolicyAssignmentInput): Promise<PolicyAssignment> {
    const policy = await policiesRepository.getPolicyById(input.policyId);
    if (!policy) {
      throw new NotFoundError(`Policy ${input.policyId} not found`);
    }
    await validateTargetExists(input.targetType, input.targetId);
    const existing = await policiesRepository.findExistingAssignment(
      input.policyId,
      input.targetType,
      input.targetId
    );
    if (existing) {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        "This policy is already assigned to this target",
        400
      );
    }
    const assignment = await policiesRepository.createPolicyAssignment({
      ...input,
      priority: input.priority ?? 100,
    });
    policyEvents.emitAssigned(
      assignment.id,
      assignment.policyId,
      assignment.targetType,
      assignment.targetId
    );
    return assignment;
  },

  async listPolicyAssignments(): Promise<PolicyAssignment[]> {
    return policiesRepository.listPolicyAssignments();
  },

  async listAssignmentsByPolicyId(policyId: string): Promise<PolicyAssignment[]> {
    const policy = await policiesRepository.getPolicyById(policyId);
    if (!policy) {
      throw new NotFoundError(`Policy ${policyId} not found`);
    }
    return policiesRepository.listAssignmentsByPolicyId(policyId);
  },

  async listPoliciesByAgent(agentId: string): Promise<Policy[]> {
    const agent = await agentsRepository.findById(agentId);
    if (!agent) {
      throw new NotFoundError(`Agent ${agentId} not found`);
    }
    return policiesRepository.listPoliciesByTarget("AGENT", agentId);
  },

  async listPoliciesByAccount(accountId: string): Promise<Policy[]> {
    const account = await accountsRepository.getAccountById(accountId);
    if (!account) {
      throw new NotFoundError(`Account ${accountId} not found`);
    }
    return policiesRepository.listPoliciesByTarget("ACCOUNT", accountId);
  },

  async listPoliciesByCard(cardId: string): Promise<Policy[]> {
    const card = await cardsRepository.getCardById(cardId);
    if (!card) {
      throw new NotFoundError(`Card ${cardId} not found`);
    }
    return policiesRepository.listPoliciesByTarget("CARD", cardId);
  },
};

async function validateTargetExists(
  targetType: PolicyTargetType,
  targetId: string
): Promise<void> {
  if (targetType === "AGENT") {
    const agent = await agentsRepository.findById(targetId);
    if (!agent) throw new NotFoundError(`Agent ${targetId} not found`);
    return;
  }
  if (targetType === "ACCOUNT") {
    const account = await accountsRepository.getAccountById(targetId);
    if (!account) throw new NotFoundError(`Account ${targetId} not found`);
    return;
  }
  if (targetType === "CARD") {
    const card = await cardsRepository.getCardById(targetId);
    if (!card) throw new NotFoundError(`Card ${targetId} not found`);
    return;
  }
}
