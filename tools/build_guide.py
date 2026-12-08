# Buku Panduan Akademik — Tanean Lanjhang Depth Calculation
# Dibuat oleh Pindo Tutuko
import json, sys, math
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle,
                                Image, PageBreak, KeepTogether, NextPageTemplate)
from reportlab.platypus.tableofcontents import TableOfContents

F = '/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('Serif', F + 'DejaVuSerif.ttf'))
pdfmetrics.registerFont(TTFont('Serif-B', F + 'DejaVuSerif-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Serif-I', F + 'DejaVuSerif-Italic.ttf'))
pdfmetrics.registerFont(TTFont('Serif-BI', F + 'DejaVuSerif-BoldItalic.ttf'))
pdfmetrics.registerFont(TTFont('Sans', F + 'DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('Sans-B', F + 'DejaVuSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Mono', F + 'DejaVuSansMono.ttf'))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily('Serif', normal='Serif', bold='Serif-B', italic='Serif-I', boldItalic='Serif-BI')

LANG = sys.argv[1] if len(sys.argv) > 1 else 'id'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'panduan.pdf'
D = json.load(open('/home/claude/guide/data.json'))
IMG = '/home/claude/guide/img/'
INK = colors.HexColor('#172033'); ACC = colors.HexColor('#9b4b33'); MUT = colors.HexColor('#5d6779')
VER = '1.7'

import re as _re
def FX(t):
    return _re.sub('([✓✕⇄▭⊕])', r'<font name="Sans">\1</font>', str(t))
def T(id_, en): return id_ if LANG == 'id' else en

st = {
 'body': ParagraphStyle('body', fontName='Serif', fontSize=10.5, leading=15.5, alignment=TA_JUSTIFY, spaceAfter=7),
 'h1': ParagraphStyle('h1', fontName='Sans-B', fontSize=17, leading=22, textColor=INK, spaceBefore=4, spaceAfter=12),
 'h2': ParagraphStyle('h2', fontName='Sans-B', fontSize=12.5, leading=16, textColor=ACC, spaceBefore=10, spaceAfter=6),
 'h3': ParagraphStyle('h3', fontName='Sans-B', fontSize=10.5, leading=14, textColor=INK, spaceBefore=6, spaceAfter=4),
 'cap': ParagraphStyle('cap', fontName='Serif-I', fontSize=9, leading=12, textColor=MUT, alignment=TA_CENTER, spaceAfter=10),
 'cell': ParagraphStyle('cell', fontName='Serif', fontSize=8.8, leading=11.5),
 'cellb': ParagraphStyle('cellb', fontName='Sans-B', fontSize=8.6, leading=11, textColor=colors.white),
 'eq': ParagraphStyle('eq', fontName='Serif-I', fontSize=11, leading=16, alignment=TA_CENTER, spaceBefore=4, spaceAfter=8),
 'ref': ParagraphStyle('ref', fontName='Serif', fontSize=9.6, leading=13.5, leftIndent=18, firstLineIndent=-18, spaceAfter=5, alignment=TA_LEFT),
 'bullet': ParagraphStyle('bullet', fontName='Serif', fontSize=10.5, leading=15, leftIndent=16, bulletIndent=4, spaceAfter=3, alignment=TA_JUSTIFY),
 'note': ParagraphStyle('note', fontName='Serif', fontSize=9.6, leading=13.5, backColor=colors.HexColor('#fff8e6'), borderColor=colors.HexColor('#f3dca0'), borderWidth=0.6, borderPadding=7, spaceBefore=6, spaceAfter=12, alignment=TA_JUSTIFY),
 'mono': ParagraphStyle('mono', fontName='Mono', fontSize=8.3, leading=11, backColor=colors.HexColor('#f4f5f7'), borderPadding=6, spaceAfter=8),
 'toc1': ParagraphStyle('toc1', fontName='Sans-B', fontSize=10.5, leading=16, leftIndent=0),
 'toc2': ParagraphStyle('toc2', fontName='Serif', fontSize=10, leading=14, leftIndent=16),
}

class Doc(BaseDocTemplate):
    def afterFlowable(self, f):
        if isinstance(f, Paragraph) and f.style.name in ('h1', 'h2'):
            lvl = 0 if f.style.name == 'h1' else 1
            txt = f.getPlainText()
            key = 'k%d' % id(f)
            self.canv.bookmarkPage(key); self.canv.addOutlineEntry(txt, key, lvl)
            self.notify('TOCEntry', (lvl, txt, self.page, key))

def on_page(c, d):
    c.saveState()
    c.setFont('Sans', 8); c.setFillColor(MUT)
    c.drawString(2.2 * cm, 1.3 * cm, T('Buku Panduan Akademik · Tanean Lanjhang Depth Calculation v', 'Academic Guidebook · Tanean Lanjhang Depth Calculation v') + VER)
    c.drawRightString(A4[0] - 2.2 * cm, 1.3 * cm, str(d.page))
    c.drawString(2.2 * cm, A4[1] - 1.3 * cm, T('Dibuat oleh Pindo Tutuko · pindotutuko.id', 'Created by Pindo Tutuko · pindotutuko.id'))
    c.setStrokeColor(colors.HexColor('#dfe3ea')); c.line(2.2 * cm, A4[1] - 1.45 * cm, A4[0] - 2.2 * cm, A4[1] - 1.45 * cm)
    c.restoreState()

def on_cover(c, d):
    W, H = A4
    c.saveState()
    c.setFillColor(INK); c.rect(0, 0, W, H, fill=1, stroke=0)
    # skema tanean
    ox, oy, s = 3 * cm, 11.2 * cm, 0.36 * cm
    def box(x, y, w, h, col, dash=False):
        c.setFillColor(colors.HexColor(col)); c.setStrokeColor(colors.HexColor('#0b1020'))
        c.rect(ox + x * s, oy + (24 - y - h) * s, w * s, h * s, fill=1, stroke=1)
    box(6, 8, 36, 8, '#ead9a8'); box(0, 9, 5, 6, '#8fbf9a'); box(42, 10.5, 4, 3, '#d9d3c7')
    for i in range(4):
        x = 8 + i * 8.5; box(x, 0, 7, 5.5, '#d39a78'); box(x, 5.5, 7, 2.5, '#f0c6a6')
    for x, w, col in ((8, 6, '#bdb6aa'), (14.5, 5.5, '#aaa77f'), (22, 6, '#bdb6aa'), (28.5, 5.5, '#aaa77f'), (36, 3, '#9fc8d8')):
        box(x, 16.5, w, 4.5 if w > 3 else 3, col)
    c.setFillColor(colors.HexColor('#f2c14e')); c.setFont('Sans-B', 11)
    c.drawString(3 * cm, H - 4 * cm, T('BUKU PANDUAN AKADEMIK', 'ACADEMIC GUIDEBOOK'))
    c.setFillColor(colors.white); c.setFont('Sans-B', 30)
    c.drawString(3 * cm, H - 5.6 * cm, 'Tanean Lanjhang')
    c.drawString(3 * cm, H - 6.9 * cm, 'Depth Calculation')
    c.setFont('Serif', 12.5); c.setFillColor(colors.HexColor('#cfd6e4'))
    c.drawString(3 * cm, H - 8.1 * cm, T('Pola tatanan massa dan kedalaman ruang', 'Building-mass arrangement and spatial depth'))
    c.drawString(3 * cm, H - 8.75 * cm, T('permukiman tradisional Madura', 'of the traditional Madurese settlement'))
    c.setFont('Sans-B', 13); c.setFillColor(colors.white)
    c.drawString(3 * cm, 7.2 * cm, 'Prof. Pindo Tutuko, ST., MT., PhD., PgDip.')
    c.setFont('Serif', 10.5); c.setFillColor(colors.HexColor('#cfd6e4'))
    c.drawString(3 * cm, 6.5 * cm, T('Laboratorium Kota dan Permukiman · Universitas Merdeka Malang', 'Urban and Settlement Laboratory · Universitas Merdeka Malang'))
    c.drawString(3 * cm, 5.9 * cm, T('Versi aplikasi ', 'App version ') + VER + T(' · Desember 2026', ' · December 2026'))
    c.drawString(3 * cm, 2.4 * cm, 'pindotutuko.id')
    c.restoreState()

doc = Doc(OUT, pagesize=A4, leftMargin=2.4 * cm, rightMargin=2.4 * cm, topMargin=2.2 * cm, bottomMargin=2.2 * cm,
          title=T('Buku Panduan Akademik — Tanean Lanjhang Depth Calculation', 'Academic Guidebook — Tanean Lanjhang Depth Calculation'),
          author='Pindo Tutuko', subject=T('Dibuat oleh Pindo Tutuko', 'Created by Pindo Tutuko'), creator='Dibuat oleh Pindo Tutuko')
fr = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='f')
doc.addPageTemplates([PageTemplate('cover', [Frame(0, 0, A4[0], A4[1])], onPage=on_cover), PageTemplate('main', [fr], onPage=on_page)])

S = []
def P(t, s='body'):
    if s == 'h1' and S and not isinstance(S[-1], PageBreak): S.append(PageBreak())
    S.append(Paragraph(FX(t), st[s]))
def B(items):
    for it in items: S.append(Paragraph(it, st['bullet'], bulletText='•'))
def fig(path, w_cm, cap):
    im = Image(path); r = im.imageHeight / im.imageWidth; im.drawWidth = w_cm * cm; im.drawHeight = w_cm * cm * r
    if im.drawHeight > 14 * cm: im.drawHeight = 14 * cm; im.drawWidth = 14 * cm / r
    S.append(KeepTogether([im, Spacer(1, 4), Paragraph(cap, st['cap'])]))
def table(rows, widths, head=True, fs=None):
    data = [[Paragraph(FX(c), st['cellb'] if (head and i == 0) else st['cell']) for c in r] for i, r in enumerate(rows)]
    t = Table(data, colWidths=[w * cm for w in widths], repeatRows=1 if head else 0)
    sty = [('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#cfd4dc')), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
           ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 3)]
    if head: sty += [('BACKGROUND', (0, 0), (-1, 0), INK)]
    sty += [('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f6f7f9')])]
    t.setStyle(TableStyle(sty)); S.append(t); S.append(Spacer(1, 8))

# ---------------- Sampul ----------------
S.append(NextPageTemplate('main')); S.append(PageBreak())

# ---------------- Disklamer ----------------
P(T('Disklamer dan Hak Cipta', 'Disclaimer and Copyright'), 'h1')
P(T('Buku ini adalah panduan akademik untuk aplikasi web <b>Tanean Lanjhang Depth Calculation</b> versi ' + VER + ' yang tersedia di pindotutuko.id. Aplikasi dan buku ini disusun sebagai alat bantu belajar dan analisis. Hasil perhitungan sepenuhnya bergantung pada data denah dan akses yang dimasukkan pengguna; aplikasi tidak menggantikan survei lapangan, wawancara, maupun penilaian ahli.',
    'This book is the academic guide to the web application <b>Tanean Lanjhang Depth Calculation</b> version ' + VER + ', available at pindotutuko.id. The app and this book are learning and analysis aids. Results depend entirely on the plan and access data entered by the user; the app does not replace fieldwork, interviews or expert judgement.'))
