/* Katalog kasir (generik): kartu produk, keranjang di drawer, pembayaran Tunai atau QRIS, dan kegiatan lain (jual, beli, keluar, masuk, retur, mutasi, dst). Semua dibaca dari appKatalog di config.js; tidak ada teks atau tabel domain di kode ini.
   Kartu produk memakai .card.shadow + .card-container (donat.css; ikon latar = aturan .card > svg); keranjang berupa kartu per produk (.kt-item, style.css) dan ubin kegiatan (ui.ubin); selebihnya ui.detail, ui.chip, ui.btn.
   Di halaman: kotak cari, menu ikon (ui.aksiTabel, isinya Filter) dan ikon keranjang + badge (ui.tombolIkon, sama dengan lonceng). Ubin kategori ada di drawer Filter (ui.filterPanel, ui.ubin).
   Aktif hanya bila appKatalog ada, jadi aplikasi lain tidak terpengaruh.
   appKatalog = { judul, sub, tb: tabel produk, harga: kolom harga, stok: kolom stok (opsional), chip: kolom ref kategori (opsional),
     ikon: ikon svg/ kartu, teks, atau peta {nama kategori: ikon, "*": ikon bawaan} (bawaan "cart"),
     keranjang: { induk: tabel transaksi, item: tabel rincian, metode: [pilihan option metode; "Tunai" = input uang diterima, "QRIS" = layar QR], status: status awal,
                  awalan: awalan nomor ("JL-" -> JL-001/2026), nama: isi kolom nama, cetak: kunci appCetak untuk tombol cetak setelah bayar },
     catat: { kegiatan: kolom kegiatan, ringkasan: kolom ringkasan } (opsional: kolom di keranjang.induk; tiap kegiatan tercatat di tabel kasir, kegiatan selain bayar sebagai satu baris berisi nomor dokumen dan ringkasan),
     kegiatan: [ ... ] (opsional; lihat di bawah),
     simpan: true = isi keranjang disimpan di localStorage (kunci appInfo.prefix + ".keranjang"),
     rute: { chip: nama modul, keranjang: nama modul } (opsional): <chip>/lihat/<slug> membuka katalog tersaring menurut tabel ref kolom chip (kolom slug dan status), <chip>/katalog seluruh katalog, <keranjang>/lihat membuka drawer keranjang }
   Kegiatan (kolom "Kegiatan" di drawer keranjang): tanpa appKatalog.kegiatan keranjang bekerja seperti kasir biasa. Dengan kegiatan, kasir memilih kegiatan (ubin ikon, label di bawah, maks 6 per baris) lalu isi keranjang disimpan ke tabel kegiatan itu:
     { nama: label ubin, ikon: nama ikon svg (bawaan menurut nama: kasir, jual, beli, keluar, masuk, retur, mutasi; lainnya menu),
       bayar: true = kegiatan kasir (metode Tunai/QRIS, uang diterima, kembalian); induk, item, status, awalan, cetak diambil dari keranjang kecuali ditulis lagi di sini,
       induk, item: tabel transaksi dan tabel rinciannya, awalan: awalan nomor, status: status awal,
       harga: true (harga produk, tetap) | "edit" (harga bisa diubah di keranjang) | false (tanpa harga: barang keluar, masuk, mutasi; kolom harga item tidak diisi),
       isi: { kolom: nilai } nilai tetap untuk kolom induk,
       form: [kolom induk yang dipilih di keranjang; ref = pilihan dari tabel induknya, option = pilihan, date/number/text = isian],
       saring: { kolom form ref: { kolom tabel ref: nilai } } (pilihan hanya baris yang cocok, mis. { pelanggan_id: { kategori: "Pelanggan" } }),
       opsional: [kolom form yang boleh kosong; kolom ref dan option lain wajib], satu: [kolom form yang minimal salah satunya harus diisi],
       modul: kunci halaman daftar (tombol "Buka daftar" setelah simpan), cetak: kunci appCetak (tombol cetak),
       login: true = harus masuk dulu, akun: { kolom induk: kolom akun } diisi dari akun yang masuk,
       sama: [kolom produk yang harus bernilai sama di seluruh keranjang; disalin ke induk], wajib: [kolom form yang tidak boleh kosong],
       untukSemua: true (bersama login) = setiap akun yang masuk boleh MEMBUAT transaksi ini walau perannya tanpa hak tulis; ubah dan hapus tetap mengikuti appAkses }
   Tabel item wajib punya kolom ref ke induk dan ke produk serta kolom jumlah (kolom harga hanya diisi bila ada). Induk wajib punya kolom nomor dan tgl; kegiatan bayar juga nama, metode, bayar, status.
   Gambar QRIS statis toko = appInfo.qris (berkas gambar); kosong = kotak penanda. Keranjang di memori, kecuali simpan: true, dan dibawa saat kegiatan diganti.
   Drawer keranjang dua langkah: (1) hanya daftar item, bar bawah sticky berisi tombol Bayar dan Total; (2) Bayar membuka detail: kegiatan, form kegiatan, pembayaran (Tunai/QRIS), uang diterima, dan kartu nominal dalam ribuan (2, 5, 10, 20, 50, 100; satu baris, tiap klik menjumlahkan ke uang diterima) dan ikon x untuk membersihkan uang diterima.
   Pembayaran QRIS dikonfirmasi manual oleh kasir; stok tidak dikurangi otomatis (di luar lingkup kit).
   Rute: katalog/katalog/1 (param = nama kegiatan, mis. katalog/katalog/beli, membuka kegiatan itu). Menyimpan lewat d.service.req (mengikuti mode offline atau API host). Komponen bersama: lihat ui di app.js. */
