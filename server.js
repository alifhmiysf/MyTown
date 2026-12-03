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
    const type = p.endsWith('.html') ? 'text/html; charset=utf-8'
      : p.endsWith('.js') ? 'text/javascript; charset=utf-8'
      : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 8192 });
const rooms = new Map(); // kode room -> Map(peer id -> {ws, s, expiry})
const ROOM_GRACE_MS = Math.max(1000, Number(process.env.ROOM_GRACE_MS) || 90000);
let counter = 0;

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  const connectionId = 'p' + (++counter);
  let id = null;
  let room = null;
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join' && !room) {
      const code = String(m.room || 'mytown').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20) || 'mytown';
      id = typeof m.pid === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(m.pid)
        ? m.pid : connectionId;
      room = rooms.get(code) || new Map();
      rooms.set(code, room);
      let info = room.get(id);
      if (!info) {
        info = { ws: null, s: null, expiry: null };
        room.set(id, info);
      }
      if (info.expiry) clearTimeout(info.expiry);
      const previous = info.ws;
      info.ws = ws;
      ws._room = room;
      ws._peerId = id;
      if (previous && previous !== ws && previous.readyState === 1) previous.close(4001, 'Session resumed elsewhere');
      // Reconnect replaces the old socket without creating a second player.
      for (const [peerId, peer] of room) {
        if (peerId !== id && peer.s && ws.readyState === 1)
          ws.send(JSON.stringify({ t: 'p', id: peerId, s: peer.s }));
      }
      if (info.s) {
        const out = JSON.stringify({ t: 'p', id, s: info.s });
        for (const [peerId, peer] of room)
          if (peerId !== id && peer.ws && peer.ws.readyState === 1) peer.ws.send(out);
      }
    } else if (m.t === 'p' && room && id && m.s && typeof m.s === 'object') {
      const info = room.get(id);
      if (!info || info.ws !== ws) return;
      info.s = m.s;
      const out = JSON.stringify({ t: 'p', id, s: m.s });
      for (const [peerId, peer] of room)
        if (peerId !== id && peer.ws && peer.ws.readyState === 1) peer.ws.send(out);
    }
  });
  ws.on('close', () => {
    if (!room || !id) return;
    const info = room.get(id);
    if (!info || info.ws !== ws) return;
    info.ws = null;
    info.expiry = setTimeout(() => {
      if (info.ws || room.get(id) !== info) return;
      room.delete(id);
      const out = JSON.stringify({ t: 'left', id });
      for (const peer of room.values())
        if (peer.ws && peer.ws.readyState === 1) peer.ws.send(out);
      if (!room.size) {
        for (const [code, current] of rooms)
          if (current === room) rooms.delete(code);
      }
    }, ROOM_GRACE_MS);
    if (typeof info.expiry.unref === 'function') info.expiry.unref();
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState !== 1) continue;
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);
wss.on('close', () => clearInterval(heartbeat));

server.listen(PORT, '0.0.0.0', () => {
  const port = server.address().port;
  console.log('Game jalan! Buka di komputer ini: http://localhost:' + port);
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list) if (i.family === 'IPv4' && !i.internal)
      console.log('Satu WiFi (perangkat teman):   http://' + i.address + ':' + port);
});
