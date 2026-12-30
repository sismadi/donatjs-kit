/* kabar.js: opsi katalog.gabung untuk mesin landing (lp.buat di app.js).
   Menggabungkan beberapa tabel (berita, event, galeri) menjadi satu katalog berchip.
   Muat SETELAH app.js dan SEBELUM landing.js / beranda.js. Tanpa opsi gabung, tidak ada yang berubah.
   config.js: { tipe: "katalog", tb: "kabar", gabung: { "Berita": "berita", ... }, kunci: "kunci", per: "kelompok", modal: true } */
(function() {
    var asli = lp.buat, e = ui.esc;
    lp.buat = function(A, nama) {
        var M = asli(A, nama);
        var k = (A.bagian || []).filter(function(b) { return b.tipe === 'katalog'; })[0];
        if (!k || !k.gabung) { return M; }

        M.model.all = function() {
            var n = 0, out = [];
            Object.keys(k.gabung).forEach(function(kel) {
                ui.baris(k.gabung[kel]).forEach(function(r) {
                    if (r.status === 'Nonaktif') { return; }
                    out.push({ id: ++n, kunci: k.gabung[kel] + '-' + r.id, kelompok: kel, nama: r.nama,
                        tgl: r.tgl || '', deskripsi: r.isi || '', tempat: r.tempat || '', foto: r.foto || '' });
                });
            });
            return out.sort(function(a, b) { return String(b.tgl).localeCompare(String(a.tgl)); });
        };
        var cari = ['nama', 'deskripsi', 'tempat', 'tgl'];
        M.st.defs = [{ k: k.per, label: 'Kelompok', all: 'Semua', tipe: 'chip',
            nilai: function(r) { return r[k.per]; },
            opsi: function() { return Object.keys(k.gabung).map(function(x) { return { id: x, nama: x }; }); } }];
        M.model.rows = function() { return ui.filterRows(M.model.all(), M.st.defs, M.st.f, M.st.list.q, cari); };
        M.view.bar = function() {
            return { fn: M.nama + '.controller.filter', st: M.st.f, l: M.st.list, defs: M.st.defs, rows: M.model.all,
                kolom: cari, cari: { fn: M.nama + '.controller.kset', ph: k.cari } };
        };
        M.controller.seo = function() { };   // JSON-LD bawaan khusus katalog produk

        M.view.app = function(r) {
            var info = [ui.tgl(r.tgl), r.tempat].filter(Boolean).join(', ');
            return M.view.kartu((k.ikon && k.ikon[r[k.per]]) || k.ikonBawaan, e(r.nama),
                M.view.daftarGambar(r.foto, r.nama) + '<small>' + e(info) + '</small>' +
                (r.deskripsi ? '<p>' + e(r.deskripsi) + '</p>' : '') +
                ui.btn(k.tombol, 'next', M.nama + '.controller.detail(' + Number(r.id) + ')', true, 'Info'),
                { kol: 'col-1-3', ik: M.model.ik(null, k) });
        };
        M.controller.detail = function(id) {
            var r = M.model.all().filter(function(x) { return x.id == id; })[0]; if (!r) { return; }
            lp.tutupDetail();
            var o = document.createElement('div');
            o.id = 'lp-detail'; o.className = 'depan konfirm';
            o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><div class="row modalbar"><span class="kiri">' + e(r.nama) + '</span>' +
                '<button type="button" class="merah" title="Tutup" onclick="lp.tutupDetail()">x</button></div><div class="row modalcontent lp-isi">' +
                M.view.daftarGambar(r.foto, r.nama) +
                '<small>' + e([r.kelompok, ui.tgl(r.tgl), r.tempat].filter(Boolean).join(', ')) + '</small><p>' + e(r.deskripsi) + '</p>' +
                '<div class="gButton kanan">' + ui.btn('Tutup', 'x', 'lp.tutupDetail()', true, 'Cancel') + '</div></div></div>';
            o.onclick = function(ev) { if (ev.target === o) { lp.tutupDetail(); } };
            document.body.appendChild(o);
            lp.alamat('?p=' + M.model.slug(r.kunci));
            ui.gambar(); o.querySelector('[data-action="Cancel"]').focus();
        };
        return M;
    };
})();
