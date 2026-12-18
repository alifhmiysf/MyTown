// Server MyTown — file statis + routing aman + multiplayer WebSocket.
// Struktur folder:  server.js  |  public/ (Index.html, index2.html, index3.html, Index4.html, err.html, mytown-perf.js, mytown-nav.js, sounds/, models/ ...)
// Perubahan audit (4 Des 2026) dibanding versi sebelumnya — ringkas:
//  ROUTING/AKSES : halaman pulau tidak lagi bisa dibuka lewat nama file. Pulau utama = "/", pulau lain = "/w/<id-acak-stabil>".
//                  Izin masuk pulau = cookie bertanda tangan (HMAC) yang HANYA diterbitkan POST /api/travel. Tanpa izin => err.html (403) + log.
//  MULTIPLAYER   : resume-key per sesi (anti pembajakan pid), validasi & whitelist isi presence, arbitrasi kursi kapal/mobil,
//                  anti-spam chat, cek Origin, batas koneksi per IP, heartbeat lebih toleran (2 ping terlewat), pengukuran RTT,
//                  backpressure, grace reconnect lebih lama, kode close yang dibedakan agar klien tidak "badai reconnect".
//  DIAGNOSTIK    : /healthz (ringkas), /api/diag (butuh DIAG_TOKEN atau localhost), ringkasan log tiap 60 dtk, logs/violations.log.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), crypto = require('crypto');
const { WebSocketServer } = require('ws');

/* ------------------------------------------------------------------ KONFIGURASI */
const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const PUB_SEP = PUB + path.sep;
const LOG_DIR = path.join(__dirname, 'logs');
const ROOM_GRACE_MS = Math.max(1000, Number(process.env.ROOM_GRACE_MS) || 60000); // tunggu reconnect sebelum pemain dianggap pergi
const TICK_MS = Math.max(20, Number(process.env.TICK_MS) || 50);                  // siaran gabungan (20 Hz)
const MAX_PEERS = Math.max(2, Number(process.env.MAX_PEERS) || 40);               // maks pemain per room
const MAX_CONN_PER_IP = Math.max(2, Number(process.env.MAX_CONN_PER_IP) || 40);
const MAX_PER_IP_ROOM = Math.max(1, Number(process.env.MAX_PER_IP_ROOM) || 8);        // [audit keamanan] satu IP tidak bisa memenuhi satu room (DoS 'Room penuh')
const WS_REQUIRE_SESSION = process.env.WS_REQUIRE_SESSION !== '0';                    // [audit keamanan] WebSocket hanya untuk klien yang pernah memuat halaman (cookie sesi sah)
const PAY_MAX = Math.max(1, Number(process.env.PAY_MAX) || 1e10);                      // [audit keamanan] batas jumlah satu pembayaran yang direlay
const MAX_MSG = 32768, MAX_MSG_PER_SEC = 80, MAX_BUF = 1 << 20;
const SEAT_GRACE_MS = 20000;                                                       // kursi pemain putus dianggap kosong setelah ini
const ENFORCE_ACCESS = process.env.ENFORCE_ACCESS !== '0';                        // 0 = matikan gerbang akses (hanya untuk debugging lokal)
const TRUST_PROXY = process.env.TRUST_PROXY === '1';                              // 1 jika di belakang proxy/tunnel yang memasang X-Forwarded-*
const DIAG_TOKEN = process.env.DIAG_TOKEN || '';
const BLOCK_MOBILE = process.env.BLOCK_MOBILE !== '0';                            // 0 = izinkan HP/tablet (hanya untuk debugging lokal)
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const COOKIE = 'mt_s', COOKIE_TTL_MS = 12 * 3600 * 1000;

/* rahasia penanda tangan: env MYTOWN_SECRET, atau file .mytown-secret di luar folder public (dibuat otomatis, mode 0600) */
const SECRET = (() => {
  if (process.env.MYTOWN_SECRET && process.env.MYTOWN_SECRET.length >= 16) return process.env.MYTOWN_SECRET;
  const f = path.join(__dirname, '.mytown-secret');
  try { const s = fs.readFileSync(f, 'utf8').trim(); if (s.length >= 32) return s; } catch { /* buat baru */ }
  const s = crypto.randomBytes(32).toString('hex');
  try { fs.writeFileSync(f, s, { mode: 0o600 }); } catch (e) { console.warn('[server] peringatan: rahasia tidak bisa disimpan; ID rute akan berubah tiap restart'); }
  return s;
})();
const hmac = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/* ------------------------------------------------------------------ PETA PULAU / ROUTE */
// bit = hak akses dalam cookie. file dicari tanpa membedakan huruf besar/kecil (Index4.html == index4.html).
const ISLANDS = {
  main:  { file: 'index.html',  bit: 0, label: 'Pulau Utama' },
  hell:  { file: 'index2.html', bit: 1, label: 'Hell Island' },
  sky:   { file: 'index3.html', bit: 2, label: 'Pulau Awan' },
  arena: { file: 'index4.html', bit: 4, label: 'GOR Arena Taktis' }
};
const TRANSITIONS = { main: ['hell', 'sky', 'arena'], hell: ['main'], sky: ['main'], arena: ['main'] };
const slugOf = (k) => hmac('slug:' + k).replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 12);
const ROUTE = {}, BY_SLUG = {}, BY_FILE = {};
for (const k of Object.keys(ISLANDS)) {
  ROUTE[k] = k === 'main' ? '/' : '/w/' + slugOf(k);
  if (k !== 'main') BY_SLUG[slugOf(k)] = k;
  BY_FILE[ISLANDS[k].file] = k;
}
// nama halaman tanpa ekstensi (/index2, /index3, /index4, /index) juga dikenali gerbang akses
const stemOf = (bn) => String(bn).replace(/\.html?$/i, '');
const BY_STEM = {};
for (const f of Object.keys(BY_FILE)) BY_STEM[stemOf(f)] = BY_FILE[f];
const keyOfName = (bn) => (BY_FILE[bn] !== undefined ? BY_FILE[bn] : (BY_STEM[stemOf(bn)] !== undefined ? BY_STEM[stemOf(bn)] : undefined));

