/* Laporan (tabel baca-saja + Cetak). Data dari dataset.js (barang, kategori, dokumen); hitungan dari hitung.js.
   Pola: model = hitung.js, tampilan = ui.laporan (app.js), pilihan variasi laporan = chip (lap.view.pilih), menu kiri dari menu.subnav. Rute: lap/<laporan>/<param>.
   Laporan baru = satu fungsi di lap.controller + satu entri menu.data.js (url + rute). Komponen bersama: lihat ui di app.js. */
var lap = {
    st: {},

    view: {
        // chip pilihan satu laporan (param rute): pasangan [param, teks]
        pilih: function(fn, opsi, p) {
            return opsi.map(function(o) { return ui.chip(o[1], o[0] === p, "navigate('lap/" + fn + '/' + o[0] + "')"); }).join('');
        }
    },

    controller: {
        // jumlah barang, total stok, dan nilai (stok x harga) per kategori
        rekap: function() {
            var rows = ui.baris('kategori').map(function(k) {
                var l = ui.baris('barang').filter(function(b) { return b.kategori_id == k.id; });
                return { k: ui.label(k), j: String(l.length), s: String(l.reduce(function(n, b) { return n + Number(b.stok); }, 0)), v: ui.uang(l.reduce(function(n, b) { return n + b.stok * b.harga; }, 0)) };
            });
            ui.laporan('Rekap Barang', 'Jumlah, stok, dan nilai per kategori', [['Kategori', 'k'], ['Jumlah', 'j', 1], ['Stok', 's', 1], ['Nilai', 'v', 1]], rows);
        },
        // param: semua | masuk | keluar (jenis dokumen); chip memilih variasi, bukan menu baru
        bulanan: function(p) {
            p = /^(masuk|keluar)$/.test(p) ? p : 'semua';
            var g = {};
            ui.baris('dokumen').filter(function(r) { return p === 'semua' || r.jenis.toLowerCase() === p; }).forEach(function(r) {
                var k = String(r.tgl).slice(0, 7); g[k] = g[k] || { n: 0, v: 0 }; g[k].n++; g[k].v += hitung.dokumen(r.id);
            });
            var rows = Object.keys(g).sort().map(function(k) { return { b: k.slice(5) + '/' + k.slice(0, 4), n: String(g[k].n), v: ui.uang(g[k].v) }; });
            ui.laporan('Laporan Bulanan', 'Dokumen per bulan', [['Bulan', 'b'], ['Dokumen', 'n', 1], ['Total', 'v', 1]], rows,
                lap.view.pilih('bulanan', [['semua', 'Semua'], ['masuk', 'Masuk'], ['keluar', 'Keluar']], p));
        },
        view: function() { lap.controller.rekap(); }
    }
};
