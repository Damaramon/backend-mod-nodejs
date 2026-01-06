const express = require("express");
const cors = require("cors");
require("dotenv").config();

const healthRouter = require("../routes/health");
const todosRouter = require("../routes/todos");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/health", healthRouter);
app.use("/api/todos", todosRouter);

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Backend Mod - Node.js running" });
});

module.exports = app;
