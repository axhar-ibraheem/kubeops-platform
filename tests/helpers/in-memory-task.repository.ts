import { randomUUID } from "node:crypto";
import type { Task, TaskStatus } from "../../src/services/task.service.js";
import type { TaskRepository } from "../../src/repositories/task.repository.js";

export class InMemoryTaskRepository implements TaskRepository {
  private tasks = new Map<string, Task>();

  async findAll(): Promise<Task[]> {
    return [...this.tasks.values()].map((task) => ({ ...task }));
  }

  async findById(id: string): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    return task ? { ...task } : undefined;
  }

  async create(title: string): Promise<Task> {
    const task: Task = {
      id: randomUUID(),
      title,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    this.tasks.set(task.id, task);

    return { ...task };
  }

  async updateStatus(
    id: string,
    status: TaskStatus,
  ): Promise<Task | undefined> {
    const task = this.tasks.get(id);

    if (!task) return undefined;

    const updatedTask = { ...task, status };
    this.tasks.set(id, updatedTask);

    return { ...updatedTask };
  }

  async delete(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async checkConnection(): Promise<void> {
    // In-memory repository is always available.
  }
}
