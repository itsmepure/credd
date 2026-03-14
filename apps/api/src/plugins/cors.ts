import cors from "@fastify/cors";
import type { FastifyInstance } from "fastify";

export async function registerCors(instance: FastifyInstance): Promise<void> {
  await instance.register(cors, {
    origin: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
}
