// Server sederhana: menyajikan game + menyambungkan pemain lewat WebSocket
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');

const server = http.createServer((req, res) => {
  const f = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const p = path.normalize(path.join(PUB, f));
  if (!p.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 8192 });
const rooms = new Map(); // kode room -> Map(ws -> {id, s})
let counter = 0;

wss.on('connection', (ws) => {
  const id = 'p' + (++counter);
  let room = null;
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join' && !room) {
      const code = String(m.room || 'mytown').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20) || 'mytown';
      room = rooms.get(code) || new Map();
      rooms.set(code, room);
      room.set(ws, { id, s: null });
      // kirim kondisi pemain yang sudah ada ke pemain baru
      for (const [c, info] of room)
        if (c !== ws && info.s && c.readyState === 1) ws.send(JSON.stringify({ t: 'p', id: info.id, s: info.s }));
    } else if (m.t === 'p' && room && m.s && typeof m.s === 'object') {
      room.get(ws).s = m.s;
      const out = JSON.stringify({ t: 'p', id, s: m.s });
      for (const [c] of room) if (c !== ws && c.readyState === 1) c.send(out);
    }
  });
  ws.on('close', () => {
    if (!room) return;
    room.delete(ws);
    const out = JSON.stringify({ t: 'left', id });
    for (const [c] of room) if (c.readyState === 1) c.send(out);
    if (!room.size) for (const [k, v] of rooms) if (v === room) rooms.delete(k);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Game jalan! Buka di komputer ini: http://localhost:' + PORT);
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list) if (i.family === 'IPv4' && !i.internal)
      console.log('Satu WiFi (perangkat teman):   http://' + i.address + ':' + PORT);
});
