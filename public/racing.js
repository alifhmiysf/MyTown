/* MyTown International Circuit */
(function () {
  'use strict';

  const AREA = { x0: 1280, x1: 2360, z0: -1380, z1: -260 };
  const LINK = { x0: 1000, x1: 1780, z0: -304, z1: -264 };
  const START = [1430, -790];
  const CONTROL = [
    START, [1430, -1080], [1480, -1190], [1570, -1230], [2040, -1230],
    [2140, -1190], [2200, -1100], [2200, -930], [2160, -850],
    [2070, -810], [1990, -825], [1940, -880], [1880, -900],
    [1830, -850], [1800, -790], [1740, -745], [1680, -760],
    [1640, -820], [1570, -850], [1500, -830], [1460, -800]
  ];
  const STADIUM = { x0: 1660, x1: 1900, z0: -1120, z1: -940 };
  const VIP_DECK_Y = 20.5;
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
    barriers: [], boundaries: [], samples: [], elevations: [], spectators: [],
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
    node.style.cssText = 'display:none;position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:12;padding:10px 14px;min-width:260px;max-width:90vw;border:1px solid #ffd23f99;border-radius:12px;background:#08121ee8;color:#fff;text-align:center;font:700 13px/1.5 Arial,sans-serif;pointer-events:none;white-space:pre-line';
    document.body.appendChild(node);
    race.hud = node;
    const exit = document.createElement('button');
    exit.id = 'intlExitButton';
    exit.type = 'button';
    exit.textContent = 'Keluar Stadion';
    exit.style.cssText = 'display:none;position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:13;padding:8px 13px;border:1px solid #ffd23f99;border-radius:999px;background:#091522e8;color:#fff;font:700 12px Arial,sans-serif;box-shadow:0 4px 14px #0008;cursor:pointer;pointer-events:auto';
    exit.addEventListener('click', confirmLeaveStadium);
    document.body.appendChild(exit);
    race.exitButton = exit;
  }

  function makePanel() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'display:none;position:fixed;inset:0;z-index:30;background:#03070de8;align-items:center;justify-content:center;padding:18px;font:14px Arial,sans-serif';
    overlay.innerHTML = '<div style="width:min(420px,94vw);padding:22px;border:1px solid #d6b66f88;border-radius:16px;background:linear-gradient(145deg,#182333,#090e17);box-shadow:0 20px 60px #000b;text-align:center"><div style="color:#d6b66f;font-weight:bold;letter-spacing:.18em">MYTOWN GRAND PRIX</div><h2 data-race-title style="margin:9px 0">Pendaftaran balapan</h2><p data-race-copy style="color:#d8e2ee;line-height:1.55"></p><div data-race-options style="display:grid;gap:8px"><button data-mode="ai" class="menuOption">MELAWAN 5 AI</button><button data-mode="friend" class="menuOption">UNDANG TEMAN</button><button data-mode="cancel" class="menuOption">BATAL</button></div><div data-invite-options style="display:none;gap:8px"><button data-mode="accept" class="menuOption">TERIMA UNDANGAN</button><button data-mode="decline" class="menuOption">TOLAK</button></div><div data-exit-options style="display:none;gap:8px"><button data-mode="exit-confirm" class="menuOption">KELUAR STADION</button><button data-mode="exit-cancel" class="menuOption">TETAP DI STADION</button></div></div>';
    overlay.addEventListener('click', e => {
      const button = e.target.closest('button[data-mode]');
      if (!button) return;
      const mode = button.dataset.mode;
      if (mode === 'cancel') closePanel();
      else if (mode === 'ai') startRegisteredRace('ai');
      else if (mode === 'friend') inviteFriend();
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

  function showPanel(copy) {
    race.panel.querySelector('[data-race-title]').textContent = 'Pendaftaran balapan';
    race.panel.querySelector('[data-race-copy]').textContent = copy;
    race.panel.querySelector('[data-race-options]').style.display = 'grid';
    race.panel.querySelector('[data-invite-options]').style.display = 'none';
    race.panel.querySelector('[data-exit-options]').style.display = 'none';
    race.panel.style.display = 'flex';
  }

  function showInvitePanel(copy) {
    race.panel.querySelector('[data-race-title]').textContent = 'Undangan balapan';
    race.panel.querySelector('[data-race-copy]').textContent = copy;
    race.panel.querySelector('[data-race-options]').style.display = 'none';
    race.panel.querySelector('[data-invite-options]').style.display = 'grid';
    race.panel.querySelector('[data-exit-options]').style.display = 'none';
    race.panel.style.display = 'flex';
  }

  function showExitPanel() {
    race.panel.querySelector('[data-race-title]').textContent = 'Keluar Stadion?';
    race.panel.querySelector('[data-race-copy]').textContent = 'Kamu akan kembali ke dekat lokasi masuk. Kendaraan tetap di tempatnya.';
    race.panel.querySelector('[data-race-options]').style.display = 'none';
    race.panel.querySelector('[data-invite-options]').style.display = 'none';
    race.panel.querySelector('[data-exit-options]').style.display = 'grid';
    race.panel.style.display = 'flex';
  }

  function buildTrack() {
    const curve = new THREE.CatmullRomCurve3(CONTROL.map(p => vec(p[0], .16, p[1])), true, 'centripetal');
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

    const arena = new THREE.Mesh(new THREE.PlaneGeometry(AREA.x1 - AREA.x0, AREA.z1 - AREA.z0), material('#65734d'));
    arena.rotation.x = -Math.PI / 2;
    arena.position.set((AREA.x0 + AREA.x1) / 2, .02, (AREA.z0 + AREA.z1) / 2);
    arena.receiveShadow = true;
    S.add(arena);
    const accessRoad = new THREE.Mesh(new THREE.PlaneGeometry(LINK.x1 - LINK.x0, LINK.z1 - LINK.z0), material('#4c5558'));
    accessRoad.rotation.x = -Math.PI / 2;
    accessRoad.position.set((LINK.x0 + LINK.x1) / 2, .035, (LINK.z0 + LINK.z1) / 2);
    accessRoad.receiveShadow = true;
    S.add(accessRoad);
    for (const z of [LINK.z0 + 1, LINK.z1 - 1]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(LINK.x1 - LINK.x0, .035, .6), material('#e9e2d4'));
      line.position.set((LINK.x0 + LINK.x1) / 2, .08, z);
      S.add(line);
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
      panel.castShadow = panel.receiveShadow = true;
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
    addBox(g, 1750, .75, -947, 12, 1.5, 3.2, dark);
    addBox(g, 1750, 1.7, -947, 14, .3, 4, gold);
    P3.sign(g, 'TIKET STADION', 12, 3, 1750, 3.1, -947, 0, { bg: '#101a25', fg: '#f1d68e', font: 40 });
    P3.sign(g, 'PENDAFTARAN BALAPAN\nTEKAN E - PILIH 5 AI', 24, 5, 1730, 5, -1012, 0, { bg: '#101a25', fg: '#ffd23f', font: 30 });

    const roof = material('#303c48', { metalness: .16, roughness: .6 });
    const roofY = 31.5;
    for (const x of [1660, 1900]) for (const z of [-1120, -940]) {
      addBox(g, x, roofY / 2, z, 1.8, roofY, 1.8, roof);
    }
    addBox(g, 1660, roofY, -1030, 10, .8, 180, roof);
    addBox(g, 1900, roofY, -1030, 10, .8, 180, roof);
    addBox(g, 1780, roofY, -1120, 230, .8, 10, roof);
    addBox(g, 1780, roofY, -940, 230, .8, 10, roof);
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
    P3.sign(g, 'MYTOWN RACING STADIUM\nPINTU MASUK - TIKET', 62, 9, 1780, 7, -936, 0, { bg: '#101a25', fg: '#f1d68e', font: 38 });

  }

  function isArea(x, z) {
    return x >= AREA.x0 && x <= AREA.x1 && z >= AREA.z0 && z <= AREA.z1;
  }

  function isLink(x, z) {
    return x >= LINK.x0 && x <= LINK.x1 && z >= LINK.z0 && z <= LINK.z1;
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
    window.__P3H = (x, z) => {
      if (isLink(x, z)) return .12;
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
      if (isLink(o.x, o.z)) return 1;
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
    const northWest = [AREA.x0, AREA.z0], northEast = [AREA.x1, AREA.z0];
    const southWest = [AREA.x0, AREA.z1], southEast = [AREA.x1, AREA.z1];
    addWall(northWest, northEast, 6, 4, '#57616a');
    addWall(northEast, southEast, 6, 4, '#57616a');
    addWall(southEast, [1800, AREA.z1], 6, 4, '#57616a');
    addWall([1760, AREA.z1], southWest, 6, 4, '#57616a');
    // Keep the west perimeter open where the access bridge enters the circuit grounds.
    addWall([AREA.x0, LINK.z0 - 4], northWest, 6, 4, '#57616a');
    const pillar = material('#253744', { metalness: .48, roughness: .46 });
    const gold = material('#d6b66f', { metalness: .5, roughness: .35 });
    const cyan = material('#40d9ff', { emissive: '#08718b', emissiveIntensity: 1.4 });
    for (const x of [1758, 1802]) {
      addWall([x, AREA.z1 - 4], [x, AREA.z1 + 4], 14, 5, '#253744');
      addBox(S, x, 2, AREA.z1, 5.2, 1.2, 8, pillar);
      addBox(S, x, 12.2, AREA.z1, 6, .55, 8.5, gold);
      addBox(S, x, 7, AREA.z1 - 4.3, 3.4, 8.2, .28, cyan);
      const lamp = new THREE.PointLight(0x43d9ff, 2.1, 34);
      lamp.position.set(x, 12, AREA.z1 - 5);
      S.add(lamp);
      if (typeof LB !== 'undefined' && LB.L) LB.L.push(lamp);
    }
    addBox(S, 1780, 14.8, AREA.z1, 51, 2.2, 8.5, pillar);
    addBox(S, 1780, 13.45, AREA.z1 - 4.4, 45, .35, .3, cyan);
    addWall([LINK.x1 - 40, LINK.z0 + 2], [LINK.x1 - 2, LINK.z0 + 2], .65, .45, '#d6b66f');
    addWall([LINK.x1 - 40, LINK.z1 - 2], [LINK.x1 - 2, LINK.z1 - 2], .65, .45, '#d6b66f');
    for (const [x, z] of [[LINK.x1 - 42, LINK.z0 + 2], [LINK.x1 - 42, LINK.z1 - 2]]) {
      addBox(S, x, .85, z, .8, 1.7, .8, gold);
      const marker = new THREE.PointLight(0xffc64a, 1.2, 12);
      marker.position.set(x, 1.5, z);
      S.add(marker);
      if (typeof LB !== 'undefined' && LB.L) LB.L.push(marker);
    }
    P3.sign(S, 'MYTOWN RACING CIRCUIT\nTIKET & MASUK STADION: TEKAN E', 42, 6, 1780, 10, AREA.z1 - 4.5, 0, { bg: '#101a25', fg: '#ffd23f', font: 30 });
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
        car: ai, lap: 1, next: 1, speed: [39, 43, 36, 41, 34][i],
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

  function inviteFriend() {
    const peers = peersForRace();
    if (!peers.length) {
      toast('Tidak ada teman terhubung di room ini. Multiplayer MyTown memerlukan pemain lain yang sedang online.');
      return;
    }
    if (money < ENTRY_PRICE) {
      toast('Uang belum cukup. Biaya pendaftaran ' + fmt(ENTRY_PRICE) + '.');
      return;
    }
    const token = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    race.invite = { token, peer: peers[0].presence.pid, expires: Date.now() + 45000, feeConfirmed: true };
    race.mode = 'friend';
    closePanel();
    sendRacePresence({ invite: token, from: myPeerToken, to: peers[0].presence.pid, name: myName, expires: race.invite.expires, fee: ENTRY_PRICE });
    toast('Undangan balapan dikirim ke ' + peers[0].presence.n + '. Menunggu konfirmasi.');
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
    showPanel('Enam lap di sirkuit khusus. Biaya pendaftaran ' + fmt(ENTRY_PRICE) + '. Penonton tidak membayar biaya ini.');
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

  function enterVipDeck() {
    teleportVip(1886, -1042, -Math.PI / 2, VIP_DECK_Y);
    if (pl.y >= VIP_DECK_Y - 1) toast('Kamu tiba di balkon VVIP. Gunakan interaksi ramp untuk turun kembali.');
  }

  function leaveVipDeck() {
    teleportVip(1894, -1108, 0);
    if (pl.y < VIP_DECK_Y - 1) toast('Kamu kembali ke area tribun.');
  }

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
      let targetSpeed = op.speed * Math.max(.68, 1 - turn * .28);
      for (const other of race.ai) {
        if (other === op || !other.car.visible) continue;
        const ox = other.car.position.x - car.position.x, oz = other.car.position.z - car.position.z;
        const ahead = ox * Math.sin(car.rotation.y) + oz * Math.cos(car.rotation.y);
        if (ahead > 0 && ahead < 13 && Math.hypot(ox, oz) < 14) {
          targetSpeed *= .76;
          op.laneTarget = op.lane < 0 ? Math.min(12, op.lane + 8) : Math.max(-12, op.lane - 8);
        }
      }
      op.lane += (op.laneTarget - op.lane) * Math.min(1, dt * .7);
      op.currentSpeed += (targetSpeed - op.currentSpeed) * Math.min(1, dt * (targetSpeed < op.currentSpeed ? 2.4 : 1.2));
      car.rotation.y += Math.max(-dt * 1.1, Math.min(dt * 1.1, Math.atan2(Math.sin(desired - car.rotation.y), Math.cos(desired - car.rotation.y))));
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
    for (const visitor of race.spectators) {
      visitor.mesh.position.y = visitor.baseY;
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

  function openStadium() {
    if (!race.visitPaid) {
      if (money < TICKET_PRICE) {
        toast('Uang tidak cukup untuk tiket stadion: ' + fmt(TICKET_PRICE) + '.');
        return;
      }
      money -= TICKET_PRICE;
      race.visitPaid = true;
    }
    if (!race.inStadium) race.entryState = captureEntryState();
    race.inStadium = true;
    movePlayer(1730, -1006, 0);
    toast('Tiket diterima. Kamu di loket pendaftaran: tekan E untuk memilih balapan 5 AI atau teman.');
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
    P3.spot({ id: 'intl-access-entry', x: 1780, z: LINK.z1 - 8, r: 14, label: '🏟️ Beli tiket & masuk gerbang sirkuit', fn: openStadium });
    P3.spot({ id: 'intl-stadium-entry', x: 1780, z: -955, r: 5.5, label: 'Beli tiket / masuk stadion', fn: openStadium });
    P3.spot({ id: 'intl-stadium-exit', x: 1780, z: -982, r: 4, when: () => race.inStadium && !race.active, label: 'Keluar dari stadion', fn: confirmLeaveStadium });
    P3.spot({ id: 'intl-register', x: 1730, z: -1010, r: 5.2, when: () => race.inStadium, label: 'Daftar balapan enam lap', fn: registrationMenu });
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
    P3.spot({ id: 'intl-vip', x: 1851, z: -1030, r: 4.5, when: () => race.inStadium && pl.y >= VIP_DECK_Y - 1, label: 'Jelajahi balkon VVIP', fn: () => toast('Balkon VVIP terbuka: kursi premium dan kaca lebar menghadap lintasan.') });
  }

  function init() {
    installWorldHooks();
    buildTrack();
    buildStadium();
    buildBoundary();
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
