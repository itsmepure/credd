import type { AgentStatus } from "@credd-ai/shared";

export interface Agent {
  id: string;
  name: string;
  status: AgentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentInput {
  name: string;
  status?: AgentStatus;
}
