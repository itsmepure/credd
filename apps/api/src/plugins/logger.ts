import type { FastifyInstance, FastifyPluginAsync } from "fastify";

const logLevels = ["trace", "debug", "info", "warn", "error", "fatal"] as const;

const loggerPlugin: FastifyPluginAsync = async (instance: FastifyInstance) => {
  const level = process.env.LOG_LEVEL ?? "info";
  const validLevel = logLevels.includes(level as (typeof logLevels)[number])
    ? level
    : "info";

  instance.log = instance.log.child({
    level: validLevel,
  });
};

export default loggerPlugin;
