/* Laporan (generik, salinan lokal pengganti laporan.js kit): rekap per kelompok dari appLaporan (config.js).
   Menambah: filter periode dan rentang tanggal, pencarian, urutan, total, klik baris = daftar dokumen (panel samping, lalu buka dokumennya),
   pindah antar laporan sejenis lewat chip jenis laporan (tanpa kembali ke menu), Filter (drawer), Ekspor CSV dan Cetak lewat menu Lainnya (ui.aksiTabel kit); kotak cari tetap di halaman.
   Rute: lap/<kunci>/<param>, param = "<laporan>.<chip>" atau "<chip>" (chip "semua" = tanpa saringan). Kunci mana pun memuat laporan mana pun
   dalam kelompok yang sama; menu hanya perlu satu entri per kelompok (menuData.rute memetakan laporan lain ke entri kelompoknya).
   appLaporan[kunci] = { judul, singkat, sub, grup, awal, tb, per, pJudul, lbl, kolom, chip, tgl, rinci }
     grup   = kelompok laporan (chip jenis laporan); awal = true pada laporan pertama (entri menu) kelompok itu
     tb     = tabel sumber; per = kolom pengelompokan (date = per bulan MM/YYYY, ref = nama rekaman, lainnya = nilainya)
     lbl    = [kolom] yang digabung jadi nama kelompok (mis. kode dan nama akun), menggantikan nilai per
     kolom  = [[judul], [judul, "#hitungan" | kolom]]: tanpa kolom = banyak baris, dengan kolom = jumlah
     chip   = kolom option atau ref sebagai chip saringan (status, kegiatan, jenis)
     tgl    = kolom tanggal untuk filter periode: bawaan per bila bertipe date, atau kolom "tgl"; "kolomRef.kolom" = tanggal dari tabel induk
              (mis. "penjualan_id.tgl"); false = laporan tanpa periode
     rinci  = kolom daftar dokumen di panel samping (bawaan: kolom modul tabel itu di appModul, atau kolom dasar)
   Bergantung pada kit: ui (head, panel, btn, chip, table, kolom, kolomDasar, baris2, cariDasar, tipe, rec, label, judul, fk, esc, gambar), hitung (baris, jumlah, tampil, kol), menu.subnav, d. */
