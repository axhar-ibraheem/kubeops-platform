import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { createApp } from "../../src/app.js";
import { TaskService } from "../../src/services/task.service.js";
import { InMemoryTaskRepository } from "../helpers/in-memory-task.repository.js";

describe("Task API", () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    const repository = new InMemoryTaskRepository();
    const taskService = new TaskService(repository);

    app = createApp(taskService);
  });

  describe("GET /api/v1/tasks", () => {
    it("should return all tasks", async () => {
      await request(app).post("/api/v1/tasks").send({ title: "Learn Docker" });

      await request(app)
        .post("/api/v1/tasks")
        .send({ title: "Learn Kubernetes" });

      const response = await request(app).get("/api/v1/tasks").expect(200);

      expect(response.body).toHaveLength(2);
    });

    it("should return an empty array when no tasks exist", async () => {
      const response = await request(app).get("/api/v1/tasks").expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe("GET /api/v1/tasks/:id", () => {
    it("should return a task when it exists", async () => {
      const created = await request(app)
        .post("/api/v1/tasks")
        .send({ title: "Learn Docker" });

      const response = await request(app)
        .get(`/api/v1/tasks/${created.body.id}`)
        .expect(200);

      expect(response.body.title).toBe("Learn Docker");
    });

    it("should return 404 when the task does not exist", async () => {
      const response = await request(app)
        .get("/api/v1/tasks/non-existent-id")
        .expect(404);

      expect(response.body.message).toBe("Task not found.");
    });
  });

  describe("POST /api/v1/tasks", () => {
    it("should create a task", async () => {
      const response = await request(app)
        .post("/api/v1/tasks")
        .send({ title: "Learn Kubernetes" })
        .expect(201);

      expect(response.body).toMatchObject({
        title: "Learn Kubernetes",
        status: "pending",
      });

      expect(response.body.id).toBeDefined();
    });

    it("should trim whitespace from the task title", async () => {
      const response = await request(app)
        .post("/api/v1/tasks")
        .send({ title: "  Learn Docker  " })
        .expect(201);

      expect(response.body.title).toBe("Learn Docker");
    });

    it("should reject an empty title", async () => {
      const response = await request(app)
        .post("/api/v1/tasks")
        .send({ title: "   " })
        .expect(400);

      expect(response.body.message).toBe(
        "A task title between 1 and 255 characters is required.",
      );
    });

    it("should reject a title longer than 255 characters", async () => {
      await request(app)
        .post("/api/v1/tasks")
        .send({ title: "a".repeat(256) })
        .expect(400);
    });

    it("should reject a missing title", async () => {
      await request(app).post("/api/v1/tasks").send({}).expect(400);
    });
  });

  describe("PATCH /api/v1/tasks/:id/status", () => {
    it("should update the task status", async () => {
      const created = await request(app)
        .post("/api/v1/tasks")
        .send({ title: "Learn Docker" });

      const response = await request(app)
        .patch(`/api/v1/tasks/${created.body.id}/status`)
        .send({ status: "completed" })
        .expect(200);

      expect(response.body.status).toBe("completed");
    });

    it("should reject an invalid status", async () => {
      const response = await request(app)
        .patch("/api/v1/tasks/some-id/status")
        .send({ status: "invalid" })
        .expect(400);

      expect(response.body.message).toBe("Invalid task status.");
      expect(response.body.validStatuses).toEqual([
        "pending",
        "in-progress",
        "completed",
      ]);
    });

    it("should return 404 when the task does not exist", async () => {
      await request(app)
        .patch("/api/v1/tasks/non-existent-id/status")
        .send({ status: "completed" })
        .expect(404);
    });
  });

  describe("DELETE /api/v1/tasks/:id", () => {
    it("should delete an existing task", async () => {
      const created = await request(app)
        .post("/api/v1/tasks")
        .send({ title: "Learn Docker" });

      await request(app).delete(`/api/v1/tasks/${created.body.id}`).expect(204);

      await request(app).get(`/api/v1/tasks/${created.body.id}`).expect(404);
    });

    it("should return 404 when the task does not exist", async () => {
      await request(app).delete("/api/v1/tasks/non-existent-id").expect(404);
    });
  });
});
