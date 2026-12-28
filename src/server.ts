import { createApp } from "./app.js";
import { database } from "./config/database.js";
import { env } from "./config/env.js";
import { PostgresTaskRepository } from "./repositories/postgres-task.repository.js";
import { TaskService } from "./services/task.service.js";

const taskRepository = new PostgresTaskRepository();
const taskService = new TaskService(taskRepository);

const app = createApp(taskService);

const server = app.listen(env.port, "0.0.0.0", () => {
  console.log(`Task API running on port ${env.port} in ${env.nodeEnv} mode.`);
});

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`\n${signal} received. Shutting down...`);

  server.close(async (error) => {
    if (error) {
      console.error("HTTP server shutdown failed:", error);
      process.exitCode = 1;
    }

    try {
      await database.end();
      console.log("Database connection pool closed.");
    } catch (dbError) {
      console.error("Database shutdown failed:", dbError);
      process.exitCode = 1;
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
