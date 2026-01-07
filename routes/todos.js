const router = require("express").Router();
const { auth, requiredScopes } = require("express-oauth2-jwt-bearer");

// 1) Guard: kalau header Authorization kosong / bukan Bearer, balikin 401
function requireBearerToken(req, res, next) {
  const h = req.headers.authorization;

  if (!h) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Missing Authorization header",
    });
  }

  if (!h.toLowerCase().startsWith("bearer ")) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Authorization header must be: Bearer <token>",
    });
  }

  next();
}

// 2) Auth0 JWT check
const checkJwt = auth({
  issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}`,
  audience: process.env.AUTH0_AUDIENCE,
  tokenSigningAlg: "RS256",
});

// In-memory "database"
let todos = [
  { id: 1, title: "Belajar Node.js", completed: false },
  { id: 2, title: "Bikin CRUD todo", completed: true },
];
let nextId = 3;

// Middleware scopes (pakai guard dulu, baru checkJwt)
const canRead = [requireBearerToken, checkJwt, requiredScopes("read:todos")];
const canWrite = [requireBearerToken, checkJwt, requiredScopes("write:todos")];

// GET /api/todos -> list (read)
router.get("/", ...canRead, (req, res) => {
  res.json(todos);
});

// GET /api/todos/:id -> detail (read)
router.get("/:id", ...canRead, (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) return res.status(404).json({ message: "Todo not found" });
  res.json(todo);
});

// POST /api/todos -> create (write)
router.post("/", ...canWrite, (req, res) => {
  const { title, completed } = req.body;

  if (!title || typeof title !== "string") {
    return res.status(400).json({ message: "title is required (string)" });
  }

  const todo = {
    id: nextId++,
    title: title.trim(),
    completed: Boolean(completed),
  };

  todos.push(todo);
  res.status(201).json(todo);
});

// PUT /api/todos/:id -> replace (write)
router.put("/:id", ...canWrite, (req, res) => {
  const id = Number(req.params.id);
  const idx = todos.findIndex((t) => t.id === id);

  if (idx === -1) return res.status(404).json({ message: "Todo not found" });

  const { title, completed } = req.body;

  if (!title || typeof title !== "string") {
    return res.status(400).json({ message: "title is required (string)" });
  }

  todos[idx] = {
    id,
    title: title.trim(),
    completed: Boolean(completed),
  };

  res.json(todos[idx]);
});

// PATCH /api/todos/:id -> partial update (write)
router.patch("/:id", ...canWrite, (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) return res.status(404).json({ message: "Todo not found" });

  const { title, completed } = req.body;

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res
        .status(400)
        .json({ message: "title must be non-empty string" });
    }
    todo.title = title.trim();
  }

  if (completed !== undefined) {
    todo.completed = Boolean(completed);
  }

  res.json(todo);
});

// DELETE /api/todos/:id -> delete (write)
router.delete("/:id", ...canWrite, (req, res) => {
  const id = Number(req.params.id);
  const idx = todos.findIndex((t) => t.id === id);

  if (idx === -1) return res.status(404).json({ message: "Todo not found" });

  const deleted = todos.splice(idx, 1)[0];
  res.json({ message: "Deleted", deleted });
});

module.exports = router;
