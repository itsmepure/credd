import { prisma } from "../../lib/prisma.js";

/**
 * Merchants repository. Prisma-based persistence for merchant descriptors.
 */
export const merchantsRepository = {
  async findAll(): Promise<unknown[]> {
    const rows = await prisma.merchant.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows;
  },

  async findById(id: string): Promise<{ id: string } | null> {
    const row = await prisma.merchant.findUnique({
      where: { id },
      select: { id: true },
    });
    return row;
  },
};
