/* Tanean Lanjhang Depth Calculation — modul analisis
 * Graf akses (access graph) + ukuran sintaksis ruang (Hillier & Hanson, 1984)
 * dan uji pola tatanan massa Tanean Lanjhang.
 * Dibuat oleh Pindo Tutuko
 */
(function (root) {
  'use strict';
  var CARRIER = 'out';

  /* nilai D (diamond) untuk normalisasi RA → RRA, Hillier & Hanson (1984) */
  function dValue(k) {
    if (k < 3) return NaN;
    var log2 = Math.log((k + 2) / 3) / Math.LN2;
    return 2 * (k * (log2 - 1) + 1) / ((k - 1) * (k - 2));
  }

  function bfs(adj, start) {
    var dist = {}; dist[start] = 0;
    var q = [start];
    while (q.length) {
      var n = q.shift();
      (adj[n] || []).forEach(function (m) {
        if (dist[m] === undefined) { dist[m] = dist[n] + 1; q.push(m); }
      });
    }
    return dist;
  }

  /* state: {rooms:[{id,name,fn,...}], links:[[a,b],...]} */
  function analyse(state) {
    var rooms = state.rooms || [];
    var ids = [CARRIER].concat(rooms.map(function (r) { return r.id; }));
    var adj = {}; ids.forEach(function (i) { adj[i] = []; });
    var edges = 0, seen = {};
    (state.links || []).forEach(function (l) {
      var a = l[0], b = l[1];
      if (a === b || !adj[a] || !adj[b]) return;
      var key = a < b ? a + '|' + b : b + '|' + a;
      if (seen[key]) return; seen[key] = 1;
      adj[a].push(b); adj[b].push(a); edges++;
    });
    var k = ids.length;
    var fromOut = bfs(adj, CARRIER);
    var reach = ids.filter(function (i) { return fromOut[i] !== undefined; });
    var kr = reach.length;            // node dalam komponen yang terhubung ke luar
    var D = dValue(kr);
    var res = {};
    ids.forEach(function (id) {
      var o = { id: id, depth: fromOut[id], conn: adj[id].length, td: null, md: null, ra: null, rra: null, integ: null, cv: 0, reachable: fromOut[id] !== undefined };
      adj[id].forEach(function (m) { o.cv += adj[m].length ? 1 / adj[m].length : 0; });
      if (o.reachable && kr >= 3) {
        var d = bfs(adj, id), td = 0;
        reach.forEach(function (j) { if (j !== id) td += d[j]; });
        o.td = td; o.md = td / (kr - 1);
        o.ra = 2 * (o.md - 1) / (kr - 2);
        o.rra = o.ra / D;
        o.integ = o.rra > 0 ? 1 / o.rra : null;
      }
      res[id] = o;
    });
    var rr = rooms.map(function (r) { return res[r.id]; }).filter(function (o) { return o.reachable; });
    var maxDepth = rr.reduce(function (m, o) { return Math.max(m, o.depth); }, 0);
    var meanDepth = rr.length ? rr.reduce(function (s, o) { return s + o.depth; }, 0) / rr.length : 0;
    // komponen (untuk cincin: E − V + C)
    var comp = 0, vis = {};
    ids.forEach(function (i) { if (!vis[i]) { comp++; var d = bfs(adj, i); Object.keys(d).forEach(function (x) { vis[x] = 1; }); } });
    var rings = edges - k + comp;
    var withI = rr.filter(function (o) { return o.integ !== null; });
    var meanInteg = withI.length ? withI.reduce(function (s, o) { return s + o.integ; }, 0) / withI.length : null;
    var carrierMD = res[CARRIER].md;
    return {
      k: k, kReach: kr, edges: edges, rings: rings, D: D,
      nodes: res, adj: adj, maxDepth: maxDepth, meanDepth: meanDepth, meanInteg: meanInteg,
      carrierMD: carrierMD,
      unreachable: rooms.filter(function (r) { return !res[r.id].reachable; })
    };
  }

  /* ---------- Uji pola tatanan massa ---------- */
  // arah kompas dari vektor denah (dx ke kanan, dy ke bawah), sudut utara θ (derajat, searah jarum jam dari atas)
  function toCompass(dx, dy, north) {
    var t = (north || 0) * Math.PI / 180;
    var nx = Math.sin(t), ny = -Math.cos(t);  // vektor utara dalam koordinat denah
    var ex = Math.cos(t), ey = Math.sin(t);   // vektor timur
    return { east: dx * ex + dy * ey, north: dx * nx + dy * ny };
  }
  function centre(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
  var MASS = { rumah: 1, amper: 1, langgar: 1, dapur: 1, kandang: 1, sumur: 1, kmluar: 1, bale: 1, lumbung: 1, lainnya: 1 };

  function patternTests(state) {
    var rooms = state.rooms || [], N = state.north || 0;
    var A = analyse(state);
    var by = function (fn) { return rooms.filter(function (r) { return r.fn === fn; }); };
    var tanean = by('tanean').sort(function (a, b) { return b.w * b.h - a.w * a.h; })[0];
    var langgar = by('langgar');
    var rumah = by('rumah');
    var service = rooms.filter(function (r) { return r.fn === 'dapur' || r.fn === 'kandang'; });
    var masses = rooms.filter(function (r) { return MASS[r.fn]; });
    var T = [];
    function add(id, title, status, detail, src) { T.push({ id: id, title: title, status: status, detail: detail, src: src }); }
    function rel(r) { var c = centre(r), t = centre(tanean); return toCompass(c.x - t.x, c.y - t.y, N); }

    // 1 tanean ada & memanjang barat–timur
    if (!tanean) add('tanean', 'Ada tanean (halaman bersama) yang memanjang barat–timur', 'fail', 'Belum ada ruang berfungsi Tanean.', 'Sattar 2017; Tulistyantoro 2005');
    else {
      var ax = toCompass(tanean.w, 0, N), ay = toCompass(0, tanean.h, N);
      var ew = Math.abs(ax.east) + Math.abs(ay.east), ns = Math.abs(ax.north) + Math.abs(ay.north);
      add('tanean', 'Tanean memanjang barat–timur', ew > ns ? 'pass' : 'fail',
        'Bentang barat–timur ' + ew.toFixed(1) + ' m, utara–selatan ' + ns.toFixed(1) + ' m.', 'Sattar 2017; Tulistyantoro 2005');
    }
    // 2 langgar ada
    add('langgar', 'Ada kobhung (langghar)', langgar.length ? 'pass' : 'fail',
      langgar.length ? langgar.length + ' kobhung.' : 'Setiap tanean memiliki kobhung.', 'Heng & Kusuma 2013; Humaidi 2020');
    // 3 langgar di ujung barat
    if (langgar.length && masses.length > 1) {
      var westOf = function (r) { var c = centre(r); return toCompass(c.x, c.y, N).east; };
      var minE = Math.min.apply(null, masses.map(westOf));
      var L = langgar[0], ok = westOf(L) - minE < 0.5;
      add('langgar-barat', 'Kobhung berada di ujung barat', ok ? 'pass' : 'fail',
        ok ? 'Kobhung adalah massa paling barat.' : 'Ada massa lain yang lebih barat dari kobhung.', 'Tulistyantoro 2005; Heng & Kusuma 2013');
      add('langgar-hadap', 'Kobhung menghadap timur (punggung ke kiblat)', !L.hadap ? 'info' : (L.hadap === 'T' ? 'pass' : 'fail'),
        L.hadap ? 'Hadap kobhung: ' + hadapName(L.hadap) + '.' : 'Isi atribut "hadap" pada kobhung.', 'Hasan 2008; Heng & Kusuma 2013');
    }
    // 4 rumah di sisi utara tanean, menghadap selatan
    if (tanean && rumah.length) {
      var north = rumah.filter(function (r) { return rel(r).north > 0; });
      var st = north.length === rumah.length ? 'pass' : (north.length ? 'warn' : 'fail');
      add('rumah-utara', 'Deret rumah di sisi utara tanean', st,
        north.length + ' dari ' + rumah.length + ' rumah di sisi utara. Pada lahan sempit, deret rumah dapat berhadapan (variasi).', 'Tulistyantoro 2005');
      var hs = rumah.filter(function (r) { return r.hadap; });
      if (hs.length) {
        var okh = hs.filter(function (r) { var n = rel(r).north; return (n > 0 && r.hadap === 'S') || (n < 0 && r.hadap === 'U'); });
        add('rumah-hadap', 'Rumah menghadap ke tanean (deret utara menghadap selatan)', okh.length === hs.length ? 'pass' : 'warn',
          okh.length + ' dari ' + hs.length + ' rumah menghadap ke tanean.', 'Tulistyantoro 2005; Hasan 2008');
      }
    }
    // 5 urutan barat→timur sesuai senioritas
    var ranked = rumah.filter(function (r) { return r.urutan !== '' && r.urutan != null && !isNaN(+r.urutan); });
    if (ranked.length >= 2) {
      var rows = {}; // kelompokkan per deret (utara/selatan)
      ranked.forEach(function (r) { var key = tanean ? (rel(r).north >= 0 ? 'U' : 'S') : 'U'; (rows[key] = rows[key] || []).push(r); });
      var bad = 0, tot = 0;
      Object.keys(rows).forEach(function (k) {
        var arr = rows[k].slice().sort(function (a, b) { var ca = centre(a), cb = centre(b); return toCompass(ca.x, ca.y, N).east - toCompass(cb.x, cb.y, N).east; });
        for (var i = 1; i < arr.length; i++) { tot++; if (+arr[i].urutan < +arr[i - 1].urutan) bad++; }
      });
      add('urutan', 'Hierarki senioritas: urutan rumah barat → timur = tua → muda', bad === 0 ? 'pass' : 'fail',
        bad === 0 ? 'Hierarki senioritas konsisten dari barat ke timur.' : bad + ' pasangan rumah bertetangga tidak sesuai urutan.', 'Tulistyantoro 2005; Sattar 2017');
    } else add('urutan', 'Hierarki senioritas: urutan rumah barat → timur = tua → muda', 'info', 'Isi atribut "urutan senioritas" (1 = tongghuh/tertua) pada minimal dua rumah.', 'Tulistyantoro 2005; Sattar 2017');
    // 6 dapur & kandang di sisi selatan
    if (tanean && service.length) {
      var south = service.filter(function (r) { return rel(r).north < 0; });
      add('servis-selatan', 'Dapur dan kandang di sisi selatan tanean', south.length === service.length ? 'pass' : 'warn',
        south.length + ' dari ' + service.length + ' massa servis di sisi selatan. Letak dapur tidak baku: dapat menempel rumah.', 'Tulistyantoro 2005; Hasan 2008');
    }
    // 7 tanean sebagai simpul pengikat (integrasi tertinggi di antara massa)
    if (tanean && A.nodes[tanean.id].integ != null) {
      var list = rooms.map(function (r) { return A.nodes[r.id]; }).filter(function (o) { return o.integ != null; }).sort(function (a, b) { return b.integ - a.integ; });
      var rank = list.findIndex(function (o) { return o.id === tanean.id; }) + 1;
      add('tanean-integrasi', 'Tanean sebagai ruang pengikat (paling terintegrasi)', rank === 1 ? 'pass' : 'warn',
        'Tanean di peringkat integrasi ke-' + rank + ' dari ' + list.length + ' (i = ' + A.nodes[tanean.id].integ.toFixed(2) + ').', 'Santoso & Setyabudi 2025; Hillier & Hanson 1984');
    }
    // 8 semua ruang terjangkau
    add('terjangkau', 'Semua ruang terjangkau dari luar', A.unreachable.length ? 'fail' : 'pass',
      A.unreachable.length ? 'Belum terhubung: ' + A.unreachable.map(function (r) { return r.name; }).join(', ') : 'Graf akses utuh.', 'Hillier & Hanson 1984');
    var scored = T.filter(function (t) { return t.status !== 'info'; });
    var score = scored.length ? scored.reduce(function (s, t) { return s + (t.status === 'pass' ? 1 : t.status === 'warn' ? 0.5 : 0); }, 0) / scored.length : 0;
    return { tests: T, score: score };
  }
  function hadapName(h) { return { U: 'utara', T: 'timur', S: 'selatan', B: 'barat' }[h] || '—'; }

  var api = { analyse: analyse, patternTests: patternTests, dValue: dValue, toCompass: toCompass, hadapName: hadapName, CARRIER: CARRIER };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TLA = api;
})(this);
