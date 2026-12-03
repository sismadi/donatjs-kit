/* Katalog kasir (generik): kartu produk, keranjang di drawer, pembayaran Tunai atau QRIS. Semua dibaca dari appKatalog di config.js; tidak ada teks atau tabel domain di kode ini.
   Tanpa CSS baru: kartu memakai .card.shadow + .card-container (donat.css; ikon latar = aturan .card > svg), keranjang memakai ui.table, ui.detail, ui.chip, ui.btn.
   Aktif hanya bila appKatalog ada, jadi aplikasi lain tidak terpengaruh.
   appKatalog = { judul, sub, tb: tabel produk, harga: kolom harga, stok: kolom stok (opsional), chip: kolom ref kategori (opsional),
     ikon: ikon svg/ kartu, teks, atau peta {nama kategori: ikon, "*": ikon bawaan} (bawaan "cart"),
     keranjang: { induk: tabel transaksi, item: tabel rincian, metode: [pilihan option metode; "Tunai" = input uang diterima, "QRIS" = layar QR], status: status awal,
                  awalan: awalan nomor ("JL-" -> JL-001/2026), nama: isi kolom nama, cetak: kunci appCetak untuk tombol cetak setelah bayar } }.
   Tabel item wajib punya kolom ref ke induk dan ke produk, serta kolom jumlah dan harga. Induk wajib punya kolom nomor, tgl, nama, metode, bayar, status.
   Gambar QRIS statis toko = appInfo.qris (berkas gambar); kosong = kotak penanda. Keranjang hanya di memori (hilang saat halaman dimuat ulang).
   Pembayaran QRIS dikonfirmasi manual oleh kasir; stok tidak dikurangi otomatis (di luar lingkup kit).
   Rute: katalog/katalog/1. Menyimpan lewat d.service.req (mengikuti mode offline atau API host). Komponen bersama: lihat ui di app.js. */
