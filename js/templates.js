/* Tanean Lanjhang Depth Calculation — fungsi ruang & templat
 * Dibuat oleh Pindo Tutuko
 * Koordinat dalam meter; sumbu x ke kanan, y ke bawah; utara default = atas.
 */
(function (root) {
  'use strict';
  // Istilah diselaraskan dengan kajian Tanean Lanjhang (kobhung, tongghuh, teras, tanean, hierarki senioritas)
  var FN = {
    tanean:  { label: 'Tanean (halaman bersama)',          color: '#f3dd9e', h: 0 },
    pintu:   { label: 'Akses masuk / lorong',              color: '#cdbfa6', h: 0 },
    langgar: { label: 'Kobhung / langghar',                color: '#2f7d5b', h: 3.0, base: 0.6 },
    amper:   { label: 'Teras (peralihan rumah–tanean)',    color: '#f4b183', h: 2.7 },
    rumah:   { label: 'Rumah (roma)',                      color: '#b4472e', h: 3.0 },
    dapur:   { label: 'Dapur (dapor)',                     color: '#6b7686', h: 2.6 },
    kandang: { label: 'Kandang (kandhang)',                color: '#8a6d2f', h: 2.4 },
    sumur:   { label: 'Penampung air / sumur',             color: '#2f8fbf', h: 1.2 },
    kmluar:  { label: 'Kamar mandi luar',                  color: '#7ab8d4', h: 2.2 },
    bale:    { label: 'Bale-bale (panggung duduk)',        color: '#c9a66b', h: 0.6 },
    lumbung: { label: 'Gudang / lumbung',                  color: '#d29a2e', h: 2.4, base: 0.5 },
    lainnya: { label: 'Lainnya',                           color: '#aab3c0', h: 2.6 }
  };

  function R(id, name, fn, x, y, w, h, extra) {
    var o = { id: id, name: name, fn: fn, x: x, y: y, w: w, h: h, hadap: '', urutan: '' };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }

  function klasik() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 6, 8, 36, 8),
      R('p', 'Akses masuk', 'pintu', 42, 10, 5, 4),
      R('l', 'Kobhung', 'langgar', 0, 9, 5, 6, { hadap: 'T' })
    ];
    var links = [['out', 'p'], ['p', 't'], ['t', 'l']];
    var who = ['tongghuh (orang tua)', 'anak pr. ke-1', 'anak pr. ke-2', 'anak pr. ke-3'];
    for (var i = 0; i < 4; i++) {
      var x = 8 + i * 8.5, n = i + 1;
      rooms.push(R('r' + n, 'Rumah ' + n + ' – ' + who[i], 'rumah', x, 0, 7, 5.5, { hadap: 'S', urutan: n }));
      rooms.push(R('a' + n, 'Teras ' + n, 'amper', x, 5.5, 7, 2.5, { hadap: 'S' }));
      links.push(['t', 'a' + n], ['a' + n, 'r' + n]);
    }
    rooms.push(R('d1', 'Dapur 1', 'dapur', 8, 16.5, 6, 4.5, { hadap: 'U' }));
    rooms.push(R('k1', 'Kandang 1', 'kandang', 14.5, 16.5, 5.5, 4.5, { hadap: 'U' }));
    rooms.push(R('d2', 'Dapur 2', 'dapur', 22, 16.5, 6, 4.5, { hadap: 'U' }));
    rooms.push(R('k2', 'Kandang 2', 'kandang', 28.5, 16.5, 5.5, 4.5, { hadap: 'U' }));
    rooms.push(R('s', 'Penampung air', 'sumur', 35.5, 16.5, 5, 4.5));
    ['d1', 'k1', 'd2', 'k2', 's'].forEach(function (id) { links.push(['t', id]); });
    return { name: 'Tanean Lanjhang klasik (4 rumah, satu deret)', north: 0, rooms: rooms, links: links };
  }

  function berhadapan() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 6, 8, 28, 8),
      R('p', 'Akses masuk', 'pintu', 34, 10, 5, 4),
      R('l', 'Kobhung', 'langgar', 0, 9, 5, 6, { hadap: 'T' })
    ];
    var links = [['out', 'p'], ['p', 't'], ['t', 'l']];
    var N = [['tongghuh (orang tua)', 1], ['anak ke-1', 2], ['anak ke-2', 3]];
    N.forEach(function (v, i) {
      var x = 7 + i * 8.5, n = i + 1;
      rooms.push(R('r' + n, 'Rumah ' + n + ' – ' + v[0], 'rumah', x, 0, 7, 5.5, { hadap: 'S', urutan: v[1] }));
      rooms.push(R('a' + n, 'Teras ' + n, 'amper', x, 5.5, 7, 2.5, { hadap: 'S' }));
      links.push(['t', 'a' + n], ['a' + n, 'r' + n]);
    });
    [['anak ke-3', 4], ['anak ke-4', 5]].forEach(function (v, i) {
      var x = 7 + i * 8.5, n = i + 4;
      rooms.push(R('a' + n, 'Teras ' + n, 'amper', x, 16, 7, 2.5, { hadap: 'U' }));
      rooms.push(R('r' + n, 'Rumah ' + n + ' – ' + v[0], 'rumah', x, 18.5, 7, 5.5, { hadap: 'U', urutan: v[1] }));
      links.push(['t', 'a' + n], ['a' + n, 'r' + n]);
    });
    rooms.push(R('d1', 'Dapur bersama', 'dapur', 24, 16, 5, 4.5, { hadap: 'U' }));
    rooms.push(R('k1', 'Kandang', 'kandang', 29.5, 16, 4.5, 4.5, { hadap: 'U' }));
    links.push(['t', 'd1'], ['t', 'k1']);
    return { name: 'Tanean Lanjhang berhadapan (lahan sempit)', north: 0, rooms: rooms, links: links };
  }

  function inti() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 6, 7.5, 15, 6.5),
      R('p', 'Akses masuk', 'pintu', 21, 9.5, 3.5, 2.5),
      R('l', 'Kobhung', 'langgar', 0, 8, 5, 5.5, { hadap: 'T' }),
      R('r1', 'Rumah 1 – tongghuh', 'rumah', 8, 0, 8, 5.5, { hadap: 'S', urutan: 1 }),
      R('a1', 'Teras 1', 'amper', 8, 5.5, 8, 2, { hadap: 'S' }),
      R('d1', 'Dapur', 'dapur', 8, 14, 5.5, 4.5, { hadap: 'U' }),
      R('k1', 'Kandang', 'kandang', 14, 14, 5, 4.5, { hadap: 'U' })
    ];
    var links = [['out', 'p'], ['p', 't'], ['t', 'l'], ['t', 'a1'], ['a1', 'r1'], ['t', 'd1'], ['t', 'k1']];
    return { name: 'Tanean keluarga inti (awal pertumbuhan)', north: 0, rooms: rooms, links: links };
  }


  // Kasus nyata: sketsa denah survei Tutuko & Harsono (2002), Sampang. Skala perkiraan dari sketsa (±20 px = 1 m);
  // akses antarruang di area belakang adalah asumsi awal yang perlu dicek di lapangan.
  function ragung() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 10.75, 20.75, 28.25, 5),
      R('g', 'Gerbang (selatan)', 'pintu', 25.5, 26.5, 4, 4),
      R('km2', 'KM/WC tamu', 'kmluar', 16.75, 25.75, 3.4, 2.75),
      R('lg', 'Langgar (sudah dijual)', 'langgar', 3.5, 14.55, 4.65, 3.85, { hadap: 'T' }),
      R('lb', 'Lumbung (sudah dijual)', 'lumbung', 2.15, 21.9, 5.2, 3.85),
      R('k1', 'Kamar-1 – rumah induk', 'rumah', 20.15, 13, 8.6, 5.5, { hadap: 'S', urutan: 1 }),
      R('k2', 'Kamar-2 – rumah induk', 'rumah', 28.75, 13, 8.5, 5.5, { hadap: 'S', urutan: 1 }),
      R('sr', 'Serambi & ruang tamu', 'amper', 20.15, 18.5, 17.1, 2.25, { hadap: 'S' }),
      R('k3', 'Kamar-3 – rumah menantu', 'rumah', 11.2, 13, 8.5, 5.4, { hadap: 'S', urutan: 2 }),
      R('t3', 'Teras rumah menantu', 'amper', 14.6, 18.4, 5.1, 2.35, { hadap: 'S' }),
      R('hb', 'Halaman belakang', 'tanean', 20.15, 7.9, 18.3, 5.1),
      R('di', 'Dapur induk', 'dapur', 23.15, 4, 15.4, 3.9),
      R('km', 'KM', 'kmluar', 20.15, 4, 3, 3.9),
      R('kd', 'Kandang kecil', 'kandang', 20.55, 9.5, 2.2, 2.35),
      R('bb', 'Bale-bale', 'bale', 23.55, 8.7, 3.45, 3.15),
      R('dm', 'Dapur rumah menantu', 'dapur', 12, 4, 3.9, 3.9),
      R('kg', 'Kandang', 'kandang', 15.9, 4, 3.8, 3.9)
    ];
    var links = [['out', 'g'], ['g', 't'], ['t', 'km2'], ['t', 'lg'], ['t', 'lb'], ['t', 'sr'], ['sr', 'k1'], ['sr', 'k2'], ['t', 't3'], ['t3', 'k3'],
      ['k1', 'hb'], ['hb', 'di'], ['hb', 'km'], ['hb', 'kd'], ['hb', 'bb'], ['k3', 'dm'], ['dm', 'kg']];
    return { name: 'Kasus Sampang: Ragung, Torjun (survei 2002)', address: 'Desa Ragung, Kec. Torjun, Kab. Sampang', north: 0, rooms: rooms, links: links, prinsip: { kobhung: 'hilang' } };
  }
  function gumedeng() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 16.4, 11.5, 17.85, 7.35),
      R('g', 'Akses masuk (selatan)', 'pintu', 5.5, 24, 4.5, 4),
      R('kt', 'Akses ke tetangga (timur)', 'pintu', 35, 13.2, 3, 3.5),
      R('lg', 'Langgar', 'langgar', 3.85, 11.5, 4.4, 6.1, { hadap: 'T' }),
      R('bb', 'Bale-bale', 'bale', 8.25, 11.5, 2.05, 6.1),
      R('sr', 'Serambi', 'amper', 19.65, 8.25, 14.6, 2.4, { hadap: 'S' }),
      R('k1', 'Kamar-1 – rumah induk', 'rumah', 19.65, 4.1, 7.25, 4.15, { hadap: 'S', urutan: 1 }),
      R('k2', 'Kamar-2 – rumah induk', 'rumah', 26.9, 4.1, 7.35, 4.15, { hadap: 'S', urutan: 1 }),
      R('ds', 'Dapur (sayap)', 'dapur', 16.4, 4.1, 2.85, 6.55),
      R('dp', 'Dapur', 'dapur', 16.4, 1.65, 11, 2.45),
      R('ts', 'Tempat simpan', 'lumbung', 27.4, 1.65, 6.85, 2.45),
      R('km', 'KM/WC', 'kmluar', 9.9, 4.1, 2.4, 2.45),
      R('ks', 'Kandang sapi', 'kandang', 20.5, 20.1, 8.1, 4.9, { hadap: 'U' })
    ];
    var links = [['out', 'g'], ['g', 't'], ['out', 'kt'], ['kt', 't'], ['t', 'sr'], ['sr', 'k1'], ['sr', 'k2'], ['t', 'bb'], ['bb', 'lg'], ['t', 'ks'],
      ['t', 'ds'], ['ds', 'dp'], ['dp', 'ts'], ['ds', 'km']];
    return { name: 'Kasus Sampang: Gumedeng, Jrengik (survei 2002)', address: 'Kp. Gumedeng, Desa Bancelok, Kec. Jrengik, Kab. Sampang', north: 0, rooms: rooms, links: links, prinsip: { kobhung: 'bertahan' } };
  }

  function kosong() { return { name: 'Proyek kosong', north: 0, rooms: [], links: [] }; }

  var TEMPLATES = {
    klasik: { label: 'Tanean Lanjhang klasik (4 rumah, satu deret)', desc: 'Kobhung di ujung barat, deret rumah di utara menghadap selatan berurutan tua→muda dari barat ke timur, dapur & kandang di selatan, lorong masuk di timur.', make: klasik },
    berhadapan: { label: 'Tanean berhadapan (lahan sempit)', desc: 'Variasi ketika lahan terbatas: deret rumah utara dan selatan saling berhadapan; kobhung tetap di barat.', make: berhadapan },
    inti: { label: 'Tanean keluarga inti (awal)', desc: 'Tahap awal: satu rumah tongghuh, kobhung, dapur, dan kandang. Tambahkan rumah anak di timur untuk melihat tanean "memanjang".', make: inti },
    ragung: { label: 'Kasus Sampang: Ragung, Torjun (2002)', desc: 'Dari sketsa denah survei Tutuko & Harsono (2002). Langgar dan lumbung sudah dijual (ditandai "sudah dijual"); gerbang di selatan. Skala perkiraan; akses ke area belakang adalah asumsi awal yang perlu dicek.', make: ragung },
    gumedeng: { label: 'Kasus Sampang: Gumedeng, Jrengik (2002)', desc: 'Dari sketsa denah survei Tutuko & Harsono (2002). Langgar berpanggung dengan bale-bale, kandang sapi di depan rumah induk, akses masuk di selatan dan ke tetangga di timur. Skala perkiraan; akses ke dapur dan KM/WC adalah asumsi awal.', make: gumedeng },
    kosong: { label: 'Proyek kosong', desc: 'Mulai dari nol, misalnya untuk menjiplak denah hasil survei.', make: kosong }
  };

  var api = { FN: FN, TEMPLATES: TEMPLATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else { root.TLT = api; }
})(this);
