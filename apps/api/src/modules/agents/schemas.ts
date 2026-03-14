import { z } from "zod";
import { AgentStatus } from "@credd-ai/shared";

export const createAgentSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  status: z.nativeEnum(AgentStatus).optional().default(AgentStatus.Pending),
});

export type CreateAgentBody = z.infer<typeof createAgentSchema>;
