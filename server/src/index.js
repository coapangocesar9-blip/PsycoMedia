require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { initializeDatabase, all, insert } = require("./database");
const { buildScript } = require("./agents/writer");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    project: "PsycoMedia AI",
    version: "0.1.0",
    database: "SQLite",
    ai: "template-only",
    publishing: "not-configured"
  });
});

app.get("/api/dashboard", (_req, res) => {
  res.json({
    topics: all("SELECT COUNT(*) AS total FROM topics")[0].total,
    scripts: all("SELECT COUNT(*) AS total FROM scripts")[0].total
  });
});

app.get("/api/topics", (_req, res) => {
  res.json(all("SELECT * FROM topics ORDER BY id DESC"));
});

app.post("/api/topics", (req, res) => {
  const title = String(req.body.title || "").trim();
  const angle = String(req.body.angle || "").trim();

  if (title.length < 8) {
    return res.status(400).json({ error: "El tema debe tener al menos 8 caracteres." });
  }

  const id = insert(
    "INSERT INTO topics (title, angle, created_at) VALUES (?, ?, ?)",
    [title, angle, new Date().toISOString()]
  );

  res.status(201).json({ id, title, angle });
});

app.get("/api/scripts", (_req, res) => {
  res.json(all("SELECT * FROM scripts ORDER BY id DESC"));
});

app.post("/api/scripts/generate", (req, res) => {
  try {
    const draft = buildScript(req.body);

    const id = insert(
      `INSERT INTO scripts
      (title, hook, body, closing, duration, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        draft.title,
        draft.hook,
        draft.body,
        draft.closing,
        draft.duration,
        new Date().toISOString()
      ]
    );

    res.status(201).json({ id, ...draft });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

async function start() {
  await initializeDatabase();

  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "0.0.0.0";

  app.listen(port, host, () => {
    console.log(`PsycoMedia AI activo en puerto ${port}`);
  });
}

start().catch(error => {
  console.error("Error al iniciar:", error);
  process.exit(1);
});
