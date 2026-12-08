/* Tanean Lanjhang Depth Calculation — balon penjelasan istilah + rujukan yang dapat diklik
 * Setiap istilah di area teks aplikasi dapat diklik; balon menampilkan penjelasan dan tautan rujukan.
 * Rujukan terbit diperiksa ke laman penerbit/repositori; laporan tak terbit ditampilkan tanpa tautan.
 * Dibuat oleh Pindo Tutuko
 */
(function () {
  'use strict';
  var REFS = {
    hillier: { c: 'Hillier, B., & Hanson, J. (1984). The social logic of space. Cambridge University Press.', u: 'https://doi.org/10.1017/CBO9780511597237' },
    tulis: { c: 'Tulistyantoro, L. (2005). Makna ruang pada tanean lanjang di Madura. Dimensi Interior, 3(2), 137–152.', u: 'https://media.neliti.com/media/publications/217880-makna-ruang-pada-tanean-lanjang-di-madur.pdf' },
    sattar: { c: 'Sattar, A. (2017). Tanian lanjang: Pola tata ruang dan kekerabatan masyarakat Madura. Sabda, 10(2), 38–52.', u: 'https://ejournal.undip.ac.id/index.php/sabda/article/view/13286' },
    heng: { c: 'Heng, J., & Kusuma, A. B. (2013). Konsepsi langgar sebagai ruang sakral pada tanean lanjang. Jurnal Arsitektur Komposisi, 10(4), 217–224.', u: 'https://ojs.uajy.ac.id/index.php/komposisi/article/view/1167/979' },
    hasan: { c: 'Hasan, N. (2008). Kobung (bangunan tradisional pewaris nilai masyarakat Madura). KARSA, 13(1).', u: 'https://ejournal.iainmadura.ac.id/index.php/karsa/article/download/134/125' },
    humaidi: { c: 'Humaidi, Z. (2020). Islam in Madurese\'s cosmological interpretation: Structural analysis of tanean lanjeng in Madura. KARSA, 28(2).', u: 'https://doi.org/10.19105/karsa.v28i2.3057' },
    maning: { c: 'Maningtyas, R. T., & Gunawan, A. (2017). Taneyan lanjhang, study of home garden design based local culture of Madura. IOP Conf. Ser.: Earth Environ. Sci., 91, 012022.', u: 'https://doi.org/10.1088/1755-1315/91/1/012022' },
    setiani: { c: 'Setiani, S., Setiawan, E., & Huang, W.-C. (2022). Taneyan lanjang shared home gardens and sustainable rural livelihoods of ethnic Madurese. Sustainability, 14(10), 5960.', u: 'https://doi.org/10.3390/su14105960' },
    santoso: { c: 'Santoso, D. K., & Setyabudi, I. (2025). Memetakan budaya dalam analisis ruang: Memahami ruang komunal pada masyarakat Madura dengan space syntax. TRANSFORM, 4(1), 1–9.', u: 'https://doi.org/10.30872/transform.v4i1.2846' },
    ramadhani: { c: 'Ramadhani, B. S., dkk. (2024). Spatial analysis of Indonesian vernacular houses in three regions towards sustainable architecture development. BICAME 2024, ASSEHR 882, 159–175.', u: 'https://doi.org/10.2991/978-2-38476-329-0_14' },
    asikin: { c: 'Asikin, D., Antariksa, Wulandari, L. D., & Rukmi, W. I. (2020). Space configuration as an adaptation element of Madurese migrant urban settlements in Malang. Journal of Architecture and Urbanism.', u: 'https://doi.org/10.3846/jau.2019.6584' },
    tutuko02: { c: 'Tutuko, P., & Harsono, H. (2002). Hasil survey pengamatan rumah tradisional Madura – Sampang: Desa Ragung, Kec. Torjun dan Kampung Gumedeng, Desa Bancelok, Kec. Jrengik [Laporan tugas Arsitektur Nusantara, dosen Prof. Ir. Johan Silas]. Program Pascasarjana Teknik Arsitektur, ITS Surabaya.', u: '' },
    safeyah: { c: 'Safeyah, M., Elviana, E., Takarini, N., & Sutejo, A. (2018). The changes of the spatial pattern of tanean lanjang in Kampung Batik Tanjung Bumi. TESA Arsitektur, 16(2), 73–83.', u: 'https://doi.org/10.24167/tesa.v16i2.1123' }
  };
  // k: kunci; t: judul; a: bentuk lain yang dikenali di teks; d: penjelasan; r: rujukan
  var TERMS = [
    { k: 'tl', t: 'Tanean Lanjhang', a: ['Tanean Lanjhang', 'tanean lanjeng', 'tanean lanjang', 'taneyan lanjhang', 'tanian lanjang', 'taneyan lanjang'], d: 'Pola hunian kerabat masyarakat Madura: beberapa bangunan milik satu keluarga besar berjajar mengelilingi halaman bersama yang memanjang barat–timur. Tanean = halaman, lanjhang/lanjang = panjang. Unsurnya rumah, kobhung/langgar, dapur, kandang, tanean, dan pagar.', r: ['sattar', 'tulis', 'setiani', 'humaidi', 'tutuko02'] },
    { k: 'tanean', t: 'Tanean', a: ['tanean', 'taneyan', 'tanian'], d: 'Halaman bersama di tengah kompleks; ruang pengikat yang menghubungkan semua massa. Pada analisis sintaksis ruang, tanean umumnya menjadi ruang paling terintegrasi.', r: ['sattar', 'tulis', 'santoso'] },
    { k: 'kobhung', t: 'Kobhung / langghar', a: ['kobhung', 'kobung', 'langghar', 'langgar'], d: 'Bangunan ibadah keluarga di ujung barat tanean, menghadap timur; dari sini seluruh halaman dapat diawasi. Juga pusat kegiatan laki-laki: menerima tamu, beristirahat, bekerja, dan mewariskan nilai agama. Dibangun berpanggung. Survei di Sampang mencatat langgar di ujung barat sebagai simbol arah Ka\'bah dan tempat menerima semua tamu laki-laki.', r: ['hasan', 'heng', 'sattar', 'tutuko02'] },
    { k: 'tongghuh', t: 'Tongghuh', a: ['tongghuh', 'tonghuh'], d: 'Rumah utama/induk keluarga, terletak paling barat dalam deret rumah (setelah kobhung). Rumah anak dibangun di sebelah timurnya.', r: ['tulis', 'sattar'] },
    { k: 'teras', t: 'Teras / emperan', a: ['teras', 'amper', 'emperan'], d: 'Ruang peralihan antara bagian dalam rumah dan tanean; bagian depan rumah tempat menerima tamu perempuan. Di Sampang disebut emperan: teras depan bertiang kayu yang berfungsi sebagai ruang tamu formal maupun nonformal. Di aplikasi dimodelkan sebagai ruang tersendiri di antara tanean dan rumah.', r: ['tulis', 'tutuko02'] },
    { k: 'roma', t: 'Roma', a: ['roma'], d: 'Istilah Madura untuk rumah tinggal, salah satu elemen dasar taneyan lanjhang.', r: ['maning', 'setiani'] },
    { k: 'dapor', t: 'Dapor', a: ['dapor', 'depor'], d: 'Dapur. Pada pola umum terletak di sisi selatan, berhadapan dengan rumah; letaknya tidak baku dan dapat menempel pada rumah.', r: ['hasan', 'tulis', 'maning'] },
    { k: 'kandhang', t: 'Kandhang', a: ['kandhang'], d: 'Kandang ternak (sapi atau kambing), biasanya di samping dapur di sisi selatan tanean.', r: ['hasan', 'maning'] },
    { k: 'pagar', t: 'Pagar alami', a: ['pagar alami', 'pagar hidup', 'pagar organik'], d: 'Pagar tanaman/organik yang membatasi kompleks tanean.', r: ['maning', 'setiani'] },
    { k: 'sembilan', t: 'Sembilan elemen kompleks', a: ['sembilan elemen'], d: 'Setiani dkk. mencatat sembilan elemen pada tiap kompleks: rumah (roma), kobhung/langgar, dapur (dapor), kandang, tanean, pagar alami, gudang, penampung air, dan kamar mandi luar.', r: ['setiani'] },
    { k: 'senior', t: 'Hierarki senioritas', a: ['hierarki senioritas', 'urutan senioritas', 'senioritas'], d: 'Hubungan antara urutan generasi, kedudukan anggota keluarga, dan posisi rumah. Pada pola umum, arah barat → timur menunjukkan urutan tua → muda; rumah induk di barat, rumah anak perempuan di timur rumah orang tua. Survei di Sampang mencatat rumah berderet barat→timur menghadap selatan menurut urutan kelahiran anak perempuan; jumlah rumah = jumlah anak perempuan ditambah rumah induk.', r: ['tulis', 'sattar', 'tutuko02'] },
    { k: 'bbgr', t: 'Bappa–babbhu–guru–rato', a: ['bappa–babbhu–guru–rato', 'bappa-babbhu-guru-rato'], d: 'Konsep hidup orang Madura tentang urutan hormat kepada bapak, ibu, guru (kiai), dan pemerintah (rato); dikaitkan dengan penempatan elemen taneyan lanjhang.', r: ['maning'] },
    { k: 'kompleks', t: 'Kompleks hunian kerabat', a: ['kompleks hunian kerabat'], d: 'Sekelompok rumah keluarga yang masih sekerabat dalam satu pekarangan; unit pengamatan Tanean Lanjhang. Kompleks dikelola orang tua lalu anak tertua; anak laki-laki yang menikah pindah ke tempat istrinya.', r: ['setiani'] },
    { k: 'kondisi', t: 'Kondisi organisasi ruang', a: ['kondisi organisasi ruang'], d: 'Isian catatan peneliti untuk kompleks: utuh (prinsip ruang masih lengkap), adaptif (prinsip bertahan dengan penyesuaian), atau terurai (prinsip tidak lagi terbaca). Bukan hasil hitungan aplikasi.', r: [] },
    { k: 'prinsip', t: 'Prinsip organisasi ruang', a: ['prinsip organisasi ruang', 'prinsip ruang'], d: 'Lima prinsip yang dicatat di lapangan: tanean, kobhung, teras sebagai ruang peralihan, pengelompokan rumah berdasarkan kekerabatan, dan hierarki senioritas. Masing-masing dinilai bertahan, berubah, atau hilang.', r: ['tulis', 'sattar', 'setiani'] },
    { k: 'kmluar', t: 'Kamar mandi luar', a: ['kamar mandi luar', 'KM/WC'], d: 'Tempat mandi dan buang air yang berdiri sendiri, biasanya di belakang rumah induk; salah satu dari sembilan elemen kompleks. Di Sampang tercatat berdinding anyaman bambu semipermanen.', r: ['setiani', 'tutuko02'] },
    { k: 'uksori', t: 'Uksorilokal–matrilokal', a: ['uksorilokal', 'matrilokal', 'uxori-matrilocal'], d: 'Pola menetap setelah menikah: anak perempuan yang menikah tetap tinggal di pekarangan orang tuanya, sedangkan anak laki-laki pindah ke pekarangan istri atau mertuanya. Karena itu orang tua membangun rumah bagi setiap anak perempuan.', r: ['tutuko02', 'setiani'] },
    { k: 'bale', t: 'Bale-bale', a: ['bale-bale', 'balai-balai'], d: 'Panggung duduk terbuka untuk berkumpul dan menerima tamu, berada di depan rumah induk atau di depan langgar; langgar kadang berfungsi ganda sebagai bale-bale.', r: ['tutuko02'] },
    { k: 'parseko', t: 'Parseko', a: ['parseko'], d: 'Istilah Madura untuk sesuatu yang sangat riskan secara etika, misalnya menerima tamu laki-laki bukan kerabat di ruang tamu rumah; tamu laki-laki diterima di langgar.', r: ['tutuko02'] },
    { k: 'taretan', t: 'Taretan dalem / semma / jau', a: ['taretan dalem', 'taretan semma', 'taretan jau', 'taretan'], d: 'Kategori kerabat Madura: taretan dalem (kerabat inti), taretan semma (kerabat dekat), taretan jau (kerabat jauh); di luar itu oreng lowar (orang luar). Kerabat karena pernikahan disebut taretan ereng.', r: ['tutuko02'] },
    { k: 'kiblat', t: 'Kiblat', a: ['kiblat'], d: 'Arah salat. Letak kobhung di ujung barat memungkinkannya menghadap kiblat tanpa terhalang rumah, dapur, atau kandang.', r: ['heng'] },
    { k: 'ss', t: 'Sintaksis ruang (space syntax)', a: ['sintaksis ruang', 'space syntax'], d: 'Teori dan metode membaca bangunan serta permukiman sebagai susunan ruang yang saling terhubung, untuk mengaitkan konfigurasi ruang dengan kehidupan sosial.', r: ['hillier', 'santoso', 'ramadhani'] },
    { k: 'graf', t: 'Graf akses', a: ['graf akses', 'access graph'], d: 'Diagram ruang sebagai simpul dan akses langsung (pintu, lorong, peralihan) sebagai garis. Dasar semua perhitungan kedalaman dan integrasi di aplikasi.', r: ['hillier'] },
    { k: 'jg', t: 'Justified graph', a: ['justified graph'], d: 'Graf akses yang disusun bertingkat: carrier (Luar) di bawah, setiap tingkat ke atas = satu langkah lebih dalam. Graf dalam dan bercabang menandakan kontrol akses yang kuat.', r: ['hillier'] },
    { k: 'carrier', t: 'Carrier (Luar)', a: ['carrier'], d: 'Ruang luar yang menjadi akar graf akses; titik awal penghitungan kedalaman.', r: ['hillier'] },
    { k: 'depth', t: 'Depth (kedalaman)', a: ['depth', 'kedalaman'], d: 'Jumlah langkah terpendek dari satu ruang ke ruang lain. Depth dari Luar menunjukkan privasi relatif: makin dalam, makin privat.', r: ['hillier'] },
    { k: 'td', t: 'Total depth (TD)', a: ['total depth', 'TD'], d: 'TD = Σ d: jumlah jarak langkah terpendek dari satu ruang ke semua ruang lain.', r: ['hillier'] },
    { k: 'md', t: 'Mean depth (MD)', a: ['mean depth', 'MD'], d: 'MD = TD / (k − 1): rerata jarak langkah ke semua ruang lain; k = jumlah simpul termasuk Luar.', r: ['hillier'] },
    { k: 'ra', t: 'Relative asymmetry (RA)', a: ['relative asymmetry', 'RA'], d: 'RA = 2(MD − 1) / (k − 2); bernilai 0 (paling terintegrasi) sampai 1 (paling tersegregasi).', r: ['hillier'] },
    { k: 'rra', t: 'Real relative asymmetry (RRA)', a: ['real relative asymmetry', 'RRA'], d: 'RRA = RA / Dₖ: RA yang dinormalisasi dengan nilai graf "berlian" berukuran sama, agar graf berbeda ukuran dapat dibandingkan.', r: ['hillier'] },
    { k: 'dk', t: 'Nilai Dₖ', a: ['Dk', 'Dₖ'], d: 'Dₖ = 2{k[log₂((k + 2)/3) − 1] + 1} / [(k − 1)(k − 2)]; RA graf "berlian" berukuran k, dipakai untuk menghitung RRA.', r: ['hillier'] },
    { k: 'integ', t: 'Integrasi', a: ['integrasi', 'terintegrasi', 'integration'], d: 'i = 1 / RRA. Makin besar nilainya, makin mudah ruang dicapai dari seluruh ruang lain. Lawannya: tersegregasi.', r: ['hillier', 'santoso'] },
    { k: 'segreg', t: 'Tersegregasi', a: ['tersegregasi'], d: 'Ruang yang sulit dicapai dari ruang lain (integrasi rendah, RRA tinggi); biasanya ruang privat.', r: ['hillier'] },
    { k: 'cv', t: 'Control value (CV)', a: ['control value', 'CV', 'control'], d: 'CV = Σ 1/c tetangga (c = jumlah koneksi tetangga). CV > 1 berarti ruang mengendalikan akses ke ruang-ruang tetangganya.', r: ['hillier'] },
    { k: 'ring', t: 'Cincin (ring)', a: ['cincin'], d: 'Jumlah rute alternatif dalam graf: garis − simpul + komponen. 0 = graf pohon (setiap ruang dicapai lewat satu rute).', r: ['hillier'] },
    { k: 'uji', t: 'Uji pola tatanan massa', a: ['uji pola'], d: 'Delapan indikator yang membandingkan denah dengan pola umum tanean dari literatur (kobhung di barat, rumah di utara, hierarki barat→timur, dapur/kandang di selatan, tanean paling terintegrasi). Skor bukan penilaian mutu permukiman.', r: ['tulis', 'hasan', 'heng', 'sattar', 'santoso'] },
    { k: 'variasi', t: 'Variasi dan perubahan pola', a: ['variasi'], d: 'Pola umum tidak selalu ditemukan utuh: perubahan pada kampung batik Tanjung Bumi dan adaptasi konfigurasi ruang pada permukiman migran Madura di Malang.', r: ['safeyah', 'asikin', 'setiani'] }
  ];
  var BY = {}; TERMS.forEach(function (t) { BY[t.k] = t; });
  var CASE = { 'KM/WC': 1, TD: 1, MD: 1, RA: 1, RRA: 1, CV: 1, Dk: 1, 'Dₖ': 1 };   // singkatan: cocokkan huruf besar persis
  var list = [];
  TERMS.forEach(function (t) { t.a.forEach(function (a) { list.push({ a: a, k: t.k }); }); });
  list.sort(function (x, y) { return y.a.length - x.a.length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var L = '[A-Za-zÀ-ÿ\\u00C0-\\u024F0-9_]';
  var RE = new RegExp('(^|[^A-Za-zÀ-ÿ0-9_])(' + list.map(function (o) { return esc(o.a); }).join('|') + ')(?![A-Za-zÀ-ÿ0-9_])', 'gi');
  var MAP = {}; list.forEach(function (o) { MAP[o.a.toLowerCase()] = o; });
  var SKIP = { A: 1, BUTTON: 1, SELECT: 1, OPTION: 1, INPUT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, SVG: 1, svg: 1, LABEL: 1 };
  var AREAS = ['#learn', '#tests', '#summary', '.steps', '#tbl thead', '#legend', '#templateDesc'];

  function wrapNode(tn) {
    var s = tn.nodeValue; if (!s || !/\S/.test(s)) return;
    RE.lastIndex = 0; if (!RE.test(s)) return; RE.lastIndex = 0;
    var frag = document.createDocumentFragment(), last = 0, m, any = false;
    while ((m = RE.exec(s))) {
      var word = m[2], o = MAP[word.toLowerCase()];
      if (!o) continue;
      if (CASE[o.a] && word !== o.a) continue;                 // "td" bukan "TD"
      var start = m.index + m[1].length;
      frag.appendChild(document.createTextNode(s.slice(last, start)));
      var sp = document.createElement('span'); sp.className = 'term'; sp.setAttribute('data-term', o.k); sp.setAttribute('tabindex', '0'); sp.setAttribute('role', 'button'); sp.textContent = word;
      frag.appendChild(sp); last = start + word.length; any = true;
    }
    if (!any) return;
    frag.appendChild(document.createTextNode(s.slice(last)));
    tn.parentNode.replaceChild(frag, tn);
  }
  function scan(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      for (var p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) {
        if (SKIP[p.nodeName] || (p.classList && (p.classList.contains('term') || p.classList.contains('refs') || p.classList.contains('cite') || p.classList.contains('noterm')))) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    } });
    var nodes = [], n; while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(wrapNode);
  }


  /* foto contoh: strip kecil di balon + lightbox */
  function photosFor(k) { return (window.TL_PHOTOS || []).filter(function (p) { return p.terms.indexOf(k) >= 0; }); }
  function photoStrip(k) {
    var ph = photosFor(k).slice(0, 3); if (!ph.length) return '';
    return '<div class="tp-ph">' + ph.map(function (p) { return '<img src="' + p.f + '" alt="' + p.cap.replace(/"/g, '&quot;') + '" data-photo="' + p.id + '" loading="lazy">'; }).join('') + '</div><small class="tp-cr">Foto contoh: ' + (photosFor(k).length) + ' foto · klik untuk memperbesar</small>';
  }
  var lb = null;
  function lightbox(id) {
    var all = window.TL_PHOTOS || [], i = all.findIndex(function (p) { return p.id === id; }); if (i < 0) return;
    if (!lb) { lb = document.createElement('div'); lb.className = 'lightbox'; document.body.appendChild(lb);
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-x')) { lb.hidden = true; } });
    }
    function show(j) {
      i = (j + all.length) % all.length; var p = all[i];
      lb.innerHTML = '<figure><img src="' + p.f + '" alt=""><figcaption><b>' + p.cap + '</b><br>' + p.lok + ' · ' + (window.TL_PHOTO_CREDIT || '') + '</figcaption></figure><button class="lb-x" aria-label="Tutup">×</button><button class="lb-p" aria-label="Sebelumnya">‹</button><button class="lb-n" aria-label="Berikutnya">›</button>';
      lb.querySelector('.lb-p').onclick = function (e) { e.stopPropagation(); show(i - 1); };
      lb.querySelector('.lb-n').onclick = function (e) { e.stopPropagation(); show(i + 1); };
    }
    show(i); lb.hidden = false;
  }
  document.addEventListener('keydown', function (e) { if (lb && !lb.hidden) { if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowRight') lb.querySelector('.lb-n').click(); if (e.key === 'ArrowLeft') lb.querySelector('.lb-p').click(); } });
  function renderGallery() {
    var g = document.getElementById('gallery'); if (!g || g.childElementCount) return;
    g.innerHTML = (window.TL_PHOTOS || []).map(function (p) { return '<figure class="gph"><img src="' + p.f + '" alt="' + p.cap.replace(/"/g, '&quot;') + '" data-photo="' + p.id + '" loading="lazy"><figcaption class="noterm">' + p.cap + ' <em>(' + p.lok + ')</em></figcaption></figure>'; }).join('');
  }
  /* balon */
  var pop = null, cur = null;
  function close() { if (pop) { pop.remove(); pop = null; } if (cur) { cur.classList.remove('on'); cur = null; } }
  function open(el) {
    var t = BY[el.getAttribute('data-term')]; if (!t) return;
    if (cur === el) { close(); return; }
    close(); cur = el; el.classList.add('on');
    pop = document.createElement('div'); pop.className = 'term-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', t.t);
    var refs = t.r.map(function (k) { var r = REFS[k], txt = r.c.replace(/&/g, '&amp;').replace(/</g, '&lt;'); return '<li>' + (r.u ? '<a href="' + r.u + '" target="_blank" rel="noopener">' + txt + '</a>' : txt) + '</li>'; }).join('');
    pop.innerHTML = '<button class="tp-x" aria-label="Tutup">×</button><b>' + t.t + '</b>' +
      (t.a.length > 1 ? '<small class="tp-aka">juga: ' + t.a.filter(function (a) { return a.toLowerCase() !== t.t.toLowerCase(); }).slice(0, 4).join(', ') + '</small>' : '') +
      '<p>' + t.d + '</p>' + photoStrip(t.k) + (refs ? '<div class="tp-h">Rujukan</div><ol>' + refs + '</ol>' : '<p class="tp-n">Istilah aplikasi (catatan peneliti), tanpa rujukan khusus.</p>');
    document.body.appendChild(pop);
    var r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(vw - pw - 8, r.left + r.width / 2 - pw / 2)), top = r.bottom + 10, below = true;
    if (top + ph > vh - 8) { if (r.top - ph - 10 > 8) { top = r.top - ph - 10; below = false; } else { top = Math.max(8, vh - ph - 8); pop.classList.add('side'); } }
    pop.style.left = (left + window.scrollX) + 'px'; pop.style.top = (top + window.scrollY) + 'px';
    pop.classList.add(below ? 'below' : 'above');
    pop.style.setProperty('--ax', Math.max(14, Math.min(pw - 14, r.left + r.width / 2 - left)) + 'px');
    pop.querySelector('.tp-x').onclick = close;
  }
  document.addEventListener('click', function (e) {
    var ph = e.target.closest && e.target.closest('[data-photo]');
    if (ph) { e.preventDefault(); e.stopPropagation(); lightbox(ph.getAttribute('data-photo')); return; }
    if (lb && !lb.hidden && lb.contains(e.target)) return;
    var t = e.target.closest && e.target.closest('.term');
    if (t) { e.preventDefault(); e.stopPropagation(); open(t); return; }
    if (pop && !pop.contains(e.target)) close();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('term')) { e.preventDefault(); open(e.target); }
  });
  window.addEventListener('resize', close);

  function scanAll() { AREAS.forEach(function (sel) { Array.prototype.forEach.call(document.querySelectorAll(sel), scan); }); }
  var pending = false;
  var mo = new MutationObserver(function () { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; mo.disconnect(); scanAll(); observe(); }); });
  function observe() { AREAS.forEach(function (sel) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (n) { mo.observe(n, { childList: true, subtree: true }); }); }); var tb = document.getElementById('tbl'); if (tb) mo.observe(tb, { childList: true }); }
  function init() { renderGallery(); scanAll(); observe(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.TaneanGlossary = { TERMS: TERMS, REFS: REFS, scan: scanAll, lightbox: lightbox };
})();
