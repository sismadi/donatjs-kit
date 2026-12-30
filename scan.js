/* Scan QR (appScan di config.js; aktif hanya bila ada). Rute scan/scan/1 (kamera) dan scan/kartu/1 (kartu QR).
   Butuh qr/jsQR.js dan qr/qrcode.js. Menyimpan lewat d.service.req sehingga hak akses tetap berlaku. */
(function() {
    if (!window.appScan) { return; }
    var S = appScan, e = ui.esc, stream = null, timer = null, akhir = '', waktu = 0, AWAL = S.awalan || 'QR:';
    var dua = function(n) { return String(n).padStart(2, '0'); };
    var boleh = function() { return !window.auth || (!!auth.akun() && S.peran.indexOf(auth.peran()) >= 0); };
    var tolak = function() { ui.halaman('Scan QR', '', '<p>Peran Anda tidak memiliki akses ke halaman ini.</p>'); };
    // suara bawaan peramban (tanpa berkas audio): appScan.suara = "nada" (bawaan), "bicara" (nada + ucapan), atau false
    var audio = null;
    var siapkan = function() {   // harus dipanggil dari klik agar peramban mengizinkan suara
        var AC = window.AudioContext || window.webkitAudioContext;
        if (S.suara === false || !AC) { return; }
        if (!audio) { audio = new AC(); }
        if (audio.state === 'suspended') { audio.resume(); }
    };
    var NADA = { ok: [880, 1320], telat: [660, 660], ganda: [440], galat: [220, 180] };
    var bunyi = function(jenis, teks) {
        if (S.suara === false) { return; }
        if (audio) {
            NADA[jenis].forEach(function(hz, i) {
                var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.18;
                o.frequency.value = hz; g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
                o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.16);
            });
        }
        if (navigator.vibrate) { navigator.vibrate(jenis === 'ok' ? 100 : [100, 80, 100]); }
        if (S.suara === 'bicara' && window.speechSynthesis) {
            var u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID';
            speechSynthesis.cancel(); speechSynthesis.speak(u);
        }
    };
    var pesan = function(t, jenis) { var el = d.gebi('sc-pesan'); if (el) { el.textContent = t; } if (jenis) { bunyi(jenis, t); } };
    var henti = function() { clearInterval(timer); if (stream) { stream.getTracks().forEach(function(t) { t.stop(); }); } stream = null; };
    var catat = function(kode) {
        var o = ui.baris(S.orang).filter(function(r) { return String(r[S.kode]) === kode; })[0];
        if (!o) { pesan('Kode ' + kode + ' tidak terdaftar', 'galat'); return; }
        var n = new Date(), tgl = n.getFullYear() + '-' + dua(n.getMonth() + 1) + '-' + dua(n.getDate()), jam = dua(n.getHours()) + '.' + dua(n.getMinutes());
        var kunci = Object.keys(S.isi || {});
        if (ui.baris(S.tb).some(function(r) { return r[S.ref] == o.id && r[S.tgl] === tgl && kunci.every(function(k) { return r[k] === S.isi[k]; }); })) { pesan(o.nama + ' sudah tercatat hari ini', 'ganda'); return; }
        var b = S.batas.split(':'), m = Math.max(0, n.getHours() * 60 + n.getMinutes() - (b[0] * 60 + Number(b[1])));
        var row = Object.assign({ nama: 'Scan QR', keterangan: '' }, S.isi);
        row[S.ref] = o.id; row[S.tgl] = tgl; row[S.jam] = jam; row[S.telat] = m; row.status = S.status[m ? 1 : 0];
        row.nomor = 'SC-' + tgl + '-' + o.id;
        if (S.pencatat && window.auth) { row[S.pencatat] = auth.akun().id; }
        d.service.req({ t: S.tb, mod: 'create', data: row }, function() { pesan(o.nama + ' tercatat ' + jam + (m ? ', terlambat ' + m + ' menit' : ''), m ? 'telat' : 'ok'); });
    };
    var kamera = function() {
        siapkan();
        henti();
        if (!navigator.mediaDevices || !window.jsQR) { pesan('Kamera tidak tersedia (perlu HTTPS atau localhost). Ketik nomornya.'); return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function(st) {
            var v = d.gebi('sc-video'), c = document.createElement('canvas'), g = c.getContext('2d');
            if (!v) { st.getTracks().forEach(function(t) { t.stop(); }); return; }
            stream = st; v.srcObject = st; v.play();
            timer = setInterval(function() {
                if (!v.isConnected) { henti(); return; }   // pindah halaman: matikan kamera
                if (!v.videoWidth) { return; }
                c.width = v.videoWidth; c.height = v.videoHeight; g.drawImage(v, 0, 0);
                var q = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
                if (q && q.data.indexOf(AWAL) === 0 && (q.data !== akhir || Date.now() - waktu > 5000)) { akhir = q.data; waktu = Date.now(); catat(q.data.slice(AWAL.length)); }
            }, 250);
        }).catch(function() { pesan('Kamera tidak bisa dibuka. Izinkan kamera, atau ketik nomornya.'); });
    };
    window.scan = { controller: {
        scan: function() {
            if (!boleh()) { tolak(); return; }
            ui.halaman(S.judul || 'Scan QR', 'Arahkan kartu ke kamera, atau ketik nomor', '<div class="aksi-bar">' + ui.btn('Nyalakan kamera', 'next', 'scan.controller.kamera()', true, 'Info') +
                ui.btn('Kartu QR', 'printer', "navigate('scan/kartu/1')", true, 'Info') + '</div><p><input id="sc-no" aria-label="Nomor" placeholder="Nomor"> ' +
                ui.btn('Catat', 'check', 'scan.controller.manual()', true, 'Info') + '</p><p id="sc-pesan" role="status"></p><video id="sc-video" playsinline style="max-width:100%"></video>');
        },
        kamera: kamera,
        manual: function() { if (boleh()) { siapkan(); catat(d.gebi('sc-no').value.trim()); } },
        kartu: function() {
            henti();
            if (!boleh()) { tolak(); return; }
            ui.halaman('Kartu QR', 'Cetak lewat menu peramban', '<div style="display:flex;flex-wrap:wrap;gap:1rem">' + ui.baris(S.orang).map(function(r) {
                var q = qrcode(0, 'M'); q.addData(AWAL + r[S.kode]); q.make();
                return '<figure style="margin:0;text-align:center"><img alt="" src="' + q.createDataURL(4) + '"><figcaption>' + e(r.nama) + '<br>' + e(r[S.kode]) + '</figcaption></figure>';
            }).join('') + '</div>');
        }
    } };
})();
