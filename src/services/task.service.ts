import type { TaskRepository } from "../repositories/task.repository.js";
export type TaskStatus = "pending" | "in-progress" | "completed";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
}

export class TaskService {
  constructor(private readonly taskRepository: TaskRepository) {}

  async getAll(): Promise<Task[]> {
    return this.taskRepository.findAll();
  }

  async getById(id: string): Promise<Task | undefined> {
    return this.taskRepository.findById(id);
  }

  async create(title: string): Promise<Task> {
    return this.taskRepository.create(title);
  }

  async updateStatus(
    id: string,
    status: TaskStatus,
  ): Promise<Task | undefined> {
    return this.taskRepository.updateStatus(id, status);
  }

  async delete(id: string): Promise<boolean> {
    return this.taskRepository.delete(id);
  }

  async checkConnection(): Promise<void> {
    await this.taskRepository.checkConnection();
  }
}