if (window.appLaporan) {
(function() {
    var L = appLaporan, e = ui.esc, M = window.lap = {};
    var PRESET = [['semua', 'Semua periode'], ['hari', 'Hari ini'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['bulan', 'Bulan ini'], ['bulanlalu', 'Bulan lalu'],
        ['kuartal', 'Kuartal ini'], ['tahun', 'Tahun ini'], ['tahunlalu', 'Tahun lalu'], ['rentang', 'Rentang tanggal']];
    var URUT = [['', 'Urut nama'], ['besar', 'Nilai terbesar'], ['kecil', 'Nilai terkecil']];
    var p2 = function(n) { return (n < 10 ? '0' : '') + n; };
    var iso = function(t) { return t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()); };
    var tgl = ui.tgl;   // format DD/MM/YYYY dari kit
    var coba = function(f, lain) { try { return f(); } catch (x) { return lain; } };

    // chip, periode, tanggal, pencarian, urutan; periode dan tanggal dibawa antar laporan, pencarian dan urutan kembali kosong saat ganti laporan
    M.st = { key: '', entri: '', chip: 'semua', per: 'semua', dari: '', sampai: '', q: '', urut: '', hasil: null };

    M.model = {
        // [dari, sampai] (YYYY-MM-DD) untuk satu pilihan periode; kosong = tanpa batas
        rentang: function(p) {
            var n = new Date(), y = n.getFullYear(), m = n.getMonth(), h = n.getDate(), t = function(a, b, c) { return iso(new Date(a, b, c)); }, q = Math.floor(m / 3) * 3;
            switch (p) {
                case 'hari': return [t(y, m, h), t(y, m, h)];
                case '7': return [t(y, m, h - 6), t(y, m, h)];
                case '30': return [t(y, m, h - 29), t(y, m, h)];
                case 'bulan': return [t(y, m, 1), t(y, m + 1, 0)];
                case 'bulanlalu': return [t(y, m - 1, 1), t(y, m, 0)];
                case 'kuartal': return [t(y, q, 1), t(y, q + 3, 0)];
                case 'tahun': return [t(y, 0, 1), t(y, 11, 31)];
                case 'tahunlalu': return [t(y - 1, 0, 1), t(y - 1, 11, 31)];
            }
            return ['', ''];
        },
        // kolom tanggal laporan c ('' = tanpa periode)
        kolTgl: function(c) {
            if (c.tgl === false) { return ''; }
            if (c.tgl) { return c.tgl; }
            if (ui.tipe(c.tb, c.per).nama === 'date') { return c.per; }
            return ui.tipe(c.tb, 'tgl').nama === 'date' ? 'tgl' : '';
        },
        // tanggal (YYYY-MM-DD) satu baris; "kolomRef.kolom" membaca dari rekaman induk
        tglBaris: function(c, r) {
            var p = String(M.model.kolTgl(c)).split('.'), v = '';
            if (p.length === 2) { var x = ui.rec(ui.tipe(c.tb, p[0]).arr, r[p[0]]); v = x ? x[p[1]] : ''; } else if (p[0]) { v = r[p[0]]; }
            return v ? String(v).slice(0, 10) : '';
        },
        // satu baris -> { k: kunci urut, l: nama kelompok }
        grup: function(c, r) {
            if (c.lbl) { var s = c.lbl.map(function(k) { return r[k]; }).filter(Boolean).join(' - '); return { k: s.toLowerCase(), l: s || '-' }; }
            var t = ui.tipe(c.tb, c.per), v = r[c.per];
            if (t.nama === 'date') { var b = v ? String(v).slice(0, 7) : ''; return { k: b, l: b ? b.slice(5, 7) + '/' + b.slice(0, 4) : '-' }; }
            if (t.nama === 'ref') { var x = ui.rec(t.arr, v), l = x ? (ui.label(x) || '#' + v) : (v ? '#' + v : '-'); return { k: l.toLowerCase(), l: l }; }
            l = v == null || v === '' ? '-' : String(v);
            return { k: l.toLowerCase(), l: l };
        },
        // teks yang dicari pada satu baris (kolom cari dasar tabel, ref sudah berupa nama)
        teks: function(c, r) {
            return coba(function() { var o = ui.baris2(c.tb, r); return ui.cariDasar(c.tb).map(function(k) { return o[k]; }).join(' ').toLowerCase(); }, '');
        },
        // pilihan chip laporan c: [[nilai, teks]]
        chips: function(c) {
            if (!c.chip) { return []; }
            var t = ui.tipe(c.tb, c.chip);
            if (t.nama === 'option') { return String(t.arr).split(',').map(function(x) { return [x, x]; }); }
            if (t.nama === 'ref') { return ui.baris(t.arr).map(function(x) { return [String(x.id), ui.label(x)]; }); }
            return [];
        },
        // baris sumber setelah chip, periode, dan pencarian
        baris: function(c) {
            var saring, S = M.st, rows;
            if (c.chip && S.chip !== 'semua') { saring = {}; saring[c.chip] = ui.tipe(c.tb, c.chip).nama === 'ref' ? Number(S.chip) : S.chip; }
            rows = hitung.baris(c.tb, saring);
            if (c.chip && S.chip !== 'semua' && ui.tipe(c.tb, c.chip).nama !== 'ref') { rows = rows.filter(function(r) { return r[c.chip] === S.chip; }); }
            var ada = M.model.kolTgl(c);
            if (ada && (S.dari || S.sampai)) {
                rows = rows.filter(function(r) { var t = M.model.tglBaris(c, r); return t && (!S.dari || t >= S.dari) && (!S.sampai || t <= S.sampai); });
            }
            var q = S.q.trim().toLowerCase();
            if (q) { rows = rows.filter(function(r) { return M.model.grup(c, r).l.toLowerCase().indexOf(q) >= 0 || M.model.teks(c, r).indexOf(q) >= 0; }); }
            return rows;
        },
        // hasil laporan: { grup: [{id, k, l, rows, n: angka, t: teks}], total: {n, t}, baris }
        hasil: function(c) {
            var K = c.kolom || [], rows = M.model.baris(c), g = {}, daftar = [];
            var angka = function(rs) { return K.map(function(k) { return k[1] ? hitung.jumlah(rs, k[1]) : rs.length; }); };
            var teks = function(ns) { return ns.map(function(v, i) { return K[i][1] ? hitung.tampil(c.tb, K[i][1], v) : String(v); }); };
            rows.forEach(function(r) {
                var x = M.model.grup(c, r), id = 'k' + x.k;
                if (!g[id]) { g[id] = { k: x.k, l: x.l, rows: [] }; daftar.push(g[id]); }
                g[id].rows.push(r);
            });
            daftar.forEach(function(x) { x.n = angka(x.rows); x.t = teks(x.n); });
            var u = M.st.urut, i0 = Math.max(0, K.findIndex(function(k) { return k[1]; }));
            daftar.sort(function(a, b) {
                if (u) { var s = a.n[i0] - b.n[i0]; return (u === 'besar' ? -s : s) || (a.k < b.k ? -1 : 1); }
                return a.k < b.k ? -1 : a.k > b.k ? 1 : 0;
            });
            daftar.forEach(function(x, i) { x.id = i; });
            var tn = angka(rows);
            return { grup: daftar, total: { n: tn, t: teks(tn) }, baris: rows.length };
        },
        // semua laporan satu kelompok, berurutan seperti di appLaporan
        saudara: function(c) { return Object.keys(L).filter(function(k) { return L[k].grup && L[k].grup === c.grup; }); },
        // kunci entri menu kelompok (laporan awal)
        entri: function(c) { var s = M.model.saudara(c); return s.filter(function(k) { return L[k].awal; })[0] || s[0] || ''; },
        // modul appModul untuk tabel tb: induk bila tb tabel anak
        modul: function(tb) { return Object.keys(appModul).filter(function(k) { return appModul[k].tb === tb; })[0] || ''; },
        modulInduk: function(tb) {
            var h = '', cari = function(a, k) { (a || []).forEach(function(x) { x = typeof x === 'string' ? { tb: x } : x; if (x.tb === tb && !h) { h = k; } cari(x.anak, k); }); };
            Object.keys(appModul).forEach(function(k) { if (!h) { cari(appModul[k].anak, k); } });
            return h;
        },
        // kolom daftar dokumen di panel samping
        kolomRinci: function(c) {
            var mk = M.model.modul(c.tb), cols = c.rinci || (mk && appModul[mk].cols) || ui.kolomDasar(c.tb, 6);
            return ui.kolom(c.tb, cols, hitung.kol);
        },
        // jumlah filter aktif di drawer dan chip (pencarian tidak dihitung: kotaknya di halaman)
        nFilter: function(c) { var S = M.st; return (S.chip !== 'semua' ? 1 : 0) + (S.per !== 'semua' ? 1 : 0) + (S.urut ? 1 : 0); },
        // judul kolom pertama
        judulGrup: function(c) { return c.pJudul || ui.judul(c.per); }
    };

    M.view = {
        // satu halaman penuh: chip jenis laporan, chip saringan, filter, lalu isi
        halaman: function(entri, k, chip) {
            var c = L[k]; if (!c) { return; }
            if (M.st.key !== k) { M.st.q = ''; M.st.urut = ''; M.st.key = k; }
            // router mengecilkan huruf param (script.js), jadi chip dicocokkan tanpa membedakan huruf besar-kecil
            var cocok = M.model.chips(c).filter(function(x) { return String(x[0]).toLowerCase() === String(chip).toLowerCase(); })[0];
            M.st.entri = entri; M.st.chip = chip !== 'semua' && cocok ? cocok[0] : 'semua';
            var menuKiri = coba(function() { return menu.subnav(); }, '');
            d.gebi('content').innerHTML = ui.panel(ui.head(c.judul, c.sub || ''), M.view.atas(c) + '<div id="lap-isi">' + M.view.isi(c) + '</div>', menuKiri);
            if (ui.tabsFit) { ui.tabsFit(); }
            if (ui.gambar) { ui.gambar(); }
            if (d.qs('#panel.active #lap-filter')) { M.controller.filter(); }   // drawer Filter yang terbuka ikut disegarkan (ganti laporan, atur ulang)
        },
        // sumber ui.aksiTabel (Ekspor CSV dan Cetak kit): kolom {t, k, s}, baris = teks tampil sesuai saringan saat ini; baris Total ikut
        tabel: function(c) {
            var K = c.kolom || [];
            return {
                judul: c.judul,
                cols: [{ t: M.model.judulGrup(c), k: 'b' }].concat(K.map(function(k, i) { return { t: k[0], k: 'k' + i, s: 'text-align:right' }; })),
                rows: function() {
                    var H = M.model.hasil(c), o = function(l, t) { var r = { b: l }; t.forEach(function(v, i) { r['k' + i] = v; }); return r; };
                    return H.grup.map(function(g) { return o(g.l, g.t); }).concat([o('Total', H.total.t)]);
                }
            };
        },
        go: function(k, chip) { return "navigate('lap/" + M.st.entri + '/' + k + '.' + encodeURIComponent(chip) + "')"; },
        atas: function(c) {
            var S = M.st, k = S.key, sd = M.model.saudara(c), ch = M.model.chips(c), ada = !!M.model.kolTgl(c), off = ada ? '' : ' disabled';
            var jenis = sd.length > 1 ? '<div class="aksi-bar lap-ui" style="flex-wrap:wrap">' + sd.map(function(x) { return ui.chip(e(L[x].singkat || L[x].judul), x === k, M.view.go(x, 'semua')); }).join('') + '</div>' : '';
            var saring = ch.length ? ui.chip('Semua', S.chip === 'semua', M.view.go(k, 'semua')) + ch.map(function(x) { return ui.chip(e(x[1]), S.chip === x[0], M.view.go(k, x[0])); }).join('') : '';
            // Lainnya = Filter (drawer), Ekspor CSV, Cetak; kotak cari tetap di halaman
            var tabel = Object.assign(M.view.tabel(c), { filter: M.controller.filter, nFilter: function() { return M.model.nFilter(c); } });
            var aksi = '<div class="aksi-bar lap-ui" style="flex-wrap:wrap">' + saring + ui.aksiTabel('laporan', tabel) + '</div>';
            var cari = '<div class="lap-ui" style="display:flex;margin:0 0 12px">' +
                ui.search('lap.controller.set', { q: S.q }, 'Cari ' + e(M.model.judulGrup(c).toLowerCase()) + ' atau nomor dokumen').replace('<input ', '<input id="lap-q" aria-label="Cari" ') + '</div>';
            // sembunyikan kontrol saat dicetak
            return '<style>@media print{.lap-ui{display:none!important}}</style>' + jenis + aksi + cari;
        },
        // isi drawer Filter: periode, rentang tanggal, urutan; pola sama dengan ui.filter(o, 'panel') kit (label kecil di atas kontrol)
        filter: function(c) {
            var S = M.st, off = M.model.kolTgl(c) ? '' : ' disabled';
            var f = function(lbl, isi) { return '<label style="flex:1;min-width:150px;display:flex;flex-direction:column;gap:2px"><small style="opacity:.7">' + lbl + '</small>' + isi + '</label>'; };
            var pil = function(a, v) { return ui.opt(a.map(function(o) { return { id: o[0], t: o[1] }; }), v, function(x) { return x.t; }); };
            var tg = function(id, k, v) { return '<input id="' + id + '" type="date" class="input"' + off + ' value="' + e(v) + '" onchange="lap.controller.set(\'' + k + '\',this.value)">'; };
            return '<div id="lap-filter"><div class="aksi-bar">' + ui.btn('Selesai', 'check', 'd.closePanel()', true, 'Add') + ui.btn('Atur ulang', 'x', 'lap.controller.reset()', true, 'Cancel') + '</div>' +
                '<div class="filter-panel">' +
                f('Periode', ui.sel('lap.controller.set', 'per', pil(PRESET, S.per)).replace('<select ', '<select id="lap-per"' + off + ' ')) +
                f('Dari', tg('lap-dari', 'dari', S.dari)) + f('Sampai', tg('lap-sampai', 'sampai', S.sampai)) +
                f('Urutan', ui.sel('lap.controller.set', 'urut', pil(URUT, S.urut)).replace('<select ', '<select id="lap-urut" ')) +
                '</div></div>';
        },
        // keterangan filter aktif, tabel hasil, dan petunjuk
        isi: function(c) {
            c = c || L[M.st.key];
            var S = M.st, H = M.model.hasil(c), K = c.kolom || [], ada = !!M.model.kolTgl(c);
            S.hasil = H;
            var ket = [];
            if (!ada) { ket.push('laporan ini tidak memakai periode'); } else if (S.dari || S.sampai) { ket.push('periode ' + (tgl(S.dari) || 'awal') + ' sampai ' + (tgl(S.sampai) || 'akhir')); } else { ket.push('semua periode'); }
            if (S.chip !== 'semua') { var o = M.model.chips(c).filter(function(x) { return x[0] === S.chip; })[0]; ket.push(ui.judul(c.chip).toLowerCase() + ' ' + (o ? o[1] : S.chip)); }
            if (S.q.trim()) { ket.push('pencarian "' + S.q.trim() + '"'); }
            var info = '<p class="lap-info" style="margin:0 0 8px"><small>' + e(H.grup.length + ' ' + M.model.judulGrup(c).toLowerCase() + ', ' + H.baris + ' baris data; ' + ket.join('; ')) + '.</small></p>';
            if (!H.grup.length) {
                return info + '<p>Tidak ada data pada saringan ini.</p>' + ui.btn('Atur ulang', 'x', 'lap.controller.reset()', true, 'Cancel');
            }
            var cols = [{ t: M.model.judulGrup(c), v: function(x) { return x.id < 0 ? '<b>Total</b>' : e(x.l); } }].concat(K.map(function(k, i) {
                return { t: k[0], s: 'text-align:right', v: function(x) { return x.id < 0 ? '<b>' + e(x.t[i]) + '</b>' : e(x.t[i]); } };
            }));
            var rows = H.grup.concat([{ id: -1, l: 'Total', n: H.total.n, t: H.total.t }]);
            return info + '<div class="gTable">' + ui.table(cols, rows, 'lap.controller.buka') + '</div><p class="lap-ui"><small>Klik satu baris untuk melihat dokumennya.</small></p>';
        },
        // panel samping: dokumen penyusun satu kelompok
        rinci: function(c, g) {
            var tk = M.model.kolTgl(c), rows = g.rows.slice();
            if (tk) { rows.sort(function(a, b) { var x = M.model.tglBaris(c, a), y = M.model.tglBaris(c, b); return x < y ? 1 : x > y ? -1 : 0; }); }
            return '<p><small>' + e(g.rows.length + ' baris pada saringan laporan ini') + '</small></p><div class="gTable">' + ui.table(M.model.kolomRinci(c), rows, 'lap.controller.dok') + '</div>';
        }
    };

    M.controller = {
        // ubah satu saringan; hanya isi laporan yang digambar ulang supaya kotak cari tetap fokus
        set: function(k, v) {
            var S = M.st, c = L[S.key]; if (!c) { return; }
            if (k === 'per') {
                S.per = v;
                if (v !== 'rentang') { var r = M.model.rentang(v); S.dari = r[0]; S.sampai = r[1]; M.controller.sinkron(); }
            } else if (k === 'dari' || k === 'sampai') {
                S[k] = v; S.per = v || S.dari || S.sampai ? 'rentang' : 'semua'; M.controller.sinkron();
            } else { S[k] = v; }
            M.controller.gambar();
        },
        // samakan kotak periode dan tanggal dengan keadaan
        sinkron: function() {
            var S = M.st, a = d.gebi('lap-per'), b = d.gebi('lap-dari'), z = d.gebi('lap-sampai');
            if (a) { a.value = S.per; } if (b) { b.value = S.dari; } if (z) { z.value = S.sampai; }
        },
        gambar: function() { var el = d.gebi('lap-isi'); if (el) { el.innerHTML = M.view.isi(L[M.st.key]); if (ui.gambar) { ui.gambar(); } } },
        view: function() { M.controller.gambar(); },
        // buka drawer Filter (dari menu Lainnya)
        filter: function() {
            var c = L[M.st.key]; if (!c) { return; }
            d.sidePanel('Filter | ' + c.judul, M.view.filter(c)); if (ui.gambar) { ui.gambar(); }
        },
        // periode, pencarian, urutan, dan chip kembali ke bawaan
        reset: function() {
            var S = M.st; S.per = 'semua'; S.dari = ''; S.sampai = ''; S.q = ''; S.urut = '';
            M.view.halaman(S.entri, S.key, 'semua');
        },
        // klik baris laporan: panel samping berisi dokumennya
        buka: function(id) {
            var c = L[M.st.key], H = M.st.hasil, g = H && H.grup[Number(id)];
            if (!c || !g) { return; }
            d.sidePanel(g.l + ' | ' + c.judul, M.view.rinci(c, g)); if (ui.gambar) { ui.gambar(); }
        },
        // klik dokumen di panel: buka halaman dokumen (atau induknya bila tabel anak)
        dok: function(id) {
            var c = L[M.st.key], r = ui.rec(c.tb, id), mk = M.model.modul(c.tb), tuju = '';
            if (mk) { tuju = (appModul[mk].anak || []).length ? mk + '/detail/' + id : mk + '/' + mk + '/1'; } else {
                var mi = M.model.modulInduk(c.tb);
                if (mi && r) { tuju = mi + '/detail/' + r[ui.fk(c.tb, appModul[mi].tb)]; }
            }
            if (tuju) { navigate(tuju); }
        }
    };

    // satu fungsi rute untuk setiap laporan: param "<laporan>.<chip>" atau "<chip>"; laporan harus sekelompok dengan kunci rute
    Object.keys(L).forEach(function(kunci) {
        M.controller[kunci] = function(p) {
            var s = coba(function() { return decodeURIComponent(String(p == null ? '' : p)); }, ''), i = s.indexOf('.'), k = kunci, chip = s;
            if (i >= 0) { var a = s.slice(0, i); chip = s.slice(i + 1); if (L[a] && L[a].grup === L[kunci].grup) { k = a; } }
            if (chip === '1' || chip === '') { chip = 'semua'; }
            M.view.halaman(M.model.entri(L[kunci]) || kunci, k, chip);
        };
    });
})();
}
