// periksa.js - pemeriksaan sebelum serah terima (alat pemelihara kit, tidak dimuat aplikasi).
// Pakai: node alat/periksa.js <folder-aplikasi> [--palet=<nama>]   (dijalankan dari akar kit)
// Memeriksa menu wajib, kunci appBeranda, akses, rute, tabel, kolom, dan hitungan. Bukan pengganti uji peramban.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2];
const PALET = (process.argv.find(a => a.startsWith('--palet=')) || '--palet=laut').slice(8);
if (!dir) { console.error('Pakai: node alat/periksa.js <folder-aplikasi>'); process.exit(2); }

const salah = [], cek = (ok, pesan) => { if (!ok) { salah.push(pesan); } return !!ok; };
const data = fs.readdirSync(dir).filter(f => f.endsWith('.data.js'));
if (data.length !== 1) { console.error('Harus ada tepat satu berkas <aplikasi>.data.js di ' + dir); process.exit(1); }
// document tiruan: sekolah/config.js masih memuat satu pendengar DOMContentLoaded (pengecualian lama)
const c = vm.createContext({ window: {}, document: { addEventListener() {} } });
[path.join(__dirname, '..', 'dataset.js'), path.join(dir, data[0]), path.join(dir, 'config.js')]
    .forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), c, { filename: f }));

const { dataset: D, appInfo, appAkses: A, appModul: M, appHitung: H, appLaporan: L, appCetak: C, appBeranda: B, menuData: N } = c;
if (!cek(D && appInfo && M && N && B, 'dataset, appInfo, appModul, appBeranda, atau menuData tidak ada')) { selesai(); }

if (!cek(H && L && C, 'appHitung, appCetak, dan appLaporan wajib dideklarasikan (boleh {})')) { selesai(); }

const rute = N.rute, nav = N.nav, anak = n => nav.filter(x => x.parent_id === n.id);
const kunciTampil = nav.map(x => x.url).filter(Boolean);

// menu wajib
['beranda', 'dashboard', 'profil'].forEach(k => {
    cek(rute[k] === 'beranda/' + k + '/1', 'rute "' + k + '" harus "beranda/' + k + '/1"');
    cek(kunciTampil.includes(k), 'menu "' + k + '" tidak ada di menuData.nav');
});
const unduh = Object.keys(M).find(k => M[k].tb === 'unduhan');
cek(D.unduhan, 'tabel "unduhan" tidak ada di berkas data');
cek(unduh && M[unduh].kartu, 'appModul untuk tabel "unduhan" (dengan "kartu") tidak ada');
cek(unduh && kunciTampil.includes(unduh + '-' + unduh), 'menu Unduhan tidak ada di menuData.nav');
const grup = nama => nav.find(x => x.parent_id === 0 && x.nama === nama);
cek(grup('Data Master') && anak(grup('Data Master')).length, 'grup menu "Data Master" beserta isinya tidak ada');
cek(grup('Laporan') && anak(grup('Laporan')).some(x => String(x.url).startsWith('lap-')), 'grup menu "Laporan" beserta laporan "lap-..." tidak ada');

// rute dan menu berpasangan
kunciTampil.forEach(k => cek(rute[k], 'menu url "' + k + '" tidak ada di menuData.rute'));
Object.values(rute).forEach(r => {
    const [mod, fungsi] = r.split('/');
    if (mod === 'lap') { cek(L[fungsi], 'rute "' + r + '": appLaporan.' + fungsi + ' tidak ada'); }
    else if (mod.startsWith('m_')) { cek(M[mod], 'rute "' + r + '": appModul.' + mod + ' tidak ada'); }
});
const slot = new Set(nav.filter(x => x.parent_id === 0).map(x => x.slot));
cek(slot.size <= 5 && !slot.has(undefined), 'setiap menu utama harus punya "slot", paling banyak 5 slot');

// tabel, kolom, hitungan
const kol = (tb, k, di) => {
    if (String(k).startsWith('#')) { return cek(H[k.slice(1)] && H[k.slice(1)].tb === tb, di + ': hitungan "' + k + '" tidak ada untuk tabel ' + tb); }
    return cek(D[tb] && D[tb].tipe.some(t => t.id === k), di + ': kolom "' + k + '" tidak ada di tabel ' + tb);
};
Object.keys(D).forEach(tb => D[tb].tipe.filter(t => t.nama === 'ref').forEach(t => {
    if (!cek(D[t.arr], tb + '.' + t.id + ': tabel acuan "' + t.arr + '" tidak ada')) { return; }
    D[tb].data.forEach(r => cek(!r[t.id] || D[t.arr].data.some(x => x.id === r[t.id]), tb + ' id ' + r.id + ': ' + t.id + ' = ' + r[t.id] + ' tidak ditemukan'));
}));
Object.entries(M).forEach(([k, m]) => {
    if (cek(D[m.tb], k + ': tabel "' + m.tb + '" tidak ada')) { (m.cols || []).concat(m.filter || [], m.cari || []).forEach(x => kol(m.tb, x, k)); }
});
Object.entries(L).forEach(([k, l]) => { kol(l.tb, l.per, 'appLaporan.' + k); (l.kolom || []).forEach(x => x[1] && kol(l.tb, x[1], 'appLaporan.' + k)); if (l.chip) { kol(l.tb, l.chip, 'appLaporan.' + k); } });
Object.entries(C).forEach(([k, x]) => [x.nomor, x.tanggal, x.terbilang].concat(x.meta || [], x.ringkas || []).filter(Boolean).forEach(y => kol(x.tb, y, 'appCetak.' + k)));

