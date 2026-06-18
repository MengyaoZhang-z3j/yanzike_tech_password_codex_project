const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'submissions.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, '[]', 'utf8');
  }
}

async function readSubmissions() {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeSubmissions(records) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

function cleanText(value, fallback = '') {
  return String(value ?? fallback).trim().slice(0, 5000);
}

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeRecord(body = {}) {
  const s1 = Math.max(0, toNumber(body.s1));
  const s2 = Math.max(0, toNumber(body.s2));
  const s3 = Math.max(0, toNumber(body.s3));
  const bonus = Math.max(0, toNumber(body.bonus));
  const base = Math.max(0, toNumber(body.base, s1 + s2 + s3));
  const finalScore = Math.max(0, toNumber(body.finalScore, base + bonus));

  return {
    id: body.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    time: cleanText(body.time, new Date().toLocaleString('zh-CN')),
    name: cleanText(body.name, '未命名学生'),
    class: cleanText(body.class, '未填写'),
    group: cleanText(body.group, '未填写'),
    s1,
    s2,
    s3,
    base,
    bonus,
    finalScore,
    level: cleanText(body.level, '待评价'),
    task2: body.task2 || {},
    t1: body.t1 || {},
    t3: cleanText(body.t3, ''),
    optional: body.optional || {}
  };
}

app.get('/api/submissions', async (req, res) => {
  try {
    const records = await readSubmissions();
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '读取提交数据失败' });
  }
});

app.post('/api/submissions', async (req, res) => {
  try {
    const records = await readSubmissions();
    const record = normalizeRecord(req.body);
    records.push(record);
    await writeSubmissions(records);
    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '保存提交数据失败' });
  }
});

app.post('/api/submissions/seed', async (req, res) => {
  try {
    const records = Array.isArray(req.body.records) ? req.body.records.map(normalizeRecord) : [];
    await writeSubmissions(records);
    res.json({ ok: true, count: records.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '生成模拟数据失败' });
  }
});

app.delete('/api/submissions', async (req, res) => {
  try {
    await writeSubmissions([]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '清空数据失败' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

ensureDataFile().then(() => {
  app.listen(PORT, () => {
    console.log(`任务二：科技密码——生态茶园已启动：http://localhost:${PORT}`);
  });
});
