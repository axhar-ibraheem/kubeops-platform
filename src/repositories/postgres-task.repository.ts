import { randomUUID } from "node:crypto";
import { database } from "../config/database.js";
import type { Task, TaskStatus } from "../services/task.service.js";
import type { TaskRepository } from "./task.repository.js";

interface TaskRow {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: Date;
}

export class PostgresTaskRepository implements TaskRepository {
  async findAll(): Promise<Task[]> {
    const result = await database.query<TaskRow>(
      `SELECT
         id,
         title,
         status,
         created_at AS "createdAt"
       FROM tasks
       ORDER BY created_at DESC`,
    );

    return result.rows.map(this.toTask);
  }

  async findById(id: string): Promise<Task | undefined> {
    const result = await database.query<TaskRow>(
      `SELECT
         id,
         title,
         status,
         created_at AS "createdAt"
       FROM tasks
       WHERE id = $1`,
      [id],
    );

    const row = result.rows[0];

    return row ? this.toTask(row) : undefined;
  }

  async create(title: string): Promise<Task> {
    const result = await database.query<TaskRow>(
      `INSERT INTO tasks (id, title)
       VALUES ($1, $2)
       RETURNING
         id,
         title,
         status,
         created_at AS "createdAt"`,
      [randomUUID(), title],
    );

    return this.toTask(result.rows[0]!);
  }

  async updateStatus(
    id: string,
    status: TaskStatus,
  ): Promise<Task | undefined> {
    const result = await database.query<TaskRow>(
      `UPDATE tasks
       SET status = $1
       WHERE id = $2
       RETURNING
         id,
         title,
         status,
         created_at AS "createdAt"`,
      [status, id],
    );

    const row = result.rows[0];

    return row ? this.toTask(row) : undefined;
  }

  async delete(id: string): Promise<boolean> {
    const result = await database.query("DELETE FROM tasks WHERE id = $1", [
      id,
    ]);

    return result.rowCount === 1;
  }

  async checkConnection(): Promise<void> {
    await database.query("SELECT 1");
  }

  private toTask(row: TaskRow): Task {
    return {
      id: row.id,
      title: row.title,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