P(T('Kaidah tatanan massa Tanean Lanjhang yang dipakai dalam uji pola diringkas dari literatur yang dikutip. Permukiman nyata dapat berbeda menurut wilayah, lahan, sistem waris, ekonomi, dan perubahan zaman. Skor uji pola tidak menilai baik–buruknya sebuah permukiman.',
    'The Tanean Lanjhang arrangement rules used in the pattern test are summarised from the cited literature. Real settlements vary by region, land, inheritance, economy and change over time. The pattern score does not judge whether a settlement is good or bad.'))
P(T('Hak cipta aplikasi dan buku © 2026 Pindo Tutuko. Buku boleh dipakai untuk pendidikan dan penelitian dengan mencantumkan sumber. Dilarang memperjualbelikan, mengubah, atau mendistribusikan ulang aplikasi tanpa izin tertulis. Ketentuan lengkap: https://pindotutuko.id/disklamer/.',
    'Copyright of the app and book © 2026 Pindo Tutuko. The book may be used for teaching and research with attribution. Selling, modifying or redistributing the app without written permission is not allowed. Full terms: https://pindotutuko.id/disklamer/.'))
P(T('Semua rujukan dalam buku ini telah diperiksa keberadaannya pada sumber daring penerbit atau repositori. Bila pembaca menemukan kekeliruan, mohon sampaikan melalui pindotutuko.id.',
    'Every reference in this book was checked against the publisher\'s or repository\'s online record. If you find an error, please report it via pindotutuko.id.'), 'note')

# ---------------- Prakata ----------------
P(T('Prakata', 'Preface'), 'h1')
P(T('Tanean Lanjhang adalah salah satu pola permukiman Nusantara yang paling jelas memperlihatkan hubungan antara susunan massa bangunan, kekerabatan, dan keyakinan. Bagi mahasiswa arsitektur, pola ini adalah bahan belajar yang kaya: dari denah yang sederhana, kita dapat membaca urutan generasi, pembagian ruang laki-laki dan perempuan, arah kiblat, serta cara sebuah keluarga besar mengatur siapa boleh masuk sampai sejauh mana.',
    'Tanean Lanjhang is one of the Indonesian settlement patterns that most clearly shows the link between building arrangement, kinship and belief. For architecture students it is rich material: from a simple plan we can read the order of generations, the division of men\'s and women\'s space, the qibla direction, and how an extended family controls how far visitors may enter.'))
P(T('Aplikasi Tanean Lanjhang Depth Calculation melanjutkan aplikasi Javanese House Depth Calculation. Jika aplikasi rumah Jawa membaca kedalaman ruang di dalam satu rumah, aplikasi ini membaca <i>kelompok massa</i> di sekitar satu halaman bersama, dan menambahkan uji pola tatanan massa yang bersumber dari literatur tentang Madura. Semoga buku ini membantu dosen dan mahasiswa memakai aplikasi secara kritis.',
    'Tanean Lanjhang Depth Calculation continues the Javanese House Depth Calculation app. Where the Javanese app reads spatial depth inside a single house, this app reads a <i>group of buildings</i> around a shared yard, and adds a mass-arrangement pattern test drawn from the literature on Madura. I hope this book helps lecturers and students use the app critically.'))
P(T('Malang, Desember 2026<br/><b>Pindo Tutuko</b>', 'Malang, December 2026<br/><b>Pindo Tutuko</b>'))

# ---------------- Daftar isi ----------------
P(T('Daftar Isi', 'Contents'), 'h1')
toc = TableOfContents(); toc.levelStyles = [st['toc1'], st['toc2']]; S.append(toc)

# ---------------- Bab 1 ----------------
P(T('1. Pendahuluan', '1. Introduction'), 'h1')
P(T('1.1 Tujuan aplikasi', '1.1 Purpose of the app'), 'h2')
P(T('Aplikasi ini dirancang untuk tiga keperluan: (1) <b>belajar</b> konsep Tanean Lanjhang dan sintaksis ruang secara interaktif; (2) <b>menganalisis</b> denah tanean hasil survei dengan ukuran kuantitatif yang dapat dibandingkan; dan (3) <b>merancang</b> skenario perubahan, misalnya penambahan rumah anak, pemindahan dapur, atau pembukaan akses baru, lalu melihat dampaknya terhadap kedalaman dan integrasi ruang.',
    'The app serves three needs: (1) <b>learning</b> the Tanean Lanjhang concept and space syntax interactively; (2) <b>analysing</b> surveyed tanean plans with comparable quantitative measures; and (3) <b>designing</b> change scenarios, such as adding a child\'s house, moving a kitchen or opening a new access, and seeing their effect on depth and integration.'))
P(T('1.2 Capaian pembelajaran', '1.2 Learning outcomes'), 'h2')
P(T('Setelah memakai aplikasi dan buku ini, mahasiswa diharapkan mampu:', 'After using the app and this book, students should be able to:'))
B([T('menjelaskan unsur dan kaidah tatanan massa Tanean Lanjhang berdasarkan literatur;', 'explain the elements and arrangement rules of Tanean Lanjhang from the literature;'),
   T('menyusun graf akses (access graph) dari denah dan menghitung depth, mean depth, RA, RRA, integrasi, dan control value;', 'build an access graph from a plan and compute depth, mean depth, RA, RRA, integration and control value;'),
   T('menafsirkan hasil kuantitatif dalam kaitannya dengan kekerabatan, gender, dan kesakralan ruang;', 'interpret the quantitative results in relation to kinship, gender and sacred space;'),
   T('membandingkan beberapa kasus tanean dan merumuskan pertanyaan penelitian.', 'compare several tanean cases and formulate research questions.')])
P(T('1.3 Sasaran pengguna dan mata kuliah terkait', '1.3 Users and related courses'), 'h2')
P(T('Mahasiswa S1 dan S2 arsitektur, perencanaan wilayah dan kota, serta peneliti permukiman. Aplikasi relevan untuk mata kuliah Arsitektur Nusantara, Permukiman, Teori Arsitektur, Metode Penelitian, dan studio perancangan berbasis konteks lokal.',
    'Undergraduate and graduate students of architecture and urban/regional planning, and settlement researchers. The app fits courses such as Indonesian Vernacular Architecture, Settlements, Architectural Theory, Research Methods and context-based design studios.'))

# ---------------- Bab 2 ----------------
P(T('2. Tanean Lanjhang dalam Literatur', '2. Tanean Lanjhang in the Literature'), 'h1')
P(T('2.1 Pengertian dan unsur', '2.1 Definition and elements'), 'h2')
P(T('<i>Tanean</i> berarti halaman dan <i>lanjhang/lanjang</i> berarti panjang. Istilah ini ditulis dengan banyak ejaan, antara lain tanean lanjeng, tanean lanjang, taneyan lanjhang, dan tanian lanjang (Sattar, 2017; Setiani dkk., 2022). Sattar (2017), berdasarkan penuturan warga Pamekasan, menjelaskannya sebagai halaman yang memanjang dari barat ke timur dengan beberapa rumah di sekelilingnya.',
    '<i>Tanean</i> means yard and <i>lanjhang/lanjang</i> means long. The term appears in many spellings, including tanean lanjeng, tanean lanjang, taneyan lanjhang and tanian lanjang (Sattar, 2017; Setiani et al., 2022). Drawing on residents of Pamekasan, Sattar (2017) describes it as a yard that stretches from west to east with several houses around it.'))
P(T('Tulistyantoro (2005) memandang permukiman tradisional Madura sebagai kumpulan rumah keluarga yang terikat kekerabatan, terletak dekat lahan garapan dan sumber air. Maningtyas dan Gunawan (2017) mencatat bahwa setiap taneyan lanjhang sekurang-kurangnya terdiri atas <i>langghar</i>, <i>roma</i> (rumah), <i>dapor</i>, <i>kandhang</i>, <i>taneyan</i>, dan pagar hidup, yang diletakkan menurut arah timur–barat dan utara–selatan.',
    'Tulistyantoro (2005) sees the traditional Madurese settlement as a group of family houses bound by kinship, located near farmland and water sources. Maningtyas and Gunawan (2017) record that every taneyan lanjhang has at least a <i>langghar</i>, <i>roma</i> (house), <i>dapor</i> (kitchen), <i>kandhang</i> (stable), <i>taneyan</i> and living fences, placed along east–west and north–south directions.'))
P(T('Setiani dkk. (2022), yang mengamati 200 kompleks di empat kabupaten Madura daratan, mencatat sembilan elemen pada tiap kompleks: rumah (<i>roma</i>), kobhung/langgar, dapur (<i>dapor</i>), kandang, tanean, pagar alami, gudang, penampung air, dan kamar mandi luar. Kompleks dikelola orang tua dan digantikan anak tertua bila orang tua telah tiada; anak laki-laki yang menikah pindah ke tempat istrinya, sedangkan suami anak perempuan tinggal di kompleks. Maningtyas dan Gunawan (2017) mengaitkan penempatan elemen dengan konsep hidup <i>bappa–babbhu–guru–rato</i> (bapak, ibu, guru, pemerintah).',
    'Observing 200 compounds in four regencies of mainland Madura, Setiani et al. (2022) record nine elements in each compound: house (<i>roma</i>), kobhung/langgar, kitchen (<i>dapor</i>), stable, tanean, natural fences, storehouse, water reservoir and outdoor bathroom. The compound is managed by the parents and then by the eldest child; a son who marries moves to his wife\'s place, while a daughter\'s husband lives in the compound. Maningtyas and Gunawan (2017) link the placement of elements to the life concept <i>bappa–babbhu–guru–rato</i> (father, mother, teacher, ruler).'))
P(T('2.2 Kaidah tatanan massa', '2.2 Mass-arrangement rules'), 'h2')
P(T('Tabel 2.1 merangkum kaidah yang dipakai aplikasi beserta sumbernya. Kaidah ini adalah pola umum; variasinya dibahas pada subbab 2.4.',
    'Table 2.1 summarises the rules used by the app and their sources. These are general patterns; variations are discussed in section 2.4.'))
