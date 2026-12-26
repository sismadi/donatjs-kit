/* PWA bersama: membuat manifest dari appInfo dan mendaftarkan sw.js aplikasi. Muat dengan defer setelah config.js.
   appInfo.pwa (opsional): { "nama": "", "namaPendek": "", "warna": "#164391", "latar": "#ffffff",
     "ikon": { "192": "url", "512": "url", "maskable": "url" } }
   appInfo.pwa = false mematikan: service worker dilepas dan cache PWA aplikasi ini dihapus.
   Tanpa sw.js di folder aplikasi, manifest tetap terpasang tetapi aplikasi tidak bisa dibuka offline. */
(function () {
    var info = window.appInfo || {}, o = info.pwa;
    var kit = new URL('.', document.currentScript.src).href;
    var akar = new URL('.', location.href).href;

    if (o === false) {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistration('./').then(function (r) { if (r && r.scope === akar) { r.unregister(); } });
        }
        if (window.caches) {
            caches.keys().then(function (n) {
                n.forEach(function (x) { if (x.indexOf('donat-pwa|' + akar + '|') === 0) { caches.delete(x); } });
            });
        }
        return;
    }
    o = o || {};

    var meta = document.querySelector('meta[name="theme-color"]');
    var warna = o.warna || (meta && meta.content) || '#164391';
    if (meta) { meta.content = warna; }
    var ikon = o.ikon || {};
    var url = function (kunci, bawaan) { return new URL(ikon[kunci] || kit + 'pwa/icons/' + bawaan, location.href).href; };
    var nama = o.nama || info.nama || document.title;

    var manifest = {
        id: akar, start_url: akar, scope: akar,
        name: nama, short_name: o.namaPendek || nama,
        description: info.deskripsi || '',
        lang: document.documentElement.lang || 'id',
        display: 'standalone',
        theme_color: warna, background_color: o.latar || '#ffffff',
        icons: [
            { src: url('192', 'icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: url('512', 'icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: url('maskable', 'maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
    };
    var tautan = function (rel, href) {
        var l = document.querySelector('link[rel="' + rel + '"]') || document.head.appendChild(document.createElement('link'));
        l.rel = rel; l.href = href;
    };
    tautan('manifest', 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifest)));
    tautan('apple-touch-icon', url('192', 'icon-192.png'));

    if (!('serviceWorker' in navigator)) { return; }
    var daftar = function () {
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function () {
            return navigator.serviceWorker.ready;
        }).then(function (reg) {
            var berkas = performance.getEntriesByType('resource').map(function (r) { return r.name; });
            reg.active.postMessage({ donatSimpan: [location.href].concat(berkas) });
        }).catch(function (x) { console.warn('PWA: sw.js tidak terdaftar.', x.message); });
    };
    if (document.readyState === 'complete') { daftar(); } else { window.addEventListener('load', daftar); }
}());