if (window.appKatalog) {
(function() {
    var K = appKatalog, KR = K.keranjang, e = ui.esc, M = window.katalog = {};
    // daftar kegiatan; tanpa K.kegiatan = satu kegiatan kasir bawaan (perilaku lama). Kegiatan bayar mewarisi keranjang; isiNama = isi kolom nama (KR.nama) karena nama kegiatan adalah label.
    var KG = (K.kegiatan && K.kegiatan.length ? K.kegiatan : [{ nama: '', bayar: true }]).map(function(g) {
        var o = g.bayar ? Object.assign({}, KR, { isiNama: KR.nama }, g) : Object.assign({}, g);
        if (o.harga === undefined) { o.harga = true; }
        return o;
    });
    // ikon bawaan ubin kegiatan menurut nama (huruf kecil); isi appKatalog.kegiatan[].ikon menimpa
    var IKON_KEG = { kasir: 'uang', jual: 'struk', beli: 'cart', keluar: 'upload', masuk: 'download', retur: 'prev', mutasi: 'house' };
    M.st = { q: '', kat: 0, cart: [], metode: KR.metode[0], terima: '', simpan: false, keg: 0, isi: {}, langkah: 0 };

    var KUNCI = (window.appInfo && appInfo.prefix || 'katalog') + '.keranjang';
    if (K.simpan) {
        try {
            var lama = JSON.parse(localStorage.getItem(KUNCI) || '[]');
            M.st.cart = (Array.isArray(lama) ? lama : []).filter(function(c) { return c && c.id && c.n > 0; });
        } catch (x) {}
    }

    M.model = {
        simpan: function() { if (K.simpan) { try { localStorage.setItem(KUNCI, JSON.stringify(M.st.cart)); } catch (x) {} } },
        akun: function() { return window.auth && auth.akun ? auth.akun() : null; },
        stok: function(r) { return K.stok ? Number(r[K.stok] || 0) : Infinity; },
        // kegiatan aktif
        keg: function() { return KG[M.st.keg] || KG[0]; },
        // ikon menurut kategori (id kolom chip): appKatalog.ikon = teks, atau peta nama kategori -> ikon dengan "*" sebagai bawaan
        ikon: function(k) {
            var i = K.ikon;
            if (i && typeof i === 'object') {
                var t = K.chip ? ui.tipe(K.tb, K.chip) : {};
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
        // isi keranjang: [{id, r: produk, n, h: harga satuan, sub}]; produk yang sudah dihapus dari dataset dilewati; kegiatan tanpa harga: h dan sub = 0
        baris: function() {
            var pakai = M.model.keg().harga;
            return M.st.cart.map(function(c) {
                var r = ui.rec(K.tb, c.id); if (!r) { return null; }
                var h = pakai ? (c.h != null ? c.h : Number(r[K.harga])) : 0;
                return { id: r.id, r: r, n: c.n, h: h, sub: Math.round(h * c.n) };
            }).filter(Boolean);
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
        // kartu nominal uang diterima (ribuan): tetap 2, 5, 10, 20, 50, 100; tiap klik menjumlahkan ke uang diterima
        nominal: function() { return [2000, 5000, 10000, 20000, 50000, 100000]; },
        // ada filter kategori bila kolom chip bertipe ref
        adaFilter: function() { return !!K.chip && ui.tipe(K.tb, K.chip).nama === 'ref'; },
        hariIni: function() { var n = new Date(), p = function(x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()); },
        // nomor berikutnya: awalan + urutan 3 digit + / + tahun
        nomor: function() {
            var kg = M.model.keg(), aw = kg.awalan || 'JL-', re = new RegExp('^' + aw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\d+)/'), mx = 0;
            ui.baris(kg.induk).forEach(function(r) { var m = re.exec(String(r.nomor || '')); if (m && Number(m[1]) > mx) { mx = Number(m[1]); } });
            return aw + ('00' + (mx + 1)).slice(-3) + '/' + new Date().getFullYear();
        },
        // baris kosong untuk simpan: kolom option terisi pilihan pertama
        baru: function(tb) {
            var o = ui.kosong(tb);
            ui.data(tb).tipe.forEach(function(t) { if (t.nama === 'option') { o[t.id] = String(t.arr).split(',')[0]; } });
            delete o.id; return o;
        },
        // ---- kolom form kegiatan (kolom induk yang dipilih di keranjang) ----
        opsional: function(kg, c) { return (kg.opsional || []).indexOf(c) >= 0; },
        // pilihan tabel ref: yang Nonaktif disembunyikan
        pilihan: function(tb, kg, c) {
            var sr = kg && kg.saring && kg.saring[c] || {};
            return ui.baris(tb).filter(function(r) { return r.status !== 'Nonaktif' && Object.keys(sr).every(function(x) { return r[x] == sr[x]; }); });
        },
        awal: function(kg, c) {
            var t = ui.tipe(kg.induk, c);
            if (t.nama === 'ref') { var p = M.model.pilihan(t.arr, kg, c)[0]; return M.model.opsional(kg, c) || !p ? '' : String(p.id); }
            if (t.nama === 'option') { return String(t.arr).split(',')[0]; }
            if (t.nama === 'date') { return M.model.hariIni(); }
            return '';
        },
        // nilai kolom form yang sedang dipilih (isian disimpan per kegiatan)
        isi: function(c) {
            var o = M.st.isi[M.st.keg] || (M.st.isi[M.st.keg] = {});
            if (o[c] === undefined) { o[c] = M.model.awal(M.model.keg(), c); }
            return o[c];
        },
        // pesan kesalahan form kegiatan, kosong bila lengkap
        cek: function() {
            var kg = M.model.keg(), pesan = '';
            (kg.form || []).forEach(function(c) {
                var t = ui.tipe(kg.induk, c);
                if (!pesan && (t.nama === 'ref' || t.nama === 'option') && !M.model.opsional(kg, c) && String(M.model.isi(c)) === '') { pesan = 'Pilih ' + ui.judul(c).toLowerCase(); }
            });
            (kg.wajib || []).forEach(function(c) {
                if (!pesan && String(M.model.isi(c)).trim() === '') { pesan = 'Isi ' + ui.judul(c).toLowerCase(); }
            });
            if (!pesan && kg.satu && !kg.satu.some(function(c) { return String(M.model.isi(c)) !== ''; })) { pesan = 'Pilih ' + kg.satu.map(function(c) { return ui.judul(c).toLowerCase(); }).join(' atau '); }
            return pesan;
        }
    };

    M.view = {
        // kartu produk lewat ui.kartu (app.js); pengaturan ikon: appKartu.katalog
        // jumlah kolom menurut lebar kontainer (bukan layar): drawer yang terbuka menyempitkan katalog; min. 2 (ponsel) dan maks 4, tiap kartu sekitar 180 px
        kolom: function(g) { return Math.max(2, Math.min(4, Math.floor((g.clientWidth || 360) / 180))); },
        kartu: function(r, lebar) {
            var s = M.model.stok(r), n = M.model.jumlah(r.id), habis = s <= 0;
            var isi = '<b>' + ui.uang(r[K.harga]) + '</b><small>' + e(r.kode || '') + (s === Infinity ? '' : (r.kode ? ' | ' : '') + (habis ? 'Stok habis' : 'Stok ' + s)) + '</small>' +
                (n ? '<div><span class="badge">Di keranjang: ' + n + '</span></div>' : '');
            return '<div class="col-1-4" style="width:' + lebar + '">' + ui.kartu(M.model.ikon(r[K.chip]), e(r.nama), isi, {
                kunci: 'katalog', kelas: habis ? 'redup' : '', gaya: habis ? '' : 'cursor:pointer;', klik: habis ? '' : 'katalog.controller.tambah(' + r.id + ')'
            }) + '</div>';
        },
        // isi drawer Filter: ubin kategori (Semua + satu per kategori), lalu Selesai dan Atur ulang
        filter: function() {
            var ubin = function(id, t, judul, ikon) { return { t: t, judul: judul, ikon: ikon, on: M.st.kat == id, act: 'katalog.controller.kat(' + id + ')' }; };
            var items = [ubin(0, 'Semua', '', 'menu')].concat(ui.baris(ui.tipe(K.tb, K.chip).arr).map(function(x) {
                return ubin(Number(x.id), x.nama || ui.label(x), ui.label(x), M.model.ikon(x.id));
            }));
            return ui.filterPanel(ui.ubin(ui.judul(K.chip), items), { id: 'kt-filter', reset: 'katalog.controller.reset()' });
        },
        // menu ikon (titik tiga) berisi Filter; kosong bila katalog tanpa filter kategori
        aksi: function() {
            if (!M.model.adaFilter()) { return ''; }
            return ui.aksiTabel('katalog', { judul: K.judul, ikon: true, menu: ['filter'], filter: M.controller.filter, nFilter: function() { return M.st.kat ? 1 : 0; } });
        },
        // ikon keranjang + badge jumlah barang (ui.tombolIkon, sama dengan lonceng)
        tombolKeranjang: function() {
            var g = M.model.keg().nama;
            return ui.tombolIkon('cart', 'Keranjang' + (KG.length > 1 && g ? ' ' + e(g) : ''), 'katalog.controller.buka()', { n: M.model.banyak() });
        },
        // kolom Kegiatan: satu ubin per kegiatan (ikon, label di bawah), maks 6 per baris; hanya bila ada lebih dari satu. Ikon = g.ikon, atau bawaan menurut nama, atau menu
        kegiatan: function() {
            if (KG.length < 2) { return ''; }
            var ik = function(g) { return g.ikon || IKON_KEG[String(g.nama || '').toLowerCase()] || 'menu'; };
            return ui.ubin('Kegiatan', KG.map(function(g, i) { return { t: g.nama, ikon: ik(g), on: i === M.st.keg, act: 'katalog.controller.kegiatan(' + i + ')' }; }));
        },
        // isian kolom induk kegiatan: ref dan option = pilihan, lainnya = kotak isian
        form: function() {
            var kg = M.model.keg();
            return (kg.form || []).map(function(c) {
                var t = ui.tipe(kg.induk, c), v = M.model.isi(c), id = 'kt-f-' + c, ctl, ops;
                var lab = '<label for="' + id + '"><small>' + e(ui.judul(c)) + '</small></label>';
                if (t.nama === 'ref' || t.nama === 'option') {
                    ops = t.nama === 'ref' ? M.model.pilihan(t.arr, kg, c).map(function(r) { return [r.id, ui.label(r)]; }) : String(t.arr).split(',').map(function(o) { return [o, o]; });
                    ctl = '<select id="' + id + '" class="input" onchange="katalog.controller.isi(\'' + c + '\',this.value)">' + (M.model.opsional(kg, c) ? '<option value="">-</option>' : '') +
                        ops.map(function(o) { return '<option value="' + e(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + e(o[1]) + '</option>'; }).join('') + '</select>';
                } else {
                    ctl = '<input id="' + id + '" class="input" type="' + (t.nama === 'date' ? 'date' : t.nama === 'number' || t.nama === 'rp' ? 'number' : 'text') + '" value="' + e(v) + '" oninput="katalog.controller.isi(\'' + c + '\',this.value)">';
                }
                return lab + ctl;
            }).join('');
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
        // tombol stepper jumlah (kartu keranjang): d = +1 / -1, 0 = hapus
        qbtn: function(id, d, ikon, label) {
            return '<button type="button" class="kt-q" aria-label="' + label + '" onclick="katalog.controller.' + (d ? 'ubah(' + id + ',' + d + ')' : 'hapus(' + id + ')') + '"><img data-src="?' + ikon + '/32x32" alt=""></button>';
        },
        // satu produk di keranjang: foto, nama, harga (atau isian harga bila kegiatan "edit"), stepper jumlah (di jumlah 1 tombol kurang menjadi tempat sampah)
        item: function(x, kg) {
            var v = M.view, satuan = e(x.r.satuan || x.r.kode || '');
            var harga = kg.harga === 'edit' ? '<label class="kt-edit"><small>Harga</small><input class="input" type="number" min="0" step="1" aria-label="Harga" value="' + e(x.h) + '" onchange="katalog.controller.harga(' + x.id + ',this.value)"></label>' :
                kg.harga ? '<b class="kt-harga">' + ui.uang(x.h) + '</b>' : '<small class="kt-sat">' + satuan + '</small>';
            var sub = kg.harga ? '<small class="kt-sub">' + 'Subtotal ' + '<b>' + ui.uang(x.sub) + '</b></small>' : '<span></span>';
            return '<div class="kt-item"><div class="kt-foto"><img data-src="?' + e(M.model.ikon(x.r[K.chip])) + '/64x64" alt=""></div>' +
                '<div class="kt-info"><div class="kt-nama">' + e(x.r.nama) + '</div>' + harga +
                '<div class="kt-bawah">' + sub + '<div class="kt-qty">' + (x.n > 1 ? v.qbtn(x.id, -1, 'minus', 'Kurang') : v.qbtn(x.id, 0, 'trush', 'Hapus')) + '<b>' + x.n + '</b>' + v.qbtn(x.id, 1, 'plus', 'Tambah') + '</div></div></div></div>';
        },
        // kartu nominal uang diterima: satu baris, maks 6, angka dalam ribuan (2 = 2.000) tanpa Rp
        nominal: function() {
            var ns = M.model.nominal();
            return '<div class="kt-nom" role="group" aria-label="Nominal (dalam ribuan)" style="grid-template-columns:repeat(' + Math.min(ns.length, 6) + ',minmax(0,1fr))">' + ns.map(function(n) {
                return '<button type="button" class="kt-nom-i" title="' + ui.uang(n) + '" onclick="katalog.controller.nominal(' + n + ')">' + (n / 1000) + '</button>';
            }).join('') + '</div>';
        },
        // bar bawah sticky: total (atau jumlah barang bila kegiatan tanpa harga) dan tombol
        bar: function(kg, tombol) {
            var h = kg.harga;
            return '<div class="kt-bar"><div class="kt-tot"><small>' + (h ? 'Total' : 'Jumlah barang') + '</small><b>' + (h ? ui.uang(M.model.total()) : M.model.banyak()) + '</b></div>' + tombol + '</div>';
        },
        // langkah 1: hanya item + bar bawah (Bayar, Total)
        item1: function(kg, rows) {
            var v = M.view;
            return '<div class="kt-daftar"><div class="kt-judul">' + rows.length + ' produk</div>' + rows.map(function(x) { return v.item(x, kg); }).join('') + '</div>' +
                v.bar(kg, ui.btn('Bayar', 'check', 'katalog.controller.lanjut()', true, 'Add'));
        },
        // langkah 2: detail = kegiatan, form kegiatan, pembayaran (Tunai/QRIS), uang diterima, nominal; bar bawah = total + simpan
        detail: function(kg) {
            var v = M.view, bayar = !!kg.bayar, tunai = bayar && M.st.metode === 'Tunai', qris = bayar && M.st.metode === 'QRIS';
            var atas = '<div class="aksi-bar">' + ui.btn('Kembali ke item', 'prev', 'katalog.controller.balik()', true, 'Back') + '</div>' + v.kegiatan() + v.form();
            var metode = bayar ? '<label><small>Pembayaran</small></label><div class="kt-metode" style="grid-template-columns:repeat(' + Math.min(KR.metode.length, 6) + ',minmax(0,1fr))">' + KR.metode.map(function(m) { return ui.chip(e(m), m === M.st.metode, "katalog.controller.metode('" + e(m) + "')"); }).join('') + '</div>' : '';
            var byr = '';
            if (tunai) {
                byr = '<label for="kt-terima"><small>Uang diterima</small></label><div class="kt-terima"><input id="kt-terima" class="input" type="number" min="0" step="1" value="' + e(M.st.terima) + '" oninput="katalog.controller.terima(this.value)">' +
                    '<button type="button" class="kt-x" aria-label="Bersihkan uang diterima" title="Bersihkan" onclick="katalog.controller.bersih()"><img data-src="?x/32x32" alt=""></button></div>' +
                    '<label><small>Nominal (dalam ribuan)</small></label>' + v.nominal() + '<p id="kt-kembali">' + v.kembali() + '</p>';
            } else if (qris) { byr = v.qris(); }
            var simpan = bayar ? (tunai ? 'Bayar tunai' : 'Sudah dibayar, simpan') : 'Simpan ' + e(kg.nama || 'transaksi');
            return atas + metode + byr + v.bar(kg, ui.btn(simpan, 'check', 'katalog.controller.bayar()', true, 'Add'));
        },
        // isi drawer keranjang: langkah 0 = item, langkah 1 = detail
        keranjang: function() {
            var kg = M.model.keg(), rows = M.model.baris();
            if (!rows.length) { M.st.langkah = 0; return '<div id="kt-keranjang"><p>Keranjang kosong. Klik produk di katalog untuk menambahkannya.</p></div>'; }
            return '<div id="kt-keranjang">' + (M.st.langkah ? M.view.detail(kg) : M.view.item1(kg, rows)) + '</div>';
        },
        sukses: function(p, tot, dit, kg, n) {
            var cj = kg.cetak && window.appCetak && appCetak[kg.cetak] ? ui.btn('Cetak ' + appCetak[kg.cetak].judul, 'printer', "navigate('cetak/dok/" + kg.cetak + '.' + p.id + "')", true, 'Info') : '';
            var dl = kg.modul ? ui.btn('Buka daftar', 'menu', "navigate('" + kg.modul + '/' + kg.modul + "/1')", true, 'Edit') : '';
            var pairs = [['Nomor', e(p.nomor)]];
            if (kg.nama) { pairs.push(['Kegiatan', e(kg.nama)]); }
            if (kg.bayar) { pairs.push(['Metode', e(p.metode)], ['Total', ui.uang(tot)]); if (p.metode === 'Tunai') { pairs.push(['Diterima', ui.uang(dit)], ['Kembalian', ui.uang(dit - tot)]); } }
            else { if (kg.harga) { pairs.push(['Total', ui.uang(tot)]); } pairs.push(['Jumlah barang', n]); pairs.push(['Status', e(p.status)]); }
            return '<div id="kt-sukses">' + ui.detail(pairs) + '<div class="aksi-bar">' + cj + dl + ui.btn('Transaksi baru', 'plus', 'd.closePanel()', true, 'Add') + '</div></div>';
        }
    };

    M.controller = {
        // param rute = nama kegiatan (mis. katalog/katalog/beli); selain itu kegiatan terakhir dipertahankan
        katalog: function(param) {
            var p = String(param || '').toLowerCase();
            KG.forEach(function(g, i) { if (p && String(g.nama).toLowerCase() === p) { M.st.keg = i; } });
            if (K.simpan) { M.st.cart = M.st.cart.filter(function(c) { return ui.rec(K.tb, c.id); }); }
            d.gebi('content').innerHTML = ui.panel(ui.head(K.judul, K.sub || ''),
                '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px"><input id="kt-cari" class="input" style="flex:1;min-width:180px" type="text" placeholder="Cari produk" aria-label="Cari produk" value="' + e(M.st.q) + '" oninput="katalog.controller.cari(this.value)"><span id="kt-aksi"></span><span id="kt-cartbtn"></span></div>' +
                '<div id="kt-grid" class="row card-container"></div>', menu.subnav());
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
            M.model.simpan();
            if (!d.gebi('kt-grid')) { return; }
            d.gebi('kt-aksi').innerHTML = M.view.aksi();
            d.gebi('kt-cartbtn').innerHTML = M.view.tombolKeranjang();
            M.controller.grid(); ui.gambar();
        },
        // setelah keranjang berubah: segarkan katalog, dan drawer bila sedang terbuka (layar lebar: drawer dan katalog tampil bersamaan)
        segar: function() {
            M.controller.draw();
            if (d.qs('#panel.active #kt-keranjang')) { M.controller.keranjang(); }
        },
        cari: function(v) { M.st.q = v; M.controller.grid(); },
        // pilih kategori; drawer Filter yang terbuka ikut disegarkan
        kat: function(id) { M.st.kat = Number(id); M.controller.draw(); if (d.qs('#panel.active #kt-filter')) { M.controller.filter(); } },
        // buka drawer Filter (dari menu ikon)
        filter: function() { d.sidePanel('Filter | ' + K.judul, M.view.filter()); ui.gambar(); },
        // kategori dan pencarian kembali ke bawaan
        reset: function() { M.st.kat = 0; M.st.q = ''; var c = d.gebi('kt-cari'); if (c) { c.value = ''; } M.controller.draw(); M.controller.filter(); },
        tambah: function(id) { if (!M.model.ubah(id, 1)) { d.info('Stok tidak cukup'); return; } M.controller.segar(); },
        ubah: function(id, dl) { if (!M.model.ubah(id, dl)) { d.info('Stok tidak cukup'); return; } M.controller.segar(); },
        hapus: function(id) { M.st.cart = M.st.cart.filter(function(c) { return c.id != id; }); M.controller.segar(); },
        kosong: function() { M.st.cart = []; M.st.terima = ''; M.st.langkah = 0; M.controller.segar(); },
        keranjang: function() {
            var v = M.view.keranjang();
            d.sidePanel(M.st.langkah ? 'Detail' : 'Keranjang (' + M.model.banyak() + ')', v);
            ui.gambar();
        },
        // buka dari ikon keranjang: selalu mulai dari daftar item
        buka: function() { M.st.langkah = 0; M.controller.keranjang(); },
        lanjut: function() { if (!M.model.baris().length) { d.info('Keranjang kosong'); return; } M.st.langkah = 1; M.controller.keranjang(); },
        balik: function() { M.st.langkah = 0; M.controller.keranjang(); },
        // ganti kegiatan: isi keranjang dibawa, uang diterima dikosongkan
        kegiatan: function(i) { M.st.keg = Number(i); M.st.terima = ''; M.controller.draw(); M.controller.keranjang(); },
        // isian kolom form kegiatan: hanya disimpan, drawer tidak digambar ulang
        isi: function(c, v) { (M.st.isi[M.st.keg] || (M.st.isi[M.st.keg] = {}))[c] = v; },
        // harga satuan yang diubah di keranjang (kegiatan harga "edit")
        harga: function(id, v) { var c = M.model.dalam(id); if (c) { c.h = Math.max(0, Number(v) || 0); } M.controller.keranjang(); },
        metode: function(m) { M.st.metode = m; if (m !== 'Tunai') { M.st.terima = ''; } M.controller.keranjang(); },
        // ketik uang diterima: hanya kembalian yang diperbarui, kolom input tidak digambar ulang
        terima: function(v) { M.st.terima = v; var k = d.gebi('kt-kembali'); if (k) { k.innerHTML = M.view.kembali(); } },
        // kartu nominal: menjumlahkan ke uang diterima (bukan mengganti); hanya input dan kembalian yang diperbarui
        nominal: function(n) { M.controller.terimaSet(Number(M.st.terima || 0) + Number(n)); },
        bersih: function() { M.controller.terimaSet(''); var c = d.gebi('kt-terima'); if (c) { c.focus(); } },
        terimaSet: function(v) { var c = d.gebi('kt-terima'); if (c) { c.value = v; } M.controller.terima(String(v)); },

        // simpan induk, lalu item satu per satu (d.service.req), lalu tampilkan hasil
        bayar: function() {
            var kg = M.model.keg(), rows = M.model.baris(), tot = M.model.total(), bayar = !!kg.bayar, tunai = bayar && M.st.metode === 'Tunai';
            if (M.st.simpan) { return; }
            var a = M.model.akun();
            if (kg.login && !a) { d.info('Masuk dulu untuk melanjutkan'); d.closePanel(); navigate('auth/login/1'); return; }
            if (!rows.length) { d.info('Keranjang kosong'); return; }
            var beda = (kg.sama || []).filter(function(c) { return rows.some(function(x) { return x.r[c] != rows[0].r[c]; }); })[0];
            if (beda) { d.info('Satu transaksi hanya untuk satu ' + ui.judul(beda).toLowerCase() + '. Pisahkan produk lainnya.'); return; }
            var dit = tunai ? Number(M.st.terima || 0) : tot;
            if (tunai && dit < tot) { d.info('Uang diterima kurang dari total'); return; }
            var salah = M.model.cek(); if (salah) { d.info(salah); return; }
            var h = Object.assign(M.model.baru(kg.induk), kg.isi || {}, { nomor: M.model.nomor(), tgl: M.model.hariIni() });
            (kg.form || []).forEach(function(c) {
                var t = ui.tipe(kg.induk, c), v = M.model.isi(c);
                h[c] = t.nama === 'ref' ? (v === '' ? 0 : Number(v)) : (t.nama === 'number' || t.nama === 'rp') && v !== '' ? Number(v) : v;
            });
            (kg.sama || []).forEach(function(c) { h[c] = rows[0].r[c]; });
            var isiAkun = function() { Object.keys(kg.akun || {}).forEach(function(c) { if (a) { h[c] = a[kg.akun[c]] || ''; } }); };
            var ring = M.model.banyak() + ' barang' + (kg.harga ? ', ' + ui.uang(tot) : ''), ct = K.catat || {};
            if (bayar) { Object.assign(h, { nama: kg.isiNama || '', metode: M.st.metode, bayar: dit, status: kg.status }); if (ui.tipe(kg.induk, ct.kegiatan).nama) { h[ct.kegiatan] = kg.nama; } if (ui.tipe(kg.induk, ct.ringkasan).nama) { h[ct.ringkasan] = ring; } }
            else if (kg.status) { h.status = kg.status; }
            isiAkun();
            var n = M.model.banyak(), fkI = ui.fk(kg.item, kg.induk), fkP = ui.fk(kg.item, K.tb), adaHarga = !!ui.tipe(kg.item, 'harga').nama;
            // hak tulis diperiksa di depan: penolakan d.service.req tidak memanggil callback, sehingga tombol akan macet
            var semua = !!(kg.login && kg.untukSemua);
            if (!semua && window.auth && auth.bolehTulis && !auth.bolehTulis({ t: kg.induk, mod: 'create', data: Object.assign({}, h), id: 0 })) { d.info('Anda tidak berhak membuat transaksi ini'); return; }
            var kirim = function(q, cb) { if (semua && window.auth && auth.tulis) { auth.tulis(function() { d.service.req(q, cb); }); } else { d.service.req(q, cb); } };
            M.st.simpan = true;
            kirim({ t: kg.induk, mod: 'create', data: h, id: 0 }, function() {
                var p = ui.baris(kg.induk).filter(function(x) { return x.nomor === h.nomor; })[0];
                if (!p) { M.st.simpan = false; d.info('Penyimpanan gagal'); return; }
                var kerja = rows.map(function(x) {
                    var b = M.model.baru(kg.item); b[fkI] = p.id; b[fkP] = x.r.id; b.jumlah = x.n; if (adaHarga) { b.harga = x.h; }
                    return { t: kg.item, mod: 'create', data: b, id: 0 };
                });
                (function lanjut(i) {
                    if (i < kerja.length) { kirim(kerja[i], function() { lanjut(i + 1); }); return; }
                    var akhir = function() {
                        M.st.cart = []; M.st.terima = ''; M.st.simpan = false; M.st.langkah = 0; delete M.st.isi[M.st.keg];
                        M.controller.draw();
                        d.sidePanel(bayar ? 'Pembayaran berhasil' : (kg.nama || 'Transaksi') + ' tersimpan', M.view.sukses(p, tot, dit, kg, n)); ui.gambar();
                    };
                    // kegiatan selain bayar: satu baris catatan di tabel keranjang.induk (nomor dokumen, kegiatan, ringkasan)
                    if (!bayar && K.catat && kg.induk !== KR.induk) {
                        var c = M.model.baru(KR.induk); c.nomor = p.nomor; c.tgl = h.tgl; c.metode = ''; c.bayar = 0; c.status = KR.status; c.nama = '';
                        if (ui.tipe(KR.induk, ct.kegiatan).nama) { c[ct.kegiatan] = kg.nama; } if (ui.tipe(KR.induk, ct.ringkasan).nama) { c[ct.ringkasan] = ring; }
                        kirim({ t: KR.induk, mod: 'create', data: c, id: 0 }, akhir); return;
                    }
                    akhir();
                })(0);
            });
        }
    };

    // ---- rute tambahan dari appKatalog.rute (nama modul ditentukan data) ----
    var R = K.rute || {};
    var pasang = function(nama, ctl) { if (nama && !(window[nama] && window[nama].controller)) { window[nama] = { controller: ctl }; } };
    pasang(R.chip, {
        lihat: function(slug) {
            var tb = ui.tipe(K.tb, K.chip).arr, s = String(slug || '').toLowerCase();
            var t = ui.baris(tb).filter(function(x) { return String(x.slug).toLowerCase() === s && (x.status == null || x.status === 'Aktif'); })[0];
            if (!t) { d.gebi('content').innerHTML = ui.panel(ui.head('Halaman tidak tersedia', ''), '<p>Tidak ditemukan atau sudah tidak aktif.</p>' + ui.btn('Lihat semua produk', 'cart', "navigate('katalog/katalog/1')", true, 'Info'), menu.subnav()); return; }
            M.st.kat = t.id; M.controller.katalog();
        },
        katalog: function() { M.st.kat = 0; M.controller.katalog(); }
    });
    pasang(R.keranjang, { lihat: function() { M.controller.katalog(); M.controller.buka(); } });
})();
}