table([[T('Kaidah', 'Rule'), T('Uraian', 'Description'), T('Sumber', 'Source')],
       [T('Kobhung di ujung barat', 'Kobhung at the west end'), T('Kobhung berada di ujung paling barat tanean. Letak di barat memungkinkan kobhung menghadap kiblat tanpa terhalang rumah, dapur, atau kandang.', 'The kobhung sits at the far west of the tanean, letting it face the qibla without being blocked by houses, kitchens or stables.'), 'Tulistyantoro (2005); Heng & Kusuma (2013)'],
       [T('Kobhung menghadap timur', 'Kobhung faces east'), T('Kobung (kobhung) adalah pusat tanean, di barat dan menghadap ke timur; dari sana seluruh halaman dapat diawasi.', 'The kobung (kobhung) is the centre of the tanean, in the west and facing east; the whole yard can be watched from it.'), 'Hasan (2008)'],
       [T('Rumah di utara, hadap selatan', 'Houses north, facing south'), T('Deret rumah di sisi utara menghadap selatan. Pada lahan padat, deret rumah dapat saling berhadapan.', 'Houses line the north side facing south. On tight land, rows may face each other.'), 'Hasan (2008); Tulistyantoro (2005)'],
       [T('Barat → timur = tua → muda', 'West → east = older → younger'), T('Susunan rumah mengikuti hierarki keluarga. Rumah induk di barat; rumah anak perempuan dibangun di timur rumah orang tua.', 'Houses follow family hierarchy. The parent house is in the west; daughters\' houses are built east of their parents\'.'), 'Tulistyantoro (2005); Sattar (2017)'],
       [T('Dapur & kandang di selatan', 'Kitchen & stable south'), T('Dapur di selatan berhadapan dengan rumah, kandang di sampingnya. Letaknya tidak baku; dapur dapat menempel rumah.', 'The kitchen is south, facing the houses, with the stable beside it. Positions are not fixed; the kitchen may adjoin a house.'), 'Hasan (2008); Tulistyantoro (2005)'],
       [T('Tanean sebagai pengikat', 'Tanean as the binding space'), T('Ruang terbuka bersama paling terintegrasi dan menopang interaksi sosial.', 'The shared open space is the most integrated and supports social interaction.'), 'Santoso & Setyabudi (2025)']],
      [3.6, 8.4, 4.2])
P(T('Tabel 2.1 Kaidah tatanan massa Tanean Lanjhang yang diuji aplikasi.', 'Table 2.1 Tanean Lanjhang arrangement rules tested by the app.'), 'cap')
P(T('2.3 Makna, kesakralan, dan teritori gender', '2.3 Meaning, sacredness and gendered territory'), 'h2')
P(T('Tulistyantoro (2005) membaca ruang tanean melalui makna: rumah adalah ruang perempuan yang gelap dan tertutup, hanya terbuka ke depan, dengan serambi untuk menerima tamu perempuan; kobhung adalah ruang laki-laki untuk bekerja, beribadah, menerima tamu, dan mengawasi rumah tangga. Tamu laki-laki masuk melalui jalan masuk tanean dan tidak menunggu di dalam bila tidak ada laki-laki di rumah.',
    'Tulistyantoro (2005) reads tanean space through meaning: the house is women\'s space, dark and enclosed, open only at the front, with a porch for receiving female guests; the kobhung is men\'s space for work, worship, receiving guests and overseeing the household. Male guests enter through the tanean entrance and do not wait inside when no men are home.'))
P(T('Heng dan Kusuma (2013) menegaskan langgar sebagai ruang sakral dan pusat kegiatan laki-laki, tempat nilai agama diwariskan kepada generasi muda, sekaligus tempat beristirahat, menerima tamu, dan menyimpan hasil panen; kobhung dibangun berpanggung. Humaidi (2020), dengan pendekatan strukturalisme Lévi-Strauss, menafsirkan Tanean Lanjhang sebagai struktur permukaan dari struktur kognitif orang Madura yang mencerminkan pandangan dunianya.',
    'Heng and Kusuma (2013) describe the kobhung as sacred space and the centre of men\'s activity, where religious values pass to the young, and also a place to rest, receive guests and store harvests; it is raised on stilts. Using Lévi-Strauss\'s structuralism, Humaidi (2020) interprets Tanean Lanjhang as the surface structure of the Madurese cognitive structure that reflects their worldview.'))
P(T('Bagi analisis graf akses, makna-makna ini memberi hipotesis yang dapat diuji: ruang laki-laki dan tamu (kobhung) seharusnya <i>dangkal</i> dari luar, sedangkan ruang perempuan (rumah) lebih <i>dalam</i> dan terlindung di balik tanean dan teras.',
    'For access-graph analysis, these meanings yield testable hypotheses: men\'s and guest space (kobhung) should be <i>shallow</i> from outside, while women\'s space (houses) should be <i>deeper</i>, shielded behind the tanean and porch.'))
P(T('2.4 Keragaman dan perubahan', '2.4 Diversity and change'), 'h2')
P(T('Pola umum tidak selalu ditemukan utuh. Pada kampung batik Tanjung Bumi (Bangkalan), Safeyah dkk. (2018) melaporkan bahwa perubahan paradigma masyarakat tidak banyak mengubah pola tanean, meskipun letak rumah induk di sana dicatat di ujung timur. Pada permukiman migran Madura di Malang, konfigurasi ruang beradaptasi dengan topografi dan keterbatasan lahan sambil mempertahankan identitas etnis (Asikin dkk., 2020). Setiani dkk. (2022), yang mengamati 200 tanean di empat kabupaten, menunjukkan peran halaman bersama sebagai kebun bersama yang menopang penghidupan.',
    'The general pattern is not always found intact. In the batik village of Tanjung Bumi (Bangkalan), Safeyah et al. (2018) report that changing social paradigms have not much altered the tanean pattern, although the parent house there is recorded at the east end. In Madurese migrant settlements in Malang, spatial configuration adapts to topography and limited land while keeping ethnic identity (Asikin et al., 2020). Observing 200 tanean in four regencies, Setiani et al. (2022) show the shared yard\'s role as a shared home garden supporting livelihoods.'))
P(T('Karena itu, aplikasi memberi status <b>variasi</b> (!) — bukan salah — pada beberapa indikator, dan pengguna dianjurkan mencatat alasan lapangan setiap penyimpangan.',
    'The app therefore gives a <b>variation</b> (!) status — not an error — on several indicators, and users should record the field reason for each deviation.'), 'note')
P(T('2.5 Data lapangan Sampang (2002)', '2.5 Field data from Sampang (2002)'), 'h2')
P(T('Survei Tutuko dan Harsono (2002) di dua kompleks Tanean Lanjhang di Kabupaten Sampang mencatat rumah berderet dari barat ke timur dan menghadap selatan menurut urutan kelahiran anak perempuan, sehingga jumlah rumah sesuai jumlah anak perempuan ditambah rumah induk. Pola menetapnya uksorilokal–matrilokal: anak perempuan yang menikah tetap tinggal di pekarangan orang tua, anak laki-laki pindah ke pekarangan istri. Langgar di ujung barat menjadi tempat menerima semua tamu laki-laki; menerima tamu laki-laki bukan kerabat di ruang tamu dianggap <i>parseko</i>. Emperan (teras depan bertiang kayu) berfungsi sebagai ruang tamu, dan bale-bale berada di depan rumah induk atau langgar. Kompleks dipagari rumpun bambu dengan gerbang masuk di sisi selatan.',
    'Tutuko and Harsono (2002) surveyed two Tanean Lanjhang compounds in Sampang Regency. Houses line up west to east facing south in the birth order of daughters, so the number of houses equals the number of daughters plus the parents\' house. Residence is uxori-matrilocal: married daughters stay in the parental yard and married sons move to their wife\'s yard. The langgar at the west end receives all male guests; receiving a non-kin male guest in the house is <i>parseko</i> (ethically very risky). The emperan (timber-columned front porch) serves as the guest room, and a bale-bale platform sits in front of the parents\' house or the langgar. Compounds are fenced with bamboo clumps and entered from the south.'))
table([[T('Aspek', 'Aspect'), T('Cluster 1 — Ragung, Torjun', 'Cluster 1 — Ragung, Torjun'), T('Cluster 2 — Gumedeng, Jrengik', 'Cluster 2 — Gumedeng, Jrengik')],
       [T('Luas lahan', 'Site area'), T('47 × 63 langkah (± 2.961 m²)', '47 × 63 paces (± 2,961 m²)'), T('40 × 40 langkah (± 1.600 m²)', '40 × 40 paces (± 1,600 m²)')],
       [T('Jumlah bangunan', 'Buildings'), T('7 (semula 9; langgar dan lumbung dijual kayunya)', '7 (formerly 9; langgar and granary sold for timber)'), '5'],
       [T('Rumah induk', 'Parents\' house'), T('16 × 9 m, hadap selatan, akhir 1800-an', '16 × 9 m, faces south, late 1800s'), T('10 × 6 m, hadap selatan, akhir 1800-an', '10 × 6 m, faces south, late 1800s')],
       ['Tanean', T('47 × 15 langkah (± 705 m²)', '47 × 15 paces (± 705 m²)'), T('15 × 6 langkah (± 90 m²)', '15 × 6 paces (± 90 m²)')],
       [T('Gerbang', 'Gate'), T('Selatan, dua pohon kenari, ± 1,5 m', 'South, two kenari trees, ± 1.5 m'), T('Selatan, dua pohon, ± 1,5 m', 'South, two trees, ± 1.5 m')],
       [T('Dapur', 'Kitchen'), T('15 × 4 m, gabung kandang dan gudang', '15 × 4 m, combined with stable and store'), T('15 × 4 m, gabung gudang', '15 × 4 m, combined with store')],
       [T('Lainnya', 'Other'), T('Rumah menantu 11 × 9 m; bale-bale 8 × 2,5 m', 'Son-in-law house 11 × 9 m; bale-bale 8 × 2.5 m'), T('Langgar 5 × 4 m panggung bambu; kandang 8 × 6 m; teras 10 × 3 m', 'Langgar 5 × 4 m on bamboo stilts; stable 8 × 6 m; terrace 10 × 3 m')]],
      [3.0, 6.6, 6.6])
P(T('Tabel 2.2 Data dua kompleks di Sampang (Tutuko &amp; Harsono, 2002).', 'Table 2.2 Data from two compounds in Sampang (Tutuko &amp; Harsono, 2002).'), 'cap')
fig(IMG + 'foto-sampang.jpg', 16, T('Gambar 2.1 Foto contoh survei Sampang (Tutuko &amp; Harsono, 2002): (a) tanean, (b) emperan, (c) langgar yang juga berfungsi sebagai balai-balai, (d) dapur bertungku tanah liat, (e) kandang sapi, (f) gerbang dan pagar bambu. Semua foto contoh tersedia di galeri tab Belajar dan di balon istilah terkait.', 'Figure 2.1 Example photographs from the Sampang survey (Tutuko &amp; Harsono, 2002): (a) tanean, (b) emperan, (c) langgar also used as a balai-balai, (d) kitchen with clay stove, (e) cattle stable, (f) gate and bamboo fence. All example photos are in the Learn tab gallery and in the related term balloons.'))
P(T('Kedua sketsa denah survei tersedia sebagai templat <b>Kasus Sampang: Ragung</b> dan <b>Kasus Sampang: Gumedeng</b>. Skalanya perkiraan dari sketsa, dan akses ke area belakang adalah asumsi awal yang perlu dicek. Dengan templat apa adanya, uji pola memberi 95% untuk Gumedeng dan 75% untuk Ragung; pada Ragung, lumbung tercatat lebih barat daripada langgar dan rumah menantu berada di barat rumah induk, dua penyimpangan dari pola umum yang layak ditelusuri di lapangan.',
    'Both survey sketches are available as the templates <b>Sampang case: Ragung</b> and <b>Sampang case: Gumedeng</b>. Their scale is approximate, and access to the back area is an initial assumption to be checked. With the templates as they are, the pattern test gives 95% for Gumedeng and 75% for Ragung; in Ragung the granary lies further west than the langgar and the son-in-law\'s house sits west of the parents\' house, two departures from the general pattern worth tracing in the field.'))
