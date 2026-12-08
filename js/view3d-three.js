/* Tanean Lanjhang Depth Calculation — penampil 3D & tampak realistis (three.js r147, dimuat saat dibutuhkan)
 * Material bertekstur prosedural (genteng, papan kayu bercat, anyaman bambu/gedhek, tegel, tanah),
 * atap pelana/perisai/sandar, emperan bertiang, langgar & lumbung berpanggung, pintu-jendela di sisi hadap,
 * pagar rumpun bambu dan pepohonan, bayangan matahari; tampak ortografis gaya realistis atau gambar garis.
 * Dibuat oleh Pindo Tutuko
 */
(function (root) {
  'use strict';
  var T = null;            // THREE
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function webgl() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } }

  /* ---------- tekstur prosedural ---------- */
  function rnd(seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function canvasTex(w, h, paint, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); paint(x, w, h);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (rep) t.repeat.set(rep[0], rep[1]); t.encoding = T.sRGBEncoding; return t;
  }
  var TEX = {};
  function textures() {
    if (TEX.ready) return TEX;
    TEX.tile = canvasTex(256, 256, function (x, w, h) {         // genteng tanah liat: baris lengkung
      var r = rnd(7); x.fillStyle = '#8f3f26'; x.fillRect(0, 0, w, h);
      for (var y = 0; y < h; y += 32) for (var i = -1; i < w / 32 + 1; i++) {
        var ox = (y / 32) % 2 ? 16 : 0, cx = i * 32 + ox, k = 0.8 + r() * 0.35;
        var g = x.createLinearGradient(0, y, 0, y + 32); g.addColorStop(0, 'rgb(' + Math.round(170 * k) + ',' + Math.round(78 * k) + ',' + Math.round(48 * k) + ')'); g.addColorStop(1, 'rgb(' + Math.round(110 * k) + ',' + Math.round(46 * k) + ',' + Math.round(28 * k) + ')');
        x.fillStyle = g; x.beginPath(); x.moveTo(cx + 1, y); x.lineTo(cx + 31, y); x.quadraticCurveTo(cx + 32, y + 30, cx + 16, y + 32); x.quadraticCurveTo(cx, y + 30, cx + 1, y); x.fill();
        x.strokeStyle = 'rgba(40,15,8,.45)'; x.lineWidth = 1.2; x.stroke();
      }
    });
    TEX.planks = function (col) {                                 // papan kayu bercat, vertikal
      var key = 'pl' + col; if (TEX[key]) return TEX[key];
      TEX[key] = canvasTex(256, 256, function (x, w, h) {
        var r = rnd(3); x.fillStyle = col; x.fillRect(0, 0, w, h);
        for (var i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.03 + r() * 0.06) + ')'; x.fillRect(i * 32, 0, 32, h); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(i * 32, 0, 2, h); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i * 32 + 2, 0, 1, h); }
        for (var k = 0; k < 220; k++) { x.fillStyle = 'rgba(60,40,20,' + r() * 0.08 + ')'; x.fillRect(r() * w, r() * h, 1, 6 + r() * 20); }
      });
      return TEX[key];
    };
    TEX.gedhek = canvasTex(256, 256, function (x, w, h) {         // anyaman bambu
      x.fillStyle = '#b89a62'; x.fillRect(0, 0, w, h); var s = 16;
      for (var i = 0; i < w / s; i++) for (var j = 0; j < h / s; j++) {
        var up = (i + j) % 2; x.fillStyle = up ? '#cdb27a' : '#a8884f'; x.fillRect(i * s, j * s, s, s);
        x.strokeStyle = 'rgba(70,50,20,.5)'; x.lineWidth = 1; x.beginPath();
        if (up) { x.moveTo(i * s, j * s + 5); x.lineTo(i * s + s, j * s + 5); x.moveTo(i * s, j * s + 11); x.lineTo(i * s + s, j * s + 11); } else { x.moveTo(i * s + 5, j * s); x.lineTo(i * s + 5, j * s + s); x.moveTo(i * s + 11, j * s); x.lineTo(i * s + 11, j * s + s); }
        x.stroke();
      }
    });
    TEX.soil = canvasTex(256, 256, function (x, w, h) {           // tanah kering Madura
      var r = rnd(11); x.fillStyle = '#b9a47a'; x.fillRect(0, 0, w, h);
      for (var k = 0; k < 2600; k++) { var v = r(); x.fillStyle = v > 0.5 ? 'rgba(120,96,60,' + r() * 0.25 + ')' : 'rgba(240,228,200,' + r() * 0.3 + ')'; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    });
    TEX.yard = canvasTex(256, 256, function (x, w, h) {           // tanean: tanah dipadatkan, lebih terang
      var r = rnd(5); x.fillStyle = '#d8c79f'; x.fillRect(0, 0, w, h);
      for (var k = 0; k < 1800; k++) { x.fillStyle = 'rgba(150,125,85,' + r() * 0.18 + ')'; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    });
    TEX.grass = canvasTex(256, 256, function (x, w, h) {
      var r = rnd(9); x.fillStyle = '#9aa565'; x.fillRect(0, 0, w, h);
      for (var k = 0; k < 2200; k++) { x.fillStyle = 'rgba(' + (60 + r() * 60) + ',' + (90 + r() * 60) + ',40,' + r() * 0.5 + ')'; x.fillRect(r() * w, r() * h, 1, 3 + r() * 4); }
    });
    TEX.tegel = canvasTex(128, 128, function (x, w, h) {
      x.fillStyle = '#c9c48a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,80,40,.45)';
      for (var i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, h); x.moveTo(0, i * 16); x.lineTo(w, i * 16); x.stroke(); }
    });
    TEX.slat = canvasTex(128, 128, function (x, w, h) {
      x.fillStyle = '#7a5a33'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#c9a466' : '#b8914f'; x.fillRect(0, i * 16 + 2, w, 12); }
    });
    TEX.ready = true; return TEX;
  }

  var SKY = null;
  function skyTex() { if (SKY) return SKY; SKY = canvasTex(4, 256, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb2dc'); g.addColorStop(0.6, '#bcd6ea'); g.addColorStop(1, '#e8eef0'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); return SKY; }
  /* ---------- geometri ---------- */
  function quadGeo(pts, uvs) {                       // pts: 4 titik [x,y,z] berlawanan arah jarum jam dilihat dari luar
    var g = new T.BufferGeometry(), p = [], u = [];
    [[0, 1, 2], [0, 2, 3]].forEach(function (tri) { tri.forEach(function (i) { p.push.apply(p, pts[i]); u.push.apply(u, uvs[i]); }); });
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
  }
  function triGeo(pts, uvs) {
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([].concat(pts[0], pts[1], pts[2]), 3));
    g.setAttribute('uv', new T.Float32BufferAttribute([].concat(uvs[0], uvs[1], uvs[2]), 2)); g.computeVertexNormals(); return g;
  }

  function View3DThree(canvas, getState, FN) {
    this.cv = canvas; this.getState = getState; this.FN = FN;
    this.mode = 'persp'; this.opt = { roof: true, labels: true, wallH: 1, colorOf: null, line: false, veg: true };
    this.ready = false; this.failed = false; this.wrap = canvas.parentNode;
    var self = this;
    this.lab = document.createElement('div'); this.lab.className = 'v3-labels'; this.wrap.appendChild(this.lab);
    this.msg = document.createElement('div'); this.msg.className = 'v3-msg'; this.msg.textContent = 'Memuat mesin 3D…'; this.wrap.appendChild(this.msg);
    if (!webgl()) { this.fail('WebGL tidak tersedia di perangkat ini.'); return; }
    var base = (document.currentScript && document.currentScript.src) ? '' : '';
    loadScript('vendor/three.min.js').then(function () { return loadScript('vendor/OrbitControls.js'); }).then(function () { T = root.THREE; self.init(); }).catch(function () { self.fail('Mesin 3D gagal dimuat.'); });
  }
  View3DThree.prototype.fail = function (m) { this.failed = true; this.msg.textContent = m + ' Memakai tampilan 3D sederhana.'; if (this.onFail) this.onFail(); };
  View3DThree.prototype.init = function () {
    var self = this;
    textures();
    this.renderer = new T.WebGLRenderer({ canvas: this.cv, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(2, root.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.outputEncoding = T.sRGBEncoding; this.renderer.toneMapping = T.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.92;
    this.scene = new T.Scene();
    this.pcam = new T.PerspectiveCamera(40, 1, 0.1, 2000);
    this.ocam = new T.OrthographicCamera(-10, 10, 10, -10, -500, 500);
    this.controls = new T.OrbitControls(this.pcam, this.cv);
    this.controls.enableDamping = true; this.controls.maxPolarAngle = Math.PI / 2 - 0.03; this.controls.minDistance = 4;
    this.controls.addEventListener('change', function () { self.render(); });
    this.cv.addEventListener('pointerdown', function () { if (self.mode !== 'persp') { self.setView('persp', true); if (self.onMode) self.onMode('persp'); } });
    this.hemi = new T.HemisphereLight(0xcfe3f5, 0x7a6448, 0.55); this.scene.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff0d2, 1.9); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.group = new T.Group(); this.scene.add(this.group);
    this.ready = true; this.msg.style.display = 'none';
    this.build(); this.setView(this.mode, true);
    var loop = function () { if (self.controls) { if (self.controls.update()) self.render(); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  };

  /* ---------- material ---------- */
  View3DThree.prototype.mats = function () {
    var line = this.opt.line, m = {};
    function std(o) { if (line) return new T.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); var mm = new T.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0 }, o)); if (o.color !== undefined) mm.color.convertSRGBToLinear(); return mm; }
    m.roof = std({ map: TEX.tile, roughness: 0.8 });
    m.roofDark = std({ map: TEX.tile, color: 0xb9a49a });
    m.seng = std({ color: 0x9aa2a8, roughness: 0.5, metalness: 0.3 });
    m.wallHouse = function (col) { return std({ map: TEX.planks(col || '#a9d3c4') }); };
    m.gedhek = std({ map: TEX.gedhek });
    m.wood = std({ color: 0x6b4a2b }); m.woodLight = std({ color: 0x9b7346 });
    m.stone = std({ color: 0xb9b3a6 }); m.tegel = std({ map: TEX.tegel });
    m.glass = std({ color: 0x2d4a5c, roughness: 0.2, metalness: 0.1 }); m.frame = std({ color: 0xf2efe6 });
    m.door = std({ color: 0x3f7f6a }); m.doorY = std({ color: 0xd9b23a });
    m.slat = std({ map: TEX.slat });
    m.soil = std({ map: TEX.soil }); m.yard = std({ map: TEX.yard }); m.grass = std({ map: TEX.grass });
    m.water = std({ color: 0x3b6f87, roughness: 0.15 });
    m.leaf = std({ color: 0x1f4214 }); m.leaf2 = std({ color: 0x33601e }); m.bamboo = std({ color: 0x9a9a3e }); m.trunk = std({ color: 0x5c4630 });
    return m;
  };

  /* ---------- bangun model dari denah ---------- */
  View3DThree.prototype.build = function () {
    if (!this.ready) return;
    var st = this.getState(), rooms = st.rooms || [], FN = this.FN, M = this.mats(), G = this.group, self = this, line = this.opt.line, wallK = this.opt.wallH || 1;
    while (G.children.length) { var c = G.children.pop(); c.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
    this.labels = [];
    if (!rooms.length) { this.bb = { x0: 0, x1: 20, z0: 0, z1: 20 }; this.render(); return; }
    var b = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
    rooms.forEach(function (r) { b.x0 = Math.min(b.x0, r.x); b.x1 = Math.max(b.x1, r.x + r.w); b.z0 = Math.min(b.z0, r.y); b.z1 = Math.max(b.z1, r.y + r.h); });
    this.bb = b;
    var cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, size = Math.max(b.x1 - b.x0, b.z1 - b.z0, 8);
    function add(mesh, shadow) { if (!line) { mesh.castShadow = shadow !== false; mesh.receiveShadow = true; } G.add(mesh); if (line) edges(mesh); return mesh; }
    function edges(mesh) { var e = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, 25), new T.LineBasicMaterial({ color: 0x1b1f2a })); e.position.copy(mesh.position); e.rotation.copy(mesh.rotation); e.scale.copy(mesh.scale); G.add(e); }
    function box(w, h, d, mat, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return add(m); }
    function uvScale(geo, sx, sy) { var uv = geo.attributes.uv; for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return geo; }
    function tint(mat, col) { if (!col || line) return mat; var m2 = mat.clone(); m2.color = new T.Color(col).lerp(new T.Color(0xffffff), 0.25).convertSRGBToLinear(); return m2; }

    // tanah
    var pad = size * 0.35, gw = b.x1 - b.x0 + pad * 2, gd = b.z1 - b.z0 + pad * 2;
    var ground = new T.Mesh(uvScale(new T.PlaneGeometry(gw, gd), gw / 6, gd / 6), line ? new T.MeshBasicMaterial({ color: 0xffffff }) : M.soil);
    ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0, cz); ground.receiveShadow = true; G.add(ground);

    function faceSide(r) {                          // sisi hadap dalam koordinat denah
      if (r.hadap) {
        var t = (st.north || 0) * Math.PI / 180, d = { U: [Math.sin(t), -Math.cos(t)], S: [-Math.sin(t), Math.cos(t)], T: [Math.cos(t), Math.sin(t)], B: [-Math.cos(t), -Math.sin(t)] }[r.hadap];
        if (d) return Math.abs(d[0]) > Math.abs(d[1]) ? (d[0] > 0 ? 'E' : 'W') : (d[1] > 0 ? 'S' : 'N');
      }
      var tn = rooms.filter(function (q) { return q.fn === 'tanean'; }).sort(function (a, c) { return c.w * c.h - a.w * a.h; })[0];
      if (!tn) return 'S';
      var dx = tn.x + tn.w / 2 - (r.x + r.w / 2), dz = tn.y + tn.h / 2 - (r.y + r.h / 2);
      return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'E' : 'W') : (dz > 0 ? 'S' : 'N');
    }
    function gable(r, y0, rise, ov, mat, alongX) {   // atap pelana dengan teritis
      var x0 = r.x - ov, x1 = r.x + r.w + ov, z0 = r.y - ov, z1 = r.y + r.h + ov, ax = alongX == null ? r.w >= r.h : alongX;
      var gl = []; var L, D;
      if (ax) {
        var zm = r.y + r.h / 2, y1 = y0 + rise; L = x1 - x0; D = Math.hypot(z1 - zm, rise);
        gl.push(quadGeo([[x0, y0, z1], [x1, y0, z1], [x1, y1, zm], [x0, y1, zm]], [[0, 0], [L / 2.2, 0], [L / 2.2, D / 1.6], [0, D / 1.6]]));
        gl.push(quadGeo([[x1, y0, z0], [x0, y0, z0], [x0, y1, zm], [x1, y1, zm]], [[0, 0], [L / 2.2, 0], [L / 2.2, D / 1.6], [0, D / 1.6]]));
      } else {
        var xm = r.x + r.w / 2, y2 = y0 + rise; L = z1 - z0; D = Math.hypot(x1 - xm, rise);
        gl.push(quadGeo([[x1, y0, z1], [x1, y0, z0], [xm, y2, z0], [xm, y2, z1]], [[0, 0], [L / 2.2, 0], [L / 2.2, D / 1.6], [0, D / 1.6]]));
        gl.push(quadGeo([[x0, y0, z0], [x0, y0, z1], [xm, y2, z1], [xm, y2, z0]], [[0, 0], [L / 2.2, 0], [L / 2.2, D / 1.6], [0, D / 1.6]]));
      }
      gl.forEach(function (g) { var m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; add(m); });
      // dinding segitiga ujung atap (gewel)
      return ax;
    }
    function gableEnds(r, y0, rise, mat, ax) {
      if (ax) { var zm = r.y + r.h / 2; [[r.x, -1], [r.x + r.w, 1]].forEach(function (e) { var g = triGeo([[e[0], y0, r.y], [e[0], y0, r.y + r.h], [e[0], y0 + rise, zm]], [[0, 0], [r.h / 3, 0], [r.h / 6, rise / 3]]); var m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; add(m); }); }
      else { var xm = r.x + r.w / 2; [[r.y, -1], [r.y + r.h, 1]].forEach(function (e) { var g = triGeo([[r.x, y0, e[0]], [r.x + r.w, y0, e[0]], [xm, y0 + rise, e[0]]], [[0, 0], [r.w / 3, 0], [r.w / 6, rise / 3]]); var m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; add(m); }); }
    }
    function hip(r, y0, rise, ov, mat) {             // atap perisai (langgar)
      var x0 = r.x - ov, x1 = r.x + r.w + ov, z0 = r.y - ov, z1 = r.y + r.h + ov, y1 = y0 + rise, ax = r.w >= r.h;
      var inset = Math.min(r.w, r.h) / 2 + ov, a, c;
      if (ax) { a = [x0 + inset, y1, (z0 + z1) / 2]; c = [x1 - inset, y1, (z0 + z1) / 2]; } else { a = [(x0 + x1) / 2, y1, z0 + inset]; c = [(x0 + x1) / 2, y1, z1 - inset]; }
      var P = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], gs = [];
      if (ax) { gs.push(quadGeo([P[0], P[1], c, a], [[0, 0], [4, 0], [3, 2], [1, 2]])); gs.push(quadGeo([P[2], P[3], a, c], [[0, 0], [4, 0], [3, 2], [1, 2]])); gs.push(triGeo([P[1], P[2], c], [[0, 0], [2, 0], [1, 2]])); gs.push(triGeo([P[3], P[0], a], [[0, 0], [2, 0], [1, 2]])); }
      else { gs.push(quadGeo([P[1], P[2], c, a], [[0, 0], [4, 0], [3, 2], [1, 2]])); gs.push(quadGeo([P[3], P[0], a, c], [[0, 0], [4, 0], [3, 2], [1, 2]])); gs.push(triGeo([P[0], P[1], a], [[0, 0], [2, 0], [1, 2]])); gs.push(triGeo([P[2], P[3], c], [[0, 0], [2, 0], [1, 2]])); }
      gs.forEach(function (g) { var m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; add(m); });
    }
    function wallsBox(r, y0, h, mat, open) {         // empat dinding tipis; open = sisi yang dibiarkan terbuka
      var t = 0.12, s = { N: [r.x + r.w / 2, r.y + t / 2, r.w, t], S: [r.x + r.w / 2, r.y + r.h - t / 2, r.w, t], W: [r.x + t / 2, r.y + r.h / 2, t, r.h], E: [r.x + r.w - t / 2, r.y + r.h / 2, t, r.h] };
      Object.keys(s).forEach(function (k) { if (open && open.indexOf(k) >= 0) return; var v = s[k]; var g = new T.BoxGeometry(v[2], h, v[3]); uvScale(g, Math.max(v[2], v[3]) / 2.5, h / 2.5); var m = new T.Mesh(g, mat); m.position.set(v[0], y0 + h / 2, v[1]); add(m); });
    }
    function openings(r, side, y0, h, n, door) {     // pintu & jendela pada sisi hadap
      var horiz = side === 'N' || side === 'S', len = horiz ? r.w : r.h, out = 0.09;
      var fixed = side === 'N' ? r.y - out : side === 'S' ? r.y + r.h + out : side === 'W' ? r.x - out : r.x + r.w + out;
      var slots = Math.max(1, Math.min(n, Math.floor(len / 1.6)));
      for (var i = 0; i < slots; i++) {
        var u = (i + 0.5) / slots * len, isDoor = door && i === Math.floor(slots / 2);
        var ow = isDoor ? 1.0 : 0.9, oh = isDoor ? 2.0 : 1.0, oy = isDoor ? y0 + 1.0 : y0 + 1.45;
        var px = horiz ? r.x + u : fixed, pz = horiz ? fixed : r.y + u;
        var fw = horiz ? ow + 0.14 : 0.04, fd = horiz ? 0.04 : ow + 0.14;
        box(fw, oh + 0.14, fd, M.frame, px, oy, pz);
        var gw = horiz ? ow : 0.06, gd = horiz ? 0.06 : ow;
        box(gw, oh, gd, isDoor ? (i % 2 ? M.doorY : M.door) : M.glass, px + (horiz ? 0 : (side === 'W' ? -0.02 : 0.02)), oy, pz + (horiz ? (side === 'N' ? -0.02 : 0.02) : 0));
      }
    }
    function posts(r, y0, h, step, mat, size) {
      var xs = [], zs = []; for (var x = r.x + 0.15; x <= r.x + r.w - 0.14; x += Math.max(1, (r.w - 0.3) / Math.max(1, Math.round((r.w - 0.3) / step)))) xs.push(x);
      for (var z = r.y + 0.15; z <= r.y + r.h - 0.14; z += Math.max(1, (r.h - 0.3) / Math.max(1, Math.round((r.h - 0.3) / step)))) zs.push(z);
      xs.forEach(function (x) { zs.forEach(function (z) { if (x === xs[0] || x === xs[xs.length - 1] || z === zs[0] || z === zs[zs.length - 1]) box(size || 0.16, h, size || 0.16, mat, x, y0 + h / 2, z); }); });
    }
    function adjacentHouse(r) {
      var best = null; rooms.forEach(function (q) { if (q === r || (q.fn !== 'rumah' && q.fn !== 'dapur')) return;
        var e = 0.15, side = null;
        if (Math.abs(q.y + q.h - r.y) < e) side = 'N'; else if (Math.abs(r.y + r.h - q.y) < e) side = 'S'; else if (Math.abs(q.x + q.w - r.x) < e) side = 'W'; else if (Math.abs(r.x + r.w - q.x) < e) side = 'E';
        if (!side) return; var ov = side === 'N' || side === 'S' ? Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x) : Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y);
        if (ov > 0.5 && (!best || ov > best.ov)) best = { q: q, side: side, ov: ov }; });
      return best;
    }
    function shed(r, yHigh, yLow, ov, mat, highSide) { // atap sandar (emperan) — tinggi di sisi rumah
      var x0 = r.x - (highSide === 'W' ? 0 : ov), x1 = r.x + r.w + (highSide === 'E' ? 0 : ov), z0 = r.y - (highSide === 'N' ? 0 : ov), z1 = r.y + r.h + (highSide === 'S' ? 0 : ov), P;
      var yh = yHigh, yl = yLow;
      if (highSide === 'N') P = [[x0, yl, z1], [x1, yl, z1], [x1, yh, z0], [x0, yh, z0]];
      else if (highSide === 'S') P = [[x1, yl, z0], [x0, yl, z0], [x0, yh, z1], [x1, yh, z1]];
      else if (highSide === 'W') P = [[x1, yl, z1], [x1, yl, z0], [x0, yh, z0], [x0, yh, z1]];
      else P = [[x0, yl, z0], [x0, yl, z1], [x1, yh, z1], [x1, yh, z0]];
      var L = Math.hypot(P[1][0] - P[0][0], P[1][2] - P[0][2]), D = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]);
      var m = new T.Mesh(quadGeo(P, [[0, 0], [L / 2.2, 0], [L / 2.2, D / 1.6], [0, D / 1.6]]), mat); m.material.side = T.DoubleSide; add(m);
    }
    var houseCols = ['#a9d3c4', '#9cc3d6', '#d9cfa6', '#b9d7b0'];

    rooms.forEach(function (r, idx) {
      var f = FN[r.fn] || FN.lainnya, col = self.opt.colorOf ? self.opt.colorOf(r) : null, roofOn = self.opt.roof;
      var cxr = r.x + r.w / 2, czr = r.y + r.h / 2, topY = 0;
      if (r.fn === 'tanean' || r.fn === 'pintu') {
        var g = uvScale(new T.PlaneGeometry(r.w, r.h), r.w / 5, r.h / 5), m = new T.Mesh(g, tint(r.fn === 'tanean' ? M.yard : M.grass, col));
        m.rotation.x = -Math.PI / 2; m.position.set(cxr, 0.02, czr); m.receiveShadow = !line; G.add(m); if (line) edges(m);
        if (r.fn === 'pintu' && self.opt.veg && self.mode === 'persp') {        // gerbang: dua pohon peneduh
          var long = r.w >= r.h, d = (long ? r.h : r.w) * 0.5 + 0.3;
          [-1, 1].forEach(function (s) { tree(long ? cxr : cxr + s * d, long ? czr + s * d : czr, 5.5, 2.2); });
        }
        topY = 0.2;
      } else if (r.fn === 'rumah') {
        var h = 3.0 * wallK, side = faceSide(r);
        box(r.w + 0.2, 0.3, r.h + 0.2, M.stone, cxr, 0.15, czr);
        wallsBox(r, 0.3, h, tint(M.wallHouse(houseCols[idx % houseCols.length]), col));
        box(r.w - 0.24, 0.05, r.h - 0.24, M.tegel, cxr, 0.32, czr);
        openings(r, side, 0.3, h, Math.round((side === 'N' || side === 'S' ? r.w : r.h) / 2.2), true);
        var rise = Math.min(r.w, r.h) * 0.45;
        if (roofOn) { var ax = gable(r, 0.3 + h, rise, 0.7, M.roof); gableEnds(r, 0.3 + h, rise, tint(M.wallHouse(houseCols[idx % houseCols.length]), col), ax); }
        topY = 0.3 + h + rise;
      } else if (r.fn === 'amper') {                   // emperan: lantai tegel, tiang kayu, atap sandar ke rumah
        var adj = adjacentHouse(r), hh = 2.7 * wallK;
        box(r.w, 0.25, r.h, M.stone, cxr, 0.125, czr); box(r.w - 0.1, 0.04, r.h - 0.1, tint(M.tegel, col), cxr, 0.27, czr);
        var open = adj ? adj.side : null;
        // tiang di tiga sisi selain sisi rumah
        var stp = 2.4, xs = [], zs = [];
        var nX = Math.max(1, Math.round(r.w / stp)), nZ = Math.max(1, Math.round(r.h / stp));
        for (var i = 0; i <= nX; i++) xs.push(r.x + 0.12 + i * (r.w - 0.24) / nX);
        for (var j = 0; j <= nZ; j++) zs.push(r.y + 0.12 + j * (r.h - 0.24) / nZ);
        var pts = [];
        if (open !== 'S') xs.forEach(function (x) { pts.push([x, r.y + r.h - 0.12]); });
        if (open !== 'N') xs.forEach(function (x) { pts.push([x, r.y + 0.12]); });
        if (open !== 'W') zs.forEach(function (z) { pts.push([r.x + 0.12, z]); });
        if (open !== 'E') zs.forEach(function (z) { pts.push([r.x + r.w - 0.12, z]); });
        var seen = {}; pts.forEach(function (p) { var k = p[0].toFixed(2) + ',' + p[1].toFixed(2); if (seen[k]) return; seen[k] = 1; box(0.16, hh, 0.16, M.woodLight, p[0], 0.27 + hh / 2, p[1]); box(0.28, 0.12, 0.28, M.stone, p[0], 0.31, p[1]); });
        if (roofOn) { if (adj) shed(r, 0.3 + 3.0 * wallK - 0.05, 0.27 + hh, 0.5, M.roof, adj.side); else { gable(r, 0.27 + hh, Math.min(r.w, r.h) * 0.35, 0.5, M.roof); } }
        else box(r.w, 0.08, r.h, M.woodLight, cxr, 0.27 + hh, czr);
        topY = 0.3 + 3.0 * wallK;
      } else if (r.fn === 'langgar' || r.fn === 'lumbung') {   // berpanggung
        var base = r.fn === 'langgar' ? 0.7 : 0.9, wh = (r.fn === 'langgar' ? 2.4 : 2.2) * wallK, sideL = faceSide(r);
        posts(r, 0, base, 1.6, M.wood, 0.18);
        box(r.w, 0.12, r.h, tint(M.slat, col), cxr, base, czr);
        if (r.fn === 'langgar') {
          wallsBox(r, base + 0.06, wh * 0.45, tint(M.wallHouse('#c9a476'), col), [sideL]);          // dinding rendah, muka terbuka
          posts(r, base + 0.06, wh, 2.2, M.woodLight, 0.14);
          if (roofOn) hip(r, base + 0.06 + wh, Math.min(r.w, r.h) * 0.55, 0.7, M.roof);
          topY = base + wh + Math.min(r.w, r.h) * 0.55;
        } else {
          wallsBox(r, base + 0.06, wh, tint(M.wallHouse('#8a6a45'), col));
          if (roofOn) { var ax2 = gable(r, base + 0.06 + wh, Math.min(r.w, r.h) * 0.7, 0.5, M.roof); gableEnds(r, base + 0.06 + wh, Math.min(r.w, r.h) * 0.7, M.wood, ax2); }
          topY = base + wh + Math.min(r.w, r.h) * 0.7;
        }
      } else if (r.fn === 'dapur' || r.fn === 'kandang' || r.fn === 'kmluar' || r.fn === 'lainnya') {
        var wh2 = (r.fn === 'kmluar' ? 2.0 : r.fn === 'kandang' ? 2.3 : 2.5) * wallK, side2 = faceSide(r);
        box(r.w, 0.1, r.h, M.soil, cxr, 0.05, czr);
        var open2 = r.fn === 'kandang' ? [side2] : null;
        wallsBox(r, 0.1, wh2, tint(r.fn === 'lainnya' ? M.wallHouse('#d8d2c2') : M.gedhek, col), open2);
        if (r.fn === 'kandang') posts(r, 0.1, wh2, 2.2, M.wood, 0.14);
        if (r.fn === 'dapur') openings(r, side2, 0.1, wh2, 1, true);
        if (roofOn && r.fn !== 'kmluar') { var rise2 = Math.min(r.w, r.h) * 0.4, ax3 = gable(r, 0.1 + wh2, rise2, 0.5, r.fn === 'kandang' ? M.roofDark : M.roof); gableEnds(r, 0.1 + wh2, rise2, M.gedhek, ax3); topY = 0.1 + wh2 + rise2; }
        else { if (roofOn) shed(r, 0.1 + wh2 + 0.25, 0.1 + wh2, 0.2, M.seng, 'N'); topY = 0.1 + wh2; }
      } else if (r.fn === 'sumur') {
        var rad = Math.min(r.w, r.h) * 0.32, ring = new T.Mesh(new T.CylinderGeometry(rad, rad, 0.8, 24, 1, true), M.stone); ring.material.side = T.DoubleSide; ring.position.set(cxr, 0.4, czr); add(ring);
        var wat = new T.Mesh(new T.CircleGeometry(rad * 0.95, 24), M.water); wat.rotation.x = -Math.PI / 2; wat.position.set(cxr, 0.5, czr); add(wat, false);
        box(Math.min(r.w, r.h) * 0.9, 0.08, Math.min(r.w, r.h) * 0.9, M.stone, cxr, 0.04, czr);
        topY = 1.2;
      } else if (r.fn === 'bale') {
        posts(r, 0, 0.45, 1.4, M.wood, 0.12); box(r.w, 0.1, r.h, tint(M.slat, col), cxr, 0.5, czr); topY = 0.8;
      }
      self.labels.push({ name: r.name, p: new T.Vector3(cxr, topY + 0.6, czr) });
    });

    // vegetasi & pagar rumpun bambu
    function tree(x, z, h, cr) {
      if (line) return;
      var t1 = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, h * 0.55, 6), M.trunk); t1.position.set(x, h * 0.275, z); add(t1);
      [[0, 0, 0, 1], [0.5, 0.3, 0.2, 0.75], [-0.45, 0.2, -0.3, 0.7]].forEach(function (o, i) {
        var s = new T.Mesh(new T.IcosahedronGeometry(cr * o[3], 1), i ? M.leaf2 : M.leaf); s.position.set(x + o[0] * cr, h * 0.62 + o[1] * cr, z + o[2] * cr); s.scale.y = 0.8; add(s);
      });
    }
    function bambooClump(x, z, n, h) {             // rumpun bambu: batang condong keluar + gumpalan daun di ujung
      if (line) return; var r0 = rnd(Math.round(x * 31 + z * 17) || 3);
      for (var i = 0; i < n; i++) {
        var a = r0() * Math.PI * 2, lean = 0.12 + r0() * 0.28, hh = h * (0.75 + r0() * 0.35);
        var cul = new T.Mesh(new T.CylinderGeometry(0.045, 0.07, hh, 5), M.bamboo);
        var tx = Math.cos(a) * Math.sin(lean) * hh / 2, tz = Math.sin(a) * Math.sin(lean) * hh / 2;
        cul.position.set(x + Math.cos(a) * 0.25 + tx, hh * Math.cos(lean) / 2, z + Math.sin(a) * 0.25 + tz);
        cul.lookAt(x + Math.cos(a) * 0.25 + tx * 2, hh * Math.cos(lean), z + Math.sin(a) * 0.25 + tz * 2); cul.rotateX(Math.PI / 2); add(cul);
        for (var k = 0; k < 2; k++) {
          var lf = new T.Mesh(new T.IcosahedronGeometry(0.45 + r0() * 0.3, 0), k % 2 ? M.leaf : M.leaf2);
          var t = 0.65 + k * 0.15; lf.position.set(x + Math.cos(a) * 0.25 + tx * 2 * t + (r0() - 0.5) * 0.4, hh * Math.cos(lean) * t + 0.2, z + Math.sin(a) * 0.25 + tz * 2 * t + (r0() - 0.5) * 0.4);
          lf.scale.set(1.3, 0.55, 1.3); add(lf);
        }
      }
    }
    var vegOn = this.opt.veg && !line && this.mode === 'persp';
    if (vegOn) {
      var m2 = 3.6, X0 = b.x0 - m2, X1 = b.x1 + m2, Z0 = b.z0 - m2, Z1 = b.z1 + m2, gates = rooms.filter(function (r) { return r.fn === 'pintu'; });
      function nearGate(x, z) { return gates.some(function (g) { return x > g.x - 2.5 && x < g.x + g.w + 2.5 && z > g.y - 3.5 && z < g.y + g.h + 3.5; }); }
      var stepB = 4.6;
      for (var x = X0; x <= X1; x += stepB) { [Z0, Z1].forEach(function (z) { if (!nearGate(x, z)) bambooClump(x + (rnd(Math.round(x*7))() - 0.5), z, 4, 7); }); }
      for (var z = Z0 + stepB; z < Z1; z += stepB) { [X0, X1].forEach(function (xx) { if (!nearGate(xx, z)) bambooClump(xx, z + (rnd(Math.round(z*7))() - 0.5), 4, 7); }); }
      var rr = rnd(42); for (var k = 0; k < 6; k++) { var tx = X0 - 3 - rr() * 6, tz = Z0 + rr() * (Z1 - Z0); tree(k % 2 ? tx : X1 + 3 + rr() * 6, tz, 7 + rr() * 3, 2.4 + rr()); }
    }
    this.scene.background = line ? new T.Color(0xffffff) : (this.mode === 'persp' ? skyTex() : new T.Color(0xeef3f7));
    this.scene.fog = line || this.mode !== 'persp' ? null : new T.Fog(0xd6e4ef, size * 3.5, size * 10);
    // matahari
    this.sun.position.set(cx - size * 0.6, size * 1.3, cz + size * 0.9); this.sun.target.position.set(cx, 0, cz);
    var sc = this.sun.shadow.camera, ext = size * 0.95; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = size * 5; sc.updateProjectionMatrix();
    this.sun.visible = !line; this.hemi.intensity = line ? 1 : 0.55;
    this.renderer.toneMapping = line ? T.NoToneMapping : T.ACESFilmicToneMapping;
    if (this.mode !== 'persp' && this.mode !== 'top') { var gl2 = new T.Mesh(new T.BoxGeometry(gw, 0.12, gd), new T.MeshBasicMaterial({ color: 0x2a2f3a })); gl2.position.set(cx, -0.06, cz); G.add(gl2); }
    this.center = new T.Vector3(cx, 1.5, cz); this.size = size;
    this.render();
  };

  /* ---------- kamera & tampak ---------- */
  View3DThree.prototype.setView = function (m, keep) {
    var was = this.mode; this.mode = m; if (!this.ready) return;
    if ((was === 'persp') !== (m === 'persp')) this.build();
    var c = this.center || new T.Vector3(), s = this.size || 20;
    if (m === 'persp') {
      if (!keep || !this._placed) { this.pcam.position.set(c.x - s * 0.7, s * 0.65, c.z + s * 1.05); this._placed = true; }
      this.controls.target.copy(c); this.controls.enabled = true; this.controls.update();
    } else this.controls.enabled = false;
    this.render();
  };
  View3DThree.prototype.fitOrtho = function () {
    var W = this.cv.clientWidth || 800, H = this.cv.clientHeight || 520, b = this.bb, c = this.center, mode = this.mode, oc = this.ocam;
    var spanX = b.x1 - b.x0, spanZ = b.z1 - b.z0, top = (this.labels || []).reduce(function (m, l) { return Math.max(m, l.p.y); }, 4), cy = top * 0.42;
    var w, h;
    if (mode === 'top') { w = spanX * 1.15; h = spanZ * 1.15; oc.position.set(c.x, 100, c.z); oc.up.set(0, 0, -1); oc.lookAt(c.x, 0, c.z); }
    else {
      var horiz = mode === 'front' || mode === 'back'; w = (horiz ? spanX : spanZ) * 1.12; h = top * 1.5;
      var d = { front: [0, 0, 1], back: [0, 0, -1], east: [1, 0, 0], west: [-1, 0, 0] }[mode];
      oc.up.set(0, 1, 0); oc.position.set(c.x + d[0] * 100, cy, c.z + d[2] * 100); oc.lookAt(c.x, cy, c.z);
    }
    var asp = W / H; if (w / h > asp) h = w / asp; else w = h * asp;
    oc.left = -w / 2; oc.right = w / 2; oc.top = h / 2; oc.bottom = -h / 2; oc.updateProjectionMatrix();
  };
  View3DThree.prototype.render = function () {
    if (!this.ready || !this.renderer) return;
    var W = this.cv.clientWidth || 800, H = this.cv.clientHeight || 520;
    var sz = this.renderer.getSize(new T.Vector2()); if (sz.x !== W || sz.y !== H) this.renderer.setSize(W, H, false);
    var cam;
    if (this.mode === 'persp') { this.pcam.aspect = W / H; this.pcam.updateProjectionMatrix(); cam = this.pcam; }
    else { this.fitOrtho(); cam = this.ocam; }
    this.renderer.render(this.scene, cam);
    this.drawLabels(cam, W, H);
  };
  View3DThree.prototype.drawLabels = function (cam, W, H) {
    var L = this.lab; var showL = this.opt.labels && (this.mode === 'persp' || this.mode === 'top');
    var html = '', v = new T.Vector3(), names = { persp: 'Perspektif · seret = putar, kanan-seret = geser, roda = zoom', front: 'Tampak selatan (sisi bawah denah)', back: 'Tampak utara (sisi atas denah)', east: 'Tampak timur (sisi kanan denah)', west: 'Tampak barat (sisi kiri denah)', top: 'Pandangan atas' };
    (showL ? this.labels || [] : []).forEach(function (l) {
      v.copy(l.p).project(cam); if (v.z > 1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05) return;
      html += '<span style="left:' + ((v.x + 1) / 2 * W).toFixed(0) + 'px;top:' + ((1 - v.y) / 2 * H).toFixed(0) + 'px">' + String(l.name).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
    });
    L.innerHTML = html + '<em class="v3-cap">' + names[this.mode] + (this.mode !== 'persp' ? ' · proyeksi ortografis' : '') + '</em>';
  };
  View3DThree.prototype.draw = function () { if (this.ready) this.build(); };
  View3DThree.prototype.snapshot = function (cb) { this.render(); this.cv.toBlob(cb); };

  root.View3DThree = View3DThree;
})(this);
