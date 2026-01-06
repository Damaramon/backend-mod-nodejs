const router = require("express").Router();

// In-memory "database"
let todos = [
  { id: 1, title: "Belajar Node.js", completed: false },
  { id: 2, title: "Bikin CRUD todo", completed: true },
];
let nextId = 3;

// GET /api/todos -> list
router.get("/", (req, res) => {
  res.json(todos);
});

// GET /api/todos/:id -> detail
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) return res.status(404).json({ message: "Todo not found" });
  res.json(todo);
});

// POST /api/todos -> create
router.post("/", (req, res) => {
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

// PUT /api/todos/:id -> replace (update full)
router.put("/:id", (req, res) => {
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

// PATCH /api/todos/:id -> partial update
router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) return res.status(404).json({ message: "Todo not found" });

  const { title, completed } = req.body;

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "title must be non-empty string" });
    }
    todo.title = title.trim();
  }

  if (completed !== undefined) {
    todo.completed = Boolean(completed);
  }

  res.json(todo);
});

// DELETE /api/todos/:id -> delete
router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = todos.findIndex((t) => t.id === id);

  if (idx === -1) return res.status(404).json({ message: "Todo not found" });

  const deleted = todos.splice(idx, 1)[0];
  res.json({ message: "Deleted", deleted });
});

module.exports = router;