/* ------------------------------------------------------------------ STATISTIK / LOG */
const stats = {
  started: Date.now(), wsOpen: 0, wsPeak: 0, wsTotal: 0, joins: 0, resumes: 0, rejectedJoin: 0, closes: {},
  msgIn: 0, msgBadJson: 0, msgTooBig: 0, msgRate: 0, msgInvalid: 0, chatDropped: 0, seatConflicts: 0, bpDrops: 0, bpKills: 0, pingTimeouts: 0,
  violations: 0, mobileBlocked: 0, travels: 0, travelDenied: 0, loopLagMaxMs: 0, rttSum: 0, rttN: 0, rttMax: 0
};
const rooms = new Map();
function logLine(file, obj) {
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    const f = path.join(LOG_DIR, file);
    try { if (fs.statSync(f).size > 5 * 1024 * 1024) fs.renameSync(f, f + '.1'); } catch { /* belum ada */ }
    fs.appendFile(f, JSON.stringify(Object.assign({ t: new Date().toISOString() }, obj)) + '\n', () => {});
  } catch { /* log tidak boleh menjatuhkan server */ }
}
function countPeers() { let n = 0; for (const r of rooms.values()) n += r.peers.size; return n; }
function diag() {
  const m = process.memoryUsage(), c = process.cpuUsage();
  return {
    uptimeSec: Math.round(process.uptime()), rooms: rooms.size, peers: countPeers(), wsOpen: stats.wsOpen, wsPeak: stats.wsPeak, wsTotal: stats.wsTotal,
    joins: stats.joins, resumes: stats.resumes, rejectedJoin: stats.rejectedJoin, closeCodes: stats.closes, pingTimeouts: stats.pingTimeouts,
    rttAvgMs: stats.rttN ? Math.round(stats.rttSum / stats.rttN) : null, rttMaxMs: stats.rttMax || null,
    msgIn: stats.msgIn, msgBadJson: stats.msgBadJson, msgTooBig: stats.msgTooBig, msgRateLimited: stats.msgRate, msgInvalid: stats.msgInvalid,
    chatDropped: stats.chatDropped, seatConflicts: stats.seatConflicts, backpressureDrops: stats.bpDrops, backpressureKills: stats.bpKills,
    violations: stats.violations, mobileBlocked: stats.mobileBlocked, travels: stats.travels, travelDenied: stats.travelDenied,
    eventLoopLagMaxMs: Math.round(stats.loopLagMaxMs), rssMB: Math.round(m.rss / 1048576), heapMB: Math.round(m.heapUsed / 1048576),
    cpuUserSec: +(c.user / 1e6).toFixed(1), cpuSysSec: +(c.system / 1e6).toFixed(1), load1: +os.loadavg()[0].toFixed(2)
  };
}
// event-loop lag: selisih waktu terjadwal vs nyata
let lagLast = Date.now();
const lagTimer = setInterval(() => { const n = Date.now(), lag = n - lagLast - 1000; if (lag > stats.loopLagMaxMs) stats.loopLagMaxMs = lag; lagLast = n; }, 1000);
lagTimer.unref();
const summaryTimer = setInterval(() => {
  const d = diag(); console.log('[stat] peers=' + d.peers + ' rooms=' + d.rooms + ' ws=' + d.wsOpen + ' joins=' + d.joins + ' resumes=' + d.resumes +
    ' pingTO=' + d.pingTimeouts + ' rtt=' + d.rttAvgMs + 'ms lagMax=' + d.eventLoopLagMaxMs + 'ms rss=' + d.rssMB + 'MB close=' + JSON.stringify(d.closeCodes));
  stats.loopLagMaxMs = 0;
}, 60000);
summaryTimer.unref();

/* ------------------------------------------------------------------ UTIL HTTP */
function clientIp(req) {
  if (TRUST_PROXY) { const x = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (x) return x; }
  return (req.socket && req.socket.remoteAddress) || '?';
}
/* PC/laptop saja. Lapisan server: User-Agent + Client Hint (Sec-CH-UA-Mobile). Ukuran layar tidak dipakai.
   Perangkat yang menyamar sebagai desktop (iPadOS, Android "situs desktop") ditangkap skrip gerbang di awal <head> Index.html
   (maxTouchPoints + (any-pointer/any-hover)), karena server tidak bisa melihat fitur sentuh. */
const MOBILE_UA = /android|iphone|ipad|ipod|mobile|tablet|silk\/|kindle|playbook|blackberry|bb10|webos|iemobile|opera mini|opera mobi|windows phone|crios|fxios/i;
function isMobileReq(req) {
  if (!BLOCK_MOBILE) return false;
  const h = req.headers;
  return String(h['sec-ch-ua-mobile'] || '') === '?1' || MOBILE_UA.test(String(h['user-agent'] || ''));
}
function mobileDenied(req, res) {
  stats.mobileBlocked++;
  logLine('violations.log', { kind: 'mobile-blocked', route: String(req.url || '').slice(0, 120), ip: clientIp(req), ua: String(req.headers['user-agent'] || '').slice(0, 100) });
  res.writeHead(302, Object.assign({ Location: '/err.html?r=mobile', 'Cache-Control': 'no-store' }, SEC_HEADERS));
  res.end();
}
function isHttps(req) { return !!(req.socket && req.socket.encrypted) || (TRUST_PROXY && req.headers['x-forwarded-proto'] === 'https'); }
function parseCookies(req) {
  const out = {}; const h = req.headers.cookie; if (!h) return out;
  for (const p of String(h).split(';')) { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }
  return out;
}
const buckets = new Map(); // ip|kunci -> {n, t}
function rateOk(key, limit, windowMs) {
  const now = Date.now(); let b = buckets.get(key);
  if (!b || now - b.t > windowMs) { b = { n: 0, t: now }; buckets.set(key, b); }
  return ++b.n <= limit;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.t > 120000) buckets.delete(k); }, 60000).unref();

