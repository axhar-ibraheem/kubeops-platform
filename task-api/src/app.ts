import express from "express";
import { createHealthRoutes } from "./routes/health.routes.js";
import { createTaskRoutes } from "./routes/task.routes.js";
import type { TaskService } from "./services/task.service.js";

export function createApp(taskService: TaskService) {
  const app = express();

  app.use(express.json());

  app.use("/health", createHealthRoutes(taskService));
  app.use("/api/v1/tasks", createTaskRoutes(taskService));

  app.use((_req, res) => {
    res.status(404).json({
      message: "Route not found.",
    });
  });

  app.use(
    (
      error: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error("Request failed:", error);

      res.status(500).json({
        message: "Internal server error.",
      });
    },
  );

  return app;
}
