const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const test = require('node:test');
const WebSocket = require('ws');

async function availablePort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolve);
  });
  const { port } = listener.address();
  await new Promise(resolve => listener.close(resolve));
  return port;
}

function openSocket(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.once('open', () => resolve(ws));
    ws.once('error', reject);
  });
}

function messages(ws) {
  const queue = [];
  const waiters = [];
  ws.on('message', data => {
    const message = JSON.parse(data.toString());
    const index = waiters.findIndex(waiter => waiter.match(message));
    if (index >= 0) {
      const [waiter] = waiters.splice(index, 1);
      clearTimeout(waiter.timer);
      waiter.resolve(message);
    } else queue.push(message);
  });
  return {
    next(match, timeout = 1500) {
      const index = queue.findIndex(match);
      if (index >= 0) return Promise.resolve(queue.splice(index, 1)[0]);
      return new Promise((resolve, reject) => {
        const waiter = { match, resolve, reject, timer: null };
        waiter.timer = setTimeout(() => {
          const i = waiters.indexOf(waiter);
          if (i >= 0) waiters.splice(i, 1);
          reject(new Error('Timed out waiting for WebSocket message'));
        }, timeout);
        waiters.push(waiter);
      });
    }
  };
}

function send(ws, message) {
  ws.send(JSON.stringify(message));
}

test('same room and peer identity restore presence after disconnect', async t => {
  const port = await availablePort();
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), ROOM_GRACE_MS: '1500' },
    stdio: 'ignore'
  });
  const url = `ws://127.0.0.1:${port}`;
  let a;
  let b;
  t.after(() => {
    if (a) a.terminate();
    if (b) b.terminate();
    child.kill();
  });

  let ready = false;
  for (let attempt = 0; attempt < 30 && !ready; attempt++) {
    try {
      const probe = await openSocket(url);
      probe.close();
      ready = true;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  assert.equal(ready, true, 'server should accept WebSocket connections');

  a = await openSocket(url);
  const aMessages = messages(a);
  send(a, { t: 'join', room: 'shared-room', pid: 'persistent-peer-a' });
  send(a, { t: 'p', s: { n: 'A', x: 12, z: 34 } });

  b = await openSocket(url);
  const bMessages = messages(b);
  send(b, { t: 'join', room: 'shared-room', pid: 'persistent-peer-b' });
  assert.deepEqual((await bMessages.next(m => m.t === 'p' && m.id === 'persistent-peer-a')).s,
    { n: 'A', x: 12, z: 34 });
  send(b, { t: 'p', s: { n: 'B', x: 5, z: 6 } });
  await aMessages.next(m => m.t === 'p' && m.id === 'persistent-peer-b');

  a.close();
  await new Promise(resolve => a.once('close', resolve));
  a = await openSocket(url);
  const reconnectedMessages = messages(a);
  send(a, { t: 'join', room: 'shared-room', pid: 'persistent-peer-a' });
  assert.deepEqual((await reconnectedMessages.next(m => m.t === 'p' && m.id === 'persistent-peer-b')).s,
    { n: 'B', x: 5, z: 6 });
  assert.deepEqual((await bMessages.next(m => m.t === 'p' && m.id === 'persistent-peer-a')).s,
    { n: 'A', x: 12, z: 34 });

  a.close();
  await new Promise(resolve => a.once('close', resolve));
  await bMessages.next(m => m.t === 'left' && m.id === 'persistent-peer-a', 2500);
  a = await openSocket(url);
  const expiredMessages = messages(a);
  send(a, { t: 'join', room: 'shared-room', pid: 'persistent-peer-a' });
  await expiredMessages.next(m => m.t === 'p' && m.id === 'persistent-peer-b');
  await assert.rejects(
    bMessages.next(m => m.t === 'p' && m.id === 'persistent-peer-a', 200),
    /Timed out/
  );
});