/* sesi = cookie "sid.mask.exp.sig"; mask = bit pulau yang pernah diizinkan server */
function readSession(req) {
  const c = parseCookies(req)[COOKIE]; if (!c) return null;
  const p = c.split('.'); if (p.length !== 4) return null;
  const [sid, mask, exp, sig] = p;
  if (!/^[a-f0-9]{16}$/.test(sid) || !/^\d{1,2}$/.test(mask) || !/^[a-z0-9]{1,12}$/.test(exp)) return null;
  if (!safeEq(hmac(sid + '.' + mask + '.' + exp), sig)) return null;
  if (parseInt(exp, 36) < Date.now()) return null;
  return { sid, mask: Number(mask) };
}
function sessionCookie(req, sid, mask) {
  const exp = (Date.now() + COOKIE_TTL_MS).toString(36), base = sid + '.' + mask + '.' + exp;
  return COOKIE + '=' + base + '.' + hmac(base) + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + Math.floor(COOKIE_TTL_MS / 1000) + (isHttps(req) ? '; Secure' : '');
}
const newSid = () => crypto.randomBytes(8).toString('hex');

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  // [audit keamanan] CSP bagian yang tidak merusak skrip inline game: blokir <object>/<embed>, kunci <base>, anti-framing; COOP mengisolasi jendela
  'Content-Security-Policy': "object-src 'none'; base-uri 'self'; frame-ancestors 'self'", 'Cross-Origin-Opener-Policy': 'same-origin'
};
function fail(res, code, msg) { if (!res.headersSent) res.writeHead(code, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, SEC_HEADERS)); res.end(msg || ''); }
function json(res, code, obj, extra) { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, SEC_HEADERS, extra || {})); res.end(JSON.stringify(obj)); }

/* ------------------------------------------------------------------ FILE STATIS (cache + kompresi + Range) */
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
const brotliAsync = (b) => new Promise((ok, no) => zlib.brotliCompress(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } }, (e, r) => e ? no(e) : ok(r)));
function loadCompressed(p, st, transform) {
  const key = st.size + '-' + st.mtimeMs;
  let e = cache.get(p);
  if (e && e.key === key) return e.pending || Promise.resolve(e);
  e = { key, raw: null, gz: null, br: null, pending: null };
  cache.set(p, e);
  e.pending = fs.promises.readFile(p).then(async (raw) => {
    if (transform) raw = transform(raw);
    e.raw = raw;
    if (raw.length > 512) { [e.gz, e.br] = await Promise.all([gzipAsync(raw), brotliAsync(raw)]); }
    e.pending = null; return e;
  }).catch((err) => { cache.delete(p); throw err; });
  return e.pending;
}
// <base href="/"> supaya URL relatif (sounds/, models/, *.js) tetap benar di rute /w/<id> tanpa menyentuh file HTML asli
const injectBase = (buf) => {
  const s = buf.toString('utf8');
  if (/<base\s/i.test(s)) return buf;
  return Buffer.from(/<head[^>]*>/i.test(s) ? s.replace(/<head[^>]*>/i, (m) => m + '<base href="/">') : '<base href="/">' + s);
};

// pencarian nama file tanpa membedakan huruf (Linux peka huruf besar/kecil, Windows tidak)
const dirCache = new Map();
function listDir(d) {
  const c = dirCache.get(d); if (c && Date.now() - c.t < 10000) return c.map;
  let map = new Map(); try { for (const n of fs.readdirSync(d)) map.set(n.toLowerCase(), n); } catch { /* kosong */ }
  dirCache.set(d, { t: Date.now(), map }); return map;
}
function resolveFile(rel) {
  let cur = PUB;
  for (const seg of rel.split('/').filter(Boolean)) {
    if (seg === '..' || seg === '.') return null;
    const real = listDir(cur).get(seg.toLowerCase()); if (!real) return null;
    cur = path.join(cur, real);
  }
  return cur.startsWith(PUB_SEP) ? cur : null;
}

