/* Beranda: tiga halaman satu modul, isi dibaca dari appBeranda (config.js), tidak ada teks atau tabel domain di kode ini.
   beranda/beranda/1  = Landing page (slider, ringkasan angka, kelompok menu, alur kerja, ajakan)
   beranda/dashboard/1 = Dashboard (KPI, bar per kelompok, status, menunggu tindakan, terbaru)
   beranda/profil/1   = Profil pengguna (kartu samping, statistik, hak akses, ubah profil; disimpan di localStorage)
   appBeranda = { istilah, tunggu, tungguTeks, slides, kpi, kpi2, bar, terbaru, alur, cetak?: {teks, menu} }; lihat config.js.
   Spesifikasi KPI = {nama, icon, tb, jumlah?: kolom|"#hitungan", saring?: {kolom: nilai}, tunggu?: 1}: tanpa jumlah = banyak baris.
   Semua angka dibaca dari dataset lewat ui.baris dan hitung.js; identitas dan profil bawaan dari appInfo.
   Landing: ui.navbar (menu sticky + burger) dan ui.slider; dashboard: ui.pie; profil: ui.pilihFoto; notifikasi di notif.js.
   Komponen bersama: lihat ui di app.js. */
var beranda = {
    // isi beranda per peran: appBeranda.peran[tamu|<peran>] menimpa kunci appBeranda
    cfg: function() {
        // nilai bawaan: kunci yang tidak ditulis tidak boleh menggagalkan dashboard atau profil (tanpanya login tampak macet di form Masuk)
        var A = Object.assign({ istilah: 'Data', tunggu: '', tungguTeks: 'menunggu tindakan', slides: [], kpi: [], kpi2: [] }, appBeranda), P = A.peran;
        if (!P || !window.auth || !auth.peran) { return A; }
        return Object.assign(A, P[auth.session() ? auth.peran() : 'tamu']);
    },
    // tabel dengan alur status (appModul.alur); dihitung di dashboard, profil, dan notifikasi
    ALUR: Object.keys(appModul).filter(function(k) { return appModul[k].alur; }).map(function(k) { return appModul[k].tb; }),
    // status dari semua alur, berurutan tanpa pengulangan
    STATUS: Object.keys(appModul).reduce(function(o, k) { (appModul[k].alur || []).forEach(function(x) { if (o.indexOf(x) < 0) { o.push(x); } }); return o; }, []),

    model: {
        // profil: bawaan appInfo.profil + perubahan pengguna (localStorage; aman bila ditolak peramban)
        profil: function() {
            var p = Object.assign({}, appInfo.profil);
            try { var s = JSON.parse(localStorage.getItem(appInfo.prefix + '.profil') || '{}'); Object.keys(s).forEach(function(k) { if (typeof s[k] === 'string' && s[k]) { p[k] = s[k]; } }); } catch (x) { }
            return (window.profilPublik || (window.appAkses && appAkses.namaProfil)) && window.auth && auth.profilSaya ? Object.assign(p, auth.profilSaya()) : p;
        },
        simpanProfil: function(o) { try { localStorage.setItem(appInfo.prefix + '.profil', JSON.stringify(o)); return true; } catch (x) { return false; } },
        // foto profil (data URL, sudah dikecilkan ui.pilihFoto); kosong = pakai inisial. Kunci terpisah karena bukan isian form
        foto: function() { try { return localStorage.getItem(appInfo.prefix + '.foto') || ''; } catch (x) { return ''; } },
        simpanFoto: function(v) { try { if (v) { localStorage.setItem(appInfo.prefix + '.foto', v); } else { localStorage.removeItem(appInfo.prefix + '.foto'); } return true; } catch (x) { return false; } },
        // kelengkapan profil: [terisi, jumlah, nama isian yang kosong]
        lengkap: function() {
            var p = beranda.model.profil(), f = [['nama', 'Nama'], ['jabatan', 'Jabatan'], ['unit', 'Unit'], ['email', 'Email'], ['telepon', 'Telepon'], ['bio', 'Tentang']];
            var kosong = f.filter(function(x) { return !p[x[0]]; }).map(function(x) { return x[1]; });
            if (!beranda.model.foto()) { kosong.push('Foto profil'); }
            return { isi: f.length + 1 - kosong.length, dari: f.length + 1, kosong: kosong };
        },
        // teks dengan {tabel} = banyak baris tabel dan {tunggu} = banyak yang menunggu
        teks: function(t) {
            return String(t).replace(/\{(\w+)\}/g, function(m, k) { return k === 'tunggu' ? beranda.model.tunggu().length : dataset[k] ? ui.baris(k).length : m; });
        },
        // slide landing dari beranda.cfg().slides; art = nama ikon svg/; tombol = [teks, kunci menu.data]
        slides: function() {
            return beranda.cfg().slides.map(function(x) {
                return { kelas: x.kelas, art: x.art, pill: x.pill || appInfo.organisasi, judul: x.judul, teks: beranda.model.teks(x.teks), tombol: x.tombol };
            });
        },

        // semua baris berstatus di tabel beranda.ALUR: [{tb, r}]
        dokumen: function() {
            var o = [];
            beranda.ALUR.forEach(function(tb) { (window.auth && auth.saring ? auth.saring(tb, ui.baris(tb)) : ui.baris(tb)).forEach(function(r) { o.push({ tb: tb, r: r }); }); });
            return o;
        },
        // kunci modul dari nama tabel (appModul)
        modul: function(tb) { return Object.keys(appModul).filter(function(k) { return appModul[k].tb === tb; })[0] || ''; },
        // satu baris "menunggu tindakan": status beranda.cfg().tunggu
        tunggu: function() {
            return beranda.model.dokumen().filter(function(x) { return x.r.status === beranda.cfg().tunggu; }).map(function(x, i) {
                var k = beranda.model.modul(x.tb);
                return { id: i, modul: k, jenis: appModul[k] ? appModul[k].judul : ui.judul(x.tb), nomor: x.r.nomor || x.r.nama || '#' + x.r.id, nama: x.r.nama || '' };
            });
        },
        status: function() {
            var d = beranda.model.dokumen(), n = d.length || 1, c = {};
            beranda.STATUS.forEach(function(k) { c[k] = 0; });
            d.forEach(function(x) { if (c[x.r.status] != null) { c[x.r.status]++; } });
            return Object.keys(c).map(function(k) { return { label: k, value: c[k], percent: Math.round(c[k] * 100 / n) }; });
        },
        // nilai per kelompok (beranda.cfg().bar), dibagi bar.bagi
        bar: function() {
            var b = beranda.cfg().bar; if (!b) { return []; }
            return hitung.kelompok(b.tb, b.per, hitung.baris(b.tb)).map(function(g) { return { label: g.l, value: Math.round(hitung.jumlah(g.rows, b.jumlah) / (b.bagi || 1)) }; });
        },
        // baris terbaru (5) tabel beranda.cfg().terbaru.tb menurut kolom tgl
        terbaru: function() {
            var t = beranda.cfg().terbaru; if (!t) { return []; }
            return (window.auth && auth.saring ? auth.saring(t.tb, ui.baris(t.tb)) : ui.baris(t.tb)).slice().sort(function(a, b) { return a[t.tgl] < b[t.tgl] ? 1 : -1; }).slice(0, 5);
        },
        kolTerbaru: function() { var t = beranda.cfg().terbaru; if (!t) { return []; } return ui.kolom(t.tb, t.kolom, hitung.kol); },
        // satu KPI dari spesifikasi x
        kpi1: function(x) {
            // ikon latar kartu angka: x.ikonTampil (per kartu) atau appBeranda.dashboard.ikonTampil; kosong = ikut appKartu (app.js)
            var ikonTampil = x.ikonTampil != null ? x.ikonTampil : (beranda.cfg().dashboard || {}).ikonTampil;
            if (x.tunggu) { return { nama: x.nama, isi: beranda.model.tunggu().length, icon: x.icon, ikonTampil: ikonTampil }; }
            var rows = hitung.baris(x.tb, x.saring);
            return { nama: x.nama, isi: x.jumlah ? hitung.tampil(x.tb, x.jumlah, hitung.jumlah(rows, x.jumlah)) : rows.length, icon: x.icon, ikonTampil: ikonTampil };
        },
        kpi: function() { return beranda.cfg().kpi.map(beranda.model.kpi1); },
        kpi2: function() { return beranda.cfg().kpi2.map(beranda.model.kpi1); }
    },

    // chip profil di kepala halaman (ui.head)
    chip: function() {
        var p = beranda.model.profil();
        return '<button type="button" class="profil-chip" title="Profil saya" onclick="navigate(\'beranda/profil/1\')"><img alt="" src="' + ui.avatar(p.nama, beranda.model.foto()) + '"><span>' + ui.esc(p.nama.split(' ')[0]) + '</span></button>';
    },

    // ---- landing lewat mesin bersama (lp.buat di app.js) ----
    // Aktif bila landing.js dimuat dan appBeranda (atau peran) memuat salah satu kunci landing: bagian | hero | tema | gerak.
    // Tanpa itu, beranda memakai tampilan lama di bawah (view.landing lama), jadi aplikasi yang sudah ada tidak berubah.
    pakaiLp: function() { var c = beranda.cfg(); return !!(window.lp && lp.aktif && (c.bagian || c.hero || c.tema || c.gerak)); },
    // bagian bawaan (config lama): angka, kelompok menu, alur, ajakan
    bagianBawaan: function() {
        var A = beranda.cfg().alur, I = beranda.cfg();
        return [{ tipe: 'kpi' }, { tipe: 'menu', id: 'kelompok', eyebrow: 'Layanan', judul: 'Kelompok menu', teks: 'Pilih kelompok untuk membuka halaman pertamanya; halaman lain ada di menu kiri.' }]
            .concat(A ? [{ tipe: 'langkah', id: 'alur', eyebrow: 'Alur', judul: A.judul, teks: A.teks, langkah: A.langkah }] : [])
            .concat([{ tipe: 'cta', id: 'mulai', nav: 'Mulai', ikon: 'donat', judul: 'Mulai dari ringkasan hari ini', teks: 'Lihat ' + I.istilah.toLowerCase() + ' yang ' + I.tungguTeks + ' dan angka terbaru.', tombol: window.auth ? [beranda.tombolAkun()] : [['Buka Dashboard', 'dashboard'], ['Profil Saya', 'profil']] }]);
    },
    // appBeranda -> bentuk appLanding. Kunci landing (tema, hero, gerak, ikon*, detik, logo, nav, footer, slides, bagian) dibaca apa adanya dari cfg().
    lpCfg: function() {
        var c = beranda.cfg(), m = beranda.model, A = { merek: appInfo.nama, detik: c.detik || 6, seo: false, teksFn: m.teks };
        ['tema', 'hero', 'gerak', 'logo', 'footer'].forEach(function(k) { if (c[k]) { A[k] = c[k]; } });
        Object.keys(c).forEach(function(k) { if (/^ikon/.test(k)) { A[k] = c[k]; } });
        A.slides = (c.slides || []).map(function(x) { return Object.assign({}, x, { pill: x.pill || appInfo.organisasi }); });
        A.bagian = c.bagian || beranda.bagianBawaan();
        // menu atas: c.nav, atau dari bagian yang punya id (teks tautan = nav | eyebrow | judul)
        A.nav = c.nav || { tautan: A.bagian.filter(function(b) { return b.id && (b.nav || b.eyebrow || b.judul); }).map(function(b) { return [b.nav || b.eyebrow || b.judul, b.id]; }), tombol: beranda.tombolAkun() };
        A.tipe = {
            // angka dari data hidup (kpi appBeranda, atau b.item = spesifikasi KPI); tampil sebagai bagian angka landing
            kpi: function(b, M) {
                var spek = b.item || c.kpi || [];
                return M.view.bagian.angka({ item: spek.map(beranda.model.kpi1).map(function(x) { return { nama: x.nama, icon: x.icon, isi: String(x.isi), ikonTampil: x.ikonTampil }; }), ikonPos: b.ikonPos });
            },
            // kelompok menu (menu utama aplikasi) sebagai kartu yang bisa diklik
            menu: function(b, M) {
                var kel = menu.anak(0).filter(function(n) { return menu.anak(n.id).length; });
                return M.view.bagian.kartu(Object.assign({}, b, { kolom: kel.length > 3 ? 4 : 3, item: kel.map(function(n) {
                    var kids = menu.anak(n.id);
                    return { ikon: n.ikon || 'database', judul: n.nama, tujuan: menu.path(kids[0]), teks: kids.slice(0, 4).map(function(k) { return k.nama; }).join(', ') + (kids.length > 4 ? ' dan ' + (kids.length - 4) + ' lainnya' : '') + '.', info: kids.length + ' halaman' };
                }) }));
            }
        };
        return A;
    },
    // instance mesin; dibuat ulang tiap render karena cfg() bergantung peran dan data
    lp: null,

    // tombol akun di beranda: tamu = Masuk (halaman login), sudah masuk = Profil; aplikasi tanpa auth.js tetap Dashboard
    tombolAkun: function() {
        if (!window.auth) { return ['Dashboard', 'dashboard']; }
        return auth.session() ? ['Profil', 'profil'] : ['Masuk', 'auth/login/1'];
    },

    view: {
        // ikon kecil kartu (dibuat aksen.js) diberi warna --aksen kartunya
        warnaIkon: function() {
            if (beranda.cfg().warnaIkonKecil !== 'aksen' || document.getElementById('gaya-ikon-aksen')) { return; }
            var s = '.card .aksen-lt-ikon ';
            document.head.insertAdjacentHTML('beforeend', '<style id="gaya-ikon-aksen">' + s + '[fill]:not([fill="none"]){fill:var(--aksen)}' + s + '[stroke]:not([stroke="none"]){stroke:var(--aksen)}</style>');
        },

        // ---- landing ----
        landing: function() {
            beranda.view.warnaIkon();
            if (beranda.pakaiLp()) { beranda.lp = lp.buat(beranda.lpCfg(), 'beranda.lp'); beranda.lp.controller.landing(); return; }
            var m = beranda.model, e = ui.esc;
            var angka = m.kpi().map(function(x) { return [x.isi, x.nama]; }), A = beranda.cfg().alur || { judul: '', teks: '', langkah: [] };
            var ico = ['t0', 't1', 't0', 't1'];
            var kelompok = menu.anak(0).filter(function(n) { return menu.anak(n.id).length; });
            var grup = kelompok.map(function(n, i) {
                var kids = menu.anak(n.id);
                return '<div class="lp-card" style="cursor:pointer" onclick="navigate(\'' + e(menu.path(kids[0])) + '\')"><div class="lp-ico ' + ico[i % 4] + '"><img data-src="?' + e(n.ikon) + '/32x32" alt=""></div><h3>' + e(n.nama) + '</h3>' +
                    '<p>' + kids.slice(0, 4).map(function(k) { return e(k.nama); }).join(', ') + (kids.length > 4 ? ' dan ' + (kids.length - 4) + ' lainnya' : '') + '.</p>' +
                    '<small style="margin-top:auto;color:var(--pColor);font-weight:600">' + kids.length + ' halaman <img data-src="?next/12x12" alt=""></small></div>';
            }).join('');
            var slide = m.slides().map(function(x) {
                var tombol = x.tombol.map(function(t, n) { return '<button type="button" class="lp-btn ' + (n ? 'lp-btn-ghost' : 'lp-btn-accent') + '" onclick="navigate(\'' + e(menu.RUTE[t[1]]) + '\')">' + e(t[0]) + '</button>'; }).join('');
                return { kelas: x.kelas, isi: '<div class="lp-slide-text"><span class="lp-pill">' + e(x.pill) + '</span><h1>' + e(x.judul) + '</h1><p>' + e(x.teks) + '</p><div class="lp-aksi">' + tombol + '</div></div><div class="lp-slide-art"><span class="lp-ikon"><img data-src="?' + e(x.art) + '/150x150" alt=""></span></div>' };
            });
            var akun = beranda.tombolAkun(), rute = menu.RUTE[akun[1]] || akun[1];
            var aksi = '<button type="button" class="lp-btn lp-btn-solid" onclick="navigate(\'' + e(rute) + '\')">' + e(akun[0]) + '</button>';
            d.gebi('content').innerHTML = '<div class="lp">' + ui.navbar(appInfo.nama, [['Layanan', 'kelompok'], ['Alur', 'alur'], ['Mulai', 'mulai']], aksi) + ui.slider(slide, 6) +
                '<div class="lp-stats">' + angka.map(function(x) { return '<div><b>' + e(x[0]) + '</b><span>' + e(x[1]) + '</span></div>'; }).join('') + '</div>' +
                '<section class="lp-section" id="kelompok"><h2>Kelompok menu</h2><p class="lp-sub">Pilih kelompok untuk membuka halaman pertamanya; halaman lain ada di menu kiri.</p><div class="lp-grid ' + (kelompok.length > 3 ? 'lp-grid-4' : 'lp-grid-3') + '">' + grup + '</div></section>' +
                '<section class="lp-section" id="alur"><div class="lp-about"><div><h2>' + e(A.judul) + '</h2><p>' + e(A.teks) + '</p></div>' +
                '<ul>' + A.langkah.map(function(x) { return '<li><b>' + e(x[0]) + '</b><br><small>' + e(x[1]) + '</small></li>'; }).join('') + '</ul></div></section>' +
                '<div class="lp-cta" id="mulai"><h2>Mulai dari ringkasan hari ini</h2><p>Lihat ' + e(beranda.cfg().istilah.toLowerCase()) + ' yang ' + e(beranda.cfg().tungguTeks) + ' dan angka terbaru.</p><div>' + (window.auth
                    ? '<button class="lp-btn lp-btn-accent" onclick="navigate(\'' + e(rute) + '\')">' + e(akun[0]) + '</button>'
                    : '<button class="lp-btn lp-btn-accent" onclick="navigate(\'beranda/dashboard/1\')">Buka Dashboard</button><button class="lp-btn lp-btn-ghost" onclick="navigate(\'beranda/profil/1\')">Profil Saya</button>') + '</div></div></div>';
            ui.gambar(); ui.sliderMulai();
        },

        // ---- dashboard ----
        dashboard: function() {
            beranda.view.warnaIkon();
            var m = beranda.model, e = ui.esc, card = function(kol, kunci, ikon, judul, isi) { return ui.kartu(ikon, judul, isi, { kol: kol, kunci: kunci, kelas: 'tetap' }); };
            var tunggu = m.tunggu(), I = beranda.cfg().istilah, st = m.status(), warna = ui.gradasi(st.length);   // donut: gradasi bersama --pColor ke --pDarkColor (d.color, sama dengan batang), bukan warna status yang banyak kembar
            var tTunggu = tunggu.length ? ui.table([{ t: I, k: 'jenis' }, { t: 'Nomor / Nama', k: 'nomor' }], tunggu, 'beranda.controller.buka') : '<p>Tidak ada ' + e(I.toLowerCase()) + ' yang ' + e(beranda.cfg().tungguTeks) + '.</p>';
            var tBaru = ui.table(m.kolTerbaru(), m.terbaru());
            var ct = beranda.cfg().cetak, tCetak = ct && menu.RUTE[ct.menu] ? '<div class="aksi-bar">' + ui.btn(e(ct.teks), 'printer', "navigate('" + e(menu.RUTE[ct.menu]) + "')", true, 'Info') + '</div>' : '';
            d.gebi('content').innerHTML = ui.dash(ui.head('Dashboard', 'Ringkasan data') + tCetak +
                '<div class="row" id="stat-cards">' + ui.renderKpi(m.kpi()) + ui.renderKpi(m.kpi2()) + '</div>' +
                '<div class="row">' + (beranda.cfg().bar ? card('col-2-3', 'Grafik', 'chart', e(beranda.cfg().bar.judul), '<div id="bar-chart">' + ui.renderBars(m.bar(), beranda.cfg().bar.satuan) + '</div>') : '') +
                card('col-1-3', 'Status', 'donat', 'Status ' + e(I), ui.pie(st, warna, m.dokumen().length, I)) + '</div>' +
                '<div class="row">' + card('col-1-2', 'Menunggu', 'bel', e(I) + ' ' + e(beranda.cfg().tungguTeks) + ' (' + tunggu.length + ')', '<div class="gTable">' + tTunggu + '</div>') +
                (beranda.cfg().terbaru ? card('col-1-2', 'Terbaru', 'file', e(I) + ' Terbaru', '<div class="gTable">' + tBaru + '</div>') : '') + '</div>');
            ui.gambar();
        },

        // ---- profil ----
        profil: function() {
            beranda.view.warnaIkon();
            var m = beranda.model, p = m.profil(), e = ui.esc, dk = m.dokumen();
            var ini = function(s) { return dk.filter(function(x) { return x.r.status === s; }).length; };
            var ikon = ['bel', 'check', 'pen', 'buku'], tiles = beranda.STATUS.map(function(k, n) { return [k, ini(k), ikon[n % 4], ui.warna(k)]; });
            var akses = menu.anak(0).filter(function(n) { return menu.anak(n.id).length; });
            var lg = m.lengkap(), persen = Math.round(lg.isi * 100 / lg.dari);
            var lengkap = '<div class="pf-lengkap">' + ui.renderProgress([{ label: 'Kelengkapan profil', value: lg.isi + '/' + lg.dari, percent: persen }], ['var(--pColor)']) + (lg.kosong.length ? '<small class="pf-missing">Belum diisi: ' + e(lg.kosong.join(', ')) + '</small>' : '') + '</div>';
            var info = [['envelope', '<a href="mailto:' + e(p.email) + '">' + e(p.email) + '</a>'], ['mobile', e(p.telepon)], ['jabat', e(p.unit)]];
            var istilah = e(beranda.cfg().istilah), kelola = window.auth && auth.ketat && auth.ketat() ? '' : ' dan mengubah semua';
            var side = ui.tombolIkon('pen', 'Ubah profil dan foto', 'beranda.controller.ubah()').replace('class="nf-bell"', 'class="nf-bell pf-edit"') + '<div class="pf-avatar"><img class="img" alt="' + e(p.nama) + '" title="Ubah foto" src="' + ui.avatar(p.nama, m.foto()) + '" onclick="beranda.controller.foto()"></div><h1>' + e(p.nama) + '</h1>' + ui.badge(p.peran, 'var(--pDarkColor)') + '<p class="pf-handle">' + e(p.jabatan) + '</p>' +
                '<ul class="pf-info">' + info.map(function(x) { return '<li><img data-src="?' + x[0] + '/32x32" alt="" width="26" height="26"><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
                '<p class="pf-bio">' + e(p.bio) + '</p>' + lengkap;
            var status = ui.kisi(tiles.map(function(t) { return ui.kartuAngka({ icon: t[2], nama: e(t[0]), isi: t[1] }, { aksen: t[3] }); }), 4);
            var hak = '<p>Peran <b>' + e(p.peran) + '</b> dapat membuka' + kelola + ' kelompok menu berikut.</p><ul class="legend">' +
                akses.map(function(n) { var k = menu.anak(n.id); return '<li onclick="navigate(\'' + e(menu.path(k[0])) + '\')" style="cursor:pointer"><i style="background:' + ui.warna('Aktif') + '"></i><span>' + e(n.nama) + '</span><b>' + k.length + ' halaman</b></li>'; }).join('') + '</ul>';
            d.gebi('content').innerHTML = ui.dash(ui.head('Profil', 'Akun dan hak akses') + '<div class="pf-layout">' + ui.kartu('person', '', side, { kunci: 'Profil', kelas: 'pf-side tetap' }) +
                '<div class="pf-body">' + (window.auth && auth.kartuPublik ? auth.kartuPublik() : '') + ui.kartu('chart', istilah + ' di sistem', status, { kelas: 'tetap' }) + ui.kartu('lock', 'Hak akses', hak, { kelas: 'tetap' }) +
                (beranda.cfg().terbaru ? ui.kartu('file', istilah + ' terbaru', '<div class="gTable">' + ui.table(m.kolTerbaru(), m.terbaru()) + '</div>', { kelas: 'tetap' }) : '') + '</div></div>');
            ui.gambar();
        },
        formProfil: function(p) {
            var f = function(k, l, t) { return '<div class="au-field"><label for="pf_' + k + '">' + l + '</label><input class="input" id="pf_' + k + '" name="' + k + '" type="' + (t || 'text') + '" value="' + ui.esc(p[k]) + '"></div>'; };
            var foto = '<div class="pf-foto"><img id="pf-foto-img" class="img" alt="" src="' + ui.avatar(p.nama, beranda.model.foto()) + '"><div class="aksi-bar">' + ui.btn('Ganti Foto', 'camera', 'beranda.controller.foto()', true, 'Info') + ui.btn('Hapus Foto', 'trush', 'beranda.controller.hapusFoto()', true, 'Delete') + '</div></div>';
            return '<form onsubmit="beranda.controller.simpan(event)">' + foto + f('nama', 'Nama') + (window.profilPublik && window.auth && auth.akun && auth.akun() ? '' : f('jabatan', 'Jabatan') + f('unit', 'Unit') + f('email', 'Email', 'email') + f('telepon', 'Telepon')) +
                '<div class="au-field"><label for="pf_bio">Tentang</label><textarea class="input" id="pf_bio" name="bio" rows="3">' + ui.esc(p.bio) + '</textarea></div>' +
                '<div class="aksi-bar">' + '<button type="submit" class="' + css.button + '" data-action="Update">Simpan</button>' + ui.btn('Batal', 'x', 'd.closePanel()', true, 'Cancel') + '</div></form>';
        }
    },

    controller: {
        beranda: function() { beranda.view.landing(); },
        dashboard: function() { beranda.view.dashboard(); },
        profil: function() { beranda.view.profil(); },
        view: function() { beranda.controller.beranda(); },
        // klik baris "menunggu persetujuan" -> halaman modulnya
        buka: function(id) { var r = beranda.model.tunggu()[id]; if (r && r.modul) { navigate(r.modul + '/' + r.modul + '/1'); } },
        // ganti foto: pilih gambar, kecilkan, simpan, gambar ulang profil (chip kepala halaman ikut)
        foto: function() {
            ui.pilihFoto(function(img) {
                var ok = beranda.model.simpanFoto(img);
                d.info(ok ? 'Foto profil diganti' : 'Foto tidak dapat disimpan di peramban ini');
                if (ok) { beranda.view.profil(); beranda.controller.segarFoto(); }
            });
        },
        hapusFoto: function() { beranda.model.simpanFoto(''); d.info('Foto profil dihapus, memakai inisial'); beranda.view.profil(); beranda.controller.segarFoto(); },
        // pratinjau foto di drawer Ubah Profil (bila terbuka) ikut berganti
        segarFoto: function() { var i = d.gebi('pf-foto-img'); if (i) { i.src = ui.avatar(beranda.model.profil().nama, beranda.model.foto()); } },
        ubah: function() { d.sidePanel('Ubah Profil', beranda.view.formProfil(beranda.model.profil())); ui.gambar(); },
        simpan: function(ev) {
            ev.preventDefault();
            var o = {}; new FormData(ev.target).forEach(function(v, k) { o[k] = String(v).trim(); });
            if (!o.nama) { d.info('Nama wajib diisi'); return; }
            var r = window.profilPublik && window.auth && auth.akun && auth.akun();
            if (r) {
                var u = { nama: o.nama }; u[(window.profilPublik && profilPublik.bio) || 'bio'] = o.bio;
                auth.tulis(function() { ui.ubah(appAkses.tb, r, u, function() { d.closePanel(); d.info('Profil tersimpan'); beranda.view.profil(); }); });
                return;
            }
            var ok = beranda.model.simpanProfil(Object.assign(beranda.model.profil(), o));
            d.closePanel(); d.info(ok ? 'Profil tersimpan' : 'Profil berubah (tidak dapat disimpan di peramban ini)');
            beranda.view.profil();
        }
    }
};

// palet dari appBeranda.tema dipasang sekali di body saat dimuat, supaya semua halaman aplikasi (bukan hanya beranda) memakai warna yang sama
(function() {
    var t = window.appBeranda && appBeranda.tema, ok = ['laut', 'hutan', 'senja', 'anggur', 'batu', 'mawar', 'emas'];
    if (t && ok.indexOf(t.palet) >= 0 && document.body) { document.body.setAttribute('data-palet', t.palet); }
})();

/* appBeranda.utama = "landing": halaman awal (beranda) memakai appLanding; dashboard tetap. Perlu landing.js. */
if (window.appBeranda && appBeranda.utama === 'landing' && window.landing) { window.beranda.controller.beranda = window.landing.controller.landing; }