P(T('2.6 Kajian sintaksis ruang terdahulu', '2.6 Earlier space syntax studies'), 'h2')
P(T('Santoso dan Setyabudi (2025) menerapkan space syntax pada Tanean Lanjhang dan menemukan ruang terbuka bersama sebagai bagian paling terintegrasi, sedangkan area privat di sekelilingnya memiliki nilai kontrol tinggi yang mereka kaitkan dengan hierarki keluarga besar. Ramadhani dkk. (2024) membandingkan rumah vernakular dari tiga wilayah, termasuk taneyan lanjhang di Bangkalan, dan melaporkan integrasi tinggi pada area komunal. Hasil aplikasi ini dapat dibandingkan dengan kedua studi tersebut, dengan memperhatikan perbedaan cara mendefinisikan simpul.',
    'Santoso and Setyabudi (2025) applied space syntax to Tanean Lanjhang and found the shared open space to be the most integrated part, while the private areas around it had high control values that they link to extended-family hierarchy. Ramadhani et al. (2024) compared vernacular houses from three regions, including taneyan lanjhang in Bangkalan, and reported high integration in communal areas. Results from this app can be compared with both studies, keeping in mind differences in how nodes are defined.'))

# ---------------- Bab 3 ----------------
P(T('3. Dasar Teori Sintaksis Ruang', '3. Space Syntax Fundamentals'), 'h1')
P(T('3.1 Graf akses dan carrier', '3.1 Access graph and carrier'), 'h2')
P(T('Hillier dan Hanson (1984) memperkenalkan cara membaca bangunan dan permukiman sebagai susunan ruang yang saling terhubung. Setiap ruang digambarkan sebagai simpul, setiap akses langsung sebagai garis, dan ruang luar sebagai <i>carrier</i> (akar). Jika graf digambar dengan carrier di bawah dan setiap simpul diletakkan pada tingkat sesuai jumlah langkah dari carrier, diperoleh <i>justified graph</i>. Graf yang "dalam" dan bercabang seperti pohon menandakan kontrol akses yang kuat; graf yang dangkal dan bercincin menandakan pergerakan yang terdistribusi.',
    'Hillier and Hanson (1984) introduced reading buildings and settlements as arrangements of connected spaces. Each space is a node, each direct access a line, and the outside a <i>carrier</i> (root). Drawing the graph with the carrier at the bottom and each node at the level equal to its steps from the carrier gives a <i>justified graph</i>. A deep, tree-like graph signals strong access control; a shallow, ringy graph signals distributed movement.'))
P(T('Dalam aplikasi, simpul tanean mencakup ruang terbuka (tanean, akses masuk) dan massa (kobhung, teras, rumah, dapur, kandang, penampung air, gudang, kamar mandi luar). Rumah dipecah menjadi teras dan rumah (roma) agar perbedaan ruang tamu perempuan dan ruang privat terbaca.',
    'In the app, tanean nodes include open spaces (tanean, entry lane) and buildings (kobhung, teras, house, kitchen, stable, water tank, storehouse, outdoor bathroom). Each house is split into teras (terrace) and house (roma) so the difference between the women\'s reception area and private space is visible.'))
P(T('3.2 Rumus', '3.2 Formulas'), 'h2')
P(T('Misalkan graf terhubung memiliki k simpul (termasuk carrier) dan d<sub>ij</sub> adalah jumlah langkah terpendek dari simpul i ke j.', 'Let a connected graph have k nodes (including the carrier) and let d<sub>ij</sub> be the shortest number of steps from node i to j.'))
eqs = [
 ('TD<sub>i</sub> = Σ<sub>j≠i</sub> d<sub>ij</sub>', T('Total depth: jumlah jarak langkah dari i ke semua simpul lain.', 'Total depth: the sum of step distances from i to all other nodes.')),
 ('MD<sub>i</sub> = TD<sub>i</sub> / (k − 1)', T('Mean depth: rerata jarak langkah.', 'Mean depth: the average step distance.')),
 ('RA<sub>i</sub> = 2(MD<sub>i</sub> − 1) / (k − 2)', T('Relative asymmetry, bernilai 0 (paling terintegrasi) sampai 1 (paling tersegregasi).', 'Relative asymmetry, from 0 (most integrated) to 1 (most segregated).')),
 ('D<sub>k</sub> = 2{k[log<sub>2</sub>((k + 2)/3) − 1] + 1} / [(k − 1)(k − 2)]', T('Nilai RA graf "berlian" berukuran k, dipakai sebagai pembanding.', 'The RA of a "diamond" graph of size k, used as a reference.')),
 ('RRA<sub>i</sub> = RA<sub>i</sub> / D<sub>k</sub>', T('Real relative asymmetry: RA yang dinormalisasi sehingga graf berukuran berbeda dapat dibandingkan.', 'Real relative asymmetry: RA normalised so graphs of different size can be compared.')),
 ('i<sub>i</sub> = 1 / RRA<sub>i</sub>', T('Integrasi: makin besar, makin mudah ruang dicapai dari seluruh ruang lain.', 'Integration: the higher, the easier the space is reached from all others.')),
 ('CV<sub>i</sub> = Σ<sub>j ∈ N(i)</sub> 1 / c<sub>j</sub>', T('Control value: c<sub>j</sub> = jumlah koneksi tetangga j. CV &gt; 1 berarti ruang mengendalikan akses ke tetangganya.', 'Control value: c<sub>j</sub> = number of connections of neighbour j. CV &gt; 1 means the space controls access to its neighbours.')),
 ('R = E − V + C', T('Jumlah cincin (rute alternatif): E garis, V simpul, C komponen. R = 0 berarti graf pohon.', 'Number of rings (alternative routes): E lines, V nodes, C components. R = 0 means a tree graph.')),
]
for e, d in eqs:
    S.append(KeepTogether([Paragraph(e, st['eq']), Paragraph(d, st['body'])]))
P(T('Semua rumus mengikuti Hillier dan Hanson (1984). Aplikasi menghitung integrasi hanya pada komponen yang terhubung ke carrier; ruang yang belum terhubung ditandai "tak terjangkau" dan dikeluarkan dari k.',
    'All formulas follow Hillier and Hanson (1984). The app computes integration only on the component connected to the carrier; unconnected spaces are flagged "unreachable" and excluded from k.'), 'note')
P(T('3.3 Membaca hasil', '3.3 Reading the results'), 'h2')
B([T('<b>Depth dari luar</b> menunjukkan privasi relatif. Pada tanean, kobhung yang dangkal mendukung perannya menerima tamu laki-laki; rumah yang dalam menandakan ruang perempuan yang terlindung.', '<b>Depth from outside</b> shows relative privacy. In a tanean, a shallow kobhung supports its role receiving male guests; deep houses indicate protected women\'s space.'),
   T('<b>Integrasi</b> menunjukkan ruang yang paling mudah dicapai dari semua ruang. Pada pola umum, tanean menempati peringkat pertama.', '<b>Integration</b> shows which space is easiest to reach from all others. In the general pattern, the tanean ranks first.'),
   T('<b>Control value</b> tinggi pada tanean menandakan halaman sebagai pengatur akses ke semua massa.', 'A high <b>control value</b> on the tanean marks the yard as the controller of access to all buildings.'),
   T('<b>Cincin</b> = 0 umum pada tanean: setiap massa dicapai lewat tanean. Bukaan tambahan (misalnya pintu belakang dapur ke kebun) menciptakan cincin dan mengurangi kontrol halaman.', '<b>Rings</b> = 0 is common in a tanean: every building is reached via the yard. Extra openings (e.g., a kitchen back door to the garden) create rings and weaken the yard\'s control.')])

# ---------------- Bab 4 ----------------
P(T('4. Mengoperasikan Aplikasi', '4. Using the App'), 'h1')
P(T('4.1 Antarmuka', '4.1 Interface'), 'h2')
P(T('Layar terdiri atas tiga kolom: panel kiri (proyek, templat, arah utara, langkah kerja, statistik, tafsiran otomatis, legenda), area kerja tengah dengan tujuh tab, dan panel kanan untuk ruang terpilih. Tab yang tersedia: Denah 2D, 3D &amp; Tampak, Justified graph, Tabel analisis, Uji pola, Belajar, dan Riwayat versi.',
    'The screen has three columns: the left panel (project, template, north direction, workflow, statistics, automatic interpretation, legend), the central work area with seven tabs, and the right panel for the selected space. Tabs: 2D Plan, 3D &amp; Elevations, Justified graph, Analysis table, Pattern test, Learn and Version history.'))
fig(IMG + 'plan.png', 15.5, T('Gambar 4.1 Tab Denah 2D pada templat klasik dengan gaya denah (dinding, pintu, teras bertiang); arsiran menurut kedalaman dari luar. Tombol "Gaya" mengganti ke tampilan diagram.', 'Figure 4.1 The 2D Plan tab with the classic template in plan style (walls, doors, columned terraces), tinted by depth from outside. The "Style" button switches to the diagram view.'))
P(T('4.2 Langkah kerja', '4.2 Workflow'), 'h2')
table([[T('Langkah', 'Step'), T('Tindakan', 'Action')],
       ['1', T('Pilih templat (klasik, berhadapan, keluarga inti, kasus Sampang Ragung/Gumedeng, kosong) atau impor denah survei (JPG/PNG/SVG) melalui Berkas → Impor denah. Atur lebar latar sesuai skala nyata, lalu kunci.', 'Choose a template (classic, facing rows, nuclear family, Sampang cases Ragung/Gumedeng, empty) or import a surveyed plan (JPG/PNG/SVG) via File → Import plan. Set the underlay width to the real scale, then lock it.')],
       ['2', T('Gambar massa dan ruang terbuka dengan alat ▭. Pilih fungsi sebelum menggambar di "fungsi baru", atau ubah di panel kanan.', 'Draw buildings and open spaces with the ▭ tool. Pick the function in "new function" before drawing, or change it in the right panel.')],
       ['3', T('Hubungkan akses dengan alat ⇄: klik ruang pertama lalu ruang kedua. Klik lagi pasangan yang sama untuk memutus. Untuk akses ke luar, klik ruang lalu tombol ⊕ Luar.', 'Connect accesses with the ⇄ tool: click the first and then the second space. Click the same pair again to disconnect. For outside access, click a space then ⊕ Outside.')],
       ['4', T('Isi atribut di panel kanan: hadap (U/T/S/B) dan urutan senioritas rumah (1 = tongghuh/tertua). Atur arah utara bila denah tidak menghadap utara.', 'Fill attributes in the right panel: facing (N/E/S/W) and house seniority order (1 = tongghuh/eldest). Set the north angle if the plan is not north-up.')],
       ['5', T('Baca hasil: warna kedalaman/integrasi, justified graph, tabel, uji pola, dan model 3D. Simpan proyek (.json, Ctrl+S) atau ekspor laporan ke Word (.docx), Excel (.xlsx), PDF, serta CSV dan PNG.', 'Read results: depth/integration colours, justified graph, table, pattern test and 3D model. Save the project (.json, Ctrl+S) or export a report to Word (.docx), Excel (.xlsx), PDF, plus CSV and PNG.')]],
      [1.6, 14.6])
