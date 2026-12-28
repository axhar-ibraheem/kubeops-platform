import { Router } from "express";

import type { TaskService } from "../services/task.service.js";

export function createHealthRoutes(taskService: TaskService) {
  const router = Router();

  router.get("/live", (_req, res) => {
    res.status(200).json({
      status: "alive",
      timestamp: new Date().toISOString(),
    });
  });

  router.get("/ready", async (_req, res) => {
    try {
      await taskService.checkConnection();

      res.status(200).json({
        status: "ready",
        database: "connected",
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        status: "not-ready",
        database: "unavailable",
      });
    }
  });

  return router;
}
