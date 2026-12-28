import "dotenv/config";

const port = Number(process.env.PORT ?? 3000);
const dbPort = Number(process.env.DB_PORT ?? 5432);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
  throw new Error("DB_PORT must be a valid TCP port.");
}

export const env = {
  port,
  nodeEnv: process.env.NODE_ENV ?? "development",

  database: {
    host: process.env.DB_HOST ?? "localhost",
    port: dbPort,
    user: process.env.DB_USER ?? "taskuser",
    password: process.env.DB_PASSWORD ?? "taskpassword",
    name: process.env.DB_NAME ?? "taskdb",
  },
};
