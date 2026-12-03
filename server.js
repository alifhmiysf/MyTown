// Server MyTown: menyajikan game (folder /public) + menyambungkan pemain lewat WebSocket.
// Perubahan utama dibanding versi lama:
//  - File statis: cache di memori + gzip/brotli (HTML 1 MB jadi ~200 KB), ETag/304, dukungan Range (audio/video), MIME benar.
//  - Multiplayer: update posisi digabung per 50 ms per room (jauh lebih sedikit paket), batas ukuran lebih longgar (64 KB),
//    keepalive aplikasi (klien bisa mendeteksi koneksi setengah-mati), snapshot penuh saat join/reconnect, rate-limit per koneksi.
//  - Stabilitas: handler error di setiap socket, graceful shutdown, /healthz.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const PUB_SEP = PUB + path.sep;
const ROOM_GRACE_MS = Math.max(1000, Number(process.env.ROOM_GRACE_MS) || 25000); // tunggu reconnect sebelum pemain dianggap pergi
const TICK_MS = Math.max(20, Number(process.env.TICK_MS) || 50);                  // interval siaran gabungan (20 Hz)
const MAX_PEERS = Math.max(2, Number(process.env.MAX_PEERS) || 40);               // maks pemain per room
const MAX_MSG = 32768;                                                            // pesan klien lebih besar dari ini diabaikan
const MAX_MSG_PER_SEC = 80;                                                       // batas pesan/detik per koneksi

/* ------------------------------------------------------------------ FILE STATIS */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg',
  '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff': 'font/woff', '.woff2': 'font/woff2', '.wasm': 'application/wasm'
};
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.gltf']);
const MAX_CACHE_FILE = 8 * 1024 * 1024;
const cache = new Map(); // path -> {key, raw, gz, br, pending}

const gzipAsync = (b) => new Promise((ok, no) => zlib.gzip(b, { level: 6 }, (e, r) => e ? no(e) : ok(r)));
const brotliAsync = (b) => new Promise((ok, no) => zlib.brotliCompress(b, {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length }
}, (e, r) => e ? no(e) : ok(r)));

function loadCompressed(p, st) {
  const key = st.size + '-' + st.mtimeMs;
  let e = cache.get(p);
  if (e && e.key === key) return e.pending || Promise.resolve(e);
  e = { key, raw: null, gz: null, br: null, pending: null };
  cache.set(p, e);
  e.pending = fs.promises.readFile(p).then(async (raw) => {
    e.raw = raw;
    if (raw.length > 512) { [e.gz, e.br] = await Promise.all([gzipAsync(raw), brotliAsync(raw)]); }
    e.pending = null;
    return e;
  }).catch((err) => { cache.delete(p); throw err; });
  return e.pending;
}

function fail(res, code, msg) { if (!res.headersSent) res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(msg || ''); }

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  let pathname;
  try { pathname = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]); } catch { return fail(res, 400, 'Bad request'); }
  if (pathname.includes('\0')) return fail(res, 400, 'Bad request');
  if (pathname === '/healthz') {
    let peers = 0; for (const r of rooms.values()) peers += r.peers.size;
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ ok: true, rooms: rooms.size, peers, uptime: Math.round(process.uptime()) }));
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const p = path.normalize(path.join(PUB, pathname));
  if (!p.startsWith(PUB_SEP)) return fail(res, 403, 'Forbidden');

  fs.stat(p, (err, st) => {
    if (err || !st.isFile()) return fail(res, 404, 'Not found');
    const ext = path.extname(p).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const etag = 'W/"' + st.size.toString(36) + '-' + Math.round(st.mtimeMs).toString(36) + '"';
    const base = { 'Content-Type': type, ETag: etag, 'Cache-Control': 'no-cache', 'Last-Modified': st.mtime.toUTCString(), 'X-Content-Type-Options': 'nosniff' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, base); return res.end(); }

    // teks kecil: dari cache memori, terkompresi
    if (COMPRESSIBLE.has(ext) && st.size <= MAX_CACHE_FILE) {
      return loadCompressed(p, st).then((e) => {
        const ae = String(req.headers['accept-encoding'] || '');
        let body = e.raw; const h = Object.assign({ Vary: 'Accept-Encoding' }, base);
        if (e.br && /\bbr\b/.test(ae)) { body = e.br; h['Content-Encoding'] = 'br'; }
        else if (e.gz && /\bgzip\b/.test(ae)) { body = e.gz; h['Content-Encoding'] = 'gzip'; }
        h['Content-Length'] = body.length;
        res.writeHead(200, h);
        res.end(req.method === 'HEAD' ? undefined : body);
      }).catch(() => fail(res, 500, 'Server error'));
    }

    // file biner/besar (glb, audio, gambar): stream + Range
    let start = 0, end = st.size - 1, status = 200;
    const h = Object.assign({ 'Accept-Ranges': 'bytes' }, base);
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m || (m[1] === '' && m[2] === '')) { h['Content-Range'] = 'bytes */' + st.size; res.writeHead(416, h); return res.end(); }
      if (m[1] === '') { start = Math.max(0, st.size - Number(m[2])); }
      else { start = Number(m[1]); if (m[2] !== '') end = Math.min(end, Number(m[2])); }
      if (start > end || start >= st.size) { h['Content-Range'] = 'bytes */' + st.size; res.writeHead(416, h); return res.end(); }
      status = 206; h['Content-Range'] = 'bytes ' + start + '-' + end + '/' + st.size;
    }
    h['Content-Length'] = st.size === 0 ? 0 : end - start + 1;
    res.writeHead(status, h);
    if (req.method === 'HEAD' || st.size === 0) return res.end();
    const stream = fs.createReadStream(p, { start, end });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });
}

