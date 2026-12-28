import type { Task, TaskStatus } from "../services/task.service.js";

export interface TaskRepository {
  findAll(): Promise<Task[]>;

  findById(id: string): Promise<Task | undefined>;

  create(title: string): Promise<Task>;

  updateStatus(id: string, status: TaskStatus): Promise<Task | undefined>;

  delete(id: string): Promise<boolean>;

  checkConnection(): Promise<void>;
}
