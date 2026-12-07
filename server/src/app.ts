import Fastify from "fastify";
import type { FastifyInstance } from "fastify";
import type { DbClient } from "./db";
import { registerCatalogRoutes } from "./routes/catalog";
import { registerHealthRoute } from "./routes/health";

export function buildApp(client: DbClient): FastifyInstance {
  const app = Fastify({ logger: false, trustProxy: "127.0.0.1" });

  registerHealthRoute(app, client);
  registerCatalogRoutes(app, client);

  app.setErrorHandler((error, _request, reply) => {
    console.error(error);
    return reply.code(500).send({ error: "internal_error" });
  });

  return app;
}