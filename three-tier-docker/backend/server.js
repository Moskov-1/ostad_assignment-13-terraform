const express = require("express");
const os = require("os");
const { Pool } = require("pg");

const app = express();
app.disable("x-powered-by");

function poolFromEnv() {
  return new Pool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || "5432"),
    database: process.env.DB_NAME || "appdb",
    user: process.env.DB_USER || "app",
    password: process.env.DB_PASSWORD || "",
    max: 10,
    idleTimeoutMillis: 30_000,
  });
}

const pool = poolFromEnv();

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1 AS ok");
    res.json({
      status: "ok",
      tier: "backend",
      hostname: os.hostname(),
      db: true,
    });
  } catch (err) {
    res.status(503).json({
      status: "degraded",
      tier: "backend",
      hostname: os.hostname(),
      db: false,
      error: "database_unreachable",
    });
  }
});

app.get("/api/info", (req, res) => {
  res.json({
    message: process.env.DEMO_MESSAGE || "Backend is running.",
    tier: "backend",
    hostname: os.hostname(),
  });
});

app.get("/api/items", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title FROM items ORDER BY id ASC"
    );
    res.json({ items: rows, servedBy: os.hostname() });
  } catch (err) {
    res.status(500).json({ error: "database_error" });
  }
});

const port = Number(process.env.PORT || "3000");
app.listen(port, "0.0.0.0", () => {
  console.log(`API listening on :${port} (${os.hostname()})`);
});
