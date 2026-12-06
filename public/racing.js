/* MyTown International Circuit */
(function () {
  'use strict';

  // Area sirkuit kompak: batas organik (poligon) yang membungkus lintasan + stadion dengan tepi hijau secukupnya.
  // POLIGON & GATE_Z IDENTIK dengan RACE_AREA_POLY di Index.html (dipakai minimap & peta besar) - ubah keduanya bersamaan.
  const AREA_POLY = [[1729.0,-678.2],[1713.5,-682.3],[1698.9,-688.9],[1685.3,-697.3],[1672.4,-706.9],[1659.3,-716.1],[1646.1,-725.2],[1634.3,-736.1],[1624.4,-748.6],[1616.2,-762.4],[1609.5,-777.0],[1601.1,-790.2],[1586.1,-795.7],[1570.3,-798.6],[1554.5,-800.9],[1538.5,-802.7],[1522.6,-802.2],[1514.7,-788.8],[1507.3,-774.6],[1497.3,-762.1],[1485.8,-750.9],[1474.6,-739.5],[1461.0,-731.1],[1445.7,-726.3],[1429.7,-725.4],[1414.0,-728.1],[1399.3,-734.5],[1386.3,-743.9],[1375.2,-755.4],[1366.2,-768.7],[1359.5,-783.2],[1354.6,-798.5],[1351.3,-814.2],[1349.3,-830.1],[1348.4,-846.1],[1348.4,-862.1],[1349.4,-878.1],[1350.7,-894.1],[1352.5,-910.0],[1354.8,-925.9],[1356.8,-941.8],[1358.8,-957.7],[1360.8,-973.6],[1362.5,-989.5],[1364.1,-1005.5],[1365.8,-1021.4],[1367.3,-1037.4],[1369.3,-1053.3],[1371.5,-1069.2],[1374.6,-1084.9],[1378.7,-1100.4],[1383.5,-1115.7],[1388.2,-1131.0],[1392.9,-1146.4],[1398.0,-1161.6],[1403.6,-1176.6],[1410.0,-1191.3],[1417.5,-1205.5],[1426.2,-1219.0],[1436.1,-1231.5],[1447.4,-1242.9],[1460.0,-1252.8],[1473.8,-1261.0],[1488.5,-1267.4],[1503.8,-1272.0],[1519.5,-1275.5],[1535.3,-1278.4],[1551.1,-1281.0],[1567.0,-1283.3],[1582.9,-1285.1],[1598.8,-1286.5],[1614.8,-1287.7],[1630.8,-1288.8],[1646.8,-1289.8],[1662.8,-1290.4],[1678.8,-1290.4],[1694.7,-1291.6],[1710.7,-1292.6],[1726.7,-1292.7],[1742.7,-1293.0],[1758.6,-1294.1],[1774.6,-1294.0],[1790.6,-1293.7],[1806.6,-1294.3],[1822.6,-1293.7],[1838.5,-1292.8],[1854.5,-1292.7],[1870.4,-1291.4],[1886.3,-1289.6],[1902.3,-1288.8],[1918.2,-1286.9],[1934.0,-1284.4],[1949.8,-1282.2],[1965.7,-1280.2],[1981.4,-1277.4],[1997.2,-1274.5],[2012.9,-1271.6],[2028.6,-1268.5],[2044.3,-1265.4],[2059.8,-1261.2],[2075.1,-1256.5],[2090.7,-1252.5],[2106.4,-1249.3],[2122.2,-1246.6],[2137.9,-1243.3],[2153.2,-1238.6],[2167.8,-1232.0],[2181.4,-1223.5],[2193.8,-1213.4],[2204.9,-1201.8],[2214.7,-1189.1],[2223.3,-1175.6],[2230.9,-1161.5],[2237.8,-1147.0],[2243.9,-1132.2],[2249.5,-1117.1],[2254.2,-1101.8],[2257.9,-1086.2],[2260.9,-1070.4],[2263.1,-1054.6],[2264.5,-1038.6],[2265.3,-1022.6],[2265.5,-1006.5],[2265.1,-990.5],[2264.2,-974.5],[2262.6,-958.5],[2260.2,-942.7],[2256.8,-927.0],[2252.5,-911.6],[2246.6,-896.6],[2239.9,-882.1],[2233.0,-867.6],[2226.3,-853.0],[2219.9,-838.3],[2212.8,-824.0],[2204.3,-810.3],[2194.5,-797.6],[2183.4,-786.1],[2171.1,-775.8],[2157.7,-767.0],[2143.3,-759.9],[2128.2,-754.7],[2112.5,-751.3],[2096.6,-749.7],[2080.6,-749.8],[2064.6,-751.3],[2048.8,-754.3],[2033.2,-757.9],[2017.7,-761.8],[2002.3,-766.3],[1987.2,-771.9],[1972.9,-779.0],[1959.6,-788.0],[1948.3,-799.3],[1939.3,-812.6],[1932.3,-827.0],[1924.7,-841.1],[1909.5,-845.1],[1893.8,-848.4],[1879.4,-846.5],[1871.8,-832.4],[1866.6,-817.2],[1862.2,-801.8],[1857.3,-786.6],[1851.9,-771.4],[1845.7,-756.7],[1839.3,-742.0],[1831.7,-727.9],[1823.2,-714.3],[1825.9,-698.8],[1825.9,-682.9],[1823,-664],[1820,-648],[1740,-648],[1737,-664]];
  const GATE_Z = -648;
  const AREA = AREA_POLY.reduce((b, p) => ({ x0: Math.min(b.x0, p[0]), x1: Math.max(b.x1, p[0]), z0: Math.min(b.z0, p[1]), z1: Math.max(b.z1, p[1]) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
  const LINK = { x0: 1000, x1: 1780, z0: -304, z1: -264 };
  const LINK2 = { x0: 1760, x1: 1800, z0: GATE_Z, z1: -264 };   // jalan akses ke utara menuju gerbang baru
  // Dek jembatan akses: di ujung barat setara tinggi daratan pulau, turun landai ke level jembatan (RAMP_X0..RAMP_X1)
  const RAMP_X0 = 1000, RAMP_X1 = 1192;
  let linkY0 = .12;
  const linkY = x => {
    const t = Math.max(0, Math.min(1, (x - RAMP_X0) / (RAMP_X1 - RAMP_X0))), k = t * t * (3 - 2 * t);
    return .12 + (linkY0 - .12) * (1 - k);
  };
  const linkOff = x => linkY(x) - .12;
  const START = [1430, -790];
  const CONTROL = [
    START, [1430, -1080], [1480, -1190], [1570, -1230], [2040, -1230],
    [2140, -1190], [2200, -1100], [2200, -930], [2160, -850],
    [2070, -810], [1990, -825], [1940, -880], [1880, -900],
    [1830, -850], [1800, -790], [1740, -745], [1680, -760],
    [1640, -820], [1570, -850], [1500, -830], [1460, -800]
  ];
  const STADIUM = { x0: 1660, x1: 1900, z0: -1120, z1: -940 };
  const VIP_DECK_Y = 28;
  const TICKET_PRICE = 25000;
  const ENTRY_PRICE = 50000;
  const LAPS = 6;
  const CP_RADIUS = 24;
  const $ = id => document.getElementById(id);
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);
  const fmt = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  const race = {
    built: false, visitPaid: false, inStadium: false, active: false, entryState: null,
    result: null, invite: null, token: null, mode: 'ai', countdown: 0,
    elapsed: 0, lastNet: 0, finishWait: 0, checkpoints: [], walls: [],
    barriers: [], bridgeWalls: [], boundaries: [], samples: [], elevations: [], spectators: [],
    player: null, ai: [], friend: null,
    billboard: null, boardContext: null, hud: null, panel: null, exitButton: null,
    lastBoard: 0, savedVehicle: null, hostPeer: null,     acceptedTo: null, peerCancelled: false,
    colliderGrid: new Map()
  };

  function material(color, options) {
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .82 }, options || {}));
  }

  function addBox(group, x, y, z, w, h, d, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  function segment(a, b, radius, y0, height, kind) {
    return { ax: a[0], az: a[1], bx: b[0], bz: b[1], radius, y0, height, kind };
  }

  function elevationAt(t) {
    const profile = [[0, 0], [.12, 0], [.25, 4], [.38, 4], [.5, 0], [.65, 0], [.78, 2.4], [.9, 0], [1, 0]];
    for (let i = 1; i < profile.length; i++) {
      if (t <= profile[i][0]) {
        const [t0, y0] = profile[i - 1], [t1, y1] = profile[i];
        const f = (t - t0) / (t1 - t0);
        return y0 + (y1 - y0) * f;
      }
    }
    return 0;
  }

  function makeHud() {
    const node = document.createElement('div');
    node.id = 'intlRaceHud';
    node.style.cssText = 'display:none;position:fixed;left:50%;top:calc(44px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:12;padding:10px 14px;min-width:260px;max-width:90vw;border:1px solid #ffd23f99;border-radius:12px;background:#08121ee8;color:#fff;text-align:center;font:700 13px/1.5 Arial,sans-serif;pointer-events:none;white-space:pre-line';
    document.body.appendChild(node);
    race.hud = node;
    const exit = document.createElement('button');
    exit.id = 'intlExitButton';
    exit.type = 'button';
    exit.textContent = 'Keluar Stadion';
    exit.style.cssText = 'display:none;position:fixed;top:calc(40px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:13;padding:8px 13px;border:1px solid #ffd23f99;border-radius:999px;background:#091522e8;color:#fff;font:700 12px Arial,sans-serif;box-shadow:0 4px 14px #0008;cursor:pointer;pointer-events:auto';
    exit.addEventListener('click', confirmLeaveStadium);
    document.body.appendChild(exit);
    race.exitButton = exit;
  }

  function makePanel() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'display:none;position:fixed;inset:0;z-index:30;background:#03070de8;align-items:center;justify-content:center;padding:18px;font:14px Arial,sans-serif';
    const btn = (mode, label, extra) => '<button data-mode="' + mode + '" class="menuOption"' + (extra || '') + '>' + label + '</button>';
    overlay.innerHTML = '<div style="width:min(420px,94vw);max-height:92vh;overflow:auto;padding:22px;border:1px solid #d6b66f88;border-radius:16px;background:linear-gradient(145deg,#182333,#090e17);box-shadow:0 20px 60px #000b;text-align:center"><div style="color:#d6b66f;font-weight:bold;letter-spacing:.18em">MYTOWN GRAND PRIX</div><h2 data-race-title style="margin:9px 0">Pendaftaran balapan</h2><p data-race-copy style="color:#d8e2ee;line-height:1.55"></p>' +
      '<div data-sec="gate" style="display:none;gap:8px">' + btn('gate-ai', 'BERTANDING MELAWAN AI') + btn('gate-multi', 'MULTIPLAYER (UNDANG PEMAIN)') + btn('gate-watch', 'MENONTON') + btn('cancel', 'BATAL') + '</div>' +
      '<div data-sec="race" style="display:none;gap:8px">' + btn('ai', 'BERTANDING MELAWAN 5 AI') + btn('friend', 'MULTIPLAYER (UNDANG PEMAIN)') + btn('cancel', 'BATAL') + btn('leave', 'KELUAR STADION', ' style="border-color:#a85b5b;color:#ffd6d6"') + '</div>' +
      '<div data-sec="peers" style="display:none;gap:8px"><div data-peer-list style="display:grid;gap:8px"></div>' + btn('peers-back', 'KEMBALI') + '</div>' +
      '<div data-sec="invite" style="display:none;gap:8px">' + btn('accept', 'TERIMA UNDANGAN') + btn('decline', 'TOLAK') + '</div>' +
      '<div data-sec="exit" style="display:none;gap:8px">' + btn('exit-confirm', 'KELUAR STADION') + btn('exit-cancel', 'TETAP DI STADION') + '</div></div>';
    overlay.addEventListener('click', e => {
      const button = e.target.closest('button[data-mode]');
      if (!button) return;
      const mode = button.dataset.mode;
      if (mode === 'cancel') closePanel();
      else if (mode === 'gate-ai') gateRace('ai');
      else if (mode === 'gate-multi') gateRace('friend');
      else if (mode === 'gate-watch') gateWatch();
      else if (mode === 'ai') startRegisteredRace('ai');
      else if (mode === 'friend') showPeerPanel();
      else if (mode === 'invite') inviteFriend(button.dataset.pid);
      else if (mode === 'peers-back') { if (race.inStadium) registrationMenu(); else showGatePanel(); }
      else if (mode === 'leave') { closePanel(); confirmLeaveStadium(); }
      else if (mode === 'accept') acceptFriendInvite();
      else if (mode === 'decline') declineFriendInvite();
      else if (mode === 'exit-confirm') leaveStadium();
      else if (mode === 'exit-cancel') closePanel();
    });
    document.addEventListener('keydown', e => {
      if (overlay.style.display !== 'flex' || e.code !== 'Escape') return;
      if (race.invite && race.invite.incoming) declineFriendInvite();
      else closePanel();
      e.stopPropagation();
      e.preventDefault();
    }, true);
    document.body.appendChild(overlay);
    race.panel = overlay;
  }

  function closePanel() {
    race.panel.style.display = 'none';
  }

  function showSection(sec, title, copy) {
    race.panel.querySelector('[data-race-title]').textContent = title;
    race.panel.querySelector('[data-race-copy]').textContent = copy;
    race.panel.querySelectorAll('[data-sec]').forEach(n => { n.style.display = n.dataset.sec === sec ? 'grid' : 'none'; });
    race.panel.style.display = 'flex';
  }

  function showPanel(copy) { showSection('race', 'Pendaftaran balapan', copy); }
  function showInvitePanel(copy) { showSection('invite', 'Undangan balapan', copy); }
  function showExitPanel() {
    showSection('exit', 'Keluar Stadion?', 'Kamu akan kembali ke dekat lokasi masuk. Kendaraan tetap di tempatnya.');
  }

  // Menu di pintu gerbang (sebelum masuk stadion)
  function showGatePanel() {
    showSection('gate', 'Gerbang Grand Prix',
      'Pilih keperluanmu. Tiket masuk ' + fmt(TICKET_PRICE) + '; balapan menambah biaya pendaftaran ' + fmt(ENTRY_PRICE) +
      '. Penonton hanya membayar tiket.');
  }

  // Daftar pemain online untuk diundang balapan
  function showPeerPanel() {
    const peers = peersForRace();
    const list = race.panel.querySelector('[data-peer-list]');
    list.innerHTML = '';
    for (const p of peers) {
      const b = document.createElement('button');
      b.className = 'menuOption';
      b.dataset.mode = 'invite';
      b.dataset.pid = p.presence.pid;
      b.textContent = 'UNDANG ' + String(p.presence.n || 'PEMAIN').toUpperCase();
      list.appendChild(b);
    }
    showSection('peers', 'Undang pemain',
      peers.length ? 'Pilih pemain yang sedang online. Undangan berlaku 45 detik dan pemain itu harus sudah berada di dalam stadion.'
                   : 'Belum ada pemain lain yang online di room ini. Coba lagi saat ada pemain yang sedang mabar.');
  }

  function buildTrack() {
    const curve = new THREE.CatmullRomCurve3(CONTROL.map(p => vec(p[0], .16, p[1])), true, 'centripetal');
    race.curve = curve;
    const count = 220;
    const roadVertices = [];
    const roadIndices = [];
    const stripeLeftVertices = [], stripeRightVertices = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const p = curve.getPointAt(t);
      const elevation = elevationAt(t);
      const tangent = curve.getTangentAt(t);
      const nx = tangent.z, nz = -tangent.x;
      const left = [p.x + nx * 20, .17 + elevation, p.z + nz * 20];
      const right = [p.x - nx * 20, .17 + elevation, p.z - nz * 20];
      roadVertices.push(...left, ...right);
      stripeLeftVertices.push(p.x + nx * 16.8, .19 + elevation, p.z + nz * 16.8);
      stripeRightVertices.push(p.x - nx * 16.8, .19 + elevation, p.z - nz * 16.8);
      if (i < count) {
        const k = i * 2;
        roadIndices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
      if (i < count) {
        race.samples.push([p.x, p.z]);
        race.elevations.push(elevation);
      }
    }

    const roadGeometry = new THREE.BufferGeometry();
    roadGeometry.setAttribute('position', new THREE.Float32BufferAttribute(roadVertices, 3));
    roadGeometry.setIndex(roadIndices);
    roadGeometry.computeVertexNormals();
    const road = new THREE.Mesh(roadGeometry, material('#343a40', { side: THREE.DoubleSide, roughness: .95 }));
    road.receiveShadow = true;
    S.add(road);

    for (const positions of [stripeLeftVertices, stripeRightVertices]) {
      const stripeGeometry = new THREE.BufferGeometry();
      stripeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      S.add(new THREE.Line(stripeGeometry, new THREE.LineBasicMaterial({ color: 0xf3eee1 })));
    }

    const barrierGeometry = new THREE.BoxGeometry(1, 1, 1);
    const barrierMaterial = material('#e9e4d8', { metalness: .14 });
    const railMaterial = material('#d83d35', { metalness: .12 });
    const barrierCount = count * 2;
    const rails = new THREE.InstancedMesh(barrierGeometry, railMaterial, barrierCount);
    const railsLight = new THREE.InstancedMesh(barrierGeometry, barrierMaterial, barrierCount);
    const dummy = new THREE.Object3D();
    let railIndex = 0, lightIndex = 0;
    for (let i = 0; i < count; i++) {
      const a = race.samples[i], b = race.samples[(i + 1) % count];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
      const nx = dz / len, nz = -dx / len, angle = Math.atan2(-dz, dx);
      for (const side of [-1, 1]) {
        const edgeA = [a[0] + nx * 23 * side, a[1] + nz * 23 * side];
        const edgeB = [b[0] + nx * 23 * side, b[1] + nz * 23 * side];
        const edgeElevation = (race.elevations[i] + race.elevations[(i + 1) % count]) / 2;
        race.barriers.push(segment(edgeA, edgeB, 1.2, edgeElevation, 3.2, 'track'));
        dummy.position.set((edgeA[0] + edgeB[0]) / 2, 1.55 + edgeElevation, (edgeA[1] + edgeB[1]) / 2);
        dummy.rotation.set(0, angle, 0);
        dummy.scale.set(len + .8, 2.5, 1.5);
        dummy.updateMatrix();
        if (i % 2) railsLight.setMatrixAt(lightIndex++, dummy.matrix);
        else rails.setMatrixAt(railIndex++, dummy.matrix);
      }
    }
    rails.count = railIndex;
    railsLight.count = lightIndex;
    S.add(rails, railsLight);

    const shape = new THREE.Shape(AREA_POLY.map(p => new THREE.Vector2(p[0], -p[1])));
    const grassTex = (() => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256;
      const c = cv.getContext('2d');
      c.fillStyle = '#6f8f52'; c.fillRect(0, 0, 256, 128);
      c.fillStyle = '#5d7d44'; c.fillRect(0, 128, 256, 128);
      for (let i = 0; i < 1400; i++) {
        c.fillStyle = Math.random() > .5 ? 'rgba(255,255,220,.05)' : 'rgba(0,30,0,.07)';
        c.fillRect(Math.random() * 256, Math.random() * 256, 2, 3);
      }
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1 / 40, 1 / 40);
      return t;
    })();
    const arena = new THREE.Mesh(new THREE.ShapeGeometry(shape), material('#ffffff', { map: grassTex }));
    arena.rotation.x = -Math.PI / 2;
    arena.position.set(0, .02, 0);
    arena.receiveShadow = true;
    S.add(arena);
    const roadMat = material('#30363b');
    {
      const zc = (LINK.z0 + LINK.z1) / 2, pts = [];
      for (let x = LINK.x0; x < RAMP_X1; x += 12) pts.push(x);
      pts.push(RAMP_X1, LINK.x1);
      for (let i = 1; i < pts.length; i++) {
        const xa = pts[i - 1], xb = pts[i], ya = linkY(xa), yb = linkY(xb);
        const g = new THREE.PlaneGeometry(Math.hypot(xb - xa, yb - ya) + .05, LINK.z1 - LINK.z0); g.rotateX(-Math.PI / 2);
        const seg = new THREE.Mesh(g, roadMat);
        seg.rotation.z = Math.atan2(yb - ya, xb - xa);
        seg.position.set((xa + xb) / 2, (ya + yb) / 2 - .12 + .035, zc);
        seg.receiveShadow = true;
        S.add(seg);
      }
    }
    for (const L of [LINK2]) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(L.x1 - L.x0, L.z1 - L.z0), roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set((L.x0 + L.x1) / 2, .035, (L.z0 + L.z1) / 2);
      road.receiveShadow = true;
      S.add(road);
    }
    for (let i = 0; i < 10; i++) {
      const p = curve.getPointAt(i / 10);
      const marker = new THREE.Mesh(new THREE.TorusGeometry(2.4, .16, 6, 18), material(i === 0 ? '#ffd23f' : '#53d9ff', { emissive: i === 0 ? '#8b6400' : '#03475b', emissiveIntensity: .8 }));
      marker.rotation.x = Math.PI / 2;
      marker.position.set(p.x, .28 + elevationAt(i / 10), p.z);
      marker.userData.checkpoint = i;
      S.add(marker);
      race.checkpoints.push({ x: p.x, z: p.z, mesh: marker });
    }
    const line = new THREE.Mesh(new THREE.BoxGeometry(.8, .04, 42), material('#fff4d6', { emissive: '#665000', emissiveIntensity: .4 }));
    line.position.set(START[0], .24, START[1]);
    line.rotation.y = Math.PI / 2;
    S.add(line);

    const startGroup = new THREE.Group();
    startGroup.position.set(START[0], 0, START[1]);
    const startMat = material('#d6b66f', { metalness: .38 });
    for (const z of [-21, 21]) addBox(startGroup, 0, 5, z, .8, 10, .8, startMat);
    addBox(startGroup, 0, 10, 0, .8, 1, 42, startMat);
    const bulbs = [];
    for (let i = 0; i < 5; i++) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.8, 10, 8), material('#262626', { emissive: '#260000', emissiveIntensity: .3 }));
      bulb.position.set(.5, 8.8, -4 + i * 2);
      startGroup.add(bulb);
      bulbs.push(bulb);
    }
    S.add(startGroup);
    race.startBulbs = bulbs;
  }

  function addWall(a, b, height, thickness, color) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, thickness), material(color || '#bfc6c9'));
    mesh.position.set((a[0] + b[0]) / 2, height / 2, (a[1] + b[1]) / 2);
    mesh.rotation.y = Math.atan2(-dz, dx);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    S.add(mesh);
    race.walls.push(segment(a, b, thickness / 2, 0, height, 'stadium'));
  }

  function addRectWalls(x0, x1, z0, z1, height, gaps) {
    const door = gaps || {};
    const splitWall = (a, b, key) => {
      const gap = door[key];
      if (!gap) return addWall(a, b, height, 1.4);
      if (key === 'south' || key === 'north') {
        const z = a[1], left = Math.min(a[0], b[0]), right = Math.max(a[0], b[0]);
        if (gap[0] > left) addWall([left, z], [gap[0], z], height, 1.4);
        if (gap[1] < right) addWall([gap[1], z], [right, z], height, 1.4);
      } else {
        const x = a[0], low = Math.min(a[1], b[1]), high = Math.max(a[1], b[1]);
        if (gap[0] > low) addWall([x, low], [x, gap[0]], height, 1.4);
        if (gap[1] < high) addWall([x, gap[1]], [x, high], height, 1.4);
      }
    };
    splitWall([x0, z0], [x1, z0], 'north');
    splitWall([x0, z1], [x1, z1], 'south');
    splitWall([x0, z0], [x0, z1], 'west');
    splitWall([x1, z0], [x1, z1], 'east');
  }

  function buildStadium() {
    const g = new THREE.Group();
    S.add(g);
    const concrete = material('#aab0b3'), dark = material('#29323b');
    const glass = material('#76c8e8', { transparent: true, opacity: .46, metalness: .18, roughness: .16, side: THREE.DoubleSide, emissive: '#105269', emissiveIntensity: .35 });
    const gold = material('#d6b66f', { metalness: .28 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(242, .24, 182), material('#737b7f'));
    floor.position.set(1780, .11, -1030);
    floor.receiveShadow = true;
    g.add(floor);
    addWall([STADIUM.x0, STADIUM.z0], [STADIUM.x1, STADIUM.z0], 1.5, 1.4);
    addWall([STADIUM.x0, STADIUM.z0], [STADIUM.x0, STADIUM.z1], 1.5, 1.4);
    addWall([STADIUM.x1, STADIUM.z0], [STADIUM.x1, STADIUM.z1], 1.5, 1.4);
    const addGlassWall = (a, b, baseY = 1.6, height = 8) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(length, height, .35), glass);
      panel.position.set((a[0] + b[0]) / 2, baseY + height / 2, (a[1] + b[1]) / 2);
      panel.rotation.y = Math.atan2(-dz, dx);
      panel.castShadow = true;
      panel.receiveShadow = true;
      g.add(panel);
      race.walls.push(segment(a, b, .2, 0, baseY + height, 'stadium-glass'));
    };
    addGlassWall([1660, -1120], [1900, -1120]);
    addGlassWall([1660, -940], [1770, -940], 0, 9.6);
    addGlassWall([1790, -940], [1900, -940], 0, 9.6);
    addGlassWall([1660, -1120], [1660, -940]);
    addGlassWall([1900, -1120], [1900, -940]);
    for (const x of [1770, 1790]) {
      addBox(g, x, 3, -940, .8, 6, .9, gold);
      race.walls.push(segment([x, -940.5], [x, -939.5], .45, 0, 6, 'stadium-entry'));
      const entryLight = new THREE.PointLight(0xffd278, 1.5, 24);
      entryLight.position.set(x, 4.5, -942);
      g.add(entryLight);
      if (typeof LB !== 'undefined' && LB.L) LB.L.push(entryLight);
    }
    addBox(g, 1780, 6.35, -940, 20.8, .7, .9, gold);

    addBox(g, 1780, 3.4, -1110, 205, .8, 18, dark);
    const rowCount = 15, seatsPerWing = 64, chairCount = rowCount * seatsPerWing * 2;
    const cushions = new THREE.InstancedMesh(new THREE.BoxGeometry(.72, .18, .8), material('#c7433a'), chairCount);
    const backs = new THREE.InstancedMesh(new THREE.BoxGeometry(.72, .76, .16), material('#d7473c'), chairCount);
    const supports = new THREE.InstancedMesh(new THREE.BoxGeometry(.08, .55, .1), material('#aeb8bf'), chairCount * 2);
    const standPosts = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), concrete, rowCount * 4);
    const seatTransform = new THREE.Object3D(), seatRecords = [];
    const wings = [[1680, 1774], [1786, 1880]];
    let seatIndex = 0, supportIndex = 0, postIndex = 0;
    for (let row = 0; row < rowCount; row++) {
      const z = -970 - row * 2.2, top = .48 + row * .82;
      for (const [x0, x1] of wings.concat([[1774, 1786]])) {
        const tread = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .42, 2.2), concrete);
        tread.position.set((x0 + x1) / 2, top - .21, z);
        tread.receiveShadow = true;
        g.add(tread);
        WALKSURF.push({ x0: x0 + .1, x1: x1 - .1, z0: z - 1.1, z1: z + 1.1, y: top });
      }
      for (const x of [1680.8, 1773.2, 1786.8, 1879.2]) {
        seatTransform.position.set(x, top / 2, z);
        seatTransform.scale.set(1.1, top, 1.1);
        seatTransform.rotation.set(0, 0, 0);
        seatTransform.updateMatrix();
        standPosts.setMatrixAt(postIndex++, seatTransform.matrix);
      }
      for (const [x0] of wings) for (let col = 0; col < seatsPerWing; col++) {
        const x = x0 + 2.6 + col * 1.28 + Math.floor(col / 16) * 2.2;
        seatTransform.position.set(x, top + .64, z);
        seatTransform.rotation.set(0, 0, 0);
        seatTransform.scale.setScalar(1);
        seatTransform.updateMatrix();
        cushions.setMatrixAt(seatIndex, seatTransform.matrix);
        seatTransform.position.set(x, top + 1.08, z - .31);
        seatTransform.updateMatrix();
        backs.setMatrixAt(seatIndex, seatTransform.matrix);
        for (const side of [-.25, .25]) {
          seatTransform.position.set(x + side, top + .275, z - .06);
          seatTransform.rotation.set(0, 0, 0);
          seatTransform.updateMatrix();
          supports.setMatrixAt(supportIndex++, seatTransform.matrix);
        }
        const sitPoint = registerFreeSeat(x, z, top + .82, 0, 'stadium', top);
        seatRecords.push({ seat: sitPoint, x, z, top });
        race.walls.push(segment([x - .36, z + .4], [x + .36, z + .4], .08, top + .54, .2, 'stadium-seat'));
        race.walls.push(segment([x - .36, z - .31], [x + .36, z - .31], .08, top + .68, .76, 'stadium-seat'));
        seatIndex++;
      }
    }
    cushions.count = backs.count = seatIndex;
    supports.count = supportIndex;
    standPosts.count = postIndex;
    cushions.castShadow = backs.castShadow = supports.castShadow = false;
    standPosts.castShadow = true;
    cushions.receiveShadow = backs.receiveShadow = supports.receiveShadow = true;
    standPosts.receiveShadow = true;
    g.add(cushions, backs, supports, standPosts);

    const addVipWall = (a, b, height, thickness, mat) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(length, height, thickness), mat);
      wall.position.set((a[0] + b[0]) / 2, VIP_DECK_Y + height / 2, (a[1] + b[1]) / 2);
      wall.rotation.y = Math.atan2(-dz, dx);
      wall.castShadow = wall.receiveShadow = true;
      g.add(wall);
      race.walls.push(segment(a, b, thickness / 2, VIP_DECK_Y, height, 'stadium-vip'));
    };
    const addVipGlass = (a, b) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(length, 4.6, .3), glass);
      panel.position.set((a[0] + b[0]) / 2, VIP_DECK_Y + 3.2, (a[1] + b[1]) / 2);
      panel.rotation.y = Math.atan2(-dz, dx);
      panel.castShadow = false; panel.receiveShadow = false;
      g.add(panel);
      race.walls.push(segment(a, b, .18, VIP_DECK_Y + .9, 4.6, 'stadium-vip-glass'));
    };
    const vipFloor = new THREE.Mesh(new THREE.BoxGeometry(78, .24, 85), material('#4c5358'));
    vipFloor.position.set(1851, VIP_DECK_Y - .12, -1057.5);
    vipFloor.receiveShadow = true;
    g.add(vipFloor);
    WALKSURF.push({ x0: 1812.1, x1: 1890, z0: -1100, z1: -1015, y: VIP_DECK_Y });
    for (const x of [1814, 1888]) for (const z of [-1098, -1017]) {
      addBox(g, x, VIP_DECK_Y / 2, z, 1.4, VIP_DECK_Y, 1.4, concrete);
      race.walls.push(
        segment([x - .7, z - .7], [x + .7, z - .7], .12, 0, VIP_DECK_Y, 'stadium-vip-support'),
        segment([x - .7, z + .7], [x + .7, z + .7], .12, 0, VIP_DECK_Y, 'stadium-vip-support'),
        segment([x - .7, z - .7], [x - .7, z + .7], .12, 0, VIP_DECK_Y, 'stadium-vip-support'),
        segment([x + .7, z - .7], [x + .7, z + .7], .12, 0, VIP_DECK_Y, 'stadium-vip-support')
      );
    }
    addVipWall([1812, -1100], [1890, -1100], 5.8, .4, dark);
    addBox(g, 1851, VIP_DECK_Y + .45, -1015, 78, .9, .45, dark);
    race.walls.push(segment([1812, -1015], [1890, -1015], .225, VIP_DECK_Y, .9, 'stadium-vip-railing'));
    addVipGlass([1812, -1015], [1890, -1015]);
    addBox(g, 1812, VIP_DECK_Y + .45, -1057.5, .45, .9, 85, dark);
    race.walls.push(segment([1812, -1015], [1812, -1100], .225, VIP_DECK_Y, .9, 'stadium-vip-railing'));
    addVipGlass([1812, -1015], [1812, -1100]);
    addVipWall([1890, -1100], [1890, -1050], 5.8, .4, dark);
    addVipWall([1890, -1030], [1890, -1015], 5.8, .4, dark);
    addBox(g, 1851, VIP_DECK_Y + 6.1, -1057.5, 78, .35, 88, dark);

    const rampZ0 = -1110, rampZ1 = -1040, rampY0 = .23;
    const rampRun = rampZ1 - rampZ0, rampRise = VIP_DECK_Y - rampY0;
    const rampAngle = -Math.atan2(rampRise, rampRun), rampLength = Math.hypot(rampRun, rampRise);
    const ramp = addBox(g, 1894, (rampY0 + VIP_DECK_Y) / 2, (rampZ0 + rampZ1) / 2, 8, .32, rampLength, concrete);
    ramp.rotation.x = rampAngle;
    ramp.castShadow = false; ramp.receiveShadow = false;
    WALKSURF.push({ x0: 1890, x1: 1898, z0: rampZ0, z1: rampZ1, axis: 'z', a: rampY0, b: VIP_DECK_Y });
    const rampRail = (x, z0, z1) => {
      const y0 = rampY0 + (z0 - rampZ0) / rampRun * rampRise;
      const y1 = rampY0 + (z1 - rampZ0) / rampRun * rampRise;
      const rail = addBox(g, x, (y0 + y1) / 2 + .55, (z0 + z1) / 2, .28, 1.1, Math.hypot(z1 - z0, y1 - y0), gold);
      rail.rotation.x = rampAngle;
      race.walls.push(segment([x, z0], [x, z1], .18, Math.min(y0, y1), Math.abs(y1 - y0) + 1.1, 'stadium-vip-ramp'));
    };
    rampRail(1898, rampZ0, rampZ1);
    rampRail(1890, rampZ0, -1050);
    rampRail(1890, -1030, rampZ1);

    const sofa = material('#673349'), sofaTrim = material('#a77c56');
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(58, .025, 31), material('#4c1d32', { roughness: .88 }));
    carpet.position.set(1851, VIP_DECK_Y + .015, -1058);
    g.add(carpet);
    const addVipSofa = (x, z, width, seatCount) => {
      addBox(g, x, VIP_DECK_Y + .78, z, width, .18, 1.2, sofa);
      addBox(g, x, VIP_DECK_Y + 1.18, z - .48, width, .8, .24, sofa);
      race.walls.push(segment([x - width / 2, z - .48], [x + width / 2, z - .48], .12, VIP_DECK_Y + .78, .9, 'vip-sofa'));
      for (const side of [-1, 1]) {
        addBox(g, x + side * (width / 2 - .45), VIP_DECK_Y + .35, z, .16, .7, .16, sofaTrim);
      }
      const gap = width / (seatCount + 1);
      for (let i = 1; i <= seatCount; i++) {
        const seatX = x - width / 2 + gap * i;
        registerFreeSeat(seatX, z, VIP_DECK_Y + 1, 0, 'stadium-vip', VIP_DECK_Y);
      }
    };
    addVipSofa(1827, -1027, 10, 3);
    addVipSofa(1851, -1027, 12, 4);
    addVipSofa(1875, -1027, 10, 3);

    const coffeeTable = material('#485563', { metalness: .32, roughness: .48 });
    for (const x of [1827, 1851, 1875]) {
      addBox(g, x, VIP_DECK_Y + .72, -1040, 5, .16, 2.2, coffeeTable);
      for (const side of [-1, 1]) addBox(g, x + side * 2.15, VIP_DECK_Y + .36, -1040, .12, .68, .12, sofaTrim);
      race.walls.push(segment([x - 2.5, -1040], [x + 2.5, -1040], .38, VIP_DECK_Y + .06, .72, 'vip-coffee-table'));
      for (const dx of [-.7, .65]) {
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .3, 10), material('#6fd9e8', { transparent: true, opacity: .78, roughness: .2 }));
        glass.position.set(x + dx, VIP_DECK_Y + .95, -1040);
        g.add(glass);
      }
    }

    addBox(g, 1851, VIP_DECK_Y + .83, -1078, 18, .55, 4.5, gold);
    addBox(g, 1851, VIP_DECK_Y + 1.1, -1079.8, 18, .18, .35, material('#7f8990'));
    race.walls.push(segment([1842, -1078], [1860, -1078], .25, VIP_DECK_Y + .4, .9, 'vip-console'));
    P3.sign(g, 'MYTOWN GRAND PRIX\\nLIVE RACE CONTROL', 24, 4.8, 1851, VIP_DECK_Y + 3.3, -1098.8, 0, { bg: '#071824', fg: '#63e5ff', font: 28 });
    const vipLed = material('#36dfff', { emissive: '#168bab', emissiveIntensity: 1.3, roughness: .3 });
    addBox(g, 1851, VIP_DECK_Y + 5.65, -1057.5, 62, .08, .18, vipLed);
    for (const x of [1837, 1851, 1865]) {
      addBox(g, x, VIP_DECK_Y + 5.48, -1050, .16, .48, .16, sofaTrim);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), material('#ffe2a5', { emissive: '#d58a26', emissiveIntensity: .8 }));
      lamp.position.set(x, VIP_DECK_Y + 5.18, -1050);
      g.add(lamp);
    }
    const plantGreen = material('#397b58', { roughness: .8 }), planter = material('#303c49', { metalness: .22, roughness: .55 });
    for (const x of [1818.5, 1883.5]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.55, .42, .72, 12), planter);
      pot.position.set(x, VIP_DECK_Y + .36, -1090);
      g.add(pot);
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(.85, 2.2, 9), plantGreen);
      leaves.position.set(x, VIP_DECK_Y + 1.65, -1090);
      g.add(leaves);
      race.walls.push(segment([x - .5, -1090], [x + .5, -1090], .48, VIP_DECK_Y, 2.4, 'vip-planter'));
    }
    for (const [x, z] of [[1730, -1040], [1750, -1040], [1840, -1058], [1870, -1058]]) {
      const light = new THREE.PointLight(0xffd69a, 1.1, 34);
      light.position.set(x, z < -1050 ? VIP_DECK_Y + 4.2 : 4.2, z);
      g.add(light);
      if (typeof LB !== 'undefined' && LB.L) LB.L.push(light);
    }
    P3.sign(g, 'VVIP SUITE - RACING VIEW', 30, 4, 1851, VIP_DECK_Y + 5.1, -1014, 0, { bg: '#101a25', fg: '#f1d68e', font: 32 });

    addRectWalls(1680, 1760, -1080, -1000, 5.5, { north: [1718, 1730], east: [-1060, -1040] });
    addBox(g, 1720, .28, -1040, 75, .2, 75, material('#3c4143'));
    addBox(g, 1705, .8, -1045, 11, .55, 4, material('#686f74'));
    addBox(g, 1705, 1.1, -1047, 11, .22, .4, material('#90989d'));
    addBox(g, 1740, 1.2, -1045, 1, 2.2, 1, gold);
    P3.sign(g, 'PENDAFTARAN BALAPAN\nTEKAN E - MENU PERTANDINGAN', 26, 3, 1730, 8.2, -1021.4, 0, { bg: '#101a25', fg: '#ffd23f', font: 30 });

    const roof = material('#303c48', { metalness: .16, roughness: .6 });
    const roofY = 31.5;
    for (const x of [1660, 1900]) for (const z of [-1120, -940]) {
      addBox(g, x, roofY / 2, z, 1.8, roofY, 1.8, roof);
    }
    for (const b of [addBox(g, 1660, roofY, -1030, 10, .8, 180, roof), addBox(g, 1900, roofY, -1030, 10, .8, 180, roof),
      addBox(g, 1780, roofY, -1120, 230, .8, 10, roof), addBox(g, 1780, roofY, -940, 230, .8, 10, roof)]) { b.castShadow = false; }
    const led = document.createElement('canvas');
    led.width = 768; led.height = 256;
    const ctx = led.getContext('2d');
    ctx.fillStyle = '#07121b'; ctx.fillRect(0, 0, led.width, led.height);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 42px Arial'; ctx.textAlign = 'center';
    ctx.fillText('MYTOWN INTERNATIONAL CIRCUIT', 384, 66);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(22, 7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(led), side: THREE.DoubleSide }));
    screen.position.set(1780, 12.5, -1128);
    g.add(screen);
    race.billboard = screen.material.map;
    race.boardContext = ctx;

    const pit = new THREE.Mesh(new THREE.BoxGeometry(18, .05, 248), material('#4a5054'));
    pit.position.set(1510, .08, -995);
    g.add(pit);
    for (let i = 0; i < 6; i++) {
      const z = -910 - i * 31;
      addBox(g, 1524, 3.2, z, 22, 6.4, 26, dark);
      addBox(g, 1510, .12, z, 16, .08, .35, gold);
    }
    for (let i = 0; i < 18; i++) {
      const visitor = human({
        shirt: ['#f2bd43', '#4b9bd2', '#e16b58', '#58a56b'][i % 4],
        pants: '#293545', hair: ['#24180f', '#4a3020', '#141414'][i % 3]
      });
      visitor.scale.setScalar(.68);
      const seat = seatRecords[Math.floor(i * seatRecords.length / 18)];
      visitor.position.set(seat.x, seat.top, seat.z);
      visitor.rotation.y = seat.seat.a;
      sit(visitor, seat.seat.seatY);
      S.add(visitor);
      race.spectators.push({ mesh: visitor, baseY: seat.top, phase: i * .73, seatIndex: seat.seat.id });
    }
    addWall([STADIUM.x0, STADIUM.z1 + 8], [1770, STADIUM.z1 + 8], 4, 1.2, '#c7ccd0');
    addWall([1790, STADIUM.z1 + 8], [STADIUM.x1, STADIUM.z1 + 8], 4, 1.2, '#c7ccd0');

  }

  function isArea(x, z) {
    if (x < AREA.x0 || x > AREA.x1 || z < AREA.z0 || z > AREA.z1) return false;
    let inside = false;
    for (let i = 0, j = AREA_POLY.length - 1; i < AREA_POLY.length; j = i++) {
      const a = AREA_POLY[i], b = AREA_POLY[j];
      if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  }

  function isLink(x, z) {
    return (x >= LINK.x0 && x <= LINK.x1 && z >= LINK.z0 && z <= LINK.z1) ||
      (x >= LINK2.x0 && x <= LINK2.x1 && z >= LINK2.z0 && z <= LINK2.z1);
  }

  function collideSegment(o, r, s) {
    if (o.y > s.y0 + s.height || o.y + 1.9 < s.y0) return false;
    const dx = s.bx - s.ax, dz = s.bz - s.az;
    const d2 = dx * dx + dz * dz;
    const t = d2 ? Math.max(0, Math.min(1, ((o.x - s.ax) * dx + (o.z - s.az) * dz) / d2)) : 0;
    const px = s.ax + t * dx, pz = s.az + t * dz;
    const vx = o.x - px, vz = o.z - pz, d = Math.hypot(vx, vz), limit = r + s.radius;
    if (d >= limit) return false;
    const inv = 1 / (d || .001);
    o.x = px + vx * inv * limit;
    o.z = pz + vz * inv * limit;
    return true;
  }

  function installWorldHooks() {
    const previousHeight = window.__P3H;
    try {
      let top = .12;
      for (let x = 970; x <= 1012; x += 6) for (const z of [-306, -295, -284, -273, -262]) {
        const h = previousHeight ? previousHeight(x, z) : -Infinity;
        if (Number.isFinite(h) && h > -1e8 && h < 30) top = Math.max(top, h);
      }
      linkY0 = Math.min(top + .35, 10);
    } catch (e) { linkY0 = .12; }
    window.__P3H = (x, z) => {
      if (isLink(x, z)) return linkY(x);
      if (!isArea(x, z)) return previousHeight(x, z);
      let nearest = Infinity, height = .12;
      for (let i = 0; i < race.samples.length; i++) {
        const p = race.samples[i], dx = p[0] - x, dz = p[1] - z, d2 = dx * dx + dz * dz;
        if (d2 < nearest) {
          nearest = d2;
          height = .12 + race.elevations[i];
        }
      }
      return nearest < 20 * 20 ? height : .12;
    };
    const previousCollision = window.__P3C;
    window.__P3C = o => {
      if (isLink(o.x, o.z)) {
        const rad = Math.max(.45, window.__P3R || .45);
        let hit = false;
        for (const item of race.bridgeWalls) if (collideSegment(o, rad, item)) hit = true;
        return hit ? 2 : 1;
      }
      const base = previousCollision ? previousCollision(o) : 0;
      if (base === 2) return 2;
      if (!isArea(o.x, o.z)) return base;
      let blocked = false;
      const radius = Math.max(.45, window.__P3R || .45);
      if (!race.visitPaid && o.x > 1768 && o.x < 1792 && Math.abs(o.z + 940) < radius + 1.1) {
        o.z = -940 + radius + 1.1;
        blocked = true;
      }
      const cellX = Math.floor(o.x / 32), cellZ = Math.floor(o.z / 32), nearby = new Set();
      for (let x = cellX - 1; x <= cellX + 1; x++) for (let z = cellZ - 1; z <= cellZ + 1; z++) {
        const items = race.colliderGrid.get(x + ':' + z);
        if (items) for (const item of items) nearby.add(item);
      }
      for (const item of nearby) if (collideSegment(o, radius, item)) blocked = true;
      return blocked ? 2 : 1;
    };
  }

  function indexColliders() {
    const all = race.walls.concat(race.barriers);
    for (const item of all) {
      const minX = Math.floor((Math.min(item.ax, item.bx) - 6) / 32);
      const maxX = Math.floor((Math.max(item.ax, item.bx) + 6) / 32);
      const minZ = Math.floor((Math.min(item.az, item.bz) - 6) / 32);
      const maxZ = Math.floor((Math.max(item.az, item.bz) + 6) / 32);
      for (let x = minX; x <= maxX; x++) for (let z = minZ; z <= maxZ; z++) {
        const key = x + ':' + z;
        if (!race.colliderGrid.has(key)) race.colliderGrid.set(key, []);
        race.colliderGrid.get(key).push(item);
      }
    }
  }

  function buildBoundary() {
    // Pagar mengikuti poligon organik (satu InstancedMesh + satu material); celah di tengah garis gerbang.
    const FENCE_H = 5, FENCE_T = 2, edges = [];
    for (let i = 0; i < AREA_POLY.length; i++) {
      const a = AREA_POLY[i], b = AREA_POLY[(i + 1) % AREA_POLY.length];
      if (a[1] === GATE_Z && b[1] === GATE_Z && Math.min(a[0], b[0]) >= 1738 && Math.max(a[0], b[0]) <= 1822) {
        edges.push([[1740, GATE_Z], [1758, GATE_Z]], [[1802, GATE_Z], [1820, GATE_Z]]);
      } else edges.push([a, b]);
    }
    const fence = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material('#57616a'), edges.length);
    const dummy = new THREE.Object3D();
    edges.forEach(([a, b], i) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
      dummy.position.set((a[0] + b[0]) / 2, FENCE_H / 2, (a[1] + b[1]) / 2);
      dummy.rotation.set(0, Math.atan2(-dz, dx), 0);
      dummy.scale.set(len + .4, FENCE_H, FENCE_T);
      dummy.updateMatrix();
      fence.setMatrixAt(i, dummy.matrix);
      race.walls.push(segment(a, b, FENCE_T / 2, 0, FENCE_H, 'stadium'));
    });
    fence.frustumCulled = false;
    fence.castShadow = true;
    fence.receiveShadow = true;
    S.add(fence);
    const pillar = material('#253744', { metalness: .48, roughness: .46 });
    const gold = material('#d6b66f', { metalness: .5, roughness: .35 });
    const cyan = material('#40d9ff', { emissive: '#08718b', emissiveIntensity: 1.4 });
    for (const x of [1758, 1802]) {
      addWall([x, GATE_Z - 4], [x, GATE_Z + 4], 14, 5, '#253744');
      addBox(S, x, 2, GATE_Z, 5.2, 1.2, 8, pillar);
      addBox(S, x, 12.2, GATE_Z, 6, .55, 8.5, gold);
      addBox(S, x, 7, GATE_Z - 4.3, 3.4, 8.2, .28, cyan);
      const lamp = new THREE.PointLight(0x43d9ff, 2.1, 34);
      lamp.position.set(x, 12, GATE_Z - 5);
      S.add(lamp);
      if (typeof LB !== 'undefined' && LB.L) LB.L.push(lamp);
    }
    addBox(S, 1780, 14.8, GATE_Z, 51, 2.2, 8.5, pillar);
    addBox(S, 1780, 13.45, GATE_Z - 4.4, 45, .35, .3, cyan);
    for (const [x, z] of [[1762, GATE_Z + 44], [1798, GATE_Z + 44]]) {
      addBox(S, x, .85, z, .8, 1.7, .8, gold);
      const marker = new THREE.PointLight(0xffc64a, 1.2, 12);
      marker.position.set(x, 1.5, z);
      S.add(marker);
      if (typeof LB !== 'undefined' && LB.L) LB.L.push(marker);
    }
    P3.sign(S, 'MYTOWN RACING CIRCUIT\nTIKET & MASUK STADION: TEKAN E', 42, 6, 1780, 10, GATE_Z - 4.5, 0, { bg: '#101a25', fg: '#ffd23f', font: 30 });
  }


  // ===== JEMBATAN AKSES bergaya cable-stayed: pilon putih berbentuk A + kabel, dek bundar di sisi pilon, marka kuning-hitam, pagar kiri-kanan =====
  function buildBridge() {
    const HALF = 22, EDGE = 19.4;   // pagar tepat di dalam lebar jalan (20) agar collider selalu aktif & pemain tak bisa sampai ke tepi laut
    const white = material('#eceff1', { roughness: .55 }), deckM = material('#c9cdd1', { roughness: .8 });
    const mk = (c, w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); c(g, w, h); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    const hazardTex = mk((g, w, h) => { g.fillStyle = '#f2c200'; g.fillRect(0, 0, w, h); g.fillStyle = '#15181b'; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 16, 64); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 32, 0); g.closePath(); g.fill(); } }, 64, 64);
    const dashTex = mk((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 32, h); }, 64, 8);
    const po = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };
    const hazardM = material('#ffffff', Object.assign({ map: hazardTex }, po)), dashM = material('#ffffff', Object.assign({ map: dashTex, transparent: true, depthWrite: false }, po));
    const slab = (x0, x1, z0, z1) => addBox(S, (x0 + x1) / 2, -.8, (z0 + z1) / 2, x1 - x0, 1.6, z1 - z0, deckM);
    {
      const pts = [];
      for (let x = 1000; x < RAMP_X1; x += 12) pts.push(x);
      pts.push(RAMP_X1, 1802);
      for (let i = 1; i < pts.length; i++) {
        const xa = pts[i - 1], xb = pts[i], ya = linkY(xa), yb = linkY(xb);
        const m = addBox(S, (xa + xb) / 2, (ya + yb) / 2 - .12 - .8, -284, Math.hypot(xb - xa, yb - ya) + .1, 1.6, HALF * 2, deckM);
        m.rotation.z = Math.atan2(yb - ya, xb - xa);
      }
    }
    slab(1780 - HALF, 1780 + HALF, GATE_Z, -262);
    const strip = (cx, cz, len, wid, alongX, y, mat, uRep, vRep) => {
      const g = new THREE.PlaneGeometry(len, wid); g.rotateX(-Math.PI / 2);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / uRep, uv.getY(i) * wid / vRep);
      const m = new THREE.Mesh(g, mat); m.position.set(cx, y, cz); m.rotation.y = alongX ? 0 : Math.PI / 2; m.receiveShadow = true; S.add(m);
    };
    const xBreaks = (x0, x1) => {
      const pts = [x0];
      for (let x = Math.ceil((x0 + .01) / 12) * 12; x < Math.min(x1, RAMP_X1); x += 12) if (x > x0 + .5) pts.push(x);
      if (x1 > RAMP_X1 && x0 < RAMP_X1) pts.push(RAMP_X1);
      if (pts[pts.length - 1] < x1) pts.push(x1);
      return pts;
    };
    const slopedStrip = (xa, xb, cz, wid, y, mat, uRep, vRep) => {
      const ya = linkY(xa), yb = linkY(xb), len = Math.hypot(xb - xa, yb - ya);
      const g = new THREE.PlaneGeometry(len, wid); g.rotateX(-Math.PI / 2);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / uRep, uv.getY(i) * wid / vRep);
      const m = new THREE.Mesh(g, mat); m.position.set((xa + xb) / 2, y + (ya + yb) / 2 - .12, cz);
      m.rotation.z = Math.atan2(yb - ya, xb - xa); m.receiveShadow = true; S.add(m);
    };
    const run = (a, b, wid, y, mat, uRep, vRep) => {      // garis dari a ke b (sejajar sumbu)
      const alongX = a[1] === b[1];
      if (alongX) {
        const pts = xBreaks(Math.min(a[0], b[0]), Math.max(a[0], b[0]));
        for (let i = 1; i < pts.length; i++) slopedStrip(pts[i - 1], pts[i], a[1], wid, y, mat, uRep, vRep);
        return;
      }
      const len = Math.abs(b[1] - a[1]);
      strip((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, len, wid, false, y, mat, uRep, vRep);
    };
    // median & kerb kuning-hitam, garis putus-putus pemisah lajur
    run([1000, -284], [1780, -284], 1.6, .06, hazardM, 3, 1.6);
    run([1780, -284], [1780, GATE_Z], 1.6, .06, hazardM, 3, 1.6);
    run([1000, -301.6], [1762.4, -301.6], 1.2, .06, hazardM, 3, 1.2);
    run([1000, -266.4], [1797.6, -266.4], 1.2, .06, hazardM, 3, 1.2);
    run([1762.4, -301.6], [1762.4, GATE_Z], 1.2, .06, hazardM, 3, 1.2);
    run([1797.6, -266.4], [1797.6, GATE_Z], 1.2, .06, hazardM, 3, 1.2);
    for (const z of [-294, -274]) run([1000, z], [1760, z], .35, .055, dashM, 6, .35);
    for (const x of [1770, 1790]) run([x, GATE_Z], [x, -306], .35, .055, dashM, 6, .35);
    // pagar beton (visual) + collider tak bisa dilompati: kiri-kanan sepanjang jembatan
    const rails = [
      [[1000, -284 - EDGE], [1780 - EDGE, -284 - EDGE]], [[1000, -284 + EDGE], [1780 + EDGE, -284 + EDGE]],
      [[1780 - EDGE, -284 - EDGE], [1780 - EDGE, GATE_Z]], [[1780 + EDGE, -284 + EDGE], [1780 + EDGE, GATE_Z]]
    ];
    for (const [a, b] of rails) {
      const alongX = a[1] === b[1], len = Math.abs(alongX ? b[0] - a[0] : b[1] - a[1]);
      if (alongX) {
        const pts = xBreaks(Math.min(a[0], b[0]), Math.max(a[0], b[0]));
        for (let i = 1; i < pts.length; i++) {
          const xa = pts[i - 1], xb = pts[i], ya = linkY(xa), yb = linkY(xb);
          const m = addBox(S, (xa + xb) / 2, .65 + (ya + yb) / 2 - .12, a[1], Math.hypot(xb - xa, yb - ya) + .05, 1.3, .6, white);
          m.rotation.z = Math.atan2(yb - ya, xb - xa);
          m.castShadow = false;
          slopedStrip(xa, xb, a[1], .5, 1.32, hazardM, 3, .5);
        }
      } else {
        const m = addBox(S, (a[0] + b[0]) / 2, .65, (a[1] + b[1]) / 2, .6, 1.3, len, white);
        m.castShadow = false;
        strip((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, len, .5, false, 1.32, hazardM, 3, .5);
      }
      race.bridgeWalls.push(segment(a, b, .6, -8, 50, 'bridge'));
    }
    // lampu jalan (instanced, tanpa PointLight)
    const lp = [];
    for (let x = 1030; x <= 1740; x += 45) if (Math.abs(x - 1400) > 6) { lp.push([x, -284 - EDGE, 0, 1.2], [x, -284 + EDGE, 0, -1.2]); }
    for (let z = GATE_Z + 30; z <= -330; z += 45) if (Math.abs(z + 470) > 6) { lp.push([1780 - EDGE, z, 1.2, 0], [1780 + EDGE, z, -1.2, 0]); }
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .18, 9, 8), white, lp.length);
    const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, .22, .7), material('#fff3c0', { emissive: '#ffdf8a', emissiveIntensity: 1.2 }), lp.length);
    const d = new THREE.Object3D();
    lp.forEach((p, i) => {
      d.position.set(p[0], 4.5 + linkOff(p[0]), p[1]); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix(); poles.setMatrixAt(i, d.matrix);
      d.position.set(p[0] + p[2], 9.1 + linkOff(p[0]), p[1] + p[3]); d.rotation.set(0, p[2] ? 0 : Math.PI / 2, 0); d.updateMatrix(); heads.setMatrixAt(i, d.matrix);
    });
    poles.frustumCulled = false; heads.frustumCulled = false; S.add(poles, heads);
    // pilon A + kabel + dek pandang bundar
    const cableGeo = new THREE.CylinderGeometry(.16, .16, 1, 5), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    const pylon = (cx, cz, rotY) => {
      const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = rotY; S.add(g);
      for (const s of [-1, 1]) {
        const B = new THREE.Vector3(0, -1.5, s * 26), T = new THREE.Vector3(0, 64, s * 3), dir = T.clone().sub(B), L = dir.length();
        const leg = new THREE.Mesh(new THREE.BoxGeometry(6, L, 4.5), white);
        leg.position.copy(B).add(T).multiplyScalar(.5); leg.quaternion.setFromUnitVectors(up, dir.normalize()); leg.castShadow = true; g.add(leg);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, .84, 36), deckM); disc.position.set(0, -.4, s * 34); g.add(disc);
        const rail = new THREE.Mesh(new THREE.TorusGeometry(12.6, .22, 6, 40), material('#f2c200', { metalness: .2 })); rail.rotation.x = Math.PI / 2; rail.position.set(0, 1.1, s * 34); g.add(rail);
      }
      const spire = new THREE.Mesh(new THREE.BoxGeometry(5.2, 36, 4.2), white); spire.position.set(0, 78, 0); spire.castShadow = true; g.add(spire);
      const cab = [];
      for (const dd of [-1, 1]) for (const s of [-1, 1]) for (let j = 0; j < 16; j++) cab.push([new THREE.Vector3(0, 46 + j * 2.8, 0), new THREE.Vector3(dd * (18 + j * 9), 1.3, s * 20.5)]);
      const cables = new THREE.InstancedMesh(cableGeo, white, cab.length), o = new THREE.Object3D();
      cab.forEach(([a, b], i) => {
        const v = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(up, v.clone().normalize()); o.scale.set(1, v.length(), 1); o.updateMatrix(); cables.setMatrixAt(i, o.matrix);
      });
      cables.frustumCulled = false; g.add(cables);
    };
    pylon(1400, -284, 0);
    pylon(1780, -470, Math.PI / 2);
  }

  function buildCars() {
    const car = raceGridCar;
    race.player = car;
    for (let i = 0; i < 5; i++) {
      const ai = makeCar(['#e74c3c', '#34a0d8', '#f4c542', '#52b788', '#a66cff'][i]);
      ai.visible = false;
      ai.userData.v = 0;
      if (typeof LB !== 'undefined' && LB.L) for (const light of ai.userData.headlights) LB.L.push(light);
      cars.push(ai);
      race.ai.push({
        car: ai, lap: 1, next: 1, speed: [50, 54, 47, 52, 45][i], baseSpeed: [50, 54, 47, 52, 45][i], hit: 0,
        lane: [-10, -5, 2, 7, 11][i], laneTarget: [-10, -5, 2, 7, 11][i],
        name: ['Rapid', 'Nusantara', 'Apex', 'Comet', 'Ranger'][i],
        time: 0, finished: false
      });
    }
    race.friend = makeCar('#f6f7fb');
    race.friend.visible = false;
    if (typeof LB !== 'undefined' && LB.L) for (const light of race.friend.userData.headlights) LB.L.push(light);
    S.add(race.friend);
  }

  function buildGrid() {
    const p0 = race.samples[0];
    const p1 = race.samples[1];
    const angle = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
    const lateralX = Math.cos(angle), lateralZ = -Math.sin(angle);
    const backX = -Math.sin(angle), backZ = -Math.cos(angle);
    return { p0, angle, lateralX, lateralZ, backX, backZ };
  }

  function placeCar(car, grid, lane, row) {
    car.position.set(
      grid.p0[0] + grid.lateralX * lane + grid.backX * (8 + row * 6),
      .12,
      grid.p0[1] + grid.lateralZ * lane + grid.backZ * (8 + row * 6)
    );
    car.rotation.set(0, grid.angle, 0);
    car.userData.v = 0;
    car.visible = true;
  }

  function connectedPeers() {
    if (!net || !net.connected()) return [];
    return net.peers().filter(p => !p.isMe && p.presence && typeof p.presence.pid === 'string');
  }

  function sendRacePresence(extra) {
    if (!net || !net.connected()) return;
    const car = race.player;
    const state = arguments.length ? extra : (race.active ? {
      token: race.token, started: true, mode: race.mode,
      name: myName, x: +car.position.x.toFixed(2), z: +car.position.z.toFixed(2),
      a: +car.rotation.y.toFixed(3), lap: race.lap, cp: race.cpIndex,
      elapsed: +race.elapsed.toFixed(2), finished: !!race.finished,
      accepted: !!race.acceptedTo, to: race.acceptedTo || undefined,
      finishTime: race.finishTime || 0
    } : null);
    net.presence({ race: state }).catch(e => console.warn('[Racing] Presence sync failed', e));
  }

  function peersForRace() {
    return connectedPeers().filter(p => p.presence.pid !== myPeerToken);
  }

  function inviteFriend(pid) {
    const peers = peersForRace();
    const target = peers.find(p => p.presence.pid === pid) || (pid ? null : peers[0]);
    if (!target) {
      toast('Pemain itu sudah tidak online. Pilih pemain lain.');
      showPeerPanel();
      return;
    }
    if (money < ENTRY_PRICE) {
      toast('Uang belum cukup. Biaya pendaftaran ' + fmt(ENTRY_PRICE) + '.');
      return;
    }
    const token = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    race.invite = { token, peer: target.presence.pid, expires: Date.now() + 45000, feeConfirmed: true };
    race.mode = 'friend';
    closePanel();
    sendRacePresence({ invite: token, from: myPeerToken, to: target.presence.pid, name: myName, expires: race.invite.expires, fee: ENTRY_PRICE });
    toast('Undangan balapan dikirim ke ' + (target.presence.n || 'pemain') + '. Menunggu konfirmasi.');
  }

  function declineFriendInvite() {
    const invite = race.invite;
    if (!invite || !invite.incoming) return;
    closePanel();
    race.invite = null;
    sendRacePresence({ invite: invite.token, accepted: false, to: invite.from, name: myName });
    toast('Undangan balapan ditolak.');
  }

  function acceptFriendInvite() {
    const invite = race.invite;
    if (!invite || !invite.incoming) return;
    if (!race.visitPaid || !race.inStadium) {
      toast('Masuk stadion dan beli tiket sebelum menerima undangan.');
      declineFriendInvite();
      return;
    }
    if (money < ENTRY_PRICE) {
      toast('Uang tidak cukup. Biaya pendaftaran ' + fmt(ENTRY_PRICE) + '.');
      declineFriendInvite();
      return;
    }
    closePanel();
    money -= ENTRY_PRICE;
    race.invite = null;
    beginRace('friend', invite.token);
    race.hostPeer = invite.from;
    race.acceptedTo = invite.from;
    sendRacePresence();
  }

  function startRegisteredRace(mode, token) {
    if (race.active || !race.visitPaid || !race.inStadium) {
      toast('Kamu harus berada di dalam stadion untuk memulai balapan.');
      return;
    }
    if (mode === 'ai') {
      if (!pl.car && hasRemoteDriver(cars.indexOf(race.player))) {
        toast('Mobil grid sedang digunakan pemain lain. Coba lagi setelah mobil kosong.');
        return;
      }
      if (money < ENTRY_PRICE) {
        toast('Uang belum cukup. Biaya pendaftaran ' + fmt(ENTRY_PRICE) + '.');
        return;
      }
      money -= ENTRY_PRICE;
    } else {
      if (money < ENTRY_PRICE) {
        toast('Uang belum cukup. Pendaftaran dibatalkan.');
        return;
      }
      money -= ENTRY_PRICE;
    }
    closePanel();
    beginRace(mode, token);
  }

  function registrationMenu() {
    if (!race.visitPaid || !race.inStadium) {
      toast('Masuk stadion dengan tiket terlebih dahulu sebelum mendaftar.');
      return;
    }
    if (race.active || race.invite) {
      toast('Pendaftaran balapan sedang berlangsung.');
      return;
    }
    showPanel('Enam lap di sirkuit khusus. Biaya pendaftaran ' + fmt(ENTRY_PRICE) + '. Lawan 5 AI, undang pemain online, batal, atau keluar stadion.');
  }

  function beginRace(mode, token) {
    race.mode = mode;
    race.token = token || Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    race.active = true;
    race.result = null;
    race.countdown = 3.2;
    race.elapsed = 0;
    race.lap = 1;
    race.cpIndex = 0;
    race.finished = false;
    race.finishTime = 0;
    race.finishWait = 0;
    race.peerCancelled = false;
    race.hostPeer = null;
    race.acceptedTo = null;
    const driver = pl.car || raceGridCar;
    if (!pl.car && hasRemoteDriver(cars.indexOf(driver))) {
      race.active = false;
      toast('Mobil grid sedang digunakan pemain lain. Pendaftaran dibatalkan.');
      return;
    }
    race.player = driver;
    race.savedVehicle = {
      car: driver,
      position: driver.position.clone(),
      rotation: driver.rotation.clone(),
      visible: driver.visible,
      speed: driver.userData.v || 0
    };
    const grid = buildGrid();
    if (!pl.car) {
      pl.car = driver;
      pl.seat = 0;
      pl.g.visible = false;
    } else if (pl.car !== driver) {
      race.player = pl.car;
    }
    placeCar(race.player, grid, -5, 0);
    for (let i = 0; i < race.ai.length; i++) {
      const op = race.ai[i];
      op.lap = 1; op.next = 1; op.time = 0; op.finished = false; op.currentSpeed = op.speed;
      const isFriendMode = mode === 'friend';
      op.car.visible = !isFriendMode || i < 4;
      if (op.car.visible) placeCar(op.car, grid, i % 2 ? 5 : -5, 1 + Math.floor(i / 2));
    }
    race.friend.visible = mode === 'friend';
    if (mode === 'friend') placeCar(race.friend, grid, 5, 0);
    race.checkpoints.forEach((cp, i) => { cp.mesh.visible = true; cp.mesh.material.color.set(i === 0 ? '#ffd23f' : '#53d9ff'); });
    race.hud.style.display = 'block';
    toast(mode === 'friend' ? 'Balapan bersama teman dimulai. Selesaikan semua checkpoint berurutan.' : 'Balapan enam lap dimulai. Ikuti checkpoint berurutan.');
    sendRacePresence();
  }

  function finishStatus(dt) {
    if (!race.finished) return;
    race.finishWait += dt;
    const peer = race.mode === 'friend'
      ? connectedPeers().map(p => p.presence).find(p => p && p.race && p.race.token === race.token && p.race.started)
      : null;
    if (race.mode === 'friend') {
      if (!race.peerCancelled && (!peer || !peer.race.finished) && race.finishWait < 120) return;
    } else if (race.ai.some(op => op.car.visible && !op.finished)) return;
    const participants = [{ name: myName, time: race.finishTime, player: true }]
      .concat(race.ai.filter(op => op.car.visible).map(op => ({ name: op.name, time: op.time, player: false })));
    if (race.mode === 'friend') {
      participants.push(peer && peer.race.finished
        ? { name: peer.race.name || 'Teman', time: peer.race.finishTime, player: false }
        : { name: 'Teman (DNF)', time: Number.POSITIVE_INFINITY, player: false });
    }
    participants.sort((a, b) => a.time - b.time);
    const place = participants.findIndex(p => p.player) + 1;
    const reward = place === 1 && (race.mode !== 'friend' || (peer && peer.race.finished)) ? 200000 : 0;
    if (reward) money += reward;
    race.result = { place, reward, time: race.finishTime, participants };
    race.active = false;
    race.checkpoints.forEach(cp => { cp.mesh.visible = false; });
    race.ai.forEach(op => { op.car.visible = false; });
    race.friend.visible = false;
    race.hud.style.display = 'block';
    const podium = participants.slice(0, 3).map((p, i) => (i + 1) + '. ' + p.name).join('   |   ');
    race.hud.textContent = 'PODIUM  ' + podium + '\nBALAPAN SELESAI - POSISI ' + place + (reward ? ' - HADIAH ' + fmt(reward) : ' - TANPA HADIAH') + '\n' +
      participants.map((p, i) => (i + 1) + '. ' + p.name + ' - ' + formatTime(p.time)).join('\n') +
      '\nUntuk balapan lagi: tekan E di loket pendaftaran.';
    restoreSavedVehicle();
    pl.car = null;
    pl.seat = 0;
    pl.g.visible = true;
    movePlayer(1730, -1006, 0);
    toast(reward ? 'Juara pertama! Hadiah ' + fmt(reward) + '.' : 'Balapan selesai. Hasil dan podium ditampilkan.');
    sendRacePresence({
      token: race.token, finished: true, finishTime: race.finishTime, name: myName,
      started: true, x: race.player.position.x, z: race.player.position.z,
      a: race.player.rotation.y, lap: race.lap, cp: race.cpIndex
    });
    setTimeout(() => { if (!race.active && race.hud) race.hud.style.display = 'none'; }, 18000);
  }

  function formatTime(t) {
    if (!Number.isFinite(t)) return 'DNF';
    const m = Math.floor(t / 60), s = (t % 60).toFixed(2).padStart(5, '0');
    return m + ':' + s;
  }

  function movePlayer(x, z, angle) {
    pl.x = x; pl.z = z; pl.y = floorY(x, z); pl.vy = 0; pl.ang = angle;
    pl.running = false; pl.g.visible = true;
    pl.g.position.set(x, pl.y, z); pl.g.rotation.y = angle;
  }

  function teleportVip(x, z, angle, y) {
    if (!race.inStadium || race.active || pl.car || (typeof P3.onFoot === 'function' && !P3.onFoot())) return;
    movePlayer(x, z, angle);
    if (Number.isFinite(y)) {
      pl.y = y;
      pl.g.position.y = y;
    }
    sendNow();
  }

  function enterVipDeck() { startRamp(true); }

  function leaveVipDeck() { startRamp(false); }

  function updateExitButton() {
    if (!race.exitButton) return;
    const onFoot = typeof P3.onFoot !== 'function' || P3.onFoot();
    race.exitButton.style.display = race.inStadium && !race.active && onFoot ? 'block' : 'none';
  }

  function restoreSavedVehicle() {
    if (!race.savedVehicle) return;
    const saved = race.savedVehicle;
    saved.car.position.copy(saved.position);
    saved.car.rotation.copy(saved.rotation);
    saved.car.visible = saved.visible;
    saved.car.userData.v = saved.speed;
    race.savedVehicle = null;
  }

  function advancePlayer() {
    if (race.finished || !race.active) return;
    if (race.cpIndex < race.checkpoints.length - 1) {
      const cp = race.checkpoints[race.cpIndex + 1];
      if (Math.hypot(race.player.position.x - cp.x, race.player.position.z - cp.z) < CP_RADIUS) {
        race.cpIndex++;
        race.checkpoints.forEach((item, i) => item.mesh.material.color.set(i === race.cpIndex ? '#ffd23f' : '#53d9ff'));
        return;
      }
    } else {
      const first = race.samples[0];
      if (Math.hypot(race.player.position.x - first[0], race.player.position.z - first[1]) < 17) {
        if (race.lap >= LAPS) {
          race.finished = true;
          race.finishTime = race.elapsed;
          race.player.userData.v = 0;
          race.finishWait = 0;
          sendRacePresence();
          return;
        }
        race.lap++;
        race.cpIndex = 0;
        race.checkpoints.forEach((cp, i) => cp.mesh.material.color.set(i === 0 ? '#ffd23f' : '#53d9ff'));
        toast('Lap ' + race.lap + '/' + LAPS);
      }
    }
  }

  function updateAi(dt) {
    for (const op of race.ai) {
      if (!op.car.visible || op.finished) continue;
      op.time += dt;
      const target = race.samples[op.next], car = op.car;
      const previous = race.samples[(op.next - 1 + race.samples.length) % race.samples.length];
      const following = race.samples[(op.next + 1) % race.samples.length];
      const tangentX = following[0] - previous[0], tangentZ = following[1] - previous[1];
      const tangentLength = Math.hypot(tangentX, tangentZ) || 1;
      const normalX = tangentZ / tangentLength, normalZ = -tangentX / tangentLength;
      const dx = target[0] + normalX * op.lane - car.position.x;
      const dz = target[1] + normalZ * op.lane - car.position.z;
      const distance = Math.hypot(dx, dz);
      const desired = Math.atan2(dx, dz);
      const nextX = following[0] - target[0], nextZ = following[1] - target[1];
      const turn = Math.abs(Math.atan2(tangentX * nextZ - tangentZ * nextX, tangentX * nextX + tangentZ * nextZ));
      // rubber-band: AI mengejar bila tertinggal jauh dari pemain, sedikit melambat bila terlalu jauh di depan
      let gap = 0;
      if (race.player && race.samples.length) {
        const n = race.samples.length;
        const mine = (race.lap - 1) * n + Math.floor(race.cpIndex * n / Math.max(1, race.checkpoints.length - 1));
        const theirs = (op.lap - 1) * n + op.next;
        gap = Math.max(-40, Math.min(40, mine - theirs));
      }
      op.hit = Math.max(0, (op.hit || 0) - dt);
      let targetSpeed = op.speed * Math.max(.76, 1 - turn * .2) * (1 + gap * .0025) * (op.hit > 0 ? .8 : 1);
      for (const other of race.ai) {
        if (other === op || !other.car.visible) continue;
        const ox = other.car.position.x - car.position.x, oz = other.car.position.z - car.position.z;
        const ahead = ox * Math.sin(car.rotation.y) + oz * Math.cos(car.rotation.y);
        if (ahead > 0 && ahead < 13 && Math.hypot(ox, oz) < 14) {
          targetSpeed *= .9;
          op.laneTarget = op.lane < 0 ? Math.min(12, op.lane + 8) : Math.max(-12, op.lane - 8);
        }
      }
      op.lane += (op.laneTarget - op.lane) * Math.min(1, dt * .7);
      op.currentSpeed += (targetSpeed - op.currentSpeed) * Math.min(1, dt * (targetSpeed < op.currentSpeed ? 2.4 : 2.0));
      car.rotation.y += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.atan2(Math.sin(desired - car.rotation.y), Math.cos(desired - car.rotation.y))));
      if (distance < 7) {
        if (op.next === 0) {
          if (op.lap >= LAPS) {
            op.finished = true;
            continue;
          }
          op.lap++;
        }
        op.next = (op.next + 1) % race.samples.length;
      } else {
        const step = Math.min(distance, op.currentSpeed * dt);
        car.position.x += dx / distance * step;
        car.position.z += dz / distance * step;
      }
      car.position.y = carY(car.position.x, car.position.z, car.position.y);
      for (const wheel of car.userData.wheels || []) wheel.rotation.x += dt * 2.8;
    }
  }

  // ----- tabrakan mobil: pemain <-> AI dan AI <-> AI (tiga lingkaran per mobil) -----
  const CAR_CIRCLES = [-1.55, 0, 1.55], CAR_R = 1.15;
  function carSpeed(car, op) { return op ? (op.currentSpeed || 0) : (car.userData.v || 0); }
  function setCarSpeed(car, op, v) { if (op) op.currentSpeed = Math.max(0, v); else car.userData.v = v; }
  function collideCarPair(a, b) {
    const ca = a.car, cb = b.car;
    if (Math.abs(ca.position.y - cb.position.y) > 3) return false;
    const sa = Math.sin(ca.rotation.y), co_a = Math.cos(ca.rotation.y), sb = Math.sin(cb.rotation.y), co_b = Math.cos(cb.rotation.y);
    let best = null;
    for (const oa of CAR_CIRCLES) for (const ob of CAR_CIRCLES) {
      const dx = (ca.position.x + sa * oa) - (cb.position.x + sb * ob), dz = (ca.position.z + co_a * oa) - (cb.position.z + co_b * ob);
      const d = Math.hypot(dx, dz), pen = CAR_R * 2 - d;
      if (pen > 0 && (!best || pen > best.pen)) best = { pen, nx: d > .001 ? dx / d : 1, nz: d > .001 ? dz / d : 0 };
    }
    if (!best) return false;
    // dorong terpisah (pemain bergeser lebih sedikit supaya terasa berbobot)
    const wa = a.op ? .5 : .35, wb = 1 - wa;
    ca.position.x += best.nx * best.pen * wa; ca.position.z += best.nz * best.pen * wa;
    cb.position.x -= best.nx * best.pen * wb; cb.position.z -= best.nz * best.pen * wb;
    // pertukaran momentum sederhana sepanjang normal tabrakan
    const va = carSpeed(ca, a.op), vb = carSpeed(cb, b.op);
    const vax = Math.sin(ca.rotation.y) * va, vaz = Math.cos(ca.rotation.y) * va;
    const vbx = Math.sin(cb.rotation.y) * vb, vbz = Math.cos(cb.rotation.y) * vb;
    const rel = (vax - vbx) * best.nx + (vaz - vbz) * best.nz;
    if (rel < 0) {
      const j = -(1 + .3) * rel / 2;
      const nax = vax + best.nx * j, naz = vaz + best.nz * j, nbx = vbx - best.nx * j, nbz = vbz - best.nz * j;
      setCarSpeed(ca, a.op, nax * Math.sin(ca.rotation.y) + naz * Math.cos(ca.rotation.y));
      setCarSpeed(cb, b.op, nbx * Math.sin(cb.rotation.y) + nbz * Math.cos(cb.rotation.y));
      if (a.op) a.op.hit = .8;
      if (b.op) b.op.hit = .8;
    }
    return true;
  }

  function resolveCarCollisions() {
    const entries = [];
    if (race.player && race.player.visible !== false) entries.push({ car: race.player, op: null });
    for (const op of race.ai) if (op.car.visible && !op.finished) entries.push({ car: op.car, op });
    for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) collideCarPair(entries[i], entries[j]);
  }

  function remoteRaceState() {
    if (!net || !race.token) return null;
    return connectedPeers().map(p => p.presence).find(p => p && p.race && p.race.token === race.token && p.race.started) || null;
  }

  function drawBoard(now) {
    if (now - race.lastBoard < 800) return;
    race.lastBoard = now;
    const ctx = race.boardContext;
    ctx.fillStyle = '#07121b'; ctx.fillRect(0, 0, 768, 256);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 34px Arial'; ctx.textAlign = 'center';
    ctx.fillText('MYTOWN INTERNATIONAL CIRCUIT', 384, 48);
    ctx.fillStyle = '#e8eef5'; ctx.font = 'bold 26px Arial';
    ctx.fillText(race.result ? 'PODIUM  ' + race.result.participants.slice(0, 3).map((r, i) => (i + 1) + '. ' + r.name).join('   ') :
      race.active ? 'LAP ' + race.lap + '/' + LAPS + '  |  ' + formatTime(race.elapsed) : 'REGISTRATION OPEN - SIX LAPS', 384, 96);
    ctx.font = '21px Arial'; ctx.fillStyle = '#75d9ff';
    const rows = race.active
      ? [{ name: myName, lap: race.lap, cp: race.cpIndex }].concat(race.ai.filter(op => op.car.visible).map(op => ({ name: op.name, lap: op.lap, cp: op.next })))
      : [{ name: 'Grandstand viewing', lap: 0, cp: 0 }, { name: 'Tickets at south entrance', lap: 0, cp: 0 }];
    rows.slice(0, 4).forEach((r, i) => ctx.fillText((i + 1) + '. ' + r.name + '   LAP ' + (r.lap || '-') + '   CP ' + (r.cp || '-'), 384, 145 + i * 30));
    race.billboard.needsUpdate = true;
  }

  function update(dt, now) {
    drawBoard(now);
    updateExitButton();
    try { updateFx(dt, now); } catch (e) { console.error('[Racing] fx update failed', e); }
    for (const visitor of race.spectators) {
      visitor.mesh.position.y = visitor.baseY + (race.active ? Math.max(0, Math.sin(now / 170 + visitor.phase)) * .1 : 0);
    }
    if (race.active && !race.finished && pl.car !== race.player) {
      race.active = false;
      race.checkpoints.forEach(cp => { cp.mesh.visible = false; });
      race.ai.forEach(op => { op.car.visible = false; });
      race.friend.visible = false;
      race.hud.style.display = 'none';
      restoreSavedVehicle();
      sendRacePresence({ token: race.token, started: true, cancelled: true, name: myName });
      toast('Kamu keluar dari mobil sebelum balapan selesai. Hadiah dibatalkan.');
      return;
    }
    if (!race.active) {
      if (race.invite && Date.now() >= race.invite.expires) {
        const invite = race.invite;
        race.invite = null;
        closePanel();
        if (invite.incoming) {
          sendRacePresence({ invite: invite.token, accepted: false, to: invite.from, name: myName });
        } else sendRacePresence(null);
        toast('Undangan balapan kedaluwarsa.');
      }
      checkInvitations();
      return;
    }
    if (race.countdown > 0) {
      race.countdown = Math.max(0, race.countdown - dt);
      race.player.userData.v = 0;
      const tick = Math.ceil(race.countdown);
      race.hud.textContent = race.countdown > 0 ? 'START DALAM ' + tick : 'GO!';
      race.startBulbs.forEach((lamp, i) => lamp.material.emissive.set(race.countdown === 0 ? '#31e875' : i < tick + 1 ? '#ff2525' : '#280000'));
      if (race.countdown > 0) return;
    }
    race.elapsed += dt;
    updateAi(dt);
    resolveCarCollisions();
    advancePlayer();
    const peer = remoteRaceState();
    if (peer && race.mode === 'friend') {
      race.peerCancelled = !!peer.race.cancelled;
      if (Number.isFinite(peer.race.x) && Number.isFinite(peer.race.z)) {
        race.friend.visible = true;
        race.friend.position.set(peer.race.x, carY(peer.race.x, peer.race.z), peer.race.z);
        race.friend.rotation.y = peer.race.a || 0;
      } else race.friend.visible = false;
    }
    const total = 6;
    const playerSample = Math.floor(race.cpIndex * race.samples.length / Math.max(1, race.checkpoints.length - 1));
    const distance = race.cpIndex < race.checkpoints.length - 1
      ? Math.hypot(race.player.position.x - race.checkpoints[race.cpIndex + 1].x, race.player.position.z - race.checkpoints[race.cpIndex + 1].z)
      : Math.hypot(race.player.position.x - race.samples[0][0], race.player.position.z - race.samples[0][1]);
    let place = 1 + race.ai.filter(op => op.car.visible && (op.lap > race.lap || (op.lap === race.lap && op.next > playerSample))).length;
    if (peer && race.mode === 'friend' && (peer.race.lap > race.lap || (peer.race.lap === race.lap && peer.race.cp > race.cpIndex))) place++;
    const speed = Math.round(Math.abs(race.player.userData.v || 0) * 3.6);
    race.hud.textContent = 'POS ' + Math.min(total, place) + '/' + total + '   LAP ' + race.lap + '/' + LAPS +
      '   CP ' + race.cpIndex + '/' + (race.checkpoints.length - 1) + '\nWAKTU ' + formatTime(race.elapsed) + '   KECEPATAN ' + speed + ' km/j   JARAK CP ' + Math.round(distance) + ' m';
    if (race.finished) finishStatus(dt);
    if (now - race.lastNet > 180) {
      race.lastNet = now;
      sendRacePresence();
    }
  }

  function checkInvitations() {
    if (!net || !net.connected()) return;
    if (race.invite && race.invite.incoming) {
      if (Date.now() >= race.invite.expires) {
        const invite = race.invite;
        race.invite = null;
        closePanel();
        sendRacePresence({ invite: invite.token, accepted: false, to: invite.from, name: myName });
        toast('Undangan balapan kedaluwarsa.');
      }
      return;
    }
    if (race.invite && !race.invite.incoming) {
      const response = connectedPeers().map(p => p.presence).find(p => p && p.race &&
        p.race.accepted && p.race.to === myPeerToken && p.race.token === race.invite.token);
      const declined = connectedPeers().map(p => p.presence).find(p => p && p.race &&
        p.race.accepted === false && p.race.to === myPeerToken && p.race.invite === race.invite.token);
      if (declined) {
        race.invite = null;
        sendRacePresence(null);
        toast('Teman menolak undangan balapan.');
        return;
      }
      if (response) {
        if (money < ENTRY_PRICE) {
          toast('Uang tidak cukup untuk mendaftar. Undangan dibatalkan.');
          race.invite = null;
          sendRacePresence(null);
          return;
        }
        money -= ENTRY_PRICE;
        const token = race.invite.token;
        race.invite = null;
        beginRace('friend', token);
        race.hostPeer = myPeerToken;
        return;
      }
      if (Date.now() > race.invite.expires) {
        race.invite = null;
        sendRacePresence(null);
        toast('Undangan balapan kedaluwarsa.');
      }
      return;
    }
    if (race.invite) return;
    const incoming = connectedPeers().map(p => p.presence).find(p => p && p.race && p.race.invite && p.race.to === myPeerToken && p.race.expires > Date.now());
    if (!incoming) return;
    const payload = incoming.race;
    race.invite = { token: payload.invite, peer: incoming.pid, from: payload.from, name: payload.name, fee: payload.fee || ENTRY_PRICE, incoming: true, expires: payload.expires };
    if (!race.visitPaid || !race.inStadium) {
      toast('Masuk stadion dan beli tiket sebelum menerima undangan balapan.');
      sendRacePresence({ invite: payload.invite, accepted: false, to: payload.from, name: myName });
      race.invite = null;
      return;
    }
    showInvitePanel('Undangan dari ' + (payload.name || 'teman') + '. Biaya pendaftaran ' + fmt(payload.fee || ENTRY_PRICE) + ' akan dipotong jika diterima.');
  }

  function captureEntryState() {
    const state = { x: pl.x, z: pl.z, y: pl.y, angle: pl.ang, car: null, carPosition: null, carRotation: null };
    const car = cars[0];
    if (car && car.visible && typeof seatCount === 'function' && seatCount(0) === 0 &&
        Math.hypot(car.position.x - pl.x, car.position.z - pl.z) <= 22) {
      state.car = car;
      state.carPosition = car.position.clone();
      state.carRotation = car.rotation.clone();
    }
    return state;
  }

  function safeExitSpot(x, z) {
    const y = floorY(x, z), candidate = { x, z, y };
    if (push(candidate, .48) || trapped(candidate.x, candidate.z, y, .48)) return null;
    return { x: candidate.x, z: candidate.z, y };
  }

  function findStadiumExitSpot() {
    const entry = race.entryState;
    if (!entry) return null;
    const origins = [];
    if (entry.car) {
      const car = entry.car;
      const position = car.visible ? car.position : entry.carPosition;
      const angle = car.visible ? car.rotation.y : entry.carRotation.y;
      if (position) {
        for (const side of [-1, 1, -1.6, 1.6]) {
          origins.push({
            x: position.x + Math.cos(angle) * side * 2.8,
            z: position.z - Math.sin(angle) * side * 2.8
          });
        }
        origins.push({ x: position.x, z: position.z });
      }
    }
    origins.push({ x: entry.x, z: entry.z });
    for (const origin of origins) {
      const spot = safeExitSpot(origin.x, origin.z);
      if (spot) return spot;
      const nearby = findFreeSpot(origin.x, origin.z, floorY(origin.x, origin.z), .48, 1.5, 8);
      if (nearby) return { x: nearby.x, z: nearby.z, y: floorY(nearby.x, nearby.z) };
    }
    return null;
  }

  function confirmLeaveStadium() {
    if (!race.inStadium) return;
    if (race.active) {
      toast('Selesaikan balapan sebelum keluar dari stadion.');
      return;
    }
    if (pl.car || (typeof P3.onFoot === 'function' && !P3.onFoot())) {
      toast('Berdiri dan keluar dari kendaraan sebelum meninggalkan stadion.');
      return;
    }
    showExitPanel();
  }

  // Masuk ke ruang tengah stadion (membayar tiket jika belum). Mengembalikan true bila berhasil.
  function enterStadium() {
    if (!race.visitPaid) {
      if (money < TICKET_PRICE) {
        toast('Uang tidak cukup untuk tiket stadion: ' + fmt(TICKET_PRICE) + '.');
        return false;
      }
      money -= TICKET_PRICE;
      race.visitPaid = true;
    }
    if (!race.inStadium) race.entryState = captureEntryState();
    race.inStadium = true;
    movePlayer(1730, -1006, 0);
    return true;
  }

  // E di pintu gerbang: tampilkan pilihan (AI / multiplayer / menonton / batal)
  function openGatePanel() {
    if (race.inStadium) { registrationMenu(); return; }
    if (race.active || race.invite) { toast('Pendaftaran balapan sedang berlangsung.'); return; }
    showGatePanel();
  }

  function gateWatch() {
    closePanel();
    if (enterStadium()) toast('Tiket diterima. Selamat menonton! Tekan E di loket pendaftaran jika ingin ikut balapan.');
  }

  function gateRace(mode) {
    const need = TICKET_PRICE + ENTRY_PRICE;
    if (money < need) {
      toast('Uang belum cukup. Tiket + pendaftaran balapan ' + fmt(need) + '.');
      return;
    }
    if (mode === 'ai') {
      if (!pl.car && hasRemoteDriver(cars.indexOf(race.player))) {
        toast('Mobil grid sedang digunakan pemain lain. Coba lagi setelah mobil kosong.');
        return;
      }
      if (!enterStadium()) return;
      startRegisteredRace('ai');
    } else {
      if (!peersForRace().length) {
        toast('Belum ada pemain lain yang online di room ini.');
        return;
      }
      if (!enterStadium()) return;
      showPeerPanel();
    }
  }

  function leaveStadium() {
    if (!race.inStadium || race.active) return;
    if (pl.car || (typeof P3.onFoot === 'function' && !P3.onFoot())) {
      toast('Berdiri dan keluar dari kendaraan sebelum meninggalkan stadion.');
      return;
    }
    const spot = findStadiumExitSpot();
    if (!spot) {
      toast('Lokasi keluar aman tidak ditemukan. Coba bergerak ke area yang lebih terbuka.');
      return;
    }
    race.inStadium = false;
    race.visitPaid = false;
    movePlayer(spot.x, spot.z, race.entryState.angle);
    pl.y = spot.y;
    pl.g.position.y = spot.y;
    race.entryState = null;
    closePanel();
    toast('Kamu kembali ke gerbang Grand Prix. Tiket diperlukan untuk masuk lagi.');
  }

  function registerSpots() {
    P3.spot({ id: 'intl-access-entry', x: 1780, z: GATE_Z + 12, r: 14, when: () => !race.inStadium && !race.active, label: '🏟️ Gerbang Grand Prix: bertanding / menonton', fn: openGatePanel });
    P3.spot({ id: 'intl-stadium-entry', x: 1780, z: -955, r: 5.5, when: () => !race.inStadium && !race.active, label: 'Beli tiket / masuk stadion', fn: openGatePanel });
    P3.spot({ id: 'intl-stadium-exit', x: 1780, z: -982, r: 4, when: () => race.inStadium && !race.active, label: 'Keluar dari stadion', fn: confirmLeaveStadium });
    P3.spot({ id: 'intl-register', x: 1730, z: -1011, r: 5.6, when: () => race.inStadium && true, label: 'Daftar balapan / keluar stadion', fn: registrationMenu });
    P3.spot({
      id: 'intl-vip-ramp-up', x: 1894, z: -1108, y: .8, r: 5,
      when: () => race.inStadium && pl.y < VIP_DECK_Y - 2,
      label: 'Naik ramp ke balkon VVIP', fn: enterVipDeck
    });
    P3.spot({
      id: 'intl-vip-ramp-down', x: 1886, z: -1040, y: VIP_DECK_Y, r: 4.5,
      when: () => race.inStadium && pl.y >= VIP_DECK_Y - 2,
      label: 'Turun ramp ke tribun', fn: leaveVipDeck
    });
    const inside = () => race.inStadium && !race.active;
    P3.spot({ id: 'intl-kantin', x: 1790, z: -1012.5, y: 0, r: 4.8, when: inside, label: '🍴 Kantin Stadion: beli makanan & minuman', fn: () => openFoodMenu('kantin') });
    P3.spot({ id: 'intl-vending-a', x: 1803.6, z: -1008.8, y: 0, r: 3.6, when: inside, label: '🥤 Vending machine: beli minuman', fn: () => openFoodMenu('vending') });
    P3.spot({ id: 'intl-vending-b', x: 1701.7, z: -948, y: 0, r: 3.6, when: inside, label: '🥤 Vending machine: beli minuman', fn: () => openFoodMenu('vending') });
    P3.spot({ id: 'intl-vipbar', x: 1870, z: -1081.6, y: VIP_DECK_Y, r: 4.8, when: () => inside() && pl.y >= VIP_DECK_Y - 1, label: '🥂 VIP Lounge Bar: pesan minuman & hidangan', fn: () => openFoodMenu('vipbar') });
    P3.spot({ id: 'intl-vip', x: 1851, z: -1030, r: 4.5, when: () => race.inStadium && pl.y >= VIP_DECK_Y - 1, label: 'Jelajahi balkon VVIP', fn: () => toast('Balkon VVIP terbuka: kursi premium dan kaca lebar menghadap lintasan.') });
  }

  // ===================================================================
  // Fasilitas & visual tambahan: loket pendaftaran, kantin, vending machine,
  // VIP bar, ramp animasi, dekorasi tribun/VIP dan sirkuit.
  // ===================================================================
  const fx = { rampTex: null, trophy: null, flags: [], reg: null, live: null, regT: 0, ride: null };
  let fxSeed = 11;
  const fxRnd = () => (fxSeed = (fxSeed * 16807) % 2147483647) / 2147483647;

  function fxTex(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    return { tex, ctx, w, h };
  }

  function fxFit(c, text, size, maxW, weight) {
    let s = size;
    for (;;) {
      c.font = (weight || 'bold') + ' ' + s + 'px Arial';
      if (c.measureText(text).width <= maxW || s <= 10) break;
      s -= 2;
    }
  }

  function fxSign(text, sub, w, h, bg, fg, accent) {
    return fxTex(w, h, c => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      c.strokeStyle = accent || fg; c.lineWidth = Math.max(3, h / 28);
      c.strokeRect(h / 14, h / 14, w - h / 7, h - h / 7);
      c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
      fxFit(c, text, Math.round(sub ? h * .42 : h * .5), w * .86);
      c.fillText(text, w / 2, sub ? h * .38 : h / 2);
      if (sub) {
        c.fillStyle = accent || fg;
        fxFit(c, sub, Math.round(h * .22), w * .86, 'normal');
        c.fillText(sub, w / 2, h * .74);
      }
    }).tex;
  }

  function fxGlow(color, k) {
    return material(color, { emissive: color, emissiveIntensity: k == null ? 1 : k, roughness: .45 });
  }

  function fxPlane(g, tex, w, h, x, y, z, ry, transparent) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !!transparent }));
    m.position.set(x, y, z);
    m.rotation.y = ry || 0;
    g.add(m);
    return m;
  }

  function fxLamp(g, color, intensity, dist, x, y, z) {
    const l = new THREE.PointLight(color, intensity, dist);
    l.position.set(x, y, z);
    g.add(l);
    if (typeof LB !== 'undefined' && LB.L) LB.L.push(l);
    return l;
  }

  function fxProp(ax, az, bx, bz, r, y0, h) {
    race.walls.push(segment([ax, az], [bx, bz], r, y0, h, 'stadium-prop'));
  }

  function fxNpc(g, x, y, z, ry, shirt, hair) {
    if (typeof human !== 'function') return null;
    try {
      const h = human({ shirt, pants: '#222c3a', hair: hair || '#1a120c' });
      h.position.set(x, y, z);
      h.rotation.y = ry;
      g.add(h);
      return h;
    } catch (e) { return null; }
  }

  function fxRegisterMenus() {
    if (typeof MENU === 'undefined') return;
    const defs = {
      kantin: { title: '🍴 Kantin Stadion', items: [['Nasi Kotak Stadion', 22000, 0, '🍱'], ['Burger Pit Stop', 28000, 0, '🍔'], ['Hot Dog Grand Prix', 20000, 0, '🌭'], ['Kentang Goreng', 15000, 0, '🍟'], ['Es Teh Dingin', 6000, 0, '🧋']] },
      vending: { title: '🥤 Vending Machine', items: [['Air Mineral', 5000, 0, '💧'], ['Soda Kaleng', 9000, 0, '🥤'], ['Minuman Energi', 14000, 0, '⚡'], ['Keripik Kentang', 10000, 0, '🥔'], ['Cokelat Batang', 12000, 0, '🍫']] },
      vipbar: { title: '🥂 VIP Lounge Bar', items: [['Mocktail Podium', 45000, 0, '🍹'], ['Sparkling Juice', 60000, 0, '🥂'], ['Steak Slider Platter', 85000, 0, '🥩'], ['Kopi Barista Premium', 38000, 0, '☕']] }
    };
    const heal = { 'Nasi Kotak Stadion': 35, 'Burger Pit Stop': 30, 'Hot Dog Grand Prix': 24, 'Kentang Goreng': 14, 'Es Teh Dingin': 8, 'Air Mineral': 5, 'Soda Kaleng': 8, 'Minuman Energi': 12, 'Keripik Kentang': 10, 'Cokelat Batang': 12, 'Mocktail Podium': 14, 'Sparkling Juice': 16, 'Steak Slider Platter': 38, 'Kopi Barista Premium': 14 };
    if (typeof HEAL !== 'undefined') Object.assign(HEAL, heal);
    for (const k in defs) {
      MENU[k] = defs[k];
      if (typeof inventoryCatalog !== 'undefined' && typeof foodIdOf === 'function') {
        for (const it of defs[k].items) inventoryCatalog[foodIdOf(it[0])] = { name: it[0], icon: it[3], type: 'food', heal: heal[it[0]] || 10, price: it[1] };
      }
    }
  }

  function openFoodMenu(id) {
    if (race.active) { toast('Selesaikan balapan dulu.'); return; }
    if (typeof openMenu !== 'function' || typeof MENU === 'undefined' || !MENU[id]) { toast('Menu belum tersedia.'); return; }
    openMenu({ id });
  }

  function fxVending(g, x, z, ry, accent, title) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.rotation.y = ry;
    addBox(root, 0, 1.15, 0, 1.5, 2.3, 1, material('#1b2430', { metalness: .3, roughness: .5 }));
    const t = fxTex(128, 256, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, accent); gr.addColorStop(1, '#0a1119');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 16px Arial'; c.fillText(title, w / 2, 24);
      const cols = ['#ff5a4d', '#4db8ff', '#ffd23f', '#6ee07a'];
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
        c.fillStyle = cols[(r + k) % 4]; c.fillRect(14 + k * 26, 40 + r * 38, 18, 28);
        c.fillStyle = '#ffffff66'; c.fillRect(16 + k * 26, 42 + r * 38, 4, 24);
      }
      c.fillStyle = '#05080c'; c.fillRect(12, 202, 104, 40);
      c.fillStyle = '#7dffb0'; c.font = 'bold 15px monospace'; c.fillText('TEKAN E', w / 2, 228);
    });
    fxPlane(root, t.tex, 1.34, 2.1, 0, 1.18, .51, 0);
    addBox(root, 0, 2.34, .1, 1.56, .1, 1.1, material('#0d131a'));
    addBox(root, 0, 2.2, .53, 1.3, .06, .04, fxGlow('#a6f3ff', 1.6));
    g.add(root);
    const c = Math.cos(ry), s = Math.sin(ry);
    fxProp(x - .75 * c, z + .75 * s, x + .75 * c, z - .75 * s, .5, 0, 2.3);
  }

  function fxBuildKantin(g) {
    const cx = 1790, cz = -1006, W = 14;
    const body = material('#e9e4d8'), red = material('#c8372e'), white = material('#f4f1ea'), dark = material('#1d2630');
    addBox(g, cx, 1.6, cz + 1.95, W, 3.2, .25, body);
    for (const sx of [-1, 1]) addBox(g, cx + sx * (W / 2 - .1), 1.6, cz, .25, 3.2, 4, body);
    addBox(g, cx, .55, cz - 1.95, W, 1.1, .45, material('#4a3b30'));
    addBox(g, cx, 1.14, cz - 2.05, W + .3, .1, 1.1, material('#b9bcc0', { metalness: .4 }));
    addBox(g, cx, 2.75, cz - 1.95, W, 1, .45, body);
    addBox(g, cx, 3.35, cz, W + 1, .25, 4.8, dark);
    for (let i = 0; i < 7; i++) {
      const stripe = addBox(g, cx - 6.5 + i * 2.17, 3.12, cz - 3.4, 2.17, .1, 2.2, i % 2 ? white : red);
      stripe.rotation.x = -.18;
    }
    const board = fxSign('KANTIN STADION', 'makan · minum · camilan  |  tekan E', 640, 120, '#14202c', '#ffd23f', '#7dffb0');
    fxPlane(g, board, 12, 2.25, cx, 4.75, cz - 2.2, Math.PI);
    for (const sx of [-5.4, 5.4]) addBox(g, cx + sx, 4.0, cz - 2.0, .2, 1.4, .2, dark);
    const menu = fxTex(512, 256, (c, w, h) => {
      c.fillStyle = '#10161d'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd23f'; c.textAlign = 'center'; c.font = 'bold 30px Arial'; c.fillText('MENU HARI INI', w / 2, 42);
      c.fillStyle = '#e8eef5'; c.font = '24px Arial'; c.textAlign = 'left';
      ['Nasi Kotak Stadion  Rp22.000', 'Burger Pit Stop  Rp28.000', 'Hot Dog Grand Prix  Rp20.000', 'Kentang Goreng  Rp15.000', 'Es Teh Dingin  Rp6.000'].forEach((t, i) => c.fillText(t, 24, 88 + i * 34));
    });
    fxPlane(g, menu.tex, 10, 3.6, cx, 2.0, cz + 1.8, Math.PI);
    for (let i = 0; i < 9; i++) addBox(g, cx - 5.6 + i * 1.4, 1.5, cz + 1.7, 1, .6, .5, material(['#d85a3a', '#e8b83a', '#58a56b', '#4b9bd2'][i % 4]));
    fxNpc(g, cx - 2.5, 0, cz + .2, Math.PI, '#c8372e');
    fxNpc(g, cx + 2.8, 0, cz + .2, Math.PI, '#f2f2f2', '#4a3020');
    fxLamp(g, 0xffd9a0, 1.4, 22, cx, 2.8, cz - .5);
    fxProp(cx - W / 2, cz - 2.1, cx + W / 2, cz - 2.1, .35, 0, 3.2);
    fxProp(cx - W / 2, cz - 2.1, cx - W / 2, cz + 2, .2, 0, 3.2);
    fxProp(cx + W / 2, cz - 2.1, cx + W / 2, cz + 2, .2, 0, 3.2);
    for (let i = 0; i < 3; i++) fxVending(g, 1802 + i * 1.65, -1004.6, Math.PI, ['#d8382f', '#2d8fd8', '#2fbf71'][i], ['SODA', 'AIR', 'ENERGI'][i]);
    fxLamp(g, 0x9fe8ff, 1.2, 14, 1804, 2.6, -1009);
    fxVending(g, 1700, -943.6, Math.PI, '#2d8fd8', 'MINUM');
    fxVending(g, 1701.7, -943.6, Math.PI, '#d8382f', 'SODA');
    fxVending(g, 1703.4, -943.6, Math.PI, '#e8a91f', 'SNACK');
    fxLamp(g, 0x9fe8ff, 1.1, 14, 1701.7, 2.8, -947);
  }

  function fxBuildVipBar(g) {
    const Y = VIP_DECK_Y, x0 = 1862, x1 = 1878, cx = (x0 + x1) / 2;
    addBox(g, cx, Y + .55, -1086, 16, 1.1, 1.2, material('#2b2018', { roughness: .4 }));
    addBox(g, cx, Y + 1.13, -1086, 16.3, .1, 1.5, material('#d6b66f', { metalness: .5, roughness: .3 }));
    addBox(g, cx, Y + 1.3, -1085.8, 15, .05, .1, fxGlow('#36dfff', 1.4));
    addBox(g, cx, Y + 1.4, -1093.6, 16, 2.8, .5, material('#1b1f26'));
    for (let i = 0; i < 16; i++) {
      addBox(g, x0 + .8 + i, Y + 1.0, -1093.3, .28, .5, .28, fxGlow(['#ffb23f', '#ff5a8a', '#4dd0ff', '#7dff9a'][i % 4], .9));
      addBox(g, x0 + .8 + i, Y + 1.7, -1093.3, .28, .5, .28, fxGlow(['#ff8a3f', '#6fd0ff', '#ffd23f', '#c58aff'][i % 4], .9));
    }
    addBox(g, cx, Y + 2.9, -1093.3, 16, .08, .12, fxGlow('#ffd9a0', 1.6));
    const stoolM = material('#673349');
    for (let i = 0; i < 5; i++) {
      const sx = x0 + 2 + i * 3, seat = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .12, 14), stoolM);
      seat.position.set(sx, Y + .85, -1084); g.add(seat);
      addBox(g, sx, Y + .42, -1084, .08, .84, .08, material('#b9bcc0', { metalness: .5 }));
    }
    fxNpc(g, cx, Y, -1089.6, 0, '#14181f');
    const s = fxSign('VIP LOUNGE BAR', 'minuman & hidangan premium  |  tekan E', 640, 120, '#0e1620', '#f1d68e', '#63e5ff');
    fxPlane(g, s, 9, 1.7, cx, Y + 4.1, -1093.5, 0);
    fxProp(x0, -1086, x1, -1086, .7, Y, 1.2);
    fxProp(x0, -1093.8, x1, -1093.8, .3, Y, 2.8);
    fxProp(x0, -1086, x0, -1093.8, .2, Y, 2.8);
    fxProp(x1, -1086, x1, -1093.8, .2, Y, 2.8);
    fxLamp(g, 0xffd9a0, 1.2, 26, cx, Y + 3.4, -1088);
    for (const x of [1838, 1864]) {
      const ch = new THREE.Group();
      ch.position.set(x, Y + 5.1, -1052);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), fxGlow('#ffe2a5', 1.5));
        b.position.set(Math.cos(a) * .9, -.2 - (i % 2) * .35, Math.sin(a) * .9); ch.add(b);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.9, .04, 6, 20), material('#d6b66f', { metalness: .6 }));
      ring.rotation.x = Math.PI / 2; ch.add(ring);
      addBox(ch, 0, .45, 0, .05, .9, .05, material('#d6b66f'));
      g.add(ch);
    }
    const live = fxTex(512, 256, () => {});
    fx.live = live;
    fxPlane(g, live.tex, 12, 6, 1824, Y + 3.7, -1099.6, 0);
    fxPlane(g, live.tex, 12, 6, 1878.2, Y + 3.7, -1099.6, 0);
    fxDrawLive();
    addBox(g, 1851, Y - 1.1, -1015.4, 78, 1.1, .5, material('#1b2430'));
    addBox(g, 1851, Y - .55, -1015.15, 78, .08, .06, fxGlow('#63e5ff', 1.6));
    const down = fxGlow('#fff2c4', 1.6);
    for (let x = 1816; x <= 1888; x += 6) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .08, 12), down);
      d.position.set(x, Y - .06, -1022); g.add(d);
      const d2 = d.clone(); d2.position.z = -1090; g.add(d2);
    }
    for (const x of [1814, 1888]) for (const z of [-1098, -1017]) {
      addBox(g, x, Y - 2.2, z, 1.9, .5, 1.9, material('#d6b66f', { metalness: .4 }));
    }
    const rail = fxGlow('#ffd23f', 1.2);
    for (let z = -1106; z <= -1044; z += 7) {
      const y = .23 + (z + 1110) / 70 * (Y - .23);
      for (const x of [1889.7, 1898.3]) addBox(g, x, y + 1.25, z, .16, .2, .16, rail);
    }
    addBox(g, 1851, Y + 6.35, -1013.9, 78.4, .12, .25, fxGlow('#36dfff', 1.5));
    fxLamp(g, 0x63e5ff, 1.2, 40, 1851, Y - 1.5, -1020);
  }

  function fxDrawLive() {
    const L = fx.live;
    if (!L) return;
    const c = L.ctx, w = L.w, h = L.h;
    c.fillStyle = '#06131d'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2fd6ff'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10);
    c.textAlign = 'center'; c.fillStyle = '#ffd23f'; c.font = 'bold 30px Arial';
    c.fillText('LIVE TIMING', w / 2, 44);
    c.textAlign = 'left'; c.font = '22px Arial';
    let rows = [];
    if (race.active) {
      rows = [{ n: myName || 'Kamu', l: race.lap }].concat(race.ai.filter(op => op.car.visible).map(op => ({ n: op.name, l: op.lap })));
      rows.sort((a, b) => b.l - a.l);
      rows.slice(0, 6).forEach((r, i) => {
        c.fillStyle = i === 0 ? '#7dffb0' : '#e8eef5';
        c.fillText((i + 1) + '. ' + String(r.n).slice(0, 14), 28, 84 + i * 28);
        c.textAlign = 'right'; c.fillText('LAP ' + r.l + '/' + LAPS, w - 28, 84 + i * 28); c.textAlign = 'left';
      });
    } else {
      c.fillStyle = '#e8eef5'; c.textAlign = 'center';
      c.fillText('Menunggu balapan berikutnya...', w / 2, 120);
      c.fillStyle = '#75d9ff'; c.fillText('Daftar di loket · 6 lap', w / 2, 160);
    }
    L.tex.needsUpdate = true;
  }

  function fxDrawReg() {
    const R = fx.reg;
    if (!R) return;
    const c = R.ctx, w = R.w, h = R.h;
    let online = 0;
    try { online = peersForRace().length; } catch (e) { online = 0; }
    c.fillStyle = '#06131d'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2fd6ff'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10);
    c.textAlign = 'center'; c.fillStyle = '#ffd23f'; c.font = 'bold 30px Arial';
    c.fillText('LOKET PENDAFTARAN', w / 2, 46);
    c.fillStyle = race.active ? '#ff6b5a' : '#7dffb0'; c.font = 'bold 25px Arial';
    c.fillText(race.active ? 'BALAPAN BERLANGSUNG' : race.invite ? 'MENUNGGU UNDANGAN' : 'PENDAFTARAN DIBUKA', w / 2, 92);
    c.fillStyle = '#e8eef5'; c.font = '20px Arial';
    c.fillText('6 lap · grid 6 mobil · biaya ' + fmt(ENTRY_PRICE), w / 2, 132);
    c.fillStyle = '#75d9ff';
    c.fillText('Pemain online: ' + online + '  ·  Tiket ' + fmt(TICKET_PRICE), w / 2, 166);
    R.tex.needsUpdate = true;
  }

  function fxBuildRegistration(g) {
    const hallFloor = material('#5b1f33', { roughness: .85 });
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(44, .03, 22), hallFloor);
    carpet.position.set(1730, .4, -1012); carpet.receiveShadow = true; g.add(carpet);
    for (const z of [-1001.8, -1022.2]) addBox(g, 1730, .42, z, 44, .02, .35, fxGlow('#ffd23f', .8));
    for (const x of [1708.2, 1751.8]) addBox(g, x, .42, -1012, .35, .02, 20.4, fxGlow('#ffd23f', .8));
    addBox(g, 1730, 3.2, -1021.8, 40, 6.4, .4, material('#16202b'));
    addBox(g, 1730, .9, -1021.5, 40, 1.8, .15, material('#2a3644'));
    addBox(g, 1730, 6.5, -1021.5, 40.4, .12, .3, fxGlow('#36dfff', 1.5));
    addBox(g, 1730, 1.85, -1021.5, 40, .08, .08, fxGlow('#ffd23f', 1.2));
    fxProp(1710, -1021.8, 1750, -1021.8, .3, 0, 6.4);
    const counterTop = material('#d6b66f', { metalness: .5, roughness: .3 });
    addBox(g, 1730, .55, -1017, 28, 1.1, 1.3, material('#1c2733', { metalness: .2 }));
    addBox(g, 1730, 1.13, -1017.05, 28.4, .1, 1.7, counterTop);
    addBox(g, 1730, 1.18, -1016.4, 28, .04, .06, fxGlow('#36dfff', 1.5));
    const glass = material('#9fdcf0', { transparent: true, opacity: .22, side: THREE.DoubleSide, roughness: .1 });
    for (let i = 0; i < 4; i++) {
      const x = 1716 + i * 9.333;
      addBox(g, x, 2.1, -1017.4, .25, 2, .25, counterTop);
      if (i < 3) { const p = new THREE.Mesh(new THREE.BoxGeometry(9.1, 1.5, .08), glass); p.position.set(x + 4.67, 2.35, -1017.4); g.add(p); }
    }
    const names = ['LOKET 1', 'LOKET 2', 'LOKET 3'], subs = ['Lawan 5 AI', 'Multiplayer', 'Info & Hadiah'];
    for (let i = 0; i < 3; i++) {
      const x = 1720.7 + i * 9.333;
      fxPlane(g, fxSign(names[i], subs[i], 512, 128, '#0a1824', ['#7dffb0', '#63e5ff', '#ffd23f'][i], '#ffffff'), 6.6, 1.65, x, 4.0, -1021.3, 0);
      fxNpc(g, x, .38, -1019.6, 0, ['#1f4f8f', '#1f4f8f', '#7a2a3f'][i], ['#24180f', '#4a3020', '#141414'][i]);
    }
    for (const x of [1716, 1744]) fxProp(x, -1017, x, -1021.8, .3, 0, 3);
    fxProp(1716, -1017, 1744, -1017, .5, 0, 2.4);
    const reg = fxTex(512, 192, () => {});
    fx.reg = reg;
    fxPlane(g, reg.tex, 9.5, 3.56, 1704.5, 3.4, -1021.2, 0);
    fxPlane(g, fxSign('6 LAP · 5 AI', 'hadiah juara menanti', 512, 192, '#12203a', '#ffd23f', '#63e5ff'), 9.5, 3.56, 1755.5, 3.4, -1021.2, 0);
    fxDrawReg();
    const post = material('#d6b66f', { metalness: .5 }), rope = material('#8a1c2e');
    for (let i = 0; i < 5; i++) {
      const x = 1718 + i * 6;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 1, 8), post); p.position.set(x, .9, -1010.5); g.add(p);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), post); cap.position.set(x, 1.45, -1010.5); g.add(cap);
      if (i < 4) addBox(g, x + 3, 1.2, -1010.5, 6, .06, .06, rope);
    }
    const bench = material('#3d2c24'), cushion = material('#7a2a3f');
    for (const [x, z] of [[1696, -1010], [1764 - 6, -1010]]) {
      addBox(g, x, .8, z, 6, .2, 1.4, cushion);
      addBox(g, x, 1.2, z - .6, 6, .8, .2, cushion);
      for (const s of [-2.6, 2.6]) addBox(g, x + s, .55, z, .15, .5, 1.2, bench);
      fxProp(x - 3, z, x + 3, z, .75, 0, 1.1);
    }
    const green = material('#2f7a54'), pot = material('#2a3440');
    for (const [x, z] of [[1688, -1006], [1752, -1006], [1688, -1070], [1752, -1070]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.7, .55, .9, 12), pot); p.position.set(x, .85, z); g.add(p);
      const l = new THREE.Mesh(new THREE.ConeGeometry(1, 2.6, 9), green); l.position.set(x, 2.5, z); g.add(l);
      fxProp(x - .5, z, x + .5, z, .6, 0, 2.5);
    }
    for (const z of [-1034, -1052]) {
      fxPlane(g, fxSign(z === -1034 ? 'ENAM LAP · LAWAN 5 AI' : 'UNDANG TEMANMU', z === -1034 ? 'siapa tercepat di sirkuit?' : 'multiplayer online', 640, 240, '#12203a', '#ffd23f', '#63e5ff'), 9, 3.4, 1681.8, 3.4, z, Math.PI / 2);
    }
    const tp = new THREE.Group();
    tp.position.set(1745, 0, -1032);
    addBox(tp, 0, .6, 0, 3, 1.2, 3, material('#1c2733'));
    const gl = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 2.8), material('#9fdcf0', { transparent: true, opacity: .2, roughness: .1 }));
    gl.position.y = 2.4; tp.add(gl);
    const trophy = new THREE.Group();
    trophy.position.y = 1.45;
    const gold = material('#f0c24b', { metalness: .85, roughness: .25, emissive: '#6b4a00', emissiveIntensity: .35 });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.55, .25, .8, 14), gold); cup.position.y = 1.1; trophy.add(cup);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, .6, 10), gold); stem.position.y = .5; trophy.add(stem);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.4, .45, .15, 12), gold); base.position.y = .1; trophy.add(base);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.22, .04, 6, 12), gold); h.position.set(s * .6, 1.15, 0); trophy.add(h); }
    tp.add(trophy);
    g.add(tp);
    fx.trophy = trophy;
    fxLamp(g, 0xffd278, 1.3, 14, 1745, 3.6, -1032);
    fxProp(1743.5, -1032, 1746.5, -1032, 1.3, 0, 2.5);
    addBox(g, 1721, 5.2, -1012, 6, .12, .5, fxGlow('#fff2c4', 1.4));
    addBox(g, 1739, 5.2, -1012, 6, .12, .5, fxGlow('#fff2c4', 1.4));
    addBox(g, 1730, 5.9, -1012, 30, .15, .15, material('#202b36'));
    fxLamp(g, 0xfff0cc, 1.5, 36, 1722, 4.8, -1010);
    fxLamp(g, 0xfff0cc, 1.5, 36, 1738, 4.8, -1010);
    for (const x of [1710, 1750]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 6, 8), material('#cfd5da'));
      pole.position.set(x, 3.4, -1004); g.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: fxTex(128, 72, (c, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#111'; c.fillRect(i * w / 8, j * h / 4, w / 8, h / 4); } }).tex, side: THREE.DoubleSide }));
      flag.position.set(x + 1.65, 5.2, -1004); g.add(flag);
      fx.flags.push({ m: flag, base: 0, ph: x });
    }
  }

  function fxBuildStands(g) {
    const wings = [[1680, 1774, '#2fd6ff'], [1786, 1880, '#ffb23f']];
    const strip = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), fxGlow('#ffffff', 1.1), 30);
    let n = 0;
    const o = new THREE.Object3D(), col = new THREE.Color();
    if (strip.instanceColor === undefined) strip.setColorAt(0, col.set('#ffffff'));
    for (let row = 0; row < 15; row++) {
      const z = -970 - row * 2.2, top = .48 + row * .82;
      for (const [x0, x1, c] of wings) {
        o.position.set((x0 + x1) / 2, top - .42, z + 1.13);
        o.rotation.set(0, 0, 0); o.scale.set(x1 - x0 - .4, .07, .05); o.updateMatrix();
        strip.setMatrixAt(n, o.matrix); strip.setColorAt(n, col.set(c)); n++;
      }
    }
    strip.count = n;
    if (strip.instanceColor) strip.instanceColor.needsUpdate = true;
    strip.frustumCulled = false;
    g.add(strip);
    const railM = material('#cfd5da', { metalness: .5, roughness: .35 });
    for (const [x0, x1] of wings) {
      addBox(g, (x0 + x1) / 2, 12.95, -1002.5, x1 - x0, .08, .08, railM);
      addBox(g, (x0 + x1) / 2, 12.45, -1002.5, x1 - x0, .08, .08, railM);
      for (let x = x0 + 1; x <= x1; x += 6) addBox(g, x, 12.45, -1002.5, .08, 1.0, .08, railM);
    }
    const roofM = material('#dfe5ea', { metalness: .2, roughness: .5 }), roofDark = material('#2a3541');
    for (const [x0, x1, c] of wings) {
      const cx = (x0 + x1) / 2, w = x1 - x0 + 4;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, .5, 31), roofM);
      slab.position.set(cx, 19.2, -988.5); slab.rotation.x = -.05; g.add(slab);
      addBox(g, cx, 18.75, -973.2, w, .6, .35, roofDark);
      addBox(g, cx, 18.5, -973.4, w - 2, .09, .09, fxGlow(c, 1.6));
      for (const z of [-980, -990, -999]) addBox(g, cx, 18.9 + (z + 988) * -.05, z, w - 3, .1, .35, fxGlow('#fff7dc', 1.3));
      for (let k = 0; k < 4; k++) {
        const px = x0 + 8 + k * ((x1 - x0 - 16) / 3);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(.55, .7, 19, 10), roofDark);
        col.position.set(px, 9.5, -1003.6); g.add(col);
        fxProp(px - .6, -1003.6, px + .6, -1003.6, .7, 0, 19);
      }
      fxLamp(g, 0xfff0cc, 1.6, 60, cx - 22, 17.5, -984);
      fxLamp(g, 0xfff0cc, 1.6, 60, cx + 22, 17.5, -984);
    }
    const lampTop = fxGlow('#fff7dc', 1.8);
    for (const [x, z] of [[1650, -950], [1910, -950], [1650, -1130], [1910, -1130]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.5, .8, 38, 10), roofDark);
      pole.position.set(x, 19, z); g.add(pole);
      const head = new THREE.Group(); head.position.set(x, 38.5, z);
      head.rotation.y = Math.atan2(1780 - x, -1030 - z);
      addBox(head, 0, 0, 0, 7, 3.2, .4, roofDark);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) addBox(head, -2.2 + i * 2.2, -.8 + j * 1.6, .26, 1.6, 1.1, .12, lampTop);
      g.add(head);
      fxLamp(g, 0xfff3d0, 1.4, 110, x + (x < 1780 ? 8 : -8), 34, z + (z < -1030 ? 8 : -8));
    }
    const bol = new THREE.InstancedMesh(new THREE.CylinderGeometry(.3, .3, 1, 10), material('#27323e'), 40), cap = new THREE.InstancedMesh(new THREE.SphereGeometry(.34, 8, 6), fxGlow('#63e5ff', 1.6), 40);
    let b = 0;
    for (let x = 1666; x <= 1894; x += 8) {
      if (x > 1764 && x < 1796) continue;
      o.position.set(x, .6, -936.6); o.scale.set(1, 1.2, 1); o.rotation.set(0, 0, 0); o.updateMatrix(); bol.setMatrixAt(b, o.matrix);
      o.position.set(x, 1.3, -936.6); o.scale.set(1, 1, 1); o.updateMatrix(); cap.setMatrixAt(b, o.matrix); b++;
    }
    bol.count = cap.count = b; g.add(bol, cap);
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(8, 34), material('#7b1d2b', { roughness: .9 }));
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(1780, .25, -954); g.add(carpet);
    const paver = fxTex(256, 256, (c, w, h) => {
      c.fillStyle = '#7d868b'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#5f686d'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
      for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(0,0,0,' + (fxRnd() * .06) + ')'; c.fillRect(fxRnd() * w, fxRnd() * h, 3, 3); }
    });
    paver.tex.wrapS = paver.tex.wrapT = THREE.RepeatWrapping; paver.tex.repeat.set(40, 30);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 180), new THREE.MeshStandardMaterial({ map: paver.tex, roughness: .85 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(1780, .236, -1030); floor.receiveShadow = true; g.add(floor);
    for (let i = 0; i < 12; i++) {
      const x = 1672 + i * 21, pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 7, 8), material('#cfd5da'));
      if (x > 1764 && x < 1796) continue;
      pole.position.set(x, 3.5, -939); g.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), new THREE.MeshBasicMaterial({ color: ['#d8382f', '#2d8fd8', '#ffd23f', '#2fbf71'][i % 4], side: THREE.DoubleSide }));
      flag.position.set(x + 1.55, 6, -939); g.add(flag);
      fx.flags.push({ m: flag, base: 0, ph: i * .9 });
    }
  }

  function fxBuildRamp(g) {
    const RZ0 = -1110, RZ1 = -1040, RY0 = .23, rise = VIP_DECK_Y - RY0, run = RZ1 - RZ0;
    const len = Math.hypot(run, rise);
    const tex = fxTex(64, 128, (c, w, h) => {
      c.fillStyle = '#1a2330'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.lineJoin = 'miter';
      c.beginPath(); c.moveTo(8, 30); c.lineTo(w / 2, 62); c.lineTo(w - 8, 30); c.stroke();
      c.globalAlpha = .45;
      c.beginPath(); c.moveTo(8, 84); c.lineTo(w / 2, 116); c.lineTo(w - 8, 84); c.stroke();
    }).tex;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, len / 4);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6.2, len - 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: .7, emissive: '#2a2000', emissiveIntensity: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.receiveShadow = false; m.castShadow = false;
    tex.anisotropy = 8;
    const holder = new THREE.Group();
    holder.position.set(1894, (RY0 + VIP_DECK_Y) / 2, (RZ0 + RZ1) / 2);
    holder.rotation.x = -Math.atan2(rise, run);
    m.position.y = .3;
    holder.add(m);
    g.add(holder);
    fx.rampTex = tex;
  }

  function fxBuildCircuit(g) {
    if (!race.curve) return;
    const curve = race.curve;
    const frame = t => {
      t = ((t % 1) + 1) % 1;
      const p = curve.getPointAt(t), tg = curve.getTangentAt(t);
      return { x: p.x, z: p.z, tx: tg.x, tz: tg.z, nx: tg.z, nz: -tg.x, y: elevationAt(t) };
    };
    const o = new THREE.Object3D(), unit = new THREE.BoxGeometry(1, 1, 1);
    const N = 720;
    const redK = new THREE.InstancedMesh(unit, material('#d8382f'), N * 2), whiteK = new THREE.InstancedMesh(unit, material('#f1eee6'), N * 2);
    let ri = 0, wi = 0;
    for (let i = 0; i < N; i++) {
      const a = frame(i / N), b = frame((i + 1) / N);
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1, ang = Math.atan2(-dz, dx);
      for (const side of [-1, 1]) {
        o.position.set((a.x + b.x) / 2 + a.nx * 20.6 * side, .17 + (a.y + b.y) / 2 + .07, (a.z + b.z) / 2 + a.nz * 20.6 * side);
        o.rotation.set(0, ang, 0); o.scale.set(len + .05, .12, 1.3); o.updateMatrix();
        if (i % 2) whiteK.setMatrixAt(wi++, o.matrix); else redK.setMatrixAt(ri++, o.matrix);
      }
    }
    redK.count = ri; whiteK.count = wi;
    redK.frustumCulled = whiteK.frustumCulled = false;
    redK.receiveShadow = whiteK.receiveShadow = true;
    g.add(redK, whiteK);

    const chk = fxTex(256, 32, (c, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#f6f6f6' : '#111'; c.fillRect(i * w / 32, j * h / 4, w / 32, h / 4); } }).tex;
    const finish = new THREE.Mesh(new THREE.PlaneGeometry(40, 5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: chk, roughness: .8 }));
    finish.position.set(START[0], .275, START[1]); g.add(finish);

    const p0 = race.samples[0], p1 = race.samples[1], a0 = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
    const latX = Math.cos(a0), latZ = -Math.sin(a0), backX = -Math.sin(a0), backZ = -Math.cos(a0);
    const slotTex = fxTex(128, 192, (c, w, h) => {
      c.strokeStyle = '#f4f1ea'; c.lineWidth = 8; c.beginPath();
      c.moveTo(10, 44); c.lineTo(10, 10); c.lineTo(w - 10, 10); c.lineTo(w - 10, 44);
      c.moveTo(10, h - 44); c.lineTo(10, h - 10); c.lineTo(w - 10, h - 10); c.lineTo(w - 10, h - 44); c.stroke();
    }).tex;
    for (let row = 0; row < 3; row++) for (const lane of [-5, 5]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: slotTex, transparent: true, depthWrite: false }));
      m.position.set(p0[0] + latX * lane + backX * (8 + row * 6), .262, p0[1] + latZ * lane + backZ * (8 + row * 6));
      m.rotation.y = a0; g.add(m);
    }

    const tireG = new THREE.CylinderGeometry(.55, .55, .5, 12);
    const tireB = new THREE.InstancedMesh(tireG, material('#161616', { roughness: .95 }), 900), tireW = new THREE.InstancedMesh(tireG, material('#e8e8e8', { roughness: .9 }), 900);
    let tb = 0, tw = 0;
    const M = 440;
    for (let i = 0; i < M; i++) {
      const a = frame(i / M), b = frame((i + 1) / M);
      const turn = (b.tx - a.tx) * a.nx + (b.tz - a.tz) * a.nz;
      if (Math.abs(turn) < .018) continue;
      const off = -Math.sign(turn) * 22.1;
      for (let layer = 0; layer < 2; layer++) {
        o.position.set(a.x + a.nx * off, .17 + a.y + .3 + layer * .5, a.z + a.nz * off);
        o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix();
        if ((i + layer) % 2 && tw < 900) tireW.setMatrixAt(tw++, o.matrix); else if (tb < 900) tireB.setMatrixAt(tb++, o.matrix);
      }
    }
    tireB.count = tb; tireW.count = tw; tireB.frustumCulled = tireW.frustumCulled = false;
    g.add(tireB, tireW);

    const poleCount = 64;
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .32, 13, 8), material('#39434d', { metalness: .4 }), poleCount);
    const heads = new THREE.InstancedMesh(unit, fxGlow('#fff2c4', 1.8), poleCount);
    let pc = 0;
    for (let i = 0; i < poleCount; i++) {
      const t = (i + .3) / poleCount, f = frame(t), side = i % 2 ? 1 : -1;
      const px = f.x + f.nx * 27.5 * side, pz = f.z + f.nz * 27.5 * side;
      if (!isArea(px, pz)) continue;
      o.position.set(px, 6.5 + f.y, pz); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); poles.setMatrixAt(pc, o.matrix);
      o.position.set(px - f.nx * side * 1.8, 13.1 + f.y, pz - f.nz * side * 1.8);
      o.rotation.set(0, Math.atan2(-f.tz, f.tx), 0); o.scale.set(2.8, .3, .9); o.updateMatrix(); heads.setMatrixAt(pc, o.matrix);
      if (pc % 10 === 0) fxLamp(g, 0xfff0cc, 1.1, 70, px - f.nx * side * 4, 12 + f.y, pz - f.nz * side * 4);
      pc++;
    }
    poles.count = heads.count = pc; poles.frustumCulled = heads.frustumCulled = false;
    poles.castShadow = heads.castShadow = false; poles.receiveShadow = heads.receiveShadow = false;
    g.add(poles, heads);

    const sponsors = [['MYTOWN BANK', '#0d3b66', '#ffd23f'], ['TURBO OIL', '#b3261e', '#ffffff'], ['NUSANTARA TYRES', '#111827', '#7dffb0'], ['APEX ENERGY', '#6a1b9a', '#fff176']].map(s => fxSign(s[0], 'official partner', 512, 144, s[1], s[2], '#ffffff'));
    for (let i = 0; i < 16; i++) {
      const f = frame((i + .5) / 16);
      let side = i % 2 ? 1 : -1, bx = f.x + f.nx * 29 * side, bz = f.z + f.nz * 29 * side;
      if (!isArea(bx, bz)) { side = -side; bx = f.x + f.nx * 29 * side; bz = f.z + f.nz * 29 * side; if (!isArea(bx, bz)) continue; }
      const grp = new THREE.Group();
      grp.position.set(bx, f.y, bz);
      grp.rotation.y = Math.atan2(-side * f.nx, -side * f.nz);
      addBox(grp, 0, 3.4, -.15, 12.4, 3.8, .25, material('#1b2430')).castShadow = false;
      fxPlane(grp, sponsors[i % 4], 12, 3.4, 0, 3.4, .01, 0);
      for (const sx of [-5, 5]) addBox(grp, sx, 1.4, -.2, .3, 2.8, .3, material('#39434d')).castShadow = false;
      addBox(grp, 0, 5.4, -.1, 12.4, .12, .4, fxGlow('#ffffff', .9));
      g.add(grp);
    }

    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.28, .38, 2.4, 6), material('#5a4030'), 220);
    const crowns = new THREE.InstancedMesh(new THREE.ConeGeometry(2.1, 5.4, 8), material('#2f6b45'), 220);
    let tr = 0, tries = 0;
    while (tr < 200 && tries < 1500) {
      tries++;
      const f = frame(fxRnd()), side = fxRnd() > .5 ? 1 : -1, off = 34 + fxRnd() * 34;
      const x = f.x + f.nx * off * side, z = f.z + f.nz * off * side;
      if (!isArea(x, z) || (x > 1630 && x < 1930 && z > -1145 && z < -920)) continue;
      let near = false;
      for (const s of race.samples) if ((s[0] - x) * (s[0] - x) + (s[1] - z) * (s[1] - z) < 900) { near = true; break; }
      if (near) continue;
      const sc = .8 + fxRnd() * .7;
      o.position.set(x, 1.2 * sc, z); o.rotation.set(0, 0, 0); o.scale.set(sc, sc, sc); o.updateMatrix(); trunks.setMatrixAt(tr, o.matrix);
      o.position.set(x, 4.6 * sc, z); o.updateMatrix(); crowns.setMatrixAt(tr, o.matrix);
      tr++;
    }
    trunks.count = crowns.count = tr; trunks.frustumCulled = crowns.frustumCulled = false;
    trunks.castShadow = crowns.castShadow = false;
    g.add(trunks, crowns);

    const teams = [['MYTOWN', '#ffd23f'], ['RAPID', '#e74c3c'], ['NUSANTARA', '#34a0d8'], ['APEX', '#f4c542'], ['COMET', '#52b788'], ['RANGER', '#a66cff']];
    for (let i = 0; i < 6; i++) {
      const z = -910 - i * 31, door = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.2), new THREE.MeshStandardMaterial({ color: teams[i][1], emissive: teams[i][1], emissiveIntensity: .35, roughness: .6 }));
      door.position.set(1512.8, 2.3, z); door.rotation.y = -Math.PI / 2; g.add(door);
      fxPlane(g, fxSign('GARASE ' + (i + 1), teams[i][0], 384, 112, '#0e1620', teams[i][1], '#ffffff'), 12, 3.4, 1512.7, 5.2, z, -Math.PI / 2);
      addBox(g, 1512.5, 6.45, z, .3, .12, 18, fxGlow('#fff7dc', 1.4));
      for (let k = 0; k < 3; k++) {
        const tire = new THREE.Mesh(tireG, material(k % 2 ? '#e8e8e8' : '#161616'));
        tire.position.set(1511.2, .45 + k * .5, z + 8.5); g.add(tire);
      }
    }
  }

  function fxBuild() {
    fxRegisterMenus();
    const g = new THREE.Group();
    S.add(g);
    const steps = [fxBuildRegistration, fxBuildKantin, fxBuildStands, fxBuildVipBar, fxBuildRamp, fxBuildCircuit];
    for (const step of steps) {
      try { step(g); } catch (e) { console.error('[Racing] extras failed:', step.name, e); }
    }
  }

  // ----- animasi ramp (jalan naik/turun) -----
  function startRamp(up) {
    if (fx.ride || P3.busy || race.active || !race.inStadium || pl.car || (typeof P3.onFoot === 'function' && !P3.onFoot())) return;
    const RZ0 = -1110, RZ1 = -1040, RY0 = .23;
    const yAt = z => RY0 + (z - RZ0) / (RZ1 - RZ0) * (VIP_DECK_Y - RY0);
    const pts = up
      ? [[pl.x, pl.z, pl.y], [1894, -1106, yAt(-1106)], [1894, -1042, yAt(-1042)], [1886, -1042, VIP_DECK_Y]]
      : [[pl.x, pl.z, pl.y], [1894, -1042, yAt(-1042)], [1894, -1106, yAt(-1106)], [1894, -1108, floorY(1894, -1108)]];
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < .01) continue;
      segs.push({ a, b, len, start: total, ang: Math.atan2(b[0] - a[0], b[1] - a[1]) });
      total += len;
    }
    if (!segs.length) return;
    fx.ride = { t: 0, dur: Math.min(12, Math.max(2.5, total / 8)), total, segs, up };
    P3.busy = true;
    toast(up ? 'Menaiki ramp menuju balkon VVIP...' : 'Menuruni ramp menuju tribun...');
  }

  function updateRide(dt) {
    const r = fx.ride;
    if (!r) return;
    if (race.active || pl.car) { fx.ride = null; P3.busy = false; return; }
    r.t += dt;
    const k = Math.min(1, r.t / r.dur), e = k * k * (3 - 2 * k), d = e * r.total;
    let seg = r.segs[r.segs.length - 1];
    for (const s of r.segs) if (d <= s.start + s.len) { seg = s; break; }
    const f = Math.min(1, Math.max(0, (d - seg.start) / seg.len));
    pl.x = seg.a[0] + (seg.b[0] - seg.a[0]) * f;
    pl.z = seg.a[1] + (seg.b[1] - seg.a[1]) * f;
    pl.y = seg.a[2] + (seg.b[2] - seg.a[2]) * f;
    pl.vy = 0; pl.running = false; pl.ang = seg.ang;
    pl.g.visible = true;
    pl.g.position.set(pl.x, pl.y, pl.z);
    pl.g.rotation.y = seg.ang;
    if (typeof clearKeys === 'function') clearKeys();
    try {
      const u = pl.g.userData, ph = r.t * 7.5, sw = Math.sin(ph) * .55 * (k < 1 ? 1 : 0);
      if (u.hL) u.hL.rotation.x = sw;
      if (u.hR) u.hR.rotation.x = -sw;
      if (u.kL) u.kL.rotation.x = Math.max(0, -sw) * 1.1;
      if (u.kR) u.kR.rotation.x = Math.max(0, sw) * 1.1;
      if (u.sL) u.sL.rotation.x = -sw * .7;
      if (u.sR) u.sR.rotation.x = sw * .7;
    } catch (e) { /* pose opsional */ }
    if (k >= 1) {
      fx.ride = null;
      P3.busy = false;
      try { if (typeof resetHumanPose === 'function') resetHumanPose(pl.g); } catch (e) { /* ignore */ }
      toast(r.up ? 'Kamu tiba di balkon VVIP. Gunakan ramp untuk turun kembali.' : 'Kamu kembali ke area tribun.');
      try { sendNow(); } catch (e) { /* ignore */ }
    }
  }

  function updateFx(dt, now) {
    const t = now / 1000;
    updateRide(dt);
    if (fx.rampTex) fx.rampTex.offset.y = (t * .7) % 1;
    if (fx.trophy) fx.trophy.rotation.y += dt * .9;
    for (const f of fx.flags) f.m.rotation.y = f.base + Math.sin(t * 2.2 + f.ph) * .2;
    fx.regT += dt;
    if (fx.regT > .8) { fx.regT = 0; fxDrawReg(); fxDrawLive(); }
  }

  function init() {
    installWorldHooks();
    buildTrack();
    buildStadium();
    fxBuild();
    buildBoundary();
    buildBridge();
    indexColliders();
    buildCars();
    makeHud();
    makePanel();
    registerSpots();
    race.built = true;
    P3.post.push((dt, now) => {
      try { update(dt, now); }
      catch (e) { console.error('[Racing] update failed', e); }
    });
    window.MYTOWN_RACING = {
      get state() { return { active: race.active, lap: race.lap, checkpoints: race.cpIndex, mode: race.mode, result: race.result }; },
      seatOccupied(index) { return race.spectators.some(visitor => visitor.seatIndex === index); },
      cancel() {
        if (!race.active) return false;
        race.active = false;
        race.checkpoints.forEach(cp => { cp.mesh.visible = false; });
        race.ai.forEach(op => { op.car.visible = false; });
        race.friend.visible = false;
        restoreSavedVehicle();
        pl.car = null; pl.seat = 0; pl.g.visible = true;
        movePlayer(1780, -980, Math.PI);
        race.hud.style.display = 'none';
        sendRacePresence(null);
        toast('Balapan dibatalkan. Tidak ada hadiah.');
        return true;
      }
    };
    console.log('[Racing] International circuit and stadium ready.');
  }

  function boot() {
    if (!window.P3 || !P3.post || !P3.spot || typeof makeCar !== 'function' || typeof money !== 'number') {
      setTimeout(boot, 500);
      return;
    }
    try { init(); }
    catch (e) { console.error('[Racing] setup failed', e); }
  }
  boot();
})();
