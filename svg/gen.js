/* svg/gen.js - generator ilustrasi niche (konsep svg.js + benda-generator): <img data-gen="slug/varian/mode"> diganti <svg> inline sebelum dilukis.
   Gaya benda-generator: latar gradien dengan bulatan kabur dan kilau, lantai, satu benda utama besar di tengah + 1 sampai 4 benda pendukung kiri-kanan,
   sebagian melayang dan miring, bayangan di lantai. Benda-benda itu mewakili SATU kegiatan (kasir, parkir, klinik, ...).
   Data dibaca dari genData (svg/gen.data.js): props (bentuk 100x100), benda[slug] = "utama,pendukung,..." (gaya benda), meta[prop] = [melayang, y alas],
   niche[slug] = "scene|tengah,kiri,kanan" (cadangan untuk slug yang belum punya benda[slug]).
   Pemakaian: <img data-gen="kasir"> | <img data-gen="kasir/3"> (varian 3) | <img data-gen="kasir/0/prop"> (hanya benda utama, persegi).
   varian 0 = bawaan (urutan benda sesuai data); varian 1..n = benda utama dan susunan diacak, cermin, warna latar (deterministik: slug + varian selalu sama).
   Segmen ke-4 "slice" (<img data-gen="kasir/0/scene/slice">) = gambar memenuhi kotaknya dan dipotong (cover), untuk latar.
   Hero landing: bila appLanding.hero.layout = "foto" dan hero.gen (atau slides[].gen) berisi "slug/varian/mode", tiap .lp-slide diberi latar <img data-gen> + lapisan gelap (hero.gelap, 0 sampai 1);
   dilewati bila slide sudah punya .lp-hero-gen. Tanpa kunci itu, tidak ada yang berubah. Pada slide itu:
     - parallax dijalankan di sini (appLanding.gerak.hero = "geser" | "zoom", gerak.kuat 0.05 sampai 1), karena kit hanya menggerakkan hero.foto, bukan ilustrasi ini;
     - ikon dekorasi layout split (art) disembunyikan agar tidak menimpa ilustrasi.
   JS: gen.svg(slug, {v, mode, label, vars, slice, jumlah}) -> teks svg; gen.uri(...) -> data URI; gen.slugs(); gen.render(root); gen.parallax() (hitung ulang posisi).
   Warna hanya variabel tema (ikut tema aktif). Pustaka bersama: hanya boleh bertambah. */
