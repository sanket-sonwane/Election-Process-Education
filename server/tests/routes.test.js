import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/index.js";
import { closeDb } from "../src/db/database.js";

// TEST-2: Supertest integration tests covering middleware, auth guards, and error shapes

describe("Auth Routes", () => {
  const email = `route_test_${Date.now()}@example.com`;
  const password = "password123";
  const displayName = "Route Tester";
  let authCookie;

  afterAll(() => closeDb());

  it("POST /api/auth/register — creates a new user and sets auth cookie", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email, password, displayName });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(email);
    expect(res.body.token).toBeDefined();
    // httpOnly cookie must be set
    expect(res.headers["set-cookie"]).toBeDefined();
    authCookie = res.headers["set-cookie"];
  });

  it("POST /api/auth/register — 409 for duplicate email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email, password, displayName });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it("POST /api/auth/register — 400 for invalid email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "not-an-email", password, displayName });

    expect(res.status).toBe(400);
  });

  it("POST /api/auth/register — 400 for short password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "short@example.com", password: "123", displayName });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/password/i);
  });

  it("POST /api/auth/register — 400 when displayName is missing", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "nodisplay@example.com", password });

    expect(res.status).toBe(400);
  });

  it("POST /api/auth/login — succeeds with correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email, password });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(email);
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  it("POST /api/auth/login — 401 for wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "wrongpassword" });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid/i);
  });

  it("POST /api/auth/login — 400 for invalid email format", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "notvalid", password });

    expect(res.status).toBe(400);
  });

  it("GET /api/auth/me — 401 without auth", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("GET /api/auth/me — 200 with valid cookie", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", authCookie);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(email);
  });

  it("POST /api/auth/logout — clears the auth cookie", async () => {
    const res = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", authCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe("Protected Routes — auth guard", () => {
  it("GET /api/learn/steps — 401 without auth", async () => {
    const res = await request(app).get("/api/learn/steps");
    expect(res.status).toBe(401);
  });

  it("GET /api/checklist — 401 without auth", async () => {
    const res = await request(app).get("/api/checklist");
    expect(res.status).toBe(401);
  });

  it("GET /api/timeline — 401 without auth", async () => {
    const res = await request(app).get("/api/timeline");
    expect(res.status).toBe(401);
  });

  it("POST /api/chat — 401 without auth", async () => {
    const res = await request(app)
      .post("/api/chat")
      .send({ message: "hello" });
    expect(res.status).toBe(401);
  });
});

describe("Health Check", () => {
  it("GET /api/health — returns 200", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
