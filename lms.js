/* Modul LMS generik, dibaca dari appLms (config.js): katalog, detail kursus, pendaftaran, belajar, ujian berwaktu, sertifikat, verifikasi, dan sandi akun.
   appLms = { kursus, materi, soal, peserta, sertifikat: nama tabel; terbit: status kursus yang tampil; pelajar: peran yang boleh mendaftar; awalan: awalan nomor sertifikat }
   Kolom yang dipakai: kursus(kode,nama,slug,pengguna_id,deskripsi,lulus,durasi,status,periode) materi(kursus_id,nama,urut,isi,pdf,youtube) soal(kursus_id,nama,a,b,c,d,kunci,pdf,youtube)
   peserta(pengguna_id,kursus_id,tgl,selesai,nilai,status) sertifikat(nomor,nama,pengguna_id,kursus_id,tgl,nilai,status).
   CATATAN: penilaian berjalan di peramban; kunci jawaban dapat dibaca pengguna. Untuk ujian resmi diperlukan server. Perlu app.js, auth.js. */
var lms = {
    q: '',
    model: {
        rows: function(k) { return ui.baris(appLms[k]); },
        kursus: function(id) { return ui.rec(appLms.kursus, id); },
        terbit: function() { return lms.model.rows('kursus').filter(function(c) { return c.status === appLms.terbit; }); },
        materi: function(cid) { return lms.model.rows('materi').filter(function(m) { return m.kursus_id == cid; }).sort(function(a, b) { return a.urut - b.urut; }); },
        soal: function(cid) { return lms.model.rows('soal').filter(function(s) { return s.kursus_id == cid; }); },
        daftar: function(cid) { var u = auth.akun(); return u && lms.model.rows('peserta').filter(function(p) { return p.pengguna_id == u.id && p.kursus_id == cid; })[0]; },
        sertif: function(uid, cid) { return lms.model.rows('sertifikat').filter(function(s) { return s.pengguna_id == uid && s.kursus_id == cid; })[0]; },
        selesai: function(p) { return String(p.selesai || '').split(',').filter(Boolean); },
        progres: function(p) {
            var m = lms.model.materi(p.kursus_id), s = lms.model.selesai(p);
            return m.length ? Math.round(m.filter(function(x) { return s.indexOf(String(x.id)) >= 0; }).length * 100 / m.length) : 0;
        },
        // penulisan oleh alur LMS (pelajar tidak boleh menulis tabel lewat halaman daftar)
        tulis: function(tb, mod, id, data, sesudah) { auth.tulis(function() { d.service.req({ t: tb, mod: mod, id: id, data: data }, sesudah || function() {}); }); },
        nomor: function() {
            var a = new Uint8Array(5), h = '';
            crypto.getRandomValues(a); a.forEach(function(b) { h += ('0' + b.toString(16)).slice(-2); });
            return (appLms.awalan || 'CRT-') + h.toUpperCase();
        }
    },
    view: {
        // lampiran opsional (kolom pdf dan youtube): kosong/tidak valid = tidak tampil sama sekali
        media: function(r) {
            var e = ui.esc, out = '', pdf = String(r.pdf || '').trim(), yt = String(r.youtube || '').trim();
            if (/^https?:\/\/\S+$/i.test(pdf)) { out += '<p><a class="button" href="' + e(pdf) + '" target="_blank" rel="noopener noreferrer">Buka PDF</a></p>'; }
            var m = yt.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#]\S*)?$/i);
            if (m) { out += '<div style="position:relative;padding-top:56.25%;margin:10px 0"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '" title="Video YouTube" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="accelerometer; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe></div>'; }
            return out;
        },
        halaman: function(judul, sub, isi) { d.gebi('content').innerHTML = ui.panel(ui.head(ui.esc(judul), ui.esc(sub || '')), isi, window.menu ? menu.subnav() : ''); ui.tabsFit(); ui.gambar(); },
        kosong: function(judul, teks) { lms.view.halaman(judul, '', '<p>' + teks + '</p><div class="aksi-bar">' + ui.btn('Katalog', 'buku', "navigate('lms/katalog/1')", true) + '</div>'); },
        kartu: function(c) {
            var e = ui.esc, u = ui.rec(appAkses.tb, c.pengguna_id), aktif = c.status === appLms.terbit;
            var n = lms.model.rows('peserta').filter(function(p) { return p.kursus_id == c.id; }).length;
            // ikon latar pojok kanan atas (gaya .lp-kursus > svg di style.css); jumlah peserta dan status aktif kursus
            return '<div class="lp-card lp-kursus"><img data-src="?buku/150x150" alt=""><h3>' + e(c.nama) + '</h3><p>' + e(c.deskripsi) + '</p>' +
                '<div class="lp-meta"><span>' + n.toLocaleString('id-ID') + ' peserta</span>' + ui.badge(aktif ? 'Aktif' : 'Nonaktif', ui.warna(aktif ? appLms.terbit : 'Draf')) + '</div>' +
                '<small>' + e((u && u.nama) || '-') + ' &middot; ' + lms.model.materi(c.id).length + ' materi' + (c.periode ? ' &middot; ' + e(c.periode) : '') + '</small>' +
                '<div class="aksi-bar">' + ui.btn('Lihat kursus', 'next', "navigate('lms/kursus/" + e(c.slug) + "')", true) + '</div></div>';
        },
        grid: function() {
            var q = lms.q.toLowerCase(), l = lms.model.terbit().filter(function(c) { return (c.nama + ' ' + c.deskripsi).toLowerCase().indexOf(q) >= 0; });
            return l.length ? '<div class="lp-grid lp-grid-3">' + l.map(lms.view.kartu).join('') + '</div>' : '<p>Kursus tidak ditemukan.</p>';
        }
    },
    controller: {
        katalog: function() {
            lms.q = '';
            lms.view.halaman('Katalog Kursus', 'Kursus yang sudah terbit', '<input class="input" type="search" placeholder="Cari kursus" aria-label="Cari kursus" oninput="lms.controller.cari(this.value)" style="margin-bottom:12px"><div id="lms-grid">' + lms.view.grid() + '</div>');
        },
        cari: function(v) { lms.q = v; d.gebi('lms-grid').innerHTML = lms.view.grid(); ui.gambar(); },
        kursus: function(slug) {
            var c = lms.model.rows('kursus').filter(function(x) { return String(x.slug).toLowerCase() === slug; })[0], e = ui.esc;
            if (!c || c.status !== appLms.terbit) { return lms.view.kosong('Kursus tidak ditemukan', 'Kursus belum terbit atau sudah dihapus.'); }
            var u = ui.rec(appAkses.tb, c.pengguna_id), me = auth.akun(), p = lms.model.daftar(c.id), P = window.profilPublik, aksi;
            var dosen = u ? (P && u[P.status] === P.terbuka ? '<a href="?auth/publik/' + e(u[P.slug]) + '">' + e(u.nama) + '</a>' : e(u.nama)) : '-';
            if (!me) { aksi = ui.btn('Masuk untuk mendaftar', 'person', "navigate('auth/login/1')", true); }
            else if (auth.peran() !== appLms.pelajar) { aksi = '<small>Pendaftaran hanya untuk peran ' + e(appLms.pelajar) + '.</small>'; }
            else { aksi = p ? ui.btn('Lanjut belajar', 'next', "navigate('lms/belajar/" + c.id + "')", true) : ui.btn('Daftar kursus', 'plus', 'lms.controller.ikut(' + c.id + ')', true, 'Add'); }
            lms.view.halaman(c.nama, c.kode, '<p>' + e(c.deskripsi) + '</p><p>Dosen: ' + dosen + ' &middot; Nilai lulus ' + e(c.lulus) + ' &middot; Ujian ' + e(c.durasi) + ' menit' + (c.periode ? ' &middot; ' + e(c.periode) : '') + '</p><div class="aksi-bar">' + aksi + '</div><h3>Materi</h3><ol>' +
                lms.model.materi(c.id).map(function(m) { return '<li>' + e(m.nama) + '</li>'; }).join('') + '</ol>');
        },
        ikut: function(cid) {
            var me = auth.akun(), c = lms.model.kursus(cid);
            if (!me || !c || c.status !== appLms.terbit || auth.peran() !== appLms.pelajar || lms.model.daftar(cid)) { return; }
            var o = Object.assign(ui.kosong(appLms.peserta), { pengguna_id: me.id, kursus_id: c.id, tgl: auth.hariIni(), nama: me.nama, status: 'Belajar', nilai: '', selesai: '' });
            delete o.id;
            lms.model.tulis(appLms.peserta, 'create', 0, o, function() { navigate('lms/belajar/' + c.id); });
        },
        belajar: function(cid) {
            var c = lms.model.kursus(cid), p = c && lms.model.daftar(c.id), e = ui.esc;
            if (!cid || cid === 'saya') { return lms.controller.saya(); }
            if (!p) { return lms.view.kosong('Belum terdaftar', 'Daftar dulu dari halaman kursus.'); }
            var s = lms.model.selesai(p), pr = lms.model.progres(p), crt = lms.model.sertif(p.pengguna_id, c.id);
            var isi = ui.renderProgress([{ label: 'Materi selesai', value: s.length, percent: pr }], ['var(--pColor)']) + lms.model.materi(c.id).map(function(m) {
                var ok = s.indexOf(String(m.id)) >= 0;
                return '<div class="lp-card" style="margin:10px 0"><h3>' + e(m.nama) + (ok ? ' ' + ui.badge('Selesai', ui.warna('Selesai')) : '') + '</h3><p style="white-space:pre-wrap">' + e(m.isi) + '</p>' + lms.view.media(m) +
                    (ok ? '' : '<div class="aksi-bar">' + ui.btn('Tandai selesai', 'check', 'lms.controller.tandai(' + c.id + ',' + m.id + ')', true, 'Add') + '</div>') + '</div>';
            }).join('');
            isi += '<div class="aksi-bar">' + (crt ? ui.btn('Lihat sertifikat', 'printer', "navigate('cetak/dok/sertifikat." + crt.id + "')", true) : pr === 100 ? ui.btn('Ke ujian', 'pen', "navigate('lms/ujian/" + c.id + "')", true) : '<small>Ujian terbuka setelah semua materi selesai.</small>') + '</div>';
            lms.view.halaman(c.nama, pr + '% selesai', isi);
        },
        // daftar kursus yang diikuti
        saya: function() {
            var me = auth.akun(), rows = lms.model.rows('peserta').filter(function(p) { return me && p.pengguna_id == me.id && lms.model.kursus(p.kursus_id); });
            var cols = [{ t: 'Kursus', v: function(p) { return ui.esc(lms.model.kursus(p.kursus_id).nama); } }, { t: 'Progres', v: function(p) { return lms.model.progres(p) + '%'; } },
                { t: 'Nilai', v: function(p) { return p.nilai === '' ? '-' : ui.esc(p.nilai); } }, { t: 'Status', v: function(p) { return ui.nilai(appLms.peserta, 'status', p.status); } }];
            lms.view.halaman('Belajar', 'Kursus yang Anda ikuti', rows.length ? '<div class="gTable">' + ui.table(cols, rows, 'lms.controller.buka') + '</div>' : '<p>Belum ada kursus. Pilih dari Katalog.</p><div class="aksi-bar">' + ui.btn('Katalog', 'buku', "navigate('lms/katalog/1')", true) + '</div>');
        },
        buka: function(id) { var p = ui.rec(appLms.peserta, id); if (p) { navigate('lms/belajar/' + p.kursus_id); } },
        tandai: function(cid, mid) {
            var p = lms.model.daftar(cid), s = p && lms.model.selesai(p);
            if (!p || s.indexOf(String(mid)) >= 0) { return; }
            lms.model.tulis(appLms.peserta, 'update', p.id, Object.assign({}, p, { selesai: s.concat(mid).join(',') }), function() { lms.controller.belajar(String(cid)); });
        },

        /* ---------- ujian: jawaban dan waktu mulai disimpan agar tahan muat ulang ---------- */
        kunci: function(p) { return appInfo.prefix + '.ujian.' + p.id; },
        ambil: function(p) { try { return JSON.parse(localStorage.getItem(lms.controller.kunci(p))); } catch (x) { return null; } },
        simpan: function(p, v) { try { if (v) { localStorage.setItem(lms.controller.kunci(p), JSON.stringify(v)); } else { localStorage.removeItem(lms.controller.kunci(p)); } } catch (x) { d.info('Jawaban tidak dapat disimpan di peramban ini'); } },
        ujian: function(cid) {
            clearInterval(lms._t);
            var c = lms.model.kursus(cid), p = c && lms.model.daftar(c.id), e = ui.esc;
            if (!p || lms.model.progres(p) < 100) { return lms.view.kosong('Ujian belum terbuka', 'Selesaikan semua materi kursus lebih dulu.'); }
            var soal = lms.model.soal(c.id), crt = lms.model.sertif(p.pengguna_id, c.id);
            if (crt) { return navigate('cetak/dok/sertifikat.' + crt.id); }
            if (!soal.length) { return lms.view.kosong('Ujian belum tersedia', 'Dosen belum menambahkan soal.'); }
            var st = lms.controller.ambil(p);
            if (!st) {
                return lms.view.halaman('Ujian ' + c.nama, soal.length + ' soal', '<p>Waktu ' + e(c.durasi) + ' menit, nilai lulus ' + e(c.lulus) + '.' + (p.nilai === '' ? '' : ' Nilai terakhir: <b>' + e(p.nilai) + '</b>.') + '</p><div class="aksi-bar">' + ui.btn('Mulai ujian', 'pen', 'lms.controller.mulai(' + c.id + ')', true, 'Add') + '</div>');
            }
            lms.view.halaman('Ujian ' + c.nama, soal.length + ' soal', '<p>Sisa waktu: <b id="lms-sisa"></b></p>' + soal.map(function(s, i) {
                return '<fieldset class="lp-card" style="margin:10px 0"><legend>Soal ' + (i + 1) + '</legend><p>' + e(s.nama) + '</p>' + lms.view.media(s) + ['A', 'B', 'C', 'D'].map(function(h) {
                    return '<label style="display:flex;gap:8px;align-items:center"><input type="radio" name="s' + s.id + '" value="' + h + '"' + (st.jawab[s.id] === h ? ' checked' : '') + ' onchange="lms.controller.jawab(' + c.id + ',' + s.id + ',this.value)"> ' + e(s[h.toLowerCase()]) + '</label>';
                }).join('') + '</fieldset>';
            }).join('') + '<div class="aksi-bar">' + ui.btn('Kumpulkan', 'check', 'lms.controller.kumpul(' + c.id + ')', true, 'Add') + '</div>');
            var detak = function() {
                var el = d.gebi('lms-sisa');
                if (!el) { clearInterval(lms._t); return; }
                var sisa = Math.max(0, Math.ceil((st.mulai + c.durasi * 60000 - Date.now()) / 1000));
                el.textContent = Math.floor(sisa / 60) + ':' + ('0' + sisa % 60).slice(-2);
                if (!sisa) { clearInterval(lms._t); lms.controller.kumpul(c.id); }
            };
            lms._t = setInterval(detak, 1000); detak();
        },
        mulai: function(cid) { var p = lms.model.daftar(cid); if (p) { lms.controller.simpan(p, { mulai: Date.now(), jawab: {} }); lms.controller.ujian(String(cid)); } },
        jawab: function(cid, sid, v) { var p = lms.model.daftar(cid), st = p && lms.controller.ambil(p); if (st) { st.jawab[sid] = v; lms.controller.simpan(p, st); } },
        kumpul: function(cid) {
            clearInterval(lms._t);
            var c = lms.model.kursus(cid), p = c && lms.model.daftar(c.id), st = p && lms.controller.ambil(p), soal = lms.model.soal(cid), me = auth.akun();
            if (!st || !soal.length) { return; }
            var nilai = Math.round(soal.filter(function(s) { return st.jawab[s.id] === s.kunci; }).length * 100 / soal.length), lulus = nilai >= c.lulus;
            lms.controller.simpan(p, null);
            lms.model.tulis(appLms.peserta, 'update', p.id, Object.assign({}, p, { nilai: nilai, status: lulus ? 'Lulus' : 'Belajar' }), function() {
                if (!lulus) { d.info('Nilai ' + nilai + ', belum lulus. Anda dapat mengulang.'); return lms.controller.ujian(String(c.id)); }
                var o = Object.assign(ui.kosong(appLms.sertifikat), { nomor: lms.model.nomor(), nama: me.nama, pengguna_id: me.id, kursus_id: c.id, tgl: auth.hariIni(), nilai: nilai, status: 'Berlaku' });
                delete o.id;
                lms.model.tulis(appLms.sertifikat, 'create', 0, o, function() { d.info('Lulus dengan nilai ' + nilai); navigate('lms/sertifikat/1'); });
            });
        },

        sertifikat: function() {
            var rows = auth.saring(appLms.sertifikat, lms.model.rows('sertifikat'));
            var me = auth.akun(); rows = rows.filter(function(s) { return me && s.pengguna_id == me.id; });
            var cols = ui.kolom(appLms.sertifikat, ['nomor', 'kursus_id', 'tgl', 'nilai', 'status']);
            lms.view.halaman('Sertifikat Saya', 'Klik baris untuk mencetak', rows.length ? '<div class="gTable">' + ui.table(cols, rows, 'lms.controller.lihatSertifikat') + '</div>' : '<p>Belum ada sertifikat.</p>');
        },
        lihatSertifikat: function(id) { navigate('cetak/dok/sertifikat.' + id); },
        verifikasi: function(kode) {
            kode = kode === '1' ? '' : String(kode || '').toUpperCase();
            var e = ui.esc, s = kode && lms.model.rows('sertifikat').filter(function(x) { return String(x.nomor).toUpperCase() === kode; })[0], hasil = '';
            if (kode) {
                hasil = s ? '<p>' + ui.badge(s.status === 'Berlaku' ? 'Sah' : 'Dicabut', ui.warna(s.status === 'Berlaku' ? 'Aktif' : 'Rusak')) + '</p>' +
                    ui.detail([['Nomor', e(s.nomor)], ['Nama', e(s.nama)], ['Kursus', ui.nilai(appLms.sertifikat, 'kursus_id', s.kursus_id)], ['Tanggal', ui.nilai(appLms.sertifikat, 'tgl', s.tgl)], ['Nilai', e(s.nilai)]])
                    : '<p>' + ui.badge('Tidak ditemukan', ui.warna('Rusak')) + '</p>';
            }
            lms.view.halaman('Verifikasi Sertifikat', 'Masukkan nomor sertifikat', '<form onsubmit="return lms.controller.periksa(event)"><input class="input" name="kode" value="' + e(kode) + '" placeholder="Nomor sertifikat" aria-label="Nomor sertifikat" required><div class="aksi-bar"><button type="submit" class="' + css.button + '">Periksa</button></div></form>' + hasil);
        },
        periksa: function(ev) { ev.preventDefault(); var k = ev.target.kode.value.trim(); if (/^[\w-]+$/.test(k)) { navigate('lms/verifikasi/' + k); } else { d.info('Nomor hanya huruf, angka, dan tanda hubung'); } return false; },

        /* ---------- admin: setel kata sandi akun yang dibuat dari halaman Pengguna ---------- */
        akun: function() {
            if (auth.peran() !== appAkses.admin) { return; }
            var e = ui.esc;
            lms.view.halaman('Sandi Akun', 'Beri atau ganti kata sandi login pengguna', '<form onsubmit="return lms.controller.setel(event)"><div class="au-field"><label for="ak_u">Pengguna</label><select class="input" id="ak_u" name="u">' +
                ui.baris(appAkses.tb).map(function(r) { return '<option value="' + r.id + '">' + e(r.nama + ' - ' + r[appAkses.email]) + '</option>'; }).join('') +
                '</select></div><div class="au-field"><label for="ak_p">Kata sandi baru (min. 8, huruf dan angka)</label><input class="input" id="ak_p" name="p" type="password" autocomplete="new-password" required></div><div class="aksi-bar"><button type="submit" class="' + css.button + '">Setel sandi</button></div></form>');
        },
        setel: function(ev) {
            ev.preventDefault();
            var f = ev.target, r = ui.rec(appAkses.tb, f.u.value), pw = f.p.value;
            if (auth.peran() !== appAkses.admin || !r) { return false; }
            if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { d.info('Sandi minimal 8 karakter, berisi huruf dan angka'); return false; }
            var em = String(r[appAkses.email]).toLowerCase(), salt = auth.rand(16);
            auth.hash(pw, salt).then(function(h) {
                var l = auth.users().filter(function(x) { return x.email !== em; });
                l.push({ name: r.nama, email: em, salt: salt, hash: h, at: Date.now() });
                auth.db.set('auth_users', l); f.p.value = ''; d.info('Sandi tersimpan');
            });
            return false;
        }
    }
};

// slug unik untuk tabel yang punya kolom slug (pengguna, kursus), dari mana pun penulisannya
(function() {
    var asli = d.service.req;
    d.service.req = function(p, cb) {
        if ((p.mod === 'create' || p.mod === 'update') && p.data && dataset[p.t] && dataset[p.t].tipe.some(function(t) { return t.id === 'slug'; })) {
            var dasar = auth.slugify(p.data.slug || p.data.nama) || 'item', s = dasar, n = 2;
            while (ui.baris(p.t).some(function(r) { return r.slug === s && r.id != p.id; })) { s = dasar + '-' + n++; }
            p.data.slug = s;
        }
        return asli.call(d.service, p, cb);
    };
})();
