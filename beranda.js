/* Beranda: tiga halaman satu modul.
   beranda/beranda/1  = Landing page (slider, ringkasan angka, kelompok menu, alur kerja, ajakan)
   beranda/dashboard/1 = Dashboard (KPI, nilai barang per kategori, status dokumen, menunggu persetujuan, dokumen terbaru)
   beranda/profil/1   = Profil pengguna (kartu samping, statistik, hak akses, ubah profil; disimpan di localStorage)
   Semua angka dibaca dari dataset.js lewat ui.baris dan hitung.js; identitas dan profil bawaan dari appInfo (app.data.js).
   Landing: ui.navbar (menu sticky + burger) dan ui.slider; dashboard: ui.pie; profil: ui.pilihFoto; notifikasi di notif.js.
   Komponen bersama: lihat ui di app.js. */
var beranda = {
    // tabel dengan alur status (urutan sama dengan appModul.alur); dihitung di dashboard, profil, dan notifikasi
    ALUR: ['dokumen'],

    model: {
        // profil: bawaan appInfo.profil + perubahan pengguna (localStorage; aman bila ditolak peramban)
        profil: function() {
            var p = Object.assign({}, appInfo.profil);
            try { var s = JSON.parse(localStorage.getItem(appInfo.prefix + '.profil') || '{}'); Object.keys(s).forEach(function(k) { if (typeof s[k] === 'string' && s[k]) { p[k] = s[k]; } }); } catch (x) { }
            return p;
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
        // slide landing: isi dari appInfo dan dataset; art = nama ikon svg/; tombol = [teks, kunci menu.data.js]
        slides: function() {
            return [
                { kelas: 'v0', art: 'koin', pill: appInfo.organisasi, judul: appInfo.nama, teks: appInfo.deskripsi,
                    tombol: [['Buka Dashboard', 'dashboard'], ['Daftar Barang', 'm_barang-m_barang']] },
                { kelas: 'v1', art: 'chart', pill: 'Transaksi', judul: 'Dari draf sampai selesai, satu alur',
                    teks: 'Buat dokumen, ajukan, setujui, lalu selesaikan. Saat ini ' + beranda.model.tunggu().length + ' dokumen menunggu persetujuan.',
                    tombol: [['Dokumen', 'm_dokumen-m_dokumen'], ['Laporan Bulanan', 'lap-bulanan']] },
                { kelas: 'v2', art: 'buku', pill: 'Laporan', judul: 'Laporan siap cetak',
                    teks: ui.baris('barang').length + ' barang dalam ' + ui.baris('kategori').length + ' kategori. Rekap dibaca dari data yang sama.',
                    tombol: [['Rekap Barang', 'lap-rekap'], ['Kategori', 'm_kategori-m_kategori']] }];
        },

        total: function(rows, k) { return rows.reduce(function(s, r) { return s + Number(r[k] || 0); }, 0); },
        nilaiBarang: function() { return ui.baris('barang').reduce(function(s, b) { return s + b.stok * b.harga; }, 0); },
        // semua baris berstatus di tabel beranda.ALUR: [{tb, r}]
        dokumen: function() {
            var o = [];
            beranda.ALUR.forEach(function(tb) { ui.baris(tb).forEach(function(r) { o.push({ tb: tb, r: r }); }); });
            return o;
        },
        // kunci modul dari nama tabel (appModul)
        modul: function(tb) { return Object.keys(appModul).filter(function(k) { return appModul[k].tb === tb; })[0] || ''; },
        // satu baris "menunggu persetujuan"
        tunggu: function() {
            return beranda.model.dokumen().filter(function(x) { return x.r.status === 'Diajukan'; }).map(function(x, i) {
                var k = beranda.model.modul(x.tb);
                return { id: i, modul: k, jenis: appModul[k] ? appModul[k].judul : ui.judul(x.tb), nomor: x.r.nomor || x.r.nama || '#' + x.r.id, nama: x.r.nama || '' };
            });
        },
        status: function() {
            var d = beranda.model.dokumen(), n = d.length || 1, c = { Draft: 0, Diajukan: 0, Disetujui: 0, Selesai: 0 };
            d.forEach(function(x) { if (c[x.r.status] != null) { c[x.r.status]++; } });
            return Object.keys(c).map(function(k) { return { label: k, value: c[k], percent: Math.round(c[k] * 100 / n) }; });
        },
        // nilai barang per kategori (Rp juta)
        nilaiKategori: function() {
            var o = {};
            ui.baris('barang').forEach(function(b) { var k = ui.label(ui.rec('kategori', b.kategori_id)) || '-'; o[k] = (o[k] || 0) + b.stok * b.harga; });
            return Object.keys(o).map(function(k) { return { label: k, value: Math.round(o[k] / 1e6) }; });
        },
        // dokumen terbaru (5)
        terbaru: function() {
            return ui.baris('dokumen').slice().sort(function(a, b) { return a.tgl < b.tgl ? 1 : -1; }).slice(0, 5).map(function(r) {
                return { id: r.id, tgl: ui.tgl(r.tgl), nama: r.nama, jenis: r.jenis, jumlah: ui.uang(hitung.dokumen(r.id)) };
            });
        },
        kpi: function() {
            return [
                { nama: 'Jumlah Barang', isi: ui.baris('barang').length, icon: 'database' },
                { nama: 'Nilai Barang', isi: ui.uang(beranda.model.nilaiBarang()), icon: 'menu' },
                { nama: 'Jumlah Kategori', isi: ui.baris('kategori').length, icon: 'check' },
                { nama: 'Jumlah Dokumen', isi: ui.baris('dokumen').length, icon: 'house' }];
        },
        kpi2: function() {
            var dk = ui.baris('dokumen'), m = beranda.model, sum = function(jenis) { return dk.filter(function(x) { return x.jenis === jenis; }).reduce(function(s, x) { return s + hitung.dokumen(x.id); }, 0); };
            return [
                { nama: 'Menunggu Persetujuan', isi: m.tunggu().length, icon: 'bel' },
                { nama: 'Dokumen Masuk', isi: ui.uang(sum('Masuk')), icon: 'download' },
                { nama: 'Dokumen Keluar', isi: ui.uang(sum('Keluar')), icon: 'upload' },
                { nama: 'Dokumen Selesai', isi: dk.filter(function(x) { return x.status === 'Selesai'; }).length + ' dari ' + dk.length, icon: 'buku' }];
        }
    },

    // chip profil di kepala halaman (ui.head)
    chip: function() {
        var p = beranda.model.profil();
        return '<button type="button" class="profil-chip" title="Profil saya" onclick="navigate(\'beranda/profil/1\')"><img alt="" src="' + ui.avatar(p.nama, beranda.model.foto()) + '"><span>' + ui.esc(p.nama.split(' ')[0]) + '</span></button>';
    },

    view: {
        // ---- landing ----
        landing: function() {
            var m = beranda.model, e = ui.esc;
            var angka = [[ui.baris('barang').length, 'Barang tercatat'], [ui.uang(m.nilaiBarang()), 'Nilai barang'], [ui.baris('dokumen').length, 'Dokumen'], [ui.baris('kategori').length, 'Kategori']];
            var ico = ['t0', 't1', 't0', 't1'];
            var kelompok = menu.anak(0).filter(function(n) { return menu.anak(n.id).length; });
            var grup = kelompok.map(function(n, i) {
                var kids = menu.anak(n.id);
                return '<div class="lp-card" style="cursor:pointer" onclick="navigate(\'' + e(menu.path(kids[0])) + '\')"><div class="lp-ico ' + ico[i % 4] + '"><img data-src="?' + e(n.ikon) + '/32x32" alt=""></div><h3>' + e(n.nama) + '</h3>' +
                    '<p>' + kids.slice(0, 4).map(function(k) { return e(k.nama); }).join(', ') + (kids.length > 4 ? ' dan ' + (kids.length - 4) + ' lainnya' : '') + '.</p>' +
                    '<small style="margin-top:auto;color:var(--pColor);font-weight:600">' + kids.length + ' halaman <img data-src="?next/12x12" alt=""></small></div>';
            }).join('');
            var alur = [['Data Master', 'Data acuan seperti kategori; dipakai halaman lain.'], ['Data Utama', 'Catat data pokok yang merujuk ke master.'], ['Dokumen', 'Draf, ajukan, setujui, selesai; rincian ada di tab.'], ['Laporan', 'Rekap siap cetak dari data yang sama.']];
            var slide = m.slides().map(function(x) {
                var tombol = x.tombol.map(function(t, n) { return '<button type="button" class="lp-btn ' + (n ? 'lp-btn-ghost' : 'lp-btn-accent') + '" onclick="navigate(\'' + e(menu.RUTE[t[1]]) + '\')">' + e(t[0]) + '</button>'; }).join('');
                return { kelas: x.kelas, isi: '<div class="lp-slide-text"><span class="lp-pill">' + e(x.pill) + '</span><h1>' + e(x.judul) + '</h1><p>' + e(x.teks) + '</p><div class="lp-aksi">' + tombol + '</div></div><div class="lp-slide-art"><span class="lp-ikon"><img data-src="?' + e(x.art) + '/150x150" alt=""></span></div>' };
            });
            var aksi = '<button type="button" class="lp-btn lp-btn-solid" onclick="navigate(\'' + e(menu.RUTE.dashboard) + '\')">Dashboard</button>';
            d.gebi('content').innerHTML = '<div class="lp">' + ui.navbar(appInfo.nama, [['Layanan', 'kelompok'], ['Alur', 'alur'], ['Mulai', 'mulai']], aksi) + ui.slider(slide, 6) +
                '<div class="lp-stats">' + angka.map(function(x) { return '<div><b>' + e(x[0]) + '</b><span>' + e(x[1]) + '</span></div>'; }).join('') + '</div>' +
                '<section class="lp-section" id="kelompok"><h2>Kelompok menu</h2><p class="lp-sub">Pilih kelompok untuk membuka halaman pertamanya; halaman lain ada di menu kiri.</p><div class="lp-grid ' + (kelompok.length > 3 ? 'lp-grid-4' : 'lp-grid-3') + '">' + grup + '</div></section>' +
                '<section class="lp-section" id="alur"><div class="lp-about"><div><h2>Satu alur dari data ke laporan</h2><p>Setiap tahap memakai data tahap sebelumnya, sehingga angka di laporan selalu bisa ditelusuri sampai data asalnya.</p></div>' +
                '<ul>' + alur.map(function(x) { return '<li><b>' + e(x[0]) + '</b><br><small>' + e(x[1]) + '</small></li>'; }).join('') + '</ul></div></section>' +
                '<div class="lp-cta" id="mulai"><h2>Mulai dari ringkasan hari ini</h2><p>Lihat dokumen yang menunggu persetujuan dan angka terbaru.</p><div><button class="lp-btn lp-btn-accent" onclick="navigate(\'beranda/dashboard/1\')">Buka Dashboard</button><button class="lp-btn lp-btn-ghost" onclick="navigate(\'beranda/profil/1\')">Profil Saya</button></div></div></div>';
            ui.gambar(); ui.sliderMulai();
        },

        // ---- dashboard ----
        dashboard: function() {
            var m = beranda.model, card = function(cls, judul, isi) { return '<div class="' + cls + '"><div class="shadow"><h3>' + judul + '</h3>' + isi + '</div></div>'; };
            var tunggu = m.tunggu(), baru = m.terbaru(), warna = ['#8a8f98', '#e0a100', '#2e9e5b', '#427aa1'];
            var tTunggu = tunggu.length ? ui.table([{ t: 'Dokumen', k: 'jenis' }, { t: 'Nomor / Nama', k: 'nomor' }], tunggu, 'beranda.controller.buka') : '<p>Tidak ada dokumen yang menunggu.</p>';
            var tBaru = ui.table([{ t: 'Tanggal', k: 'tgl' }, { t: 'Uraian', k: 'nama' }, { t: 'Jenis', k: 'jenis' }, { t: 'Total', k: 'jumlah', s: 'text-align:right' }], baru);
            d.gebi('content').innerHTML = '<div class="dash">' + ui.head('Dashboard', 'Ringkasan data') +
                '<div class="row" id="stat-cards">' + ui.renderKpi(m.kpi()) + ui.renderKpi(m.kpi2()) + '</div>' +
                '<div class="row">' + card('col-2-3', 'Nilai Barang per Kategori (Rp juta)', '<div id="bar-chart">' + ui.renderBars(m.nilaiKategori(), 'juta') + '</div>') +
                card('col-1-3', 'Status Dokumen', ui.pie(m.status(), warna, m.dokumen().length, 'Dokumen')) + '</div>' +
                '<div class="row">' + card('col-1-2', 'Menunggu Persetujuan (' + tunggu.length + ')', '<div class="gTable">' + tTunggu + '</div>') +
                card('col-1-2', 'Dokumen Terbaru', '<div class="gTable">' + tBaru + '</div>') + '</div></div>';
            ui.gambar();
        },

        // ---- profil ----
        profil: function() {
            var m = beranda.model, p = m.profil(), e = ui.esc, dk = m.dokumen();
            var ini = function(s) { return dk.filter(function(x) { return x.r.status === s; }).length; };
            var tiles = [['Diajukan', ini('Diajukan'), 'bel', '#e0a100'], ['Disetujui', ini('Disetujui'), 'check', '#2e9e5b'], ['Draft', ini('Draft'), 'pen', '#6c757d'], ['Selesai', ini('Selesai'), 'buku', 'var(--pDarkColor)']];
            var akses = menu.anak(0).filter(function(n) { return menu.anak(n.id).length; });
            var lg = m.lengkap(), persen = Math.round(lg.isi * 100 / lg.dari);
            var lengkap = '<div class="pf-lengkap">' + ui.renderProgress([{ label: 'Kelengkapan profil', value: lg.isi + '/' + lg.dari, percent: persen }], ['var(--pColor)']) + (lg.kosong.length ? '<small class="pf-missing">Belum diisi: ' + e(lg.kosong.join(', ')) + '</small>' : '') + '</div>';
            var info = [['envelope', '<a href="mailto:' + e(p.email) + '">' + e(p.email) + '</a>'], ['mobile', e(p.telepon)], ['jabat', e(p.unit)]];
            d.gebi('content').innerHTML = '<div class="dash">' + ui.head('Profil', 'Akun dan hak akses') + '<div class="pf-layout">' +
                '<div class="shadow pf-side"><div class="pf-avatar"><img class="img" alt="' + e(p.nama) + '" title="Ubah foto" src="' + ui.avatar(p.nama, m.foto()) + '" onclick="beranda.controller.foto()"></div><h1>' + e(p.nama) + '</h1><span class="pf-badge">' + e(p.peran) + '</span><p class="pf-handle">' + e(p.jabatan) + '</p>' +
                '<ul class="pf-info">' + info.map(function(x) { return '<li><img data-src="?' + x[0] + '/32x32" alt="" width="26" height="26"><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' +
                '<p class="pf-bio">' + e(p.bio) + '</p>' + lengkap + '<div class="pf-btns"><button type="button" class="pf-primary" onclick="beranda.controller.ubah()">Ubah Profil</button><button type="button" onclick="beranda.controller.foto()">Ubah Foto</button>' + (m.foto() ? '<button type="button" onclick="beranda.controller.hapusFoto()">Hapus Foto</button>' : '') + '<button type="button" onclick="navigate(\'beranda/dashboard/1\')">Buka Dashboard</button></div></div>' +
                '<div class="pf-body"><div class="shadow"><h3>Dokumen di sistem</h3><div class="pf-tiles">' + tiles.map(function(t) { return '<div class="pf-tile" style="background:' + t[3] + '"><div class="pf-tile-top"><b>' + t[1] + '</b></div><span>' + t[0] + '</span></div>'; }).join('') + '</div></div>' +
                '<div class="shadow"><h3>Hak akses</h3><p style="margin-bottom:8px">Peran <b>' + e(p.peran) + '</b> dapat membuka dan mengubah semua kelompok menu berikut.</p><ul class="legend">' +
                akses.map(function(n) { var k = menu.anak(n.id); return '<li onclick="navigate(\'' + e(menu.path(k[0])) + '\')" style="cursor:pointer"><i style="background:#2e9e5b"></i><span>' + e(n.nama) + '</span><b>' + k.length + ' halaman</b></li>'; }).join('') + '</ul></div>' +
                '<div class="shadow"><h3>Dokumen terbaru</h3><div class="gTable">' + ui.table([{ t: 'Tanggal', k: 'tgl' }, { t: 'Uraian', k: 'nama' }, { t: 'Jenis', k: 'jenis' }, { t: 'Total', k: 'jumlah', s: 'text-align:right' }], m.terbaru()) + '</div></div></div></div></div>';
            ui.gambar();
        },
        formProfil: function(p) {
            var f = function(k, l, t) { return '<div class="au-field"><label for="pf_' + k + '">' + l + '</label><input class="input" id="pf_' + k + '" name="' + k + '" type="' + (t || 'text') + '" value="' + ui.esc(p[k]) + '"></div>'; };
            return '<form onsubmit="beranda.controller.simpan(event)">' + f('nama', 'Nama') + f('jabatan', 'Jabatan') + f('unit', 'Unit') + f('email', 'Email', 'email') + f('telepon', 'Telepon') +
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
                if (ok) { beranda.view.profil(); }
            });
        },
        hapusFoto: function() { beranda.model.simpanFoto(''); d.info('Foto profil dihapus, memakai inisial'); beranda.view.profil(); },
        ubah: function() { d.sidePanel('Ubah Profil', beranda.view.formProfil(beranda.model.profil())); ui.gambar(); },
        simpan: function(ev) {
            ev.preventDefault();
            var o = {}; new FormData(ev.target).forEach(function(v, k) { o[k] = String(v).trim(); });
            if (!o.nama) { d.info('Nama wajib diisi'); return; }
            var ok = beranda.model.simpanProfil(Object.assign(beranda.model.profil(), o));
            d.closePanel(); d.info(ok ? 'Profil tersimpan' : 'Profil berubah (tidak dapat disimpan di peramban ini)');
            beranda.view.profil();
        }
    }
};
