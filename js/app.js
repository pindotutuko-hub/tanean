/* Tanean Lanjhang Depth Calculation — antarmuka utama
 * Dibuat oleh Pindo Tutuko
 */
(function () {
  'use strict';
  var FN = TLT.FN, TPL = TLT.TEMPLATES, A = TLA;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var VERSION = '1.7';
  var STORE = 'tanean-lanjeng-v1';

  var S = { name: '', address: '', north: 0, kondisi: '', prinsip: {}, rooms: [], links: [], underlay: null };
  var KONDISI = [['', '—'], ['utuh', 'Utuh'], ['adaptif', 'Adaptif'], ['terurai', 'Terurai']];
  var PRINSIP = [['tanean', 'Tanean (halaman bersama)'], ['kobhung', 'Kobhung'], ['teras', 'Teras sebagai ruang peralihan'], ['kerabat', 'Pengelompokan rumah berdasarkan kekerabatan'], ['senioritas', 'Hierarki senioritas (posisi rumah)']];
  var STATUS = [['', '—'], ['bertahan', 'Bertahan'], ['berubah', 'Berubah'], ['hilang', 'Hilang']];
  var ui = { tool: 'select', color: 'depth', style: 'denah', sel: null, from: null, snap: 0.5, view: null, tab: 'plan' };
  var hist = [], fut = [], AN = null, PT = null, v3 = null;

  /* ---------- util ---------- */
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e); return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lab(list, v) { var x = list.find(function (o) { return o[0] === (v || ''); }); return x && v ? x[1] : ''; }
  function f2(v, d) { return v == null || isNaN(v) ? '–' : (+v).toFixed(d == null ? 2 : d); }
  function snap(v) { return Math.round(v / ui.snap) * ui.snap; }
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2600); }
  function uid() { var i = 1; while (S.rooms.some(function (r) { return r.id === 'n' + i; })) i++; return 'n' + i; }
  function room(id) { return S.rooms.find(function (r) { return r.id === id; }); }
  function nameOf(id) { return id === 'out' ? 'Luar' : (room(id) || {}).name || id; }
  function download(name, data, type) {
    var b = data instanceof Blob ? data : new Blob([data], { type: type || 'text/plain' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function fileBase() { return (S.name || 'tanean').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'tanean'; }

  /* ---------- riwayat (undo/redo) & simpan lokal ---------- */
  function snapshot() { return JSON.stringify({ name: S.name, address: S.address, north: S.north, kondisi: S.kondisi, prinsip: S.prinsip, rooms: S.rooms, links: S.links }); }
  function commit() { hist.push(snapshot()); if (hist.length > 80) hist.shift(); fut = []; updUndo(); }
  function restore(js) { var o = JSON.parse(js); S.name = o.name; S.address = o.address; S.north = o.north || 0; S.kondisi = o.kondisi || ''; S.prinsip = o.prinsip || {}; S.rooms = o.rooms; S.links = o.links; }
  function undo() { if (!hist.length) return; fut.push(snapshot()); restore(hist.pop()); ui.sel = null; syncProject(); refresh(); updUndo(); }
  function redo() { if (!fut.length) return; hist.push(snapshot()); restore(fut.pop()); ui.sel = null; syncProject(); refresh(); updUndo(); }
  function updUndo() { $('#undoBtn').disabled = !hist.length; $('#redoBtn').disabled = !fut.length; }
  function saveLocal() { try { localStorage.setItem(STORE, snapshot()); } catch (e) { /* abaikan */ } }

  /* ---------- warna ---------- */
  // skala kedalaman berurutan terang → gelap (gaya YlGnBu), langkah dibuat lebih tegas
  var DEPTHC = ['#fff6c9', '#ffd966', '#a8dba8', '#3fb0a9', '#2475b0', '#283c8f', '#2a1f6b', '#1b1146', '#0d0a2b'];
  function isDark(c) {
    var m = /^#([0-9a-f]{6})$/i.exec(c), r, g, b;
    if (m) { var v = parseInt(m[1], 16); r = v >> 16 & 255; g = v >> 8 & 255; b = v & 255; }
    else { m = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(c); if (!m) return false; r = +m[1]; g = +m[2]; b = +m[3]; }
    var L = function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * L(r) + 0.7152 * L(g) + 0.0722 * L(b) < 0.28;
  }
  function depthColor(d) { return d == null ? '#cfd4dc' : DEPTHC[Math.min(d, DEPTHC.length - 1)]; }
  function integColor(v, lo, hi) {
    if (v == null) return '#cfd4dc';
    var t = hi > lo ? (v - lo) / (hi - lo) : 0.5;
    var a = [37, 99, 168], b = [250, 214, 92], c = [190, 40, 40], m = t < 0.5 ? [a, b, t * 2] : [b, c, (t - 0.5) * 2];
    var p = m[0].map(function (x, i) { return Math.round(x + (m[1][i] - x) * m[2]); });
    return 'rgb(' + p.join(',') + ')';
  }
  function roomColor(r) {
    if (ui.color === 'fn') return (FN[r.fn] || FN.lainnya).color;
    var n = AN && AN.nodes[r.id];
    if (ui.color === 'depth') return n && n.reachable ? depthColor(n.depth) : '#cfd4dc';
    var vals = S.rooms.map(function (x) { return AN.nodes[x.id].integ; }).filter(function (v) { return v != null; });
    return integColor(n && n.integ, Math.min.apply(null, vals), Math.max.apply(null, vals));
  }

  /* ---------- denah 2D ---------- */
  var svg = $('#plan'), G = {};
  function initSvg() {
    svg.innerHTML = '';
    var defs = el('defs', {}, svg);
    var pv = el('pattern', { id: 'pvTanean', patternUnits: 'userSpaceOnUse', width: 1, height: 1 }, defs);
    el('circle', { cx: 0.25, cy: 0.25, r: 0.045, fill: '#8a7647', opacity: 0.55 }, pv); el('circle', { cx: 0.75, cy: 0.7, r: 0.035, fill: '#8a7647', opacity: 0.45 }, pv);
    var gr = el('pattern', { id: 'pvGrass', patternUnits: 'userSpaceOnUse', width: 1.2, height: 1.2 }, defs);
    el('path', { d: 'M0.2 0.5 l0.08 -0.18 l0.08 0.18 M0.8 1.0 l0.08 -0.18 l0.08 0.18', stroke: '#6f8f4e', 'stroke-width': 0.035, fill: 'none', opacity: 0.6 }, gr);
    G.ul = el('g', {}, svg); G.grid = el('g', { class: 'grid' }, svg); G.rooms = el('g', {}, svg);
    G.links = el('g', {}, svg); G.labels = el('g', { class: 'labels' }, svg); G.over = el('g', {}, svg); G.north = el('g', { class: 'north' }, svg);
  }
  function bbox() {
    if (!S.rooms.length) return { x0: 0, y0: 0, x1: 30, y1: 20 };
    var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    S.rooms.forEach(function (r) { b.x0 = Math.min(b.x0, r.x); b.y0 = Math.min(b.y0, r.y); b.x1 = Math.max(b.x1, r.x + r.w); b.y1 = Math.max(b.y1, r.y + r.h); });
    return b;
  }
  function fit() {
    var b = bbox(), W = svg.clientWidth || 800, H = svg.clientHeight || 540, pad = 4;
    var w = b.x1 - b.x0 + pad * 2, h = b.y1 - b.y0 + pad * 2 + 2;
    var s = Math.max(w / W, h / H);
    ui.view = { x: (b.x0 + b.x1) / 2 - W * s / 2, y: (b.y0 + b.y1) / 2 - H * s / 2 - 1, s: s };
    applyView(); if (AN) drawPlan();
  }
  function applyView() {
    var W = svg.clientWidth || 800, H = svg.clientHeight || 540, v = ui.view;
    svg.setAttribute('viewBox', [v.x, v.y, W * v.s, H * v.s].join(' '));
    drawGrid(); drawNorth();
  }
  function pt(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; p = p.matrixTransform(m.inverse()); return { x: p.x, y: p.y }; }
  function drawGrid() {
    G.grid.innerHTML = ''; var v = ui.view, W = (svg.clientWidth || 800) * v.s, H = (svg.clientHeight || 540) * v.s;
    var step = v.s > 0.12 ? 5 : 1;
    for (var x = Math.floor(v.x / step) * step; x < v.x + W; x += step) el('line', { x1: x, y1: v.y, x2: x, y2: v.y + H, class: x % 5 === 0 ? 'major' : '' }, G.grid);
    for (var y = Math.floor(v.y / step) * step; y < v.y + H; y += step) el('line', { x1: v.x, y1: y, x2: v.x + W, y2: y, class: y % 5 === 0 ? 'major' : '' }, G.grid);
  }
  function drawNorth() {
    G.north.innerHTML = ''; var v = ui.view, W = (svg.clientWidth || 800) * v.s, s = v.s * 26;
    var g = el('g', { transform: 'translate(' + (v.x + W - s * 1.6) + ',' + (v.y + s * 1.8) + ') rotate(' + (S.north || 0) + ')' }, G.north);
    el('path', { d: 'M0 ' + (-s) + ' L' + (s * 0.35) + ' ' + (s * 0.3) + ' L0 0 L' + (-s * 0.35) + ' ' + (s * 0.3) + 'Z' }, g);
    var t = el('text', { y: s * 1.1, 'font-size': s * 0.7 }, g); t.textContent = 'U';
  }
  function drawUnderlay() {
    G.ul.innerHTML = ''; var u = S.underlay; $('#underlayBar').hidden = !u; if (!u) return;
    el('image', { href: u.src, x: u.x, y: u.y, width: u.w, height: u.w * u.ratio, opacity: u.op, preserveAspectRatio: 'none' }, G.ul);
  }
  function shared(a, b) { // titik tengah sisi bersama (jika bersentuhan)
    var e = 0.06;
    var ox0 = Math.max(a.x, b.x), ox1 = Math.min(a.x + a.w, b.x + b.w), oy0 = Math.max(a.y, b.y), oy1 = Math.min(a.y + a.h, b.y + b.h);
    if (ox1 - ox0 > 0.3 && Math.abs(oy1 - oy0) < e) return { x: (ox0 + ox1) / 2, y: oy0 };
    if (oy1 - oy0 > 0.3 && Math.abs(ox1 - ox0) < e) return { x: ox0, y: (oy0 + oy1) / 2 };
    return null;
  }
  function outPoint(r) { // titik sisi ruang yang paling dekat ke batas luar keseluruhan
    var b = bbox(), d = [[r.x - b.x0, 'W'], [b.x1 - (r.x + r.w), 'E'], [r.y - b.y0, 'N'], [b.y1 - (r.y + r.h), 'S']].sort(function (p, q) { return p[0] - q[0]; })[0][1];
    return { W: { x: r.x, y: r.y + r.h / 2, dx: -1, dy: 0 }, E: { x: r.x + r.w, y: r.y + r.h / 2, dx: 1, dy: 0 }, N: { x: r.x + r.w / 2, y: r.y, dx: 0, dy: -1 }, S: { x: r.x + r.w / 2, y: r.y + r.h, dx: 0, dy: 1 } }[d];
  }

  /* label ruang: muat di dalam kotak, pecah baris, ukur panjang nyata bila tersedia */
  function splitName(name) {
    var p = String(name).split(/\s+[–-]\s+/);
    if (p.length > 1) return [p[0], p.slice(1).join(' – ')];
    var w = String(name).split(' ');
    if (w.length > 2 && name.length > 14) { var h = Math.ceil(w.length / 2); return [w.slice(0, h).join(' '), w.slice(h).join(' ')]; }
    return [String(name)];
  }
  function measure(t) { try { return t.getComputedTextLength ? t.getComputedTextLength() : 0; } catch (e) { return 0; } }
  function fitText(t, maxW, fs, minFs) { // perkecil sampai muat; elipsis hanya bila di bawah ukuran minimum
    var L = measure(t); if (!L) return fs;
    for (var k = 0; k < 4 && L > maxW && fs > minFs; k++) { fs = Math.max(minFs, fs * maxW / L * 0.97); t.setAttribute('font-size', fs); L = measure(t); }
    var txt = t.textContent;
    while (L > maxW * 1.02 && txt.length > 3) { txt = txt.slice(0, -2); t.textContent = txt + '…'; L = measure(t); }
    return fs;
  }
  function layouts(name) {
    name = String(name); var out = [[name]];
    var d = name.split(/\s+[–-]\s+/);
    var halve = function (str) { var w = str.split(' '); if (w.length < 2) return [str]; var best = null; for (var i = 1; i < w.length; i++) { var A = w.slice(0, i).join(' '), B = w.slice(i).join(' '), m = Math.max(A.length, B.length); if (!best || m < best[2]) best = [A, B, m]; } return [best[0], best[1]]; };
    if (d.length > 1) { var sub = d.slice(1).join(' – '); out.push([d[0], sub]); var hs = halve(sub); if (hs.length > 1) out.push([d[0], hs[0], hs[1]]); }
    else { var h = halve(name); if (h.length > 1) out.push(h); }
    var words = name.split(/\s+/); if (words.length > 2) out.push(words);
    return out;
  }
  function drawLabel(g, r, n) {
    var px = ui.view ? ui.view.s : 0.05, minFs = 9.5 * px;          // ±9,5 px di layar
    var vert = r.h > r.w * 1.6;                                      // kotak tinggi-ramping: boleh tegak
    var W = vert ? r.h : r.w, H = vert ? r.w : r.h, pad = Math.min(0.3, W * 0.06);
    var info = (n.reachable ? 'depth ' + n.depth : 'tak terjangkau') + ' · ' + (r.w * r.h).toFixed(1) + ' m²' + (ui.color === 'integ' && n.integ != null ? ' · i ' + n.integ.toFixed(2) : '');
    var infoShort = (n.reachable ? 'd' + n.depth : '×') + ' · ' + Math.round(r.w * r.h) + ' m²';
    function score(L, withInfo) {
      var m = L.reduce(function (x, l, i) { return Math.max(x, l.length * (i ? 0.85 : 1)); }, 1);
      return Math.min(1.0, (W - 2 * pad) / (m * 0.64), H / (L.length * 1.18 + (withInfo ? 1.05 : 0.3)));
    }
    var best = null;
    layouts(r.name).forEach(function (L) { [true, false].forEach(function (wi) { var f = score(L, wi); var v = f * (wi ? 1.12 : 1) * (1 - 0.15 * (L.length - 1)); if (!best || v > best.v) best = { L: L, fs: f, wi: wi, v: v }; }); });
    // utamakan menampilkan info bila huruf tetap terbaca
    var wi = layouts(r.name).map(function (L) { return { L: L, fs: score(L, true), v: score(L, true) * (1 - 0.15 * (L.length - 1)) }; }).sort(function (x, y) { return y.v - x.v; })[0];
    if (wi.fs >= minFs * 1.1) best = { L: wi.L, fs: wi.fs, wi: true };
    var lines = best.L, fs = Math.max(best.fs, minFs), showInfo = best.wi;
    var ifs = Math.max(fs * 0.78, minFs * 0.9), infoTxt = info.length * ifs * 0.55 > W - 2 * pad ? infoShort : info;
    if (showInfo && infoTxt.length * ifs * 0.55 > W - 2 * pad) showInfo = false;
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    var gl = el('g', vert ? { transform: 'rotate(-90 ' + cx + ' ' + cy + ')' } : {}, g);
    var lh = fs * 1.18, total = lines.length * lh + (showInfo ? ifs * 1.15 : 0), y0 = cy - total / 2 + fs * 0.82;
    lines.forEach(function (ln, i) {
      var f = i ? Math.max(fs * 0.85, minFs) : fs;
      var t = el('text', { class: 'rname', x: cx, y: y0 + i * lh, 'font-size': f }, gl); t.textContent = ln;
      fitText(t, W - 2 * pad, f, minFs);
    });
    if (showInfo) { var d = el('text', { class: 'rdepth', x: cx, y: y0 + lines.length * lh - fs * 0.1, 'font-size': ifs }, gl); d.textContent = infoTxt; fitText(d, W - 2 * pad, ifs, minFs * 0.9); }
  }
  function edgeLine(a, b) { // garis akses dari tepi ke tepi (titik terdekat), bukan dari pusat ke pusat
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    var bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 }, ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    var pa = { x: clamp(bc.x, a.x, a.x + a.w), y: clamp(bc.y, a.y, a.y + a.h) };
    var pb = { x: clamp(pa.x, b.x, b.x + b.w), y: clamp(pa.y, b.y, b.y + b.h) };
    pa = { x: clamp(pb.x, a.x, a.x + a.w), y: clamp(pb.y, a.y, a.y + a.h) };
    return [pa.x, pa.y, pb.x, pb.y];
  }
  function drawPlan() {
    G.rooms.innerHTML = ''; G.links.innerHTML = ''; G.over.innerHTML = ''; G.labels.innerHTML = '';
    S.rooms.forEach(function (r) {
      var f = FN[r.fn] || FN.lainnya, n = AN.nodes[r.id];
      var col = roomColor(r), arsi = ui.style === 'denah', open = !f.h;
      var fill = arsi ? tint(col, open ? 0.55 : 0.62) : col;
      var g = el('g', { class: 'room' + (open ? ' open' : '') + (arsi ? ' arsi' : '') + (!arsi && isDark(col) ? ' dark' : '') + (r.fn === 'amper' ? ' porch' : '') + (ui.sel === r.id ? ' sel' : '') + (ui.from === r.id ? ' from' : ''), 'data-id': r.id }, G.rooms);
      el('rect', { class: 'body', x: r.x, y: r.y, width: r.w, height: r.h, fill: fill }, g);
      if (arsi && open) el('rect', { class: 'tex', x: r.x, y: r.y, width: r.w, height: r.h, fill: r.fn === 'tanean' ? 'url(#pvTanean)' : 'url(#pvGrass)' }, g);
      if (arsi && !open) {
        if (r.fn === 'amper') { // teras: lantai terbuka bertiang
          var cs = 0.28;
          [[r.x, r.y], [r.x + r.w - cs, r.y], [r.x, r.y + r.h - cs], [r.x + r.w - cs, r.y + r.h - cs], [r.x + r.w / 2 - cs / 2, r.y + r.h - cs]].forEach(function (c) { el('rect', { class: 'col', x: c[0], y: c[1], width: cs, height: cs }, g); });
        } else {
          el('rect', { class: 'wall', x: r.x, y: r.y, width: r.w, height: r.h }, g);
          if (f.base) el('rect', { class: 'stilt', x: r.x + 0.35, y: r.y + 0.35, width: r.w - 0.7, height: r.h - 0.7 }, g); // panggung
        }
      }
      var lg = el('g', { class: 'room lab' + (g.classList.contains('dark') ? ' dark' : '') + (g.classList.contains('arsi') ? ' arsi' : '') }, G.labels); drawLabel(lg, r, n);
      var tt = el('title', {}, g); tt.textContent = r.name + ' — ' + (n.reachable ? 'depth ' + n.depth : 'tak terjangkau') + ' · ' + (r.w * r.h).toFixed(1) + ' m²';
      if (r.hadap && ui.style !== 'denah') { // penanda hadap
        var m = { U: [0, -1], S: [0, 1], T: [1, 0], B: [-1, 0] }[r.hadap];
        if (m) { var cx = r.x + r.w / 2 + m[0] * (r.w / 2 - 0.35), cy = r.y + r.h / 2 + m[1] * (r.h / 2 - 0.35), z = 0.28;
          el('path', { class: 'face', d: 'M' + (cx + m[0] * z) + ' ' + (cy + m[1] * z) + ' L' + (cx - m[1] * z - m[0] * z) + ' ' + (cy + m[0] * z - m[1] * z) + ' L' + (cx + m[1] * z - m[0] * z) + ' ' + (cy - m[0] * z - m[1] * z) + 'Z' }, g); }
      }
      if (ui.sel === r.id && ui.tool === 'select') el('rect', { class: 'handle', 'data-h': r.id, x: r.x + r.w - 0.35, y: r.y + r.h - 0.35, width: 0.7, height: 0.7 }, G.over);
    });
    S.links.forEach(function (l) {
      if (l[0] === 'out' || l[1] === 'out') {
        var r = room(l[0] === 'out' ? l[1] : l[0]); if (!r) return;
        var p = outPoint(r), z = 0.45;
        if (ui.style === 'denah') doorAt(r, p);
        el('path', { class: 'outdoor', d: 'M' + (p.x + p.dx * 1.4) + ' ' + (p.y + p.dy * 1.4) + ' L' + (p.x + p.dx * 0.2 - p.dy * z) + ' ' + (p.y + p.dy * 0.2 + p.dx * z) + ' L' + (p.x + p.dx * 0.2 + p.dy * z) + ' ' + (p.y + p.dy * 0.2 - p.dx * z) + 'Z' }, G.links);
        var tx = el('text', { class: 'outtxt', x: p.x + p.dx * 2.4, y: p.y + p.dy * 2.4 + 0.25, 'font-size': 0.7 }, G.links); tx.textContent = 'luar';
        return;
      }
      var a = room(l[0]), b = room(l[1]); if (!a || !b) return;
      var s = shared(a, b);
      if (ui.style === 'denah') {
        if (s) { doorAt(a, s); doorAt(b, s); }
        else { var e = edgeLine(a, b); el('line', { class: 'path', x1: e[0], y1: e[1], x2: e[2], y2: e[3] }, G.links); doorAt(a, { x: e[0], y: e[1] }); doorAt(b, { x: e[2], y: e[3] }); }
        return;
      }
      if (s) el('circle', { class: 'door', cx: s.x, cy: s.y, r: 0.32 }, G.links);
      else { var e2 = edgeLine(a, b); el('line', { class: 'link', x1: e2[0], y1: e2[1], x2: e2[2], y2: e2[3] }, G.links); el('circle', { class: 'door', cx: e2[2], cy: e2[3], r: 0.22 }, G.links); el('circle', { class: 'door', cx: e2[0], cy: e2[1], r: 0.22 }, G.links); }
    });
  }
  function tint(c, k) { // campur warna dengan putih (k = porsi putih)
    var m = /^#([0-9a-f]{6})$/i.exec(c), r, g, b;
    if (m) { var v = parseInt(m[1], 16); r = v >> 16 & 255; g = v >> 8 & 255; b = v & 255; }
    else { m = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(c); if (!m) return c; r = +m[1]; g = +m[2]; b = +m[3]; }
    var f = function (x) { return Math.round(x + (255 - x) * k); };
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  /* simbol pintu arsitektural: celah dinding + daun pintu + busur ayun ke dalam ruang */
  function doorAt(r, p) {
    var f = FN[r.fn] || FN.lainnya; if (!f.h || r.fn === 'amper') return;   // ruang terbuka & teras tanpa daun pintu
    var dN = Math.abs(p.y - r.y), dS = Math.abs(p.y - (r.y + r.h)), dW = Math.abs(p.x - r.x), dE = Math.abs(p.x - (r.x + r.w));
    var m = Math.min(dN, dS, dW, dE), side = m === dN ? 'N' : m === dS ? 'S' : m === dW ? 'W' : 'E';
    var horiz = side === 'N' || side === 'S', len = horiz ? r.w : r.h;
    var w = Math.min(0.9, len * 0.45);
    var px = horiz ? Math.max(r.x + w / 2 + 0.15, Math.min(r.x + r.w - w / 2 - 0.15, p.x)) : (side === 'W' ? r.x : r.x + r.w);
    var py = horiz ? (side === 'N' ? r.y : r.y + r.h) : Math.max(r.y + w / 2 + 0.15, Math.min(r.y + r.h - w / 2 - 0.15, p.y));
    var t = horiz ? [1, 0] : [0, 1], nIn = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[side];
    var H = [px - t[0] * w / 2, py - t[1] * w / 2], E = [px + t[0] * w / 2, py + t[1] * w / 2], L = [H[0] + nIn[0] * w, H[1] + nIn[1] * w];
    var cr = (L[0] - H[0]) * (E[1] - H[1]) - (L[1] - H[1]) * (E[0] - H[0]);
    el('line', { class: 'gap', x1: H[0], y1: H[1], x2: E[0], y2: E[1] }, G.links);
    el('line', { class: 'leaf', x1: H[0], y1: H[1], x2: L[0], y2: L[1] }, G.links);
    el('path', { class: 'swing', d: 'M' + L[0] + ' ' + L[1] + ' A' + w + ' ' + w + ' 0 0 ' + (cr > 0 ? 1 : 0) + ' ' + E[0] + ' ' + E[1] }, G.links);
  }

  /* interaksi denah */
  var drag = null;
  svg.addEventListener('pointerdown', function (e) {
    var p = pt(e), tgt = e.target, hid = tgt.getAttribute && tgt.getAttribute('data-h');
    var g = tgt.closest ? tgt.closest('.room') : null, id = g && g.getAttribute('data-id');
    svg.setPointerCapture(e.pointerId);
    if (hid) { var rr = room(hid); commit(); drag = { mode: 'resize', r: rr, p: p, w: rr.w, h: rr.h }; return; }
    if (ui.tool === 'link') {
      if (!id) { ui.from = null; drawPlan(); return; }
      if (!ui.from) { ui.from = id; ui.sel = id; refresh(); return; }
      if (ui.from !== id) toggleLink(ui.from, id);
      ui.from = null; refresh(); return;
    }
    if (ui.tool === 'draw') { drag = { mode: 'draw', p: { x: snap(p.x), y: snap(p.y) } }; drag.box = el('rect', { class: 'drawbox', x: drag.p.x, y: drag.p.y, width: 0, height: 0 }, G.over); return; }
    if (id) { var r = room(id); ui.sel = id; commit(); drag = { mode: 'move', r: r, p: p, x: r.x, y: r.y, moved: false }; refreshInspect(); drawPlan(); return; }
    if (S.underlay && !$('#ulLock').checked) { commit(); drag = { mode: 'ul', p: p, x: S.underlay.x, y: S.underlay.y }; return; }
    if (ui.sel) { ui.sel = null; refreshInspect(); drawPlan(); }
    drag = { mode: 'pan', sx: e.clientX, sy: e.clientY, v: Object.assign({}, ui.view) };
  });
  svg.addEventListener('pointermove', function (e) {
    if (!drag) return; var p = pt(e);
    if (drag.mode === 'pan') { ui.view.x = drag.v.x - (e.clientX - drag.sx) * ui.view.s; ui.view.y = drag.v.y - (e.clientY - drag.sy) * ui.view.s; applyView(); return; }
    if (drag.mode === 'move') { drag.r.x = snap(drag.x + p.x - drag.p.x); drag.r.y = snap(drag.y + p.y - drag.p.y); drag.moved = true; drawPlan(); return; }
    if (drag.mode === 'resize') { drag.r.w = Math.max(ui.snap, snap(drag.w + p.x - drag.p.x)); drag.r.h = Math.max(ui.snap, snap(drag.h + p.y - drag.p.y)); drawPlan(); return; }
    if (drag.mode === 'ul') { S.underlay.x = drag.x + p.x - drag.p.x; S.underlay.y = drag.y + p.y - drag.p.y; drawUnderlay(); return; }
    if (drag.mode === 'draw') {
      var x0 = Math.min(drag.p.x, snap(p.x)), y0 = Math.min(drag.p.y, snap(p.y));
      drag.box.setAttribute('x', x0); drag.box.setAttribute('y', y0);
      drag.box.setAttribute('width', Math.abs(snap(p.x) - drag.p.x)); drag.box.setAttribute('height', Math.abs(snap(p.y) - drag.p.y));
    }
  });
  svg.addEventListener('pointerup', function (e) {
    if (!drag) return; var d = drag; drag = null;
    if (d.mode === 'draw') {
      var w = +d.box.getAttribute('width'), h = +d.box.getAttribute('height');
      if (w >= 0.5 && h >= 0.5) {
        commit(); var fn = $('#newFn').value, id = uid();
        var cnt = S.rooms.filter(function (r) { return r.fn === fn; }).length + 1;
        S.rooms.push({ id: id, name: (FN[fn].label.split(' (')[0].split(' / ')[0]) + ' ' + cnt, fn: fn, x: +d.box.getAttribute('x'), y: +d.box.getAttribute('y'), w: w, h: h, hadap: '', urutan: '' });
        ui.sel = id;
      }
      refresh(); return;
    }
    if (d.mode === 'move' && !d.moved) hist.pop(), updUndo();
    if (d.mode === 'move' || d.mode === 'resize' || d.mode === 'ul') refresh();
  });
  svg.addEventListener('wheel', function (e) {
    e.preventDefault(); var p = pt(e), k = e.deltaY < 0 ? 0.88 : 1.14, v = ui.view;
    v.x = p.x - (p.x - v.x) * k; v.y = p.y - (p.y - v.y) * k; v.s *= k; applyView(); clearTimeout(drawPlan.t); drawPlan.t = setTimeout(drawPlan, 120);
  }, { passive: false });

  function toggleLink(a, b) {
    commit();
    var i = S.links.findIndex(function (l) { return (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a); });
    if (i >= 0) { S.links.splice(i, 1); toast('Akses ' + nameOf(a) + ' – ' + nameOf(b) + ' diputus.'); }
    else { S.links.push([a, b]); toast('Akses ' + nameOf(a) + ' – ' + nameOf(b) + ' ditambahkan.'); }
  }
  function delRoom(id) {
    commit(); S.rooms = S.rooms.filter(function (r) { return r.id !== id; });
    S.links = S.links.filter(function (l) { return l[0] !== id && l[1] !== id; });
    ui.sel = null; refresh();
  }

  /* ---------- inspektor ---------- */
  function refreshInspect() {
    var b = $('#inspBody'), r = room(ui.sel);
    if (!r) {
      b.innerHTML = '<p class="small muted">Pilih ruang pada denah untuk mengubah nama, fungsi, ukuran, hadap, urutan senioritas, dan akses.</p>' +
        '<p class="small muted"><b>Tip:</b> pada templat klasik, putus akses Tanean–Teras 2 lalu hubungkan Teras 2 ke Teras 1. Perhatikan perubahan depth dan integrasi rumah anak.</p>';
      return;
    }
    var n = AN.nodes[r.id];
    var opts = Object.keys(FN).map(function (k) { return '<option value="' + k + '"' + (k === r.fn ? ' selected' : '') + '>' + FN[k].label + '</option>'; }).join('');
    var had = [['', '—'], ['U', 'Utara'], ['T', 'Timur'], ['S', 'Selatan'], ['B', 'Barat']].map(function (h) { return '<option value="' + h[0] + '"' + (h[0] === (r.hadap || '') ? ' selected' : '') + '>' + h[1] + '</option>'; }).join('');
    var conns = (AN.adj[r.id] || []).map(function (m) { return '<div class="conn"><span>⇄ ' + esc(nameOf(m)) + '</span><button data-unlink="' + m + '" title="Putus akses">✕</button></div>'; }).join('') || '<p class="small warn">Belum ada akses.</p>';
    b.innerHTML =
      '<label class="field">Nama<input id="iName" value="' + esc(r.name) + '"></label>' +
      '<label class="field">Fungsi<select id="iFn">' + opts + '</select></label>' +
      '<div class="grid4"><label>x (m)<input id="iX" type="number" step="0.5" value="' + r.x + '"></label><label>y (m)<input id="iY" type="number" step="0.5" value="' + r.y + '"></label>' +
      '<label>lebar (m)<input id="iW" type="number" step="0.5" min="0.5" value="' + r.w + '"></label><label>panjang (m)<input id="iH" type="number" step="0.5" min="0.5" value="' + r.h + '"></label>' +
      '<label>hadap<select id="iHadap">' + had + '</select></label><label>urutan senioritas<input id="iUrut" type="number" min="1" step="1" value="' + esc(r.urutan) + '" placeholder="1 = tonghuh"></label></div>' +
      '<div class="metrics"><div><b>' + (n.reachable ? n.depth : '–') + '</b><small>depth dari luar</small></div><div><b>' + f2(n.integ) + '</b><small>integrasi</small></div><div><b>' + f2(n.cv) + '</b><small>control</small></div>' +
      '<div><b>' + f2(n.md) + '</b><small>mean depth</small></div><div><b>' + f2(n.rra, 3) + '</b><small>RRA</small></div><div><b>' + n.conn + '</b><small>koneksi</small></div></div>' +
      '<p class="eyebrow">AKSES</p>' + conns +
      '<div class="btnrow" style="margin-top:8px"><button id="iOut">' + (AN.adj[r.id].indexOf('out') >= 0 ? 'Putus dari Luar' : '⊕ Hubungkan ke Luar') + '</button><button id="iDup">Duplikat</button><button id="iDel" class="danger">Hapus</button></div>';
    function upd(key, conv) { return function (e) { commit(); r[key] = conv ? conv(e.target.value) : e.target.value; refresh(true); }; }
    $('#iName').onchange = upd('name');
    $('#iFn').onchange = upd('fn');
    $('#iX').onchange = upd('x', Number); $('#iY').onchange = upd('y', Number);
    $('#iW').onchange = upd('w', function (v) { return Math.max(0.5, +v); }); $('#iH').onchange = upd('h', function (v) { return Math.max(0.5, +v); });
    $('#iHadap').onchange = upd('hadap'); $('#iUrut').onchange = upd('urutan', function (v) { return v === '' ? '' : Math.max(1, Math.round(+v)); });
    $('#iOut').onclick = function () { toggleLink(r.id, 'out'); refresh(); };
    $('#iDel').onclick = function () { delRoom(r.id); };
    $('#iDup').onclick = function () { commit(); var c = Object.assign({}, r, { id: uid(), name: r.name + ' (salinan)', x: r.x + 1, y: r.y + 1 }); S.rooms.push(c); ui.sel = c.id; refresh(); };
    $$('#inspBody [data-unlink]').forEach(function (bt) { bt.onclick = function () { toggleLink(r.id, bt.getAttribute('data-unlink')); refresh(); }; });
  }

  /* ---------- justified graph ---------- */
  function drawGraph() {
    var g = $('#jgraph'); g.innerHTML = '';
    var levels = {}; ['out'].concat(S.rooms.map(function (r) { return r.id; })).forEach(function (id) {
      var n = AN.nodes[id], d = n.reachable ? n.depth : -1; (levels[d] = levels[d] || []).push(id);
    });
    var maxD = AN.maxDepth, widest = Math.max.apply(null, Object.keys(levels).map(function (k) { return levels[k].length; }));
    var W = Math.max(720, widest * 96 + 120), lh = 92, H = (maxD + 1) * lh + 100 + (levels[-1] ? lh : 0);
    g.setAttribute('viewBox', '0 0 ' + W + ' ' + H); g.style.height = H + 'px';
    var pos = {};
    Object.keys(levels).forEach(function (k) {
      var d = +k, arr = levels[k], y = d < 0 ? 40 : H - 50 - d * lh;
      // urutkan menurut posisi x denah agar mudah dibaca
      arr.sort(function (a, b) { var ra = room(a), rb = room(b); return (ra ? ra.x + ra.w / 2 : 0) - (rb ? rb.x + rb.w / 2 : 0); });
      arr.forEach(function (id, i) { pos[id] = { x: 80 + (W - 120) * (i + 1) / (arr.length + 1), y: y }; });
      el('line', { class: 'lvline', x1: 40, x2: W - 10, y1: y, y2: y }, g);
      var t = el('text', { class: 'lv', x: 8, y: y + 4 }, g); t.textContent = d < 0 ? '×' : d;
    });
    S.links.forEach(function (l) { var a = pos[l[0]], b = pos[l[1]]; if (a && b) el('line', { class: 'edge', x1: a.x, y1: a.y, x2: b.x, y2: b.y }, g); });
    Object.keys(pos).forEach(function (id) {
      var r = room(id), n = AN.nodes[id], ng = el('g', { class: 'node' + (ui.sel === id ? ' sel' : ''), 'data-id': id }, g);
      var c = id === 'out' ? '#fff' : (ui.color === 'fn' ? FN[r.fn].color : roomColor(r));
      el('circle', { cx: pos[id].x, cy: pos[id].y, r: id === 'out' ? 13 : 11, fill: c }, ng);
      if (id === 'out') { el('line', { class: 'x', x1: pos[id].x - 7, y1: pos[id].y - 7, x2: pos[id].x + 7, y2: pos[id].y + 7, stroke: '#172033', 'stroke-width': 1.5 }, ng); el('line', { x1: pos[id].x + 7, y1: pos[id].y - 7, x2: pos[id].x - 7, y2: pos[id].y + 7, stroke: '#172033', 'stroke-width': 1.5 }, ng); }
      var t = el('text', { x: pos[id].x, y: pos[id].y + 26 }, ng); t.textContent = nameOf(id).length > 22 ? nameOf(id).slice(0, 21) + '…' : nameOf(id);
      if (n.integ != null) { var t2 = el('text', { x: pos[id].x, y: pos[id].y - 16, style: 'font-size:10px;fill:#5d6779' }, ng); t2.textContent = 'i ' + n.integ.toFixed(2); }
      ng.addEventListener('click', function () { if (id !== 'out') { ui.sel = id; refresh(); } });
    });
    if (levels[-1]) { var w = el('text', { x: 40, y: 20, fill: '#b54708', 'font-size': 13 }, g); w.textContent = 'Baris × = ruang yang belum terhubung ke Luar.'; }
  }

  /* ---------- tabel ---------- */
  function rowsData() {
    return ['out'].concat(S.rooms.map(function (r) { return r.id; })).map(function (id) {
      var r = room(id), n = AN.nodes[id];
      return { id: id, name: nameOf(id), fn: id === 'out' ? 'Luar (carrier)' : FN[r.fn].label, color: id === 'out' ? '#fff' : FN[r.fn].color, area: r ? r.w * r.h : null, n: n, hadap: r ? A.hadapName(r.hadap) : '', urutan: r ? r.urutan : '' };
    });
  }
  function drawTable() {
    var rows = rowsData();
    var h = '<thead><tr><th>Ruang</th><th>Fungsi</th><th>Luas (m²)</th><th>Hadap</th><th>Urutan</th><th>Koneksi</th><th>Depth</th><th>TD</th><th>MD</th><th>RA</th><th>RRA</th><th>Integrasi</th><th>CV</th></tr></thead><tbody>';
    rows.forEach(function (o) {
      var n = o.n;
      h += '<tr class="' + (o.id === 'out' ? 'carrier' : '') + '"><td><i style="background:' + o.color + '"></i>' + esc(o.name) + '</td><td>' + esc(o.fn) + '</td><td>' + (o.area == null ? '–' : o.area.toFixed(1)) + '</td><td>' + esc(o.hadap) + '</td><td>' + esc(o.urutan) + '</td><td>' + n.conn + '</td><td>' + (n.reachable ? n.depth : '–') + '</td><td>' + (n.td == null ? '–' : n.td) + '</td><td>' + f2(n.md, 3) + '</td><td>' + f2(n.ra, 3) + '</td><td>' + f2(n.rra, 3) + '</td><td>' + f2(n.integ, 3) + '</td><td>' + f2(n.cv, 3) + '</td></tr>';
    });
    h += '</tbody><tfoot><tr><td colspan="13" class="muted small" style="text-align:left">k = ' + AN.kReach + ' simpul terjangkau (termasuk Luar) · D<sub>k</sub> = ' + f2(AN.D, 4) + ' · garis = ' + AN.edges + ' · cincin = ' + AN.rings + ' · rerata integrasi ruang = ' + f2(AN.meanInteg, 3) + '</td></tr></tfoot>';
    $('#tbl').innerHTML = h;
    // ringkasan per fungsi
    var agg = {};
    S.rooms.forEach(function (r) { var a = agg[r.fn] = agg[r.fn] || { area: 0, n: 0, i: 0, ni: 0, d: 0 }; a.area += r.w * r.h; a.n++; var nn = AN.nodes[r.id]; if (nn.integ != null) { a.i += nn.integ; a.ni++; } if (nn.reachable) a.d += nn.depth; });
    var tot = Object.keys(agg).reduce(function (s, k) { return s + agg[k].area; }, 0) || 1;
    var c = '<h3>Ringkasan per fungsi</h3>';
    Object.keys(agg).forEach(function (k) {
      var a = agg[k];
      c += '<div class="share"><span style="background:' + FN[k].color + '"></span><em>' + FN[k].label + '</em><b>' + (a.area / tot * 100).toFixed(1) + '%</b><small>' + a.n + ' ruang · ' + a.area.toFixed(1) + ' m² · rerata depth ' + (a.d / a.n).toFixed(2) + ' · rerata integrasi ' + (a.ni ? (a.i / a.ni).toFixed(3) : '–') + '</small></div>';
    });
    $('#shares').innerHTML = c;
  }
  function csv() {
    var L = [['Ruang', 'Fungsi', 'Luas_m2', 'Hadap', 'Urutan', 'Koneksi', 'Depth', 'TD', 'MD', 'RA', 'RRA', 'Integrasi', 'CV']];
    rowsData().forEach(function (o) { var n = o.n; L.push([o.name, o.fn, o.area == null ? '' : o.area.toFixed(2), o.hadap, o.urutan, n.conn, n.reachable ? n.depth : '', n.td == null ? '' : n.td, f2(n.md, 4), f2(n.ra, 4), f2(n.rra, 4), f2(n.integ, 4), f2(n.cv, 4)]); });
    L.push([]); L.push(['Proyek', S.name]); L.push(['Lokasi', S.address]); L.push(['k', AN.kReach]); L.push(['Dk', f2(AN.D, 5)]); L.push(['Cincin', AN.rings]);
    L.push(['Skor uji pola', (PT.score * 100).toFixed(0) + '%']);
    L.push(['Kondisi organisasi ruang', lab(KONDISI, S.kondisi)]);
    PRINSIP.forEach(function (p) { L.push(['Prinsip: ' + p[1], lab(STATUS, (S.prinsip || {})[p[0]])]); });
    L.push(['Dibuat oleh Pindo Tutuko — Tanean Lanjhang Depth Calculation v' + VERSION]);
    return '﻿' + L.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n');
  }

  /* ---------- uji pola ---------- */
  function drawTests() {
    var ic = { pass: '✓', fail: '✕', warn: '!', info: 'i' };
    var h = '<h2 style="margin:4px 0">Uji pola tatanan massa Tanean Lanjhang</h2><p class="small muted">Setiap indikator diturunkan dari literatur (lihat sumber). Status: ✓ sesuai · ! sebagian/variasi · ✕ tidak sesuai · i data belum lengkap. Arah dibaca terhadap panah utara (' + (S.north || 0) + '°).</p>' +
      '<b>Kesesuaian dengan pola umum: ' + Math.round(PT.score * 100) + '%</b><div class="scorebar"><i style="width:' + (PT.score * 100) + '%"></i></div>';
    PT.tests.forEach(function (t) { h += '<div class="test ' + t.status + '"><span class="ic">' + ic[t.status] + '</span><div><b>' + esc(t.title) + '</b><small>' + esc(t.detail) + '</small></div><span class="src">Sumber: ' + esc(t.src) + '</span></div>'; });
    h += '<h3 style="margin:18px 0 6px">Catatan lapangan: prinsip organisasi ruang</h3><p class="small muted">Catat kondisi tiap prinsip menurut pengamatan dan wawancara: <b>bertahan</b>, <b>berubah</b>, atau <b>hilang</b>. Isian ini tidak dihitung otomatis; ikut tersimpan di proyek dan CSV.</p><div class="grid4" style="max-width:640px">' +
      PRINSIP.map(function (p) { return '<label>' + p[1] + '<select data-prinsip="' + p[0] + '">' + STATUS.map(function (o) { return '<option value="' + o[0] + '"' + (((S.prinsip || {})[p[0]] || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>';
    h += '<p class="note small">Skor bukan penilaian mutu permukiman. Permukiman nyata sering berbeda dari pola umum karena lahan, waris, ekonomi, dan perubahan zaman. Gunakan untuk membandingkan kasus dan merumuskan pertanyaan penelitian.</p>';
    $('#tests').innerHTML = h;
    $$('#tests [data-prinsip]').forEach(function (sl) { sl.onchange = function () { commit(); S.prinsip = Object.assign({}, S.prinsip); S.prinsip[sl.getAttribute('data-prinsip')] = sl.value; saveLocal(); }; });
  }

  /* ---------- ringkasan samping ---------- */
  function drawSide() {
    var rr = S.rooms.map(function (r) { return { r: r, n: AN.nodes[r.id] }; }).filter(function (o) { return o.n.integ != null; });
    $('#kRooms').textContent = S.rooms.length; $('#kDepth').textContent = AN.maxDepth; $('#kMean').textContent = AN.meanDepth.toFixed(2); $('#kRings').textContent = AN.rings;
    var s = '';
    if (!S.rooms.length) s = '<p>Belum ada ruang. Pilih templat atau gambar ruang.</p>';
    else {
      if (rr.length) {
        rr.sort(function (a, b) { return b.n.integ - a.n.integ; });
        s += '<p>Ruang paling <b>terintegrasi</b>: ' + esc(rr[0].r.name) + ' (i = ' + rr[0].n.integ.toFixed(2) + '). Paling <b>tersegregasi</b>: ' + esc(rr[rr.length - 1].r.name) + ' (i = ' + rr[rr.length - 1].n.integ.toFixed(2) + ').</p>';
      }
      var deep = S.rooms.filter(function (r) { return AN.nodes[r.id].reachable && AN.nodes[r.id].depth === AN.maxDepth; }).map(function (r) { return r.name; });
      if (deep.length) s += '<p>Ruang terdalam dari luar (depth ' + AN.maxDepth + '): ' + esc(deep.slice(0, 4).join(', ')) + (deep.length > 4 ? ' dan ' + (deep.length - 4) + ' lainnya' : '') + '.</p>';
      s += AN.rings ? '<p>Graf memiliki ' + AN.rings + ' cincin — ada rute alternatif antarruang (terdistribusi).</p>' : '<p>Graf berbentuk pohon (tanpa cincin) — setiap ruang dicapai lewat satu rute saja, umumnya melalui tanean.</p>';
      var L = S.rooms.filter(function (r) { return r.fn === 'langgar'; })[0];
      if (L && AN.nodes[L.id].reachable) s += '<p>Kobhung berada di depth ' + AN.nodes[L.id].depth + '; ' + (AN.nodes[L.id].depth <= 3 ? 'mudah dicapai tamu dari luar, sesuai perannya menerima tamu laki-laki.' : 'cukup dalam dari luar.') + '</p>';
      var roma = S.rooms.filter(function (r) { return r.fn === 'rumah' && AN.nodes[r.id].reachable; });
      if (roma.length && L && AN.nodes[L.id].reachable) {
        var md = roma.reduce(function (a, r) { return a + AN.nodes[r.id].depth; }, 0) / roma.length;
        s += '<p>Rerata depth rumah ' + md.toFixed(2) + (md > AN.nodes[L.id].depth ? ' — lebih dalam daripada kobhung: ruang perempuan/privat terlindung di balik ruang laki-laki/tamu.' : '.') + '</p>';
      }
      if (S.kondisi) s += '<p>Kondisi organisasi ruang (catatan peneliti): <b>' + lab(KONDISI, S.kondisi) + '</b>.</p>';
      s += '<p>Uji pola tatanan: <b>' + Math.round(PT.score * 100) + '%</b> sesuai pola umum (lihat tab <em>Uji pola</em>).</p>';
      if (AN.unreachable.length) s += '<p class="warn">Belum terhubung: ' + esc(AN.unreachable.map(function (r) { return r.name; }).join(', ')) + '.</p>';
    }
    $('#summary').innerHTML = s;
    $('#legend').innerHTML = Object.keys(FN).map(function (k) { return '<span><i style="background:' + FN[k].color + '"></i>' + FN[k].label + '</span>'; }).join('');
    var ds = ''; for (var d = 0; d <= Math.max(AN.maxDepth, 4); d++) ds += '<span style="background:' + depthColor(d) + ';color:' + (isDark(depthColor(d)) ? '#fff' : '#172033') + '">' + d + '</span>';
    $('#depthscale').innerHTML = ds + '<small>' + (ui.color === 'fn' ? 'mode warna: fungsi (di atas)' : ui.color === 'integ' ? 'mode warna: integrasi (biru = rendah, merah = tinggi)' : 'warna lantai = depth dari luar') + '</small>';
  }

  /* ---------- refresh ---------- */
  function refresh(keepInsp) {
    AN = A.analyse(S); PT = A.patternTests(S);
    drawUnderlay(); drawPlan(); drawSide();
    if (!keepInsp || !document.activeElement || !document.activeElement.closest('#inspBody')) refreshInspect();
    if (ui.tab === 'graph') drawGraph();
    if (ui.tab === 'table') drawTable();
    if (ui.tab === 'tests') drawTests();
    if (ui.tab === 'three' && v3) v3.draw();
    saveLocal();
  }
  function syncProject() { $('#projectName').value = S.name || ''; $('#projectAddress').value = S.address || ''; $('#northDeg').value = S.north || 0; $('#kondisiSel').value = S.kondisi || ''; }
  function loadState(o) {
    S.name = o.name || ''; S.address = o.address || ''; S.north = +o.north || 0; S.kondisi = o.kondisi || ''; S.prinsip = Object.assign({}, o.prinsip || {});
    S.rooms = (o.rooms || []).map(function (r) { return Object.assign({ hadap: '', urutan: '' }, r); });
    S.links = (o.links || []).slice(); ui.sel = null; ui.from = null;
    syncProject(); refresh(); fit();
  }

  /* ---------- tab ---------- */
  function setTab(t) {
    ui.tab = t;
    $$('.tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === t); });
    $$('.pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === t); });
    if (t === 'plan') { if (ui.view) applyView(); }
    if (t === 'three') { if (!v3) initV3(); v3.draw(); }
    refresh(true);
  }
  function initV3() {
    var onMode = function (m) { $$('#viewSeg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-view') === m); }); };
    var old = v3 && v3.opt;
    if (window.View3DThree && !initV3.fallback) {
      v3 = new View3DThree($('#cv3d'), function () { return S; }, FN);
      v3.onFail = function () { initV3.fallback = true; var c = $('#cv3d'), n = c.cloneNode(false); c.parentNode.replaceChild(n, c); initV3(); v3.draw(); };
    } else v3 = new View3D($('#cv3d'), function () { return S; }, FN);
    if (old) Object.assign(v3.opt, old);
    v3.onMode = onMode;
  }
  function v3render() { if (!v3) return; if (v3.render && v3.ready) v3.render(); else v3.draw(); }

  /* ---------- ekspor gambar ---------- */
  function svgToPng(svgEl, name, w, h) {
    var clone = svgEl.cloneNode(true);
    inlineStyles(svgEl, clone);
    clone.setAttribute('xmlns', NS); clone.setAttribute('width', w); clone.setAttribute('height', h);
    var css = Array.prototype.map.call(document.styleSheets, function (ss) { try { return Array.prototype.map.call(ss.cssRules, function (r) { return r.cssText; }).join('\n'); } catch (e) { return ''; } }).join('\n');
    var st = document.createElementNS(NS, 'style'); st.textContent = css; clone.insertBefore(st, clone.firstChild);
    var bg = document.createElementNS(NS, 'rect'); bg.setAttribute('x', '-1e5'); bg.setAttribute('y', '-1e5'); bg.setAttribute('width', '2e5'); bg.setAttribute('height', '2e5'); bg.setAttribute('fill', '#fff'); clone.insertBefore(bg, st.nextSibling);
    var data = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    var img = new Image(); img.onload = function () {
      var c = document.createElement('canvas'), k = 2; c.width = w * k; c.height = h * k + 40 * k;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, w * k, h * k);
      x.fillStyle = '#5d6779'; x.font = (12 * k) + 'px system-ui'; x.fillText((S.name || 'Tanean') + ' · Tanean Lanjhang Depth Calculation v' + VERSION + ' · Dibuat oleh Pindo Tutuko', 12 * k, h * k + 24 * k);
      c.toBlob(function (b) { download(name, b); });
    };
    img.src = data;
  }
  var STYLE_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linejoin', 'stroke-linecap', 'opacity', 'font-family', 'font-weight', 'font-style', 'text-anchor', 'paint-order', 'display', 'visibility'];
  function inlineStyles(src, dst) { // salin gaya terhitung ke atribut agar ekspor tidak bergantung pada CSS
    var a = [src].concat(Array.prototype.slice.call(src.querySelectorAll('*'))), b = [dst].concat(Array.prototype.slice.call(dst.querySelectorAll('*')));
    for (var i = 0; i < a.length && i < b.length; i++) {
      if (/^(defs|pattern|title|style)$/i.test(a[i].nodeName)) continue;
      var cs = window.getComputedStyle(a[i]); if (!cs) continue;
      var out = STYLE_PROPS.map(function (p) { var v = cs.getPropertyValue(p); return v ? p + ':' + v : ''; }).filter(Boolean).join(';');
      if (out) b[i].setAttribute('style', out + ';' + (b[i].getAttribute('style') || ''));
    }
  }
  /* render SVG ke PNG (dataURL) — dipakai ekspor laporan */
  function svgPng(svgEl, w, h, viewBox, scale) {
    return new Promise(function (resolve) {
      var clone = svgEl.cloneNode(true);
      inlineStyles(svgEl, clone);
      clone.setAttribute('xmlns', NS); clone.setAttribute('width', w); clone.setAttribute('height', h);
      if (viewBox) clone.setAttribute('viewBox', viewBox);
      var gN = clone.querySelector('.north'); if (gN && viewBox) gN.parentNode.removeChild(gN);
      var css = Array.prototype.map.call(document.styleSheets, function (ss) { try { return Array.prototype.map.call(ss.cssRules, function (r) { return r.cssText; }).join('\n'); } catch (e) { return ''; } }).join('\n');
      var st = document.createElementNS(NS, 'style'); st.textContent = css; clone.insertBefore(st, clone.firstChild);
      var bg = document.createElementNS(NS, 'rect'); bg.setAttribute('x', '-1e5'); bg.setAttribute('y', '-1e5'); bg.setAttribute('width', '2e5'); bg.setAttribute('height', '2e5'); bg.setAttribute('fill', '#fff'); clone.insertBefore(bg, st.nextSibling);
      var img = new Image(), k = scale || 2;
      img.onload = function () { var c = document.createElement('canvas'); c.width = w * k; c.height = h * k; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); resolve({ url: c.toDataURL('image/png'), w: c.width, h: c.height }); };
      img.onerror = function () { resolve(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
    });
  }
  function planImage() { // denah dipaskan ke batas ruang, untuk laporan
    var b = bbox(), pad = 4, W = b.x1 - b.x0 + pad * 2, H = b.y1 - b.y0 + pad * 2, pw = 1400, ph = Math.round(pw * H / W);
    var prev = ui.view; ui.view = { x: b.x0 - pad, y: b.y0 - pad, s: W / pw }; drawPlan();
    var p = svgPng(svg, pw, ph, (b.x0 - pad) + ' ' + (b.y0 - pad) + ' ' + W + ' ' + H, 1.5);
    ui.view = prev; applyView(); drawPlan();
    return p;
  }
  function graphImage() {
    var g = $('#jgraph'); if (!g.firstChild) drawGraph();
    var vb = g.viewBox.baseVal; return svgPng(g, vb.width, vb.height, null, 1.5);
  }
  function reportData() {
    var rows = rowsData().map(function (o) { var n = o.n; return { ruang: o.name, fungsi: o.fn, luas: o.area == null ? '' : +o.area.toFixed(2), hadap: o.hadap, urutan: o.urutan, koneksi: n.conn, depth: n.reachable ? n.depth : '', td: n.td == null ? '' : n.td, md: n.md == null ? '' : +n.md.toFixed(4), ra: n.ra == null ? '' : +n.ra.toFixed(4), rra: n.rra == null ? '' : +n.rra.toFixed(4), integrasi: n.integ == null ? '' : +n.integ.toFixed(4), cv: +n.cv.toFixed(4) }; });
    return {
      app: 'Tanean Lanjhang Depth Calculation', version: VERSION, author: 'Dibuat oleh Pindo Tutuko',
      name: S.name || 'Tanean', address: S.address || '', north: S.north || 0,
      kondisi: lab(KONDISI, S.kondisi), prinsip: PRINSIP.map(function (p) { return [p[1], lab(STATUS, (S.prinsip || {})[p[0]]) || '—']; }),
      stats: { ruang: S.rooms.length, k: AN.kReach, D: AN.D, garis: AN.edges, cincin: AN.rings, maxDepth: AN.maxDepth, meanDepth: AN.meanDepth, meanInteg: AN.meanInteg },
      summary: $('#summary').innerText.split(/\n+/).filter(Boolean),
      rows: rows, score: PT.score,
      tests: PT.tests.map(function (t) { return { status: { pass: 'Sesuai', fail: 'Tidak sesuai', warn: 'Sebagian/variasi', info: 'Data belum lengkap' }[t.status], judul: t.title, rincian: t.detail, sumber: t.src }; }),
      links: S.links.map(function (l) { return [nameOf(l[0]), nameOf(l[1])]; }),
      geom: S.rooms.map(function (r) { return { ruang: r.name, fungsi: (FN[r.fn] || FN.lainnya).label, x: r.x, y: r.y, lebar: r.w, panjang: r.h, hadap: A.hadapName(r.hadap), urutan: r.urutan }; }),
      date: new Date()
    };
  }
  function savePng() {
    if (ui.tab === 'three' && v3) { v3render(); $('#cv3d').toBlob(function (b) { download(fileBase() + '-3d.png', b); }); return; }
    if (ui.tab === 'graph') { var g = $('#jgraph'), vb = g.viewBox.baseVal; svgToPng(g, fileBase() + '-justified-graph.png', vb.width, vb.height); return; }
    svgToPng(svg, fileBase() + '-denah.png', svg.clientWidth || 1000, svg.clientHeight || 640);
  }

  /* ---------- Belajar: kuis & sitasi ---------- */
  var QUIZ = [
    { q: 'Di sisi mana kobhung umumnya diletakkan pada Tanean Lanjhang?', o: ['ujung barat', 'ujung timur', 'tengah sisi utara', 'tengah sisi selatan'], a: 0 },
    { q: 'Dalam hierarki senioritas, arah barat → timur pada deret rumah menunjukkan…', o: ['urutan tua → muda', 'urutan kaya → miskin', 'urutan muda → tua', 'tidak bermakna'], a: 0 },
    { q: 'Pada templat klasik, ruang dengan integrasi tertinggi adalah…', o: ['Tanean', 'Kobhung', 'Rumah 1', 'Akses masuk'], a: 0 },
    { q: 'Jika k = 8, berapa nilai D_k (dibulatkan 3 desimal)?', o: ['0.328', '0.250', '0.413', '0.182'], a: 0 },
    { q: 'Graf akses tanpa cincin (pohon) berarti…', o: ['setiap ruang hanya dicapai lewat satu rute', 'semua ruang saling terhubung langsung', 'ada ruang yang tak terjangkau', 'integrasi semua ruang sama'], a: 0 }
  ];
  function drawQuiz() {
    var seed = Date.now() % 997;
    $('#quiz').innerHTML = QUIZ.map(function (it, i) {
      var order = it.o.map(function (_, j) { return j; }).sort(function (a, b) { return ((a * 31 + seed + i) % 7) - ((b * 31 + seed + i) % 7); });
      return '<div class="qitem"><p>' + (i + 1) + '. ' + esc(it.q) + '</p><select data-q="' + i + '"><option value="">— pilih —</option>' + order.map(function (j) { return '<option value="' + j + '">' + esc(it.o[j]) + '</option>'; }).join('') + '</select><span class="res"></span></div>';
    }).join('');
    $$('#quiz select').forEach(function (s) { s.onchange = function () { var it = QUIZ[+s.getAttribute('data-q')], r = s.nextElementSibling; if (s.value === '') { r.textContent = ''; return; } var ok = +s.value === it.a; r.className = 'res ' + (ok ? 'ok' : 'no'); r.textContent = ok ? 'Benar' : 'Belum tepat — coba lagi'; }; });
  }
  function drawCite() {
    var url = 'https://pindotutuko.id/wp-content/themes/pindotutuko/assets/apps/tanean-lanjeng/', d = new Date();
    var acc = d.getDate() + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][d.getMonth()] + ' ' + d.getFullYear();
    var c = {
      'APA 7': 'Tutuko, P. (2026). Tanean Lanjhang Depth Calculation (Versi ' + VERSION + ') [Aplikasi web]. pindotutuko.id. ' + url,
      'IEEE': '[1] P. Tutuko, "Tanean Lanjhang Depth Calculation," ver. ' + VERSION + ', pindotutuko.id, 2026. [Online]. Available: ' + url + ' (diakses ' + acc + ').',
      'Harvard': 'Tutuko, P. (2026) Tanean Lanjhang Depth Calculation, versi ' + VERSION + '. Tersedia di: ' + url + ' (Diakses: ' + acc + ').',
      'BibTeX': '@software{tutuko2026taneanlanjhang,\n  author  = {Tutuko, Pindo},\n  title   = {Tanean Lanjhang Depth Calculation},\n  version = {' + VERSION + '},\n  year    = {2026},\n  url     = {' + url + '},\n  note    = {Aplikasi web, pindotutuko.id}\n}',
      'RIS': 'TY  - COMP\nAU  - Tutuko, Pindo\nTI  - Tanean Lanjhang Depth Calculation\nET  - ' + VERSION + '\nPY  - 2026\nPB  - pindotutuko.id\nUR  - ' + url + '\nER  - '
    };
    $('#cite').innerHTML = Object.keys(c).map(function (k) { return '<b>' + k + '</b><pre>' + esc(c[k]) + '</pre>'; }).join('') + '<p class="small muted">Saat memakai hasil analisis, kutip juga Hillier &amp; Hanson (1984) untuk rumus sintaksis ruang dan sumber Tanean Lanjhang yang relevan.</p>';
  }

  /* ---------- inisialisasi ---------- */
  function init() {
    var sel = $('#templateSel');
    Object.keys(TPL).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = TPL[k].label; sel.appendChild(o); });
    sel.onchange = function () {
      if (!sel.value) return;
      if (S.rooms.length) commit();
      var t = TPL[sel.value]; $('#templateDesc').textContent = t.desc; loadState(t.make()); sel.value = '';
    };
    $('#newFn').innerHTML = Object.keys(FN).map(function (k) { return '<option value="' + k + '"' + (k === 'rumah' ? ' selected' : '') + '>' + FN[k].label + '</option>'; }).join('');
    $('#projectName').onchange = function (e) { commit(); S.name = e.target.value; saveLocal(); };
    $('#projectAddress').onchange = function (e) { commit(); S.address = e.target.value; saveLocal(); };
    $('#kondisiSel').innerHTML = KONDISI.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
    $('#kondisiSel').onchange = function (e) { commit(); S.kondisi = e.target.value; refresh(true); };
    $('#northDeg').onchange = function (e) { commit(); S.north = +e.target.value || 0; refresh(); applyView(); };
    $$('.tabs button').forEach(function (b) { b.onclick = function () { setTab(b.getAttribute('data-tab')); }; });
    $$('#toolSeg button').forEach(function (b) { b.onclick = function () { setTool(b.getAttribute('data-tool')); }; });
    $$('#styleSeg button').forEach(function (b) { b.onclick = function () { ui.style = b.getAttribute('data-style'); $$('#styleSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); refresh(true); }; });
    $$('#colorSeg button').forEach(function (b) { b.onclick = function () { ui.color = b.getAttribute('data-color'); $$('#colorSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); refresh(true); }; });
    $('#snapSel').onchange = function (e) { ui.snap = +e.target.value; };
    $('#fitBtn').onclick = fit;
    $('#luarBtn').onclick = function () { var id = ui.from || ui.sel; if (!id) { toast('Klik satu ruang dahulu, lalu tekan ⊕ Luar.'); return; } toggleLink(id, 'out'); ui.from = null; refresh(); };
    $('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
    $$('#viewSeg button').forEach(function (b) { b.onclick = function () { $$('#viewSeg button').forEach(function (x) { x.classList.toggle('on', x === b); }); if (!v3) initV3(); v3.setView(b.getAttribute('data-view')); }; });
    $('#optRoof').onchange = function (e) { v3.opt.roof = e.target.checked; v3.draw(); };
    $('#optLabel').onchange = function (e) { v3.opt.labels = e.target.checked; v3render(); };
    $('#optLine').onchange = function (e) { v3.opt.line = e.target.checked; v3.draw(); };
    $('#optVeg').onchange = function (e) { v3.opt.veg = e.target.checked; v3.draw(); };
    $('#optWall').oninput = function (e) { v3.opt.wallH = +e.target.value; v3.draw(); };
    $('#optColor').onchange = function (e) { v3.opt.colorOf = e.target.checked ? function (r) { var n = AN.nodes[r.id]; return n && n.reachable ? depthColor(n.depth) : '#cfd4dc'; } : null; v3.draw(); };
    $$('.menu > div button, .menu > div input').forEach(function (b) { b.addEventListener(b.tagName === 'INPUT' ? 'change' : 'click', function () { var d = b.closest('details'); if (d) d.open = false; }); });
    document.addEventListener('click', function (e) { var d = document.querySelector('.menu[open]'); if (d && !d.contains(e.target)) d.open = false; });
    $('#saveJSON').onclick = function () { download(fileBase() + '.json', JSON.stringify({ app: 'Tanean Lanjhang Depth Calculation', version: VERSION, author: 'Dibuat oleh Pindo Tutuko', name: S.name, address: S.address, north: S.north, kondisi: S.kondisi, prinsip: S.prinsip, rooms: S.rooms, links: S.links }, null, 2), 'application/json'); };
    $('#saveCSV').onclick = function () { download(fileBase() + '-analisis.csv', csv(), 'text/csv'); };
    $('#savePNG').onclick = savePng;
    $('#printBtn').onclick = function () { setTab('table'); setTimeout(function () { window.print(); }, 200); };
    $('#fileProject').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { commit(); loadState(JSON.parse(rd.result)); toast('Proyek dibuka.'); } catch (err) { toast('Berkas proyek tidak valid.'); } };
      rd.readAsText(f); e.target.value = '';
    };
    $('#fileImport').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () {
        var img = new Image(); img.onload = function () {
          var b = bbox(); S.underlay = { src: rd.result, x: b.x0, y: b.y0, w: Math.max(20, b.x1 - b.x0), ratio: img.naturalHeight / img.naturalWidth || 0.7, op: 0.5 };
          $('#ulW').value = S.underlay.w; $('#ulLock').checked = false; drawUnderlay(); toast('Latar dimuat. Lepas "kunci" untuk menggeser, atur lebar sesuai skala nyata.');
        }; img.src = rd.result;
      };
      rd.readAsDataURL(f); e.target.value = '';
    };
    $('#ulW').onchange = function (e) { if (S.underlay) { S.underlay.w = +e.target.value || S.underlay.w; drawUnderlay(); } };
    $('#ulOp').oninput = function (e) { if (S.underlay) { S.underlay.op = +e.target.value; drawUnderlay(); } };
    $('#ulDel').onclick = function () { S.underlay = null; drawUnderlay(); };
    document.addEventListener('keydown', function (e) {
      if (/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); $('#saveJSON').click(); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && ui.sel) { e.preventDefault(); delRoom(ui.sel); return; }
      if (e.key === 'Escape') { ui.from = null; ui.sel = null; refresh(); }
      var k = { v: 'select', r: 'draw', c: 'link' }[e.key.toLowerCase()]; if (k && !e.ctrlKey && !e.metaKey) setTool(k);
    });
    window.addEventListener('resize', function () { if (ui.view) applyView(); if (v3 && ui.tab === 'three') v3render(); });
    initSvg(); drawQuiz(); drawCite();
    var saved = null; try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { saved = null; }
    if (saved && /^Tanean (lanjeng|lanjhang) (klasik|berhadapan)/i.test(saved.name || '')) saved.name = saved.name.replace(/^Tanean (lanjeng|lanjhang)/i, 'Tanean Lanjhang'); // migrasi nama v1.0
    if (saved && saved.rooms) saved.rooms.forEach(function (r) { r.name = String(r.name).replace('Langgar / kobhung', 'Kobhung').replace(/^Roma (\d)/, 'Rumah $1').replace(/^Amper/, 'Teras').replace(/^Dapor/, 'Dapur').replace(/^Kandhang/, 'Kandang').replace(/^Lorong masuk/, 'Akses masuk').replace('tonghuh', 'tongghuh').replace(/^Sumur$/, 'Penampung air'); }); // migrasi istilah v1.1
    loadState(saved && saved.rooms && saved.rooms.length ? saved : TPL.klasik.make());
    if (!saved || !saved.rooms || !saved.rooms.length) { S.name = TPL.klasik.label; syncProject(); }
    requestAnimationFrame(function () { fit(); });
    if (window.ResizeObserver) new ResizeObserver(function () { if (ui.view && ui.tab === 'plan') applyView(); if (v3 && ui.tab === 'three') v3render(); }).observe(svg.parentNode);
    if (window.ResizeObserver) new ResizeObserver(function () { if (v3 && ui.tab === 'three') v3render(); }).observe($('#cv3d').parentNode);
    setTimeout(function () { if (!document.getElementById('ptGuide')) $('#ptGuideLocal').hidden = false; }, 1500);
  }
  function setTool(t) {
    ui.tool = t; ui.from = null; svg.setAttribute('data-tool', t);
    $$('#toolSeg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tool') === t); });
    $('#luarBtn').hidden = t !== 'link';
    $('#hint').textContent = t === 'draw' ? 'Tarik kotak pada area kosong untuk membuat ruang dengan fungsi yang dipilih di "fungsi baru".' :
      t === 'link' ? 'Klik ruang pertama lalu ruang kedua untuk menambah/memutus akses. Untuk akses ke luar: klik ruang lalu tekan ⊕ Luar.' :
      'Klik ruang untuk memilih · seret untuk memindah · tarik kotak di sudut kanan-bawah untuk mengubah ukuran · roda mouse = zoom · seret area kosong = geser · Del = hapus';
    drawPlan();
  }

  init();
  window.TaneanApp = { state: S, analyse: function () { return AN; }, tests: function () { return PT; }, reportData: reportData, planImage: planImage, graphImage: graphImage, download: download, fileBase: fileBase, toast: toast };
})();
