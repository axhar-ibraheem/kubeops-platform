import { Router } from "express";
import { TaskService, type TaskStatus } from "../services/task.service.js";

export function createTaskRoutes(taskService: TaskService) {
  const router = Router();
  router.get("/", async (_req, res, next) => {
    try {
      res.json(await taskService.getAll());
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const task = await taskService.getById(req.params.id);

      if (!task) {
        res.status(404).json({ message: "Task not found." });
        return;
      }

      res.json(task);
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const { title } = req.body as { title?: unknown };

      if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 255
      ) {
        res.status(400).json({
          message: "A task title between 1 and 255 characters is required.",
        });
        return;
      }

      const task = await taskService.create(title.trim());

      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id/status", async (req, res, next) => {
    try {
      const { status } = req.body as { status?: unknown };

      const validStatuses: TaskStatus[] = [
        "pending",
        "in-progress",
        "completed",
      ];

      if (
        typeof status !== "string" ||
        !validStatuses.includes(status as TaskStatus)
      ) {
        res.status(400).json({
          message: "Invalid task status.",
          validStatuses,
        });
        return;
      }

      const task = await taskService.updateStatus(
        req.params.id,
        status as TaskStatus,
      );

      if (!task) {
        res.status(404).json({ message: "Task not found." });
        return;
      }

      res.json(task);
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const deleted = await taskService.delete(req.params.id);

      if (!deleted) {
        res.status(404).json({ message: "Task not found." });
        return;
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
