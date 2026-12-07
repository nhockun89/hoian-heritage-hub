import { sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import type { DbClient } from "../db";

export function registerHealthRoute(app: FastifyInstance, { db }: DbClient) {
  app.get("/api/health", async (_request, reply) => {
    try {
      await db.execute(sql`select 1`);
      return { status: "ok", db: "up" };
    } catch {
      return reply.code(503).send({ status: "error", db: "down" });
    }
  });
}