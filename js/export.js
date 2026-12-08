/* Tanean Lanjhang Depth Calculation — ekspor laporan ke DOCX, XLSX, PDF
 * Pustaka dimuat dari folder vendor/ hanya saat dibutuhkan.
 * Dibuat oleh Pindo Tutuko
 */
(function () {
  'use strict';
  var loaded = {};
  function load(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete loaded[src]; no(new Error('Gagal memuat ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  var COLS = [['ruang', 'Ruang'], ['fungsi', 'Fungsi'], ['luas', 'Luas (m²)'], ['hadap', 'Hadap'], ['urutan', 'Urutan'], ['koneksi', 'Koneksi'], ['depth', 'Depth'], ['td', 'TD'], ['md', 'MD'], ['ra', 'RA'], ['rra', 'RRA'], ['integrasi', 'Integrasi'], ['cv', 'CV']];
  var NOTE_METODE = 'Rumus mengikuti Hillier & Hanson (1984): TD = Σ d; MD = TD/(k−1); RA = 2(MD−1)/(k−2); RRA = RA/Dk; integrasi = 1/RRA; CV = Σ 1/c tetangga. k = simpul terjangkau termasuk Luar (carrier).';
  function fmt(v, d) { return v === '' || v == null ? '–' : (typeof v === 'number' ? (d == null ? String(v) : v.toFixed(d)) : String(v)); }
  function tanggal(d) { return d.getDate() + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][d.getMonth()] + ' ' + d.getFullYear(); }
  function infoRows(R) {
    return [['Proyek', R.name], ['Lokasi / keterangan', R.address || '–'], ['Kondisi organisasi ruang', R.kondisi || '–'], ['Arah utara', R.north + '°'],
      ['Jumlah ruang', R.stats.ruang], ['k (simpul terjangkau, termasuk Luar)', R.stats.k], ['Dk', fmt(R.stats.D, 4)], ['Garis akses', R.stats.garis], ['Cincin', R.stats.cincin],
      ['Depth maksimum', R.stats.maxDepth], ['Rerata depth ruang', fmt(R.stats.meanDepth, 2)], ['Rerata integrasi ruang', fmt(R.stats.meanInteg, 3)],
      ['Kesesuaian uji pola', Math.round(R.score * 100) + '%'], ['Tanggal', tanggal(R.date)], ['Aplikasi', R.app + ' v' + R.version]];
  }
  function busy(on, msg) { var A = window.TaneanApp; if (on) A.toast(msg || 'Menyiapkan berkas…'); }

  /* ---------------- EXCEL ---------------- */
  function toXlsx() {
    var A = window.TaneanApp;
    busy(true, 'Menyiapkan Excel…');
    return load('vendor/xlsx.full.min.js').then(function () {
      var R = A.reportData(), wb = XLSX.utils.book_new();
      var info = [['Laporan ' + R.app], [R.author], []].concat(infoRows(R)).concat([[], ['Catatan lapangan: prinsip organisasi ruang', 'Status']]).concat(R.prinsip).concat([[], ['Tafsiran otomatis']]).concat(R.summary.map(function (s) { return [s]; })).concat([[], [NOTE_METODE]]);
      var ws1 = XLSX.utils.aoa_to_sheet(info); ws1['!cols'] = [{ wch: 42 }, { wch: 48 }];
      XLSX.utils.book_append_sheet(wb, ws1, 'Ringkasan');
      var ws2 = XLSX.utils.aoa_to_sheet([COLS.map(function (c) { return c[1]; })].concat(R.rows.map(function (r) { return COLS.map(function (c) { return r[c[0]]; }); })));
      ws2['!cols'] = COLS.map(function (c, i) { return { wch: i < 2 ? 30 : 10 }; });
      XLSX.utils.book_append_sheet(wb, ws2, 'Analisis ruang');
      var ws3 = XLSX.utils.aoa_to_sheet([['Status', 'Indikator', 'Rincian', 'Sumber']].concat(R.tests.map(function (t) { return [t.status, t.judul, t.rincian, t.sumber]; })));
      ws3['!cols'] = [{ wch: 18 }, { wch: 50 }, { wch: 60 }, { wch: 34 }];
      XLSX.utils.book_append_sheet(wb, ws3, 'Uji pola');
      var ws4 = XLSX.utils.aoa_to_sheet([['Dari', 'Ke']].concat(R.links)); ws4['!cols'] = [{ wch: 32 }, { wch: 32 }];
      XLSX.utils.book_append_sheet(wb, ws4, 'Akses (graf)');
      var ws5 = XLSX.utils.aoa_to_sheet([['Ruang', 'Fungsi', 'x (m)', 'y (m)', 'Lebar (m)', 'Panjang (m)', 'Hadap', 'Urutan senioritas']].concat(R.geom.map(function (g) { return [g.ruang, g.fungsi, g.x, g.y, g.lebar, g.panjang, g.hadap, g.urutan]; })));
      ws5['!cols'] = [{ wch: 30 }, { wch: 30 }, { wch: 8 }, { wch: 8 }, { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 16 }];
      XLSX.utils.book_append_sheet(wb, ws5, 'Geometri ruang');
      wb.Props = { Title: 'Laporan ' + R.name, Author: 'Pindo Tutuko', Comments: R.author, Company: 'pindotutuko.id' };
      var out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      A.download(A.fileBase() + '-laporan.xlsx', new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    });
  }

  /* ---------------- PDF ---------------- */
  // font bawaan jsPDF (Helvetica, WinAnsi) tidak memuat beberapa simbol: ganti dengan padanan ASCII
  function ps(v) { return typeof v !== 'string' ? v : v.replace(/→/g, '->').replace(/←/g, '<-').replace(/Σ/g, 'jumlah ').replace(/−/g, '-').replace(/ₖ/g, 'k').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/×/g, 'x').replace(/₂/g, '2').replace(/[‘’]/g, "'").replace(/[^\x00-\xFF–—…•²°]/g, ''); }
  function psRows(rows) { return rows.map(function (r) { return r.map(function (c) { return ps(typeof c === 'number' ? String(c) : c); }); }); }
  function toPdf() {
    var A = window.TaneanApp;
    busy(true, 'Menyiapkan PDF…');
    return load('vendor/jspdf.umd.min.js').then(function () { return load('vendor/jspdf.plugin.autotable.min.js'); })
      .then(function () { return Promise.all([A.planImage(), A.graphImage()]); })
      .then(function (imgs) {
        var R = A.reportData(), J = window.jspdf.jsPDF, doc = new J({ unit: 'mm', format: 'a4' });
        var W = 210, M = 15, y = 18;
        doc.setProperties({ title: 'Laporan ' + R.name, author: 'Pindo Tutuko', subject: R.author, creator: R.app + ' v' + R.version });
        function footer() {
          var n = doc.getNumberOfPages();
          for (var i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(110); doc.text(ps(R.app + ' v' + R.version + ' · ' + R.author + ' · pindotutuko.id'), M, 289); doc.text(String(i) + '/' + n, W - M, 289, { align: 'right' }); }
        }
        doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(23, 32, 51); doc.text('Laporan Analisis Tanean Lanjhang', M, y); y += 7;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text(ps(R.name), M, y); y += 4;
        doc.autoTable({ startY: y + 2, theme: 'plain', styles: { fontSize: 9, cellPadding: 1.2 }, columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70 } }, body: psRows(infoRows(R)), margin: { left: M, right: M } });
        y = doc.lastAutoTable.finalY + 4;
        if (imgs[0]) { var iw = W - 2 * M, ih = iw * imgs[0].h / imgs[0].w; if (ih > 120) { ih = 120; iw = ih * imgs[0].w / imgs[0].h; } if (y + ih > 275) { doc.addPage(); y = 18; } doc.addImage(imgs[0].url, 'PNG', M, y, iw, ih); y += ih + 3; doc.setFontSize(8); doc.setTextColor(110); doc.text(ps('Gambar 1. Denah ' + R.name), M, y); y += 6; }
        doc.setTextColor(23, 32, 51); doc.setFontSize(11); doc.setFont('helvetica', 'bold');
        if (y > 250) { doc.addPage(); y = 18; }
        doc.text('Tafsiran otomatis', M, y); y += 2;
        doc.autoTable({ startY: y + 1, theme: 'plain', styles: { fontSize: 9, cellPadding: 1 }, body: R.summary.map(function (s) { return [ps('• ' + s)]; }), margin: { left: M, right: M } });
        doc.addPage(); y = 18;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('Tabel ukuran sintaksis ruang', M, y);
        doc.autoTable({ startY: y + 3, head: [COLS.map(function (c) { return c[1]; })], body: psRows(R.rows.map(function (r) { return COLS.map(function (c) { return fmt(r[c[0]]); }); })), styles: { fontSize: 7, cellPadding: 1 }, headStyles: { fillColor: [23, 32, 51] }, columnStyles: { 0: { cellWidth: 34 }, 1: { cellWidth: 26 } }, margin: { left: M - 5, right: M - 5 } });
        y = doc.lastAutoTable.finalY + 3; doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(90); doc.text(doc.splitTextToSize(ps(NOTE_METODE), W - 2 * M), M, y);
        doc.addPage(); y = 18; doc.setTextColor(23, 32, 51);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('Uji pola tatanan massa (' + Math.round(R.score * 100) + '% sesuai pola umum)', M, y);
        doc.autoTable({ startY: y + 3, head: [['Status', 'Indikator', 'Rincian', 'Sumber']], body: psRows(R.tests.map(function (t) { return [t.status, t.judul, t.rincian, t.sumber]; })), styles: { fontSize: 8, cellPadding: 1.3 }, headStyles: { fillColor: [23, 32, 51] }, columnStyles: { 0: { cellWidth: 24 }, 1: { cellWidth: 48 }, 3: { cellWidth: 34 } }, margin: { left: M, right: M } });
        y = doc.lastAutoTable.finalY + 6;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('Catatan lapangan: prinsip organisasi ruang', M, y);
        doc.autoTable({ startY: y + 3, head: [['Prinsip', 'Status']], body: psRows(R.prinsip), styles: { fontSize: 9 }, headStyles: { fillColor: [155, 75, 51] }, margin: { left: M, right: M } });
        y = doc.lastAutoTable.finalY + 6;
        if (imgs[1]) { var gw = W - 2 * M, gh = gw * imgs[1].h / imgs[1].w; if (gh > 150) { gh = 150; gw = gh * imgs[1].w / imgs[1].h; } if (y + gh > 275) { doc.addPage(); y = 18; } doc.addImage(imgs[1].url, 'PNG', M, y, gw, gh); y += gh + 3; doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(110); doc.text('Gambar 2. Justified graph (akar = Luar)', M, y); }
        footer();
        A.download(A.fileBase() + '-laporan.pdf', doc.output('blob'));
      });
  }

  /* ---------------- DOCX (WordprocessingML via JSZip) ---------------- */
  function x(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function para(t, o) {
    o = o || {}; var rp = (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/>' : '') + (o.color ? '<w:color w:val="' + o.color + '"/>' : '');
    var pp = (o.style ? '<w:pStyle w:val="' + o.style + '"/>' : '') + (o.center ? '<w:jc w:val="center"/>' : '') + '<w:spacing w:after="' + (o.after == null ? 120 : o.after) + '"/>';
    return '<w:p><w:pPr>' + pp + '</w:pPr><w:r>' + (rp ? '<w:rPr>' + rp + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + x(t) + '</w:t></w:r></w:p>';
  }
  function table(head, rows, widths, sz) {
    sz = sz || 18;
    function cell(t, w, hd) { return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (hd ? '<w:shd w:val="clear" w:color="auto" w:fill="172033"/>' : '') + '</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr>' + (hd ? '<w:b/><w:color w:val="FFFFFF"/>' : '') + '<w:sz w:val="' + sz + '"/></w:rPr><w:t xml:space="preserve">' + x(t) + '</w:t></w:r></w:p></w:tc>'; }
    var grid = widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('');
    var b = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (k) { return '<w:' + k + ' w:val="single" w:sz="4" w:space="0" w:color="CFD4DC"/>'; }).join('') + '</w:tblBorders>';
    var out = '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>' + b + '<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>' + grid + '</w:tblGrid>';
    if (head) out += '<w:tr><w:trPr><w:tblHeader/></w:trPr>' + head.map(function (h, i) { return cell(h, widths[i], true); }).join('') + '</w:tr>';
    rows.forEach(function (r) { out += '<w:tr>' + r.map(function (c, i) { return cell(c, widths[i], false); }).join('') + '</w:tr>'; });
    return out + '</w:tbl>' + para('', { after: 80 });
  }
  function image(rid, wPx, hPx, maxCm, id, name) {
    var cm = 360000, w = Math.round(maxCm * cm), h = Math.round(w * hPx / wPx);
    if (h > 14 * cm) { h = 14 * cm; w = Math.round(h * wPx / hPx); }
    return '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + w + '" cy="' + h + '"/><wp:docPr id="' + id + '" name="' + name + '"/>' +
      '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:nvPicPr><pic:cNvPr id="' + id + '" name="' + name + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }
  function toDocx() {
    var A = window.TaneanApp;
    busy(true, 'Menyiapkan DOCX…');
    return load('vendor/jszip.min.js').then(function () { return Promise.all([A.planImage(), A.graphImage()]); }).then(function (imgs) {
      var R = A.reportData(), b = '';
      b += para('Laporan Analisis Tanean Lanjhang', { style: 'Title' });
      b += para(R.name, { sz: 28, b: true });
      b += para(R.author + ' · ' + R.app + ' v' + R.version, { i: true, color: '5D6779' });
      b += para('Identitas dan ringkasan', { style: 'Heading1' });
      b += table(null, infoRows(R).map(function (r) { return [r[0], String(r[1])]; }), [3600, 5400], 20);
      if (imgs[0]) { b += image('rIdImg1', imgs[0].w, imgs[0].h, 16, 1, 'Denah'); b += para('Gambar 1. Denah ' + R.name, { i: true, center: true, sz: 18, color: '5D6779' }); }
      b += para('Tafsiran otomatis', { style: 'Heading1' });
      R.summary.forEach(function (s) { b += para('• ' + s); });
      b += para('Ukuran sintaksis ruang', { style: 'Heading1' });
      b += table(COLS.map(function (c) { return c[1]; }), R.rows.map(function (r) { return COLS.map(function (c) { return fmt(r[c[0]]); }); }), [1500, 1300, 600, 550, 550, 600, 500, 450, 550, 550, 550, 650, 550], 14);
      b += para(NOTE_METODE, { i: true, sz: 16, color: '5D6779' });
      b += para('Uji pola tatanan massa (' + Math.round(R.score * 100) + '% sesuai pola umum)', { style: 'Heading1' });
      b += table(['Status', 'Indikator', 'Rincian', 'Sumber'], R.tests.map(function (t) { return [t.status, t.judul, t.rincian, t.sumber]; }), [1300, 2600, 3300, 1800], 16);
      b += para('Catatan lapangan: prinsip organisasi ruang', { style: 'Heading1' });
      b += table(['Prinsip', 'Status'], R.prinsip, [6000, 3000], 18);
      if (imgs[1]) { b += para('Justified graph', { style: 'Heading1' }); b += image('rIdImg2', imgs[1].w, imgs[1].h, 16, 2, 'JustifiedGraph'); b += para('Gambar 2. Justified graph (akar = Luar)', { i: true, center: true, sz: 18, color: '5D6779' }); }
      b += para('Dibuat oleh Pindo Tutuko · pindotutuko.id', { i: true, center: true, sz: 16, color: '5D6779' });
      var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>' + b +
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
      var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault></w:docDefaults>' +
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
        '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="160"/></w:pPr><w:rPr><w:b/><w:color w:val="172033"/><w:sz w:val="40"/></w:rPr></w:style>' +
        '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="9B4B33"/><w:sz w:val="28"/></w:rPr></w:style></w:styles>';
      var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
        (imgs[0] ? '<Relationship Id="rIdImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/denah.png"/>' : '') +
        (imgs[1] ? '<Relationship Id="rIdImg2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/graph.png"/>' : '') + '</Relationships>';
      var core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + x('Laporan ' + R.name) + '</dc:title><dc:creator>Pindo Tutuko</dc:creator><dc:description>Dibuat oleh Pindo Tutuko</dc:description><dcterms:created xsi:type="dcterms:W3CDTF">' + new Date().toISOString().replace(/\.\d+Z$/, 'Z') + '</dcterms:created></cp:coreProperties>';
      var z = new JSZip();
      z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>');
      z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>');
      z.file('word/document.xml', docXml); z.file('word/styles.xml', styles); z.file('word/_rels/document.xml.rels', rels); z.file('docProps/core.xml', core);
      if (imgs[0]) z.file('word/media/denah.png', imgs[0].url.split(',')[1], { base64: true });
      if (imgs[1]) z.file('word/media/graph.png', imgs[1].url.split(',')[1], { base64: true });
      return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }).then(function (blob) { A.download(A.fileBase() + '-laporan.docx', blob); });
    });
  }

  function wrap(fn) { return function () { fn().then(function () { window.TaneanApp.toast('Berkas siap diunduh.'); }).catch(function (e) { window.TaneanApp.toast('Ekspor gagal: ' + e.message); }); }; }
  window.TaneanExport = { docx: toDocx, xlsx: toXlsx, pdf: toPdf };
  document.addEventListener('DOMContentLoaded', function () {
    var b;
    if ((b = document.getElementById('expDOCX'))) b.onclick = wrap(toDocx);
    if ((b = document.getElementById('expXLSX'))) b.onclick = wrap(toXlsx);
    if ((b = document.getElementById('expPDF'))) b.onclick = wrap(toPdf);
  });
})();
