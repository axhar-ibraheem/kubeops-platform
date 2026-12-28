import { Pool } from "pg";
import { env } from "./env.js";

export const database = new Pool({
  host: env.database.host,
  port: env.database.port,
  user: env.database.user,
  password: env.database.password,
  database: env.database.name,

  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

database.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});
