// Vitest global setup — runs before all server tests
// TEST-3: Use in-memory SQLite so tests never touch the dev database
process.env.DB_PATH = ":memory:";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-key";
process.env.NODE_ENV = "test";