P(T('4.3 Fungsi ruang', '4.3 Space functions'), 'h2')
table([[T('Fungsi', 'Function'), T('Keterangan dalam model', 'Notes in the model')],
       [T('Tanean', 'Tanean'), T('Ruang terbuka bersama; tidak diekstrusi dalam 3D. Tanean terbesar menjadi acuan uji pola.', 'Shared open space; not extruded in 3D. The largest tanean is the reference for the pattern test.')],
       [T('Pintu / akses masuk', 'Gate / entry lane'), T('Ruang peralihan antara luar dan tanean.', 'Transition between outside and the tanean.')],
       ['Kobhung / langghar', T('Massa ibadah dan ruang laki-laki; dimodelkan berpanggung.', 'Prayer and men\'s building; modelled on stilts.')],
       ['Teras', T('Serambi depan rumah; ruang menerima tamu perempuan.', 'Front porch of the house; women\'s reception space.')],
       ['Rumah (roma)', T('Rumah tinggal; atribut urutan senioritas diisi di sini.', 'Dwelling; the seniority attribute is set here.')],
       [T('Dapur, kandhang, sumur, lumbung', 'Dapur, kandhang, well, granary'), T('Massa servis; lumbung dimodelkan berpanggung.', 'Service buildings; granary modelled on stilts.')]],
      [4.4, 11.8])
P(T('4.4 Catatan kondisi organisasi ruang', '4.4 Recording spatial-organisation condition'), 'h2')
P(T('Panel Proyek memuat isian <b>kondisi organisasi ruang kompleks</b>: utuh (prinsip ruang masih lengkap), adaptif (prinsip bertahan dengan penyesuaian), atau terurai (prinsip tidak lagi terbaca). Tab Uji pola memuat <b>catatan lapangan</b> status lima prinsip ruang — tanean, kobhung, teras sebagai ruang peralihan, pengelompokan rumah berdasarkan kekerabatan, dan hierarki senioritas — masing-masing bertahan, berubah, atau hilang. Contoh kriteria: tanean bertahan bila masih memanjang dan dipakai lintas rumah, berubah bila menyempit atau terpotong pagar, dan hilang bila tidak ada lagi. Isian ini adalah penilaian peneliti dari observasi dan wawancara, tidak dihitung otomatis, dan ikut tersimpan di berkas proyek serta CSV sehingga dapat dipakai dalam matriks lintas kasus.',
    'The Project panel holds a <b>compound spatial-organisation condition</b> field: intact (utuh, principles complete), adaptive (adaptif, principles kept with adjustments) or decomposed (terurai, principles no longer legible). The Pattern test tab holds <b>field notes</b> on the status of five spatial principles — tanean, kobhung, terrace as a transition space, kin-based grouping of houses, and seniority hierarchy — each retained (bertahan), changed (berubah) or lost (hilang). Example criterion: the tanean is retained if still elongated and used across houses, changed if narrowed or cut by fences, and lost if gone. These entries are the researcher\'s judgement from observation and interviews, are not computed, and are saved in the project file and CSV for cross-case matrices.'))
P(T('4.5 Ekspor laporan dan balon istilah', '4.5 Report export and term balloons'), 'h2')
P(T('Menu Berkas menyediakan ekspor laporan ke <b>Word (.docx)</b>, <b>Excel (.xlsx)</b>, dan <b>PDF</b>. Laporan memuat identitas proyek, kondisi organisasi ruang, statistik graf, gambar denah, tafsiran otomatis, tabel ukuran sintaksis ruang, hasil uji pola, catatan lapangan, dan justified graph. Berkas Excel berisi lima lembar: Ringkasan, Analisis ruang, Uji pola, Akses (graf), dan Geometri ruang, sehingga mudah digabung menjadi matriks lintas kasus. Setiap istilah bergaris titik di aplikasi dapat diklik untuk membuka balon penjelasan singkat beserta rujukan yang dapat diklik ke laman DOI atau jurnal.',
    'The File menu exports a report to <b>Word (.docx)</b>, <b>Excel (.xlsx)</b> and <b>PDF</b>. The report holds project details, spatial-organisation condition, graph statistics, the plan image, automatic interpretation, the space syntax table, pattern-test results, field notes and the justified graph. The Excel file has five sheets: Summary, Space analysis, Pattern test, Access (graph) and Geometry, ready to merge into cross-case matrices. Every dotted-underlined term in the app can be clicked to open a balloon with a short explanation and clickable references to the DOI or journal page.'))
P(T('4.6 Gaya gambar dan warna', '4.6 Drawing style and colours'), 'h2')
P(T('Tombol <b>Gaya</b> di toolbar Denah 2D memilih tampilan <b>denah</b> (bawaan) atau <b>diagram</b>. Gaya denah menggambar massa seperti denah rumah: dinding tebal, pintu dengan daun dan busur ayun pada setiap akses, teras sebagai lantai terbuka bertiang, garis panggung pada kobhung dan gudang, serta tanean dan akses masuk berpola paving/rumput. Gaya diagram menampilkan kotak berwarna penuh.',
    'The <b>Style</b> button on the 2D Plan toolbar switches between the <b>plan</b> view (default) and the <b>diagram</b> view. The plan view draws buildings like a house plan: thick walls, a door leaf and swing arc on every access, terraces as open columned floors, stilt lines on the kobhung and storehouse, and paved or grassed tanean and entry. The diagram view shows solid coloured boxes.'))
P(T('Tombol <b>Warna</b> memilih dasar pewarnaan: <b>kedalaman</b> (skala berurutan terang → gelap: krem, kuning, hijau muda, toska, biru, nila, ungu tua untuk depth 0, 1, 2, 3, …), <b>fungsi</b> (kobhung hijau tua, rumah terakota, teras jingga muda, dapur abu-abu batu, kandang cokelat, penampung air biru, tanean krem), atau <b>integrasi</b> (biru = rendah, kuning = sedang, merah = tinggi). Pada gaya denah, warna tampil sebagai arsiran tipis agar garis dinding dan pintu tetap dominan; pada gaya diagram, tulisan otomatis berwarna putih di atas warna gelap. Label ruang menyesuaikan ukuran kotak dan tingkat zoom; nama panjang dipecah menjadi beberapa baris, dan nama lengkap muncul saat kursor diarahkan ke ruang.',
    'The <b>Colour</b> button picks the colouring basis: <b>depth</b> (a light → dark sequential scale: cream, yellow, light green, teal, blue, indigo, dark purple for depth 0, 1, 2, 3, …), <b>function</b> (kobhung dark green, house terracotta, terrace light orange, kitchen stone grey, stable brown, water reservoir blue, tanean cream) or <b>integration</b> (blue = low, yellow = medium, red = high). In the plan view colours appear as a light tint so walls and doors stay dominant; in the diagram view text turns white on dark fills. Room labels fit their box and the zoom level; long names wrap onto several lines and the full name appears on hover.'))
P(T('4.7 Model 3D dan tampak', '4.7 3D model and elevations'), 'h2')
P(T('Model 3D dibangkitkan langsung dari denah dengan mesin three.js: pencahayaan dan bayangan matahari, serta material bertekstur — genteng tanah liat, papan kayu bercat, anyaman bambu (gedhek), tegel, dan tanah dipadatkan. Rumah diberi pintu dan jendela pada sisi hadap dan atap pelana bergenteng; emperan bertiang kayu beratap sandar ke rumah; kobhung/langgar berpanggung dengan atap perisai; lumbung berpanggung; dapur, kandang, dan KM berdinding bambu; bale-bale dan sumur; serta pagar rumpun bambu dan pepohonan di sekeliling kompleks. Kamera dapat diputar, digeser, dan di-zoom. Tampak selatan, utara, timur, barat, dan atas memakai proyeksi ortografis dalam gaya realistis atau <b>gambar garis</b> (gaya gambar kerja); pada tampak, vegetasi disembunyikan agar bangunan terbaca. Bentuk bersifat skematik dan tidak merekonstruksi tipe atap rumah Madura. Bila perangkat tidak mendukung WebGL, aplikasi otomatis memakai tampilan 3D sederhana.',
    'The 3D model is generated from the plan with the three.js engine: sunlight and shadows, and textured materials — clay roof tiles, painted timber planks, woven bamboo (gedhek), floor tiles and compacted earth. Houses get doors and windows on their facing side and tiled gable roofs; the emperan has timber columns and a lean-to roof against the house; the kobhung/langgar stands on stilts under a hipped roof; the granary is raised; kitchens, stables and outdoor bathrooms have bamboo walls; a bale-bale and well are drawn; and bamboo clumps and trees surround the compound. The camera can orbit, pan and zoom. South, north, east, west and top views use orthographic projection in a realistic or <b>line drawing</b> (working-drawing) style; vegetation is hidden in elevations so buildings read clearly. Forms are schematic and do not reconstruct Madurese roof types. Without WebGL the app falls back to a simple 3D view.'))
fig(IMG + '3d.png', 14.5, T('Gambar 4.2 Model 3D perspektif templat klasik.', 'Figure 4.2 Perspective 3D model of the classic template.'))
fig(IMG + 'front.png', 14.5, T('Gambar 4.3 Tampak selatan templat klasik (proyeksi ortografis).', 'Figure 4.3 South elevation of the classic template (orthographic projection).'))

