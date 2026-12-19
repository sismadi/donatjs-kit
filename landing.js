/* Landing generik: seluruh isi dibaca dari appLanding (config.js) + tabel katalog di <aplikasi>.data.js; tidak ada teks atau tabel domain di kode ini.
   Aktif hanya bila appLanding ada, jadi aplikasi lain tidak terpengaruh (pola katalog.js). Rute: landing/landing/1 (juga dipasang sebagai beranda/beranda/1 bila modul beranda tidak dimuat).
   Dirender dari komponen bersama: ui.navbar + ui.slider (menu atas, hero), ui.renderKpi (angka), kartu .card.shadow berlatar ikon svg/ (gaya DonatJS),
   ui.filter + ui.paging (katalog), ui.table + ui.badge + ui.btn (simulasi alur), ui.uang (harga). Gaya tambahan sedikit: landing.css (variabel tema, tanpa hex).
   Tipe bagian (appLanding.bagian): angka | sim | banding | langkah | kartu | katalog | tag | harga | faq | cta; format lengkap di kepala config.js.
   Opsi ikon latar kartu bertingkat: item > bagian > appLanding > bawaan. Kunci: ikonPos (kb | ka | ki), ikonUkuran (px), ikonWarna, ikonOpasitas (0-1),
   ikonAnimasi (spin | float | pulse), ikonPutar (derajat), ikonTampil (false = sembunyikan). Kelas posisi dan variabel CSS ada di landing.css.
   Tema (appLanding.tema = {palet, font, sudut, kartu}): palet dipasang di body (data-palet; definisi warna di style.css), font/sudut/kartu di pembungkus .lp-solo (aturan di landing.css).
   Gerak (appLanding.gerak = {hero, latar, kartu}): parallax dan interaksi kartu, opt-in; lihat controller.gerak.
   Hero (appLanding.hero = {layout, foto}; slides[] boleh menimpa layout, foto, fotoAlt): layout split (bawaan) | tengah | polos | foto. Foto hanya URL https, data:image, atau jalur dari akar situs.
   Mesin bersama: lp.buat(config, nama) mengembalikan satu instance (model, view, controller.html/pasang). landing = lp.buat(appLanding, 'landing');
   beranda.js membuat instance sendiri dari appBeranda (beranda.lpCfg) sehingga hero, tema, gerak, dan bagian beranda memakai kode yang sama.
   Pemakai mesin boleh menambah tipe bagian lewat config.tipe = {nama: function(b, M) -> html} dan penanda teks lewat config.teksFn; config.seo = false mematikan JSON-LD.
   Menambah bagian = menambah entri data. Tipe bagian baru = satu fungsi di M.view.bagian. Komponen bersama: lihat ui di app.js. */
