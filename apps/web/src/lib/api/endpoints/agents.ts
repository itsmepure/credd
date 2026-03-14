import { apiGet, apiPost } from "../client";

export type AgentStatus = "active" | "inactive" | "suspended" | "pending";

export interface Agent {
  id: string;
  name: string;
  status: AgentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentBody {
  name: string;
  status?: AgentStatus;
}

export const agentsApi = {
  list: () => apiGet<Agent[]>("/api/v1/agents"),
  getById: (id: string) => apiGet<Agent>(`/api/v1/agents/${id}`),
  create: (body: CreateAgentBody) => apiPost<Agent>("/api/v1/agents", body),
};