# ---------------- Bab 5 ----------------
P(T('5. Uji Pola Tatanan Massa', '5. Mass-Arrangement Pattern Test'), 'h1')
P(T('Uji pola menerjemahkan kaidah pada Tabel 2.1 menjadi delapan indikator yang dihitung dari geometri denah, atribut, dan graf akses. Arah dihitung terhadap sudut utara θ: vektor utara pada koordinat denah adalah (sin θ, −cos θ) dan vektor timur (cos θ, sin θ). Posisi massa dibaca dari titik pusatnya relatif terhadap titik pusat tanean terbesar.',
    'The pattern test turns the rules in Table 2.1 into eight indicators computed from plan geometry, attributes and the access graph. Directions are computed against the north angle θ: the north vector in plan coordinates is (sin θ, −cos θ) and east is (cos θ, sin θ). Building positions are read from their centroids relative to the centroid of the largest tanean.'))
table([[ 'No', T('Indikator', 'Indicator'), T('Logika komputasi', 'Computation logic'), T('Status', 'Status')],
       ['1', T('Tanean memanjang barat–timur', 'Tanean elongated west–east'), T('Proyeksi bentang tanean pada sumbu timur &gt; sumbu utara.', 'Projected tanean span on the east axis &gt; north axis.'), '✓ / ✕'],
       ['2', T('Ada kobhung', 'A kobhung exists'), T('Minimal satu ruang berfungsi kobhung.', 'At least one kobhung space.'), '✓ / ✕'],
       ['3', T('Kobhung di ujung barat', 'Kobhung at the west end'), T('Pusat kobhung adalah pusat massa paling barat (toleransi 0,5 m).', 'The kobhung centroid is the westernmost building centroid (0.5 m tolerance).'), '✓ / ✕'],
       ['4', T('Kobhung menghadap timur', 'Kobhung faces east'), T('Atribut hadap kobhung = T.', 'Kobhung facing attribute = E.'), '✓ / ✕ / i'],
       ['5', T('Rumah di sisi utara; menghadap tanean', 'Houses on the north; facing the yard'), T('Komponen utara pusat rumah terhadap tanean &gt; 0; rumah utara menghadap S dan rumah selatan menghadap U.', 'North component of house centroid relative to tanean &gt; 0; north houses face S and south houses face N.'), '✓ / ! / ✕'],
       ['6', T('Urutan barat→timur = tua→muda', 'West→east = older→younger'), T('Per deret, rumah diurutkan dari barat ke timur; setiap pasangan bertetangga harus memiliki urutan senioritas tidak menurun.', 'Per row, houses are sorted west to east; each neighbouring pair must have non-decreasing seniority.'), '✓ / ✕ / i'],
       ['7', T('Dapur & kandang di selatan', 'Kitchen & stable on the south'), T('Komponen utara pusat massa servis terhadap tanean &lt; 0.', 'North component of service-building centroids relative to tanean &lt; 0.'), '✓ / !'],
       ['8a', T('Tanean paling terintegrasi', 'Tanean most integrated'), T('Peringkat integrasi tanean di antara semua ruang = 1.', 'Tanean integration rank among all spaces = 1.'), '✓ / !'],
       ['8b', T('Semua ruang terjangkau', 'All spaces reachable'), T('Tidak ada simpul di luar komponen carrier.', 'No node outside the carrier component.'), '✓ / ✕']],
      [1.0, 4.0, 8.6, 2.6])
P(T('Tabel 5.1 Indikator uji pola. ✓ sesuai, ! sebagian/variasi, ✕ tidak sesuai, i data belum lengkap.', 'Table 5.1 Pattern-test indicators. ✓ matches, ! partial/variation, ✕ does not match, i incomplete data.'), 'cap')
P(T('Skor kesesuaian dihitung sebagai rerata indikator yang berstatus ✓ (1), ! (0,5), dan ✕ (0); indikator berstatus i tidak dihitung:', 'The match score is the mean of indicators with status ✓ (1), ! (0.5) and ✕ (0); indicators with status i are not counted:'))
S.append(Paragraph(FX(T('Skor = (n<sub>✓</sub> + 0,5 n<sub>!</sub>) / (n<sub>✓</sub> + n<sub>!</sub> + n<sub>✕</sub>)', 'Score = (n<sub>✓</sub> + 0.5 n<sub>!</sub>) / (n<sub>✓</sub> + n<sub>!</sub> + n<sub>✕</sub>)')), st['eq']))
fig(IMG + 'tests.png', 14.5, T('Gambar 5.1 Tab Uji pola untuk templat klasik (skor 100%).', 'Figure 5.1 The Pattern test tab for the classic template (score 100%).'))

# ---------------- Bab 6 ----------------
P(T('6. Contoh Perhitungan', '6. Worked Examples'), 'h1')
P(T('6.1 Tanean keluarga inti (hitung tangan)', '6.1 Nuclear-family tanean (by hand)'), 'h2')
d = D['inti']
P(T('Templat "keluarga inti" memiliki tujuh ruang ditambah Luar sehingga k = 8, dengan tujuh garis: Luar–Akses masuk, Akses masuk–Tanean, Tanean–Kobhung, Tanean–Teras, Teras–Rumah, Tanean–Dapur, dan Tanean–Kandang. Graf berbentuk pohon (R = 7 − 8 + 1 = 0).',
    'The "nuclear family" template has seven spaces plus Outside, so k = 8, with seven lines: Outside–Lane, Lane–Tanean, Tanean–Kobhung, Tanean–Teras, Teras–Rumah, Tanean–Dapur and Tanean–Kandang. The graph is a tree (R = 7 − 8 + 1 = 0).'))
lg = math.log2(10 / 3)
P(T('<b>Langkah 1 — nilai D<sub>8</sub>.</b> log<sub>2</sub>(10/3) = %.4f; D<sub>8</sub> = 2{8(%.4f − 1) + 1} / (7 × 6) = 2 × %.4f / 42 = <b>%.4f</b>.' % (lg, lg, 8 * (lg - 1) + 1, d['D']),
    '<b>Step 1 — D<sub>8</sub>.</b> log<sub>2</sub>(10/3) = %.4f; D<sub>8</sub> = 2{8(%.4f − 1) + 1} / (7 × 6) = 2 × %.4f / 42 = <b>%.4f</b>.' % (lg, lg, 8 * (lg - 1) + 1, d['D'])))
P(T('<b>Langkah 2 — Tanean.</b> Jarak ke Akses masuk, Kobhung, Teras, Dapur, Kandang = 1; ke Luar dan Rumah = 2. TD = 5 × 1 + 2 × 2 = 9; MD = 9/7 = 1,286; RA = 2(1,286 − 1)/6 = 0,095; RRA = 0,095/0,328 = 0,290; integrasi = <b>3,448</b>.',
    '<b>Step 2 — Tanean.</b> Distance to Lane, Kobhung, Teras, Dapur, Kandang = 1; to Outside and Rumah = 2. TD = 5 × 1 + 2 × 2 = 9; MD = 9/7 = 1.286; RA = 2(1.286 − 1)/6 = 0.095; RRA = 0.095/0.328 = 0.290; integration = <b>3.448</b>.'))
P(T('<b>Langkah 3 — Rumah.</b> Jarak ke Teras 1; Tanean 2; Akses masuk, Kobhung, Dapur, Kandang 3; Luar 4. TD = 1 + 2 + 4 × 3 + 4 = 19; MD = 2,714; RA = 0,571; RRA = 1,740; integrasi = <b>0,575</b> — sama dengan Luar, yaitu posisi paling tersegregasi.',
    '<b>Step 3 — Rumah.</b> Distance to Teras 1; Tanean 2; Lane, Kobhung, Dapur, Kandang 3; Outside 4. TD = 1 + 2 + 4 × 3 + 4 = 19; MD = 2.714; RA = 0.571; RRA = 1.740; integration = <b>0.575</b> — equal to Outside, the most segregated position.'))
rows = [[T('Ruang', 'Space'), T('Depth', 'Depth'), 'TD', 'MD', 'RA', 'RRA', T('Integrasi', 'Integration'), 'CV']]
nm = {'Luar': T('Luar (carrier)', 'Outside (carrier)')}
for r in d['rows']:
    rows.append([nm.get(r['name'], r['name']), r['depth'], r['td'], '%.3f' % r['md'], '%.3f' % r['ra'], '%.3f' % r['rra'], '%.3f' % r['integ'], '%.3f' % r['cv']])
table(rows, [4.6, 1.4, 1.2, 1.6, 1.6, 1.6, 2.2, 1.6])
P(T('Tabel 6.1 Hasil templat keluarga inti (k = 8, D<sub>8</sub> = %.4f). Angka sama dengan keluaran aplikasi.' % d['D'], 'Table 6.1 Results for the nuclear-family template (k = 8, D<sub>8</sub> = %.4f). Values match the app output.' % d['D']), 'cap')
d = D['klasik']
P(T('6.2 Tanean Lanjhang klasik', '6.2 Classic Tanean Lanjhang'), 'h2')
P(T('Templat klasik memiliki 16 ruang (k = %d termasuk Luar), %d garis, dan tanpa cincin; D<sub>17</sub> = %.4f. Depth maksimum %d dan rerata depth ruang %.2f.' % (d['k'], d['E'], d['D'], d['max'], d['mean']),
    'The classic template has 16 spaces (k = %d including Outside), %d lines and no rings; D<sub>17</sub> = %.4f. Maximum depth is %d and mean room depth %.2f.' % (d['k'], d['E'], d['D'], d['max'], d['mean'])))
rows = [[T('Ruang', 'Space'), 'Depth', 'TD', 'MD', 'RRA', T('Integrasi', 'Integration'), 'CV']]
seen = set()
for r in d['rows']:
    key = (r['depth'], r['td'], round(r['cv'], 3))
    label = r['name']
    if key in seen and r['name'] not in ('Tanean',): continue
    seen.add(key)
    if r['name'].startswith('Rumah 1'): label = T('Rumah 1–4 (masing-masing)', 'Rumah 1–4 (each)')
    elif r['name'].startswith('Teras 1') : label = T('Teras 1–4 (masing-masing)', 'Teras 1–4 (each)')
    elif r['name'].startswith('Kobhung'): label = T('Kobhung, Dapur, Kandang, Penampung air (masing-masing)', 'Kobhung, Kitchen, Stable, Water tank (each)')
    elif r['name'] == 'Luar': label = T('Luar (carrier)', 'Outside (carrier)')
    rows.append([label, r['depth'], r['td'], '%.3f' % r['md'], '%.3f' % r['rra'], '%.3f' % r['integ'], '%.3f' % r['cv']])
