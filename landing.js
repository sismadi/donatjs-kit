/* Modul landing: satu instance lp.buat (app.js) dari appLanding (config.js) + tabel katalog di <aplikasi>.data.js.
   Aktif hanya bila appLanding ada. Rute: landing/landing/1 (juga dipasang sebagai beranda/beranda/1 bila modul beranda tidak dimuat).
   Memuat berkas ini juga menyalakan tampilan landing pada beranda.js (lp.aktif). */
(function() {
    lp.aktif = true;
    if (window.appLanding) {
        var L = window.landing = lp.buat(appLanding, 'landing');
        // rute awal kit (beranda/beranda/1) = landing, bila aplikasi tidak memuat modul beranda
        if (!window.beranda) { window.beranda = { controller: { beranda: L.controller.landing, view: L.controller.landing } }; }
    }
})();
