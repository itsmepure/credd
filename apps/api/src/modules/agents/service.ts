import type { Agent, CreateAgentInput } from "./types.js";
import { agentsRepository } from "./repository.js";
import { agentEvents } from "./events.js";
import { NotFoundError } from "../../core/errors/index.js";

export const agentsService = {
  async list(): Promise<Agent[]> {
    return agentsRepository.findAll();
  },

  async getById(id: string): Promise<Agent> {
    const agent = await agentsRepository.findById(id);
    if (!agent) {
      throw new NotFoundError(`Agent ${id} not found`);
    }
    return agent;
  },

  async create(input: CreateAgentInput): Promise<Agent> {
    const agent = await agentsRepository.create(input);
    agentEvents.emitCreated(agent.id, agent.name);
    return agent;
  },
};