(function() {
    // mesin landing bersama: lp.buat(config, nama) -> {model, view, controller}. nama = jalur global instance (dipakai atribut onclick).
    // Dipakai landing (appLanding) dan beranda.js (appBeranda yang memakai kunci landing); lihat beranda.lpCfg.
    var lp = window.lp = {};
    lp.buat = function(A, nama) {
    var e = ui.esc, M = { nama: nama };
    M.st = { f: {}, list: { q: '', rpp: A.rpp || 10, page: 1 }, sim: null, defs: null };

    // bagian pertama menurut tipe (kosong bila tidak ada)
    var cari1 = function(t) { return A.bagian.filter(function(b) { return b.tipe === t; })[0]; };

    M.model = {
        katalog: function() { return cari1('katalog'); },
        // semua baris katalog; kunci asing ikut terbaca (ui.baris2)
        all: function() { var k = cari1('katalog'); return k ? ui.baris(k.tb).map(function(r) { return ui.baris2(k.tb, r); }) : []; },
        rows: function() { var k = cari1('katalog'); return ui.filterRows(M.model.all(), M.view.defs(), M.st.f, M.st.list.q, ui.cariDasar(k.tb)); },
        // semua paket harga dari bagian bertipe harga
        paket: function() { return A.bagian.filter(function(b) { return b.tipe === 'harga'; }).reduce(function(a, b) { return a.concat(b.paket); }, []); },
        minHarga: function() { return Math.min.apply(null, M.model.paket().map(function(p) { return p.harga; })); },
        // posisi ikon latar: argumen pertama yang terisi (item, bagian), lalu appLanding.ikonPos, lalu kb (kanan bawah, bawaan donat.css)
        pos: function() {
            var a = Array.prototype.slice.call(arguments).filter(Boolean);
            return a[0] || A.ikonPos || 'kb';
        },
        // tema: daftar nilai sah; di luar daftar = bawaan (tanpa atribut). laut, sans, bayangan = bawaan, tanpa aturan CSS
        TEMA: { palet: ['laut', 'hutan', 'senja', 'anggur', 'batu', 'mawar', 'emas'], font: ['sans', 'serif', 'mono'], sudut: ['tajam', 'bulat'], kartu: ['datar', 'garis', 'bayangan'] },
        tema: function(k) { var v = (A.tema || {})[k]; return M.model.TEMA[k].indexOf(v) >= 0 ? v : ''; },
        // gerak (appLanding.gerak = {hero, latar, kartu}): efek parallax dan interaktif, opt-in; nilai di luar daftar diabaikan
        GERAK: { hero: ['geser'], latar: ['geser'], kartu: ['angkat'], teks: ['geser'] },
        gerak: function(k) { var v = (A.gerak || {})[k]; return M.model.GERAK[k].indexOf(v) >= 0 ? v : ''; },
        // layout hero: per slide (x.layout), lalu appLanding.hero.layout; selain tengah | polos | foto = split (bawaan)
        layout: function(x) { var l = x.layout || (A.hero || {}).layout; return ['tengah', 'polos', 'foto'].indexOf(l) >= 0 ? l : 'split'; },
        // URL foto: hanya https, data:image, atau jalur dari akar situs; selain itu kosong (mencegah javascript: dan skema lain)
        gambar: function(u) { u = String(u || '').trim(); return /^(https:\/\/|data:image\/(png|jpe?g|webp|gif|avif)[;,]|\/(?!\/))/i.test(u) ? u : ''; },
        // opsi ikon kartu: tiap kunci diambil dari item (x), lalu bagian (b), lalu appLanding (yang pertama terisi)
        ik: function(x, b) {
            var o = {};
            [['pos', 'ikonPos'], ['ukuran', 'ikonUkuran'], ['warna', 'ikonWarna'], ['opa', 'ikonOpasitas'], ['anim', 'ikonAnimasi'], ['putar', 'ikonPutar'], ['tampil', 'ikonTampil']].forEach(function(p) {
                o[p[0]] = [x, b, A].map(function(s) { return s && s[p[1]]; }).filter(function(v) { return v !== undefined && v !== null && v !== ''; })[0];
            });
            return o;
        },
        // isi data-src ikon (svg.js): nama/ukuran/warna//animasi; opasitas dan rotasi lewat CSS (M.model.gaya)
        src: function(ikon, ik) {
            var u = Number(ik.ukuran) > 0 ? Math.round(ik.ukuran) : 150, s = e(ikon) + '/' + u + 'x' + u;
            return ik.warna || ik.anim ? s + '/' + e(ik.warna || '') + '//' + e(ik.anim || '') : s;
        },
        // variabel CSS pada .card (landing.css membacanya); kosong = nilai bawaan
        gaya: function(ik) {
            var s = '';
            if (ik.opa !== undefined && isFinite(ik.opa)) { s += '--ikonOpa:' + Number(ik.opa) + ';'; }
            if (ik.putar !== undefined && isFinite(ik.putar)) { s += '--ikonPutar:' + Number(ik.putar) + 'deg;'; }
            return s ? ' style="' + s + '"' : '';
        },
        // judul: [[kata]] diberi warna tema (<em>); teks sudah di-escape lebih dulu, jadi aman
        sorot: function(t) { return e(M.model.teks(t)).replace(/\[\[(.+?)\]\]/g, '<em>$1</em>'); },
        // kelas posisi untuk elemen kartu; kb = bawaan, tanpa kelas
        kelasPos: function(p) { return p && p !== 'kb' ? ' ik-' + e(p) : ''; },
        // {demo} dan {kontak} -> alamat dasar
        alamat: function(u) { return String(u == null ? '' : u).replace(/\{kontak\}/g, A.kontak || '').replace(/\{demo\}/g, A.demo || ''); },
        // {aplikasi} = jumlah baris katalog, {harga} = paket termurah
        // A.teksFn (opsional) = penanda tambahan dari pemakai mesin ini, mis. {tunggu} di beranda
        teks: function(t) {
            t = A.teksFn ? A.teksFn(t) : String(t);
            if (t.indexOf('{aplikasi}') >= 0) { t = t.replace(/\{aplikasi\}/g, M.model.all().length); }
            if (t.indexOf('{harga}') >= 0) { t = t.replace(/\{harga\}/g, ui.uang(M.model.minHarga())); }
            return t;
        },
        // data terstruktur (JSON-LD) dari data yang sama: Product, FAQPage, ItemList
        ld: function() {
            var k = cari1('katalog'), rows = k ? ui.baris(k.tb) : [], hs = M.model.paket().map(function(p) { return p.harga; }), faq = cari1('faq'), g = [];
            g.push({ '@type': 'Product', name: appInfo.nama, description: appInfo.deskripsi, brand: { '@type': 'Brand', name: A.merek }, category: 'Template aplikasi web',
                offers: hs.length ? { '@type': 'AggregateOffer', priceCurrency: 'IDR', lowPrice: Math.min.apply(null, hs), highPrice: Math.max.apply(null, hs), offerCount: hs.length, availability: 'https://schema.org/InStock' } : undefined });
            if (faq) { g.push({ '@type': 'FAQPage', mainEntity: faq.item.map(function(q) { return { '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } }; }) }); }
            if (k) {
                g.push({ '@type': 'ItemList', name: 'Demo aplikasi ' + A.merek, numberOfItems: rows.length,
                    itemListElement: rows.map(function(r, i) { return { '@type': 'ListItem', position: i + 1, name: r.nama, url: A.demo + r[k.kunci] }; }) });
            }
            return { '@context': 'https://schema.org', '@graph': g };
        },
        // simulasi alur: keadaan awal dari config
        simAwal: function(b) {
            return { tiket: b.sim.tiket.map(function(t) { return { no: t[0], nama: t[1], status: t[2], lk: t[3] || 0 }; }), seq: b.sim.tiket.length, lk: 1 };
        }
    };

    M.view = {
        // definisi filter katalog dari kolom pengelompok (chip), dibuat sekali
        defs: function() { if (!M.st.defs) { var k = cari1('katalog'); M.st.defs = ui.filterDefs(k.tb, [k.per], k.per); } return M.st.defs; },
        bar: function() {
            var k = cari1('katalog');
            return { fn: '' + M.nama + '.controller.filter', st: M.st.f, l: M.st.list, defs: M.view.defs(), rows: M.model.all, kolom: ui.cariDasar(k.tb), cari: { fn: '' + M.nama + '.controller.kset', ph: k.cari } };
        },
        // atribut tema pada pembungkus .lp-solo (font, sudut, kartu); palet dipasang di body oleh controller.tema
        atribut: function() {
            return ['font', 'sudut', 'kartu'].map(function(k) { var v = M.model.tema(k); return v ? ' data-' + k + '="' + v + '"' : ''; }).join('');
        },

        // variabel CSS hero pada .lp-solo: tinggi tetap slide (hero.tinggi, hero.tinggiPonsel) dan kepekatan lapisan foto (hero.gelap); landing.css membacanya
        ukuran: function() {
            var h = A.hero || {}, s = '', tinggi = function(v) { return typeof v === 'number' && v > 0 ? v + 'px' : (/^\d*\.?\d+(px|vh|rem|em)$/.test(String(v)) ? String(v) : ''); };
            if (tinggi(h.tinggi)) { s += '--lpT:' + tinggi(h.tinggi) + ';'; }
            if (tinggi(h.tinggiPonsel)) { s += '--lpTp:' + tinggi(h.tinggiPonsel) + ';'; }
            if (h.gelap !== undefined && h.gelap !== null && h.gelap !== '' && isFinite(h.gelap)) { s += '--lpGelap:' + Math.max(0, Math.min(1, Number(h.gelap))) + ';'; }
            return s ? ' style="' + s + '"' : '';
        },
        // kartu gaya DonatJS: latar ikon svg/ (pola ui.renderKpi); isi = html yang sudah aman
        // o = { kol, kelas, ik }: ik = opsi ikon dari M.model.ik (pos, ukuran, warna, opa, anim, putar, tampil); tanpa ik = bawaan appLanding
        kartu: function(ikon, judul, isi, o) {
            o = o || {};
            var ik = o.ik || M.model.ik(null, null);
            var kelas = (o.kelas ? ' ' + o.kelas : '') + M.model.kelasPos(M.model.pos(ik.pos));
            var img = ik.tampil === false || !ikon ? '' : '<img data-src="?' + M.model.src(ikon, ik) + '" alt="">';
            // o.tujuan = kartu dapat diklik (tujuan seperti tombol: #id, https, kunci menu, atau rute app/modul/1)
            var klik = o.tujuan ? ' role="link" tabindex="0" onclick="' + M.nama + '.controller.buka(\'' + e(o.tujuan) + '\')"' : '';
            return '<div class="' + (o.kol || 'col-1-3') + '"><div class="card shadow' + kelas + (klik ? ' lp-klik' : '') + '"' + M.model.gaya(ik) + klik + '>' + img + '<strong>' + judul + '</strong><div class="artikel">' + isi + '</div></div></div>';
        },
        // kartu hasil ui.renderKpi (bagian angka): terapkan opsi ikon dengan mengganti kelas dan gambarnya
        kpiIkon: function(h, ikon, ik) {
            var nm = String(ikon || '').replace('?', '').split('/')[0], kelas = M.model.kelasPos(M.model.pos(ik.pos));
            var img = ik.tampil === false || !nm ? '' : '<img data-src="?' + M.model.src(nm, ik) + '" alt="">';
            return h.replace('class="card shadow"', function() { return 'class="card shadow' + kelas + '"' + M.model.gaya(ik); })
                .replace(/<img data-src="[^"]*" alt="">/, function() { return img; });
        },
        // tombol hero dan penutup: n = urutan (pertama menonjol, berikutnya garis)
        tombol: function(t, n) {
            return '<button type="button" class="lp-btn ' + (n ? 'lp-btn-ghost' : 'lp-btn-accent') + '" onclick="' + M.nama + '.controller.buka(\'' + e(t[1]) + '\')">' + e(t[0]) + '</button>';
        },
        // daftar bercentang: item = teks atau [teks, 1|0]; 0 = tidak termasuk (ikon x, redup)
        ul: function(items, ikon, kelas) {
            return '<ul class="lp-ul' + (kelas ? ' ' + kelas : '') + '">' + items.map(function(x) {
                var s = typeof x === 'string' ? [x, 1] : x;
                return '<li' + (s[1] ? '' : ' class="tidak"') + '><img data-src="?' + (s[1] ? e(ikon) : 'x') + '/20x20" alt=""><span>' + e(M.model.teks(s[0])) + '</span></li>';
            }).join('') + '</ul>';
        },
        kepala: function(b) {
            // b.tombol = [[label, tujuan], [label, tujuan]]: dua tombol di bawah teks (pertama terisi, kedua bergaris)
            // hanya array: pada tipe katalog, tombol = teks tombol kartu aplikasi (string), bukan tombol bagian
            var aksi = Array.isArray(b.tombol) ? '<div class="lp-aksi-sec">' + b.tombol.map(function(t, i) {
                return '<button type="button" class="lp-btn ' + (i ? 'lp-btn-garis' : 'lp-btn-solid') + '" onclick="' + M.nama + '.controller.buka(\'' + e(t[1]) + '\')">' + e(M.model.teks(t[0])) + '</button>';
            }).join('') + '</div>' : '';
            return '<span class="lp-pill">' + e(b.eyebrow) + '</span><h2>' + M.model.sorot(b.judul) + '</h2>' + (b.teks ? '<p class="lp-sub">' + e(M.model.teks(b.teks)) + '</p>' : '') + aksi;
        },
        // latar ikon besar samar di belakang satu bagian: b.latar = nama ikon, b.latarPos = ka (bawaan) | kb | ki
        latar: function(b) {
            return b.latar ? '<span class="lp-latar ik-' + e(b.latarPos || 'ka') + '"><img data-src="?' + e(b.latar) + '/520x520" alt=""></span>' : '';
        },
        // jarak bagian: b.jarak = "atas" atau ["atas","bawah"] (satuan CSS, boleh negatif untuk merapatkan, mis. "-24px"); tanpa jarak = tidak ada pembungkus
        jarak: function(b, h) {
            if (b.jarak == null) { return h; }
            // angka polos (mis. 24 atau "24") dianggap px; satuan lain (rem, %, ...) ditulis lengkap
            var j = [].concat(b.jarak).map(function(v) { v = String(v).replace(/[^-\w.%() ]/g, ''); return /^-?\d*\.?\d+$/.test(v) ? v + 'px' : v; }), s = '';
            if (j[0]) { s += 'margin-top:' + j[0] + ';'; }
            if (j[1]) { s += 'margin-bottom:' + j[1] + ';'; }
            return '<div class="lp-jarak" style="' + s + '">' + h + '</div>';
        },
        sec: function(b, isi) { return '<section class="lp-section"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '>' + M.view.latar(b) + M.view.kepala(b) + isi + '</section>'; },

        navbar: function() {
            var t = (A.nav || {}).tombol;
            if (!t) { return ui.navbar(A.merek, (A.nav || {}).tautan || []); }
            return ui.navbar(A.merek, A.nav.tautan || [], '<button type="button" class="lp-btn lp-btn-solid" onclick="' + M.nama + '.controller.buka(\'' + e(t[1]) + '\')">' + e(t[0]) + '</button>');
        },
        slider: function() {
            return ui.slider(A.slides.map(function(x, i) {
                var lay = M.model.layout(x), foto = lay === 'foto' ? M.model.gambar(x.foto || (A.hero || {}).foto) : '';
                if (lay === 'foto' && !foto) { lay = 'split'; }   // layout foto tanpa gambar yang sah: kembali ke bawaan
                return { kelas: x.kelas + (lay === 'split' ? '' : ' lh-' + lay), isi: (foto ? '<img class="lp-foto" src="' + e(foto) + '" alt="' + e(x.fotoAlt || '') + '"' + (i ? ' loading="lazy"' : '') + '>' : '') +
                    '<div class="lp-slide-text"><span class="lp-pill">' + e(x.pill || A.merek) + '</span><h1>' + M.model.sorot(x.judul) + '</h1><p>' + e(M.model.teks(x.teks)) + '</p><div class="lp-aksi">' + (x.tombol || []).map(M.view.tombol).join('') + '</div></div>' +
                    '<div class="lp-slide-art">' + (x.ikonPos ? '<span class="lp-hero-bg ik-' + e(x.ikonPos) + '"><img data-src="?' + e(x.latar || x.art) + '/460x460" alt=""></span>' : '') + '<span class="lp-ikon"><img data-src="?' + e(x.art) + '/150x150" alt=""></span></div>' };
            }), A.detik || 6);
        },
        footer: function() {
            var f = A.footer || {};
            return '<footer class="lp-foot">' + (f.tautan || []).map(function(t) { return '<a href="' + e(M.model.alamat(t[1])) + '">' + e(t[0]) + '</a>'; }).join(' &middot; ') + '</footer>';
        },

        // isi tabel simulasi alur: status[0] awal, status[1] diproses, status[2] selesai
        simIsi: function() {
            var s = cari1('sim').sim, st = M.st.sim, S = s.status;
            var cur = st.tiket.filter(function(t) { return t.status === S[1]; })[0], tunggu = st.tiket.some(function(t) { return t.status === S[0]; });
            var rows = st.tiket.map(function(t, i) { return { id: i + 1, no: t.no, nama: t.nama, status: t.status }; });
            return '<small>' + e(s.sedang) + '</small><div class="kpi-val">' + (cur ? e(cur.no) + ' <small>' + e(s.ke) + ' ' + cur.lk + '</small>' : '-') + '</div>' +
                ui.table([{ t: 'No', k: 'no' }, { t: 'Nama', k: 'nama' }, { t: 'Status', v: function(r) { return ui.badge(r.status, ui.warna(r.status)); } }], rows) +
                '<div class="aksi-bar">' + ui.btn(s.tambah, 'plus', '' + M.nama + '.controller.simTambah()', true) + ui.btn(s.lanjut, 'next', '' + M.nama + '.controller.simLanjut()', !!(cur || tunggu), 'Info') + '</div>' +
                '<small>' + e(s.catatan) + ' <a href="javascript:void(0)" onclick="' + M.nama + '.controller.buka(\'' + e(s.buka[1]) + '\')">' + e(s.buka[0]) + '</a></small>';
        },

        // satu fungsi per tipe bagian
        bagian: {
            // slider hero (appLanding.slides) di urutan bagian ini; tanpa entri ini slider tetap di atas
            slide: function() { return M.view.slider(); },
            // kartu angka lewat ui.renderKpi (app.js); opsi ikon diterapkan per kartu di sini
            angka: function(b) {
                return '<div class="row card-container lp-angka">' + b.item.map(function(x) {
                    return M.view.kpiIkon(ui.renderKpi([{ nama: x.nama, icon: x.icon, isi: M.model.teks(x.isi), info: x.info }]), x.icon, M.model.ik(x, b));
                }).join('') + '</div>';
            },
            sim: function(b) {
                var s = b.sim;
                return '<section class="lp-section"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '>' + M.view.latar(b) + '<div class="lp-about"><div>' + M.view.kepala(b) + '</div>' +
                    '<div class="row card-container">' + M.view.kartu('donat', e(s.judul) + ' <span class="badge">' + e(s.label) + '</span>', '<div id="lp-sim-isi">' + M.view.simIsi() + '</div>', { kol: 'col-1-1', kelas: 'lp-diam', ik: M.model.ik(s, b) }) + '</div></div></section>';
            },
            // dua kartu berdampingan: kiri (coret = teks dicoret) dan kanan
            banding: function(b) {
                var k = b.kiri, n = b.kanan;
                return M.view.sec(b, '<div class="row card-container lp-banding">' +
                    M.view.kartu(k.ikon, e(k.judul), M.view.ul(k.item, k.ikon, k.coret ? 'coret' : ''), { kol: 'col-1-2', ik: M.model.ik(k, b) }) +
                    M.view.kartu(n.ikon, e(n.judul), M.view.ul(n.item, n.ikon), { kol: 'col-1-2', ik: M.model.ik(n, b) }) + '</div>');
            },
            // cara kerja: pohon berkas + cuplikan config di kiri, langkah bernomor di kanan (pola alur landing kit)
            langkah: function(b) {
                return '<section class="lp-section"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '>' + M.view.latar(b) + '<div class="lp-about"><div>' + M.view.kepala(b) +
                    // tree dan kode opsional (tanpa keduanya, hanya judul dan teks di kiri)
                    (b.tree ? '<pre class="lp-kode">' + e(b.tree.join('\n')) + '</pre>' : '') + (b.kode ? '<pre class="lp-kode">' + e(b.kode.join('\n')) + '</pre>' : '') + '</div>' +
                    '<ul>' + b.langkah.map(function(x, i) { return '<li><b>' + (i + 1) + '. ' + e(x[0]) + '</b><br><small>' + e(M.model.teks(x[1])) + '</small></li>'; }).join('') + '</ul></div></section>';
            },
            kartu: function(b) {
                return M.view.sec(b, '<div class="row card-container">' + b.item.map(function(x) {
                    return M.view.kartu(x.ikon, e(x.judul), '<p>' + e(M.model.teks(x.teks)) + '</p>' + (x.info ? '<small class="lp-info">' + e(x.info) + '</small>' : ''), { kol: 'col-1-' + (b.kolom || 3), ik: M.model.ik(x, b), tujuan: x.tujuan });
                }).join('') + '</div>');
            },
            katalog: function(b) {
                return M.view.sec(b, '<div class="lp-filter">' + ui.filter(M.view.bar()) + '</div><div id="lp-apps" class="row card-container"></div><div id="lp-paging" class="gpaging"></div>');
            },
            tag: function(b) { return M.view.sec(b, '<div class="lp-tags">' + b.item.map(function(x) { return '<span>' + e(x) + '</span>'; }).join('') + '</div>'); },
            harga: function(b) {
                var btn = function(t, pick) { return ui.btn(t[0], 'cart', M.nama + ".controller.buka('" + e(t[1]) + "')", true, pick ? 'Edit' : 'Info'); };
                var paket = b.paket.map(function(p) {
                    return M.view.kartu(p.ikon, e(p.nama), (p.tag ? '<span class="badge">' + e(p.tag) + '</span>' : '') + '<div class="kpi-val">' + ui.uang(p.harga) + '</div><small>' + e(p.ket) + '</small>' +
                        M.view.ul(p.isi, 'check') + btn(p.tombol, p.pick), { kelas: p.pick ? 'lp-pick' : '', ik: M.model.ik(p, b) });
                }).join('');
                var s = b.khusus, khusus = s ? M.view.kartu(s.ikon, e(s.nama), '<p>' + e(M.model.teks(s.teks)) + '</p><div class="kpi-val">' + ui.uang(s.harga) + '</div>' + btn(s.tombol), { kol: 'col-1-1', ik: M.model.ik(s, b) }) : '';
                return M.view.sec(b, '<div class="row card-container">' + paket + '</div>' + (khusus ? '<div class="row card-container">' + khusus + '</div>' : '') + (b.catatan ? '<p class="lp-sub">' + e(b.catatan) + '</p>' : ''));
            },
            faq: function(b) {
                return M.view.sec(b, '<div class="lp-faq">' + b.item.map(function(q, i) {
                    return '<div class="lp-faq-item" id="lp-q' + i + '"><button type="button" aria-expanded="false" onclick="' + M.nama + '.controller.faq(' + i + ')">' + e(q[0]) + '<i></i></button><p>' + e(q[1]) + '</p></div>';
                }).join('') + '</div>');
            },
            // kartu ajakan: ikon latar besar (b.ikon, bawaan donat) di posisi b.ikonPos
            cta: function(b) {
                return '<div class="lp-cta' + M.model.kelasPos(M.model.pos(b.ikonPos)) + '"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '><img data-src="?' + e(b.ikon || 'donat') + '/460x460" alt=""><h2>' + e(b.judul) + '</h2><p>' + e(b.teks) + '</p><div>' + b.tombol.map(M.view.tombol).join('') + '</div></div>';
            }
        },

        // kartu satu aplikasi katalog; ikon menurut kelompok
        app: function(r, k) {
            var ik = (k.ikon && k.ikon[r[k.per]]) || k.ikonBawaan || 'database', u = A.demo + r[k.kunci];
            return M.view.kartu(ik, e(r.nama), '<p>' + e(r[k.desk]) + '</p><small>' + e(u.replace(/^https?:\/\//, '')) + '</small>' +
                ui.btn(k.tombol, 'next', M.nama + ".controller.buka('" + e(u) + "')", true, 'Info'), { kol: 'col-1-2', ik: M.model.ik(null, k) });
        }
    };

    M.controller = {
        // palet di body (bukan .lp-solo): svg.js membaca warna ikon dari body, jadi harus dipasang SEBELUM html disisipkan
        tema: function() {
            var w = M.model.tema('palet');
            if (w) { document.body.setAttribute('data-palet', w); } else { document.body.removeAttribute('data-palet'); }
        },
        // html seluruh halaman (menu atas, hero, bagian, footer); palet dipasang lebih dulu karena svg.js membaca warna dari body
        html: function() {
            window.lpAktif = A;   // gen.js (ilustrasi hero) membaca konfigurasi aktif dari sini bila tidak ada appLanding
            M.controller.tema();
            var sim = cari1('sim'); if (sim) { M.st.sim = M.model.simAwal(sim); }
            M.st.list.page = 1;
            // slider di atas (bawaan) kecuali ada bagian {"tipe":"slide"}: slider dirender di urutan itu
            var slideDiBagian = A.bagian.some(function(b) { return b.tipe === 'slide'; });
            // tipe bagian: bawaan mesin (M.view.bagian), lalu A.tipe[tipe](b, M) dari pemakai mesin (mis. kpi dan menu di beranda)
            var tipe = function(t) { return M.view.bagian[t] || (A.tipe || {})[t] || function() { return ''; }; };
            return '<div class="lp lp-solo"' + M.view.atribut() + M.view.ukuran() + '>' + M.view.navbar() + (slideDiBagian ? '' : M.view.slider()) +
                A.bagian.map(function(b) { return M.view.jarak(b, tipe(b.tipe)(b, M)); }).join('') + M.view.footer() + '</div>';
        },
        // langkah sesudah html masuk ke halaman
        pasang: function() {
            M.controller.logo();
            if (d.gebi('lp-apps')) { M.controller.draw(); }
            ui.gambar(); ui.sliderMulai(); if (A.seo !== false) { M.controller.seo(); } M.controller.gerak();
        },
        landing: function() { d.gebi('content').innerHTML = M.controller.html(); M.controller.pasang(); },
        view: function() { M.controller.landing(); },
        // parallax dan interaksi (appLanding.gerak); mati bila tidak diisi atau pengguna memilih prefers-reduced-motion. Pendengar lama dilepas tiap render.
        //   hero:  geser  = foto dan ikon latar hero bergeser lebih lambat dari gulir
        //   latar: geser  = ikon latar bagian bergeser berbeda dari isinya
        //   teks:  geser  = teks hero dan judul bagian bergerak lebih cepat dari gulir (teks hero juga memudar)
        //   kartu: angkat = kartu miring dan terangkat sedikit mengikuti kursor (mouse saja; kartu simulasi dikecualikan)
        gerak: function() {
            var s = M.st, root = d.gebi('content').querySelector('.lp-solo');
            if (s.gOff) { s.gOff(); s.gOff = null; }
            var h = M.model.gerak('hero'), l = M.model.gerak('latar'), k = M.model.gerak('kartu'), t = M.model.gerak('teks');
            if (!root || !(h || l || k || t) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { return; }
            var off = [], tunggu = false, kelas = [];
            var jepit = function(v, m) { return Math.max(-m, Math.min(m, v)); };
            var semua = function(sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };
            var geser = function(x, y) { x.style.setProperty('--gy', y.toFixed(1) + 'px'); };
            var hitung = function() {
                tunggu = false; var vh = window.innerHeight || 800;
                if (h) {
                    semua('.lp-foto', function(x) { var r = x.parentNode.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; } geser(x, jepit(-r.top * .3, r.height * .19)); });
                    semua('.lp-hero-bg', function(x) { var r = (x.closest('.lp-slider') || x.parentNode).getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; } geser(x, jepit(-r.top * .3, 110)); });
                }
                if (l) { semua('.lp-latar', function(x) { var r = x.parentNode.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; } geser(x, jepit((vh / 2 - r.top - r.height / 2) * .2, 140)); }); }
                if (t) {
                    // teks hero naik lebih cepat dari gulir dan memudar saat slide meninggalkan layar
                    semua('.lp-slide-text', function(x) {
                        var r = (x.closest('.lp-slider') || x.parentNode).getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; }
                        geser(x, jepit(r.top * .25, 90)); x.style.setProperty('--go', Math.max(0, Math.min(1, 1 + r.top / (r.height * .8))).toFixed(2));
                    });
                    // judul bagian (label, h2, subteks) bergerak sedikit lebih cepat dari gulir; posisi dihitung dari bagian induk agar tidak ikut tergeser oleh transform sendiri
                    semua('.lp-section .lp-pill, .lp-section h2, .lp-section .lp-sub', function(x) {
                        var r = x.closest('.lp-section').getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; }
                        geser(x, jepit((r.top + 80 - vh * .6) * .1, 45));
                    });
                }
            };
            var jadwal = function() { if (!tunggu) { tunggu = true; window.requestAnimationFrame(hitung); } };
            if (h) { kelas.push('lp-g-hero'); }
            if (l) { kelas.push('lp-g-latar'); }
            if (t) { kelas.push('lp-g-teks'); }
            if (h || l || t) {
                // capture: event scroll tidak menggelembung, jadi tanpa capture gulir di dalam wadah (.main, .content) tidak terdeteksi; load = hitung ulang setelah gambar dan font selesai
                window.addEventListener('scroll', jadwal, { passive: true, capture: true }); window.addEventListener('resize', jadwal); window.addEventListener('load', jadwal);
                off.push(function() { window.removeEventListener('scroll', jadwal, true); window.removeEventListener('resize', jadwal); window.removeEventListener('load', jadwal); });
                hitung();
            }
            if (k) {
                kelas.push('lp-g-kartu');
                var kar = function(ev) {
                    if (ev.pointerType && ev.pointerType !== 'mouse') { return; }
                    var c = ev.target.closest && ev.target.closest('.card.shadow:not(.lp-diam)'); if (!c) { return; }
                    var r = c.getBoundingClientRect();
                    c.style.setProperty('--ry', (((ev.clientX - r.left) / r.width - .5) * 8).toFixed(2) + 'deg');
                    c.style.setProperty('--rx', ((.5 - (ev.clientY - r.top) / r.height) * 8).toFixed(2) + 'deg');
                    c.style.setProperty('--ty', '-4px');
                };
                var lepas = function(ev) {
                    var c = ev.target.closest && ev.target.closest('.card.shadow');
                    if (c && !c.contains(ev.relatedTarget)) { ['--rx', '--ry', '--ty'].forEach(function(p) { c.style.removeProperty(p); }); }
                };
                root.addEventListener('pointermove', kar); root.addEventListener('pointerout', lepas);
                off.push(function() { root.removeEventListener('pointermove', kar); root.removeEventListener('pointerout', lepas); });
            }
            kelas.forEach(function(c) { root.classList.add(c); });
            s.gOff = function() { off.forEach(function(f) { f(); }); kelas.forEach(function(c) { root.classList.remove(c); }); };
        },
        // ikon logo di depan nama merek pada navbar (appLanding.logo = nama ikon); mencari elemen daun yang teksnya = merek, tanpa bergantung pada kelas ui.navbar
        logo: function() {
            var nb = d.gebi('lpnav'); if (!A.logo || !nb) { return; }
            var el = Array.prototype.slice.call(nb.querySelectorAll('*')).filter(function(x) { return !x.children.length && x.textContent.trim() === A.merek; })[0];
            if (el) { el.insertAdjacentHTML('afterbegin', '<span class="lp-logo"><img data-src="?' + e(A.logo) + '/28x28" alt=""></span>'); }
        },

        // tujuan tombol: #id = gulir, http(s) = tab baru, selain itu pindah halaman
        buka: function(u) {
            u = M.model.alamat(u);
            if (u.charAt(0) === '#') { ui.gulir(u.slice(1)); }
            else if (/^https?:/.test(u)) { window.open(u, '_blank', 'noopener'); }
            // kunci menu (menuData.rute) atau rute kit app/modul/halaman: pindah di dalam aplikasi, bukan muat ulang
            else if (window.menu && menu.RUTE && menu.RUTE[u] && window.navigate) { navigate(menu.RUTE[u]); }
            else if (window.navigate && /^[\w-]+\/[\w-]+\/[\w-]+$/.test(u)) { navigate(u); }
            else if (u) { window.location.href = u; }
        },
        faq: function(i) {
            var el = d.gebi('lp-q' + i); if (!el) { return; }
            var on = !el.classList.contains('open');
            el.classList.toggle('open', on); el.querySelector('button').setAttribute('aria-expanded', on ? 'true' : 'false');
        },
        // JSON-LD dari data yang sama (pengganti blok statis); ditulis ulang tiap render
        seo: function() {
            var s = d.gebi('lp-ld');
            if (!s) { s = document.createElement('script'); s.id = 'lp-ld'; s.type = 'application/ld+json'; document.head.appendChild(s); }
            s.textContent = JSON.stringify(M.model.ld());
        },

        // ---- katalog ----
        filter: function(k, v) { ui.filterSet(M.st.f, M.st.list, k, v, M.view.defs()); M.controller.draw(); },
        kset: function(k, v) { ui.query(M.st.list, k, v); M.controller.draw(); },
        go: function(n) { M.st.list.page = n; M.controller.draw(); },
        draw: function() {
            var k = cari1('katalog'), l = M.st.list, rows = M.model.rows(), np = Math.max(1, Math.ceil(rows.length / l.rpp));
            if (l.page > np) { l.page = np; }
            ui.filter(M.view.bar(), true);
            d.gebi('lp-apps').innerHTML = rows.length ? rows.slice((l.page - 1) * l.rpp, l.page * l.rpp).map(function(r) { return M.view.app(r, k); }).join('') : '<p>Tidak ada aplikasi yang cocok. Coba kata kunci lain.</p>';
            ui.paging('lp-paging', l.page, np, rows.length, l.rpp, '' + M.nama + '.controller.go');
            ui.gambar();
        },

        // ---- simulasi alur ----
        simGambar: function() { d.gebi('lp-sim-isi').innerHTML = M.view.simIsi(); ui.gambar(); },
        simTambah: function() {
            var s = cari1('sim').sim, st = M.st.sim;
            st.seq++;
            st.tiket.push({ no: s.awalan + ('00' + st.seq).slice(-3), nama: s.nama[st.seq % s.nama.length], status: s.status[0], lk: 0 });
            while (st.tiket.length > s.maks) { st.tiket.shift(); }
            M.controller.simGambar();
        },
        simLanjut: function() {
            var s = cari1('sim').sim, st = M.st.sim, S = s.status;
            var cur = st.tiket.filter(function(t) { return t.status === S[1]; })[0], nxt;
            if (cur) { cur.status = S[2]; }
            nxt = st.tiket.filter(function(t) { return t.status === S[0]; })[0];
            if (nxt) { nxt.status = S[1]; nxt.lk = st.lk; st.lk = st.lk >= s.loket ? 1 : st.lk + 1; }
            M.controller.simGambar();
        }
    };

    return M;
    };

    // aplikasi landing: appLanding ada -> satu instance bernama landing. Aplikasi lain tidak terpengaruh.
    if (window.appLanding) {
        var L = window.landing = lp.buat(appLanding, 'landing');
        // rute awal kit (beranda/beranda/1) = landing, bila aplikasi tidak memuat modul beranda
        if (!window.beranda) { window.beranda = { controller: { beranda: L.controller.landing, view: L.controller.landing } }; }
    }
})();
