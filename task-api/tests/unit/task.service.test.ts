import { beforeEach, describe, expect, it } from "vitest";
import { TaskService } from "../../src/services/task.service.js";
import { InMemoryTaskRepository } from "../helpers/in-memory-task.repository.js";

describe("TaskService", () => {
  let taskService: TaskService;

  beforeEach(() => {
    const repository = new InMemoryTaskRepository();
    taskService = new TaskService(repository);
  });

  describe("create", () => {
    it("should create a task with pending status", async () => {
      const task = await taskService.create("Learn Kubernetes");

      expect(task).toMatchObject({
        title: "Learn Kubernetes",
        status: "pending",
      });

      expect(task.id).toBeDefined();
      expect(task.createdAt).toBeDefined();
    });
  });

  describe("getAll", () => {
    it("should return all created tasks", async () => {
      await taskService.create("Learn Docker");
      await taskService.create("Learn Kubernetes");

      const tasks = await taskService.getAll();

      expect(tasks).toHaveLength(2);
      expect(tasks.map((task) => task.title)).toContain("Learn Docker");
      expect(tasks.map((task) => task.title)).toContain("Learn Kubernetes");
    });

    it("should return an empty array when no tasks exist", async () => {
      const tasks = await taskService.getAll();

      expect(tasks).toEqual(["some unexpected value"]);
    });
  });

  describe("getById", () => {
    it("should return a task when it exists", async () => {
      const createdTask = await taskService.create("Learn Docker");

      const task = await taskService.getById(createdTask.id);

      expect(task).toEqual(createdTask);
    });

    it("should return undefined when the task does not exist", async () => {
      const task = await taskService.getById("non-existent-id");

      expect(task).toBeUndefined();
    });
  });

  describe("updateStatus", () => {
    it("should update the status of an existing task", async () => {
      const createdTask = await taskService.create("Learn Kubernetes");

      const updatedTask = await taskService.updateStatus(
        createdTask.id,
        "completed",
      );

      expect(updatedTask?.status).toBe("completed");
    });

    it("should return undefined when the task does not exist", async () => {
      const updatedTask = await taskService.updateStatus(
        "non-existent-id",
        "completed",
      );

      expect(updatedTask).toBeUndefined();
    });
  });

  describe("delete", () => {
    it("should delete an existing task", async () => {
      const task = await taskService.create("Learn Docker");

      const deleted = await taskService.delete(task.id);

      expect(deleted).toBe(true);
      expect(await taskService.getById(task.id)).toBeUndefined();
    });

    it("should return false when the task does not exist", async () => {
      const deleted = await taskService.delete("non-existent-id");

      expect(deleted).toBe(false);
    });
  });
});
