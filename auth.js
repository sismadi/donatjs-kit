/* Login, register, lupa password + captcha hitung sederhana, peran (appAkses), dan profil publik (profilPublik).
   CATATAN: tanpa backend, akun disimpan di localStorage peramban (cocok untuk demo/prototipe).
   Untuk produksi, verifikasi akun, captcha, dan peran harus dilakukan di server.
   Peran (opsional, config.js appAkses): peran akun = kolom peran pada baris tabel pengguna yang emailnya sama dengan email login.
   Hanya pembatas antarmuka: menyaring menu (menu.js), menolak rute (script.js), dan menolak penulisan untuk peran baca. Bukan keamanan.
   Profil publik (opsional, config.js profilPublik): rute auth/publik/<slug>, terbuka tanpa login (modul auth selalu lolos penjaga login). */
var auth = {
    required: !!(window.appInfo && appInfo.login), // dari config.js (appInfo.login: true) = semua halaman selain auth hanya bisa dibuka setelah login
    MAX_TRY: 5,               // gagal login berturut-turut sebelum dikunci sementara
    LOCK_MS: 30000,
    RESET_MS: 10 * 60 * 1000, // masa berlaku kode reset
    cap: null,
    flash: '',
    _bebas: false,            // true sesaat = penulisan internal (pengguna) boleh walau peran baca
    rute: { beranda: 'beranda/beranda/1', setelah: 'beranda/dashboard/1' }, // rute kit: beranda dan dashboard

    /* ---------- penyimpanan ---------- */
    db: {
        kunci: function(k) { return ((window.appInfo && appInfo.prefix) ? appInfo.prefix + '.' : '') + k; },
        // aplikasi klien SSO (appSso.server): sesi login hanya hidup selama tab terbuka
        toko: function(k) { return k === 'auth_session' && window.appSso && appSso.server ? window.sessionStorage : window.localStorage; },
        get: function(k, def) { try { var v = auth.db.toko(k).getItem(auth.db.kunci(k)); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
        set: function(k, v) { try { auth.db.toko(k).setItem(auth.db.kunci(k), JSON.stringify(v)); return true; } catch (e) { return false; } },
        del: function(k) { try { auth.db.toko(k).removeItem(auth.db.kunci(k)); } catch (e) {} }
    },
    users: function() { return auth.db.get('auth_users', []); },
    session: function() { return auth.db.get('auth_session', null); },

    /* ---------- SSO (appSso, opsional; tanpa appSso tidak ada yang berubah) ----------
       Klien:    appSso = { server, slug, app, peranDitolak? }  -> login dialihkan ke server, sesi dibuat dari token.
       Penerbit: appSso = { klien: { <slug>: { app, url } }, tunggu?, umur?, tabel?: { aplikasi, akses } }
       HANYA untuk demo: token TIDAK bertanda tangan, jadi bisa dipalsukan. Token bertanda tangan memerlukan server. */
    sso: {
        MINTA: 'sso.minta',   // penerbit: permintaan masuk yang menunggu login
        STATE: 'sso.state',   // klien: penanda sekali pakai
        token: null,          // klien: token dari alamat, dibaca saat berkas dimuat
        klien: function() { return !!(window.appSso && appSso.server); },
        penerbit: function() { return !!(window.appSso && appSso.klien); },
        ingat: function(k, v) {
            try {
                if (v === undefined) { return JSON.parse(sessionStorage.getItem(k)); }
                if (v === null) { sessionStorage.removeItem(k); } else { sessionStorage.setItem(k, JSON.stringify(v)); }
                return true;
            } catch (e) { return null; }
        },
        kode: function(o) {
            var s = '';
            new TextEncoder().encode(JSON.stringify(o)).forEach(function(x) { s += String.fromCharCode(x); });
            return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        },
        urai: function(t) {
            var b = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
            return JSON.parse(new TextDecoder().decode(Uint8Array.from(b, function(c) { return c.charCodeAt(0); })));
        },
        tabel: function(k) { return (appSso.tabel && appSso.tabel[k]) || k; },
        slug: function(s) { return Object.prototype.hasOwnProperty.call(appSso.klien, s) ? appSso.klien[s] : null; },
        // klien terdaftar menurut kode aplikasi
        dari: function(kode) { return Object.keys(appSso.klien).map(auth.sso.slug).filter(function(k) { return k.app === kode; })[0] || null; },
        aplikasi: function(kode) { return ui.baris(auth.sso.tabel('aplikasi')).filter(function(a) { return a.kode === kode; })[0] || null; },
        // aplikasi Aktif, dan pengguna admin atau punya akses Aktif yang masih berlaku
        boleh: function(app, orang) {
            var hari = auth.hariIni();
            if (!app || !orang || app.status !== 'Aktif' || orang.status === 'Nonaktif') { return false; }
            if (orang[appAkses.peran] === appAkses.admin) { return true; }
            return ui.baris(auth.sso.tabel('akses')).some(function(x) {
                return x.pengguna_id == orang.id && x.aplikasi_id == app.id && x.status === 'Aktif' && (!x.tgl || x.tgl <= hari) && (!x.sampai || x.sampai >= hari);
            });
        },
        // penerbit: kirim token untuk permintaan tertunda; true = halaman sudah ditangani
        proses: function() {
            var S = auth.sso, m = S.ingat(S.MINTA); if (!m) { return false; }
            if (Date.now() - m.at > (appSso.tunggu || 600000)) { S.ingat(S.MINTA, null); return false; }
            if (!auth.session()) { return false; }
            var orang = auth.akun(), k = S.dari(m.app);
            S.ingat(S.MINTA, null);
            if (!k || !S.boleh(S.aplikasi(m.app), orang)) {
                auth.renderBox();
                d.gebi('content').innerHTML = ui.panel(ui.head('Akses ditolak', ui.esc(m.app)),
                    '<p>Akun ' + ui.esc(auth.session().email) + ' belum punya akses aktif ke aplikasi ini.</p><div class="aksi-bar">' +
                    ui.btn('Ke Beranda', 'house', "navigate('" + auth.rute.beranda + "')", true, 'Info') + ui.btn('Ganti akun', 'prev', 'auth.logout()', true, 'Back') + '</div>');
                ui.gambar();
                return true;
            }
            var token = S.kode({ iss: location.origin, aud: m.app, email: auth.session().email, nama: orang.nama, state: m.state, exp: Date.now() + (appSso.umur || 60000) });
            // alamat tujuan hanya dari appSso.klien, tidak pernah dari URL permintaan
            location.replace(k.url + '?auth/sso/1#sso=' + token);
            return true;
        },
        // penerbit: dipanggil script.js url() sebelum rute dibaca; true = jangan teruskan
        saring: function() {
            var S = auth.sso; if (!S.penerbit()) { return false; }
            var keluar = /^\?logout(?:=([a-z0-9-]+))?$/.exec(location.search);
            if (keluar) {
                S.ingat(S.MINTA, null); auth.db.del('auth_session');
                var k = keluar[1] && S.slug(keluar[1]);
                if (k) { location.replace(k.url + '?' + auth.rute.beranda); return true; }
                history.replaceState(null, '', '?' + auth.rute.beranda);
            }
            if (location.search === '?login') { history.replaceState(null, '', '?' + auth.rute.setelah); } // alamat pendek portal
            if (location.search === '?' + auth.rute.beranda) { S.ingat(S.MINTA, null); } // batal masuk ke aplikasi
            return S.proses();
        },
        // penerbit: ?auth/login/<slug>
        minta: function(slug, form) {
            var S = auth.sso, k = S.slug(slug);
            if (!k) { return auth.shell('Aplikasi tidak terdaftar', 'Slug "' + ui.esc(slug) + '" tidak ada di daftar SSO.', ''); }
            var h = /^#state=([a-f0-9]{32})$/.exec(location.hash), m = S.ingat(S.MINTA);
            if (h) {
                m = { app: k.app, state: h[1], at: Date.now() };
                S.ingat(S.MINTA, m);
                history.replaceState(null, '', location.pathname + location.search);
            }
            // dibuka langsung (tanpa state): mulai dari aplikasinya, yang kembali ke sini membawa state
            if (!m || m.app !== k.app) { return location.replace(k.url + '?auth/login/1'); }
            if (S.proses()) { return; }
            var a = S.aplikasi(k.app);
            form(a ? 'Masuk untuk melanjutkan ke ' + a.nama + '.' : '');
        },
        // klien: alihkan ke server; false = tidak bisa (pakai form lokal)
        alihkan: function() {
            var S = auth.sso, state = auth.rand(16);
            if (!S.ingat(S.STATE, state)) { return false; }
            location.replace(appSso.server + '?auth/login/' + encodeURIComponent(appSso.slug) + '#state=' + state);
            return true;
        },
        gagal: function(pesan) {
            auth.shell('Login SSO gagal', ui.esc(pesan), '<p class="au-links"><a href="?auth/login/1">Coba lagi</a><a href="?auth/login/lokal">Login lokal</a></p>');
        },
        // klien: ?auth/sso/1#sso=<token>
        terima: function() {
            var S = auth.sso, t, state;
            if (auth.session()) { return navigate(auth.rute.setelah); }
            try { state = S.ingat(S.STATE); S.ingat(S.STATE, null); t = S.urai(S.token); }
            catch (e) { return S.gagal('Token tidak ada atau rusak.'); }
            S.token = null;
            var email = String(t.email || '').toLowerCase(), nama = String(t.nama || email);
            if (!state || t.state !== state) { return S.gagal('Permintaan login tidak cocok.'); }
            if (t.iss !== new URL(appSso.server).origin || t.aud !== appSso.app) { return S.gagal('Token bukan untuk aplikasi ini.'); }
            if (!(t.exp > Date.now())) { return S.gagal('Token sudah kedaluwarsa.'); }
            if (!email) { return S.gagal('Token tanpa email.'); }
            var baris = ui.baris(appAkses.tb).filter(function(r) { return String(r[appAkses.email]).toLowerCase() === email; })[0];
            if (baris && baris.status === 'Nonaktif') { return S.gagal('Akun ini dinonaktifkan.'); }
            // token tidak bertanda tangan: peran istimewa tidak boleh lewat SSO
            if (baris && (appSso.peranDitolak || []).indexOf(baris[appAkses.peran]) >= 0) { return S.gagal('Peran ' + baris[appAkses.peran] + ' harus memakai login lokal.'); }
            auth.buatPengguna(nama, email, function() {
                auth.db.set('auth_session', { email: email, name: nama, at: Date.now() });
                navigate(auth.izin('beranda', 'dashboard') ? auth.rute.setelah : auth.rute.beranda);
            });
        },
        // saat dimuat: ambil token lalu hapus dari alamat
        mulai: function() {
            if (!auth.sso.klien()) { return; }
            var h = /^#sso=([A-Za-z0-9_-]+)$/.exec(location.hash);
            if (h) { auth.sso.token = h[1]; history.replaceState(null, '', location.pathname + location.search); }
        }
    },

    /* ---------- peran ---------- */
    // baris pengguna untuk akun yang sedang login (null bila tidak ada)
    akun: function() {
        var s = auth.session(), A = window.appAkses;
        if (!s || !A) { return null; }
        return ui.baris(A.tb).filter(function(r) { return String(r[A.email]).toLowerCase() === s.email; })[0] || null;
    },
    // pembatasan aktif hanya bila appAkses ada, login diwajibkan, dan ada sesi
    terbatas: function() { return !!(window.appAkses && auth.required && auth.session()); },
    peran: function() {
        if (!auth.terbatas()) { return ''; }
        var r = auth.akun(); return (r && r[appAkses.peran]) || appAkses.bawaan;
    },
    label: function(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); },
    // hak akses penuh (menu, rute, penulisan, kepemilikan baris) hanya untuk aplikasi yang memintanya; appAkses lama tetap berperilaku seperti semula
    ketat: function() {
        var A = window.appAkses; if (!A) { return false; }
        return !!(A.ketat || A.admin || A.delegasi || A.bebas || Object.keys(A.aturan || {}).some(function(k) { return A.aturan[k].milik || A.aturan[k].lihat; }));
    },
    aturan: function() {
        var a = (window.appAkses && appAkses.aturan[auth.peran()]) || { menu: [] };
        if (a.menu === '*') { return a; }
        var tambah = auth.izinDelegasi().reduce(function(o, k) { return o.concat(appAkses.delegasi.peta[k].menu); }, []);
        return tambah.length ? Object.assign({}, a, { menu: a.menu.concat(tambah) }) : a;
    },
    // rute yang terbuka tanpa login (appAkses.bebas: ["modul/fungsi"])
    bebas: function(app, func) { return !!(window.appAkses && (appAkses.bebas || []).indexOf(app + '/' + func) >= 0); },
    /* ---------- delegasi (appAkses.delegasi: {tb, akun, izin, sampai, peta: {nama: {menu, tabel, syarat?}}}) ---------- */
    hariIni: function() { var n = new Date(), p = function(x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()); },
    izinDelegasi: function() {
        var D = window.appAkses && appAkses.delegasi, r = D && auth.akun();
        if (!r || r[appAkses.peran] !== (D.untuk || r[appAkses.peran])) { return []; }
        return ui.baris(D.tb).filter(function(x) { return x[D.akun] == r.id && x[D.sampai] >= auth.hariIni() && D.peta[x[D.izin]]; }).map(function(x) { return x[D.izin]; });
    },
    // syarat delegasi untuk tabel tb: null = tidak didelegasikan, {} = penuh
    delegasiTabel: function(tb) {
        var hasil = null;
        auth.izinDelegasi().forEach(function(k) { var p = appAkses.delegasi.peta[k]; if ((p.tabel || []).indexOf(tb) >= 0) { hasil = (p.syarat && p.syarat[tb]) || {}; } });
        return hasil;
    },
    /* ---------- kepemilikan baris (aturan.milik = baca+tulis, aturan.lihat = baca saja; nilai = jalur kolom ref, mis. "kursus_id.pengguna_id") ---------- */
    punya: function(tb, row, jalur) {
        var r = auth.akun(), p = jalur.split('.'), t = tb, cur = row, i;
        for (i = 0; cur && i < p.length - 1; i++) { t = ui.tipe(t, p[i]).arr; cur = ui.rec(t, cur[p[i]]); }
        return !!(r && cur && cur[p[p.length - 1]] == r.id);
    },
    boleh: function(tb, row) {
        if (!auth.terbatas() || auth.aturan().menu === '*' && auth.peran() === appAkses.admin || auth.delegasiTabel(tb) || !row) { return true; }
        var a = auth.aturan(), j = (a.milik || {})[tb] || (a.lihat || {})[tb];
        return !j || auth.punya(tb, row, j);
    },
    saring: function(tb, rows) { return auth.terbatas() ? rows.filter(function(r) { return auth.boleh(tb, r); }) : rows; },
    // boleh create/update/delete? (mengisi kolom pemilik pada data baru)
    bolehTulis: function(p) {
        if (auth._bebas || !window.appAkses) { return true; }
        if (!auth.ketat()) { return !auth.baca(); }
        if (!auth.required) { return true; }
        var me = auth.akun(), A = appAkses;
        if (!auth.session() || !me) { return false; }
        var lama = p.mod === 'create' ? null : ui.rec(p.t, p.id), baru = p.mod === 'delete' ? null : p.data;
        if (p.mod !== 'create' && !lama) { return false; }
        if (p.t === A.tb && lama && lama.id == me.id && (!baru || baru[A.peran] !== lama[A.peran] || baru.status !== lama.status)) { return false; }
        if (auth.peran() === A.admin) { return true; }
        var s = auth.delegasiTabel(p.t);
        if (s) { return [lama, baru].every(function(x) { return !x || Object.keys(s).every(function(k) { return x[k] === s[k]; }); }); }
        var j = (auth.aturan().milik || {})[p.t];
        if (!j) { return false; }
        if (lama && !auth.punya(p.t, lama, j)) { return false; }
        if (baru && j.indexOf('.') < 0) { baru[j] = me.id; }
        return !baru || auth.punya(p.t, baru, j);
    },
    baca: function() { return auth.terbatas() && !!auth.aturan().baca; },
    // kunci menu (url di menuData) boleh dibuka peran sekarang
    izinMenu: function(url) { var m = auth.aturan().menu; return m === '*' || m.indexOf(url) >= 0; },
    // saring daftar menu (menuData.nav): item bergrup tampil bila ada anak yang boleh; dipanggil menu.nav
    menu: function(nav) {
        if (!auth.ketat() || !auth.required) { return nav; }
        var tamu = !auth.session();
        var ok = nav.filter(function(n) { if (!n.url) { return false; } if (!tamu) { return auth.izinMenu(n.url); } var r = String(menuData.rute[n.url] || '').split('/'); return auth.bebas(r[0], r[1]); });
        return nav.filter(function(n) { return ok.indexOf(n) >= 0 || (!n.url && nav.some(function(k) { return k.parent_id == n.id && ok.indexOf(k) >= 0; })); });
    },
    // rute app/func boleh dibuka? rute yang tidak terikat menu (auth, cetak, katalog) selalu lolos; dipanggil script.js url()
    izin: function(app, func) {
        if (!auth.ketat() || !auth.terbatas() || auth.aturan().menu === '*') { return true; }
        var R = menuData.rute, kunci = Object.keys(R).filter(function(k) { var r = R[k].split('/'); return r[0] === app && (r[1] === func || func === 'detail'); });
        return !kunci.length || kunci.some(function(k) { return auth.izinMenu(k); });
    },
    ditolak: function() {
        return ui.panel(ui.head('Akses ditolak', 'Peran ' + ui.esc(auth.label(auth.peran()))),
            '<p>Peran Anda tidak memiliki akses ke halaman ini.</p><div class="aksi-bar">' + ui.btn('Ke Beranda', 'house', "navigate('" + auth.rute.beranda + "')", true, 'Info') + '</div>');
    },
    // kelas body "baca": CSS (style.css) menyembunyikan tombol tambah, ubah, hapus, dan impor
    terapkan: function() { document.body.classList.toggle('baca', auth.baca()); },
    // bahan profil halaman Profil (beranda.model.profil): nama, email, peran, bio dari baris pengguna
    profilSaya: function() {
        var r = auth.akun(); if (!r) { return {}; }
        var P = window.profilPublik || {}, o = { nama: r.nama, email: r[appAkses.email], peran: auth.label(r[appAkses.peran]) };
        if (r[P.bio || 'bio']) { o.bio = r[P.bio || 'bio']; }
        return o;
    },
    // jalankan fn dengan penulisan diizinkan (untuk tabel pengguna saat peran baca)
    tulis: function(fn) { auth._bebas = true; try { fn(); } finally { auth._bebas = false; } },

    /* ---------- kontak & sosial media (profilPublik.kontak) ---------- */
    // tambahkan kolom kontak dan izin pesan ke tabel pengguna tanpa menaikkan datasetVersi, sehingga data yang sudah tersimpan tidak terhapus
    lengkapiKolom: function() {
        var P = window.profilPublik, A = window.appAkses; if (!P || !A || !(P.kontak || P.pesan) || typeof ui === 'undefined') { return; }
        var t = ui.data(A.tb), baru = (P.kontak || []).map(function(c) { return _tipe(c.k, 'text'); });
        if (P.pesan) { baru.push(_tipe(P.pesan, 'option', 'Ya,Tidak')); }
        baru.forEach(function(n) {
            if (t.tipe.some(function(x) { return x.id === n.id; })) { return; }
            var i = t.tipe.map(function(x) { return x.id; }).indexOf('keterangan');
            t.tipe.splice(i < 0 ? t.tipe.length : i, 0, n);
            t.data.forEach(function(r) { if (r[n.id] == null) { r[n.id] = n.id === P.pesan ? 'Ya' : ''; } });
        });
    },
    // isian -> {v: nilai rapi, href} ; null bila tidak sah. Hanya http(s), mailto, dan tel yang menjadi tautan
    kontak: function(c, v) {
        v = String(v == null ? '' : v).trim(); if (!v) { return { v: '', href: '' }; }
        if (c.jenis === 'email') { return /^[^\s@<>"'?&]+@[^\s@<>"'?&]+\.[^\s@<>"'?&]+$/.test(v) ? { v: v, href: 'mailto:' + v } : null; }
        if (c.jenis === 'telepon') {
            var n = v.replace(/[\s().-]/g, ''); if (!/^\+?\d{6,15}$/.test(n)) { return null; }
            return { v: v, href: 'tel:' + n };
        }
        var penuh = /^https?:\/\//i.test(v);
        if (c.jenis === 'sosial' && !penuh && /^@?[A-Za-z0-9_.-]+$/.test(v) && !/\.(com|id|net|org)$/i.test(v)) { return { v: v.replace(/^@/, ''), href: c.basis + encodeURIComponent(v.replace(/^@/, '')) }; }
        var u = penuh ? v : 'https://' + v;
        return /^https?:\/\/[^\s\/<>"'@]+\.[^\s\/<>"'@]+(\/[^\s<>"']*)?$/i.test(u) ? { v: u, href: u } : null;
    },
    daftarKontak: function(r) {
        var e = ui.esc;
        return (profilPublik.kontak || []).map(function(c) {
            var h = auth.kontak(c, r[c.k]); if (!h || !h.v) { return null; }
            return [e(c.label), '<a href="' + e(h.href) + '"' + (/^http/i.test(h.href) ? ' target="_blank" rel="noopener noreferrer nofollow"' : '') + ' style="overflow-wrap:anywhere">' + e(h.v) + '</a>'];
        }).filter(Boolean);
    },

    /* ---------- profil publik ---------- */
    slugify: function(t) {
        return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    },
    // slug yang belum dipakai baris lain; bentrok diberi -2, -3, ...
    slugUnik: function(dasar, abaikan) {
        var P = profilPublik, ada = ui.baris(appAkses.tb), s = dasar || 'pengguna', c = s, n = 2;
        while (ada.some(function(r) { return String(r[P.slug]).toLowerCase() === c && r.id != abaikan; })) { c = s + '-' + n++; }
        return c;
    },
    tautan: function(slug) { return window.location.origin + window.location.pathname + '?auth/publik/' + slug; },
    // baris pengguna baru saat Daftar (peran bawaan, profil privat); dilewati bila emailnya sudah ada di tabel
    buatPengguna: function(nama, email, sesudah) {
        var A = window.appAkses, P = window.profilPublik || {};
        if (!A || ui.baris(A.tb).some(function(r) { return String(r[A.email]).toLowerCase() === email; })) { sesudah(); return; }
        var o = ui.kosong(A.tb);
        ui.data(A.tb).tipe.forEach(function(t) { if (t.nama === 'option') { o[t.id] = String(t.arr).split(',')[0]; } });
        delete o.id; o.nama = nama; o[A.email] = email; o[A.peran] = A.bawaan;
        if (P.slug) { o[P.slug] = auth.slugUnik(auth.slugify(nama)); }
        if (P.status) { o[P.status] = P.tertutup; }
        auth.tulis(function() { d.service.req({ t: A.tb, mod: 'create', data: o, id: 0 }, sesudah); });
    },
    // kartu "Profil publik" di halaman Profil (dipanggil beranda.view.profil); kosong bila fitur tidak dipakai
    kartuPublik: function() {
        var r = auth.akun(), P = window.profilPublik;
        if (!r || !P) { return auth.session() ? ui.kartu('person', 'Akun', '<p>' + ui.esc(auth.session().email) + '</p><div class="aksi-bar">' + ui.btn('Keluar', 'prev', 'auth.logout()', true, 'Back') + '</div>', { kelas: 'tetap' }) : ''; }
        var buka = r[P.status] === P.terbuka, e = ui.esc, u = auth.tautan(r[P.slug]);
        return ui.kartu('person', 'Profil publik', '<p>Status: ' + ui.badge(r[P.status] || P.tertutup, ui.warna(buka ? 'Aktif' : 'Nonaktif')) + ' &nbsp; Peran: <b>' + e(auth.label(r[appAkses.peran])) + '</b></p>' +
            (buka ? '<p class="au-tautan"><a href="' + e(u) + '">' + e(u) + '</a></p>' : '<p>Profil ini privat. Hanya Anda yang dapat melihatnya.</p>') +
            (P.pesan ? '<p>Boleh dikirimi pesan: <b>' + (r[P.pesan] === 'Tidak' ? 'Tidak' : 'Ya') + '</b></p>' : '') +
            (auth.daftarKontak(r).length ? ui.detail(auth.daftarKontak(r)) : '') +
            '<div class="aksi-bar">' + ui.btn('Atur profil publik', 'pen', 'auth.atur()', true, 'Info') + ui.btn('Salin tautan', 'file', 'auth.salin()', buka, 'Info') + ui.btn('Keluar', 'prev', 'auth.logout()', true, 'Back') + '</div>', { kelas: 'tetap' });
    },
    salin: function() {
        var r = auth.akun(); if (!r) { return; }
        var u = auth.tautan(r[profilPublik.slug]);
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function() { d.info('Tautan disalin'); }, function() { d.info(u); });
    },
    atur: function() {
        var r = auth.akun(), P = window.profilPublik; if (!r || !P) { return; }
        var e = ui.esc, k = P.bio || 'bio';
        d.sidePanel('Atur profil publik', '<form onsubmit="return auth.simpanPublik(event)">' +
            '<div class="au-field"><label for="pb_slug">Slug (alamat profil)</label><input class="input" id="pb_slug" name="slug" type="text" value="' + e(r[P.slug]) + '" maxlength="40" required><small class="au-hint">Huruf kecil, angka, dan tanda hubung; 3 sampai 40 karakter.</small></div>' +
            '<div class="au-field"><label for="pb_status">Tampilan profil</label><select class="input" id="pb_status" name="status">' + [P.terbuka, P.tertutup].map(function(o) { return '<option' + (o === r[P.status] ? ' selected' : '') + '>' + e(o) + '</option>'; }).join('') + '</select></div>' +
            '<div class="au-field"><label for="pb_bio">Tentang</label><textarea class="input" id="pb_bio" name="bio" rows="4">' + e(r[k]) + '</textarea></div>' +
            (P.pesan ? '<div class="au-field"><label for="pb_pesan">Boleh dikirimi pesan</label><select class="input" id="pb_pesan" name="pesan">' + [['Ya', 'Ya, izinkan'], ['Tidak', 'Tidak']].map(function(o) { return '<option value="' + o[0] + '"' + ((r[P.pesan] === 'Tidak' ? 'Tidak' : 'Ya') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div><small class="au-hint">Admin, balasan atas pesan Anda, dan pengumuman kursus tetap bisa masuk.</small>' : '') +
            '<h3 style="margin:14px 0 4px">Kontak &amp; sosial media</h3><small class="au-hint" style="margin:0 0 10px">Opsional. Yang diisi akan tampil di profil publik.</small>' +
            (P.kontak || []).map(function(c) { return '<div class="au-field"><label for="pb_k_' + c.k + '">' + e(c.label) + '</label><input class="input" id="pb_k_' + c.k + '" name="k_' + c.k + '" type="' + (c.jenis === 'email' ? 'email' : c.jenis === 'telepon' ? 'tel' : 'text') + '" maxlength="200" placeholder="' + e(c.contoh || '') + '" value="' + e(r[c.k] || '') + '"></div>'; }).join('') +
            '<div class="aksi-bar"><button type="submit" class="' + css.button + '" data-action="Update">Simpan</button>' + ui.btn('Batal', 'x', 'd.closePanel()', true, 'Cancel') + '</div></form>');
        ui.gambar();
    },
    simpanPublik: function(ev) {
        ev.preventDefault();
        var r = auth.akun(), P = profilPublik, f = {}, A = appAkses; if (!r) { return false; }
        new FormData(ev.target).forEach(function(v, k) { f[k] = String(v).trim(); });
        var slug = f.slug.toLowerCase();
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length < 3 || slug.length > 40) { d.info('Slug: 3-40 karakter, huruf kecil, angka, dan tanda hubung'); return false; }
        if (ui.baris(A.tb).some(function(x) { return x.id != r.id && String(x[P.slug]).toLowerCase() === slug; })) { d.info('Slug sudah dipakai pengguna lain'); return false; }
        if ([P.terbuka, P.tertutup].indexOf(f.status) < 0) { d.info('Tampilan profil tidak sah'); return false; }
        var u = {}; u[P.slug] = slug; u[P.status] = f.status; u[P.bio || 'bio'] = f.bio;
        if (P.pesan) { u[P.pesan] = f.pesan === 'Tidak' ? 'Tidak' : 'Ya'; }
        var salah = (P.kontak || []).filter(function(c) { var h = auth.kontak(c, f['k_' + c.k]); if (h) { u[c.k] = h.v; } return !h; })[0];
        if (salah) { d.info(salah.label + ' tidak valid'); return false; }
        auth.tulis(function() {
            ui.ubah(A.tb, r, u, function() {
                d.closePanel(); d.info('Profil publik tersimpan');
                if (window.beranda && beranda.view) { beranda.view.profil(); }
            });
        });
        return false;
    },

    /* ---------- akun demo (appAkses.akunDemo: [{email, nama, password}]) ----------
       Dibuat sekali saat halaman dimuat bila emailnya belum terdaftar; ditampilkan di halaman Masuk. HANYA untuk demo: kata sandi tertulis terbuka di config.js. Hapus akunDemo sebelum produksi. */
    seed: async function() {
        var A = window.appAkses; if (!A || !A.akunDemo) { return; }
        var users = auth.users(), ubah = false;
        for (var i = 0; i < A.akunDemo.length; i++) {
            var a = A.akunDemo[i], em = String(a.email).toLowerCase();
            if (users.some(function(x) { return x.email === em; })) { continue; }
            var salt = auth.rand(16);
            users.push({ name: a.nama, email: em, salt: salt, hash: await auth.hash(a.password, salt), at: Date.now() }); ubah = true;
        }
        if (ubah) { auth.db.set('auth_users', users); }
    },
    siap: null,

    /* ---------- kripto sederhana ---------- */
    rand: function(n) {
        var a = new Uint8Array(n);
        if (window.crypto && crypto.getRandomValues) { crypto.getRandomValues(a); } else { for (var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256); }
        return Array.prototype.map.call(a, function(b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    },
    hash: async function(pw, salt) {
        var s = salt + ':' + pw;
        if (window.crypto && crypto.subtle) {
            var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
            return Array.prototype.map.call(new Uint8Array(buf), function(b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        }
        var h = 5381; for (var i = 0; i < s.length; i++) { h = ((h << 5) + h) ^ s.charCodeAt(i); }
        return 'f' + (h >>> 0).toString(16);
    },

    /* ---------- captcha: soal hitung ---------- */
    newCap: function() {
        var r = function(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; };
        var op = ['+', '-', '×'][r(0, 2)], x = r(1, 9), y = r(1, 9);
        if (op === '-' && y > x) { var t = x; x = y; y = t; }
        auth.cap = { q: x + ' ' + op + ' ' + y + ' = ?', a: op === '+' ? x + y : op === '-' ? x - y : x * y };
        return auth.cap.q;
    },
    refreshCap: function() {
        var q = d.gebi('au-cap-q'), i = d.gebi('au-cap');
        if (q) q.textContent = auth.newCap();
        if (i) { i.value = ''; }
    },
    checkCap: function() {
        var v = (d.gebi('au-cap').value || '').trim();
        var ok = /^-?\d+$/.test(v) && auth.cap && Number(v) === auth.cap.a;
        if (!ok) { auth.refreshCap(); auth.msg('Jawaban verifikasi salah. Coba soal yang baru.'); d.gebi('au-cap').focus(); }
        return ok;
    },

    /* ---------- tampilan ---------- */
    msg: function(text, type) {
        var el = d.gebi('au-msg'); if (!el) return;
        el.className = 'au-msg' + (text ? ' show ' + (type || 'err') : '');
        el.textContent = text || '';
    },
    field: function(id, label, type, ac, extra) {
        return '<div class="au-field"><label for="' + id + '">' + label + '</label>' +
            '<input class="input" id="' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + ac + '" ' + (extra || '') + ' required></div>';
    },
    capField: function() {
        return '<div class="au-field"><label for="au-cap">Verifikasi: berapa <b id="au-cap-q">' + auth.newCap() + '</b></label>' +
            '<div class="au-cap"><input class="input" id="au-cap" inputmode="numeric" autocomplete="off" placeholder="Jawaban" required>' +
            '<button type="button" class="au-refresh" aria-label="Ganti soal" title="Ganti soal" onclick="auth.refreshCap()">&#8635;</button></div></div>';
    },
    showPw: function() {
        return '<label class="au-check"><input type="checkbox" onchange="auth.togglePw(this.checked)"> Tampilkan password</label>';
    },
    togglePw: function(on) {
        document.querySelectorAll('.au-form input[data-pw]').forEach(function(i) { i.type = on ? 'text' : 'password'; });
    },
    // lebar (opsional) = max-width kartu, mis. '720px' untuk profil publik
    shell: function(title, sub, body, lebar) {
        d.gebi('content').innerHTML =
            '<div class="au-wrap"><div class="au-card"' + (lebar ? ' style="max-width:' + lebar + '"' : '') + '>' +
            '<a class="au-back" href="javascript:void(0)" onclick="navigate(\'' + auth.rute.beranda + '\')">&#8249; Beranda</a>' +
            '<div class="au-logo"><img data-src="?donat/48x48" width="48" height="48" alt=""></div>' +
            '<h1>' + title + '</h1><p class="au-sub">' + sub + '</p>' +
            '<div id="au-msg" class="au-msg" role="alert" aria-live="polite"></div>' + body + '</div></div>';
        ui.gambar();
        if (auth.flash) { auth.msg(auth.flash, 'ok'); auth.flash = ''; }
    },

    renderBox: function() {
        auth.terapkan();
        var kunci = (auth.session() ? auth.session().email : '') + '|' + auth.peran() + '|' + auth.izinDelegasi().join();
        if (auth.ketat() && window.menu && menu.build && auth._menu !== kunci) { auth._menu = kunci; var ul = document.getElementById('leftmenu'); if (ul) { ul.removeAttribute('data-mode'); menu.build(); } }
        // status login tidak ditampilkan di sidebar: Masuk ada di beranda, Keluar di halaman Profil
        var box = d.gebi('auth-box'); if (box) { box.innerHTML = ''; }
    },
    logout: function() {
        auth.db.del('auth_session');
        // klien SSO: akhiri juga sesi di server, lalu kembali ke aplikasi ini
        if (auth.sso.klien()) { return location.assign(appSso.server + '?logout=' + encodeURIComponent(appSso.slug)); }
        d.info('Anda sudah keluar');
        navigate(auth.rute.beranda);
    },

    /* ---------- aksi ---------- */
    // aturan password (daftar & reset); pesan ditampilkan bila tidak valid
    cekPw: function(pw, pw2) {
        if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { auth.msg('Password minimal 8 karakter, berisi huruf dan angka.'); return false; }
        if (pw !== pw2) { auth.msg('Konfirmasi password tidak sama.'); return false; }
        return true;
    },
    lockLeft: function() {
        var f = auth.db.get('auth_fail', { n: 0, until: 0 });
        return Math.max(0, Math.ceil((f.until - Date.now()) / 1000));
    },
    login: async function(ev) {
        ev.preventDefault();
        await auth.siap;
        var left = auth.lockLeft();
        if (left > 0) { auth.msg('Terlalu banyak percobaan. Coba lagi dalam ' + left + ' detik.'); return false; }
        if (!auth.checkCap()) return false;
        var email = d.gebi('au-email').value.trim().toLowerCase(), pw = d.gebi('au-pw').value;
        var u = auth.users().filter(function(x) { return x.email === email; })[0];
        var ok = u && (await auth.hash(pw, u.salt)) === u.hash;
        if (!ok) {
            var f = auth.db.get('auth_fail', { n: 0, until: 0 });
            f.n++;
            if (f.n >= auth.MAX_TRY) { f = { n: 0, until: Date.now() + auth.LOCK_MS }; auth.msg('Terlalu banyak percobaan. Akun dikunci ' + (auth.LOCK_MS / 1000) + ' detik.'); }
            else { auth.msg('Email atau password salah. Sisa percobaan: ' + (auth.MAX_TRY - f.n) + '.'); }
            auth.db.set('auth_fail', f); auth.refreshCap();
            return false;
        }
        auth.db.del('auth_fail');
        if (auth.ketat() && ui.baris(appAkses.tb).some(function(r) { return String(r[appAkses.email]).toLowerCase() === u.email && r.status === 'Nonaktif'; })) { auth.msg('Akun ini dinonaktifkan.'); auth.refreshCap(); return false; }
        auth.db.set('auth_session', { email: u.email, name: u.name, at: Date.now() });
        // peran tanpa akses dashboard diarahkan ke beranda
        navigate(auth.izin('beranda', 'dashboard') ? auth.rute.setelah : auth.rute.beranda);
        return false;
    },
    register: async function(ev) {
        ev.preventDefault();
        await auth.siap;
        var name = d.gebi('au-name').value.trim(), email = d.gebi('au-email').value.trim().toLowerCase();
        var pw = d.gebi('au-pw').value, pw2 = d.gebi('au-pw2').value;
        if (name.length < 2) { auth.msg('Nama minimal 2 karakter.'); return false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { auth.msg('Format email tidak valid.'); return false; }
        if (!auth.cekPw(pw, pw2)) return false;
        if (!auth.checkCap()) return false;
        var users = auth.users();
        if (users.some(function(x) { return x.email === email; })) { auth.msg('Email sudah terdaftar. Silakan masuk.'); auth.refreshCap(); return false; }
        var A = window.appAkses;
        if (auth.ketat() && ui.baris(A.tb).some(function(r) { return String(r[A.email]).toLowerCase() === email && r[A.peran] !== A.bawaan; })) { auth.msg('Akun ini dikelola admin. Minta admin menyetel kata sandinya.'); auth.refreshCap(); return false; }
        var salt = auth.rand(16);
        users.push({ name: name, email: email, salt: salt, hash: await auth.hash(pw, salt), at: Date.now() });
        if (!auth.db.set('auth_users', users)) { auth.msg('Penyimpanan penuh, akun gagal dibuat.'); return false; }
        auth.flash = 'Akun berhasil dibuat. Silakan masuk.';
        // dengan peran: buat baris pengguna (peran bawaan, profil privat) bila emailnya belum ada di tabel
        auth.buatPengguna(name, email, function() { navigate('auth/login/1'); });
        return false;
    },
    forgot: function(ev) {
        ev.preventDefault();
        if (!auth.checkCap()) return false;
        var email = d.gebi('au-email').value.trim().toLowerCase();
        var u = auth.users().filter(function(x) { return x.email === email; })[0];
        if (u) {
            var code = String(100000 + (parseInt(auth.rand(4), 16) % 900000));
            auth.db.set('auth_reset', { email: email, code: code, exp: Date.now() + auth.RESET_MS });
            auth.controller.reset(email, code);
        } else {
            auth.msg('Jika email terdaftar, kode reset akan dikirim.', 'ok');
            auth.refreshCap();
        }
        return false;
    },
    doReset: async function(ev) {
        ev.preventDefault();
        var r = auth.db.get('auth_reset', null);
        var code = d.gebi('au-code').value.trim(), pw = d.gebi('au-pw').value, pw2 = d.gebi('au-pw2').value;
        if (!r || Date.now() > r.exp) { auth.msg('Kode reset kedaluwarsa. Minta kode baru.'); return false; }
        if (!auth.cekPw(pw, pw2)) return false;
        if (!auth.checkCap()) return false;
        if (code !== r.code) { auth.msg('Kode reset salah.'); auth.refreshCap(); return false; }
        var users = auth.users();
        var u = users.filter(function(x) { return x.email === r.email; })[0];
        if (u) { u.salt = auth.rand(16); u.hash = await auth.hash(pw, u.salt); }
        auth.db.set('auth_users', users); auth.db.del('auth_reset'); auth.db.del('auth_fail');
        auth.flash = 'Password berhasil diubah. Silakan masuk.';
        navigate('auth/login/1');
        return false;
    },

    controller: {
        logout: function() { auth.logout(); },
        // profil publik: ?auth/publik/<slug>; tanpa login. Hanya kolom profilPublik.tampil dan tabel rincian yang tampil, dan hanya bila status = terbuka
        publik: function(slug) {
            var P = window.profilPublik, A = window.appAkses, e = ui.esc;
            slug = String(slug || '').toLowerCase();
            var r = P && A ? ui.baris(A.tb).filter(function(x) { return String(x[P.slug]).toLowerCase() === slug; })[0] : null;
            if (!r) { auth.shell('Profil tidak ditemukan', 'Tautan salah, atau profil belum ada di peramban ini.', '', '720px'); return; }
            if (r[P.status] !== P.terbuka) { auth.shell('Profil tidak dibagikan', 'Pemilik profil ini menjadikannya privat.', '', '720px'); return; }
            var pairs = (P.tampil || []).filter(function(k) { return r[k] !== '' && r[k] != null; }).map(function(k) { return [e(ui.judul(k)), ui.nilai(A.tb, k, r[k])]; });
            var Rc = P.rincian && (P.rincian.tb ? P.rincian : P.rincian[r[A.peran]]), rin = '';
            if (Rc && r[P.peserta] !== '' && r[P.peserta] != null) {
                var rows = ui.baris(Rc.tb).filter(function(x) {
                    return x[Rc.fk] == r[P.peserta] && Object.keys(Rc.saring || {}).every(function(k) { return x[k] == Rc.saring[k]; });
                });
                rin = '<h3 style="margin:18px 0 8px">' + e(Rc.judul || ui.judul(Rc.tb)) + '</h3><div class="gTable">' + ui.table(ui.kolom(Rc.tb, Rc.kolom, hitung.kol), rows) + '</div>';
            }
            var saya = auth.akun(), kirim = '';
            if (P.pesan && window.pesan) {
                if (!saya) { kirim = r[P.pesan] === 'Tidak' ? '' : ui.btn('Masuk untuk kirim pesan', 'next', "navigate('auth/login/1')", true, 'Info'); }
                else if (saya.id != r.id) { kirim = pesan.model.boleh(r) ? ui.btn('Kirim pesan', 'next', "navigate('pesan/tulis/u" + Number(r.id) + "')", true, 'Add') : '<p>Pengguna ini tidak menerima pesan.</p>'; }
            }
            auth.shell(e(r.nama), e(auth.label(r[A.peran])), ui.detail(pairs.concat(auth.daftarKontak(r))) + (kirim ? '<div class="aksi-bar" style="margin-top:12px">' + kirim + '</div>' : '') + rin, '720px');
        },
        sso: function() { if (auth.sso.klien()) { auth.sso.terima(); } else { navigate(auth.rute.beranda); } },
        login: function(param) {
            if (auth.sso.klien() && param !== 'lokal' && auth.sso.alihkan()) { return; }
            var form = function(sub) {
            var demo = window.appAkses && appAkses.akunDemo ? '<div class="au-demo"><b>Akun demo:</b><br>' + appAkses.akunDemo.map(function(x) {
                return ui.esc(x.peran) + ': ' + ui.esc(x.email) + ' / ' + ui.esc(x.password); }).join('<br>') + '</div>' : '';
            auth.shell('Masuk', ui.esc(sub || 'Masuk untuk melanjutkan ke dashboard Anda.'), demo +
                '<form class="au-form" novalidate onsubmit="return auth.login(event)">' +
                auth.field('au-email', 'Email', 'email', 'username') +
                auth.field('au-pw', 'Password', 'password', 'current-password', 'data-pw="1"') +
                auth.showPw() + auth.capField() +
                '<button class="au-btn" type="submit">Masuk</button></form>' +
                '<p class="au-links"><a href="javascript:void(0)" onclick="navigate(\'auth/forgot/1\')">Lupa password?</a>' +
                '<span>Belum punya akun? <a href="javascript:void(0)" onclick="navigate(\'auth/register/1\')">Daftar</a></span></p>');
            };
            if (auth.sso.penerbit() && param && param !== '1' && param !== 'lokal') { return auth.sso.minta(param, form); }
            form();
        },
        register: function() {
            auth.shell('Buat akun', 'Daftar gratis, hanya butuh satu menit.',
                '<form class="au-form" novalidate onsubmit="return auth.register(event)">' +
                auth.field('au-name', 'Nama lengkap', 'text', 'name') +
                auth.field('au-email', 'Email', 'email', 'username') +
                auth.field('au-pw', 'Password', 'password', 'new-password', 'data-pw="1" minlength="8"') +
                '<small class="au-hint">Minimal 8 karakter, berisi huruf dan angka.</small>' +
                auth.field('au-pw2', 'Ulangi password', 'password', 'new-password', 'data-pw="1"') +
                auth.showPw() + auth.capField() +
                '<button class="au-btn" type="submit">Daftar</button></form>' +
                '<p class="au-links"><span>Sudah punya akun? <a href="javascript:void(0)" onclick="navigate(\'auth/login/1\')">Masuk</a></span></p>');
        },
        forgot: function() {
            auth.shell('Lupa password', 'Masukkan email akun Anda untuk mendapatkan kode reset.',
                '<form class="au-form" novalidate onsubmit="return auth.forgot(event)">' +
                auth.field('au-email', 'Email', 'email', 'username') + auth.capField() +
                '<button class="au-btn" type="submit">Kirim kode reset</button></form>' +
                '<p class="au-links"><a href="javascript:void(0)" onclick="navigate(\'auth/login/1\')">Kembali ke halaman masuk</a></p>');
        },
        reset: function(email, code) {
            auth.shell('Atur password baru', 'Masukkan kode reset dan password baru Anda.',
                '<div class="au-demo"><b>Mode demo:</b> aplikasi ini belum terhubung ke email, jadi kode ditampilkan di sini: <strong>' + ui.esc(code) + '</strong>. Berlaku 10 menit.</div>' +
                '<form class="au-form" novalidate onsubmit="return auth.doReset(event)">' +
                auth.field('au-code', 'Kode reset (6 angka)', 'text', 'one-time-code', 'inputmode="numeric" maxlength="6"') +
                auth.field('au-pw', 'Password baru', 'password', 'new-password', 'data-pw="1" minlength="8"') +
                auth.field('au-pw2', 'Ulangi password baru', 'password', 'new-password', 'data-pw="1"') +
                auth.showPw() + auth.capField() +
                '<button class="au-btn" type="submit">Simpan password</button></form>' +
                '<p class="au-links"><a href="javascript:void(0)" onclick="navigate(\'auth/login/1\')">Batal</a></p>');
        }
    }
};

auth.siap = auth.seed().catch(function() {});

// peran baca: tolak create/update/delete lewat satu pintu data (d.service.req); pengecualian auth.tulis untuk tabel pengguna
if (window.appAkses && window.d && d.service && d.service.req) {
    (function() {
        var asli = d.service.req;
        d.service.req = function(param, callback) {
            if (/^(create|update|delete)$/.test(param.mod) && !auth.bolehTulis(param)) { d.info(auth.ketat() ? 'Anda tidak berhak mengubah data ini' : 'Peran ' + auth.peran() + ' hanya dapat membaca'); return; }
            return asli.call(d.service, param, callback);
        };
    })();
}
// jalankan setelah dataset.js, *.data.js, dan config.js termuat
auth.lengkapiKolom();
auth.sso.mulai();