function sendFile(req, res, p, opts) {
  opts = opts || {};
  fs.stat(p, (err, st) => {
    if (err || !st.isFile()) return fail(res, 404, 'Not found');
    const ext = path.extname(p).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const etag = 'W/"' + st.size.toString(36) + '-' + Math.round(st.mtimeMs).toString(36) + (opts.transform ? 'b' : '') + '"';
    const base = Object.assign({ 'Content-Type': type, ETag: etag, 'Cache-Control': opts.cacheControl || 'no-cache', 'Last-Modified': st.mtime.toUTCString() }, SEC_HEADERS, opts.headers || {});
    if (!opts.status && req.headers['if-none-match'] === etag && !opts.noConditional) { res.writeHead(304, base); return res.end(); }
    if (COMPRESSIBLE.has(ext) && st.size <= MAX_CACHE_FILE) {
      return loadCompressed(p, st, opts.transform).then((e) => {
        const ae = String(req.headers['accept-encoding'] || '');
        let body = e.raw; const h = Object.assign({ Vary: 'Accept-Encoding' }, base);
        if (e.br && /\bbr\b/.test(ae)) { body = e.br; h['Content-Encoding'] = 'br'; }
        else if (e.gz && /\bgzip\b/.test(ae)) { body = e.gz; h['Content-Encoding'] = 'gzip'; }
        h['Content-Length'] = body.length;
        res.writeHead(opts.status || 200, h);
        res.end(req.method === 'HEAD' ? undefined : body);
      }).catch(() => fail(res, 500, 'Server error'));
    }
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

/* ------------------------------------------------------------------ GERBANG AKSES & err.html */
function violation(req, res, kind, route, sess) {
  stats.violations++;
  const ip = clientIp(req);
  // dicatat proporsional: tanpa cookie/token; sid hanya 6 karakter pertama sebagai penanda investigasi
  logLine('violations.log', { kind, route: String(route).slice(0, 120), ip, sid: sess ? sess.sid.slice(0, 6) : null, ua: String(req.headers['user-agent'] || '').slice(0, 100) });
  console.warn('[pelanggaran]', kind, route, ip);
  const p = resolveFile('err.html');
  if (!p) return fail(res, 403, 'ANDA MELAKUKAN PELANGGARAN! Akses ditolak.');
  sendFile(req, res, p, { status: 403, noConditional: true, cacheControl: 'no-store' });
}
function sameOriginOk(req) {
  const o = req.headers.origin; if (!o) return true;
  let host; try { host = new URL(o).host.toLowerCase(); } catch { return false; }
  const mine = String(TRUST_PROXY && req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  return host === mine || host === String(req.headers.host || '').toLowerCase() || ALLOWED_ORIGINS.includes(host) || ALLOWED_ORIGINS.includes(o.toLowerCase());
}
function refererKey(req) {
  try {
    const u = new URL(req.headers.referer || ''); const p = u.pathname;
    if (p === '/' || /^\/index\.html$/i.test(p)) return 'main';
    const m = /^\/w\/([a-z0-9]+)$/.exec(p); if (m && BY_SLUG[m[1]]) return BY_SLUG[m[1]];
  } catch { /* tidak ada referer */ }
  return null;
}
function readBody(req, max, cb) {
  let size = 0; const chunks = [];
  req.on('data', (c) => { size += c.length; if (size > max) { req.destroy(); } else chunks.push(c); });
  req.on('end', () => { try { cb(null, JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { cb(e); } });
  req.on('error', (e) => cb(e));
}
// POST /api/travel {to}: satu-satunya penerbit izin pulau. Server hanya tahu: sesi sah + alur perpindahan yang diizinkan (TRANSITIONS).
// CATATAN KEAMANAN: progres cerita (misal "sudah masuk portal") tersimpan di klien; server belum punya data progres sendiri,
// jadi syarat progres belum bisa diverifikasi di sini. Titik perluasannya: fungsi canEnter().
function canEnter(sess, from, to) { return TRANSITIONS[from] && TRANSITIONS[from].includes(to); }
function handleTravel(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'Method not allowed');
  const ip = clientIp(req);
  if (isMobileReq(req)) { stats.mobileBlocked++; return json(res, 403, { ok: false, err: 'mobile' }); }
  if (!sameOriginOk(req)) { stats.travelDenied++; return json(res, 403, { ok: false, err: 'origin' }); }
  if (!rateOk('t:' + ip, 30, 60000)) return json(res, 429, { ok: false, err: 'rate' });
  const sess = readSession(req);
  if (!sess) { stats.travelDenied++; return json(res, 401, { ok: false, err: 'no-session' }); }
  readBody(req, 2048, (err, b) => {
    if (err || !b || typeof b.to !== 'string' || !ISLANDS[b.to]) return json(res, 400, { ok: false, err: 'bad-request' });
    const from = refererKey(req) || 'main';
    if (ENFORCE_ACCESS && !canEnter(sess, from, b.to)) {
      stats.travelDenied++; stats.violations++;
      logLine('violations.log', { kind: 'travel-denied:' + from + '->' + b.to, route: '/api/travel', ip, sid: sess.sid.slice(0, 6) });
      return json(res, 403, { ok: false, err: 'not-allowed' });
    }
    const mask = sess.mask | ISLANDS[b.to].bit;
    stats.travels++;
    json(res, 200, { ok: true, url: ROUTE[b.to] }, { 'Set-Cookie': sessionCookie(req, sess.sid, mask) });
  });
}

function servePage(req, res, key, sess) {
  const p = resolveFile(ISLANDS[key].file);
  if (!p) return fail(res, 404, 'Halaman tidak tersedia');
  const extra = {};
  if (key === 'main') extra['Set-Cookie'] = sessionCookie(req, sess ? sess.sid : newSid(), sess ? sess.mask : 0);
  sendFile(req, res, p, { transform: key === 'main' ? null : injectBase, cacheControl: 'private, no-cache', headers: extra, noConditional: key === 'main' });
}

function handleHttp(req, res) {
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=15552000'); // [audit keamanan] HSTS hanya bila koneksi memang HTTPS
  let pathname;
  try { pathname = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]); } catch { return fail(res, 400, 'Bad request'); }
  if (pathname.includes('\0') || pathname.includes('\\')) return fail(res, 400, 'Bad request');
  const lower = pathname.toLowerCase();

  if (lower === '/healthz') return json(res, 200, { ok: true, rooms: rooms.size, peers: countPeers(), uptime: Math.round(process.uptime()) });
  if (lower === '/api/diag') {
    const ip = clientIp(req), local = ip === '::1' || ip === '127.0.0.1' || ip === '::ffff:127.0.0.1';
    const viaProxy = !!(req.headers['x-forwarded-for'] || req.headers['forwarded'] || req.headers['x-real-ip']); // proxy di host yang sama membuat semua klien tampak 127.0.0.1
    const ok = DIAG_TOKEN ? safeEq(req.headers['x-diag-token'] || '', DIAG_TOKEN) : (local && !TRUST_PROXY && !viaProxy);
    if (!ok) return fail(res, 404, 'Not found');
    return json(res, 200, diag());
  }
  if (lower === '/api/travel') return handleTravel(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }

  const sess = readSession(req);
  // gerbang perangkat: halaman game (utama & pulau lain) tidak pernah dikirim ke HP/tablet — sebelum aset 3D/audio/multiplayer diminta
  const bn0 = lower.split('/').filter(Boolean).pop() || '';
  if ((lower === '/' || lower === '' || /^\/w\/[a-z0-9]+\/?$/.test(lower) || keyOfName(bn0) !== undefined) && isMobileReq(req)) return mobileDenied(req, res);
  if (lower === '/' || lower === '') return servePage(req, res, 'main', sess);
  if (lower === '/err' || lower === '/err.html') { const p = resolveFile('err.html'); return p ? sendFile(req, res, p, { cacheControl: 'no-cache' }) : fail(res, 404, 'Not found'); }

  const m = /^\/w\/([a-z0-9]+)\/?$/.exec(lower);
  if (m) {
    const key = BY_SLUG[m[1]];
    if (!key) return violation(req, res, 'route-guess', pathname, sess);
    if (!ENFORCE_ACCESS || (sess && (sess.mask & ISLANDS[key].bit))) return servePage(req, res, key, sess);
    return violation(req, res, 'island-no-permission:' + key, pathname, sess);
  }

  // nama file internal tidak pernah menjadi alamat halaman
  const bn = lower.split('/').filter(Boolean).pop() || '';
  if (keyOfName(bn) !== undefined) {
    const key = keyOfName(bn);
    if (key === 'main') { res.writeHead(302, { Location: '/', 'Cache-Control': 'no-store' }); return res.end(); }
    if (!ENFORCE_ACCESS || (sess && (sess.mask & ISLANDS[key].bit))) { res.writeHead(302, { Location: ROUTE[key], 'Cache-Control': 'no-store' }); return res.end(); }
    return violation(req, res, 'direct-file:' + key, pathname, sess);
  }
  if (/\.html?$/.test(bn)) return violation(req, res, 'unknown-html', pathname, sess); // tidak ada halaman HTML lain yang dilayani langsung
  if (bn.startsWith('.') || /\.(map|log|env)$/.test(bn) || lower.startsWith('/logs/')) return fail(res, 404, 'Not found');
  const p = resolveFile(pathname);
  if (!p) return /\.[a-z0-9]{1,8}$/i.test(bn) ? fail(res, 404, 'Not found') : violation(req, res, 'unregistered-path', pathname, sess); // path halaman tak terdaftar -> err.html; aset hilang tetap 404
  sendFile(req, res, p);
}

const server = http.createServer((req, res) => { try { handleHttp(req, res); } catch (e) { console.error('[http]', e); fail(res, 500, 'Server error'); } });
server.keepAliveTimeout = 65000;
server.on('clientError', (err, socket) => { try { socket.end('HTTP/1.1 400 Bad Request\r\n\r\n'); } catch { /* abaikan */ } });

/* ------------------------------------------------------------------ MULTIPLAYER */
// rooms: kode -> {code, peers: Map(id -> info), dirty: Set(id), boat: [idSeat0, idSeat1], cars: Map(idx -> id)}
// info: {ws, s, v2, rk, expiry, discAt, lastChatId, lastChatAt}
const ipConns = new Map();
const wss = new WebSocketServer({
  server, maxPayload: 65536, perMessageDeflate: false,
  verifyClient: (info, cb) => {
    if (isMobileReq(info.req)) { stats.mobileBlocked++; stats.closes['reject-mobile'] = (stats.closes['reject-mobile'] || 0) + 1; return cb(false, 403, 'Forbidden'); }
    if (!sameOriginOk(info.req)) { stats.closes['reject-origin'] = (stats.closes['reject-origin'] || 0) + 1; return cb(false, 403, 'Forbidden'); }
    if (ENFORCE_ACCESS && WS_REQUIRE_SESSION && !readSession(info.req)) { stats.closes['reject-nosession'] = (stats.closes['reject-nosession'] || 0) + 1; return cb(false, 401, 'No session'); }
    const ip = clientIp(info.req);
    if ((ipConns.get(ip) || 0) >= MAX_CONN_PER_IP) { stats.closes['reject-ip-limit'] = (stats.closes['reject-ip-limit'] || 0) + 1; return cb(false, 429, 'Too many connections'); }
    cb(true);
  }
});
const OPEN = 1;
let counter = 0;
const num = (v, lo, hi, d) => { v = +v; return Number.isFinite(v) ? (v < lo ? lo : v > hi ? hi : v) : d; };
const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, max) : '';
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const arrN = (v, len) => Array.isArray(v) && v.length >= 1 && v.length <= len ? v.map((x) => num(x, -1e5, 1e5, 0)) : null;

function getRoom(code) {
  let r = rooms.get(code);
  if (!r) { r = { code, peers: new Map(), dirty: new Set(), boat: [null, null], cars: new Map() }; rooms.set(code, r); }
  return r;
}
function sendTo(ws, str) {
  if (!ws || ws.readyState !== OPEN) return;
  if (ws.bufferedAmount > MAX_BUF) {                       // backpressure: klien lambat — buang paket (state penuh akan menyusul), putus jika terus-menerus
    stats.bpDrops++; if (++ws._bp > 300) { stats.bpKills++; try { ws.close(1013, 'Slow consumer'); } catch { /* */ } } return;
  }
  ws._bp = 0;
  try { ws.send(str); } catch { /* socket sedang menutup */ }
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
const seatAlive = (room, id) => { const p = room.peers.get(id); return !!p && (!!p.ws || Date.now() - (p.discAt || 0) < SEAT_GRACE_MS); };
function releaseClaims(room, id) {
  if (room.boat[0] === id) room.boat[0] = null;
  if (room.boat[1] === id) room.boat[1] = null;
  for (const [k, v] of room.cars) if (v === id) room.cars.delete(k);
}
// whitelist + batas nilai. Kunci tak dikenal dibuang. Mengembalikan objek bersih.
function cleanState(m, info, room, id) {
  const o = {}, now = Date.now();
  o.n = str(m.n, 14) || 'Pemain'; o.pid = id;
  o.sh = /^#[0-9a-fA-F]{3,8}$/.test(m.sh) ? m.sh : '#3fa7ff';
  o.gd = str(m.gd, 12); o.x = num(m.x, -3000, 3000, 0); o.z = num(m.z, -3000, 3000, 0); o.y = num(m.y, -200, 1500, 0.12); { const a = num(m.a, -1e6, 1e6, 0); o.a = Math.atan2(Math.sin(a), Math.cos(a)); }
  o.rn = m.rn ? 1 : 0; o.ly = m.ly ? 1 : 0; o.ba = m.ba ? 1 : 0; o.fm = m.fm ? 1 : 0; o.sa = m.sa ? 1 : 0;
  o.ms = Number.isInteger(m.ms) ? num(m.ms, -1, 500, -1) : -1; o.cs = Number.isInteger(m.cs) ? num(m.cs, -1, 500, -1) : -1; o.ic = num(m.ic, 0, 99, 0) | 0;
  o.lv = num(m.lv, 0, 9999, 0) | 0; o.em = num(m.em, 0, 4e12, 0); o.ems = str(m.ems, 8); o.jt = num(m.jt, 0, 4e12, 0);
  o.fl = str(m.fl, 40); o.hd = str(m.hd, 80); o.hl = str(m.hl, 80); o.cc = str(m.cc, 16);
  o.rd = arrN(m.rd, 4); o.rt = arrN(m.rt, 2);
  o.col = Array.isArray(m.col) ? m.col.slice(0, 300).map((x) => num(x, 0, 1e6, 0) | 0) : [];
  // kendaraan: cr=[idx,x,z,ry,seat,v]  bt (kapal)=[seat,x,z,ry,v]
  let cr = arrN(m.cr, 6), bt = arrN(m.bt, 8);
  if (cr && cr.length === 6) { cr[0] = cr[0] | 0; if (cr[0] < 0 || cr[0] > 63) cr = null; } else cr = null;
  if (bt && bt.length >= 5) { bt[0] = bt[0] | 0 ? 1 : 0; } else bt = null;
  // arbitrasi kursi: satu pengemudi per mobil, satu pengemudi & satu penumpang per kapal
  let notify = null;
  if (cr && cr[4] === 0) {
    const holder = room.cars.get(cr[0]);
    if (holder && holder !== id && seatAlive(room, holder)) { stats.seatConflicts++; cr = null; notify = notify || { k: 'cr', s: -1 }; }
    else room.cars.set(cr[0], id);
  }
  for (const [k, v] of room.cars) if (v === id && !(cr && cr[4] === 0 && cr[0] === k)) room.cars.delete(k);
  if (bt && bt[0] === 0) {   // hanya nakhoda yang eksklusif; penumpang boleh banyak
    let seat = bt[0], holder = room.boat[seat];
    if (holder && holder !== id && seatAlive(room, holder)) {
      const other = seat ^ 1, h2 = room.boat[other];
      stats.seatConflicts++;
      seat = other; bt[0] = seat; notify = { k: 'bt', s: seat };
    }
    if (seat === 0) { if (room.boat[seat ^ 1] === id) room.boat[seat ^ 1] = null; room.boat[seat] = id; }
  }
  if (!bt || bt[0] !== 0) { if (room.boat[0] === id) room.boat[0] = null; if (room.boat[1] === id) room.boat[1] = null; }
  o.cr = cr; o.bt = bt;
  // [sinkron tampilan] baju (wd), animasi pintu mobil (dr), jatuh/terguling (tb), makan (ea), senjata (wp), obor (tc), api flamethrower (fx), mobil meledak (wk)
  o.wd = str(m.wd, 1500); o.dr = arrN(m.dr, 10); o.tb = arrN(m.tb, 6); o.ea = num(m.ea, 0, 7, 0) | 0;
  o.wp = /^[a-z0-9_]{0,32}$/.test(m.wp) ? m.wp : ''; o.tc = m.tc ? 1 : 0; o.fx = m.fx ? 1 : 0;
  o.wk = Array.isArray(m.wk) ? m.wk.slice(0, 24).map((x) => x | 0).filter((x) => x >= 0 && x < 64) : [];
  if (Array.isArray(m.pa)) o.pa = m.pa.slice(0, 30).map((x) => str(x, 40));
  if (Array.isArray(m.pays)) o.pays = m.pays.slice(0, 6).filter(isObj).filter((p) => { if (+p.amt > PAY_MAX) { logLine('violations.log', { kind: 'pay-over-cap', route: 'ws:pays', ip: info.ip || null, sid: String(id).slice(0, 8), amt: +p.amt || null }); return false; } return true; }).map((p) => ({ id: str(p.id, 40), to: str(p.to, 80), amt: num(p.amt, 0, PAY_MAX, 0), from: str(p.from, 14), t: num(p.t, 0, 4e12, 0) }));
  // objek sekali-pakai / sinkron: dibatasi ukuran, kunci prototype dibuang
  // [audit keamanan] sanitasi REKURSIF: string dibersihkan (tanpa < > & karakter kontrol, maks 120), kunci prototype dibuang di semua kedalaman, angka non-finit -> 0
  const scrub = (v, d) => {
    if (typeof v === 'string') return v.replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, 120);
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    if (typeof v === 'boolean' || v === null) return v;
    if (d > 4) return undefined;
    if (Array.isArray(v)) return v.map((x) => scrub(x, d + 1));
    if (isObj(v)) { const o2 = {}; for (const k of Object.keys(v)) { if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue; o2[str(k, 40)] = scrub(v[k], d + 1); } return o2; }
    return undefined;
  };
  const lim = (v, max) => { if (!isObj(v)) return undefined; let js; try { js = JSON.stringify(v); } catch { return undefined; } if (js.length > max) return undefined; return scrub(JSON.parse(js), 0); };
  if (isObj(m.chat)) {
    const c = m.chat, same = info.lastChatId === c.id;
    if (!same && now - (info.lastChatAt || 0) < 700) stats.chatDropped++;                  // anti-spam chat: maks ~1 pesan baru / 0,7 dtk
    else { if (!same) { info.lastChatId = c.id; info.lastChatAt = now; } o.chat = { id: str(c.id, 40), from: str(c.from, 14), text: str(c.text, 90) }; }
  }
  const ch = lim(m.chs, 9000); if (ch) o.chs = ch;   // catur multiplayer
  const g = lim(m.gift, 600); if (g) o.gift = g;
  const b = lim(m.billi, 8000); if (b) o.billi = b;
  const bgm = lim(m.bg, 3000); if (bgm) o.bg = bgm;        // billiard multiplayer: kontrol (pairing, tembakan, bidikan, heartbeat)
  const bgs = lim(m.bgS, 9000); if (bgs) o.bgS = bgs;      // billiard multiplayer: keadaan meja/pemain (untuk sinkron & reconnect)
  const r = lim(m.rom, 4000); if (r) o.rom = r;
  return { o, notify };
}

function attach(ws, code, id, v2, rk) {
  const room = getRoom(code);
  let info = room.peers.get(id), resumed = false;
  if (!info) {
    if (room.peers.size >= MAX_PEERS) { stats.rejectedJoin++; ws.close(4002, 'Room penuh'); if (!room.peers.size) rooms.delete(code); return null; }
    let sameIp = 0; for (const p of room.peers.values()) if (p.ip && p.ip === ws._ip) sameIp++;
    if (sameIp >= MAX_PER_IP_ROOM) { stats.rejectedJoin++; stats.closes['reject-ip-room'] = (stats.closes['reject-ip-room'] || 0) + 1; ws.close(4002, 'Room penuh'); if (!room.peers.size) rooms.delete(code); return null; }
    info = { ws: null, ip: ws._ip, s: null, v2: false, rk: crypto.randomBytes(12).toString('base64url'), expiry: null, discAt: 0, lastChatId: '', lastChatAt: 0 };
    room.peers.set(id, info);
  } else {
    // sesi sudah ada: hanya pemilik (yang memegang resume-key) boleh mengambil alih — mencegah pembajakan pid
    if (!rk || !safeEq(rk, info.rk)) { stats.rejectedJoin++; ws.close(4003, 'Session invalid'); return null; }
    resumed = true; stats.resumes++;
  }
  if (info.expiry) { clearTimeout(info.expiry); info.expiry = null; }
  const previous = info.ws;
  info.ws = ws; info.v2 = !!v2; info.discAt = 0;
  ws._room = room; ws._id = id; ws._v2 = !!v2;
  if (previous && previous !== ws && previous.readyState === OPEN) previous.close(4001, 'Session resumed elsewhere');
  stats.joins++;
  sendTo(ws, JSON.stringify({ t: 'w', rk: info.rk, resumed, grace: ROOM_GRACE_MS, st: Date.now() }));
  sendSnapshot(room, id, info);          // pemain yang (re)connect langsung menerima keadaan semua orang
  if (info.s) room.dirty.add(id);        // dan yang lain menerima keadaannya
  return info;
}
function removePeer(room, id, info) {
  if (info.ws || room.peers.get(id) !== info) return;
  if (info.expiry) { clearTimeout(info.expiry); info.expiry = null; }
  releaseClaims(room, id);
  room.peers.delete(id); room.dirty.delete(id);
  const out = JSON.stringify({ t: 'left', id });
  for (const p of room.peers.values()) sendTo(p.ws, out);
  if (!room.peers.size && rooms.get(room.code) === room) rooms.delete(room.code);
}

// Siaran gabungan: sekali per TICK_MS, tiap klien menerima 1 pesan berisi semua pemain lain yang berubah (hanya di room-nya).
function flush() {
  for (const room of rooms.values()) {
    if (!room.dirty.size) continue;
    const pieces = [];
    for (const id of room.dirty) { const p = room.peers.get(id); if (p && p.s) pieces.push({ id, k: JSON.stringify(id), js: JSON.stringify(p.s) }); }
    room.dirty.clear();
    if (!pieces.length) continue;
    for (const [rid, peer] of room.peers) {
      if (!peer.ws || peer.ws.readyState !== OPEN) continue;
      if (peer.v2) {
        const out = []; for (const pc of pieces) if (pc.id !== rid) out.push(pc.k + ':' + pc.js);
        if (out.length) sendTo(peer.ws, '{"t":"b","p":{' + out.join(',') + '}}');
      } else for (const pc of pieces) if (pc.id !== rid) sendTo(peer.ws, '{"t":"p","id":' + pc.k + ',"s":' + pc.js + '}');
    }
  }
}
const tick = setInterval(flush, TICK_MS);

wss.on('connection', (ws, req) => {
  const ip = clientIp(req); ws._ip = ip; ipConns.set(ip, (ipConns.get(ip) || 0) + 1);
  stats.wsOpen++; stats.wsTotal++; if (stats.wsOpen > stats.wsPeak) stats.wsPeak = stats.wsOpen;
  ws.isAlive = true; ws._missed = 0; ws._room = null; ws._id = null; ws._v2 = false; ws._w = 0; ws._n = 0; ws._over = 0; ws._bp = 0; ws._t0 = Date.now();
  if (ws._socket && ws._socket.setNoDelay) ws._socket.setNoDelay(true);
  ws.on('pong', (data) => {
    ws.isAlive = true; ws._missed = 0;
    if (data && data.length === 8) { const rtt = Date.now() - Number(data.readBigUInt64BE(0)); if (rtt >= 0 && rtt < 60000) { ws._rtt = rtt; stats.rttSum += rtt; stats.rttN++; if (rtt > stats.rttMax) stats.rttMax = rtt; } }
  });
  ws.on('error', () => { /* cegah crash karena error socket */ });
  const connectionId = 'p' + (++counter);

  ws.on('message', (raw, isBinary) => {
    ws.isAlive = true; ws._missed = 0; stats.msgIn++;
    if (isBinary) return;
    if (raw.length > MAX_MSG) { stats.msgTooBig++; return; }
    const now = Date.now();
    if (now - ws._w > 1000) { ws._w = now; ws._n = 0; }
    if (++ws._n > MAX_MSG_PER_SEC) { stats.msgRate++; if (++ws._over > 300) ws.close(1008, 'Rate limit'); return; }
    let m; try { m = JSON.parse(raw); } catch { stats.msgBadJson++; return; }
    if (!m || typeof m !== 'object') return;

    if (m.t === 'join') {
      if (ws._room) return;
      const code = String(m.room || 'mytown').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20) || 'mytown';
      const id = typeof m.pid === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(m.pid) ? m.pid : connectionId;
      attach(ws, code, id, m.v === 2, typeof m.rk === 'string' ? m.rk.slice(0, 40) : '');
    } else if (m.t === 'p') {
      if (!ws._room || !isObj(m.s)) return;
      let info = ws._room.peers.get(ws._id);
      if (!info) { info = attach(ws, ws._room.code, ws._id, ws._v2, ''); }          // sempat dihapus (bye/expired) lalu kembali aktif
      else if (info.ws !== ws) return;                                              // socket lama yang sudah digantikan
      if (!info) return;
      let res; try { res = cleanState(m.s, info, ws._room, ws._id); } catch (e) { stats.msgInvalid++; return; }
      info.s = res.o; ws._room.dirty.add(ws._id);
      if (res.notify) sendTo(ws, JSON.stringify({ t: 'seat', k: res.notify.k, s: res.notify.s }));
    } else if (m.t === 'k') {
      sendTo(ws, '{"t":"k","st":' + now + '}');                                      // keepalive: klien tahu koneksinya masih hidup
    } else if (m.t === 'bye') {
      const room = ws._room, info = room && room.peers.get(ws._id);
      if (info && info.ws === ws) { info.ws = null; removePeer(room, ws._id, info); }
    }
  });

  ws.on('close', (code) => {
    stats.wsOpen--; const left = (ipConns.get(ws._ip) || 1) - 1; if (left <= 0) ipConns.delete(ws._ip); else ipConns.set(ws._ip, left);
    const key = String(code || 1005); stats.closes[key] = (stats.closes[key] || 0) + 1;
    if (code !== 1000 && code !== 1001 && code !== 4001) logLine('connections.log', { ev: 'close', code, durSec: Math.round((Date.now() - ws._t0) / 1000), rtt: ws._rtt || null, room: ws._room && ws._room.code, pid: ws._id && String(ws._id).slice(0, 12) });
    const room = ws._room; if (!room || !ws._id) return;
    const id = ws._id, info = room.peers.get(id);
    if (!info || info.ws !== ws) return;
    info.ws = null; info.discAt = Date.now();
    // penutupan sengaja (1000/1001: tab ditutup/refresh) = grace singkat; putus tak wajar (1006 dst) = grace panjang untuk reconnect
    info.expiry = setTimeout(() => removePeer(room, id, info), (code === 1000 || code === 1001) ? 5000 : ROOM_GRACE_MS);
    if (typeof info.expiry.unref === 'function') info.expiry.unref();
  });
});

// Heartbeat: ping tiap 15 dtk; koneksi baru dianggap mati setelah 2 ping berturut-turut tanpa balasan (30–45 dtk) — toleran terhadap jaringan HP.
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState !== OPEN) continue;
    if (ws.isAlive === false) {
      if (++ws._missed >= 4) { stats.pingTimeouts++; logLine('connections.log', { ev: 'ping-timeout', durSec: Math.round((Date.now() - ws._t0) / 1000), rtt: ws._rtt || null, pid: ws._id && String(ws._id).slice(0, 12) }); ws.terminate(); continue; }
    } else ws._missed = 0;
    ws.isAlive = false;
    try { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(Date.now())); ws.ping(b); } catch { /* abaikan */ }
  }
}, 15000);
wss.on('close', () => { clearInterval(heartbeat); clearInterval(tick); });