table(rows, [6.0, 1.4, 1.2, 1.7, 1.7, 2.2, 1.8])
P(T('Tabel 6.2 Hasil templat klasik; ruang dengan nilai identik digabung.', 'Table 6.2 Results for the classic template; spaces with identical values are grouped.'), 'cap')
fig(IMG + 'graph.png', 15, T('Gambar 6.1 Justified graph templat klasik: tanean pada depth 2 menjadi simpul tunggal yang menghubungkan semua massa.', 'Figure 6.1 Justified graph of the classic template: the tanean at depth 2 is the single node linking every building.'))
P(T('6.3 Tafsiran', '6.3 Interpretation'), 'h2')
B([T('Tanean memiliki integrasi tertinggi (5,854) dan control value 8,5: seluruh pergerakan antar-massa melewati halaman. Ini sejalan dengan temuan Santoso dan Setyabudi (2025).', 'The tanean has the highest integration (5.854) and a control value of 8.5: all movement between buildings passes through the yard, consistent with Santoso and Setyabudi (2025).'),
   T('Kobhung berada di depth 3, sama dengan dapur dan teras, tetapi letaknya di ujung barat menjadikannya titik pandang ke seluruh halaman (Hasan, 2008). Graf akses tidak menangkap visibilitas; untuk itu gunakan analisis VGA.', 'The kobhung is at depth 3, like the kitchens and porches, but its west-end position makes it a viewpoint over the whole yard (Hasan, 2008). The access graph does not capture visibility; use VGA for that.'),
   T('Rumah berada di depth 4 dan merupakan ruang paling tersegregasi (i = 0,887), mendukung bacaan rumah sebagai ruang perempuan yang terlindung (Tulistyantoro, 2005).', 'The houses are at depth 4 and are the most segregated spaces (i = 0.887), supporting the reading of houses as protected women\'s space (Tulistyantoro, 2005).'),
   T('Karena graf simetris, keempat rumah memiliki nilai identik: hierarki senioritas barat→timur <i>tidak</i> terbaca oleh graf akses, melainkan oleh urutan posisi. Inilah alasan aplikasi menggabungkan graf akses dengan uji pola geometris.', 'Because the graph is symmetric, all four houses have identical values: the west→east seniority hierarchy is <i>not</i> captured by the access graph but by positional order. This is why the app combines the access graph with a geometric pattern test.')])

# ---------------- Bab 7 ----------------
P(T('7. Latihan dan Tugas Studio', '7. Exercises and Studio Tasks'), 'h1')
P(T('7.1 Latihan terbimbing', '7.1 Guided exercises'), 'h2')
B([T('Buka templat klasik. Putus akses Tanean–Teras 2 dan hubungkan Teras 2 ke Teras 1. Catat perubahan depth dan integrasi Rumah 2. Apa artinya bila rumah anak hanya dapat dicapai melalui serambi rumah orang tua?', 'Open the classic template. Break the Tanean–Teras 2 access and connect Teras 2 to Teras 1. Record the change in depth and integration of Rumah 2. What does it mean if a child\'s house can only be reached through the parents\' porch?'),
   T('Tambahkan pintu dari Dapur 1 langsung ke Luar. Berapa cincin yang terbentuk, dan bagaimana control value tanean berubah?', 'Add a door from Dapur 1 directly to Outside. How many rings form, and how does the tanean\'s control value change?'),
   T('Pada templat keluarga inti, tambahkan dua rumah anak di sebelah timur. Bandingkan rerata integrasi sebelum dan sesudah.', 'In the nuclear-family template, add two children\'s houses to the east. Compare mean integration before and after.'),
   T('Ubah arah utara menjadi 90°. Indikator mana yang berubah status dan mengapa?', 'Change the north angle to 90°. Which indicators change status and why?')])
P(T('7.2 Tugas studio', '7.2 Studio task'), 'h2')
P(T('Pilih satu tanean nyata (survei atau literatur). Jiplak denahnya di aplikasi, isi atribut hadap dan urutan senioritas dari wawancara, lalu susun laporan singkat berisi: (a) denah dan justified graph; (b) tabel ukuran sintaksis ruang; (c) hasil uji pola dengan penjelasan lapangan untuk setiap status ! atau ✕; (d) satu skenario rancangan yang mempertahankan nilai tanean sambil memenuhi kebutuhan masa kini.',
    'Choose one real tanean (survey or literature). Trace its plan in the app, fill facing and seniority attributes from interviews, then write a short report with: (a) plan and justified graph; (b) table of space syntax measures; (c) pattern-test results with a field explanation for every ! or ✕; (d) one design scenario that keeps tanean values while meeting present needs.'))

# ---------------- Bab 8 ----------------
P(T('8. Keterbatasan dan Etika', '8. Limitations and Ethics'), 'h1')
B([T('Graf akses hanya seakurat data akses yang dimasukkan. Bukaan informal (celah pagar, jalan setapak kebun) sering terlewat dalam survei.', 'The access graph is only as accurate as the access data entered. Informal openings (fence gaps, garden paths) are often missed in surveys.'),
   T('Graf akses tidak mengukur visibilitas, jarak metrik, maupun waktu penggunaan ruang. Lengkapi dengan VGA, pengamatan perilaku, dan wawancara.', 'The access graph does not measure visibility, metric distance or time of use. Complement it with VGA, behavioural observation and interviews.'),
   T('Uji pola memakai titik pusat massa dan tanean terbesar; massa yang tidak beraturan atau tanean ganda perlu dibaca manual.', 'The pattern test uses building centroids and the largest tanean; irregular buildings or multiple yards need manual reading.'),
   T('Model 3D skematik, bukan rekonstruksi bentuk rumah tradisional Madura.', 'The 3D model is schematic, not a reconstruction of traditional Madurese house forms.'),
   T('Impor DXF/DWG belum tersedia pada versi ini.', 'DXF/DWG import is not available in this version.'),
   T('Etika: tanean adalah ruang keluarga yang privat. Minta izin sebelum mengukur dan memotret, hormati aturan tamu laki-laki dan perempuan, dan samarkan identitas keluarga dalam publikasi.', 'Ethics: a tanean is private family space. Ask permission before measuring and photographing, respect the rules for male and female guests, and anonymise families in publications.')])

# ---------------- Cara mengutip ----------------
P(T('Cara Mengutip', 'How to Cite'), 'h1')
url = 'https://pindotutuko.id/wp-content/themes/pindotutuko/assets/apps/tanean-lanjeng/'
P('<b>APA 7</b>', 'h3'); P('Tutuko, P. (2026). <i>Tanean Lanjhang Depth Calculation</i> (' + T('Versi', 'Version') + ' ' + VER + ') [' + T('Aplikasi web', 'Web application') + ']. pindotutuko.id. ' + url, 'ref')
P('<b>IEEE</b>', 'h3'); P('[1] P. Tutuko, "Tanean Lanjhang Depth Calculation," ver. ' + VER + ', pindotutuko.id, 2026. [Online]. Available: ' + url, 'ref')
P('<b>Harvard</b>', 'h3'); P('Tutuko, P. (2026) <i>Tanean Lanjhang Depth Calculation</i>, ' + T('versi', 'version') + ' ' + VER + '. ' + T('Tersedia di', 'Available at') + ': ' + url, 'ref')
P('<b>BibTeX</b>', 'h3'); P('@software{tutuko2026taneanlanjhang,<br/>&nbsp;&nbsp;author = {Tutuko, Pindo},<br/>&nbsp;&nbsp;title = {Tanean Lanjhang Depth Calculation},<br/>&nbsp;&nbsp;version = {' + VER + '}, year = {2026},<br/>&nbsp;&nbsp;url = {' + url + '}<br/>}', 'mono')
P(T('Saat memakai hasil analisis, kutip juga Hillier dan Hanson (1984) untuk rumus sintaksis ruang, serta sumber Tanean Lanjhang yang relevan.', 'When using analysis results, also cite Hillier and Hanson (1984) for the space syntax formulas and the relevant Tanean Lanjhang sources.'))

# ---------------- Daftar pustaka ----------------
P(T('Daftar Pustaka', 'References'), 'h1')
refs = [
 'Asikin, D., Antariksa, Wulandari, L. D., &amp; Rukmi, W. I. (2020). Space configuration as an adaptation element of Madurese migrant urban settlements in Malang. <i>Journal of Architecture and Urbanism</i>. https://doi.org/10.3846/jau.2019.6584',
 'Hasan, N. (2008). Kobung (bangunan tradisional pewaris nilai masyarakat Madura). <i>KARSA, 13</i>(1).',
 'Heng, J., &amp; Kusuma, A. B. (2013). Konsepsi langgar sebagai ruang sakral pada tanean lanjang. <i>Jurnal Arsitektur Komposisi, 10</i>(4), 217–224.',
 'Hillier, B., &amp; Hanson, J. (1984). <i>The social logic of space</i>. Cambridge University Press.',
 'Humaidi, Z. (2020). Islam in Madurese\'s cosmological interpretation: Structural analysis of tanean lanjeng in Madura. <i>KARSA, 28</i>(2). https://doi.org/10.19105/karsa.v28i2.3057',
 'Maningtyas, R. T., &amp; Gunawan, A. (2017). Taneyan lanjhang, study of home garden design based local culture of Madura. <i>IOP Conference Series: Earth and Environmental Science, 91</i>, 012022. https://doi.org/10.1088/1755-1315/91/1/012022',
 'Ramadhani, B. S., Xian, G. E., Hidayat, R. T., Rosyad, A. N., Irvansyah, &amp; Novianto, D. (2024). Spatial analysis of Indonesian vernacular houses in three regions towards sustainable architecture development. In <i>Proceedings of the 5th Borneo International Conference (BICAME 2024)</i> (Advances in Social Science, Education and Humanities Research, Vol. 882, pp. 159–175). https://doi.org/10.2991/978-2-38476-329-0_14',
 'Safeyah, M., Elviana, E., Takarini, N., &amp; Sutejo, A. (2018). The changes of the spatial pattern of tanean lanjang in Kampung Batik Tanjung Bumi. <i>TESA Arsitektur, 16</i>(2), 73–83. https://doi.org/10.24167/tesa.v16i2.1123',
 'Santoso, D. K., &amp; Setyabudi, I. (2025). Memetakan budaya dalam analisis ruang: Memahami ruang komunal pada masyarakat Madura dengan space syntax. <i>TRANSFORM, 4</i>(1), 1–9. https://doi.org/10.30872/transform.v4i1.2846',
 'Sattar, A. (2017). Tanian lanjang: Pola tata ruang dan kekerabatan masyarakat Madura. <i>Sabda: Jurnal Kajian Kebudayaan, 10</i>(2), 38–52. https://ejournal.undip.ac.id/index.php/sabda/article/view/13286',
 'Setiani, S., Setiawan, E., &amp; Huang, W.-C. (2022). Taneyan lanjang shared home gardens and sustainable rural livelihoods of ethnic Madurese in Madura Island, Indonesia. <i>Sustainability, 14</i>(10), 5960. https://doi.org/10.3390/su14105960',
 'Tutuko, P., &amp; Harsono, H. (2002). <i>Hasil survey pengamatan rumah tradisional Madura – Sampang: Desa Ragung, Kecamatan Torjun dan Kampung Gumedeng, Desa Bancelok, Kecamatan Jrengik</i> [Laporan tugas mata kuliah Arsitektur Nusantara, dosen Prof. Ir. Johan Silas]. Program Pascasarjana Jurusan Teknik Arsitektur, Institut Teknologi Sepuluh Nopember.',
 'Tulistyantoro, L. (2005). Makna ruang pada tanean lanjang di Madura. <i>Dimensi Interior, 3</i>(2), 137–152.',
]
for r in refs: P(r, 'ref')
P(T('Bacaan lanjut', 'Further reading'), 'h3')
P('de Jonge, H. (1989). <i>Madura dalam empat zaman: Pedagang, perkembangan ekonomi, dan Islam</i>. Gramedia.', 'ref')
P('Wiryoprawiro, Z. M. (1986). <i>Arsitektur tradisional Madura Sumenep dengan pendekatan historis dan deskriptif</i>. Laboratorium Arsitektur Tradisional FTSP ITS.', 'ref')
P(T('Catatan: nomor halaman Hasan (2008) tidak dicantumkan karena belum terverifikasi. Artikel Sattar tercatat di Vol. 10 No. 2 terbitan 2015 dan terbit daring 2017.',
    'Note: page numbers for Hasan (2008) are omitted because they could not be verified. Sattar\'s article is listed in Vol. 10 No. 2 (2015 issue) and was published online in 2017.'), 'note')

