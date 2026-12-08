/* Tanean Lanjhang Depth Calculation — penampil 3D & tampak (canvas, tanpa pustaka luar)
 * Model dibangkitkan dari denah: massa diekstrusi, atap pelana sepanjang sisi panjang,
 * langgar & lumbung berpanggung, tanean & lorong sebagai bidang tanah.
 * Dibuat oleh Pindo Tutuko
 */
(function (root) {
  'use strict';
  function V(x, y, z) { return [x, y, z]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    f = Math.max(0, Math.min(1.25, f));
    return 'rgb(' + Math.round(Math.min(255, r * f)) + ',' + Math.round(Math.min(255, g * f)) + ',' + Math.round(Math.min(255, b * f)) + ')';
  }
  var ROOF = '#9b4b33', WALL = '#efe6d6';

  function buildFaces(state, FN, opt) {
    var F = [];
    function quad(pts, col, kind, room) { F.push({ p: pts, c: col, k: kind, room: room }); }
    (state.rooms || []).forEach(function (r) {
      var f = FN[r.fn] || FN.lainnya;
      var x0 = r.x, x1 = r.x + r.w, z0 = r.y, z1 = r.y + r.h;
      var col = opt.colorOf ? opt.colorOf(r) : f.color;
      if (!f.h) { quad([V(x0, 0.02, z0), V(x1, 0.02, z0), V(x1, 0.02, z1), V(x0, 0.02, z1)], col, 'ground', r); return; }
      var b = f.base || 0, h = b + (opt.wallH ? f.h * opt.wallH : f.h);
      if (b) { // panggung
        var i = 0.35;
        quad([V(x0 + i, 0, z1 - i), V(x1 - i, 0, z1 - i), V(x1 - i, b, z1 - i), V(x0 + i, b, z1 - i)], '#6b5a48', 'wall', r);
        quad([V(x1 - i, 0, z1 - i), V(x1 - i, 0, z0 + i), V(x1 - i, b, z0 + i), V(x1 - i, b, z1 - i)], '#6b5a48', 'wall', r);
        quad([V(x1 - i, 0, z0 + i), V(x0 + i, 0, z0 + i), V(x0 + i, b, z0 + i), V(x1 - i, b, z0 + i)], '#6b5a48', 'wall', r);
        quad([V(x0 + i, 0, z0 + i), V(x0 + i, 0, z1 - i), V(x0 + i, b, z1 - i), V(x0 + i, b, z0 + i)], '#6b5a48', 'wall', r);
      }
      var wc = r.fn === 'amper' ? shade(col, 1.05) : WALL;
      quad([V(x0, b, z1), V(x1, b, z1), V(x1, h, z1), V(x0, h, z1)], wc, 'wall', r);   // selatan
      quad([V(x1, b, z1), V(x1, b, z0), V(x1, h, z0), V(x1, h, z1)], wc, 'wall', r);   // timur
      quad([V(x1, b, z0), V(x0, b, z0), V(x0, h, z0), V(x1, h, z0)], wc, 'wall', r);   // utara
      quad([V(x0, b, z0), V(x0, b, z1), V(x0, h, z1), V(x0, h, z0)], wc, 'wall', r);   // barat
      if (!opt.roof) { quad([V(x0, h, z0), V(x0, h, z1), V(x1, h, z1), V(x1, h, z0)], col, 'top', r); return; }
      var o = 0.4, rh = Math.min(r.w, r.h) * 0.42;
      var X0 = x0 - o, X1 = x1 + o, Z0 = z0 - o, Z1 = z1 + o;
      if (r.w >= r.h) { // bubungan barat–timur
        var zm = (z0 + z1) / 2;
        quad([V(X0, h, Z1), V(X1, h, Z1), V(X1, h + rh, zm), V(X0, h + rh, zm)], ROOF, 'roof', r);
        quad([V(X1, h, Z0), V(X0, h, Z0), V(X0, h + rh, zm), V(X1, h + rh, zm)], ROOF, 'roof', r);
        quad([V(x1, h, z1), V(x1, h, z0), V(x1, h + rh, zm)], wc, 'wall', r);
        quad([V(x0, h, z0), V(x0, h, z1), V(x0, h + rh, zm)], wc, 'wall', r);
      } else {
        var xm = (x0 + x1) / 2;
        quad([V(X1, h, Z1), V(X1, h, Z0), V(xm, h + rh, Z0), V(xm, h + rh, Z1)], ROOF, 'roof', r);
        quad([V(X0, h, Z0), V(X0, h, Z1), V(xm, h + rh, Z1), V(xm, h + rh, Z0)], ROOF, 'roof', r);
        quad([V(x0, h, z1), V(x1, h, z1), V(xm, h + rh, z1)], wc, 'wall', r);
        quad([V(x1, h, z0), V(x0, h, z0), V(xm, h + rh, z0)], wc, 'wall', r);
      }
    });
    return F;
  }

  function View3D(canvas, getState, FN) {
    this.cv = canvas; this.getState = getState; this.FN = FN;
    this.yaw = -0.6; this.pitch = 0.55; this.zoom = 1; this.mode = 'persp';
    this.opt = { roof: true, labels: true, wallH: 1, colorOf: null };
    var self = this, drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (self.mode !== 'persp') self.mode = 'persp';
      self.yaw += (e.clientX - drag.x) * 0.008; self.pitch = Math.max(0.05, Math.min(1.5, self.pitch + (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY }; self.draw();
      if (self.onMode) self.onMode('persp');
    });
    canvas.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); self.zoom *= e.deltaY < 0 ? 1.1 : 0.9; self.draw(); }, { passive: false });
  }
  View3D.prototype.setView = function (m) {
    this.mode = m;
    if (m === 'persp') { this.yaw = -0.6; this.pitch = 0.55; }
    this.draw();
  };
  View3D.prototype.draw = function () {
    var cv = this.cv, ctx = cv.getContext('2d');
    var dpr = (root.devicePixelRatio || 1), W = cv.clientWidth || 800, H = cv.clientHeight || 520;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var st = this.getState(); var rooms = st.rooms || [];
    ctx.fillStyle = '#eef3f8'; ctx.fillRect(0, 0, W, H);
    if (!rooms.length) { ctx.fillStyle = '#5d6779'; ctx.font = '14px system-ui'; ctx.fillText('Belum ada ruang. Gambar ruang pada Denah 2D.', 20, 30); return; }
    var minx = Infinity, maxx = -Infinity, minz = Infinity, maxz = -Infinity;
    rooms.forEach(function (r) { minx = Math.min(minx, r.x); maxx = Math.max(maxx, r.x + r.w); minz = Math.min(minz, r.y); maxz = Math.max(maxz, r.y + r.h); });
    var cx = (minx + maxx) / 2, cz = (minz + maxz) / 2, size = Math.max(maxx - minx, maxz - minz, 5);
    var faces = buildFaces(st, this.FN, this.opt);
    // tanah
    var g = size * 0.18;
    faces.unshift({ p: [V(minx - g, 0, minz - g), V(maxx + g, 0, minz - g), V(maxx + g, 0, maxz + g), V(minx - g, 0, maxz + g)], c: '#d8e2c8', k: 'base' });
    var yaw = this.yaw, pitch = this.pitch, ortho = this.mode !== 'persp';
    // tampak: arah pandang tetap (koordinat denah; "selatan" = sisi bawah denah)
    var M = { front: [0, 0.0001], back: [Math.PI, 0.0001], east: [Math.PI / 2, 0.0001], west: [-Math.PI / 2, 0.0001], top: [0, Math.PI / 2 - 0.0001] };
    if (M[this.mode]) { yaw = M[this.mode][0]; pitch = M[this.mode][1]; }
    var target = V(cx, 1.5, cz), dist = size * 1.6 / this.zoom;
    var cam = V(cx + dist * Math.cos(pitch) * Math.sin(yaw), 1.5 + dist * Math.sin(pitch), cz + dist * Math.cos(pitch) * Math.cos(yaw));
    var f = norm(sub(target, cam)), up = Math.abs(f[1]) > 0.99 ? V(0, 0, -1) : V(0, 1, 0);
    var r = norm(cross(f, up)), u = cross(r, f);
    var fl = Math.min(W, H) * 1.25, os = (this.mode === 'top' ? Math.min(W, H) / (size * 1.15) : Math.min(W / (size * 1.12), H / 14)) * this.zoom;
    function P(p) {
      var v = sub(p, cam), x = dot(v, r), y = dot(v, u), z = dot(v, f);
      if (ortho) return [W / 2 + x * os, H / 2 - y * os, z];
      z = Math.max(z, 0.1); return [W / 2 + x * fl / z, H / 2 - y * fl / z, z];
    }
    var light = norm(V(-0.4, 0.9, 0.5));
    var list = [];
    faces.forEach(function (fc) {
      var a = sub(fc.p[1], fc.p[0]), b = sub(fc.p[fc.p.length - 1], fc.p[0]);
      var n = norm(cross(a, b));
      var c = fc.p.reduce(function (s, q) { return [s[0] + q[0] / fc.p.length, s[1] + q[1] / fc.p.length, s[2] + q[2] / fc.p.length]; }, [0, 0, 0]);
      var toCam = ortho ? [-f[0], -f[1], -f[2]] : sub(cam, c);
      if (fc.k !== 'base' && fc.k !== 'ground' && dot(n, toCam) <= 0) return;
      var pr = fc.p.map(P);
      var depth = pr.reduce(function (s, q) { return s + q[2]; }, 0) / pr.length;
      var l = 0.62 + 0.45 * Math.max(0, dot(n, light));
      list.push({ pr: pr, col: fc.k === 'base' || fc.k === 'ground' ? fc.c : shade(fc.c.charAt(0) === '#' ? fc.c : '#cccccc', l), raw: fc.c, depth: fc.k === 'base' ? 1e9 : fc.k === 'ground' ? 1e8 + depth : depth, k: fc.k });
    });
    list.sort(function (a, b) { return b.depth - a.depth; });
    list.forEach(function (it) {
      ctx.beginPath(); it.pr.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath();
      ctx.fillStyle = it.raw.charAt(0) === '#' ? it.col : it.raw; ctx.fill();
      ctx.strokeStyle = it.k === 'roof' ? '#5e2c1d' : 'rgba(23,32,51,.45)'; ctx.lineWidth = it.k === 'base' ? 0 : 0.7; if (it.k !== 'base') ctx.stroke();
    });
    if (this.opt.labels) {
      ctx.font = '600 11px system-ui'; ctx.textAlign = 'center';
      var FNs = this.FN;
      rooms.forEach(function (rm) {
        var fx = FNs[rm.fn] || FNs.lainnya, top = (fx.base || 0) + (fx.h || 0) + (fx.h ? Math.min(rm.w, rm.h) * 0.42 + 0.6 : 0.3);
        var q = P(V(rm.x + rm.w / 2, top, rm.y + rm.h / 2));
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.strokeText(rm.name, q[0], q[1]);
        ctx.fillStyle = '#172033'; ctx.fillText(rm.name, q[0], q[1]);
      });
    }
    // kompas
    var nN = st.north || 0, t = nN * Math.PI / 180, nv = V(Math.sin(t), 0, -Math.cos(t));
    var o0 = P(V(maxx + g * 0.6, 0, minz - g * 0.6)), o1 = P(V(maxx + g * 0.6 + nv[0] * 3, 0, minz - g * 0.6 + nv[2] * 3));
    ctx.strokeStyle = '#172033'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o0[0], o0[1]); ctx.lineTo(o1[0], o1[1]); ctx.stroke();
    ctx.fillStyle = '#172033'; ctx.font = '700 13px system-ui'; ctx.fillText('U', o1[0], o1[1] - 6);
    var names = { persp: 'Perspektif', front: 'Tampak bawah denah (default: selatan)', back: 'Tampak atas denah (default: utara)', east: 'Tampak kanan denah (default: timur)', west: 'Tampak kiri denah (default: barat)', top: 'Pandangan atas' };
    ctx.textAlign = 'left'; ctx.font = '12px system-ui'; ctx.fillStyle = '#5d6779';
    ctx.fillText(names[this.mode] + (ortho ? ' · proyeksi ortografis' : ' · seret = putar, roda = zoom'), 12, H - 12);
  };

  root.View3D = View3D;
})(this);
