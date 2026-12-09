// 早餐店語音點餐 — 零依賴 Node 伺服器
// 櫃台：http://localhost:3600/            （收音要在 localhost 才能用麥克風）
// 煎台：http://<這台電腦的區網IP>:3600/kitchen.html
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3600;
const PUBLIC = path.join(__dirname, 'public');
const DATA = path.join(__dirname, 'data');
fs.mkdirSync(DATA, { recursive: true });

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ---- 當日訂單（記憶體 + 每日 JSON 檔紀錄） ----
let day = today();
let orders = load(day);

function file(d) { return path.join(DATA, `orders-${d}.json`); }
function load(d) {
  try { return JSON.parse(fs.readFileSync(file(d), 'utf8')); } catch { return []; }
}
function save() { fs.writeFileSync(file(day), JSON.stringify(orders, null, 2)); }
function rollDay() {
  if (today() !== day) { day = today(); orders = load(day); }
}

// ---- SSE 即時推播 ----
const clients = new Set();
function broadcast() {
  const msg = `data: ${JSON.stringify({ day, orders })}\n\n`;
  for (const res of clients) res.write(msg);
}
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 20000);

// ---- 靜態檔 ----
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml' };
function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const f = path.normalize(path.join(PUBLIC, p));
  if (!f.startsWith(PUBLIC)) return send(res, 403, 'forbidden');
  fs.readFile(f, (err, buf) => {
    if (err) return send(res, 404, 'not found');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

function send(res, code, body) {
  const isObj = typeof body === 'object';
  res.writeHead(code, { 'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8' });
  res.end(isObj ? JSON.stringify(body) : body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = '';
    req.on('data', c => { s += c; if (s.length > 1e5) req.destroy(); });
    req.on('end', () => { try { resolve(s ? JSON.parse(s) : {}); } catch (e) { reject(e); } });
  });
}

const server = http.createServer(async (req, res) => {
  rollDay();
  const url = new URL(req.url, 'http://x');
  const m = url.pathname.match(/^\/api\/orders\/(\d+)(?:\/(done|undo))?$/);

  try {
    if (url.pathname === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
      res.write(`data: ${JSON.stringify({ day, orders })}\n\n`);
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (url.pathname === '/api/orders' && req.method === 'GET') return send(res, 200, { day, orders });

    if (url.pathname === '/api/orders' && req.method === 'POST') {
      const b = await readBody(req);
      const order = {
        id: (orders.at(-1)?.id || 0) + 1,
        time: new Date().toISOString(),
        raw: String(b.raw || '').slice(0, 500),
        items: Array.isArray(b.items) ? b.items.slice(0, 40) : [],
        dine: b.dine || '',
        status: 'new',
      };
      orders.push(order); save(); broadcast();
      return send(res, 201, order);
    }
    if (m) {
      const o = orders.find(x => x.id === Number(m[1]));
      if (!o) return send(res, 404, { error: 'not found' });
      if (req.method === 'POST' && m[2] === 'done') { o.status = 'done'; o.doneAt = new Date().toISOString(); }
      else if (req.method === 'POST' && m[2] === 'undo') { o.status = 'new'; delete o.doneAt; }
      else if (req.method === 'DELETE' && !m[2]) { o.status = 'void'; }
      else return send(res, 405, { error: 'method' });
      save(); broadcast();
      return send(res, 200, o);
    }
    if (req.method === 'GET') return serveStatic(req, res);
    send(res, 405, 'method not allowed');
  } catch (e) {
    send(res, 400, { error: String(e.message || e) });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log(`\n早餐店語音點餐 啟動`);
  console.log(`  櫃台（收音）：http://localhost:${PORT}/`);
  for (const ip of ips) console.log(`  煎台平板  ：http://${ip}:${PORT}/kitchen.html`);
  console.log('');
});
