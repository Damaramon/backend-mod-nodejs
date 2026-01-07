const express = require("express");
const cors = require("cors");

const healthRouter = require("../routes/health");
const todosRouter = require("../routes/todos");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/health", healthRouter);
app.use("/api/todos", todosRouter);

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Backend Mod - Node.js running" });
});

// ✅ Global error handler (biar error jadi JSON, bukan HTML)
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;

  res.status(status).json({
    error: err.name || "Error",
    message: err.message || "Unknown error",
  });
});

module.exports = app;
