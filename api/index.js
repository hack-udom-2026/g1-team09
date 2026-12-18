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

const items = [
  { id: 201, title: "เขียนเรียงความภาษาไทย", done: false },
  { id: 202, title: "ทดสอบคำศัพท์ภาษาอังกฤษ", done: false },
  { id: 203, title: "วาดภาพวิชาศิลปะ", done: false },
];
let nextItemId = 204;

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) {
    return res.status(400).json({ error: "title ต้องไม่ว่าง" });
  }
  const item = { id: nextItemId++, title, done: false };
  items.push(item);
  res.status(201).json(item);
});

app.put("/api/items/:id", (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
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

app.delete("/api/items/:id", (req, res) => {
  const index = items.findIndex((i) => i.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "ไม่พบรายการ" });
  }
  items.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
