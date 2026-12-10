// TaskFlow API: a tiny local server for Lesson 19.5 (no dependencies).
//   npm run api        → http://localhost:3000/api/tasks
// Data lives in server/tasks.db.json (created from tasks.seed.json).
// Every answer waits API_DELAY ms (default 600) so loading states are visible.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';

const PORT = Number(process.env.PORT ?? 3000);
const DELAY = Number(process.env.API_DELAY ?? 600);
const SEED = new URL('./tasks.seed.json', import.meta.url);
const DB = new URL('./tasks.db.json', import.meta.url);

if (!existsSync(DB)) copyFileSync(SEED, DB);
let tasks = JSON.parse(readFileSync(DB, 'utf8'));
let failNext = 0; // dev switch: make the next write(s) fail with 500
const save = () => writeFileSync(DB, JSON.stringify(tasks, null, 2));
const nextId = () => 't' + (Math.max(0, ...tasks.map((t) => Number(t.id.slice(1)) || 0)) + 1);
const taken = (title, exceptId) =>
  tasks.some((t) => t.id !== exceptId && t.title.toLowerCase() === title.trim().toLowerCase());

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const [, api, resource, id] = url.pathname.split('/');
  console.log(req.method, url.pathname);
  await new Promise((r) => setTimeout(r, DELAY));
  if (api !== 'api') return send(res, 404, { message: 'Not found' });

  // --- dev helpers (used in the lesson to show error handling) ---
  if (resource === 'dev' && id === 'fail-next') { failNext = Number(url.searchParams.get('count') ?? 1); return send(res, 200, { failNext }); }
  if (resource === 'dev' && id === 'reset') { copyFileSync(SEED, DB); tasks = JSON.parse(readFileSync(DB, 'utf8')); failNext = 0; return send(res, 200, tasks); }
  if (resource !== 'tasks') return send(res, 404, { message: 'Not found' });

  if (req.method !== 'GET' && failNext > 0) { failNext--; return send(res, 500, { message: 'The server could not save that.' }); }

  try {
    if (req.method === 'GET' && !id) return send(res, 200, tasks);
    if (req.method === 'GET') { const t = tasks.find((x) => x.id === id); return t ? send(res, 200, t) : send(res, 404, { message: 'No such task' }); }
    if (req.method === 'POST' && !id) {
      const { title = '', notes = '' } = await readBody(req);
      if (!title.trim()) return send(res, 400, { message: 'A task needs a title.' });
      if (taken(title)) return send(res, 409, { message: 'You already have this task.' });
      const task = { id: nextId(), title: title.trim(), notes: notes.trim(), done: false, createdAt: Date.now() };
      tasks.push(task); save();
      return send(res, 201, task);
    }
    const i = tasks.findIndex((x) => x.id === id);
    if (i < 0) return send(res, 404, { message: 'No such task' });
    if (req.method === 'PATCH') {
      const patch = await readBody(req);
      if (patch.title !== undefined && taken(patch.title, id)) return send(res, 409, { message: 'You already have this task.' });
      const t = tasks[i];
      tasks[i] = { ...t, ...('title' in patch && { title: String(patch.title).trim() }), ...('notes' in patch && { notes: String(patch.notes).trim() }), ...('done' in patch && { done: !!patch.done }) };
      save();
      return send(res, 200, tasks[i]);
    }
    if (req.method === 'DELETE') { tasks.splice(i, 1); save(); return send(res, 204); }
    return send(res, 405, { message: 'Method not allowed' });
  } catch {
    return send(res, 400, { message: 'Bad JSON' });
  }
});

server.listen(PORT, () => console.log(`TaskFlow API on http://localhost:${PORT}/api/tasks (delay ${DELAY} ms)`));
