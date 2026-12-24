/* Pesan internal antar pengguna: kotak masuk, terkirim, tulis, balas, dan siaran ke peserta satu kursus (hanya aplikasi ber-appLms, khusus non-pelajar).
   Rute: pesan/kotak/masuk | pesan/kotak/keluar | pesan/baca/<id> | pesan/tulis/<1 | u<idPengguna> | r<idPesan>>.
   Data: tabel pesan = pengirim_id, penerima_id, nama (subjek), isi, tgl, jam, status (Belum dibaca | Dibaca).
   Pesan belum dibaca muncul di lonceng notifikasi (notif.js memanggil pesan.model.*). Penulisan lewat pesan.model.tulis.
   CATATAN: tanpa backend, pesan disimpan di localStorage peramban yang sama (cocok untuk demo); pembatasan baca hanya di tampilan. Perlu app.js, auth.js; siaran juga perlu hitung.js dan appLms. */
var pesan = {
    BARU: 'Belum dibaca', DIBACA: 'Dibaca', MAKS_SUBJEK: 100, MAKS_ISI: 2000,

    model: {
        me: function() { return window.auth ? auth.akun() : null; },
        urut: function(a, b) { return (b.tgl + ' ' + b.jam).localeCompare(a.tgl + ' ' + a.jam) || b.id - a.id; },
        saya: function(kolom) { var u = pesan.model.me(); return u ? ui.baris('pesan').filter(function(m) { return m[kolom] == u.id; }).sort(pesan.model.urut) : []; },
        masuk: function() { return pesan.model.saya('penerima_id'); },
        keluar: function() { return pesan.model.saya('pengirim_id'); },
        belum: function() { return pesan.model.masuk().filter(function(m) { return m.status === pesan.BARU; }).length; },
        // pesan id bila saya pengirim atau penerimanya; selain itu undefined
        satu: function(id) { var u = pesan.model.me(), m = ui.rec('pesan', id); return u && m && (m.pengirim_id == u.id || m.penerima_id == u.id) ? m : undefined; },
        nama: function(id) { var r = ui.rec(appAkses.tb, id); return r ? r.nama : '-'; },
        siaran: function() { return !!window.appLms && auth.peran() !== appLms.pelajar; },
        // boleh mengirim ke pengguna r: ia mengizinkan, pengirim admin, atau r pernah mengirimi saya (balasan)
        boleh: function(r) {
            var me = pesan.model.me(), P = window.profilPublik; if (!me || !r || r.id == me.id) { return false; }
            return !P || !P.pesan || r[P.pesan] !== 'Tidak' || auth.peran() === appAkses.admin || pesan.model.masuk().some(function(m) { return m.pengirim_id == r.id; });
        },
        // id penerima dari pilihan form: u<id> = satu pengguna, k<id> = semua peserta satu kursus (hanya non-pelajar)
        tujuan: function(k) {
            var me = pesan.model.me(), m = /^([uk])(\d+)$/.exec(String(k || '')); if (!me || !m) { return []; }
            if (m[1] === 'u') { return pesan.model.boleh(ui.rec(appAkses.tb, m[2])) ? [Number(m[2])] : []; }
            if (!pesan.model.siaran() || !hitung.baris(appLms.kursus).some(function(c) { return c.id == m[2]; })) { return []; }
            return ui.baris(appLms.peserta).filter(function(p) { return p.kursus_id == m[2] && p.pengguna_id != me.id; }).map(function(p) { return Number(p.pengguna_id); })
                .filter(function(x, i, a) { return a.indexOf(x) === i; });
        },
        // penulisan oleh alur pesan (peran yang tidak boleh menulis tabel lewat halaman daftar tetap bisa berkirim pesan)
        tulis: function(tb, mod, id, data, sesudah) { auth.tulis(function() { d.service.req({ t: tb, mod: mod, id: id, data: data }, sesudah || function() {}); }); },
        // pesan baru siap disimpan
        baru: function(dari, ke, subjek, isi) {
            var n = new Date(), p = function(x) { return ('0' + x).slice(-2); }, o = Object.assign(ui.kosong('pesan'), { pengirim_id: dari, penerima_id: ke, nama: subjek, isi: isi, tgl: auth.hariIni(), jam: p(n.getHours()) + ':' + p(n.getMinutes()), status: pesan.BARU });
            delete o.id; return o;
        },
        kirim: function(daftar, sesudah) {
            var i = 0, lanjut = function() { if (i >= daftar.length) { return sesudah(); } pesan.model.tulis('pesan', 'create', 0, daftar[i++], lanjut); };
            lanjut();
        },
        tandai: function(m, sesudah) { pesan.model.tulis('pesan', 'update', m.id, Object.assign({}, m, { status: pesan.DIBACA }), sesudah); },
        // dipanggil notif.js ("Tandai semua dibaca")
        tandaiSemua: function() {
            var l = pesan.model.masuk().filter(function(m) { return m.status === pesan.BARU; }), i = 0;
            var lanjut = function() { if (i < l.length) { pesan.model.tandai(l[i++], lanjut); } else if (window.notif) { notif.controller.badge(); } };
            lanjut();
        }
    },

    view: {
        waktu: function(m) { return ui.esc(ui.tgl(m.tgl)) + ' ' + ui.esc(m.jam); },
        tab: function(aktif) {
            var n = pesan.model.belum(), c = function(t, j, on) { return ui.chip(t, aktif === j, "navigate('pesan/" + on + "')"); };
            return '<div class="aksi-bar">' + c('Kotak Masuk' + (n ? ' (' + n + ')' : ''), 'masuk', 'kotak/masuk') + c('Terkirim', 'keluar', 'kotak/keluar') + c('Tulis Pesan', 'tulis', 'tulis/1') + '</div>';
        },
        daftar: function(rows, masuk) {
            if (!rows.length) { return '<p>' + (masuk ? 'Belum ada pesan masuk.' : 'Belum ada pesan terkirim.') + '</p>'; }
            var lawan = masuk ? 'pengirim_id' : 'penerima_id';
            return '<div class="gTable">' + ui.table([{ t: masuk ? 'Dari' : 'Kepada', v: function(m) { return ui.esc(pesan.model.nama(m[lawan])); } }, { t: 'Subjek', v: function(m) { return '<span' + (masuk && m.status === pesan.BARU ? ' style="font-weight:700"' : '') + '>' + ui.esc(m.nama) + '</span>'; } },
                { t: 'Waktu', v: pesan.view.waktu }, { t: 'Status', v: function(m) { return ui.badge(m.status, ui.warna(m.status)); } }], rows, 'pesan.controller.baca') + '</div>';
        },
        // pilihan penerima: pengguna lain, dan (non-pelajar) semua peserta tiap kursus
        pilihan: function(pilih) {
            var me = pesan.model.me(), e = ui.esc;
            var u = ui.baris(appAkses.tb).filter(pesan.model.boleh).map(function(r) { return '<option value="u' + r.id + '"' + (pilih === 'u' + r.id ? ' selected' : '') + '>' + e(r.nama + ' (' + r[appAkses.peran] + ')') + '</option>'; }).join('');
            var k = pesan.model.siaran() ? hitung.baris(appLms.kursus).map(function(c) { return '<option value="k' + c.id + '">' + e('Semua peserta: ' + c.nama) + '</option>'; }).join('') : '';
            return '<option value="">Pilih penerima</option><optgroup label="Pengguna">' + u + '</optgroup>' + (k ? '<optgroup label="Siaran ke kursus">' + k + '</optgroup>' : '');
        }
    },

    controller: {
        kotak: function(p) {
            var masuk = p !== 'keluar', rows = masuk ? pesan.model.masuk() : pesan.model.keluar();
            ui.halaman('Pesan', masuk ? 'Kotak masuk' : 'Pesan terkirim', pesan.view.tab(masuk ? 'masuk' : 'keluar') + pesan.view.daftar(rows, masuk));
        },
        baca: function(id) {
            var m = pesan.model.satu(id), me = pesan.model.me();
            if (!m) { return ui.halaman('Pesan', '', pesan.view.tab('') + '<p>Pesan tidak ditemukan.</p>'); }
            var saya = m.penerima_id == me.id, e = ui.esc;
            var tampil = function() {
                ui.halaman(m.nama, 'Dari ' + pesan.model.nama(m.pengirim_id) + ' kepada ' + pesan.model.nama(m.penerima_id) + ' \u00b7 ' + ui.tgl(m.tgl) + ' ' + m.jam,
                    pesan.view.tab('') + '<div class="ps-isi">' + e(m.isi) + '</div><div class="aksi-bar">' + ui.btn('Kembali', 'prev', "navigate('pesan/kotak/" + (saya ? 'masuk' : 'keluar') + "')", true) + (saya ? ui.btn('Balas', 'next', "navigate('pesan/tulis/r" + m.id + "')", true, 'Add') : '') + '</div>');
                if (window.notif) { notif.controller.badge(); }
            };
            // tandai dibaca dulu supaya hitungan di tab dan lonceng sudah benar saat halaman digambar
            if (saya && m.status === pesan.BARU) { pesan.model.tandai(m, tampil); } else { tampil(); }
        },
        // param: 1 = kosong, u<idPengguna> = penerima terisi, r<idPesan> = balasan
        tulis: function(p) {
            var me = pesan.model.me(), r = /^r(\d+)$/.exec(String(p || '')), b = r && pesan.model.satu(r[1]), e = ui.esc, pilih = /^u\d+$/.test(p) ? p : '', subjek = '';
            if (b) { pilih = 'u' + (b.pengirim_id == me.id ? b.penerima_id : b.pengirim_id); subjek = 'Re: ' + String(b.nama).replace(/^(Re:\s*)+/i, ''); }
            ui.halaman('Pesan', 'Tulis pesan', pesan.view.tab('tulis') + '<form onsubmit="return pesan.controller.kirim(event)">' +
                '<div class="au-field"><label for="ps_k">Kepada</label><select class="input" id="ps_k" name="k" required>' + pesan.view.pilihan(pilih) + '</select></div>' +
                '<div class="au-field"><label for="ps_n">Subjek</label><input class="input" id="ps_n" name="n" maxlength="' + pesan.MAKS_SUBJEK + '" value="' + e(subjek) + '" required></div>' +
                '<div class="au-field"><label for="ps_i">Pesan</label><textarea class="input" id="ps_i" name="i" rows="6" maxlength="' + pesan.MAKS_ISI + '" required></textarea></div>' +
                '<div class="aksi-bar"><button type="submit" class="' + css.button + '">Kirim</button></div></form>');
        },
        kirim: function(ev) {
            ev.preventDefault();
            var f = ev.target, me = pesan.model.me(), n = f.elements.n.value.trim(), i = f.elements.i.value.trim(), ke = pesan.model.tujuan(f.elements.k.value);
            if (!me) { return false; }
            if (!ke.length) { d.info('Penerima tidak valid, tidak menerima pesan, atau kursus belum punya peserta'); return false; }
            if (!n || !i) { d.info('Subjek dan pesan wajib diisi'); return false; }
            if (n.length > pesan.MAKS_SUBJEK || i.length > pesan.MAKS_ISI) { d.info('Subjek maks. ' + pesan.MAKS_SUBJEK + ' dan pesan maks. ' + pesan.MAKS_ISI + ' karakter'); return false; }
            pesan.model.kirim(ke.map(function(x) { return pesan.model.baru(me.id, x, n, i); }), function() { d.info('Pesan terkirim ke ' + ke.length + ' penerima'); navigate('pesan/kotak/keluar'); });
            return false;
        }
    }
};