/* ------------------------------------------------------------------ START / STOP */
server.listen(PORT, '0.0.0.0', () => {
  const port = server.address().port;
  console.log('Game jalan! Buka di komputer ini: http://localhost:' + port);
  for (const list of Object.values(os.networkInterfaces()))
    for (const i of list) if (i.family === 'IPv4' && !i.internal) console.log('Satu WiFi (perangkat teman):   http://' + i.address + ':' + port);
  console.log('Perangkat: ' + (BLOCK_MOBILE ? 'hanya PC/laptop (HP & tablet -> err.html)' : 'HP/tablet DIIZINKAN (BLOCK_MOBILE=0)'));
  console.log('Akses pulau: ' + (ENFORCE_ACCESS ? 'DIPROTEKSI server' : 'TIDAK diproteksi (ENFORCE_ACCESS=0)') + ' · folder public: ' + PUB);
});
function shutdown() {
  console.log('Server berhenti…');
  for (const ws of wss.clients) { try { ws.close(1001, 'Server restart'); } catch { /* abaikan */ } }
  wss.close(); server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('uncaughtException', (e) => { console.error('[server] uncaughtException:', e); logLine('errors.log', { ev: 'uncaughtException', msg: String(e && e.stack || e).slice(0, 800) }); });
process.on('unhandledRejection', (e) => { console.error('[server] unhandledRejection:', e); logLine('errors.log', { ev: 'unhandledRejection', msg: String(e && e.stack || e).slice(0, 800) }); });
