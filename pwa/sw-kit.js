/* Service worker bersama DonatJS Kit. Dimuat oleh sw.js tiap aplikasi:
     importScripts('https://kit.donat.id/pwa/sw-kit.js');
   Strategi: jaringan dulu, cache sebagai cadangan (offline atau jaringan lambat), agar unggahan baru langsung terpakai.
   Yang disimpan hanya GET dari aplikasi sendiri, kit, dan Google Fonts. Server lain (SSO, API) tidak disentuh.
   self.donatKit (opsional, ditulis di sw.js sebelum importScripts) = alamat kit lain, untuk uji lokal atau jalur /v2/. */
(function () {
    var KIT = new URL(self.donatKit || 'https://kit.donat.id/', self.location.href);
    var SCOPE = self.registration.scope;
    var AWALAN = 'donat-pwa|' + SCOPE + '|', CACHE = AWALAN + '1';
    var BATAS = 4000; // ms: lewat dari ini pakai cache bila ada

    var FONT = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

    var dikenal = function (u) {
        return u.href.indexOf(SCOPE) === 0 || u.href.indexOf(KIT.href) === 0 || FONT.indexOf(u.origin) > -1;
    };
    // halaman disimpan tanpa query: semua rute ?modul/fungsi memakai satu cangkang, dan token di alamat tidak ikut tersimpan
    var kunci = function (url, halaman) {
        var u = new URL(url);
        u.hash = '';
        if (halaman) { u.search = ''; if (u.pathname.slice(-11) === '/index.html') { u.pathname = u.pathname.slice(0, -10); } }
        return u.href;
    };
    var ambil = function (url) {
        // mode cors: respons lintas origin terbaca sehingga bisa diperiksa lalu disimpan; no-cache: tanya server, hemat bila belum berubah
        return fetch(url, { mode: 'cors', credentials: 'same-origin', cache: 'no-cache' });
    };
    var simpan = function (k, res) {
        if (!res.ok || res.status !== 200) { return Promise.resolve(); }
        var salin = res.clone();
        return caches.open(CACHE).then(function (c) {
            // buang versi lama berkas yang sama (?v=... berbeda)
            var u = new URL(k), lama = u.search.indexOf('?v=') === 0
                ? c.keys().then(function (semua) {
                    return Promise.all(semua.filter(function (r) {
                        var x = new URL(r.url);
                        return x.origin === u.origin && x.pathname === u.pathname && x.search !== u.search;
                    }).map(function (r) { return c.delete(r); }));
                })
                : Promise.resolve();
            return lama.then(function () { return c.put(k, salin); });
        }).catch(function () { /* kuota penuh: aplikasi tetap jalan dari jaringan */ });
    };
    var luring = function () {
        return new Response('<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>Offline</title><body style="font-family:sans-serif;text-align:center;padding:3em 1em">' +
            '<h1>Sedang offline</h1><p>Halaman ini belum pernah disimpan. Sambungkan internet lalu muat ulang.</p>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    };

    self.addEventListener('install', function () { self.skipWaiting(); });
    self.addEventListener('activate', function (e) {
        e.waitUntil(caches.keys().then(function (nama) {
            return Promise.all(nama.filter(function (n) { return n.indexOf(AWALAN) === 0 && n !== CACHE; })
                .map(function (n) { return caches.delete(n); }));
        }).then(function () { return self.clients.claim(); }));
    });

    // kunjungan pertama: berkas sudah termuat sebelum service worker aktif, jadi pwa.js mengirim daftarnya untuk disimpan
    self.addEventListener('message', function (e) {
        if (!e.data || !e.data.donatSimpan) { return; }
        e.waitUntil(Promise.all(e.data.donatSimpan.map(function (url, i) {
            var u = new URL(url);
            if (!dikenal(u)) { return null; }
            var k = kunci(url, i === 0);
            return ambil(k).then(function (res) { return simpan(k, res); }).catch(function () { });
        })));
    });

    self.addEventListener('fetch', function (e) {
        var req = e.request, u = new URL(req.url);
        if (req.method !== 'GET' || !dikenal(u) || req.headers.has('range')) { return; }
        var halaman = req.mode === 'navigate', k = kunci(req.url, halaman);
        // bila server tidak mengizinkan CORS, permintaan asli diteruskan: aplikasi tetap jalan online, hanya berkas itu tidak tersimpan
        var jaringan = halaman ? fetch(req) : ambil(req.url).catch(function () { return fetch(req); });
        var tersimpan = jaringan.then(function (res) { return simpan(k, res); }).catch(function () { });
        e.waitUntil(tersimpan);
        var cadangan = function () { return caches.open(CACHE).then(function (c) { return c.match(k); }); };
        e.respondWith(new Promise(function (selesai) {
            var sudah = false;
            var beri = function (r) { if (!sudah) { sudah = true; clearTimeout(jam); selesai(r); } };
            var jam = setTimeout(function () { cadangan().then(function (r) { if (r) { beri(r); } }); }, BATAS);
            jaringan.then(beri, function () {
                cadangan().then(function (r) { beri(r || (halaman ? luring() : Response.error())); });
            });
        }));
    });
}());
