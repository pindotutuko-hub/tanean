/* Tanean Lanjhang Depth Calculation — fungsi ruang & templat
 * Dibuat oleh Pindo Tutuko
 * Koordinat dalam meter; sumbu x ke kanan, y ke bawah; utara default = atas.
 */
(function (root) {
  'use strict';
  var FN = {
    tanean:  { label: 'Tanean (halaman bersama)', color: '#ead9a8', h: 0 },
    pintu:   { label: 'Pintu / lorong masuk',     color: '#d9d3c7', h: 0 },
    langgar: { label: 'Langgar / kobhung',        color: '#8fbf9a', h: 3.0, base: 0.6 },
    amper:   { label: 'Amper (serambi rumah)',    color: '#f0c6a6', h: 2.7 },
    rumah:   { label: 'Roma (rumah tinggal)',     color: '#d39a78', h: 3.0 },
    dapur:   { label: 'Dapor (dapur)',            color: '#bdb6aa', h: 2.6 },
    kandang: { label: 'Kandhang (kandang)',       color: '#aaa77f', h: 2.4 },
    sumur:   { label: 'Sumur / pekiwan',          color: '#9fc8d8', h: 1.2 },
    lumbung: { label: 'Lumbung / simpan',         color: '#c7b07a', h: 2.4, base: 0.5 },
    lainnya: { label: 'Lainnya',                  color: '#cfd4dc', h: 2.6 }
  };

  function R(id, name, fn, x, y, w, h, extra) {
    var o = { id: id, name: name, fn: fn, x: x, y: y, w: w, h: h, hadap: '', urutan: '' };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }

  function klasik() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 6, 8, 36, 8),
      R('p', 'Lorong masuk (timur)', 'pintu', 42, 10.5, 4, 3),
      R('l', 'Langgar / kobhung', 'langgar', 0, 9, 5, 6, { hadap: 'T' })
    ];
    var links = [['out', 'p'], ['p', 't'], ['t', 'l']];
    var who = ['tonghuh (orang tua)', 'anak pr. ke-1', 'anak pr. ke-2', 'anak pr. ke-3'];
    for (var i = 0; i < 4; i++) {
      var x = 8 + i * 8.5, n = i + 1;
      rooms.push(R('r' + n, 'Roma ' + n + ' – ' + who[i], 'rumah', x, 0, 7, 5.5, { hadap: 'S', urutan: n }));
      rooms.push(R('a' + n, 'Amper ' + n, 'amper', x, 5.5, 7, 2.5, { hadap: 'S' }));
      links.push(['t', 'a' + n], ['a' + n, 'r' + n]);
    }
    rooms.push(R('d1', 'Dapor 1', 'dapur', 8, 16.5, 6, 4.5, { hadap: 'U' }));
    rooms.push(R('k1', 'Kandhang 1', 'kandang', 14.5, 16.5, 5.5, 4.5, { hadap: 'U' }));
    rooms.push(R('d2', 'Dapor 2', 'dapur', 22, 16.5, 6, 4.5, { hadap: 'U' }));
    rooms.push(R('k2', 'Kandhang 2', 'kandang', 28.5, 16.5, 5.5, 4.5, { hadap: 'U' }));
    rooms.push(R('s', 'Sumur', 'sumur', 36, 16.5, 3, 3));
    ['d1', 'k1', 'd2', 'k2', 's'].forEach(function (id) { links.push(['t', id]); });
    return { name: 'Tanean lanjhang klasik (4 rumah, satu deret)', north: 0, rooms: rooms, links: links };
  }

  function berhadapan() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 6, 8, 28, 8),
      R('p', 'Lorong masuk (timur)', 'pintu', 34, 10.5, 4, 3),
      R('l', 'Langgar / kobhung', 'langgar', 0, 9, 5, 6, { hadap: 'T' })
    ];
    var links = [['out', 'p'], ['p', 't'], ['t', 'l']];
    var N = [['tonghuh (orang tua)', 1], ['anak ke-1', 2], ['anak ke-2', 3]];
    N.forEach(function (v, i) {
      var x = 7 + i * 8.5, n = i + 1;
      rooms.push(R('r' + n, 'Roma ' + n + ' – ' + v[0], 'rumah', x, 0, 7, 5.5, { hadap: 'S', urutan: v[1] }));
      rooms.push(R('a' + n, 'Amper ' + n, 'amper', x, 5.5, 7, 2.5, { hadap: 'S' }));
      links.push(['t', 'a' + n], ['a' + n, 'r' + n]);
    });
    [['anak ke-3', 4], ['anak ke-4', 5]].forEach(function (v, i) {
      var x = 7 + i * 8.5, n = i + 4;
      rooms.push(R('a' + n, 'Amper ' + n, 'amper', x, 16, 7, 2.5, { hadap: 'U' }));
      rooms.push(R('r' + n, 'Roma ' + n + ' – ' + v[0], 'rumah', x, 18.5, 7, 5.5, { hadap: 'U', urutan: v[1] }));
      links.push(['t', 'a' + n], ['a' + n, 'r' + n]);
    });
    rooms.push(R('d1', 'Dapor bersama', 'dapur', 24, 16, 5, 4.5, { hadap: 'U' }));
    rooms.push(R('k1', 'Kandhang', 'kandang', 29.5, 16, 4.5, 4.5, { hadap: 'U' }));
    links.push(['t', 'd1'], ['t', 'k1']);
    return { name: 'Tanean lanjhang berhadapan (lahan sempit)', north: 0, rooms: rooms, links: links };
  }

  function inti() {
    var rooms = [
      R('t', 'Tanean', 'tanean', 6, 7.5, 15, 6.5),
      R('p', 'Lorong masuk', 'pintu', 21, 9.5, 3.5, 2.5),
      R('l', 'Langgar / kobhung', 'langgar', 0, 8, 5, 5.5, { hadap: 'T' }),
      R('r1', 'Roma 1 – tonghuh', 'rumah', 8, 0, 8, 5.5, { hadap: 'S', urutan: 1 }),
      R('a1', 'Amper 1', 'amper', 8, 5.5, 8, 2, { hadap: 'S' }),
      R('d1', 'Dapor', 'dapur', 8, 14, 5.5, 4.5, { hadap: 'U' }),
      R('k1', 'Kandhang', 'kandang', 14, 14, 5, 4.5, { hadap: 'U' })
    ];
    var links = [['out', 'p'], ['p', 't'], ['t', 'l'], ['t', 'a1'], ['a1', 'r1'], ['t', 'd1'], ['t', 'k1']];
    return { name: 'Tanean keluarga inti (awal pertumbuhan)', north: 0, rooms: rooms, links: links };
  }

  function kosong() { return { name: 'Proyek kosong', north: 0, rooms: [], links: [] }; }

  var TEMPLATES = {
    klasik: { label: 'Tanean lanjhang klasik (4 rumah, satu deret)', desc: 'Langgar di ujung barat, deret rumah di utara menghadap selatan berurutan tua→muda dari barat ke timur, dapur & kandang di selatan, lorong masuk di timur.', make: klasik },
    berhadapan: { label: 'Tanean berhadapan (lahan sempit)', desc: 'Variasi ketika lahan terbatas: deret rumah utara dan selatan saling berhadapan; langgar tetap di barat.', make: berhadapan },
    inti: { label: 'Tanean keluarga inti (awal)', desc: 'Tahap awal: satu rumah tonghuh, langgar, dapur, dan kandang. Tambahkan rumah anak di timur untuk melihat tanean "memanjang".', make: inti },
    kosong: { label: 'Proyek kosong', desc: 'Mulai dari nol, misalnya untuk menjiplak denah hasil survei.', make: kosong }
  };

  var api = { FN: FN, TEMPLATES: TEMPLATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else { root.TLT = api; }
})(this);
