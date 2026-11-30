/* Hitungan domain (hanya baca dari dataset.js: dokumen_item, barang).
   Dipakai bersama oleh kolom hitung halaman daftar (cfg.cols '#nama' di app.data.js) dan laporan.js.
   Angka rupiah selalu bilangan bulat. Komponen bersama: lihat ui di app.js. */
var hitung = {
    // total rincian satu dokumen
    dokumen: function(id) { return ui.baris('dokumen_item').filter(function(i) { return i.dokumen_id == id; }).reduce(function(s, i) { return s + i.jumlah * i.harga; }, 0); },

    // kolom hitung: { t: judul, s: gaya, f: fungsi(baris) -> html }
    kol: {
        total: { t: 'Total', s: 'text-align:right', f: function(r) { return ui.uang(hitung.dokumen(r.id)); } },
        jml: { t: 'Jumlah', s: 'text-align:right', f: function(r) { return ui.uang(r.jumlah * r.harga); } },
        nilai: { t: 'Nilai', s: 'text-align:right', f: function(r) { return ui.uang(r.stok * r.harga); } }
    }
};
