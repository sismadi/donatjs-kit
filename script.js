log=console.log.bind(window.console);
var kitVersi = '2026-12-30c'; // naikkan tiap kit diunggah; muncul di Console agar mudah memastikan versi kit yang termuat
log('donat', kitVersi);

url=function(id){
    if (window.auth && auth.sso && auth.sso.saring()) return; // SSO penerbit (appSso)
    var slug = window.location.search.replace("?", "").toLowerCase();
    if(!slug) slug = "beranda/beranda/1"; // Default route
    let [app, func, param] = slug.split("/");
    if (window.auth && auth.required && !auth.session() && app !== 'auth' && !(auth.bebas && auth.bebas(app, func))) { app = 'auth'; func = 'login'; param = '1'; }
    document.body.classList.toggle('auth-mode', app === 'auth');
    if (window.auth) auth.renderBox();
    
    try { if (window.auth && auth.izin && app !== 'auth' && auth.session() && !auth.izin(app, func)) {
        d.gebi('content').innerHTML = auth.ditolak(); ui.gambar();
    } else if(window[app] && window[app].controller[func]) {
        window[app].controller[func](param)
        ActiveMenu(app)
    } else {
        d.gebi('content').innerHTML = "404 Not Found";
    }
    } catch (e) {
        console.error("Routing Error:", e);
        // jangan tinggalkan halaman sebelumnya (mis. form Masuk) di layar: tampilkan galatnya
        var c = d.gebi('content');
        if (c) { c.innerHTML = '<p role="alert" style="padding:16px">Halaman gagal dimuat: ' + String(e && e.message || e).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '. Periksa config.js, lihat rincian di Console.</p>'; }
    }
    
};

navigate=function(path) {
    window.history.pushState({}, "", "?" + path);
    url();
}

async function ActiveMenu(targetMenu) {
    const currentActive = document.querySelector('#leftmenu li.active');
    if (currentActive) currentActive.classList.remove('active');
    const target = document.querySelector(`#leftmenu li[data-info="${targetMenu}"]`);
    if (target) target.classList.add('active');
}



window.onpopstate = () => url();
document.addEventListener('DOMContentLoaded', () => {
    // identitas aplikasi dari app.data.js (appInfo): judul tab, nama di sidebar, teks kaki sidebar
    if (window.appInfo) {
        document.title = appInfo.nama;
        var h = document.querySelector('#menu .sidebar-header p'), f = document.querySelector('#menu .sidebar-footer');
        if (h) { h.textContent = appInfo.nama; }
        if (f) { f.textContent = appInfo.organisasi + ' \u00b7 mode dataset'; }
    }
    url();
});