# ---------------- Lampiran ----------------
P(T('Lampiran A. Glosarium', 'Appendix A. Glossary'), 'h1')
table([[T('Istilah', 'Term'), T('Arti', 'Meaning')],
       ['Tanean / taneyan / tanian', T('Halaman bersama; Tanean Lanjhang = halaman panjang.', 'Shared yard; Tanean Lanjhang = long yard.')],
       ['Kobhung / langghar / kobhung / kobung', T('Bangunan ibadah keluarga di ujung barat; di Pamekasan disebut pula kobung (Hasan, 2008).', 'Family prayer building at the west end; also called kobung in Pamekasan (Hasan, 2008).')],
       [T('Rumah (roma)', 'House (roma)'), T('Rumah tinggal (Maningtyas &amp; Gunawan, 2017).', 'Dwelling (Maningtyas &amp; Gunawan, 2017).')],
       ['Tongghuh', T('Rumah induk keluarga, di barat (Tulistyantoro, 2005; Sattar, 2017).', 'The family\'s parent house, in the west (Tulistyantoro, 2005; Sattar, 2017).')],
       [T('Teras', 'Teras (terrace)'), T('Ruang peralihan antara bagian dalam rumah dan tanean; bagian depan rumah tempat menerima tamu perempuan (Tulistyantoro, 2005).', 'Transition between the house interior and the tanean; the front part where female guests are received (Tulistyantoro, 2005).')],
       ['Dapur, kandhang', T('Dapur dan kandang ternak.', 'Kitchen and livestock stable.')],
       [T('Kompleks hunian kerabat', 'Kin housing compound'), T('Sekelompok rumah keluarga sekerabat dalam satu pekarangan.', 'A group of related family houses in one yard.')],
       [T('Hierarki senioritas', 'Seniority hierarchy'), T('Hubungan urutan generasi, kedudukan keluarga, dan posisi rumah; pola umum barat → timur = tua → muda.', 'The relation of generation order, family standing and house position; general pattern west → east = older → younger.')],
       [T('Utuh / adaptif / terurai', 'Intact / adaptive / decomposed'), T('Kondisi organisasi ruang kompleks (catatan peneliti).', 'Compound spatial-organisation condition (researcher note).')],
       [T('Bertahan / berubah / hilang', 'Retained / changed / lost'), T('Status tiap prinsip ruang di lapangan.', 'Field status of each spatial principle.')],
       ['Bappa–babbhu–guru–rato', T('Konsep hormat kepada bapak, ibu, guru, dan pemerintah (Maningtyas &amp; Gunawan, 2017).', 'Respect owed to father, mother, teacher and ruler (Maningtyas &amp; Gunawan, 2017).')],
       ['Carrier', T('Ruang luar sebagai akar graf akses.', 'Outside space as the root of the access graph.')],
       ['Justified graph', T('Graf akses yang disusun bertingkat menurut kedalaman dari carrier.', 'Access graph arranged in levels by depth from the carrier.')]],
      [5.2, 11.0])
P(T('Lampiran B. Riwayat Versi', 'Appendix B. Version History'), 'h1')
table([[T('Versi', 'Version'), T('Tanggal', 'Date'), T('Perubahan', 'Changes')],
       ['1.7', T('9 Desember 2026', '9 December 2026'), T('3D dan tampak realistis dengan three.js: bayangan, material bertekstur, pintu-jendela, emperan, atap pelana/perisai/sandar, panggung, pagar bambu, pohon; tampak gaya realistis atau gambar garis.', 'Realistic 3D and elevations with three.js: shadows, textured materials, doors and windows, emperan, gable/hipped/lean-to roofs, stilts, bamboo fence, trees; realistic or line-drawing elevations.')],
       ['1.6', T('8 Desember 2026', '8 December 2026'), T('Foto contoh survei Sampang (galeri, balon istilah, penampil layar penuh); templat kasus Ragung dan Gumedeng dari sketsa denah survei; istilah kamar mandi luar.', 'Sampang survey example photos (gallery, term balloons, full-screen viewer); Ragung and Gumedeng case templates from the survey sketches; outdoor bathroom term.')],
       ['1.5', T('8 Desember 2026', '8 December 2026'), T('Rujukan dan data lapangan Sampang (Tutuko & Harsono, 2002); istilah baru: emperan, bale-bale, uksorilokal–matrilokal, parseko, taretan; fungsi bale-bale.', 'Sampang field reference and data (Tutuko & Harsono, 2002); new terms: emperan, bale-bale, uxori-matrilocal, parseko, taretan; bale-bale function.')],
       ['1.4.1', T('8 Desember 2026', '8 December 2026'), T('Panduan diperbarui: gaya gambar dan warna (4.6), ekspor dan balon istilah (4.5), Lampiran C daftar istilah dan rujukan; tab Belajar ditambah bagian Fitur aplikasi.', 'Guide updated: drawing style and colours (4.6), export and term balloons (4.5), Appendix C list of terms and references; Learn tab gains an App features section.')],
       ['1.4', T('8 Desember 2026', '8 December 2026'), T('Ekspor laporan Word, Excel, PDF; simpan Ctrl+S; balon penjelasan istilah dengan rujukan yang dapat diklik.', 'Word, Excel and PDF report export; Ctrl+S save; term balloons with clickable references.')],
       ['1.3', T('8 Desember 2026', '8 December 2026'), T('Denah bergaya gambar arsitektur: dinding tebal, pintu dengan busur ayun, teras bertiang, tanean berpola paving; gaya diagram tetap tersedia.', 'Architectural plan style: thick walls, doors with swing arcs, columned terraces, paved tanean; the diagram style remains available.')],
       ['1.2', T('8 Desember 2026', '8 December 2026'), T('Palet warna lebih kontras: skala kedalaman terang → gelap, warna fungsi lebih tegas, tulisan putih otomatis pada latar gelap.', 'Higher-contrast palette: light → dark depth scale, stronger function colours, automatic white text on dark fills.')],
       ['1.1.1', T('8 Desember 2026', '8 December 2026'), T('Label denah menyesuaikan ukuran kotak dan zoom, nama panjang dipecah baris, garis akses digambar tepi ke tepi.', 'Plan labels fit their boxes and the zoom level, long names wrap, access lines run edge to edge.')],
       ['1.1', T('8 Desember 2026', '8 December 2026'), T('Istilah diselaraskan dengan kajian Tanean Lanjhang (kobhung, tongghuh, teras, hierarki senioritas); fungsi kamar mandi luar, penampung air, gudang; isian kondisi organisasi ruang (utuh/adaptif/terurai) dan catatan status prinsip ruang (bertahan/berubah/hilang); rujukan dilengkapi.', 'Terms aligned with Tanean Lanjhang studies (kobhung, tongghuh, teras, seniority hierarchy); outdoor bathroom, water reservoir and storehouse functions; compound condition field (intact/adaptive/decomposed) and principle-status notes (retained/changed/lost); references completed.')],
       ['1.0.1', T('8 Desember 2026', '8 December 2026'), T('Nama aplikasi menjadi Tanean Lanjhang Depth Calculation; ejaan istilah diseragamkan menjadi "Tanean Lanjhang".', 'App renamed Tanean Lanjhang Depth Calculation; the term is spelled "Tanean Lanjhang" throughout.')],
       ['1.0', T('8 Desember 2026', '8 December 2026'), T('Rilis pertama: denah 2D, graf akses dan justified graph, tabel sintaksis ruang, uji pola tatanan massa (8 indikator), model 3D dan tampak, tiga templat, materi Belajar, cara mengutip, buku panduan akademik Indonesia dan Inggris.', 'First release: 2D plan, access graph and justified graph, space syntax table, mass-arrangement pattern test (8 indicators), 3D model and elevations, three templates, Learn material, citation guide, academic guidebook in Indonesian and English.')]],
      [1.6, 3.2, 11.4])
P('', 'body')
P(T('Lampiran C. Istilah dan Rujukan pada Balon Penjelasan', 'Appendix C. Terms and References in the Explanation Balloons'), 'h1')
P(T('Daftar berikut sama dengan isi balon yang muncul saat istilah bergaris titik diklik di aplikasi. Tautan rujukan di aplikasi mengarah ke laman DOI atau jurnal yang tercantum di Daftar Pustaka.',
    'The list below matches the balloons that open when a dotted-underlined term is clicked in the app. The balloon text in the app is in Indonesian; reference links point to the DOI or journal pages listed in the References.'))
_G = json.load(open('/home/claude/guide/terms.json'))
_short = {'hillier': 'Hillier & Hanson (1984)', 'tulis': 'Tulistyantoro (2005)', 'sattar': 'Sattar (2017)', 'heng': 'Heng & Kusuma (2013)', 'hasan': 'Hasan (2008)', 'humaidi': 'Humaidi (2020)', 'maning': 'Maningtyas & Gunawan (2017)', 'setiani': 'Setiani dkk. (2022)', 'santoso': 'Santoso & Setyabudi (2025)', 'ramadhani': 'Ramadhani dkk. (2024)', 'asikin': 'Asikin dkk. (2020)', 'safeyah': 'Safeyah dkk. (2018)', 'tutuko02': 'Tutuko & Harsono (2002)'}
_rows = [[T('Istilah', 'Term'), T('Penjelasan', 'Explanation (as shown in the app, Indonesian)'), T('Rujukan', 'References')]]
for _t in _G['terms']:
    _rows.append([_t['t'], _t['d'], '; '.join(_short[k] for k in _t['r']) or T('— (catatan peneliti)', '— (researcher note)')])
table(_rows, [3.4, 9.0, 3.8])
P(T('Dibuat oleh Pindo Tutuko', 'Created by Pindo Tutuko'), 'cap')

doc.multiBuild(S)
print('ok', OUT)