// beranda dan dashboard: diperiksa per peran yang menunya "*" (atau tanpa peran)
const peran = A ? Object.keys(A.aturan || {}).filter(p => A.aturan[p].menu === '*' || A.aturan[p].menu.includes('dashboard')) : [''];
peran.forEach(p => {
    const b = Object.assign({}, B, (B.peran || {})[p]), di = 'appBeranda' + (p ? ' (peran ' + p + ')' : '');
    ['istilah', 'tunggu', 'tungguTeks', 'slides', 'kpi', 'kpi2', 'bar', 'terbaru'].forEach(k => cek(b[k], di + ': kunci "' + k + '" tidak ada'));
    (b.kpi || []).concat(b.kpi2 || []).filter(x => !x.tunggu).forEach(x => { if (cek(D[x.tb], di + ': KPI "' + x.nama + '": tabel tidak ada')) { if (x.jumlah) { kol(x.tb, x.jumlah, di); } Object.keys(x.saring || {}).forEach(y => kol(x.tb, y, di)); } });
    if (b.bar) { kol(b.bar.tb, b.bar.per, di + '.bar'); kol(b.bar.tb, b.bar.jumlah, di + '.bar'); }
    if (b.terbaru) { kol(b.terbaru.tb, b.terbaru.tgl, di + '.terbaru'); b.terbaru.kolom.forEach(x => kol(b.terbaru.tb, x, di + '.terbaru')); }
});

// palet, beranda lengkap, dan aksen (INSTRUKSI 0.4.1 dan 0.4.2)
const WAJIB = { kartu: 'item', langkah: 'langkah', faq: 'item' };
[''].concat(B.peran && B.peran.tamu ? ['tamu'] : []).forEach(p => {
    const b = Object.assign({}, B, (B.peran || {})[p]), di = 'beranda' + (p ? ' (peran ' + p + ')' : '');
    cek((b.tema || {}).palet === PALET, di + ': tema.palet harus "' + PALET + '"');
    cek((b.slides || []).length >= 3, di + ': slides minimal 3');
    ['kpi', 'menu', 'kartu', 'langkah', 'faq', 'cta'].forEach(t => {
        const x = (b.bagian || []).find(y => y.tipe === t);
        if (cek(x, di + ': bagian "' + t + '" tidak ada') && WAJIB[t]) { cek((x[WAJIB[t]] || []).length >= 3, di + ': bagian "' + t + '" minimal 3 isi'); }
    });
    cek((b.kpi || []).length >= 4, di + ': kpi minimal 4');
    cek(b.hero && b.hero.gen, di + ': hero.gen tidak ada');
    cek(b.gerak, di + ': gerak tidak ada');
});
cek(c.appAksen && (c.appAksen.latar || []).length, 'appAksen.latar tidak ada');
cek(c.appAksenPalet && c.appAksenPalet[PALET], 'appAksenPalet.' + PALET + ' tidak ada');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
['landing.css', 'svg/gen.data.js', 'svg/gen.js', 'landing.js', 'aksen.js'].forEach(f => cek(html.includes('/' + f), 'index.html tidak memuat ' + f));
if (PALET === 'laut') { cek(/name="theme-color" content="#064789"/i.test(html), 'index.html: theme-color harus #064789'); }

// PWA dan Open Graph (INSTRUKSI 0.4.3)
const sw = path.join(dir, 'sw.js');
cek(fs.existsSync(sw) && fs.readFileSync(sw, 'utf8').includes('pwa/sw-kit.js'), 'sw.js tidak ada atau tidak memuat pwa/sw-kit.js');
cek(html.includes('/pwa.js') && html.indexOf('config.js') < html.indexOf('/pwa.js'), 'index.html harus memuat pwa.js setelah config.js');
['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'twitter:card', 'twitter:image'].forEach(k => {
    const m = html.match(new RegExp('<meta (?:property|name)="' + k + '" content="([^"]+)"'));
    if (cek(m, 'index.html: meta ' + k + ' tidak ada') && /url|image/.test(k)) { cek(m[1].startsWith('https://') && !m[1].includes('<'), 'index.html: ' + k + ' harus URL https absolut'); }
});

// akses
if (appInfo.login) {
    if (cek(A, 'appInfo.login true tetapi appAkses tidak ada')) {
        ['tb', 'email', 'peran', 'admin', 'bawaan', 'bebas', 'aturan', 'akunDemo'].forEach(k => cek(A[k], 'appAkses.' + k + ' tidak ada'));
        cek(D[A.tb], 'tabel akun "' + A.tb + '" tidak ada');
        [A.admin, A.bawaan].forEach(p => cek(A.aturan && A.aturan[p], 'appAkses.aturan["' + p + '"] tidak ada'));
        Object.entries(A.aturan || {}).forEach(([p, a]) => a.menu !== '*' && a.menu.forEach(k => cek(rute[k], 'appAkses.aturan.' + p + ': menu "' + k + '" tidak ada di rute')));
        (A.akunDemo || []).forEach(u => cek(D[A.tb] && D[A.tb].data.some(r => r[A.email] === u.email && r[A.peran] === u.peran), 'akunDemo ' + u.email + ' tidak cocok dengan tabel ' + A.tb));
    }
}
selesai();

function selesai() {
    if (salah.length) { console.log('GAGAL (' + salah.length + '):\n- ' + salah.join('\n- ')); process.exit(1); }
    console.log('LOLOS: ' + dir); process.exit(0);
}