(function() {
    var G = function() { return (typeof genData !== 'undefined') ? genData : { tone: [], scenes: {}, props: {}, niche: {} }; };
    var NS = 'http://www.w3.org/2000/svg', W = 600, H = 400, FLOOR = 332;
    // gradien latar per varian warna: [atas, bawah]; 0 memakai tone 7 dan 8 dari data
    var BGG = [null, ['color-mix(in srgb, var(--pColor) 56%, white)', 'color-mix(in srgb, var(--pColor) 86%, white)'], ['color-mix(in srgb, var(--pColor) 30%, white)', 'color-mix(in srgb, var(--pColor) 62%, white)']];

    var hash = function(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    var rng = function(a) { return function() { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    var n = function(v) { return Math.round(v * 10) / 10; };
    var tone = function(t) { var x = G().tone[t]; return x || G().tone[1] || 'var(--pColor)'; };
    var esc = function(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var judul = function(slug) { return String(slug).replace(/-/g, ' ').replace(/^./, function(c) { return c.toUpperCase(); }); };

    // satu operasi -> elemen svg (warna lewat atribut style agar var() dan color-mix() berlaku)
    var op = function(o) {
        var t = o[0], f = function(c, x) { return 'style="fill:' + tone(c) + (x != null ? ';fill-opacity:' + x : '') + '"'; };
        var gr = 'stroke-linecap:round;stroke-linejoin:round';
        if (t === 'r') { return '<rect x="' + o[1] + '" y="' + o[2] + '" width="' + o[3] + '" height="' + o[4] + '"' + (o[6] ? ' rx="' + o[6] + '"' : '') + ' ' + f(o[5], o[7]) + '/>'; }
        if (t === 'c') { return '<circle cx="' + o[1] + '" cy="' + o[2] + '" r="' + o[3] + '" ' + f(o[4], o[5]) + '/>'; }
        if (t === 'e') { return '<ellipse cx="' + o[1] + '" cy="' + o[2] + '" rx="' + o[3] + '" ry="' + o[4] + '" ' + f(o[5], o[6]) + '/>'; }
        if (t === 'p') { return '<path d="' + o[1] + '" ' + f(o[2], o[3]) + '/>'; }
        if (t === 'l') { return '<line x1="' + o[1] + '" y1="' + o[2] + '" x2="' + o[3] + '" y2="' + o[4] + '" style="stroke:' + tone(o[5]) + ';stroke-width:' + o[6] + ';stroke-linecap:round' + (o[7] != null ? ';stroke-opacity:' + o[7] : '') + '"/>'; }
        if (t === 'o') { return '<circle cx="' + o[1] + '" cy="' + o[2] + '" r="' + o[3] + '" style="fill:none;stroke:' + tone(o[4]) + ';stroke-width:' + o[5] + '"/>'; }
        if (t === 's') { return '<path d="' + o[1] + '" style="fill:none;stroke:' + tone(o[2]) + ';stroke-width:' + o[3] + ';' + gr + '"/>'; }
        if (t === 't') { return '<g transform="' + o[1] + '">' + ops(o[2]) + '</g>'; }
        return '';
    };
    var ops = function(a) { return (a || []).map(op).join(''); };
    var prop = function(name) { return ops(G().props[name]); };
    // [melayang, y alas]: prop tanpa meta berdiri di lantai dengan alas di y=100
    var meta = function(name) { var m = (G().meta || {})[name]; return m ? { fly: !!m[0], base: m[1] } : { fly: false, base: 100 }; };

    // niche -> daftar prop (benda utama dulu); slug tanpa benda[slug] memakai niche[slug], slug tak dikenal = kantor umum
    var daftar = function(slug) {
        var g = G(), b = g.benda && g.benda[slug];
        if (b) { return b.split(','); }
        var s = g.niche[slug], pr = (s ? s.split('|')[1] : 'doc,chart,gear').split(',');
        while (pr.length < 3) { pr.push(pr[0]); }
        return pr;
    };

    // varian -> parameter komposisi
    var varian = function(slug, v) {
        v = Math.max(0, Math.floor(Number(v) || 0));
        return v ? { v: v, cermin: v % 2, bg: Math.floor(v / 2) % 3 } : { v: 0, cermin: 0, bg: 0 };
    };
    var gradien = function(id, bg) {
        var c = BGG[bg] || [tone(7), tone(8)];
        return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:' + c[0] + '"/><stop offset="1" style="stop-color:' + c[1] + '"/></linearGradient></defs>';
    };
    // bulatan kabur besar dan kilau kecil (acak tetap per seed)
    var hiasan = function(r, w, h, tinggi) {
        var o = '', i, rr = function(a, b) { return a + (b - a) * r(); };
        for (i = 0; i < 3; i++) { o += '<circle cx="' + n(rr(0, w)) + '" cy="' + n(rr(h * 0.1, h * 0.55)) + '" r="' + n(rr(h * 0.22, h * 0.5)) + '" style="fill:' + tone(2) + ';fill-opacity:' + n(rr(0.1, 0.18) * 100) / 100 + '"/>'; }
        for (i = 0; i < 16; i++) {
            o += i % 2 ? '<circle cx="' + n(rr(10, w - 10)) + '" cy="' + n(rr(10, tinggi)) + '" r="' + n(rr(3, 7)) + '" style="fill:none;stroke:' + tone(3) + ';stroke-width:1.5;stroke-opacity:.3"/>'
                : '<circle cx="' + n(rr(10, w - 10)) + '" cy="' + n(rr(10, tinggi)) + '" r="' + n(rr(2, 4.5)) + '" style="fill:' + tone(3) + ';fill-opacity:.25"/>';
        }
        return o;
    };

    var scene = function(slug, v, jumlah) {
        var V = varian(slug, v), seed = slug + (V.v ? ':' + V.v : ''), R = rng(hash(seed + '|benda')), r = function(a, b) { return a + (b - a) * R(); };
        var id = 'gn' + (hash(seed) % 100000), list = daftar(slug), i, j, tmp;
        if (V.v) { for (i = list.length - 1; i > 0; i--) { j = Math.floor(r(0, i + 1)); tmp = list[i]; list[i] = list[j]; list[j] = tmp; } }
        list = list.slice(0, Math.max(2, Math.min(list.length, +jumlah || list.length)));

        // benda utama besar di tengah; pendukung bergantian kiri dan kanan
        var hx = r(250, 350), items = list.map(function(name, idx) {
            var m = meta(name), s = idx ? r(1.0, 1.5) : r(1.9, 2.3), side = idx % 2 ? -1 : 1;
            var x = idx ? hx + side * (150 + Math.floor((idx - 1) / 2) * r(45, 70) + r(0, 20)) : hx;
            var gy = idx ? r(345, 372) : 348, lift = m.fly ? (idx ? r(50, 110) : r(10, 30)) : 0;
            return { name: name, m: m, s: s, x: Math.max(50, Math.min(W - 50, x)), gy: gy, lift: lift, rot: m.fly ? r(-14, 14) : r(-3, 3) };
        });
        var out = '<rect width="' + W + '" height="' + H + '" style="fill:url(#' + id + ')"/>' + hiasan(R, W, H, 300) +
            '<rect y="' + FLOOR + '" width="' + W + '" height="' + (H - FLOOR) + '" style="fill:' + tone(4) + '"/><rect y="' + FLOOR + '" width="' + W + '" height="4" style="fill:' + tone(1) + ';fill-opacity:.5"/>';
        items.sort(function(a, b) { return a.gy - b.gy; });
        items.forEach(function(it) { out += '<ellipse cx="' + n(it.x) + '" cy="' + n(it.gy + 2) + '" rx="' + n(40 * it.s) + '" ry="' + n(5 * it.s) + '" style="fill:' + tone(4) + ';fill-opacity:' + (it.lift ? '.3' : '.45') + '"/>'; });
        items.forEach(function(it) {
            out += '<g transform="translate(' + n(it.x - 50 * it.s) + ' ' + n(it.gy - it.lift - it.m.base * it.s) + ') scale(' + n(it.s) + ') rotate(' + n(it.rot) + ' 50 50)">' + prop(it.name) + '</g>';
        });
        out = gradien(id, V.bg) + out;
        return V.cermin ? '<g transform="translate(' + W + ' 0) scale(-1 1)">' + out + '</g>' : out;
    };
    // hanya benda utama di atas latar gradien (kartu, ikon besar)
    var satuan = function(slug, v) {
        var V = varian(slug, v), l = daftar(slug), name = l[V.v % l.length], m = meta(name), id = 'gn' + (hash(slug + ':' + V.v + 'p') % 100000), R = rng(hash(slug + ':' + V.v + '|p'));
        var s = 2.2, lift = m.fly ? 26 : 0, gy = 322;
        return gradien(id, V.bg) + '<rect width="400" height="400" rx="40" style="fill:url(#' + id + ')"/>' + hiasan(R, 400, 400, 300).replace(/fill-opacity:\.1\d*/g, 'fill-opacity:.12') +
            '<circle cx="200" cy="190" r="150" style="fill:' + tone(2) + ';fill-opacity:.25"/>' +
            '<ellipse cx="200" cy="' + (gy + 2) + '" rx="' + n(40 * s) + '" ry="' + n(5 * s) + '" style="fill:' + tone(4) + ';fill-opacity:' + (lift ? '.3' : '.45') + '"/>' +
            '<g transform="translate(' + n(200 - 50 * s) + ' ' + n(gy - lift - m.base * s) + ') scale(' + s + ')">' + prop(name) + '</g>';
    };

    var gen = window.gen = {
        // teks <svg> lengkap; o = { v: varian, mode: 'scene' | 'prop', label: teks alternatif, jumlah: 2..5 benda }
        svg: function(slug, o) {
            o = o || {};
            var prop1 = o.mode === 'prop', vb = prop1 ? '0 0 400 400' : '0 0 600 400', lb = o.label || judul(slug);
            var s = '<svg xmlns="' + NS + '" viewBox="' + vb + '"' + (o.slice ? ' preserveAspectRatio="xMidYMid slice"' : '') + ' class="gen-svg" role="img" aria-label="' + esc(lb) + '" style="display:block;width:100%;height:auto;max-width:100%">' +
                (prop1 ? satuan(slug, o.v) : scene(slug, o.v, o.jumlah)) + '</svg>';
            // o.vars = {pColor, pDarkColor, pLightColor}: ganti var(--x) dengan nilainya (untuk gambar berdiri sendiri: data URI, <img src>, yang tidak mewarisi variabel halaman)
            return o.vars ? s.replace(/var\(--(\w+)\)/g, function(m, k) { return o.vars[k] || m; }) : s;
        },
        // data URI siap pakai untuk src gambar atau CSS background (o sama dengan gen.svg; sebaiknya isi o.vars)
        uri: function(slug, o) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(gen.svg(slug, o)).replace(/[()'!*]/g, function(c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); }); },   // ( ) ' aman di dalam url(...) CSS tanpa kutip
        // satu prop saja (kotak 100x100), untuk lembar contoh atau ikon kecil
        prop: function(name) { return '<svg xmlns="' + NS + '" viewBox="0 0 100 100" class="gen-svg" role="img" aria-label="' + esc(name) + '">' + prop(name) + '</svg>'; },
        slugs: function() { return Object.keys(G().niche); },
        // jumlah kombinasi unik per niche: 2 cermin x 3 warna latar x susunan acak
        VARIAN: 18,
        render: function(root) {
            if (!root || root.nodeType !== 1) { return; }
            var l = root.matches('img[data-gen]') ? [root] : Array.prototype.slice.call(root.querySelectorAll('img[data-gen]'));
            l.forEach(proses);
        },
        parallax: function() { jadwal(); }
    };

    var cache = {};
    var proses = function(img) {
        if (!img.parentNode || img.getAttribute('data-loaded')) { return; }
        var p = String(img.getAttribute('data-gen') || '').replace(/^\?/, '').split('/'), slug = p[0];
        if (!slug || !Object.keys(G().niche).length) { return; }
        var o = { v: p[1], mode: p[2] === 'prop' ? 'prop' : 'scene', slice: p[3] === 'slice', label: img.getAttribute('alt') || '' }, key = [slug, o.v, o.mode, o.slice ? 's' : '', o.label].join('|');
        if (!cache[key]) {
            var t = document.createElement('template'); t.innerHTML = gen.svg(slug, o); cache[key] = t.content.firstChild;
        }
        var svg = cache[key].cloneNode(true);
        if (img.id) { svg.id = img.id; }
        if (img.className) { svg.setAttribute('class', img.className + ' gen-svg'); }
        img.setAttribute('data-loaded', 'true');
        img.parentNode.replaceChild(svg, img);
    };

    /* ---- Hero landing: latar ilustrasi, parallax, dan penyembunyian ikon split ---- */
    var heroGaya = false;
    var gaya = function() {
        if (heroGaya) { return; }
        var st = document.createElement('style');
        st.textContent = '.lp-hero-gen,.lp-hero-gelap{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none}' +
            '.lp-hero-gen .gen-svg{position:absolute;left:0;top:0;width:100%!important;height:100%!important;max-width:none!important;transform-origin:50% 50%;will-change:transform}';
        document.head.appendChild(st); heroGaya = true;
    };
    var hero = function(root) {
        var A = window.appLanding || window.lpAktif, H = A && A.hero;   // lpAktif = konfigurasi mesin landing yang dipakai beranda.js (tanpa appLanding)
        if (!H || !root || root.nodeType !== 1 || !root.querySelectorAll) { return; }
        var l = root.matches('.lp-slide') ? [root] : Array.prototype.slice.call(root.querySelectorAll('.lp-slide'));
        l.forEach(function(el) {
            if (el.querySelector('.lp-hero-gen')) { return; }
            var i = Array.prototype.indexOf.call(el.parentNode.querySelectorAll('.lp-slide'), el), sl = (A.slides || [])[i] || {};
            var ref = sl.gen || ((H.layout === 'foto' || !H.layout) ? H.gen : '');
            if (!ref || !Object.keys(G().niche).length) { return; }
            gaya();
            var g = H.gelap == null ? 0.4 : Math.max(0, Math.min(1, Number(H.gelap) || 0));
            el.style.isolation = 'isolate';
            if (getComputedStyle(el).position === 'static') { el.style.position = 'relative'; }
            el.classList.add('lp-ada-gen');
            el.insertAdjacentHTML('afterbegin', '<span class="lp-hero-gen" aria-hidden="true"><img data-gen="' + esc(ref) + '/slice" alt="' + esc(sl.fotoAlt || '') + '"></span>' +
                '<span class="lp-hero-gelap" style="background:color-mix(in srgb, var(--pDarkColor) ' + Math.round(g * 100) + '%, transparent)"></span>');
            Array.prototype.forEach.call(el.querySelectorAll('*'), ikon);
        });
    };

    // Ikon dekorasi layout split (slides[].art): bila hero.gen dipakai tetapi kit jatuh ke layout split (foto kosong), ikon itu menimpa ilustrasi.
    // Yang disembunyikan: gambar atau svg tanpa teks (dan pembungkus berkelas art/ikon/icon) di dalam slide, kecuali yang ada di tautan atau tombol dan yang kecil (< 64 px).
    var POLA = /(^|[^a-z])(art|ikon|icon|hiasan|dekor\w*)([^a-z]|$)/i;
    var ikon = function(e) {
        if (!e || e.nodeType !== 1 || !e.closest || e.ownerSVGElement) { return; }
        var slide = e.closest('.lp-ada-gen'); if (!slide || e.hasAttribute('data-gen-sembunyi')) { return; }
        if (e.closest('.lp-hero-gen,.lp-hero-gelap')) { return; }
        var tag = e.tagName.toLowerCase(), kelas = e.getAttribute('class') || '';
        if (!(tag === 'svg' || tag === 'img' || tag === 'canvas' || POLA.test(kelas))) { return; }
        for (var p = e; p && p !== slide; p = p.parentNode) {
            if (p.nodeType === 1 && p.matches('a,button,input,select,label,[role="button"]')) { return; }
        }
        if (e.textContent.replace(/\s/g, '') || e.querySelector('a,button,h1,h2,h3,h4,p,input')) { return; }
        var b = e.getBoundingClientRect();
        if (b.width && b.width < 64 && b.height < 64) { return; }
        e.setAttribute('data-gen-sembunyi', '');
        e.style.setProperty('display', 'none', 'important');
    };
    var ikonSemua = function(x) {
        if (!x || x.nodeType !== 1 || !x.closest) { return; }
        if (x.closest('.lp-ada-gen')) { ikon(x); Array.prototype.forEach.call(x.querySelectorAll('*'), ikon); }
        else if (x.querySelector) { Array.prototype.forEach.call(x.querySelectorAll('.lp-ada-gen *'), ikon); }
    };

    // parallax: svg latar lebih tinggi dari slide dan digeser lebih lambat daripada gulir ("geser"), atau dibesarkan ("zoom")
    var tunda = 0, ambil = function(v, a, b) { return Math.max(a, Math.min(b, v)); };
    var jalan = function() {
        tunda = 0;
        var A = window.appLanding || window.lpAktif, g = A && A.gerak, mode = g && g.hero, vh = window.innerHeight || document.documentElement.clientHeight;
        var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, kuat = 0.3;
        if (g && g.kuat != null && isFinite(+g.kuat) && +g.kuat > 0) { kuat = ambil(+g.kuat, 0.05, 1); }
        Array.prototype.forEach.call(document.querySelectorAll('.lp-hero-gen'), function(box) {
            var svg = box.firstElementChild; if (!svg || svg.tagName.toLowerCase() !== 'svg') { return; }
            var r = box.parentNode.getBoundingClientRect(), h = r.height, s = svg.style;
            if (!h) { return; }
            if ((mode !== 'geser' && mode !== 'zoom') || kurang) { s.removeProperty('top'); s.removeProperty('height'); s.removeProperty('transform'); return; }
            if (r.bottom < -80 || r.top > vh + 80) { return; }
            // p: -1 (slide baru muncul dari bawah) .. +1 (slide hilang ke atas)
            var p = ambil((vh / 2 - (r.top + h / 2)) / (vh / 2 + h / 2), -1, 1);
            if (mode === 'geser') {
                var E = h * kuat * 0.3;
                s.setProperty('top', n(-E) + 'px'); s.setProperty('height', n(h + 2 * E) + 'px', 'important');
                s.setProperty('transform', 'translate3d(0,' + n(p * E) + 'px,0)');
            } else {
                s.removeProperty('top'); s.removeProperty('height');
                s.setProperty('transform', 'scale(' + (Math.round((1 + Math.max(0, p) * kuat * 0.5) * 1000) / 1000) + ')');
            }
        });
    };
    var jadwal = function() { if (!tunda) { tunda = (window.requestAnimationFrame || setTimeout)(jalan); } };
    window.addEventListener('scroll', jadwal, { passive: true });
    window.addEventListener('resize', jadwal);

    // dipanggil sebagai microtask sebelum lukis: <img data-gen> diganti <svg> tanpa kedip
    new MutationObserver(function(rs) { rs.forEach(function(r) { r.addedNodes.forEach(function(x) { hero(x); gen.render(x); ikonSemua(x); }); }); jadwal(); }).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('DOMContentLoaded', function() { hero(document.body); gen.render(document.body); ikonSemua(document.body); jadwal(); });
})();
