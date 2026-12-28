import { describe, expect, it } from "vitest";
import request from "supertest";

import { createApp } from "../../src/app.js";
import { TaskService } from "../../src/services/task.service.js";
import { InMemoryTaskRepository } from "../helpers/in-memory-task.repository.js";

describe("Health API", () => {
  it("GET /health/live should return 200 when the application is alive", async () => {
    const service = new TaskService(new InMemoryTaskRepository());
    const app = createApp(service);

    const response = await request(app).get("/health/live").expect(200);

    expect(response.body.status).toBe("alive");
    expect(response.body.timestamp).toBeDefined();
  });

  it("GET /health/ready should return 200 when the database is available", async () => {
    const service = new TaskService(new InMemoryTaskRepository());
    const app = createApp(service);

    const response = await request(app).get("/health/ready").expect(200);

    expect(response.body).toMatchObject({
      status: "ready",
      database: "connected",
    });
  });

  it("GET /health/ready should return 503 when the database is unavailable", async () => {
    const repository = new InMemoryTaskRepository();

    repository.checkConnection = async () => {
      throw new Error("Database unavailable");
    };

    const service = new TaskService(repository);
    const app = createApp(service);

    const response = await request(app).get("/health/ready").expect(503);

    expect(response.body).toMatchObject({
      status: "not-ready",
      database: "unavailable",
    });
  });
});
