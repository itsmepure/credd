import Fastify from "fastify";
import { registerCors } from "./plugins/cors.js";
import { registerErrorHandler } from "./plugins/errorHandler.js";
import { registerNotFoundHandler } from "./plugins/notFoundHandler.js";
import { healthRoutes } from "./routes/health.js";
import { agentsModule } from "./modules/agents/index.js";
import { accountsModule } from "./modules/accounts/module.js";
import { cardsModule } from "./modules/cards/module.js";
import { policiesModule } from "./modules/policies/module.js";
import { transactionsModule } from "./modules/transactions/module.js";
import { approvalsModule } from "./modules/approvals/module.js";
import { merchantsModule } from "./modules/merchants/module.js";
import { auditLogsModule } from "./modules/auditLogs/module.js";
import { monitoringModule } from "./modules/monitoring/module.js";

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info",
    },
  });

  await registerCors(app);
  await registerErrorHandler(app);
  await registerNotFoundHandler(app);
  await app.register(healthRoutes);

  await app.register(agentsModule);
  await app.register(accountsModule);
  await app.register(cardsModule);
  await app.register(policiesModule);
  await app.register(approvalsModule);
  await app.register(transactionsModule);
  await app.register(merchantsModule);
  await app.register(auditLogsModule);
  await app.register(monitoringModule);

  return app;
}
