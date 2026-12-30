/* Komponen bersama DonatJS Kit: ui.* (kartu, tabel, filter, slider, navbar, dll.) dan lp.buat (mesin landing, di akhir berkas). */
var ui = {
initial: function(name) {
var t = String(name || '?').split(' ').slice(0, 2).map(w => w.charAt(0)).join('').toUpperCase();
var bg = (getComputedStyle(document.body).getPropertyValue('--pColor') || '#427aa1').trim();
var svg = `<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150'><rect width='150' height='150' fill='${bg}'/><text x='50%' y='50%' dy='.35em' text-anchor='middle' font-size='56' font-family='sans-serif' fill='#fff'>${t}</text></svg>`;
return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
},

renderHeader: function(user) {
const ctas = user.cta || user.media || [];
return `
<div class="row shadow">
<div class="col-1-4">
${user.avatar ? `<div class="user-avatar">
<img id="avatar" class="img" style="max-width:150px;" src="${user.avatar}" alt="${user.name || user.nama}" onerror="this.onerror=null;this.src=ui.initial(this.alt)" ></div>
${user.media ? `<div class="user-avatar"><p>
${(user.media || []).map(item => `<img data-src="${item.icon}" alt="Donat">`).join('')}
</p></div>` : ''}` : `<img class="img" style="max-width:150px;" data-src="${user.avatar || user.icon}">`}
</div>

<div class="col-3-4">
<div class="artikel">
<h1>${user.name || user.nama}</h1>
<p><strong>${user.role || user.tagline}</strong></p>
<p>
${user.bio || user.deskripsi}</p>
${user.location ? `<small>${user.location} | ${user.email}</small>` : ''}
</div>
${user.cta ? `<div class="artikel">
${ctas.map(item => `<button ${item.onclick ? `onclick="${item.onclick}"` : ''}> <img data-src="${item.icon}" alt="Donat"> ${item.text}</button> `).join('')}
</div>` : ''}
</div>
</div>`;
},

// kartu angka (beranda, dashboard, profil): x = {nama, isi, icon, info, ikonTampil, ikonPos}; o = opsi ui.kartu
kartuAngka: function(x, o) {
return ui.kartu(x.icon, x.nama || x.title, '<span class="kpi-val">' + x.isi + '</span>' + (x.info ? '<small class="kpi-trend">' + x.info + '</small>' : ''),
Object.assign({ angka: true, latar: x.ikonTampil, kelas: x.ikonPos && x.ikonPos !== 'kb' ? 'ik-' + x.ikonPos : '' }, o));
},

renderKpi: function(items) {
return items.map(function(x) { return ui.kartuAngka(x, { kol: 'col-1-4' }); }).join('');
},

/* ===== satu pintu kartu =====
   Semua kartu dibuat ui.kartu. Bawaan: ikon latar tampil; kartu angka tanpa ikon latar (ikon kecilnya dari aksen.js).
   Kustom per aplikasi di config.js (cukup tulis kartu yang berbeda):
     var appKartu = { "*": {...semua kartu}, "angka": {...semua kartu angka}, "Judul kartu atau kunci": { latar, ikon, kecil } };
   latar = ikon latar tampil, ikon = nama ikon svg/, kecil = ikon kecil aksen tampil.
   Urutan (yang belakang menang): KARTU < "*" < "angka" < opsi pemanggil < judul/kunci. */
KARTU: { ikon: 'donat', latar: true, kecil: true },
aturKartu: function(ikon, judul, o) {
var c = window.appKartu || {}, b = window.appBeranda || {};
var teks = String(judul || '').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
var pemanggil = {};
if (ikon) { pemanggil.ikon = ikon; }
if (o.latar !== undefined && o.latar !== null) { pemanggil.latar = o.latar; }
if ((b.tanpaIkon || []).indexOf(teks) >= 0) { pemanggil.latar = false; }   // kunci lama appBeranda.tanpaIkon
return Object.assign({}, ui.KARTU, c['*'], o.angka && { latar: false }, o.angka && c.angka, pemanggil, c[o.kunci] || c[teks]);
},

/* kartu gaya DonatJS: .card.shadow berlatar ikon svg/.
   ikon = nama ikon svg/ (kosong = ikon bawaan); judul dan isi = html yang sudah aman (pakai ui.esc untuk teks dari data).
   o = { kunci: nama pengaturan di appKartu (bila judul berubah-ubah atau kosong), angka: true = kartu angka, latar: paksa ikon latar tampil/tidak,
         src: fungsi(nama ikon) -> isi data-src tanpa "?" (bawaan nama/150x150), kelas, gaya: isi atribut style (variabel CSS, mis. --ikonOpa),
         panel: true = kartu panel halaman (isi langsung di dalam kartu, tanpa judul, ikon latar, dan .artikel), tag = elemennya (bawaan div),
         aksen: warna garis atas kartu, klik: kode onclick (kartu jadi tautan), kol: kelas kolom pembungkus (mis. col-1-3) } */
kartu: function(ikon, judul, isi, o) {
o = o || {};
if (o.panel) { var t = o.tag || 'div'; var p = '<' + t + ' class="card shadow panel tetap' + (o.kelas ? ' ' + o.kelas : '') + '">' + isi + '</' + t + '>'; return o.kol ? '<div class="' + o.kol + '">' + p + '</div>' : p; }
var a = ui.aturKartu(ikon, judul, o), nm = String(a.ikon || '').replace('?', '').split('/')[0];
var gaya = (o.gaya || '') + (o.aksen ? '--aksen:' + o.aksen + ';' : '');
var kelas = (o.angka ? ' angka' : '') + (a.kecil ? '' : ' tanpa-kecil') + (o.kelas ? ' ' + o.kelas : '') + (o.aksen ? ' aksen' : '') + (o.klik ? ' lp-klik' : '');
var h = '<div class="card shadow' + kelas + '"' + (gaya ? ' style="' + gaya + '"' : '') +
(o.klik ? ' role="link" tabindex="0" onclick="' + o.klik + '"' : '') + '>' +
(a.latar && nm ? '<img data-src="?' + (o.src ? o.src(nm) : ui.esc(nm) + '/150x150') + '" alt="">' : '') + (judul ? '<strong>' + judul + '</strong>' : '') + '<div class="artikel">' + isi + '</div></div>';
return o.kol ? '<div class="' + o.kol + '">' + h + '</div>' : h;
},

// grid kartu: item = daftar html (hasil ui.kartu); kol = jumlah kolom di layar lebar (1-4), kosong = menyesuaikan lebar; satu kolom di ponsel
kisi: function(item, kol) {
return '<div class="kisi' + (kol ? ' kisi-' + Math.max(1, Math.min(4, kol | 0)) : '') + '">' + item.join('') + '</div>';
},

// true bila u aman dipakai sebagai alamat berkas atau gambar: https, http, atau jalur dari akar situs (menolak javascript: dan skema lain)
urlAman: function(u) { return /^(https?:\/\/\S+|\/(?!\/)\S*)$/i.test(String(u || '').trim()); },

// tombol unduh: berkas disimpan ke perangkat (atribut download); alamat tidak aman = tombol nonaktif
unduh: function(label, href) {
if (!ui.urlAman(href)) { return ui.btn(label, 'download', '', false); }
return ui.btn(label, 'download', 'ui.unduhKlik(this)', true, 'Info').replace('<button ', '<button data-href="' + ui.esc(href) + '" ');
},
unduhKlik: function(b) {
var a = document.createElement('a');
a.href = b.getAttribute('data-href'); a.setAttribute('download', ''); a.rel = 'noopener';
document.body.appendChild(a); a.click(); a.remove();
},

// atribut tema sudut dan kartu dari appBeranda.tema (nilainya dipakai landing.css), supaya halaman biasa mengikuti tema landing; kosong bila tema tidak diatur
temaAttr: function() {
var t = (window.appBeranda && appBeranda.tema) || {};
return ['sudut', 'kartu'].map(function(k) { return typeof t[k] === 'string' && /^[a-z]+$/.test(t[k]) ? ' data-' + k + '="' + t[k] + '"' : ''; }).join('');
},

// halaman standar: kepala (ui.head) + panel + subnav menu; satu pintu untuk lms dan halaman sejenisnya
halaman: function(judul, sub, isi) {
d.gebi('content').innerHTML = ui.panel(ui.head(ui.esc(judul), ui.esc(sub || '')), isi, window.menu ? menu.subnav() : '');
ui.tabsFit(); ui.gambar();
},

renderBars: function(items, satuan) {
const max = Math.max.apply(null, items.map(i => i.value)) || 1;
return `<div class="bars">` + items.map(i => `
<div class="bar-col" title="${i.label}: ${i.value} ${satuan || ''}">
<div class="bar-plot"><div class="bar ${i.value === max ? 'top' : ''}" style="height:calc((100% - 22px) * ${i.value / max})"><span class="bar-val">${i.value}</span></div></div>
<span class="bar-label">${i.label}</span>
</div>`).join('') + `</div>`;
},

renderLegend: function(items, colors) {
return `<ul class="legend">` + items.map((it, i) => `<li><i style="background:${colors[i]}"></i><span>${it.nama}</span><b>${it.isi}%</b></li>`).join('') + `</ul>`;
},

renderStats: function(items) {
return items.map(function(x) { return ui.kartu(x.icon, x.nama || x.title || x.name, x.isi || x.desc || '', { kol: 'col-1-4' }); }).join('');
},

renderTable: function(data) {
if (!data || data.length === 0) return "<p>Data tidak tersedia.</p>";
const headers = Object.keys(data[0]);
let html = `<table class="table"><thead><tr>`;
headers.forEach(h => html += `<th>${h.toUpperCase()}</th>`);
html += `</tr></thead><tbody>`;
data.forEach(row => {
html += `<tr>`;
headers.forEach(h => html += `<td>${row[h]}</td>`);
html += `</tr>`;
});
return html + `</tbody></table>`;
},

// Render Progress Bars
renderProgress: function(progressData, colors) {
return progressData.map((p, i) => `
<div class="progress-bar-linear"><p class="progress-bar-text"><span>${p.label}</span><span>${p.value} (${p.percent}%)</span></p>
<div class="progress-bar">
<span data-percent="${p.percent}" style="background:${colors[i]}; width:${p.percent}%;"> </span>
</div>
</div>`).join('');
},

/* ===== komponen daftar & drawer (tabel gaya Master) =====
   Dipakai halaman daftar: kuliah.js (Kelas Kuliah, Jadwal Perkuliahan) dan mkuliah.js (Mata Kuliah).
   Pola: ui.listPage -> toolbar (ui.sel / ui.search) -> ui.list (tabel #table + paging #paging) -> klik baris -> ui.drawer (ringkasan, tombol Edit -> form DonatJS). */
esc: function(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },

// render ikon <img data-src> yang baru disisipkan (satu pintu untuk semua halaman)
gambar: function() { if (typeof d.renderImage === 'function') { d.renderImage(); } },

// nama program studi: "S1 - Informatika"
prodi: function(p) { return p && p.nama ? p.jenjang + ' - ' + p.nama : ''; },

badge: function(t, c) { return '<span class="badge" style="white-space:nowrap;background:' + c + '">' + ui.esc(t) + '</span>'; },

// fungsi tombol menurut ikon -> atribut data-action (warna latar diatur di tambahan.css); selain yang terdaftar = Info
AKSI: { plus: 'Add', pen: 'Edit', prev: 'Back', trush: 'Delete' },

// aksi = fungsi tombol (menentukan warna di tambahan.css); kosong = menurut ikon
btn: function(label, icon, act, on, aksi) {
return '<button class="' + css.button + '" data-action="' + (aksi || ui.AKSI[icon] || 'Info') + '"' + (on ? ' onclick="' + act + '"' : ' disabled title="Belum tersedia" style="opacity:.45;cursor:not-allowed"') + '> <img data-src="?' + icon + '/32x32" alt="Donat"> ' + label + '</button>';
},

// tombol pilihan (chip): on = terpilih, extra = atribut tambahan (style/title)
chip: function(label, on, act, extra) {
return '<button class="' + css.button + (on ? ' aktif' : '') + '"' + (extra || '') + ' onclick="' + act + '">' + label + '</button>';
},

head: function(judul, sub) {
return '<div class="dash-head"><div><h2>' + judul + '</h2><small>' + sub + '</small></div>' + (window.notif ? notif.bell() : '') + (window.beranda && beranda.chip ? beranda.chip() : '') + '</div>';
},

// pilihan <option>; all = teks pilihan "semua" (nilainya allVal, default 0)
opt: function(arr, val, label, all, allVal) {
return (all ? '<option value="' + (allVal == null ? 0 : allVal) + '">' + all + '</option>' : '') +
arr.map(function(x) { return '<option value="' + ui.esc(x.id) + '"' + (x.id == val ? ' selected' : '') + '>' + ui.esc(label(x)) + '</option>'; }).join('');
},

// ubin pilihan: ikon dengan label di bawah, satu baris maksimal 6 kolom (keranjang dan filter katalog); items = [{t: teks, ikon, on, act}], judul = judul ubin lengkap (opsional)
ubin: function(label, items) {
return '<div style="flex:1 1 100%;min-width:0"><small style="opacity:.7">' + ui.esc(label) + '</small><div class="ubin" role="group" aria-label="' + ui.esc(label) + '" style="grid-template-columns:repeat(' + Math.min(items.length, 6) + ',minmax(0,1fr))">' +
items.map(function(x) {
return '<button type="button" class="ubin-i' + (x.on ? ' on' : '') + '" aria-pressed="' + !!x.on + '" title="' + ui.esc(x.judul || x.t) + '" onclick="' + x.act + '">' +
'<img data-src="?' + ui.esc(x.ikon) + '/32x32' + (x.on ? '/#fff' : '') + '" alt=""><span>' + ui.esc(x.t) + '</span></button>';
}).join('') + '</div></div>';
},

// baris alat tabel (daftar utama dan tabel anak): kotak cari, ikon Lainnya (ui.aksiTabel), ikon Tambah; cari = html dari ui.filter ringkas
barTabel: function(cari, id, opsi, tambah, label) {
return '<div class="bar-tabel">' + cari + ui.aksiTabel(id, Object.assign({}, opsi, { ikon: true })) +
ui.tombolIkon('plus', label || 'Tambah', tambah, { warna: 'var(--aksi-add)' }) + '</div>';
},

// fn = nama fungsi controller (k, v); k = kunci filter
// attr (opsional) = atribut tambahan pada <select>, mis. 'id="x" disabled'
sel: function(fn, k, html, min, attr) {
return '<select ' + (attr ? attr + ' ' : '') + 'class="input" style="flex:1;min-width:' + (min || 160) + 'px" onchange="' + fn + '(\'' + k + '\',this.value)">' + html + '</select>';
},

/* tombol ikon bulat dengan badge opsional, sama dengan lonceng notifikasi (.nf-bell + .nf-badge di style.css).
   ikon = nama ikon svg/, label = judul dan aria-label, act = isi onclick,
   o = {n: angka badge (tanpa n = tanpa badge; 0 = badge tersembunyi), attr: atribut tambahan, warna: warna ikon seperti data-src svg.js, mis. 'var(--aksi-add)' = hijau tombol Tambah; kosong = warna tema}. */
tombolIkon: function(ikon, label, act, o) {
o = o || {};
return '<button type="button" class="nf-bell"' + (o.attr ? ' ' + o.attr : '') + ' title="' + label + '" aria-label="' + label + '" onclick="' + act + '"><img data-src="?' + ikon + '/32x32' + (o.warna ? '/' + o.warna : '') + '" alt="">' +
(o.n == null ? '' : '<span class="nf-badge"' + (o.n ? '' : ' hidden') + '>' + o.n + '</span>') + '</button>';
},

// kolom cari + baris per halaman; l = {q, rpp, page}
search: function(fn, l, ph) {
return '<input class="input" style="flex:2;min-width:0" type="text" placeholder="' + ph + '" value="' + ui.esc(l.q) + '" onkeyup="' + fn + '(\'q\',this.value)">' +
(l.rpp ? '<select class="input" onchange="' + fn + '(\'rpp\',this.value)">' + [5, 10, 50].map(function(n) { return '<option' + (n == l.rpp ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' : '');
},

/* filter toolbar bersama, dikendalikan konfigurasi per modul (defs); dipakai bersama ui.listPage.
   o = { fn: nama fungsi controller (k, v) penerima perubahan (pasangkan dengan ui.filterSet), st: state filter modul, l: state daftar {q, rpp, page},
         rows: fungsi -> semua baris SEBELUM difilter, kolom: [kunci baris yang dicari], cari: {fn: fungsi kset, ph: placeholder},
         defs: [{k: kunci di st, label: judul di atas pilihan, all: teks "semua", nilai: fungsi(row) -> nilai yang dibandingkan,
                 opsi: fungsi -> [{id, nama}] (kosong = nilai unik dari baris), nama: fungsi(x) -> teks opsi (bawaan x.nama atau x.id),
                 angka: true bila nilai angka (kosong = 0), tipe: 'sel' (bawaan) | 'chip', min: lebar minimum}] }
   Hitungan di tiap opsi = jumlah baris bila opsi itu dipilih (filter lain dan pencarian tetap berlaku). Di bawahnya: "Menampilkan n dari N data", chip filter aktif, Reset.
   Panggilan pertama mengembalikan html; filter(o, true) menyegarkan pilihan dan info yang sudah ada di halaman (panggil dari draw modul).
   o.ringkas = true (bersama drawer): kotak cari saja, tanpa label "Pencarian" dan tanpa baris sendiri, melebar mengisi sisa baris supaya sebaris dengan ikon aksi (ui.aksiTabel ikon, ui.tombolIkon).
   o.drawer = true: di halaman hanya pencarian; info (Menampilkan n dari N, chip aktif, Reset), pilihan filter, dan baris per halaman ada di drawer, isinya dari filter(o, 'panel') (dibuka lewat menu Lainnya, lihat ui.aksiTabel).
   Tanpa o.defs: bentuk lama o = {fn, st, sel: [{k, arr, label, all, allVal, min}], chip: {k, semua, n, items}}. Contoh: mkuliah.js. */
filter: function(o, isi) {
var nm = function(x) { return x.nama || x.id; };
if (!o.defs) {
var sel0 = (o.sel || []).map(function(s) {
return ui.sel(o.fn, s.k, ui.opt(s.arr, o.st[s.k], s.label || nm, s.all, s.allVal == null ? '' : s.allVal), s.min);
}).join('');
var c0 = o.chip, chip0 = '';
if (c0) {
var tombol0 = function(id, teks, n) {
return ui.chip(ui.esc(teks) + (n == null ? '' : ' (' + n + ')'), o.st[c0.k] === id, o.fn + "('" + c0.k + "','" + id + "')");
};
chip0 = (c0.semua ? tombol0('', c0.semua, c0.n) : '') + (c0.items || []).map(function(i) { return tombol0(i.id, i.nama, i.n); }).join('');
}
return sel0 + chip0;
}
var st = o.st, l = o.l, defs = o.defs, rows = o.rows(), aktif = [], e = ui.esc;
var label = function(t) { return '<small style="opacity:.7">' + e(t) + '</small>'; };
var sel = defs.map(function(f) {
var base = ui.filterRows(rows, defs, st, l.q, o.kolom, f.k), seen = {}, lab = f.nama || nm, on = ui.filterAktif(st[f.k]);
var arr = f.opsi ? f.opsi() : rows.map(function(r) { return f.nilai(r); }).filter(function(v) {
if (v === '' || v == null || seen[v]) { return false; }
seen[v] = 1; return true;
}).sort(function(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }).map(function(v) { return { id: v }; });
var opts = arr.map(function(x) {
return { id: x.id, teks: lab(x), n: base.filter(function(r) { return f.nilai(r) == x.id; }).length };
});
if (on) {
var hit = opts.filter(function(x) { return x.id == st[f.k]; })[0];
aktif.push({ k: f.k, t: f.label + ': ' + (hit ? hit.teks : st[f.k]) });
}
if (f.tipe === 'chip') {
var tombol = function(id, teks, n, pilih) {
return ui.chip(e(teks) + ' (' + n + ')', pilih, o.fn + "('" + f.k + "','" + e(id) + "')");
};
return '<div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + label(f.label) +
tombol(f.angka ? 0 : '', f.all || 'Semua', base.length, !on) +
opts.map(function(x) { return tombol(x.id, x.teks, x.n, on && x.id == st[f.k]); }).join('') + '</div>';
}
return '<label style="flex:1;min-width:' + (f.min || 160) + 'px;display:flex;flex-direction:column;gap:2px">' + label(f.label) +
ui.sel(o.fn, f.k, ui.opt(opts.map(function(x) { return { id: x.id, t: x.teks + ' (' + x.n + ')' }; }), st[f.k], function(x) { return x.t; },
(f.all || 'Semua') + ' (' + base.length + ')', f.angka ? 0 : ''), f.min) + '</label>';
}).join('');
var cocok = ui.filterRows(rows, defs, st, l.q, o.kolom).length;
if (l.q) { aktif.push({ k: 'q', t: 'Cari: "' + l.q + '"' }); }
var info = '<span>Menampilkan <b>' + cocok + '</b> dari <b>' + rows.length + '</b> data</span>' +
aktif.map(function(a) { return ui.chip(e(a.t) + ' <img data-src="?x/12x12/#fff" alt="">', true, o.fn + "('" + a.k + "','')", ' title="Hapus filter ini"'); }).join('') +
(aktif.length ? ui.chip('Reset', false, o.fn + "('*','')", ' title="Hapus semua filter dan pencarian"') : '');
if (isi === 'panel') {   // isi drawer Filter (o.drawer): pilihan filter + baris per halaman + Reset/Selesai
var rpp = [5, 10, 50].indexOf(l.rpp) < 0 ? [l.rpp, 5, 10, 50].sort(function(a, b) { return a - b; }) : [5, 10, 50];
return '<div><div class="filter-panel"><div id="filter-info" style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + info + '</div>' +
'<div id="filter-sel" style="display:contents">' + sel + '</div>' +
'<label>' + label('Baris per halaman') + '<select class="input" onchange="' + o.cari.fn + '(\'rpp\',this.value)">' + rpp.map(function(n) { return '<option' + (n == l.rpp ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
'</div>' + ui.barBawah(ui.btn('Selesai', 'check', 'd.closePanel()', true, 'Add')) + '</div>';
}
if (isi) {
var fs = d.gebi('filter-sel'); if (fs) { fs.innerHTML = sel; }   // drawer Filter bisa sedang tertutup
var fi = d.gebi('filter-info'); if (fi) { fi.innerHTML = info; }
var inp = d.qs('#filter-cari input');
if (inp && inp.value !== l.q) { inp.value = l.q; }
return '';
}
if (o.drawer && o.ringkas) {
return '<div id="filter-cari" style="flex:1 1 0;min-width:0;display:flex;gap:8px">' + ui.search(o.cari.fn, { q: l.q }, o.cari.ph).replace('<input ', '<input aria-label="' + e(o.cari.ph) + '" ') + '</div>';
}
if (o.drawer) {   // info, pilihan filter, dan baris per halaman pindah ke drawer (isi = 'panel'); di halaman tinggal pencarian
return '<div id="filter-cari" style="flex:1 1 100%;display:flex;flex-direction:column;gap:2px">' + label('Pencarian') +
'<div style="display:flex;gap:8px">' + ui.search(o.cari.fn, { q: l.q }, o.cari.ph) + '</div></div>';   // info, chip aktif, dan Reset ada di drawer
}
return '<div id="filter-sel" style="display:contents">' + sel + '</div>' +
'<div id="filter-cari" style="flex:2 1 min(240px,100%);display:flex;flex-direction:column;gap:2px">' + label('Pencarian') +
'<div style="display:flex;gap:8px">' + ui.search(o.cari.fn, l, o.cari.ph) + '</div></div>' +
'<div id="filter-info" style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + info + '</div>';
},

/* ===== bagian drawer Filter yang dipakai bersama (laporan.js, dan modul lain yang butuh periode) =====
   ui.periode.pilihan = [[kode, teks]]; ui.periode.rentang(kode) = [dari, sampai] (YYYY-MM-DD), kosong = tanpa batas ('semua', 'rentang').
   ui.filterField(label, html, min) = satu kontrol dengan label kecil di atas (pola ui.filter 'panel').
   ui.filterChip(label, [{t, on, act}]) = baris chip pilihan berlabel (pola chip di ui.filter); t = teks (sudah di-escape).
   ui.filterPanel(isi, o) = kerangka drawer: tombol Selesai (+ Atur ulang bila o.reset) lalu .filter-panel berisi isi; o = {id, reset: 'fn()'}.
   ui.filterTanggal(o) = Periode + Dari + Sampai; o = {fn: nama fungsi (k, v) dengan k per | dari | sampai, per, dari, sampai, off: true = nonaktif, id: awalan id elemen (id + 'per' | 'dari' | 'sampai')}. */
periode: {
pilihan: [['semua', 'Semua periode'], ['hari', 'Hari ini'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['bulan', 'Bulan ini'], ['bulanlalu', 'Bulan lalu'],
['kuartal', 'Kuartal ini'], ['tahun', 'Tahun ini'], ['tahunlalu', 'Tahun lalu'], ['rentang', 'Rentang tanggal']],
rentang: function(p) {
var n = new Date(), y = n.getFullYear(), m = n.getMonth(), h = n.getDate(), q = Math.floor(m / 3) * 3;
var p2 = function(v) { return (v < 10 ? '0' : '') + v; };
var t = function(a, b, c) { var x = new Date(a, b, c); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); };
switch (p) {
case 'hari': return [t(y, m, h), t(y, m, h)];
case '7': return [t(y, m, h - 6), t(y, m, h)];
case '30': return [t(y, m, h - 29), t(y, m, h)];
case 'bulan': return [t(y, m, 1), t(y, m + 1, 0)];
case 'bulanlalu': return [t(y, m - 1, 1), t(y, m, 0)];
case 'kuartal': return [t(y, q, 1), t(y, q + 3, 0)];
case 'tahun': return [t(y, 0, 1), t(y, 11, 31)];
case 'tahunlalu': return [t(y - 1, 0, 1), t(y - 1, 11, 31)];
}
return ['', ''];
}
},
filterField: function(label, html, min) {
return '<label style="flex:1;min-width:' + (min || 150) + 'px;display:flex;flex-direction:column;gap:2px"><small style="opacity:.7">' + label + '</small>' + html + '</label>';
},
filterChip: function(label, items) {
return '<div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><small style="opacity:.7">' + label + '</small>' +
items.map(function(x) { return ui.chip(x.t, x.on, x.act); }).join('') + '</div>';
},
filterPanel: function(isi, o) {
o = o || {};
return '<div' + (o.id ? ' id="' + o.id + '"' : '') + '><div class="filter-panel">' + isi + '</div>' + ui.barBawah(ui.btn('Selesai', 'check', 'd.closePanel()', true, 'Add') +
(o.reset ? ui.btn('Atur ulang', 'x', o.reset, true, 'Cancel') : '')) + '</div>';
},
filterTanggal: function(o) {
var off = o.off ? ' disabled' : '', id = o.id || 'flt-';
var pil = ui.opt(ui.periode.pilihan.map(function(x) { return { id: x[0], t: x[1] }; }), o.per, function(x) { return x.t; });
var tg = function(k, v) { return '<input id="' + id + k + '" type="date" class="input"' + off + ' value="' + ui.esc(v) + '" onchange="' + o.fn + '(\'' + k + '\',this.value)">'; };
return ui.filterField('Periode', ui.sel(o.fn, 'per', pil, null, 'id="' + id + 'per"' + off)) + ui.filterField('Dari', tg('dari', o.dari)) + ui.filterField('Sampai', tg('sampai', o.sampai));
},

// true bila nilai filter v sedang dipakai (bukan kosong / 0)
filterAktif: function(v) { return v !== '' && v !== 0 && v != null; },

// baris yang lolos defs (lihat ui.filter) + pencarian q pada kolom (daftar kunci); skip = kunci filter yang dilewati (untuk menghitung opsinya)
filterRows: function(rows, defs, st, q, kolom, skip) {
q = String(q || '').toLowerCase();
return rows.filter(function(r) {
for (var i = 0; i < defs.length; i++) {
var f = defs[i];
if (f.k !== skip && ui.filterAktif(st[f.k]) && f.nilai(r) != st[f.k]) { return false; }
}
return !q || !kolom || kolom.map(function(c) { return r[c]; }).join(' ').toLowerCase().indexOf(q) >= 0;
});
},

/* terapkan satu perubahan filter ke st; halaman daftar l kembali ke 1 (l kosong = tidak ada).
   angka = daftar kunci angka (bentuk lama) atau defs dari ui.filter (angka dibaca dari def.angka).
   k = 'q' mengubah pencarian l.q; k = '*' mengosongkan semua defs dan pencarian. */
filterSet: function(st, l, k, v, angka) {
var a = angka || [], def = a.filter(function(x) { return x && x.k === k; })[0];
if (k === '*') {
a.forEach(function(x) { if (x && x.k) { st[x.k] = x.angka ? 0 : ''; } });
if (l) { l.q = ''; }
} else if (k === 'q') {
if (l) { l.q = v; }
} else {
st[k] = (a.indexOf(k) >= 0 || (def && def.angka)) ? Number(v) : v;
}
if (l) { l.page = 1; }
},

// ubah state daftar dari toolbar: q = teks, selain itu angka; halaman kembali ke 1
query: function(l, k, v) { l[k] = (k === 'q') ? v : Number(v); l.page = 1; },

// pembungkus halaman aplikasi: satu pintu .dash beserta atribut tema, agar sudut dan gaya kartu sama di semua halaman
dash: function(isi) { return '<div class="dash"' + ui.temaAttr() + '>' + isi + '</div>'; },

// kerangka kartu halaman: judul (ui.head) + satu kartu isi; nav (opsional, ui.subnav) = menu di sisi kiri isi (halaman detail)
panel: function(head, body, nav) {
if (nav) { return ui.dash(head + '<div class="dt-layout">' + ui.kartu('', '', nav, { panel: true, tag: 'aside', kelas: 'dt-nav' }) + ui.kartu('', '', body, { panel: true, kelas: 'dt-main' }) + '</div>'); }
return ui.dash(head + '<div class="row">' + ui.kartu('', '', body, { panel: true, kol: 'col-1-1' }) + '</div>');
},

// tabs isi halaman detail (antar tabel anak): items = [{t: teks, n: jumlah baris, on: aktif, go: rute navigate}]; gulir mendatar bila sempit
tabBar: function(items) {
return '<div class="tabbar" role="tablist">' + items.map(function(i) {
return '<button type="button" role="tab" class="' + (i.on ? 'aktif' : '') + '" aria-selected="' + (i.on ? 'true' : 'false') + '" onclick="navigate(\'' + i.go + '\')">' + ui.esc(i.t) + (i.n == null ? '' : ' <span class="n">' + i.n + '</span>') + '</button>';
}).join('') + '</div>';
},

// menu samping halaman detail: items = [{t: teks, go: rute navigate, on: aktif, dim: belum tersedia}]
subnav: function(items) {
return '<ul class="dt-menu">' + items.map(function(i) {
return '<li class="' + (i.on ? 'active' : '') + (i.dim ? ' belum' : '') + '" onclick="navigate(\'' + i.go + '\')">' + ui.esc(i.t) + '</li>';
}).join('') + '</ul>';
},

// kerangka halaman daftar (id #table dan #paging sama dengan Master, sehingga gaya hover/terpilih ikut berlaku)
listPage: function(head, bar, nav) {
return ui.panel(head, '<div style="display:flex;flex-wrap:wrap;gap:8px">' + bar + '</div>' +
'<div id="table" class="gTable"></div><div id="paging" class="gpaging" style="margin-top:10px"></div>', nav);
},

// cols = [{t: judul, k: kunci | v: fungsi(row) -> html, s: style}]; baris diklik -> click(id) (click kosong = baris tidak bisa diklik)
table: function(cols, rows, click) {
if (!rows.length) { return '<p>Data tidak ditemukan.</p>'; }
return '<table class="table"><thead><tr>' + cols.map(function(c) { return '<th scope="col">' + c.t + '</th>'; }).join('') + '</tr></thead><tbody>' +
rows.map(function(r) {
return '<tr data-id="' + r.id + '"' + (click ? ' onclick="' + click + '(' + r.id + ')"' : '') + '>' + cols.map(function(c) {
return '<td data-title="' + c.t + '"' + (c.s ? ' style="' + c.s + '"' : '') + '>' + (c.v ? c.v(r) : ui.esc(r[c.k])) + '</td>';
}).join('') + '</tr>';
}).join('') + '</tbody></table>';
},

paging: function(id, page, np, n, rpp, fn) {
var p = page === 1 ? 'hide' : 'show', x = page === np ? 'hide' : 'show';
if (n < rpp) { p = 'hide'; x = 'hide'; }
d.gebi(id).innerHTML = '<div class="gPaging">' +
'<button class="button ' + p + '" onclick="' + fn + '(' + (page - 1) + ')"><img data-src="?prev/32x32"> Prev </button>' +
'<button class="button ' + x + '" onclick="' + fn + '(' + (page + 1) + ')"> <img data-src="?next/32x32"> Next </button>' +
'<span>page: ' + page + '/' + np + ' data:' + n + ' row(s) </span></div>';
},

// gambar tabel + paging dari o = {rows (sudah difilter), l ({rpp, page}), cols, click, go (fungsi halaman)}
list: function(o) {
var np = Math.max(1, Math.ceil(o.rows.length / o.l.rpp));
if (o.l.page > np) { o.l.page = np; }
d.gebi('table').innerHTML = ui.table(o.cols, o.rows.slice((o.l.page - 1) * o.l.rpp, o.l.page * o.l.rpp), o.click);
ui.paging('paging', o.l.page, np, o.rows.length, o.l.rpp, o.go);
ui.gambar();
},

// bar tombol sticky di dasar drawer (pola .kt-bar keranjang di katalog.js; gaya di style.css)
barBawah: function(tombol) { return '<div class="aksi-bar bar-bawah">' + tombol + '</div>'; },

// tabel ringkasan di drawer: pairs = [[label, html], ...]
detail: function(pairs) {
return '<table class="table ringkas"><tbody>' + pairs.map(function(p) { return '<tr><th>' + p[0] + '</th><td>' + p[1] + '</td></tr>'; }).join('') + '</tbody></table>';
},

// tandai baris terpilih (dibersihkan d.controller.unselect saat drawer ditutup)
pick: function(id) {
d.controller.unselect();
var r = d.qs('.table tr[data-id="' + id + '"]'); if (r) { r.classList.add('selected'); }
},

/* drawer data: mode ringkasan (default) atau form DonatJS.
   o = {judul, tb (tabel dataset), modul, row, mode, ringkas (html), aksi (html tombol), back/edit/hapus (aksi onclick; hapus kosong = tanpa tombol Delete; back kosong di mode form = tanpa tombol kembali), kembali (label tombol back, default Ringkasan), lanjut (kolom teknis)} */
drawer: function(o) {
d.service.init();
modul = o.modul;
d.service.param.t = o.tb;
d.model.edit.input.tipe = dataset[o.tb].tipe;
d.model.edit.input.data = o.row;
ui.pick(o.row.id);
if (o.mode === 'form') {
d.sidePanel(o.judul, (o.back ? '<div class="aksi-bar">' + ui.btn(o.kembali || 'Ringkasan', 'prev', o.back, true) + '</div>' : '') + d.view.edit(d.model.edit));
if (o.lanjut) { ui.lanjut(o.lanjut, 'Lanjutan'); }
if (o.hapus) { ui.hapus(o.hapus); }
} else {
d.sidePanel(o.judul, o.ringkas + ui.barBawah((o.aksi || '') + ui.btn('Edit', 'pen', o.edit, true)));
}
ui.gambar();
},

// bungkus kolom teknis form (yang sudah dirender DonatJS) ke <details> tertutup; kolom tetap di dalam <form> sehingga ikut tersimpan
lanjut: function(ids, label) {
var f = d.gebi('form'); if (!f) { return; }
var box = document.createElement('details'), n = 0; box.className = 'lanjut';
ids.forEach(function(i) { var el = f.querySelector('[name="' + i + '"]'), w = el && el.closest('.col-1-1'); if (w) { box.appendChild(w); n++; } });
if (!n) { return; }
var sm = document.createElement('summary'); sm.textContent = label + ' (' + n + ' kolom)'; box.insertBefore(sm, box.firstChild);
f.appendChild(box);
},

// tombol Delete pada baris tombol bawaan form (Cancel, Update)
hapus: function(act) {
var bs = document.querySelectorAll('#panel-body [data-action="Update"]'), g = bs.length ? bs[bs.length - 1].parentNode : document.querySelector('#panel-body .gButton[class*="kanan"]');
if (!g) { return; }
g.insertAdjacentHTML('beforeend', ui.btn('Delete', 'x', act, true, 'Delete'));
},

// konfirmasi lalu hapus 1 baris dataset: after = fungsi penyegar halaman
hapusRow: function(tb, id, judul, pesan, after) {
ui.konfirmasi(judul, pesan, function() {
d.model.id = String(id);
d.service.param.mod = 'delete';
d.service.param.t = tb;
d.service.get(function() { d.closePanel(); d.info('Terhapus'); after(); });
});
},

// modal konfirmasi (kelas .depan/.modal/.modalbar bawaan DonatJS), pengganti confirm() browser
konfirmasi: function(judul, pesan, ya, label) {
ui.tutupKonfirmasi();
var o = document.createElement('div');
o.id = 'konfirmasi'; o.className = 'depan konfirm'; ui._ya = ya;
o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><div class="row modalbar"><span class="kiri">' + ui.esc(judul) + '</span>' +
'<button class="merah" title="Tutup" onclick="ui.tutupKonfirmasi()">x</button></div>' +
'<div class="row modalcontent"><div class="info">' + pesan + '</div>' +
'<div class="gButton kanan">' +
ui.btn('Cancel', 'x', 'ui.tutupKonfirmasi()', true, 'Cancel') + ui.btn(label || 'Delete', 'check', 'ui.yaKonfirmasi()', true, label ? 'Add' : 'Delete') + '</div></div></div>';
o.onclick = function(ev) { if (ev.target === o) { ui.tutupKonfirmasi(); } };
document.body.appendChild(o);
ui.gambar();
var b = o.querySelector('[data-action="Cancel"]'); if (b) { b.focus(); }
},
tutupKonfirmasi: function() { var o = document.getElementById('konfirmasi'); if (o) { o.remove(); } ui._ya = null; },
yaKonfirmasi: function() { var f = ui._ya; ui.tutupKonfirmasi(); if (f) { f(); } }

};

document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { ui.tutupKonfirmasi(); } });

/* ===== komponen berbasis dataset (dipakai crud.js, laporan.js, beranda.js, hitung.js) =====
   Semua dibaca dari dataset[tb].tipe: tipe rp, date, ref, option diformat otomatis, sehingga tabel atau kolom baru tidak perlu kode baru. */
ui.data = function(tb) { d.service.init(); if (!dataset[tb]) { throw new Error('Tabel "' + tb + '" tidak ada di dataset (cek *.data.js, atau hapus localStorage aplikasi lalu naikkan datasetVersi)'); } return dataset[tb]; };
ui.baris = function(tb) { return ui.data(tb).data; };
ui.rec = function(tb, id) { return ui.baris(tb).find(function(r) { return r.id == id; }); };
ui.tipe = function(tb, k) { return ui.data(tb).tipe.find(function(t) { return t.id === k; }) || {}; };

ui.uang = function(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); };
ui.tgl = function(s) { var p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : (s || ''); };
// judul kolom dari kunci: kategori_id -> Kategori
ui.judul = function(k) { k = String(k).replace(/_id$/, '').replace(/_/g, ' '); return k.charAt(0).toUpperCase() + k.slice(1); };
// teks satu baris untuk pilihan dan ringkasan: "kode/nomor - nama"
ui.label = function(r) { return r ? [r.kode || r.nomor, r.nama].filter(Boolean).join(' - ') : ''; };
ui.warna = function(v) {
    var m = Object.assign({ Draft: '#8a8f98', Nonaktif: '#8a8f98', Diajukan: '#e0a100', Rusak: '#d64545' }, window.appInfo && appInfo.warna);
    return m[v] || (/^(Aktif|Final|Selesai|Baik)$/.test(v) ? '#2e9e5b' : '#2b9fc9');
};

// tampilan satu nilai menurut tipe kolom (html aman)
ui.nilai = function(tb, k, v) {
    var t = ui.tipe(tb, k);
    if (t.nama === 'rp') { return ui.uang(v); }
    if (t.nama === 'date') { return ui.esc(ui.tgl(v)); }
    if (t.nama === 'ref') { return ui.esc(ui.label(ui.rec(t.arr, v))); }
    if (t.nama === 'option' && /^(status|kondisi|hasil)$/.test(k) && v) { return ui.badge(v, ui.warna(v)); }
    return ui.esc(v);
};
// baris + teks kunci asing (kolom_t) agar bisa dicari
ui.baris2 = function(tb, r) {
    var o = Object.assign({}, r);
    ui.data(tb).tipe.forEach(function(t) { if (t.nama === 'ref') { o[t.id + '_t'] = ui.label(ui.rec(t.arr, r[t.id])); } });
    return o;
};
// kolom ref di tabel tb yang menunjuk tabel induk (untuk rincian anak)
ui.fk = function(tb, induk) { var t = ui.data(tb).tipe.find(function(x) { return x.nama === 'ref' && x.arr === induk; }); return t ? t.id : ''; };

// ---- bawaan dari dataset (tanpa konfigurasi) ----
// kolom tabel inti: semua kolom tampil, dibatasi maks (kolom status tetap ikut); kecuali = kunci yang dibuang
ui.kolomDasar = function(tb, maks, kecuali) {
    var ks = ui.data(tb).tipe.filter(function(t) { return t.nama !== 'hidden' && t.nama !== 'textarea' && !t.auto && (kecuali || []).indexOf(t.id) < 0; }).map(function(t) { return t.id; });
    return ks.length > maks ? ks.slice(0, maks - 1).concat(ks.indexOf('status') >= 0 ? ['status'] : [ks[maks - 1]]) : ks;
};
// filter: kolom option dan ref, dibatasi maks
ui.filterDasar = function(tb, maks) {
    return ui.data(tb).tipe.filter(function(t) { return t.nama === 'option' || t.nama === 'ref'; }).map(function(t) { return t.id; }).slice(0, maks);
};
// kolom option (bukan status) dengan pilihan sedikit tampil sebagai chip berhitung di toolbar
ui.kunciChip = function(tb, keys) {
    return keys.filter(function(k) { var t = ui.tipe(tb, k); return t.nama === 'option' && k !== 'status' && String(t.arr).split(',').length <= 6; })[0] || '';
};
// pencarian: kolom text dan teks kunci asing
ui.cariDasar = function(tb) {
    return ui.data(tb).tipe.filter(function(t) { return t.nama === 'text' || t.nama === 'ref'; }).map(function(t) { return t.nama === 'ref' ? t.id + '_t' : t.id; });
};

// kolom ui.table/ui.list; kunci '#nama' = kolom hitung dari hit (lihat hitung.js)
ui.kolom = function(tb, keys, hit) {
    return keys.map(function(k) {
        if (k.charAt(0) === '#') { var h = hit && hit[k.slice(1)]; if (!h) { throw new Error('Kolom hitung "' + k + '" untuk tabel "' + tb + '" tidak ada di appHitung (config.js), atau hitung.js lama/ter-cache'); } return { t: h.t, s: h.s, v: h.f }; }
        return { t: ui.judul(k), s: ui.tipe(tb, k).nama === 'rp' ? 'text-align:right' : '', v: function(r) { return ui.nilai(tb, k, r[k]); } };
    });
};
// definisi ui.filter dari kunci kolom (ref = pilihan dari tabel induk)
ui.filterDefs = function(tb, keys, chip) {
    return keys.map(function(k) {
        var t = ui.tipe(tb, k), ref = t.nama === 'ref';
        return { k: k, label: ui.judul(k), all: 'Semua ' + ui.judul(k), angka: ref, tipe: k === chip ? 'chip' : 'sel',
            opsi: ref ? function() { return ui.baris(t.arr).map(function(r) { return { id: r.id, nama: ui.label(r) }; }); } : null,
            nilai: function(r) { return r[k]; } };
    });
};
// baris kosong untuk form tambah
ui.kosong = function(tb) { var o = {}; ui.data(tb).tipe.forEach(function(t) { o[t.id] = ''; }); return o; };
// form tambah DonatJS (panel samping); mod = nama modul untuk d.url(modul) setelah simpan
ui.form = function(mod, tb, row, judul) {
    d.service.init(); modul = mod; d.service.param.t = tb;
    d.model.add.input.tipe = dataset[tb].tipe; d.model.add.input.data = row;
    d.sidePanel(judul, d.view.edit(d.model.add)); ui.gambar();
};
// ubah satu baris lewat d.service (mengikuti mode offline atau API host)
ui.ubah = function(tb, row, ubahan, after) {
    d.service.req({ t: tb, mod: 'update', id: row.id, data: Object.assign({}, row, ubahan) }, function() { after(); });
};
// halaman laporan: tabel baca-saja + Ekspor CSV dan Cetak (ui.aksiTabel) + menu kiri grup (menu.subnav); cols = [[judul, kunci, rataKanan]], rows = [{kunci: teks}], bar = html chip pilihan (opsional)
ui.laporan = function(judul, sub, cols, rows, bar) {
    var c = cols.map(function(x) { return { t: x[0], k: x[1], s: x[2] ? 'text-align:right' : '' }; });
    rows.forEach(function(r, i) { r.id = i + 1; });
    d.gebi('content').innerHTML = ui.panel(ui.head(judul, sub), '<div class="aksi-bar">' + (bar || '') + ui.aksiTabel('laporan', { judul: judul, cols: c, rows: function() { return rows; } }) + '</div><div class="gTable">' + ui.table(c, rows) + '</div>', window.menu ? menu.subnav() : '');
    ui.tabsFit(); ui.gambar();
};

/* ===== menu tabel seragam: Ekspor CSV, Impor CSV, Cetak =====
   Satu pintu untuk semua tabel (daftar crud.js, tab tabel anak, ui.laporan): ui.aksiTabel(id, o) mengembalikan satu tombol Lainnya (menu: Ekspor, Impor, Cetak) dan mendaftarkan o di ui.tbl[id].
   o = { judul: nama berkas dan judul, tb: tabel dataset (kosong = tabel baca-saja seperti laporan: tanpa Impor), rows: fungsi -> baris terfilter (semua halaman),
         cols: kolom ui.table (untuk Cetak; laporan: juga untuk Ekspor), tetap: {kolom: nilai} kunci asing induk (tab anak),
         sesudah: fungsi penyegar halaman (setelah Impor),
         filter: fungsi pembuka drawer Filter (kosong = menu tanpa item Filter), nFilter: fungsi -> jumlah filter aktif (ditampilkan di item Filter),
         ikon: true = tombol berupa ikon saja (tanpa teks "Lainnya"; badge = jumlah filter aktif bila ada), menu: daftar item yang tampil dari ['filter', 'ekspor', 'impor', 'cetak'] (bawaan: semua).
   Ekspor = semua kolom dataset[tb].tipe (id ikut agar bisa diimpor kembali sebagai pembaruan), mengikuti filter dan pencarian; daftar kosong = templat impor.
   Impor = tinjau dulu (baris baru, diperbarui, galat) lalu simpan lewat d.service.req; baris dengan id yang ada diperbarui, selain itu ditambahkan.
   CSV: pemisah ui.csv.PEMISAH (Excel lokal Indonesia memakai titik koma; impor mengenali koma, titik koma, dan tab), UTF-8 + BOM. */
ui.tbl = {};
// Tampil sebagai satu tombol "Lainnya": popover di bawah tombol (desktop) atau bottom sheet (layar <= 700 px); isi menu dibangun saat dibuka (ui.menuAksi)
ui.aksiTabel = function(id, o) {
    ui.tbl[id] = o;
    var aksi = "ui.menuAksi(this,'" + id + "')";
    if (o.ikon) { return ui.tombolIkon('kebab', 'Lainnya', aksi, { n: o.nFilter ? o.nFilter() : null, attr: 'aria-haspopup="menu" aria-expanded="false"' }); }
    return ui.btn('Lainnya', 'kebab', aksi, true, 'Info').replace('<button ', '<button type="button" aria-haspopup="menu" aria-expanded="false" ');
};

ui.menuAksi = function(btn, id) {
    var o = ui.tbl[id], ada = document.getElementById('aksimenu'), sama = ada && ada._btn === btn;
    ui.tutupAksi();
    if (!o || sama) { return; }
    var ada = function(k) { return !o.menu || o.menu.indexOf(k) >= 0; };
    var a = "('" + id + "')", it = function(label, icon, fn) {
        return '<button type="button" role="menuitem" class="am-item" onclick="ui.tutupAksi();' + fn + a + '"><img data-src="?' + icon + '/32x32" alt=""> <span>' + label + '</span></button>';
    };
    var m = document.createElement('div');
    m.id = 'aksimenu'; m.className = 'aksimenu'; m._btn = btn;
    m.innerHTML = '<div class="am-latar" onclick="ui.tutupAksi()"></div><div class="am-kotak" role="menu"><i class="am-pegang"></i>' +
        (o.filter && ada('filter') ? it('Filter' + (o.nFilter && o.nFilter() ? ' (' + o.nFilter() + ')' : ''), 'filter', 'ui.bukaFilter') : '') + (ada('ekspor') ? it('Ekspor CSV', 'download', 'ui.ekspor') : '') +
        (o.tb && ada('impor') ? it('Impor CSV', 'upload', 'ui.impor') : '') + (ada('cetak') ? it('Cetak', 'printer', 'ui.cetakTabel') : '') + '</div>';
    document.body.appendChild(m);
    ui.gambar();
    btn.setAttribute('aria-expanded', 'true');
    var k = m.querySelector('.am-kotak');
    if (!window.matchMedia('(max-width: 700px)').matches) {
        var r = btn.getBoundingClientRect(), w = k.offsetWidth, h = k.offsetHeight;
        k.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
        k.style.top = (r.bottom + 6 + h > window.innerHeight && r.top - 6 - h > 0 ? r.top - 6 - h : r.bottom + 6) + 'px';
    }
    k.querySelector('.am-item').focus();
};
ui.bukaFilter = function(id) { var o = ui.tbl[id]; if (o && o.filter) { o.filter(); } };
ui.tutupAksi = function() {
    var m = document.getElementById('aksimenu'); if (!m) { return; }
    if (m._btn) { m._btn.setAttribute('aria-expanded', 'false'); }
    m.remove();
};
document.addEventListener('keydown', function(e) {
    var m = document.getElementById('aksimenu'); if (!m) { return; }
    if (e.key === 'Escape') { var b = m._btn; ui.tutupAksi(); if (b) { b.focus(); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        var l = [].slice.call(m.querySelectorAll('.am-item')), i = l.indexOf(document.activeElement);
        l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); e.preventDefault();
    }
});
// popover ikut tertutup bila layar digulir, diubah ukurannya, atau pindah halaman
window.addEventListener('resize', function() { ui.tutupAksi(); });
window.addEventListener('scroll', function() { if (!window.matchMedia('(max-width: 700px)').matches) { ui.tutupAksi(); } }, true);
window.addEventListener('popstate', function() { ui.tutupAksi(); });

ui.csv = {
    PEMISAH: ';', MAKS: 500,   // MAKS = baris per impor (data di localStorage, bagian 14 INSTRUKSI)

    // satu sel: kutip bila perlu; teks yang diawali = + - @ diberi ' agar Excel tidak menjalankannya sebagai rumus (aman = kolom teks)
    sel: function(v, aman) {
        v = v == null ? '' : String(v);
        if (aman && /^[=+\-@]/.test(v)) { v = "'" + v; }
        return /["\r\n]/.test(v) || v.indexOf(ui.csv.PEMISAH) >= 0 ? '"' + v.replace(/"/g, '""') + '"' : v;
    },
    // kolom yang diekspor dan diimpor: semua kolom dataset kecuali id dan kunci induk tetap
    kolom: function(o) { return ui.data(o.tb).tipe.filter(function(t) { return t.nama !== 'hidden' && !(o.tetap && o.tetap[t.id] !== undefined); }); },
    // isi CSV: baris judul + satu baris per rekaman
    buat: function(o) {
        var rows = o.rows(), j = ui.csv.PEMISAH;
        if (o.tb) {
            var tp = ui.csv.kolom(o);
            return [['id'].concat(tp.map(function(t) { return t.id; })).map(function(x) { return ui.csv.sel(x); }).join(j)].concat(rows.map(function(r) {
                return [ui.csv.sel(r.id)].concat(tp.map(function(t) {
                    var v = t.nama === 'ref' ? (ui.label(ui.rec(t.arr, r[t.id])) || r[t.id]) : r[t.id];
                    return ui.csv.sel(v, t.nama !== 'number' && t.nama !== 'rp');
                })).join(j);
            })).join('\r\n');
        }
        return [o.cols.map(function(c) { return ui.csv.sel(c.t); }).join(j)].concat(rows.map(function(r) {
            return o.cols.map(function(c) { return ui.csv.sel(r[c.k], true); }).join(j);
        })).join('\r\n');
    },
    simpan: function(judul, teks) {
        var nama = String(judul).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + new Date().toISOString().slice(0, 10) + '.csv';
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\ufeff' + teks], { type: 'text/csv;charset=utf-8' })); a.download = nama;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
    },

    // teks CSV -> [[sel]]; mengenali pemisah dari baris pertama, sel berkutip (termasuk baris baru), BOM
    urai: function(s) {
        s = String(s).replace(/^\ufeff/, '');
        var h = s.split(/\r?\n/)[0], sep = [';', ',', '\t'].map(function(c) { return [c, h.split(c).length]; }).sort(function(a, b) { return b[1] - a[1]; })[0][0];
        var out = [], row = [], cur = '', q = false, i, ch;
        for (i = 0; i < s.length; i++) {
            ch = s.charAt(i);
            if (q) { if (ch === '"') { if (s.charAt(i + 1) === '"') { cur += '"'; i++; } else { q = false; } } else { cur += ch; } }
            else if (ch === '"') { q = true; }
            else if (ch === sep) { row.push(cur); cur = ''; }
            else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s.charAt(i + 1) === '\n') { i++; } row.push(cur); out.push(row); row = []; cur = ''; }
            else { cur += ch; }
        }
        if (cur !== '' || row.length) { row.push(cur); out.push(row); }
        return out.filter(function(r) { return r.some(function(x) { return x.trim() !== ''; }); });
    },

    // angka dari teks: 25.000 / Rp 25.000 / 25000 / 12,5; bulat = bulatkan (rp); null bila bukan angka
    angka: function(v, bulat) {
        v = v.replace(/rp|\s/gi, '');
        if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) { v = v.replace(/\./g, '').replace(',', '.'); } else { v = v.replace(',', '.'); }
        if (!/^-?\d+(\.\d+)?$/.test(v)) { return null; }
        return bulat ? Math.round(Number(v)) : Number(v);
    },
    // tanggal YYYY-MM-DD dari YYYY-MM-DD atau DD/MM/YYYY atau DD-MM-YYYY; null bila tidak sah
    tanggal: function(v) {
        var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v), x = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(v);
        if (!m && x) { m = [x[0], x[3], x[2], x[1]]; }
        if (!m) { return null; }
        var t = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
        if (t.getUTCFullYear() != m[1] || t.getUTCMonth() != m[2] - 1 || t.getUTCDate() != m[3]) { return null; }
        return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    },
    // satu nilai sel menurut tipe kolom t -> { v } atau { e: pesan }
    nilai: function(t, v) {
        if (v === '') { return t.perlu === '1' && !t.auto ? { e: 'kolom ' + t.id + ' wajib diisi' } : { v: '' }; }
        var x;
        if (t.nama === 'rp' || t.nama === 'number') { x = ui.csv.angka(v, t.nama === 'rp'); return x == null ? { e: t.id + ' bukan angka: ' + v } : { v: x }; }
        if (t.nama === 'date') { x = ui.csv.tanggal(v); return x ? { v: x } : { e: t.id + ' bukan tanggal sah (YYYY-MM-DD): ' + v }; }
        if (t.nama === 'option') {
            x = String(t.arr).split(',').filter(function(a) { return a.toLowerCase() === v.toLowerCase(); })[0];
            return x ? { v: x } : { e: t.id + ' harus salah satu dari ' + t.arr + ': ' + v };
        }
        if (t.nama === 'ref') {   // id tabel induk, atau teks yang sama dengan labelnya ("kode - nama"), atau kode / nomor / nama
            var induk = ui.baris(t.arr);
            x = (/^\d+$/.test(v) && ui.rec(t.arr, v)) || induk.filter(function(r) { return ui.label(r).toLowerCase() === v.toLowerCase(); })[0] ||
                induk.filter(function(r) { return [r.kode, r.nomor, r.nama].some(function(a) { return a && String(a).toLowerCase() === v.toLowerCase(); }); })[0];
            return x ? { v: x.id } : { e: t.id + ' tidak ditemukan di ' + t.arr + ': ' + v };
        }
        return { v: v };
    },
    // CSV -> { tambah: [baris], ubah: [{id, row}], galat: [teks], abai: [judul kolom CSV yang tidak dikenal], n: jumlah baris data }
    analisis: function(o, tabel) {
        var tp = ui.csv.kolom(o), tetap = o.tetap || {}, idx = {}, abai = [], hasil = { tambah: [], ubah: [], galat: [], abai: abai, n: tabel.length - 1 };
        var h = tabel[0].map(function(x) { return x.trim().toLowerCase().replace(/\s+/g, '_'); }), iid = h.indexOf('id');
        tp.forEach(function(t) {
            var i = h.indexOf(t.id.toLowerCase()); if (i < 0) { i = h.indexOf(ui.judul(t.id).toLowerCase().replace(/\s+/g, '_')); }
            if (i >= 0) { idx[t.id] = i; }
        });
        h.forEach(function(x, i) { if (i !== iid && Object.keys(idx).every(function(k) { return idx[k] !== i; })) { abai.push(tabel[0][i]); } });
        if (!Object.keys(idx).length) { hasil.galat.push('Judul kolom tidak dikenal. Pakai hasil Ekspor CSV sebagai templat.'); return hasil; }
        if (hasil.n > ui.csv.MAKS) { hasil.galat.push('Maksimal ' + ui.csv.MAKS + ' baris per impor (berkas ini ' + hasil.n + ').'); return hasil; }
        tabel.slice(1).forEach(function(r, j) {
            var baru = {}, pesan = '', id = iid >= 0 ? String(r[iid] || '').trim() : '', rec = /^\d+$/.test(id) ? ui.rec(o.tb, id) : null;
            if (rec && Object.keys(tetap).some(function(k) { return rec[k] != tetap[k]; })) { hasil.galat.push('Baris ' + (j + 2) + ': id ' + id + ' milik induk lain'); return; }
            tp.forEach(function(t) {
                if (pesan) { return; }
                if (idx[t.id] === undefined) { if (!rec && t.nama === 'option') { baru[t.id] = String(t.arr).split(',')[0]; } return; }   // kolom tak ada di CSV: pembaruan memakai nilai lama
                var x = ui.csv.nilai(t, String(r[idx[t.id]] == null ? '' : r[idx[t.id]]).trim().replace(/^'(?=[=+\-@])/, ''));
                if (x.e) { pesan = x.e; } else { baru[t.id] = x.v; }
            });
            if (pesan) { hasil.galat.push('Baris ' + (j + 2) + ': ' + pesan); return; }
            Object.keys(tetap).forEach(function(k) { baru[k] = tetap[k]; });   // kunci induk selalu dari halaman, bukan dari CSV
            if (rec) { hasil.ubah.push({ id: rec.id, row: Object.assign({}, rec, baru) }); return; }
            var b = Object.assign(ui.kosong(o.tb), baru); delete b.id; hasil.tambah.push(b);
        });
        return hasil;
    },
    // simpan satu per satu lewat d.service.req (mengikuti mode offline atau API host), lalu after()
    terap: function(o, hasil, after) {
        var kerja = hasil.tambah.map(function(r) { return { t: o.tb, mod: 'create', data: r, id: 0 }; }).concat(hasil.ubah.map(function(u) { return { t: o.tb, mod: 'update', id: u.id, data: u.row }; }));
        (function lanjut(i) { if (i >= kerja.length) { after(); } else { d.service.req(kerja[i], function() { lanjut(i + 1); }); } })(0);
    },
    // tinjauan sebelum menyimpan: ringkasan jumlah dan beberapa galat pertama
    tinjau: function(o, nama, teks) {
        var tabel = ui.csv.urai(teks), e = ui.esc;
        if (tabel.length < 2) { d.info('Berkas CSV kosong atau tanpa baris data'); return; }
        var h = ui.csv.analisis(o, tabel), n = h.tambah.length + h.ubah.length;
        var pesan = '<p><b>' + e(nama) + '</b>: ' + h.n + ' baris data terbaca.</p><ul>' +
            (n ? '<li><b>' + h.tambah.length + '</b> baris ditambahkan</li><li><b>' + h.ubah.length + '</b> baris memperbarui data yang ada (id sama)</li>' : '') +
            (h.galat.length ? '<li><b>' + h.galat.length + '</b> galat' + (n ? ', dilewati' : '') + '</li>' : '') + '</ul>' +
            (h.abai.length ? '<p><small>Kolom tidak dikenal, diabaikan: ' + e(h.abai.join(', ')) + '</small></p>' : '') +
            (h.galat.length ? '<p><small>' + h.galat.slice(0, 5).map(e).join('<br>') + (h.galat.length > 5 ? '<br>dan ' + (h.galat.length - 5) + ' lainnya' : '') + '</small></p>' : '');
        ui.konfirmasi('Impor CSV: ' + o.judul, pesan, function() {
            if (n) { ui.csv.terap(o, h, function() { d.info('Impor selesai: ' + h.tambah.length + ' ditambahkan, ' + h.ubah.length + ' diperbarui'); o.sesudah(); }); }
        }, n ? 'Impor' : 'OK');
    }
};

ui.ekspor = function(id) { var o = ui.tbl[id]; if (o) { ui.csv.simpan(o.judul, ui.csv.buat(o)); } };

// pilih berkas .csv dari perangkat; UTF-8, atau Windows-1252 bila ada karakter rusak (CSV Excel lama)
ui.impor = function(id) {
    var o = ui.tbl[id]; if (!o || !o.tb) { return; }
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.csv,text/csv,text/plain';
    inp.onchange = function() {
        var f = inp.files && inp.files[0]; if (!f) { return; }
        if (f.size > 1048576) { d.info('Berkas CSV maksimal 1 MB'); return; }
        var baca = function(enc, cb) { var fr = new FileReader(); fr.onload = function() { cb(String(fr.result)); }; fr.onerror = function() { d.info('Berkas tidak dapat dibaca'); }; fr.readAsText(f, enc); };
        baca('UTF-8', function(t) { if (t.indexOf('\ufffd') < 0) { ui.csv.tinjau(o, f.name, t); } else { baca('windows-1252', function(t2) { ui.csv.tinjau(o, f.name, t2); }); } });
    };
    inp.click();
};

// Cetak: tidak langsung ke printer; buka halaman templat pustaka cetak (cetak/tabel/<id>) yang memuat semua baris terfilter
ui.cetakTabel = function(id) { if (ui.tbl[id]) { navigate('cetak/tabel/' + id); } };

/* ===== tabs gaya Master (donat/tabs.css): menu kiri halaman di layar <= 900 px =====
   ui.tabs menggambar semua tab; ui.tabsFit (panggil setelah html masuk ke halaman) menyembunyikan yang tidak muat dan memindahkannya ke tombol menu.
   Tab aktif selalu terlihat. Dipakai lewat menu.subnav (daftar kiri di desktop, tabs di layar kecil). */
ui.tabs = function(items) {
    return '<div class="tabs-wrapper"><ul class="tabs" id="tabsBar">' + items.map(function(i) {
        return '<li' + (i.on ? ' class="active"' : '') + ' data-go="' + ui.esc(i.go) + '" onclick="navigate(\'' + ui.esc(i.go) + '\')"><span>' + ui.esc(i.t) + '</span></li>';
    }).join('') + '</ul><button id="moreBtn" type="button" onclick="ui.tabsMenu()" aria-label="Menu"><img data-src="?menu/24x24" alt=""></button><div id="moreMenu"></div></div>';
};
ui.tabsMenu = function() { var m = d.gebi('moreMenu'); if (m) { m.style.display = m.style.display === 'block' ? 'none' : 'block'; } };
ui.tabsFit = function() {
    var bar = d.gebi('tabsBar'), more = d.gebi('moreMenu'), btn = d.gebi('moreBtn');
    if (!bar || !bar.parentNode || !bar.parentNode.offsetWidth) { return; }   // tidak ada atau tersembunyi (desktop)
    var lis = Array.prototype.slice.call(bar.children), max = bar.parentNode.clientWidth - 60, tot = 0, cut = lis.length, act = -1, i;
    lis.forEach(function(x, n) { x.style.display = ''; if (x.className === 'active') { act = n; } });
    for (i = 0; i < lis.length; i++) { tot += lis[i].offsetWidth + 4; if (tot > max) { cut = i; break; } }
    var tampil = lis.slice(0, cut);
    if (act >= cut && cut > 0) { tampil[cut - 1] = lis[act]; }   // tab aktif tidak boleh tersembunyi
    var sembunyi = lis.filter(function(x) { return tampil.indexOf(x) < 0; });
    lis.forEach(function(x) { x.style.display = tampil.indexOf(x) < 0 ? 'none' : ''; });
    more.innerHTML = sembunyi.map(function(x) { return '<div onclick="navigate(\'' + x.getAttribute('data-go') + '\')"><span>' + x.textContent + '</span></div>'; }).join('');
    btn.style.display = sembunyi.length ? 'block' : 'none';
};
document.addEventListener('click', function(e) {
    var b = d.gebi('moreBtn'), m = d.gebi('moreMenu');
    if (b && m && !b.contains(e.target) && !m.contains(e.target)) { m.style.display = 'none'; }
});
(function() { var raf = 0; window.addEventListener('resize', function() { cancelAnimationFrame(raf); raf = requestAnimationFrame(ui.tabsFit); }); })();

/* ===== komponen bersama landing, dashboard, dan profil (dipakai beranda.js, notif.js) =====
   Satu pintu untuk slider gambar, menu atas sticky + burger, donut (pie), dan foto profil, sehingga halaman lain cukup memanggil ui.* tanpa menulis ulang. */

// gradasi bersama d.color (--pColor ke --pDarkColor) untuk n segmen; urutannya diloncat (kelipatan s yang saling prima dengan n) supaya segmen bertetangga selisih beberapa tingkat dan batasnya terbaca
ui.gradasi = function(n) {
    var c = d.color(n); if (n < 3) { return c; }
    var s = Math.max(2, Math.round(n * 0.4)), g = function(a, b) { return b ? g(b, a % b) : a; };
    while (g(n, s) !== 1) { s++; }
    return c.map(function(x, i) { return c[(i * s) % n]; });
};
// donut + legenda dari d.view.pie (donat.js); items = [{label, value, percent}], warna = daftar warna (kosong = gradasi bersama ui.gradasi), pusat/label = teks di tengah
ui.pie = function(items, warna, pusat, label) {
    var data = items.map(function(x) { return { isi: x.percent, nama: x.label }; });
    var legenda = items.map(function(x) { return { nama: ui.esc(x.label) + ' (' + x.value + ')', isi: x.percent }; });
    var w = warna || ui.gradasi(items.length);
    return '<div id="pie-chart">' + d.view.pie({ data: data, warna: w, pusat: pusat, label: label }) + '</div><div id="pie-legend">' + ui.renderLegend(legenda, w) + '</div>';
};

// slider gambar: slides = [{kelas: 'v0', isi: html}]; detik = jeda otomatis (0 = manual). Panggil ui.sliderMulai() setelah html masuk ke halaman
ui.slider = function(slides, detik) {
    var n = slides.length;
    return '<div class="lp-slider" id="slider" role="region" aria-roledescription="carousel" aria-label="Sorotan" data-detik="' + (detik || 0) + '">' +
        slides.map(function(s, i) { return '<div class="lp-slide ' + s.kelas + (i ? '' : ' active') + '" aria-hidden="' + (i ? 'true' : 'false') + '">' + s.isi + '</div>'; }).join('') +
        (n > 1 ? '<button type="button" class="lp-arrow lp-prev" aria-label="Sebelumnya" onclick="ui.sliderGo(-1,true)">&lsaquo;</button><button type="button" class="lp-arrow lp-next" aria-label="Berikutnya" onclick="ui.sliderGo(1,true)">&rsaquo;</button>' +
        '<div class="lp-dots">' + slides.map(function(s, i) { return '<button type="button" class="lp-dot' + (i ? '' : ' active') + '" aria-label="Slide ' + (i + 1) + '" onclick="ui.sliderGo(' + i + ')"></button>'; }).join('') + '</div>' : '') + '</div>';
};
// pindah slide: rel = true berarti n adalah selisih (-1 / +1), selain itu n = nomor slide; pindah manual mengulang hitungan jeda
ui.sliderGo = function(n, rel) {
    var box = d.gebi('slider'); if (!box) { return; }
    var ss = Array.prototype.slice.call(box.querySelectorAll('.lp-slide')), ds = box.querySelectorAll('.lp-dot');
    var now = ss.findIndex(function(x) { return x.classList.contains('active'); }), to = ((rel ? now + n : n) + ss.length) % ss.length;
    ss.forEach(function(x, i) { x.classList.toggle('active', i === to); x.setAttribute('aria-hidden', i === to ? 'false' : 'true'); });
    Array.prototype.forEach.call(ds, function(x, i) { x.classList.toggle('active', i === to); });
    if (rel !== 'auto') { ui.sliderMulai(); }
};
// putar otomatis; berhenti sendiri bila slider sudah tidak di halaman, saat kursor di atasnya, tab tersembunyi, atau pengguna meminta gerak dikurangi
ui.sliderMulai = function() {
    clearInterval(ui._slider);
    var box = d.gebi('slider'), s = box ? Number(box.getAttribute('data-detik')) : 0;
    if (!s || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    ui._slider = setInterval(function() {
        var b = d.gebi('slider');
        if (!b) { clearInterval(ui._slider); return; }
        if (!b.matches(':hover') && !document.hidden) { ui.sliderGo(1, 'auto'); }
    }, s * 1000);
};

// menu atas landing (sticky): judul, tautan = [[teks, id bagian]], aksi = html tombol; burger di layar <= 700 px; lonceng dari notif bila ada
ui.navbar = function(judul, tautan, aksi) {
    return '<nav class="lp-nav" id="lpnav" aria-label="Menu halaman"><b>' + ui.esc(judul) + '</b>' +
        '<div class="lp-menu" id="lpmenu"><div class="lp-links">' + tautan.map(function(t) { return '<a href="#' + ui.esc(t[1]) + '" onclick="ui.gulir(\'' + ui.esc(t[1]) + '\');return false">' + ui.esc(t[0]) + '</a>'; }).join('') + '</div>' + (aksi || '') + '</div>' +
        (window.notif ? notif.bell() : '') +
        '<button type="button" class="lp-burger" aria-label="Menu" aria-expanded="false" aria-controls="lpmenu" onclick="ui.navToggle()"><span></span><span></span><span></span></button></nav>';
};
ui.navToggle = function(buka) {
    var n = d.gebi('lpnav'); if (!n) { return; }
    var on = typeof buka === 'boolean' ? buka : !n.classList.contains('open');
    n.classList.toggle('open', on); n.querySelector('.lp-burger').setAttribute('aria-expanded', on ? 'true' : 'false');
};
// gulir halus ke bagian id (alamat halaman memakai ?rute, jadi tautan #id tidak dipakai) dan tutup menu burger
ui.gulir = function(id) {
    ui.navToggle(false);
    var el = d.gebi(id); if (el) { el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
};

// garis indikator di tepi atas + tombol kembali ke atas untuk semua aplikasi. Matikan: appInfo.gulir = false (config.js).
// Dilewati bila halaman sudah membawa versi tanam (.gulir-bar).
ui.gulirPasang = function() {
    if ((window.appInfo && appInfo.gulir === false) || document.querySelector('.gulir-garis, .gulir-bar')) { return; }
    document.body.insertAdjacentHTML('beforeend', '<div class="gulir-garis" aria-hidden="true"></div>' +
        '<button type="button" class="gulir-atas" aria-label="Kembali ke atas" title="Kembali ke atas"><img data-src="?prev/20x20/white" alt=""></button>');
    var garis = document.querySelector('.gulir-garis'), tombol = document.querySelector('.gulir-atas');
    var akar = document.scrollingElement || document.documentElement, wadah = akar, antre = false;
    function perbarui() {
        antre = false;
        var sisa = wadah.scrollHeight - wadah.clientHeight;
        garis.style.transform = 'scaleX(' + (sisa > 0 ? Math.min(1, Math.max(0, wadah.scrollTop / sisa)) : 0) + ')';
        tombol.classList.toggle('tampil', wadah.scrollTop > 300);
    }
    function jadwal() { if (!antre) { antre = true; requestAnimationFrame(perbarui); } }
    // capture: ikut menangkap gulir wadah halaman (.main, .content); gulir drawer, menu, dan tabel diabaikan
    document.addEventListener('scroll', function(e) {
        var t = e.target;
        if (t === document) { wadah = akar; } else if (t.id === 'main' || t.id === 'content') { wadah = t; } else { return; }
        jadwal();
    }, { capture: true, passive: true });
    window.addEventListener('resize', jadwal);
    // tinggi halaman berubah setelah pindah rute atau katalog difilter
    if (window.ResizeObserver) { new ResizeObserver(jadwal).observe(document.getElementById('main') || document.body); }
    tombol.addEventListener('click', function() {
        wadah.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    jadwal();
};
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', ui.gulirPasang); } else { ui.gulirPasang(); }

// gambar avatar: foto pengguna bila ada, selain itu inisial (ui.initial)
ui.avatar = function(nama, foto) { return foto || ui.initial(nama); };
// pilih gambar dari perangkat, kecilkan (sisi terpanjang maks px, JPEG) lalu cb(dataURL); berkas bukan gambar ditolak
ui.pilihFoto = function(cb, maks) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function() {
        var f = inp.files && inp.files[0]; if (!f) { return; }
        if (!/^image\//.test(f.type)) { d.info('Berkas harus berupa gambar'); return; }
        var fr = new FileReader();
        fr.onload = function() {
            var img = new Image();
            img.onload = function() {
                var sisi = Math.min(img.width, img.height), k = Math.min(1, (maks || 320) / sisi), c = document.createElement('canvas');
                c.width = c.height = Math.round(sisi * k);   // potong tengah menjadi persegi: avatar bulat tidak gepeng
                c.getContext('2d').drawImage(img, (img.width - sisi) / 2, (img.height - sisi) / 2, sisi, sisi, 0, 0, c.width, c.height);
                cb(c.toDataURL('image/jpeg', 0.85));
            };
            img.onerror = function() { d.info('Gambar tidak dapat dibaca'); };
            img.src = fr.result;
        };
        fr.readAsDataURL(f);
    };
    inp.click();
};

/* ===== mesin landing bersama: lp.buat(config, nama) -> {model, view, controller} =====
   nama = jalur global instance (dipakai atribut onclick). Dipakai landing.js (appLanding) dan beranda.js (appBeranda); tidak membuat halaman sendiri.
   Tipe bagian: slide | angka | sim | banding | langkah | kartu | katalog | tag | harga | faq | cta; format lengkap di kepala config.js. Gaya: landing.css.
   Opsi ikon latar kartu bertingkat (item > bagian > config > bawaan): ikonPos, ikonUkuran, ikonWarna, ikonOpasitas, ikonAnimasi, ikonPutar, ikonTampil.
   hero.ponsel = "latar": ikon hero tetap tampil di ponsel dan tinggi slide mengikuti teks. katalog modal: true = tombol kartu membuka rincian (?p=slug).
   Opsi lain: tema, hero, gerak; config.tipe (tipe bagian tambahan), config.teksFn (penanda teks), config.seo = false (tanpa JSON-LD). */
(function() {
    // lp.buat(config, nama) -> {model, view, controller}. nama = jalur global instance (dipakai atribut onclick).
    // Dipakai landing (appLanding) dan beranda.js (appBeranda yang memakai kunci landing); lihat beranda.lpCfg.
    var lp = window.lp = {};
    // ganti alamat tanpa memuat ulang; ditolak di iframe srcdoc (preview.html), jadi kegagalan diabaikan
    lp.alamat = function(q) { try { window.history.replaceState(null, '', window.location.pathname + q); } catch (x) { } };
    lp.tutupDetail = function() { var o = document.getElementById('lp-detail'); if (o) { o.remove(); lp.alamat(''); } };
    document.addEventListener('keydown', function(ev) { if (ev.key === 'Escape') { lp.tutupDetail(); } });
    document.addEventListener('keydown', function(ev) {   // panah = geser modal; Enter/spasi = buka kartu daftar
        var t = /^Arrow(Left|Right)$/.test(ev.key) && document.querySelector('#lp-detail [data-geser="' + ev.key + '"]');
        if (t) { ev.preventDefault(); t.click(); }
        else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('lp-item')) { ev.preventDefault(); ev.target.click(); }
    });
    window.addEventListener('popstate', function() { var o = document.getElementById('lp-detail'); if (o) { o.remove(); } });
    lp.buat = function(A, nama) {
    var e = ui.esc, M = { nama: nama };
    M.st = { f: {}, list: { q: '', rpp: A.rpp || 10, page: 1 }, sim: null, defs: null };
    // rincian yang diminta alamat (?p=slug, #p-slug, atau window.kySlug dari index.html); dibaca sekali, sebelum router membaca alamat
    if ((A.bagian || []).some(function(b) { return b.tipe === 'katalog' && b.modal; })) {
        M.st.minta = window.kySlug || new URLSearchParams(window.location.search).get('p') || (window.location.hash.match(/^#p-(.+)$/) || [])[1];
        if (M.st.minta) { window.kySlug = ''; lp.alamat(''); }
    }

    // bagian pertama menurut tipe (kosong bila tidak ada)
    var cari1 = function(t) { return A.bagian.filter(function(b) { return b.tipe === t; })[0]; };

    M.model = {
        katalog: function() { return cari1('katalog'); },
        // semua baris katalog; kunci asing ikut terbaca (ui.baris2)
        all: function() { var k = cari1('katalog'); return k ? ui.baris(k.tb).map(function(r) { return ui.baris2(k.tb, r); }) : []; },
        rows: function() { var k = cari1('katalog'); return ui.filterRows(M.model.all(), M.view.defs(), M.st.f, M.st.list.q, ui.cariDasar(k.tb)); },
        // semua paket harga dari bagian bertipe harga
        paket: function() { return A.bagian.filter(function(b) { return b.tipe === 'harga'; }).reduce(function(a, b) { return a.concat(b.paket); }, []); },
        minHarga: function() { return Math.min.apply(null, M.model.paket().map(function(p) { return p.harga; })); },
        // posisi ikon latar: argumen pertama yang terisi (item, bagian), lalu appLanding.ikonPos, lalu kb (kanan bawah, bawaan donat.css)
        pos: function() {
            var a = Array.prototype.slice.call(arguments).filter(Boolean);
            return a[0] || A.ikonPos || 'kb';
        },
        // tema: daftar nilai sah; di luar daftar = bawaan (tanpa atribut). laut, sans, bayangan = bawaan, tanpa aturan CSS
        TEMA: { palet: ['laut', 'hutan', 'senja', 'anggur', 'batu', 'mawar', 'emas'], font: ['sans', 'serif', 'mono'], sudut: ['tajam', 'bulat'], kartu: ['datar', 'garis', 'bayangan'] },
        tema: function(k) { var v = (A.tema || {})[k]; return M.model.TEMA[k].indexOf(v) >= 0 ? v : ''; },
        // gerak (appLanding.gerak = {hero, latar, kartu}): efek parallax dan interaktif, opt-in; nilai di luar daftar diabaikan
        GERAK: { hero: ['geser'], latar: ['geser'], kartu: ['angkat'], teks: ['geser'] },
        gerak: function(k) { var v = (A.gerak || {})[k]; return M.model.GERAK[k].indexOf(v) >= 0 ? v : ''; },
        // layout hero: per slide (x.layout), lalu appLanding.hero.layout; selain tengah | polos | foto = split (bawaan)
        layout: function(x) { var l = x.layout || (A.hero || {}).layout; return ['tengah', 'polos', 'foto'].indexOf(l) >= 0 ? l : 'split'; },
        // URL foto: hanya https, data:image, atau jalur dari akar situs; selain itu kosong (mencegah javascript: dan skema lain)
        gambar: function(u) { u = String(u || '').trim(); return /^(https:\/\/|data:image\/(png|jpe?g|webp|gif|avif)[;,]|\/(?!\/))/i.test(u) ? u : ''; },
        // opsi ikon kartu: tiap kunci diambil dari item (x), lalu bagian (b), lalu appLanding (yang pertama terisi)
        ik: function(x, b) {
            var o = {};
            [['pos', 'ikonPos'], ['ukuran', 'ikonUkuran'], ['warna', 'ikonWarna'], ['opa', 'ikonOpasitas'], ['anim', 'ikonAnimasi'], ['putar', 'ikonPutar'], ['tampil', 'ikonTampil']].forEach(function(p) {
                o[p[0]] = [x, b, A].map(function(s) { return s && s[p[1]]; }).filter(function(v) { return v !== undefined && v !== null && v !== ''; })[0];
            });
            return o;
        },
        // isi data-src ikon (svg.js): nama/ukuran/warna//animasi; opasitas dan rotasi lewat CSS (M.model.gaya)
        src: function(ikon, ik) {
            var u = Number(ik.ukuran) > 0 ? Math.round(ik.ukuran) : 150, s = e(ikon) + '/' + u + 'x' + u;
            return ik.warna || ik.anim ? s + '/' + e(ik.warna || '') + '//' + e(ik.anim || '') : s;
        },
        // variabel CSS pada .card (landing.css membacanya); kosong = nilai bawaan. css = isi atribut style, gaya = atributnya
        css: function(ik) {
            var s = '';
            if (ik.opa !== undefined && isFinite(ik.opa)) { s += '--ikonOpa:' + Number(ik.opa) + ';'; }
            if (ik.putar !== undefined && isFinite(ik.putar)) { s += '--ikonPutar:' + Number(ik.putar) + 'deg;'; }
            return s;
        },
        gaya: function(ik) { var s = M.model.css(ik); return s ? ' style="' + s + '"' : ''; },
        // judul: [[kata]] diberi warna tema (<em>); teks sudah di-escape lebih dulu, jadi aman
        sorot: function(t) { return e(M.model.teks(t)).replace(/\[\[(.+?)\]\]/g, '<em>$1</em>'); },
        // kelas posisi untuk elemen kartu; kb = bawaan, tanpa kelas
        kelasPos: function(p) { return p && p !== 'kb' ? ' ik-' + e(p) : ''; },
        // bagian alamat ?p= untuk rincian katalog
        slug: function(v) { return String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); },
        // {demo} dan {kontak} -> alamat dasar
        alamat: function(u) { return String(u == null ? '' : u).replace(/\{kontak\}/g, A.kontak || '').replace(/\{demo\}/g, A.demo || ''); },
        // {aplikasi} = jumlah baris katalog, {harga} = paket termurah
        // A.teksFn (opsional) = penanda tambahan dari pemakai mesin ini, mis. {tunggu} di beranda
        teks: function(t) {
            t = A.teksFn ? A.teksFn(t) : String(t);
            if (t.indexOf('{aplikasi}') >= 0) { t = t.replace(/\{aplikasi\}/g, M.model.all().length); }
            if (t.indexOf('{harga}') >= 0) { t = t.replace(/\{harga\}/g, ui.uang(M.model.minHarga())); }
            return t;
        },
        // data terstruktur (JSON-LD) dari data yang sama: Product, FAQPage, ItemList
        ld: function() {
            var k = cari1('katalog'), rows = k ? ui.baris(k.tb) : [], hs = M.model.paket().map(function(p) { return p.harga; }), faq = cari1('faq'), g = [];
            g.push({ '@type': 'Product', name: appInfo.nama, description: appInfo.deskripsi, brand: { '@type': 'Brand', name: A.merek }, category: 'Template aplikasi web',
                offers: hs.length ? { '@type': 'AggregateOffer', priceCurrency: 'IDR', lowPrice: Math.min.apply(null, hs), highPrice: Math.max.apply(null, hs), offerCount: hs.length, availability: 'https://schema.org/InStock' } : undefined });
            if (faq) { g.push({ '@type': 'FAQPage', mainEntity: faq.item.map(function(q) { return { '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } }; }) }); }
            if (k) {
                g.push({ '@type': 'ItemList', name: 'Demo aplikasi ' + A.merek, numberOfItems: rows.length,
                    itemListElement: rows.map(function(r, i) { return { '@type': 'ListItem', position: i + 1, name: r.nama, url: A.demo + r[k.kunci] }; }) });
            }
            return { '@context': 'https://schema.org', '@graph': g };
        },
        // simulasi alur: keadaan awal dari config
        simAwal: function(b) {
            return { tiket: b.sim.tiket.map(function(t) { return { no: t[0], nama: t[1], status: t[2], lk: t[3] || 0 }; }), seq: b.sim.tiket.length, lk: 1 };
        }
    };

    M.view = {
        // definisi filter katalog dari kolom pengelompok (chip), dibuat sekali
        defs: function() { if (!M.st.defs) { var k = cari1('katalog'); M.st.defs = ui.filterDefs(k.tb, [k.per], k.per); } return M.st.defs; },
        bar: function() {
            var k = cari1('katalog');
            return { fn: '' + M.nama + '.controller.filter', st: M.st.f, l: M.st.list, defs: M.view.defs(), rows: M.model.all, kolom: ui.cariDasar(k.tb), cari: { fn: '' + M.nama + '.controller.kset', ph: k.cari } };
        },
        // atribut tema pada pembungkus .lp-solo (font, sudut, kartu); palet dipasang di body oleh controller.tema
        atribut: function() {
            return ['font', 'sudut', 'kartu'].map(function(k) { var v = M.model.tema(k); return v ? ' data-' + k + '="' + v + '"' : ''; }).join('');
        },

        // variabel CSS hero pada .lp-solo: tinggi tetap slide (hero.tinggi, hero.tinggiPonsel) dan kepekatan lapisan foto (hero.gelap); landing.css membacanya
        ukuran: function() {
            var h = A.hero || {}, s = '', tinggi = function(v) { return typeof v === 'number' && v > 0 ? v + 'px' : (/^\d*\.?\d+(px|vh|rem|em)$/.test(String(v)) ? String(v) : ''); };
            if (tinggi(h.tinggi)) { s += '--lpT:' + tinggi(h.tinggi) + ';'; }
            if (tinggi(h.tinggiPonsel)) { s += '--lpTp:' + tinggi(h.tinggiPonsel) + ';'; }
            if (h.gelap !== undefined && h.gelap !== null && h.gelap !== '' && isFinite(h.gelap)) { s += '--lpGelap:' + Math.max(0, Math.min(1, Number(h.gelap))) + ';'; }
            return s ? ' style="' + s + '"' : '';
        },
        // kartu gaya DonatJS: latar ikon svg/ (pola ui.renderKpi); isi = html yang sudah aman
        // o = { kol, kelas, ik }: ik = opsi ikon dari M.model.ik (pos, ukuran, warna, opa, anim, putar, tampil); tanpa ik = bawaan appLanding
        kartu: function(ikon, judul, isi, o) {
            o = o || {};
            var x = M.view.opsi(o.ik || M.model.ik(null, null));
            // o.tujuan = kartu dapat diklik (tujuan seperti tombol: #id, https, kunci menu, atau rute app/modul/1)
            return ui.kartu(ikon, judul, isi, Object.assign(x, {
                kol: o.kol || 'col-1-3', kelas: (o.kelas || '') + x.kelas, klik: o.tujuan ? M.nama + ".controller.buka('" + e(o.tujuan) + "')" : ''
            }));
        },
        // opsi ikon (M.model.ik) -> opsi ui.kartu; dipakai kartu biasa dan kartu angka
        opsi: function(ik) {
            return { latar: ik.tampil, kelas: M.model.kelasPos(M.model.pos(ik.pos)), gaya: M.model.css(ik), src: function(nm) { return M.model.src(nm, ik); } };
        },
        // tombol hero dan penutup: n = urutan (pertama menonjol, berikutnya garis)
        tombol: function(t, n) {
            return '<button type="button" class="lp-btn ' + (n ? 'lp-btn-ghost' : 'lp-btn-accent') + '" onclick="' + M.nama + '.controller.buka(\'' + e(t[1]) + '\')">' + e(t[0]) + '</button>';
        },
        // daftar bercentang: item = teks atau [teks, 1|0]; 0 = tidak termasuk (ikon x, redup)
        ul: function(items, ikon, kelas) {
            return '<ul class="lp-ul' + (kelas ? ' ' + kelas : '') + '">' + items.map(function(x) {
                var s = typeof x === 'string' ? [x, 1] : x;
                return '<li' + (s[1] ? '' : ' class="tidak"') + '><img data-src="?' + (s[1] ? e(ikon) : 'x') + '/20x20" alt=""><span>' + e(M.model.teks(s[0])) + '</span></li>';
            }).join('') + '</ul>';
        },
        kepala: function(b) {
            // b.tombol = [[label, tujuan], [label, tujuan]]: dua tombol di bawah teks (pertama terisi, kedua bergaris)
            // hanya array: pada tipe katalog, tombol = teks tombol kartu aplikasi (string), bukan tombol bagian
            var aksi = Array.isArray(b.tombol) ? '<div class="lp-aksi-sec">' + b.tombol.map(function(t, i) {
                return '<button type="button" class="lp-btn ' + (i ? 'lp-btn-garis' : 'lp-btn-solid') + '" onclick="' + M.nama + '.controller.buka(\'' + e(t[1]) + '\')">' + e(M.model.teks(t[0])) + '</button>';
            }).join('') + '</div>' : '';
            return '<span class="lp-pill">' + e(b.eyebrow) + '</span><h2>' + M.model.sorot(b.judul) + '</h2>' + (b.kolomTeks ? '<p class="lp-sub">' + e(M.model.teks(b.teks)) + '</p>' : '') + aksi;
        },
        // latar ikon besar samar di belakang satu bagian: b.latar = nama ikon, b.latarPos = ka (bawaan) | kb | ki
        latar: function(b) {
            return b.latar ? '<span class="lp-latar ik-' + e(b.latarPos || 'ka') + '"><img data-src="?' + e(b.latar) + '/520x520" alt=""></span>' : '';
        },
        // jarak bagian: b.jarak = "atas" atau ["atas","bawah"] (satuan CSS, boleh negatif untuk merapatkan, mis. "-24px"); tanpa jarak = tidak ada pembungkus
        jarak: function(b, h) {
            if (b.jarak == null) { return h; }
            // angka polos (mis. 24 atau "24") dianggap px; satuan lain (rem, %, ...) ditulis lengkap
            var j = [].concat(b.jarak).map(function(v) { v = String(v).replace(/[^-\w.%() ]/g, ''); return /^-?\d*\.?\d+$/.test(v) ? v + 'px' : v; }), s = '';
            if (j[0]) { s += 'margin-top:' + j[0] + ';'; }
            if (j[1]) { s += 'margin-bottom:' + j[1] + ';'; }
            return '<div class="lp-jarak" style="' + s + '">' + h + '</div>';
        },
        sec: function(b, isi) { return '<section class="lp-section"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '>' + M.view.latar(b) + M.view.kepala(b) + isi + '</section>'; },

        navbar: function() {
            var t = (A.nav || {}).tombol;
            if (!t) { return ui.navbar(A.merek, (A.nav || {}).tautan || []); }
            return ui.navbar(A.merek, A.nav.tautan || [], '<button type="button" class="lp-btn lp-btn-solid" onclick="' + M.nama + '.controller.buka(\'' + e(t[1]) + '\')">' + e(t[0]) + '</button>');
        },
        slider: function() {
            return ui.slider(A.slides.map(function(x, i) {
                var lay = M.model.layout(x), foto = lay === 'foto' ? M.model.gambar(x.foto || (A.hero || {}).foto) : '';
                if (lay === 'foto' && !foto) { lay = 'split'; }   // layout foto tanpa gambar yang sah: kembali ke bawaan
                return { kelas: x.kelas + (lay === 'split' ? '' : ' lh-' + lay), isi: (foto ? '<img class="lp-foto" src="' + e(foto) + '" alt="' + e(x.fotoAlt || '') + '"' + (i ? ' loading="lazy"' : '') + '>' : '') +
                    '<div class="lp-slide-text"><span class="lp-pill">' + e(x.pill || A.merek) + '</span><h1>' + M.model.sorot(x.judul) + '</h1><p>' + e(M.model.teks(x.teks)) + '</p><div class="lp-aksi">' + (x.tombol || []).map(M.view.tombol).join('') + '</div></div>' +
                    '<div class="lp-slide-art">' + (x.ikonPos ? '<span class="lp-hero-bg ik-' + e(x.ikonPos) + '"><img data-src="?' + e(x.latar || x.art) + '/460x460" alt=""></span>' : '') + '<span class="lp-ikon"><img data-src="?' + e(x.art) + '/150x150" alt=""></span></div>' };
            }), A.detik || 6);
        },
        footer: function() {
            var f = A.footer || {};
            return '<footer class="lp-foot">' + (f.tautan || []).map(function(t) { return '<a href="' + e(M.model.alamat(t[1])) + '">' + e(t[0]) + '</a>'; }).join(' &middot; ') + '</footer>';
        },

        // isi tabel simulasi alur: status[0] awal, status[1] diproses, status[2] selesai
        simIsi: function() {
            var s = cari1('sim').sim, st = M.st.sim, S = s.status;
            var cur = st.tiket.filter(function(t) { return t.status === S[1]; })[0], tunggu = st.tiket.some(function(t) { return t.status === S[0]; });
            var rows = st.tiket.map(function(t, i) { return { id: i + 1, no: t.no, nama: t.nama, status: t.status }; });
            return '<small>' + e(s.sedang) + '</small><div class="kpi-val">' + (cur ? e(cur.no) + ' <small>' + e(s.ke) + ' ' + cur.lk + '</small>' : '-') + '</div>' +
                ui.table([{ t: 'No', k: 'no' }, { t: 'Nama', k: 'nama' }, { t: 'Status', v: function(r) { return ui.badge(r.status, ui.warna(r.status)); } }], rows) +
                '<div class="aksi-bar">' + ui.btn(s.tambah, 'plus', '' + M.nama + '.controller.simTambah()', true) + ui.btn(s.lanjut, 'next', '' + M.nama + '.controller.simLanjut()', !!(cur || tunggu), 'Info') + '</div>' +
                '<small>' + e(s.catatan) + ' <a href="javascript:void(0)" onclick="' + M.nama + '.controller.buka(\'' + e(s.buka[1]) + '\')">' + e(s.buka[0]) + '</a></small>';
        },

        // satu fungsi per tipe bagian
        bagian: {
            // slider hero (appLanding.slides) di urutan bagian ini; tanpa entri ini slider tetap di atas
            slide: function() { return M.view.slider(); },
            // kartu angka lewat ui.kartuAngka (app.js); opsi ikon diterapkan per kartu
            angka: function(b) {
                return '<div class="row card-container lp-angka">' + b.item.map(function(x) {
                    var o = M.view.opsi(M.model.ik(x, b));
                    return ui.kartuAngka({ nama: x.nama, icon: x.icon, isi: M.model.teks(x.isi), info: x.info }, Object.assign(o, { kol: 'col-1-4' }));
                }).join('') + '</div>';
            },
            sim: function(b) {
                var s = b.sim;
                return '<section class="lp-section"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '>' + M.view.latar(b) + '<div class="lp-about"><div>' + M.view.kepala(b) + '</div>' +
                    '<div class="row card-container">' + M.view.kartu('donat', e(s.judul) + ' <span class="badge">' + e(s.label) + '</span>', '<div id="lp-sim-isi">' + M.view.simIsi() + '</div>', { kol: 'col-1-1', kelas: 'lp-diam', ik: M.model.ik(s, b) }) + '</div></div></section>';
            },
            // dua kartu berdampingan: kiri (coret = teks dicoret) dan kanan
            banding: function(b) {
                var k = b.kiri, n = b.kanan;
                return M.view.sec(b, '<div class="row card-container lp-banding">' +
                    M.view.kartu(k.ikon, e(k.judul), M.view.ul(k.item, k.ikon, k.coret ? 'coret' : ''), { kol: 'col-1-2', ik: M.model.ik(k, b) }) +
                    M.view.kartu(n.ikon, e(n.judul), M.view.ul(n.item, n.ikon), { kol: 'col-1-2', ik: M.model.ik(n, b) }) + '</div>');
            },
            // cara kerja: pohon berkas + cuplikan config di kiri, langkah bernomor di kanan (pola alur landing kit)
            langkah: function(b) {
                return '<section class="lp-section"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '>' + M.view.latar(b) + '<div class="lp-about"><div>' + M.view.kepala(b) +
                    // tree dan kode opsional (tanpa keduanya, hanya judul dan teks di kiri)
                    (b.tree ? '<pre class="lp-kode">' + e(b.tree.join('\n')) + '</pre>' : '') + (b.kode ? '<pre class="lp-kode">' + e(b.kode.join('\n')) + '</pre>' : '') + '</div>' +
                    '<ul>' + b.langkah.map(function(x, i) { return '<li><b>' + (i + 1) + '. ' + e(x[0]) + '</b><br><small>' + e(M.model.teks(x[1])) + '</small></li>'; }).join('') + '</ul></div></section>';
            },
            kartu: function(b) {
                return M.view.sec(b, '<div class="row card-container">' + b.item.map(function(x) {
                    return M.view.kartu(x.ikon, e(x.judul), '<p>' + e(M.model.teks(x.teks)) + '</p>' + (x.info ? '<small class="lp-info">' + e(x.info) + '</small>' : ''), { kol: 'col-1-' + (b.kolom || 3), ik: M.model.ik(x, b), tujuan: x.tujuan });
                }).join('') + '</div>');
            },
            katalog: function(b) {
                return M.view.sec(b, '<div class="lp-filter">' + ui.filter(M.view.bar()) + '</div><div id="lp-apps" class="row card-container"></div><div id="lp-paging" class="gpaging"></div>');
            },
            // daftar dari tabel (berita, event, galeri): pencarian, paging, modal; boleh dipakai berkali-kali; baris Nonaktif = draf
            daftar: function(b) {
                var k = String(b.id || b.tb), st = (M.st.daftar = M.st.daftar || {})[k] = { b: b, q: '', page: 1 };
                return M.view.sec(Object.assign({ teks: '' }, b), '<p><input type="search" class="lp-cari" placeholder="' + e(b.cari || 'Cari') + '" aria-label="' + e(b.cari || 'Cari') + '" oninput="' +
                    M.nama + ".controller.daftarCari('" + e(k) + "', this.value)\"></p><div id=\"lp-d-" + e(k) + '">' + M.view.daftarIsi(k, st) + '</div>');
            },
            tag: function(b) { return M.view.sec(b, '<div class="lp-tags">' + b.item.map(function(x) { return '<span>' + e(x) + '</span>'; }).join('') + '</div>'); },
            harga: function(b) {
                var btn = function(t, pick) { return ui.btn(t[0], 'cart', M.nama + ".controller.buka('" + e(t[1]) + "')", true, pick ? 'Edit' : 'Info'); };
                var paket = b.paket.map(function(p) {
                    return M.view.kartu(p.ikon, e(p.nama), (p.tag ? '<span class="badge">' + e(p.tag) + '</span>' : '') + '<div class="kpi-val">' + ui.uang(p.harga) + '</div><small>' + e(p.ket) + '</small>' +
                        M.view.ul(p.isi, 'check') + btn(p.tombol, p.pick), { kelas: p.pick ? 'lp-pick' : '', ik: M.model.ik(p, b) });
                }).join('');
                var s = b.khusus, khusus = s ? M.view.kartu(s.ikon, e(s.nama), '<p>' + e(M.model.teks(s.teks)) + '</p><div class="kpi-val">' + ui.uang(s.harga) + '</div>' + btn(s.tombol), { kol: 'col-1-1', ik: M.model.ik(s, b) }) : '';
                return M.view.sec(b, '<div class="row card-container">' + paket + '</div>' + (khusus ? '<div class="row card-container">' + khusus + '</div>' : '') + (b.catatan ? '<p class="lp-sub">' + e(b.catatan) + '</p>' : ''));
            },
            faq: function(b) {
                return M.view.sec(b, '<div class="lp-faq">' + b.item.map(function(q, i) {
                    return '<div class="lp-faq-item" id="lp-q' + i + '"><button type="button" aria-expanded="false" onclick="' + M.nama + '.controller.faq(' + i + ')">' + e(q[0]) + '<i></i></button><p>' + e(q[1]) + '</p></div>';
                }).join('') + '</div>');
            },
            // kartu ajakan: ikon latar besar (b.ikon, bawaan donat) di posisi b.ikonPos
            cta: function(b) {
                return '<div class="lp-cta' + M.model.kelasPos(M.model.pos(b.ikonPos)) + '"' + (b.id ? ' id="' + e(b.id) + '"' : '') + '><img data-src="?' + e(b.ikon || 'donat') + '/460x460" alt=""><h2>' + e(b.judul) + '</h2><p>' + e(b.teks) + '</p><div>' + b.tombol.map(M.view.tombol).join('') + '</div></div>';
            }
        },

        // kartu satu aplikasi katalog; ikon menurut kelompok
        app: function(r, k) {
            var ik = (k.ikon && k.ikon[r[k.per]]) || k.ikonBawaan || 'database', u = A.demo + r[k.kunci];
            return M.view.kartu(ik, e(r.nama), '<p>' + e(r[k.desk]) + '</p><small>' + e(u.replace(/^https?:\/\//, '')) + '</small>' +
                ui.btn(k.tombol, 'next', M.nama + (k.modal ? '.controller.detail(' + Number(r.id) + ')' : ".controller.buka('" + e(u) + "')"), true, 'Info'), { kol: 'col-1-2', ik: M.model.ik(null, k) });
        }
    };

    M.view.daftarGambar = function(f, alt) { f = String(f || ''); return /^(https:\/\/|data:image\/|\/)/.test(f) ? '<img src="' + e(f) + '" alt="' + e(alt) + '" loading="lazy">' : ''; };
    M.view.daftarBaris = function(st) {   // baris tersaring dan terurut; dipakai daftar dan modal
        var b = st.b, q = st.q.trim().toLowerCase();
        return ui.baris(b.tb).filter(function(r) { return r.status !== 'Nonaktif' && (!q || [r.nama, r[b.tgl], r[b.kolomTeks]].concat((b.rincian || []).map(function(c) { return r[c]; })).join(' ').toLowerCase().indexOf(q) >= 0); })
            .sort(function(x, y) { return String(y[b.tgl]).localeCompare(String(x[b.tgl])); });
    };
    M.view.daftarIsi = function(k, st) {
        var b = st.b, rows = M.view.daftarBaris(st), rpp = b.rpp || 6, np = Math.max(1, Math.ceil(rows.length / rpp));
        st.page = Math.min(Math.max(1, st.page), np);
        var item = rows.slice((st.page - 1) * rpp, st.page * rpp).map(function(r) {
            return ui.kartu(b.ikon || '', e(r.nama), M.view.daftarGambar(r[b.foto], r.nama) + (b.tgl ? '<small>' + e(r[b.tgl]) + '</small>' : '') + (b.kolomTeks ? '<p class="lp-ringkas">' + e(r[b.kolomTeks]) + '</p>' : ''),
                { latar: !!b.ikon, kelas: 'lp-item', klik: M.nama + ".controller.daftarBuka('" + e(k) + "', " + Number(r.id) + ')' });
        });
        var ke = function(p) { return M.nama + ".controller.daftarHalaman('" + e(k) + "', " + p + ')'; };
        return (item.length ? ui.kisi(item, b.kolom || 3) : '<p>Tidak ada yang cocok.</p>') +
            (np > 1 ? '<div class="aksi-bar">' + ui.btn('Sebelumnya', 'prev', ke(st.page - 1), st.page > 1, 'Info') + '<span>Halaman ' + st.page + ' dari ' + np + '</span>' + ui.btn('Berikutnya', 'next', ke(st.page + 1), st.page < np, 'Info') + '</div>' : '');
    };

    M.controller = {
        daftarGambarUlang: function(k) { var el = d.gebi('lp-d-' + k); if (el) { el.innerHTML = M.view.daftarIsi(k, M.st.daftar[k]); ui.gambar(); } },
        daftarCari: function(k, q) { var st = M.st.daftar[k]; st.q = q; st.page = 1; M.controller.daftarGambarUlang(k); },
        daftarHalaman: function(k, p) { M.st.daftar[k].page = p; M.controller.daftarGambarUlang(k); },
        daftarBuka: function(k, id) {
            var st = M.st.daftar[k], b = st.b, rows = M.view.daftarBaris(st), i = rows.map(function(x) { return Number(x.id); }).indexOf(Number(id)), r = rows[i]; if (!r) { return; }
            var geser = function(n) { return M.nama + ".controller.daftarBuka('" + e(k) + "', " + Number(rows[(i + n + rows.length) % rows.length].id) + ')'; };
            lp.tutupDetail();
            var asal = document.activeElement, o = document.createElement('div');
            var info = [b.tgl].concat(b.rincian || []).map(function(c) { return r[c]; }).filter(Boolean).join(', ');
            o.id = 'lp-detail'; o.className = 'depan konfirm';
            o.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + e(r.nama) + '"><div class="row modalbar"><span class="kiri">' + e(r.nama) + '</span>' +
                '<button type="button" class="merah" title="Tutup" onclick="lp.tutupDetail()">x</button></div><div class="row modalcontent lp-isi">' + M.view.daftarGambar(r[b.foto], r.nama) +
                '<small>' + e(info) + '</small>' + (b.kolomTeks ? '<p>' + e(r[b.kolomTeks]) + '</p>' : '') + (rows.length > 1 ? '<div class="lp-geser"><button type="button" class="button" data-geser="ArrowLeft" aria-label="Sebelumnya" onclick="' + geser(-1) + '">&#8249;</button><span>' + (i + 1) + ' dari ' + rows.length +
                '</span><button type="button" class="button" data-geser="ArrowRight" aria-label="Berikutnya" onclick="' + geser(1) + '">&#8250;</button></div>' : '') +
                '<div class="gButton kanan">' + ui.btn('Tutup', 'x', 'lp.tutupDetail()', true, 'Cancel') + '</div></div></div>';
            o.onclick = function(ev) { if (ev.target === o) { lp.tutupDetail(); if (asal) { asal.focus(); } } };
            var x0 = null;   // usap kiri/kanan di layar sentuh
            o.ontouchstart = function(ev) { x0 = ev.touches[0].clientX; };
            o.ontouchend = function(ev) { var dx = x0 === null ? 0 : ev.changedTouches[0].clientX - x0; var t = Math.abs(dx) > 50 && o.querySelector('[data-geser="' + (dx > 0 ? 'ArrowLeft' : 'ArrowRight') + '"]'); if (t) { t.click(); } };
            document.body.appendChild(o);
            ui.gambar(); o.querySelector('[data-action="Cancel"]').focus();
        },
        // palet di body (bukan .lp-solo): svg.js membaca warna ikon dari body, jadi harus dipasang SEBELUM html disisipkan
        tema: function() {
            var w = M.model.tema('palet');
            if (w) { document.body.setAttribute('data-palet', w); } else { document.body.removeAttribute('data-palet'); }
        },
        // html seluruh halaman (menu atas, hero, bagian, footer); palet dipasang lebih dulu karena svg.js membaca warna dari body
        html: function() {
            window.lpAktif = A;   // gen.js (ilustrasi hero) membaca konfigurasi aktif dari sini bila tidak ada appLanding
            M.controller.tema();
            var sim = cari1('sim'); if (sim) { M.st.sim = M.model.simAwal(sim); }
            M.st.list.page = 1;
            // slider di atas (bawaan) kecuali ada bagian {"tipe":"slide"}: slider dirender di urutan itu
            var slideDiBagian = A.bagian.some(function(b) { return b.tipe === 'slide'; });
            // tipe bagian: bawaan mesin (M.view.bagian), lalu A.tipe[tipe](b, M) dari pemakai mesin (mis. kpi dan menu di beranda)
            var tipe = function(t) { return M.view.bagian[t] || (A.tipe || {})[t] || function() { return ''; }; };
            return '<div class="lp lp-solo' + ((A.hero || {}).ponsel === 'latar' ? ' lp-hp-latar' : '') + '"' + M.view.atribut() + M.view.ukuran() + '>' + M.view.navbar() + (slideDiBagian ? '' : M.view.slider()) +
                A.bagian.map(function(b) { return M.view.jarak(b, tipe(b.tipe)(b, M)); }).join('') + M.view.footer() + '</div>';
        },
        // langkah sesudah html masuk ke halaman
        pasang: function() {
            M.controller.logo();
            if (d.gebi('lp-apps')) { M.controller.draw(); }
            ui.gambar(); ui.sliderMulai(); if (A.seo !== false) { M.controller.seo(); } M.controller.gerak(); M.controller.tinggiPonsel();
            var minta = M.st.minta, k = cari1('katalog'); M.st.minta = '';
            if (minta) { M.model.all().filter(function(r) { return M.model.slug(r[k.kunci]) === minta; }).slice(0, 1).forEach(function(r) { M.controller.detail(r.id); }); }
        },
        // modal rincian satu baris katalog (katalog.modal); gaya modal bersama style.css
        detail: function(id) {
            var k = cari1('katalog'), r = M.model.all().filter(function(x) { return x.id == id; })[0]; if (!r) { return; }
            lp.tutupDetail();
            var o = document.createElement('div'), u = String(r[k.kunci]);
            // alamat tujuan: kunci yang sudah berupa URL dipakai apa adanya, selain itu demo + kunci (sama dengan kartu)
            var luar = /^https?:\/\//i.test(u), tuju = luar ? u : (A.demo || '') + u;
            o.id = 'lp-detail'; o.className = 'depan konfirm';
            o.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><div class="row modalbar"><span class="kiri">' + e(r.nama) + '</span>' +
                '<button type="button" class="merah" title="Tutup" onclick="lp.tutupDetail()">x</button></div>' +
                '<div class="row modalcontent"><div class="info"><small>' + e(r[k.per]) + '</small><p>' + e(r[k.desk]) + '</p>' +
                (/^https?:\/\//i.test(tuju) ? '<small>' + e(tuju.replace(/^https?:\/\//i, '')) + '</small>' : '') + '</div>' +
                '<div class="gButton kanan">' + (/^https?:\/\//i.test(tuju) ? ui.btn(e(k.buka || (luar ? 'Buka sumber' : 'Buka halaman')), 'next', M.nama + ".controller.buka('" + e(tuju) + "')", true, 'Info') : '') +
                ui.btn('Tutup', 'x', 'lp.tutupDetail()', true, 'Cancel') + '</div></div></div>';
            o.onclick = function(ev) { if (ev.target === o) { lp.tutupDetail(); } };
            document.body.appendChild(o);
            lp.alamat('?p=' + M.model.slug(u));
            ui.gambar(); o.querySelector('[data-action="Cancel"]').focus();
        },
        // hero.ponsel = "latar": tinggi slide ponsel = teks slide terpanjang (hero.tinggiPonsel tetap didahulukan)
        tinggiPonsel: function() {
            if (lp.lepasPonsel) { lp.lepasPonsel(); lp.lepasPonsel = null; }
            var h = A.hero || {}, w = d.gebi('content').querySelector('.lp-solo');
            if (!w || h.ponsel !== 'latar' || h.tinggiPonsel) { return; }
            var ponsel = window.matchMedia('(max-width:700px)'), teks = Array.prototype.slice.call(w.querySelectorAll('.lp-slide>.lp-slide-text'));
            var atur = function() {
                var split = teks.length && teks.every(function(t) { return !t.parentNode.matches('.lh-tengah,.lh-polos,.lh-foto'); });
                var tinggi = split && Math.max.apply(null, teks.map(function(t) { return t.offsetHeight; }));
                if (ponsel.matches && tinggi) { w.style.setProperty('--lpH', (tinggi + 96) + 'px'); } else { w.style.removeProperty('--lpH'); }
            };
            var lihat = window.ResizeObserver && new ResizeObserver(atur);
            if (lihat) { teks.forEach(function(t) { lihat.observe(t); }); }
            ponsel.addEventListener('change', atur);
            lp.lepasPonsel = function() { ponsel.removeEventListener('change', atur); if (lihat) { lihat.disconnect(); } };
            atur();
        },
        landing: function() { d.gebi('content').innerHTML = M.controller.html(); M.controller.pasang(); },
        view: function() { M.controller.landing(); },
        // parallax dan interaksi (appLanding.gerak); mati bila tidak diisi atau pengguna memilih prefers-reduced-motion. Pendengar lama dilepas tiap render.
        //   hero:  geser  = foto dan ikon latar hero bergeser lebih lambat dari gulir
        //   latar: geser  = ikon latar bagian bergeser berbeda dari isinya
        //   teks:  geser  = teks hero dan judul bagian bergerak lebih cepat dari gulir (teks hero juga memudar)
        //   kartu: angkat = kartu miring dan terangkat sedikit mengikuti kursor (mouse saja; kartu simulasi dikecualikan)
        gerak: function() {
            var s = M.st, root = d.gebi('content').querySelector('.lp-solo');
            if (s.gOff) { s.gOff(); s.gOff = null; }
            var h = M.model.gerak('hero'), l = M.model.gerak('latar'), k = M.model.gerak('kartu'), t = M.model.gerak('teks');
            if (!root || !(h || l || k || t) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { return; }
            var off = [], tunggu = false, kelas = [];
            var jepit = function(v, m) { return Math.max(-m, Math.min(m, v)); };
            var semua = function(sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };
            var geser = function(x, y) { x.style.setProperty('--gy', y.toFixed(1) + 'px'); };
            var hitung = function() {
                tunggu = false; var vh = window.innerHeight || 800;
                if (h) {
                    semua('.lp-foto', function(x) { var r = x.parentNode.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; } geser(x, jepit(-r.top * .3, r.height * .19)); });
                    semua('.lp-hero-bg', function(x) { var r = (x.closest('.lp-slider') || x.parentNode).getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; } geser(x, jepit(-r.top * .3, 110)); });
                }
                if (l) { semua('.lp-latar', function(x) { var r = x.parentNode.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; } geser(x, jepit((vh / 2 - r.top - r.height / 2) * .2, 140)); }); }
                if (t) {
                    // teks hero naik lebih cepat dari gulir dan memudar saat slide meninggalkan layar
                    semua('.lp-slide-text', function(x) {
                        var r = (x.closest('.lp-slider') || x.parentNode).getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; }
                        geser(x, jepit(r.top * .25, 90)); x.style.setProperty('--go', Math.max(0, Math.min(1, 1 + r.top / (r.height * .8))).toFixed(2));
                    });
                    // judul bagian (label, h2, subteks) bergerak sedikit lebih cepat dari gulir; posisi dihitung dari bagian induk agar tidak ikut tergeser oleh transform sendiri
                    semua('.lp-section .lp-pill, .lp-section h2, .lp-section .lp-sub', function(x) {
                        var r = x.closest('.lp-section').getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) { return; }
                        geser(x, jepit((r.top + 80 - vh * .6) * .1, 45));
                    });
                }
            };
            var jadwal = function() { if (!tunggu) { tunggu = true; window.requestAnimationFrame(hitung); } };
            if (h) { kelas.push('lp-g-hero'); }
            if (l) { kelas.push('lp-g-latar'); }
            if (t) { kelas.push('lp-g-teks'); }
            if (h || l || t) {
                // capture: event scroll tidak menggelembung, jadi tanpa capture gulir di dalam wadah (.main, .content) tidak terdeteksi; load = hitung ulang setelah gambar dan font selesai
                window.addEventListener('scroll', jadwal, { passive: true, capture: true }); window.addEventListener('resize', jadwal); window.addEventListener('load', jadwal);
                off.push(function() { window.removeEventListener('scroll', jadwal, true); window.removeEventListener('resize', jadwal); window.removeEventListener('load', jadwal); });
                hitung();
            }
            if (k) {
                kelas.push('lp-g-kartu');
                var kar = function(ev) {
                    if (ev.pointerType && ev.pointerType !== 'mouse') { return; }
                    var c = ev.target.closest && ev.target.closest('.card.shadow:not(.lp-diam)'); if (!c) { return; }
                    var r = c.getBoundingClientRect();
                    c.style.setProperty('--ry', (((ev.clientX - r.left) / r.width - .5) * 8).toFixed(2) + 'deg');
                    c.style.setProperty('--rx', ((.5 - (ev.clientY - r.top) / r.height) * 8).toFixed(2) + 'deg');
                    c.style.setProperty('--ty', '-4px');
                };
                var lepas = function(ev) {
                    var c = ev.target.closest && ev.target.closest('.card.shadow');
                    if (c && !c.contains(ev.relatedTarget)) { ['--rx', '--ry', '--ty'].forEach(function(p) { c.style.removeProperty(p); }); }
                };
                root.addEventListener('pointermove', kar); root.addEventListener('pointerout', lepas);
                off.push(function() { root.removeEventListener('pointermove', kar); root.removeEventListener('pointerout', lepas); });
            }
            kelas.forEach(function(c) { root.classList.add(c); });
            s.gOff = function() { off.forEach(function(f) { f(); }); kelas.forEach(function(c) { root.classList.remove(c); }); };
        },
        // ikon logo di depan nama merek pada navbar (appLanding.logo = nama ikon); mencari elemen daun yang teksnya = merek, tanpa bergantung pada kelas ui.navbar
        logo: function() {
            var nb = d.gebi('lpnav'); if (!A.logo || !nb) { return; }
            var el = Array.prototype.slice.call(nb.querySelectorAll('*')).filter(function(x) { return !x.children.length && x.textContent.trim() === A.merek; })[0];
            if (el) { el.insertAdjacentHTML('afterbegin', '<span class="lp-logo"><img data-src="?' + e(A.logo) + '/28x28" alt=""></span>'); }
        },

        // tujuan tombol: #id = gulir, http(s) = tab baru, selain itu pindah halaman
        buka: function(u) {
            u = M.model.alamat(u);
            if (u.charAt(0) === '#') { ui.gulir(u.slice(1)); }
            else if (/^https?:/.test(u)) { window.open(u, '_blank', 'noopener'); }
            // kunci menu (menuData.rute) atau rute kit app/modul/halaman: pindah di dalam aplikasi, bukan muat ulang
            else if (window.menu && menu.RUTE && menu.RUTE[u] && window.navigate) { navigate(menu.RUTE[u]); }
            else if (window.navigate && /^[\w-]+\/[\w-]+\/[\w-]+$/.test(u)) { navigate(u); }
            else if (u) { window.location.href = u; }
        },
        faq: function(i) {
            var el = d.gebi('lp-q' + i); if (!el) { return; }
            var on = !el.classList.contains('open');
            el.classList.toggle('open', on); el.querySelector('button').setAttribute('aria-expanded', on ? 'true' : 'false');
        },
        // JSON-LD dari data yang sama (pengganti blok statis); ditulis ulang tiap render
        seo: function() {
            var s = d.gebi('lp-ld');
            if (!s) { s = document.createElement('script'); s.id = 'lp-ld'; s.type = 'application/ld+json'; document.head.appendChild(s); }
            s.textContent = JSON.stringify(M.model.ld());
        },

        // ---- katalog ----
        filter: function(k, v) { ui.filterSet(M.st.f, M.st.list, k, v, M.view.defs()); M.controller.draw(); },
        kset: function(k, v) { ui.query(M.st.list, k, v); M.controller.draw(); },
        go: function(n) { M.st.list.page = n; M.controller.draw(); },
        draw: function() {
            var k = cari1('katalog'), l = M.st.list, rows = M.model.rows(), np = Math.max(1, Math.ceil(rows.length / l.rpp));
            if (l.page > np) { l.page = np; }
            ui.filter(M.view.bar(), true);
            d.gebi('lp-apps').innerHTML = rows.length ? rows.slice((l.page - 1) * l.rpp, l.page * l.rpp).map(function(r) { return M.view.app(r, k); }).join('') : '<p>Tidak ada aplikasi yang cocok. Coba kata kunci lain.</p>';
            ui.paging('lp-paging', l.page, np, rows.length, l.rpp, '' + M.nama + '.controller.go');
            ui.gambar();
        },

        // ---- simulasi alur ----
        simGambar: function() { d.gebi('lp-sim-isi').innerHTML = M.view.simIsi(); ui.gambar(); },
        simTambah: function() {
            var s = cari1('sim').sim, st = M.st.sim;
            st.seq++;
            st.tiket.push({ no: s.awalan + ('00' + st.seq).slice(-3), nama: s.nama[st.seq % s.nama.length], status: s.status[0], lk: 0 });
            while (st.tiket.length > s.maks) { st.tiket.shift(); }
            M.controller.simGambar();
        },
        simLanjut: function() {
            var s = cari1('sim').sim, st = M.st.sim, S = s.status;
            var cur = st.tiket.filter(function(t) { return t.status === S[1]; })[0], nxt;
            if (cur) { cur.status = S[2]; }
            nxt = st.tiket.filter(function(t) { return t.status === S[0]; })[0];
            if (nxt) { nxt.status = S[1]; nxt.lk = st.lk; st.lk = st.lk >= s.loket ? 1 : st.lk + 1; }
            M.controller.simGambar();
        }
    };

    return M;
    };
})();

/* ui.bunyi: suara bawaan peramban (tanpa berkas audio), dipakai bersama.
   siapkan(mode) dipanggil dari klik agar peramban mengizinkan suara; main(jenis, teks, mode).
   jenis: "ok" | "telat" | "ganda" | "galat"; mode: "nada" (bawaan), "bicara" (nada + ucapan teks), atau false. */
ui.bunyi = {
    audio: null,
    nada: { ok: [880, 1320], telat: [660, 660], ganda: [440], galat: [220, 180] },
    siapkan: function(mode) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (mode === false || !AC) { return; }
        if (!ui.bunyi.audio) { ui.bunyi.audio = new AC(); }
        if (ui.bunyi.audio.state === 'suspended') { ui.bunyi.audio.resume(); }
    },
    main: function(jenis, teks, mode) {
        if (mode === false) { return; }
        var audio = ui.bunyi.audio;
        if (audio) {
            (ui.bunyi.nada[jenis] || ui.bunyi.nada.ok).forEach(function(hz, i) {
                var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.18;
                o.frequency.value = hz; g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
                o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.16);
            });
        }
        if (navigator.vibrate) { navigator.vibrate(jenis === 'ok' ? 100 : [100, 80, 100]); }
        if (mode === 'bicara' && teks && window.speechSynthesis) {
            var u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID';
            speechSynthesis.cancel(); speechSynthesis.speak(u);
        }
    }
};
