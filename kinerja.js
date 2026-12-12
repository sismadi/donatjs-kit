/* Laporan kinerja dosen per periode (semester), siap cetak. Rute: kinerja/semester/<pN> (pN = urutan periode; selain itu = periode pertama yang punya kursus terbit).
   Sumber data: kursus.periode (option di lms.data.js), kursus terbit (appLms.terbit), peserta, materi, soal. Dosen hanya melihat kursusnya sendiri (hitung.baris -> auth.saring); admin melihat semua dosen.
   Definisi tahap peserta: Belajar = belum pernah ujian; Ujian = sudah ujian (ada nilai); Lulus = status Lulus (bagian dari Ujian). Peserta = Belajar + Ujian.
   Templat cetak dipakai bersama dari cetak/cetak.js (kop, judul, tanda tangan, tombol Cetak); tidak ada window.print() di sini. Perlu app.js, hitung.js, lms.js, cetak/cetak.js. */
var kinerja = {
    model: {
        // daftar periode dari opsi kolom kursus.periode
        periode: function() { return String(ui.tipe(appLms.kursus, 'periode').arr).split(',').filter(Boolean); },
        // indeks periode dari param rute ("p2" -> 1); selain itu periode pertama yang punya kursus terbit
        pilih: function(p) {
            var L = kinerja.model.periode(), n = /^p(\d+)$/.exec(String(p || '')), i = n ? Number(n[1]) - 1 : -1;
            if (i >= 0 && i < L.length) { return i; }
            var ada = L.findIndex(function(x) { return hitung.baris(appLms.kursus).some(function(c) { return c.periode === x && c.status === appLms.terbit; }); });
            return ada < 0 ? 0 : ada;
        },
        sudahUjian: function(p) { return p.nilai !== '' && p.nilai != null; },
        persen: function(a, b) { return b ? Math.round(a * 100 / b) : 0; },
        rata: function(rows) {
            var n = rows.filter(kinerja.model.sudahUjian).map(function(p) { return Number(p.nilai); });
            return n.length ? Math.round(n.reduce(function(s, x) { return s + x; }, 0) * 10 / n.length) / 10 : null;
        },
        // ringkasan satu kelompok peserta
        hitung: function(rows) {
            var m = kinerja.model, u = rows.filter(m.sudahUjian).length, l = rows.filter(function(p) { return p.status === 'Lulus'; }).length;
            return { peserta: rows.length, belajar: rows.length - u, ujian: u, lulus: l, persen: m.persen(l, rows.length), rata: m.rata(rows) };
        },
        // semua bahan laporan periode ke-i
        data: function(i) {
            var m = kinerja.model, per = m.periode()[i], semua = hitung.baris(appLms.kursus).filter(function(c) { return c.periode === per; });
            var kursus = semua.filter(function(c) { return c.status === appLms.terbit; });
            var dalam = function(id) { return kursus.some(function(c) { return c.id == id; }); };
            var peserta = hitung.baris(appLms.peserta).filter(function(p) { return dalam(p.kursus_id); });
            var nama = function(id) { var r = ui.rec('pengguna', id); return r ? r.nama : '-'; };
            var baris = kursus.map(function(c) {
                var h = m.hitung(peserta.filter(function(p) { return p.kursus_id == c.id; }));
                return Object.assign({ id: c.id, kode: c.kode, nama: c.nama, dosen: nama(c.pengguna_id), materi: lms.model.materi(c.id).length, soal: lms.model.soal(c.id).length }, h);
            });
            var dosen = kursus.map(function(c) { return nama(c.pengguna_id); }).filter(function(x, k, a) { return a.indexOf(x) === k; });
            var mhs = peserta.slice().sort(function(a, b) { return a.kursus_id - b.kursus_id || nama(a.pengguna_id).localeCompare(nama(b.pengguna_id)); }).map(function(p) {
                var c = kursus.filter(function(x) { return x.id == p.kursus_id; })[0];
                return { id: p.id, mahasiswa: nama(p.pengguna_id), kursus: c ? c.kode : '', tgl: p.tgl, progres: lms.model.progres(p), tahap: p.status === 'Lulus' ? 'Lulus' : m.sudahUjian(p) ? 'Ujian' : 'Belajar', nilai: m.sudahUjian(p) ? p.nilai : '-' };
            });
            return { per: per, kursus: baris, mhs: mhs, total: m.hitung(peserta), dosen: dosen, draf: semua.length - kursus.length,
                materi: baris.reduce(function(s, x) { return s + x.materi; }, 0), soal: baris.reduce(function(s, x) { return s + x.soal; }, 0) };
        }
    },

    view: {
        angka: function(n) { return n == null ? '-' : Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 }); },
        ring: function(d) {
            var a = kinerja.view.angka, t = d.total;
            return '<div class="kin-ring">' + [[d.kursus.length, 'Kursus dibuka'], [t.peserta, 'Peserta'], [t.belajar, 'Belajar'], [t.ujian, 'Ujian'], [t.lulus, 'Lulus'], [t.persen + '%', 'Tingkat lulus'], [a(t.rata), 'Rata-rata nilai']]
                .map(function(x) { return '<div><b>' + ui.esc(x[0]) + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>';
        },
        tabelKursus: function(d) {
            var a = kinerja.view.angka, tebal = function(r, v) { return r.total ? '<b>' + v + '</b>' : v; }, n = function(k) { return function(r) { return tebal(r, a(r[k])); }; };
            var rows = d.kursus.concat([Object.assign({ id: 'total', total: 1, kode: '', nama: 'Total', dosen: '', materi: d.materi, soal: d.soal }, d.total)]);
            var kanan = 'text-align:right';
            return ui.table([{ t: 'Kode', v: function(r) { return ui.esc(r.kode); } }, { t: 'Kursus', v: function(r) { return tebal(r, ui.esc(r.nama)); } }, { t: 'Dosen', v: function(r) { return ui.esc(r.dosen); } },
                { t: 'Materi', v: n('materi'), s: kanan }, { t: 'Soal', v: n('soal'), s: kanan }, { t: 'Peserta', v: n('peserta'), s: kanan }, { t: 'Belajar', v: n('belajar'), s: kanan },
                { t: 'Ujian', v: n('ujian'), s: kanan }, { t: 'Lulus', v: n('lulus'), s: kanan }, { t: '% Lulus', v: function(r) { return tebal(r, r.persen + '%'); }, s: kanan }, { t: 'Rata-rata nilai', v: n('rata'), s: kanan }], rows);
        },
        tabelMhs: function(d) {
            return ui.table([{ t: 'Mahasiswa', v: function(r) { return ui.esc(r.mahasiswa); } }, { t: 'Kursus', v: function(r) { return ui.esc(r.kursus); } }, { t: 'Tgl daftar', v: function(r) { return ui.esc(ui.tgl(r.tgl)); } },
                { t: 'Materi selesai', v: function(r) { return r.progres + '%'; }, s: 'text-align:right' }, { t: 'Tahap', v: function(r) { return ui.badge(r.tahap, ui.warna(r.tahap === 'Ujian' ? 'Belajar' : r.tahap)); } }, { t: 'Nilai', v: function(r) { return ui.esc(r.nilai); }, s: 'text-align:right' }], d.mhs);
        },
        dok: function(d) {
            var v = kinerja.view, c = cetak.view, e = ui.esc, satu = d.dosen.length === 1;
            var ttd = satu ? [['Dosen Pengampu', d.dosen[0], ''], ['Pimpinan Lembaga', '', '']] : [['Pimpinan Lembaga', '', '']];
            var cat = ['Kursus dihitung bila berstatus ' + appLms.terbit + ' pada periode ini' + (d.draf ? ' (' + d.draf + ' kursus lain belum terbit dan tidak dihitung).' : '.'),
                'Peserta = Belajar + Ujian. Belajar: belum pernah ujian. Ujian: sudah mengerjakan ujian (ada nilai). Lulus: nilai mencapai batas lulus kursus (bagian dari Ujian).',
                '% Lulus = Lulus : Peserta. Rata-rata nilai dihitung dari peserta yang sudah ujian.'];
            return '<article class="dok dok-tabel kin"><header class="dok-atas">' + c.kop({}) + c.judul({ judul: 'Laporan Kinerja Dosen', tgl: cetak.model.hariIni() }, {}) + '</header>' +
                '<dl class="dok-meta"><div><dt>Periode</dt><dd>' + e(d.per) + '</dd></div><div><dt>Dosen</dt><dd>' + e(satu ? d.dosen[0] : d.dosen.length ? d.dosen.length + ' dosen' : '-') + '</dd></div></dl>' +
                v.ring(d) +
                '<h3 class="kin-h">Kursus yang tersedia (dibuka)</h3>' + (d.kursus.length ? '<div class="gTable">' + v.tabelKursus(d) + '</div>' : '<p>Belum ada kursus terbit pada periode ini.</p>') +
                (d.mhs.length ? '<h3 class="kin-h">Rincian mahasiswa</h3><div class="gTable">' + v.tabelMhs(d) + '</div>' : '') +
                c.ttd(ttd) + c.catatan(cat) + '</article>';
        }
    },

    controller: {
        semester: function(p) {
            var m = kinerja.model, i = m.pilih(p), chips = m.periode().map(function(x, k) { return ui.chip(ui.esc(x), k === i, "navigate('kinerja/semester/p" + (k + 1) + "')"); }).join('');
            d.gebi('content').innerHTML = cetak.view.bar(chips) + kinerja.view.dok(m.data(i));
            ui.gambar();
        }
    }
};
