import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const agent1 = await prisma.agent.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "Dev Agent Alpha",
      status: "active",
    },
  });

  const agent2 = await prisma.agent.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000002",
      name: "Dev Agent Beta",
      status: "pending",
    },
  });

  const account = await prisma.account.upsert({
    where: { id: "00000000-0000-0000-0000-000000000010" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000010",
      agentId: agent1.id,
      name: "Primary USD",
      currency: "USD",
      status: "active",
      balanceMinor: 0,
      availableBalanceMinor: 0,
    },
  });

  const card = await prisma.card.upsert({
    where: { id: "00000000-0000-0000-0000-000000000020" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000020",
      agentId: agent1.id,
      accountId: account.id,
      last4: "4242",
      brand: "visa",
      status: "active",
      spendingEnabled: true,
    },
  });

  const policy = await prisma.policy.upsert({
    where: { id: "00000000-0000-0000-0000-000000000030" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000030",
      name: "Default spend limit",
      type: "SPEND_LIMIT",
      status: "active",
      configJson: { maxAmountMinor: 10000, window: "daily" },
    },
  });

  console.log("Seeded:", {
    agents: [agent1.id, agent2.id],
    account: account.id,
    card: card.id,
    policy: policy.id,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