const server = http.createServer(serveStatic);
server.keepAliveTimeout = 65000;
server.on('clientError', (err, socket) => { try { socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'); } catch { /* abaikan */ } });

/* ------------------------------------------------------------------ MULTIPLAYER */
// rooms: kode -> {code, peers: Map(id -> {ws, s, v2, expiry}), dirty: Set(id)}
const wss = new WebSocketServer({ server, maxPayload: 65536, perMessageDeflate: false });
const rooms = new Map();
const OPEN = 1;
let counter = 0;

function getRoom(code) {
  let r = rooms.get(code);
  if (!r) { r = { code, peers: new Map(), dirty: new Set() }; rooms.set(code, r); }
  return r;
}
function sendTo(ws, str) {
  if (ws && ws.readyState === OPEN && ws.bufferedAmount < (1 << 20)) { try { ws.send(str); } catch { /* socket sedang menutup */ } }
}
function sendSnapshot(room, id, info) {
  if (info.v2) {
    const parts = [];
    for (const [pid, p] of room.peers) if (pid !== id && p.s) parts.push(JSON.stringify(pid) + ':' + JSON.stringify(p.s));
    sendTo(info.ws, '{"t":"b","snap":1,"p":{' + parts.join(',') + '}}');
  } else {
    for (const [pid, p] of room.peers) if (pid !== id && p.s) sendTo(info.ws, JSON.stringify({ t: 'p', id: pid, s: p.s }));
  }
}
function attach(ws, code, id, v2) {
  const room = getRoom(code);
  let info = room.peers.get(id);
  if (!info) {
    if (room.peers.size >= MAX_PEERS) { ws.close(4002, 'Room penuh'); if (!room.peers.size) rooms.delete(code); return null; }
    info = { ws: null, s: null, v2: false, expiry: null };
    room.peers.set(id, info);
  }
  if (info.expiry) { clearTimeout(info.expiry); info.expiry = null; }
  const previous = info.ws;
  info.ws = ws; info.v2 = !!v2;
  ws._room = room; ws._id = id; ws._v2 = !!v2;
  if (previous && previous !== ws && previous.readyState === OPEN) previous.close(4001, 'Session resumed elsewhere');
  sendSnapshot(room, id, info);          // pemain yang (re)connect langsung menerima keadaan semua orang
  if (info.s) room.dirty.add(id);        // dan yang lain menerima keadaannya
  return info;
}
function removePeer(room, id, info) {
  if (info.ws || room.peers.get(id) !== info) return;
  if (info.expiry) { clearTimeout(info.expiry); info.expiry = null; }
  room.peers.delete(id); room.dirty.delete(id);
  const out = JSON.stringify({ t: 'left', id });
  for (const p of room.peers.values()) sendTo(p.ws, out);
  if (!room.peers.size && rooms.get(room.code) === room) rooms.delete(room.code);
}

// Siaran gabungan: sekali per TICK_MS, tiap klien menerima 1 pesan berisi semua pemain lain yang berubah.
function flush() {
  for (const room of rooms.values()) {
    if (!room.dirty.size) continue;
    const pieces = [];
    for (const id of room.dirty) {
      const p = room.peers.get(id);
      if (p && p.s) pieces.push({ id, k: JSON.stringify(id), js: JSON.stringify(p.s) });
    }
    room.dirty.clear();
    if (!pieces.length) continue;
    for (const [rid, peer] of room.peers) {
      if (!peer.ws || peer.ws.readyState !== OPEN) continue;
      if (peer.v2) {
        const out = [];
        for (const pc of pieces) if (pc.id !== rid) out.push(pc.k + ':' + pc.js);
        if (out.length) sendTo(peer.ws, '{"t":"b","p":{' + out.join(',') + '}}');
      } else { // klien versi lama
        for (const pc of pieces) if (pc.id !== rid) sendTo(peer.ws, '{"t":"p","id":' + pc.k + ',"s":' + pc.js + '}');
      }
    }
  }
}
const tick = setInterval(flush, TICK_MS);

wss.on('connection', (ws, req) => {
  ws.isAlive = true; ws._room = null; ws._id = null; ws._v2 = false; ws._w = 0; ws._n = 0;
  if (ws._socket && ws._socket.setNoDelay) ws._socket.setNoDelay(true);
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('error', () => { /* cegah crash karena error socket */ });
  const connectionId = 'p' + (++counter);

  ws.on('message', (raw, isBinary) => {
    ws.isAlive = true;
    if (isBinary || raw.length > MAX_MSG) return;
    const now = Date.now();
    if (now - ws._w > 1000) { ws._w = now; ws._n = 0; }
    if (++ws._n > MAX_MSG_PER_SEC) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'join') {
      if (ws._room) return;
      const code = String(m.room || 'mytown').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20) || 'mytown';
      const id = typeof m.pid === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(m.pid) ? m.pid : connectionId;
      attach(ws, code, id, m.v === 2);
    } else if (m.t === 'p') {
      if (!ws._room || !m.s || typeof m.s !== 'object' || Array.isArray(m.s)) return;
      let info = ws._room.peers.get(ws._id);
      if (!info) info = attach(ws, ws._room.code, ws._id, ws._v2);  // sempat dihapus (bye/expired) lalu kembali aktif
      else if (info.ws !== ws) return;                             // socket lama yang sudah digantikan
      if (!info) return;
      info.s = m.s;
      ws._room.dirty.add(ws._id);
    } else if (m.t === 'k') {
      sendTo(ws, '{"t":"k"}');                                     // keepalive: klien tahu koneksinya masih hidup
    } else if (m.t === 'bye') {
      const room = ws._room, info = room && room.peers.get(ws._id);
      if (info && info.ws === ws) { info.ws = null; removePeer(room, ws._id, info); }
    }
  });

  ws.on('close', () => {
    const room = ws._room; if (!room || !ws._id) return;
    const id = ws._id, info = room.peers.get(id);
    if (!info || info.ws !== ws) return;
    info.ws = null;
    info.expiry = setTimeout(() => removePeer(room, id, info), ROOM_GRACE_MS);
    if (typeof info.expiry.unref === 'function') info.expiry.unref();
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState !== OPEN) continue;
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch { /* abaikan */ }
  }
}, 20000);
wss.on('close', () => { clearInterval(heartbeat); clearInterval(tick); });

/* ------------------------------------------------------------------ START / STOP */
server.listen(PORT, '0.0.0.0', () => {
  const port = server.address().port;
  console.log('Game jalan! Buka di komputer ini: http://localhost:' + port);
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list) if (i.family === 'IPv4' && !i.internal)
      console.log('Satu WiFi (perangkat teman):   http://' + i.address + ':' + port);
});

function shutdown() {
  console.log('Server berhenti…');
  for (const ws of wss.clients) { try { ws.close(1001, 'Server restart'); } catch { /* abaikan */ } }
  wss.close(); server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('uncaughtException', (e) => console.error('[server] uncaughtException:', e));
process.on('unhandledRejection', (e) => console.error('[server] unhandledRejection:', e));