if (window.appKatalog) {
(function() {
    var K = appKatalog, KR = K.keranjang, e = ui.esc, M = window.katalog = {};
    M.st = { q: '', kat: 0, cart: [], metode: KR.metode[0], terima: '', simpan: false };

    M.model = {
        stok: function(r) { return K.stok ? Number(r[K.stok] || 0) : Infinity; },
        // ikon kartu: teks, atau peta menurut nama kategori (kolom chip) dengan "*" sebagai bawaan
        ikon: function(r) {
            var i = K.ikon;
            if (i && typeof i === 'object') {
                var t = K.chip ? ui.tipe(K.tb, K.chip) : {}, k = r[K.chip];
                if (t.nama === 'ref') { var x = ui.rec(t.arr, k); k = x ? x.nama : k; }
                i = i[k] || i['*'];
            }
            return i || 'cart';
        },
        // produk yang tampil: aktif, sesuai chip kategori dan pencarian
        produk: function() {
            var q = M.st.q.toLowerCase(), cari = ui.cariDasar(K.tb);
            return ui.baris(K.tb).filter(function(r) {
                if (r.status != null && r.status !== 'Aktif') { return false; }
                if (K.chip && M.st.kat && r[K.chip] != M.st.kat) { return false; }
                var o = ui.baris2(K.tb, r);
                return !q || cari.map(function(c) { return o[c]; }).join(' ').toLowerCase().indexOf(q) >= 0;
            });
        },
        dalam: function(id) { return M.st.cart.filter(function(c) { return c.id == id; })[0]; },
        jumlah: function(id) { var c = M.model.dalam(id); return c ? c.n : 0; },
        banyak: function() { return M.st.cart.reduce(function(s, c) { return s + c.n; }, 0); },
        // isi keranjang: [{id, r: produk, n, sub}]; produk yang sudah dihapus dari dataset dilewati
        baris: function() {
            return M.st.cart.map(function(c) { var r = ui.rec(K.tb, c.id); return r ? { id: r.id, r: r, n: c.n, sub: Math.round(Number(r[K.harga]) * c.n) } : null; }).filter(Boolean);
        },
        total: function() { return M.model.baris().reduce(function(s, x) { return s + x.sub; }, 0); },
        // tambah (d = +1) atau kurangi (d = -1); false bila melewati stok
        ubah: function(id, d) {
            var r = ui.rec(K.tb, id), c = M.model.dalam(id), n = (c ? c.n : 0) + d;
            if (!r) { return false; }
            if (d > 0 && n > M.model.stok(r)) { return false; }
            if (n <= 0) { M.st.cart = M.st.cart.filter(function(x) { return x.id != id; }); }
            else if (c) { c.n = n; } else { M.st.cart.push({ id: r.id, n: n }); }
            return true;
        },
        hariIni: function() { var n = new Date(), p = function(x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()); },
        // nomor berikutnya: awalan + urutan 3 digit + / + tahun
        nomor: function() {
            var aw = KR.awalan || 'JL-', re = new RegExp('^' + aw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\d+)/'), mx = 0;
            ui.baris(KR.induk).forEach(function(r) { var m = re.exec(String(r.nomor || '')); if (m && Number(m[1]) > mx) { mx = Number(m[1]); } });
            return aw + ('00' + (mx + 1)).slice(-3) + '/' + new Date().getFullYear();
        },
        // baris kosong untuk simpan: kolom option terisi pilihan pertama
        baru: function(tb) {
            var o = ui.kosong(tb);
            ui.data(tb).tipe.forEach(function(t) { if (t.nama === 'option') { o[t.id] = String(t.arr).split(',')[0]; } });
            delete o.id; return o;
        }
    };

    M.view = {
        // kartu produk: pola sama dengan ui.renderKpi (ikon jadi gambar latar lewat .card > svg di donat.css)
        // jumlah kolom menurut lebar kontainer (bukan layar): drawer yang terbuka menyempitkan katalog; maks 4, tiap kartu min. sekitar 180 px
        kolom: function(g) { return Math.max(1, Math.min(4, Math.floor((g.clientWidth || 360) / 180))); },
        kartu: function(r, lebar) {
            var s = M.model.stok(r), n = M.model.jumlah(r.id), habis = s <= 0;
            return '<div class="col-1-4" style="width:' + lebar + '"><div class="card shadow' + (habis ? ' redup' : '') + '"' + (habis ? '' : ' style="cursor:pointer" onclick="katalog.controller.tambah(' + r.id + ')"') + '>' +
                '<img data-src="?' + e(M.model.ikon(r)) + '/150x150" alt=""><strong>' + e(r.nama) + '</strong>' +
                '<div class="artikel"><b>' + ui.uang(r[K.harga]) + '</b><small>' + e(r.kode || '') + (s === Infinity ? '' : (r.kode ? ' | ' : '') + (habis ? 'Stok habis' : 'Stok ' + s)) + '</small>' +
                (n ? '<div><span class="badge">Di keranjang: ' + n + '</span></div>' : '') + '</div></div></div>';
        },
        chip: function() {
            if (!K.chip || ui.tipe(K.tb, K.chip).nama !== 'ref') { return ''; }
            return ui.chip('Semua', !M.st.kat, 'katalog.controller.kat(0)') + ui.baris(ui.tipe(K.tb, K.chip).arr).map(function(x) {
                return ui.chip(e(ui.label(x)), M.st.kat == x.id, 'katalog.controller.kat(' + x.id + ')');
            }).join('');
        },
        tombolKeranjang: function() {
            var n = M.model.banyak();
            return ui.btn('Keranjang' + (n ? ' <span class="badge">' + n + '</span>' : ''), 'cart', 'katalog.controller.keranjang()', true, 'Edit');
        },
        kembali: function() {
            if (M.st.terima === '') { return ''; }
            var k = Number(M.st.terima || 0) - M.model.total();
            return k >= 0 ? 'Kembalian: <b>' + ui.uang(k) + '</b>' : 'Kurang: <b>' + ui.uang(-k) + '</b>';
        },
        qris: function() {
            var q = window.appInfo && appInfo.qris;
            return '<p>Minta pembeli memindai QRIS, lalu pastikan dana masuk sebelum menyimpan.</p>' +
                (q ? '<img class="img" style="max-width:240px;display:block;margin:8px auto" src="' + e(q) + '" alt="QRIS">' : '<div class="shadow" style="text-align:center">Gambar QRIS belum dipasang. Isi <b>appInfo.qris</b> di config.js.</div>');
        },
        // tombol kecil di sel jumlah: d = +1 / -1, 0 = hapus
        qbtn: function(id, d, ikon, label) {
            return '<button type="button" class="button" aria-label="' + label + '" onclick="katalog.controller.' + (d ? 'ubah(' + id + ',' + d + ')' : 'hapus(' + id + ')') + '"><img data-src="?' + ikon + '/32x32" alt=""></button>';
        },
        // isi drawer keranjang
        keranjang: function() {
            var rows = M.model.baris(), tot = M.model.total(), tunai = M.st.metode === 'Tunai', qris = M.st.metode === 'QRIS', v = M.view;
            if (!rows.length) { return '<div id="kt-keranjang"><p>Keranjang kosong. Klik produk di katalog untuk menambahkannya.</p></div>'; }
            var tabel = ui.table([
                { t: 'Produk', v: function(x) { return e(x.r.nama) + '<br><small>' + ui.uang(x.r[K.harga]) + '</small>'; } },
                { t: 'Jumlah', v: function(x) { return '<div class="gButton">' + v.qbtn(x.id, -1, 'minus', 'Kurang') + '<b>' + x.n + '</b>' + v.qbtn(x.id, 1, 'plus', 'Tambah') + v.qbtn(x.id, 0, 'trush', 'Hapus') + '</div>'; } },
                { t: 'Subtotal', s: 'text-align:right', v: function(x) { return ui.uang(x.sub); } }
            ], rows);
            var metode = '<div class="aksi-bar">' + KR.metode.map(function(m) { return ui.chip(e(m), m === M.st.metode, "katalog.controller.metode('" + e(m) + "')"); }).join('') + '</div>';
            var bayar = '';
            if (tunai) {
                bayar = '<label for="kt-terima"><small>Uang diterima</small></label><input id="kt-terima" class="input" type="number" min="0" step="1" value="' + e(M.st.terima) + '" oninput="katalog.controller.terima(this.value)">' +
                    '<div class="aksi-bar">' + ui.chip('Uang pas', false, 'katalog.controller.nominal(0)') + ui.chip(ui.uang(50000), false, 'katalog.controller.nominal(50000)') + ui.chip(ui.uang(100000), false, 'katalog.controller.nominal(100000)') + '</div>' +
                    '<p id="kt-kembali">' + v.kembali() + '</p>';
            } else if (qris) { bayar = v.qris(); }
            return '<div id="kt-keranjang">' + tabel + '<h3>Total: ' + ui.uang(tot) + '</h3>' + metode + bayar +
                '<div class="aksi-bar">' + ui.btn(tunai ? 'Bayar tunai' : 'Sudah dibayar, simpan', 'check', 'katalog.controller.bayar()', true, 'Add') + ui.btn('Kosongkan', 'trush', 'katalog.controller.kosong()', true, 'Delete') + '</div></div>';
        },
        sukses: function(p, tot, dit) {
            var cj = KR.cetak && appCetak[KR.cetak] ? ui.btn('Cetak ' + appCetak[KR.cetak].judul, 'printer', "navigate('cetak/dok/" + KR.cetak + '.' + p.id + "')", true, 'Info') : '';
            var pairs = [['Nomor', e(p.nomor)], ['Metode', e(p.metode)], ['Total', ui.uang(tot)]];
            if (p.metode === 'Tunai') { pairs.push(['Diterima', ui.uang(dit)], ['Kembalian', ui.uang(dit - tot)]); }
            return '<div id="kt-sukses">' + ui.detail(pairs) + '<div class="aksi-bar">' + cj + ui.btn('Transaksi baru', 'plus', 'd.closePanel()', true, 'Add') + '</div></div>';
        }
    };

    M.controller = {
        katalog: function() {
            d.gebi('content').innerHTML = ui.panel(ui.head(K.judul, K.sub || ''),
                '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px"><input id="kt-cari" class="input" style="flex:1;min-width:180px" type="text" placeholder="Cari produk" aria-label="Cari produk" value="' + e(M.st.q) + '" oninput="katalog.controller.cari(this.value)"><span id="kt-cartbtn"></span></div>' +
                '<div id="kt-chip" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px"></div><div id="kt-grid" class="row card-container"></div>', menu.subnav());
            ui.tabsFit(); M.controller.draw();
            // lebar kontainer berubah (drawer buka/tutup, ubah ukuran): susun ulang kartu bila jumlah kolom berubah
            if (M.obs) { M.obs.disconnect(); }
            if (window.ResizeObserver) {
                M.obs = new ResizeObserver(function() { var g = d.gebi('kt-grid'); if (g && String(M.view.kolom(g)) !== g.getAttribute('data-n')) { M.controller.grid(); } });
                M.obs.observe(d.gebi('kt-grid'));
            }
        },
        view: function() { M.controller.katalog(); },
        grid: function() {
            var g = d.gebi('kt-grid'); if (!g) { return; }
            var rows = M.model.produk(), n = M.view.kolom(g);
            g.setAttribute('data-n', n);
            g.innerHTML = rows.length ? rows.map(function(r) { return M.view.kartu(r, (100 / n) + '%'); }).join('') : '<p>Produk tidak ditemukan. Ubah kata kunci atau kategori.</p>';
            ui.gambar();
        },
        draw: function() {
            if (!d.gebi('kt-grid')) { return; }
            d.gebi('kt-chip').innerHTML = M.view.chip();
            d.gebi('kt-cartbtn').innerHTML = M.view.tombolKeranjang();
            M.controller.grid(); ui.gambar();
        },
        // setelah keranjang berubah: segarkan katalog, dan drawer bila sedang terbuka (layar lebar: drawer dan katalog tampil bersamaan)
        segar: function() {
            M.controller.draw();
            if (d.qs('#panel.active #kt-keranjang')) { M.controller.keranjang(); }
        },
        cari: function(v) { M.st.q = v; M.controller.grid(); },
        kat: function(id) { M.st.kat = Number(id); M.controller.draw(); },
        tambah: function(id) { if (!M.model.ubah(id, 1)) { d.info('Stok tidak cukup'); return; } M.controller.segar(); },
        ubah: function(id, dl) { if (!M.model.ubah(id, dl)) { d.info('Stok tidak cukup'); return; } M.controller.segar(); },
        hapus: function(id) { M.st.cart = M.st.cart.filter(function(c) { return c.id != id; }); M.controller.segar(); },
        kosong: function() { M.st.cart = []; M.st.terima = ''; M.controller.segar(); },
        keranjang: function() {
            d.sidePanel('Keranjang (' + M.model.banyak() + ')', M.view.keranjang());
            ui.gambar();
        },
        metode: function(m) { M.st.metode = m; if (m !== 'Tunai') { M.st.terima = ''; } M.controller.keranjang(); },
        // ketik uang diterima: hanya kembalian yang diperbarui, kolom input tidak digambar ulang
        terima: function(v) { M.st.terima = v; var k = d.gebi('kt-kembali'); if (k) { k.innerHTML = M.view.kembali(); } },
        nominal: function(n) { M.st.terima = String(n || M.model.total()); M.controller.keranjang(); },

        // simpan induk, lalu item satu per satu (d.service.req), lalu tampilkan hasil
        bayar: function() {
            var rows = M.model.baris(), tot = M.model.total(), tunai = M.st.metode === 'Tunai';
            if (M.st.simpan) { return; }
            if (!rows.length) { d.info('Keranjang kosong'); return; }
            var dit = tunai ? Number(M.st.terima || 0) : tot;
            if (tunai && dit < tot) { d.info('Uang diterima kurang dari total'); return; }
            var h = Object.assign(M.model.baru(KR.induk), { nomor: M.model.nomor(), tgl: M.model.hariIni(), nama: KR.nama || '', metode: M.st.metode, bayar: dit, status: KR.status });
            var fkI = ui.fk(KR.item, KR.induk), fkP = ui.fk(KR.item, K.tb);
            M.st.simpan = true;
            d.service.req({ t: KR.induk, mod: 'create', data: h, id: 0 }, function() {
                var p = ui.baris(KR.induk).filter(function(x) { return x.nomor === h.nomor; })[0];
                if (!p) { M.st.simpan = false; d.info('Penjualan gagal disimpan'); return; }
                var kerja = rows.map(function(x) {
                    var b = M.model.baru(KR.item); b[fkI] = p.id; b[fkP] = x.r.id; b.jumlah = x.n; b.harga = Number(x.r[K.harga]);
                    return { t: KR.item, mod: 'create', data: b, id: 0 };
                });
                (function lanjut(i) {
                    if (i < kerja.length) { d.service.req(kerja[i], function() { lanjut(i + 1); }); return; }
                    M.st.cart = []; M.st.terima = ''; M.st.simpan = false;
                    M.controller.draw();
                    d.sidePanel('Pembayaran berhasil', M.view.sukses(p, tot, dit)); ui.gambar();
                })(0);
            });
        }
    };
})();
}
