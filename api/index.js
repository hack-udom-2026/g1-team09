import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

// เก็บรายการการบ้านไว้ในหน่วยความจำ (ยังไม่ใช้ฐานข้อมูล)
const homework = [];
let nextId = 1;

app.get("/api/homework", (req, res) => {
  res.json(homework);
});

app.post("/api/homework", (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) {
    return res.status(400).json({ error: "title ต้องไม่ว่าง" });
  }
  const item = { id: nextId++, title, done: false };
  homework.push(item);
  res.status(201).json(item);
});

app.put("/api/homework/:id", (req, res) => {
  const item = homework.find((h) => h.id === Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  if (req.body?.title !== undefined) {
    const title = String(req.body.title).trim();
    if (!title) {
      return res.status(400).json({ error: "title ต้องไม่ว่าง" });
    }
    item.title = title;
  }
  if (req.body?.done !== undefined) {
    item.done = Boolean(req.body.done);
  }
  res.json(item);
});

app.delete("/api/homework/:id", (req, res) => {
  const index = homework.findIndex((h) => h.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  homework.splice(index, 1);
  res.status(204).end();
});

const fakeHomework = [
  { id: 101, title: "อ่านหนังสือวิทย์", done: false },
  { id: 102, title: "ทำรายงานประวัติศาสตร์", done: false },
  { id: 103, title: "ฝึกโจทย์คณิตศาสตร์", done: false },
];

app.get("/api/itemns", (req, res) => {
  res.json(fakeHomework);
});

let tableReady;
function ensureTable() {
  if (!tableReady) {
    tableReady = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS homework (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)"
    ).run();
  }
  return tableReady;
}

app.use("/api/items", async (req, res, next) => {
  await ensureTable();
  next();
});

app.get("/api/items", async (req, res) => {
  const { results } = await env.DB.prepare(
    "SELECT id, title, done FROM homework ORDER BY id"
  ).all();
  res.json(results);
});

app.post("/api/items", async (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) {
    return res.status(400).json({ error: "title ต้องไม่ว่าง" });
  }
  const item = await env.DB.prepare(
    "INSERT INTO homework (title, done) VALUES (?, 0) RETURNING *"
  ).bind(title).first();
  res.status(201).json(item);
});

app.put("/api/items/:id", async (req, res) => {
  const id = Number(req.params.id);
  const current = await env.DB.prepare(
    "SELECT * FROM homework WHERE id = ?"
  ).bind(id).first();
  if (!current) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  const title = req.body?.title !== undefined
    ? String(req.body.title).trim()
    : current.title;
  if (!title) {
    return res.status(400).json({ error: "title ต้องไม่ว่าง" });
  }
  const done = req.body?.done !== undefined ? (req.body.done ? 1 : 0) : current.done;
  const item = await env.DB.prepare(
    "UPDATE homework SET title = ?, done = ? WHERE id = ? RETURNING *"
  ).bind(title, done, id).first();
  res.json(item);
});

app.delete("/api/items/:id", async (req, res) => {
  const result = await env.DB.prepare(
    "DELETE FROM homework WHERE id = ?"
  ).bind(Number(req.params.id)).run();
  if (result.meta.changes === 0) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
