const assert = require('node:assert/strict');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { test } = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'public', 'index.html');

function reservePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(error => error ? reject(error) : resolve(port));
    });
  });
}

function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => body += chunk);
      response.on('end', () => resolve({ status: response.statusCode, body }));
    }).on('error', reject);
  });
}

function extractFunction(source, name) {
  const signature = new RegExp(`function ${name}\\([^)]*\\)\\s*\\{`).exec(source);
  assert.ok(signature, `expected function ${name}`);
  const open = source.indexOf('{', signature.index);
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let index = open; index < source.length; index++) {
    const character = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = null;
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      quote = character;
      continue;
    }
    if (character === '{') depth++;
    else if (character === '}' && --depth === 0) return source.slice(signature.index, index + 1);
  }
  assert.fail(`function ${name} has no closing brace`);
}

test('embedded game JavaScript parses', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([_, attributes]) => !/(?:^|\s)src\s*=/.test(attributes));
  assert.ok(scripts.length > 0, 'expected at least one inline game script');
  scripts.forEach((script, index) => {
    new vm.Script(script[2], { filename: `public/index.html inline script ${index}` });
  });
});

test('title screen keeps controls out of the intro and provides settings', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.doesNotMatch(html, /Jelajahi kota, pantai, kawasan rumah Jepang/);
  assert.doesNotMatch(html, /WASD jalan\/nyetir • Mouse lihat/);
  assert.match(html, /id="settingsToggle"/);
  assert.match(html, /id="settingsPanel"/);
  assert.match(html, /id="controlsToggle"/);
  assert.match(html, /id="controlsPanel"/);
  assert.match(html, /body:not\(\.playing\) #money[\s\S]*?display:none!important/);
  assert.match(html, /body\.playing #money\{display:block\}/);
});

test('chat stays visible in play and minimap area contains only inventory', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.match(html, /body\.playing #chatBox\{display:flex\}/);
  assert.doesNotMatch(html, /btnChat/);
  const topTools = /<div id="topTools"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  const inventoryTools = /<div id="inventoryTools"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  assert.ok(topTools);
  assert.ok(inventoryTools);
  assert.doesNotMatch(topTools[1], /btnInventory/);
  assert.deepEqual([...inventoryTools[1].matchAll(/<button\b/g)].length, 1);
  assert.match(inventoryTools[1], /id="btnInventory"/);
  assert.match(inventoryTools[1], /<svg/);
});

test('treasure island movement stays on the island and dock', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const bounds = {
    C0: 304,
    HALF: 312,
    BEACH: 38,
    islandFloors: [{ x: 180, z: 940, radius: 27, y: 1.35 }],
    dockFloors: [
      { x: 184, z: 898.5, halfWidth: 5, halfLength: 5.5, y: 0.35, openNorth: true },
      { x: 184, z: 909, halfWidth: 5, halfLength: 5, y: 0.85, slope: 1 / 10, openSouth: true, openNorth: true }
    ],
    clamp: (value, min, max) => Math.min(max, Math.max(min, value))
  };
  const clampWorld = vm.runInNewContext(`(${extractFunction(html, 'clampWorld')})`, bounds);
  const dockedPlayer = { x: 185, z: 906 };
  assert.equal(clampWorld(dockedPlayer), false);
  assert.equal(dockedPlayer.x, 185);
  assert.equal(dockedPlayer.z, 906);

  const shoreStep = { x: 180, z: 912.8 };
  assert.equal(clampWorld(shoreStep), false);
  assert.equal(shoreStep.z, 912.8);

  const islandPath = { x: 185, z: 906 };
  for (let step = 0; step <= 201; step++) {
    islandPath.z = 906 + step * 0.2;
    assert.equal(clampWorld(islandPath), false);
  }
  assert.ok(islandPath.z > 946);

  const islandEdge = { x: 152.8, z: 940 };
  assert.equal(clampWorld(islandEdge), true);
  assert.ok(Math.hypot(islandEdge.x - 180, islandEdge.z - 940) <= 26.56);

  const landing = vm.runInNewContext(`(${extractFunction(html, 'treasureLandingPosition')})`, {
    TREASURE_DOCK: { x: 184, z: 903 }
  })();
  assert.ok(Math.hypot(landing.x - 190, landing.z - 903) < 6.5);
  const nearChest = vm.runInNewContext(`(${extractFunction(html, 'nearTreasureChest')})`, {
    TREASURE_ISLAND: { x: 180, z: 940 }
  });
  assert.equal(nearChest(landing.x, landing.z), false);
  assert.equal(nearChest(185, 946), true);
});

test('mission reward logic remains while repeated mission banner is removed', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const pass = extractFunction(html, 'pass');
  assert.match(pass, /money\+=1000000/);
  assert.doesNotMatch(pass, /banner\(/);
});

test('road billboards render on both faces and avoid broad blocking colliders', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const billboard = extractFunction(html, 'addBillboard');
  assert.match(billboard, /const rear=panel\.clone\(\)/);
  assert.match(billboard, /rear\.rotation\.y=Math\.PI/);
  assert.match(billboard, /addWallCollider\(x\+px\*cos,z-px\*sin/);
  assert.doesNotMatch(billboard, /addWallCollider\(x,z,15\.4,1\.1,12/);
});

test('benches and dining chairs use the shared E seating registry', () => {
  const html = fs.readFileSync(htmlPath, 'utf8');
  assert.match(html, /function bench\(x,z,r=0\)[\s\S]*?registerFreeSeat/);
  assert.match(html, /registerFreeSeat\(cx\+sx,FZ\+tz/);
  assert.match(html, /function enterFreeSeat\(seat\)/);
  assert.match(html, /if\(pl\.chairSeat\)\{leaveActivity\(\);return\}/);
});

test('server delivers the MyTown game from the root URL', async t => {
  const port = await reservePort();
  const child = spawn(process.execPath, [path.join(root, 'server.js')], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore'
  });
  t.after(() => {
    if (child.exitCode === null && !child.killed) child.kill();
  });

  let response;
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      response = await get(`http://127.0.0.1:${port}/`);
      break;
    } catch (error) {
      if (error.code !== 'ECONNREFUSED') throw error;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  assert.ok(response, 'server did not become ready');
  assert.equal(response.status, 200);
  assert.match(response.body, /<title>MyTown<\/title>/);
  assert.match(response.body, /MISI MYTOWN/);
});
