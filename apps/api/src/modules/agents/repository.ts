import { prisma } from "../../lib/prisma.js";
import type { Agent, CreateAgentInput } from "./types.js";

function toAgent(row: {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): Agent {
  return {
    id: row.id,
    name: row.name,
    status: row.status as Agent["status"],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const agentsRepository = {
  async findAll(): Promise<Agent[]> {
    const rows = await prisma.agent.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(toAgent);
  },

  async findById(id: string): Promise<Agent | null> {
    const row = await prisma.agent.findUnique({
      where: { id },
    });
    return row ? toAgent(row) : null;
  },

  async create(input: CreateAgentInput): Promise<Agent> {
    const row = await prisma.agent.create({
      data: {
        name: input.name,
        status: input.status ?? "pending",
      },
    });
    return toAgent(row);
  },
};
