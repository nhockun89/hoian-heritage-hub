import { buildApp } from "./app";
import { createDb } from "./db";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }

  const host = process.env.HOST ?? "127.0.0.1";
  const port = Number(process.env.PORT ?? 3005);

  const client = createDb(databaseUrl);
  const app = buildApp(client);

  async function shutdown() {
    await app.close();
    await client.client.end({ timeout: 5 });
    process.exit(0);
  }

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);

  try {
    await app.listen({ host, port });
    console.log(`hoian-api listening on ${host}:${port}`);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

void main();