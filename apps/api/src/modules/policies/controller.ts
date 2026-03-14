import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { policiesService } from "./service.js";
import {
  createPolicySchema,
  policyIdParamSchema,
  updatePolicyStatusSchema,
  createPolicyAssignmentSchema,
  agentIdParamSchema,
  accountIdParamSchema,
  cardIdParamSchema,
  validatePolicyConfig,
} from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type PolicyIdParams = { id: string };
type AgentIdParams = { agentId: string };
type AccountIdParams = { accountId: string };
type CardIdParams = { cardId: string };

export const policiesController = {
  async create(
    request: FastifyRequest<{ Body: unknown }>,
    reply: FastifyReply
  ) {
    const parsed = createPolicySchema.safeParse(request.body);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Validation failed";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const configResult = validatePolicyConfig(parsed.data.type, parsed.data.config);
    if (!configResult.success) {
      return sendError(
        reply,
        ErrorCodes.VALIDATION_ERROR,
        configResult.error,
        400
      );
    }
    const policy = await policiesService.createPolicy({
      name: parsed.data.name,
      type: parsed.data.type,
      description: parsed.data.description,
      config: configResult.config,
    });
    return sendSuccess(reply, policy, 201);
  },

  async list(_request: FastifyRequest, reply: FastifyReply) {
    const policies = await policiesService.listPolicies();
    return sendSuccess(reply, policies);
  },

  async getById(
    request: FastifyRequest<{ Params: PolicyIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = policyIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid policy ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const policy = await policiesService.getPolicyById(parsed.data.id);
    return sendSuccess(reply, policy);
  },

  async updateStatus(
    request: FastifyRequest<{
      Params: PolicyIdParams;
      Body: unknown;
    }>,
    reply: FastifyReply
  ) {
    const paramParsed = policyIdParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      const msg =
        paramParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid policy ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const bodyParsed = updatePolicyStatusSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      const msg =
        bodyParsed.error.errors.map((e) => e.message).join("; ") || "Invalid status";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const policy = await policiesService.updatePolicyStatus(paramParsed.data.id, {
      status: bodyParsed.data.status,
    });
    return sendSuccess(reply, policy);
  },

  async createAssignment(
    request: FastifyRequest<{ Body: unknown }>,
    reply: FastifyReply
  ) {
    const parsed = createPolicyAssignmentSchema.safeParse(request.body);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Validation failed";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const assignment = await policiesService.assignPolicy({
      policyId: parsed.data.policyId,
      targetType: parsed.data.targetType,
      targetId: parsed.data.targetId,
      priority: parsed.data.priority,
    });
    return sendSuccess(reply, assignment, 201);
  },

  async listAssignments(_request: FastifyRequest, reply: FastifyReply) {
    const assignments = await policiesService.listPolicyAssignments();
    return sendSuccess(reply, assignments);
  },

  async listAssignmentsByPolicyId(
    request: FastifyRequest<{ Params: PolicyIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = policyIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid policy ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const assignments = await policiesService.listAssignmentsByPolicyId(
      parsed.data.id
    );
    return sendSuccess(reply, assignments);
  },

  async listByAgent(
    request: FastifyRequest<{ Params: AgentIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = agentIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid agent ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const policies = await policiesService.listPoliciesByAgent(parsed.data.agentId);
    return sendSuccess(reply, policies);
  },

  async listByAccount(
    request: FastifyRequest<{ Params: AccountIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = accountIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid account ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const policies = await policiesService.listPoliciesByAccount(
      parsed.data.accountId
    );
    return sendSuccess(reply, policies);
  },

  async listByCard(
    request: FastifyRequest<{ Params: CardIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = cardIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid card ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const policies = await policiesService.listPoliciesByCard(parsed.data.cardId);
    return sendSuccess(reply, policies);
  },
};
