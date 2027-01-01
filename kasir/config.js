/* Konfigurasi aplikasi Kasir (data saja; tanpa kode). Semua modul bersama di ../kit/ membaca berkas ini:
   appInfo = identitas, awalan localStorage, kop cetak, profil bawaan (script.js, beranda.js, cetak/).
   appModul = halaman daftar (crud.js): tb, judul, sub, cols ("#nama" = appHitung), alur (tombol Lanjut), anak (tab rincian).
   appHitung = kolom hitung (hitung.js): kali | kurang | jumlah | n.
   appCetak = dokumen cetak (cetak/cetak.js). appLaporan = laporan (laporan.js). appBeranda = landing dan dashboard (beranda.js, notif.js).
   menuData = menu dan rute (menu.js). Skema tabel ada di kasir.data.js. */
var appInfo = {
  "nama": "Demo Kit (Kasir)",
  "organisasi": "Toko Contoh",
  "deskripsi": "Aplikasi kasir sederhana: produk, penjualan beralur status, struk, laporan, dan dashboard dari satu dataset.",
  "prefix": "kitdemo",
  "login": true,
  "warna": {"Menunggu": "#f2a93b", "Dipanggil": "#2d9cdb"},
  "kop": {
    "logo": "",
    "kota": "Bandung",
    "alamat": ["Jl. Contoh No. 1, Bandung", "Telp 022-0000-0000 | kasir@example.com"]
  },
  "profil": {
    "nama": "Nama Kasir",
    "jabatan": "Kasir",
    "peran": "Administrator",
    "unit": "Toko Contoh",
    "email": "kasir@example.com",
    "telepon": "0812-0000-0000",
    "bio": "Ganti isi profil ini di config.js (appInfo.profil)."
  }
};

// Akses: tamu hanya rute "bebas"; petugas = semua; pelanggan (hasil Daftar) = katalog, unduhan, profil, dan membayar.
var appAkses = {
  "tb": "pengguna", "email": "email", "peran": "peran", "admin": "petugas", "bawaan": "pelanggan",
  "bebas": ["beranda/beranda", "katalog/katalog", "m_antrian/m_antrian", "m_unduhan/m_unduhan"],
  "aturan": {
    "petugas": {"menu": "*"},
    "pelanggan": {"menu": ["beranda", "katalog", "m_antrian-m_antrian", "m_unduhan-m_unduhan", "profil"]}
  },
  "akunDemo": [
    {"peran": "petugas", "email": "admin@example.com", "nama": "Admin Toko", "password": "admin12345"},
    {"peran": "petugas", "email": "kasir@example.com", "nama": "Kasir Satu", "password": "kasir12345"}
  ]
};

var appKatalog = {
  "judul": "Katalog", "sub": "Pilih produk lalu bayar",
  "tb": "produk", "harga": "harga", "stok": "stok", "chip": "kategori_id",
  "ikon": "cart", "simpan": true,
  "kegiatan": [{"nama": "Bayar", "ikon": "uang", "bayar": true, "login": true, "untukSemua": true}],
  "keranjang": {"induk": "penjualan", "item": "penjualan_item", "metode": ["Tunai", "QRIS"], "status": "Dibayar", "awalan": "JL-", "nama": "Pelanggan umum", "cetak": "struk"}
};

var appModul = {
  "m_unduhan": {"tb":"unduhan","judul":"Unduhan","sub":"Berkas yang bisa diunduh","kartu":{"berkas":"berkas","teks":"uraian","kelompok":"kelompok","kelola":["petugas"]}},
  "m_antrian": {"tb":"antrian","judul":"Antrian","sub":"Nomor antrian; tombol Lanjut untuk memanggil dan menyelesaikan","cols":["nomor","nama","layanan","tgl","status"],"alur":["Menunggu","Dipanggil","Selesai"]},
  "m_kategori": {"tb":"kategori","judul":"Kategori","sub":"Kelompok produk"},
  "m_produk": {"tb":"produk","judul":"Produk","sub":"Daftar produk, harga, dan stok","cols":["kode","nama","kategori_id","stok","harga","#nilai","status"]},
  "m_penjualan": {"tb":"penjualan","judul":"Penjualan","sub":"Transaksi kasir; item ada di tab","cols":["nomor","tgl","nama","metode","#total","status"],"alur":["Draft","Dibayar","Selesai"],"anak":[{"tb":"penjualan_item","cols":["produk_id","jumlah","harga","#jml"]}]}
};

var appHitung = {
  "nilai": {"tb":"produk","t":"Nilai Stok","kali":["stok","harga"]},
  "jml": {"tb":"penjualan_item","t":"Subtotal","kali":["jumlah","harga"]},
  "total": {"tb":"penjualan","t":"Total","jumlah":{"tb":"penjualan_item","kol":"#jml"}},
  "kembali": {"tb":"penjualan","t":"Kembalian","kurang":["bayar","#total"]}
};

var appCetak = {
  "struk": {"judul":"Struk","kop":"ringkas","tb":"penjualan","nomor":"nomor","tanggal":"tgl","meta":["metode","nama"],"anak":{"tb":"penjualan_item","cols":["produk_id","jumlah","#jml"]},"ringkas":["#total","bayar","#kembali"],"catatan":["Terima kasih atas kunjungan Anda."]},
  "nota": {"judul":"Nota","tb":"penjualan","nomor":"nomor","tanggal":"tgl","meta":["metode","nama"],"anak":{"tb":"penjualan_item","cols":["produk_id","jumlah","harga","#jml"]},"ringkas":["#total"],"terbilang":"#total","ttd":[["Pembeli","",""],["Hormat Kami","Nama Kasir","Kasir"]],"catatan":["Barang yang sudah dibeli tidak dapat ditukar."]}
};

var appLaporan = {
  "rekap": {"judul":"Rekap Produk","sub":"Jumlah, stok, dan nilai stok per kategori","tb":"produk","per":"kategori_id","kolom":[["Jumlah"],["Stok","stok"],["Nilai","#nilai"]]},
  "bulanan": {"judul":"Penjualan per Bulan","sub":"Transaksi dan omzet per bulan; chip memilih metode bayar","tb":"penjualan","per":"tgl","pJudul":"Bulan","kolom":[["Transaksi"],["Total","#total"]],"chip":"metode"}
};

// Warna aksen per palet. laut = aksen asli aksen.js (navy, biru, emas, langit, hijau, indigo), maka kosong.
// Palet lain: biru dan navy ikut tema (--pColor, --pDarkColor) agar benda ilustrasi hero senada; emas (tombol, pill, penanda), langit, hijau, indigo dipilih selaras dengan palet.
var appAksenPalet = {
  laut: {},
  hutan:  { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f2c14e", langit: "#4fb3bf", hijau: "#9bd36a", indigo: "#5b6fc9" },
  senja:  { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#fcd34d", langit: "#38a3c4", hijau: "#5aa469", indigo: "#7c5cbf" },
  anggur: { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f4c95d", langit: "#5bb5d9", hijau: "#58b28a", indigo: "#6366d1" },
  batu:   { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f2b544", langit: "#4fa3d1", hijau: "#4fa57a", indigo: "#6b73c9" },
  mawar:  { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f6c453", langit: "#4fb0c6", hijau: "#58b08a", indigo: "#7c6bd6" },
  emas:   { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f7d58b", langit: "#5fb3c9", hijau: "#6a9e5b", indigo: "#6b5b95" }
};
var appAksen = {
  // lapisan: 1 = lapisan gelap di atas hero tetap dipakai agar teks terbaca; bulat: false = tanpa bulatan transparan besar yang menerangkan latar.
  // warna dasar hero (latar ilustrasi) mengikuti tema (appBeranda.tema.palet), sama dengan sidebar dan .lp-cta: --pColor ke --pDarkColor.
  // warna aksen mengikuti palet aktif (appBeranda.tema.palet): isinya dipilih dari appAksenPalet di bawah dan dipasang setelah appBeranda didefinisikan.
  ilustrasi: { benda: "aksen", latar: ["var(--pColor)", "var(--pDarkColor)"], lapisan: 1, bulat: false, kilau: true },
  // latar dari gen.js: pada = "body" atau selector; gen = "b-xxx" (prop) atau "slug/varian/mode" (scene); gen berupa daftar = bergilir per elemen
  // manual lengkap: README-latar.md
  latar: [
    // body: donut chart besar berputar pelan di kanan atas, dan satu kecil di kanan bawah
    { pada: "body", gen: "b-don", ukuran: 380, posisi: { kanan: -120, atas: -120 }, opasitas: 0.14, putar: 160 },
    { pada: "body", gen: "b-don", ukuran: 120, posisi: { kanan: "6%", bawah: "8%" }, opasitas: 0.14 },
    // hero: cincin donut chart di sudut kanan atas dan grafik bar di kanan bawah (depan: tampil di atas slide)
    { pada: ".lp-slider", gen: "b-don", ukuran: 230, posisi: { kanan: -70, atas: -70 }, opasitas: 0.4, depan: true },
    // { pada: ".lp-slider", gen: "b-gra", ukuran: 200, posisi: { kanan: 60, bawah: 0 }, opasitas: 0.5, depan: true },
    // kartu angka: bentuk bergilir per kartu
    { pada: ".card.aksen", gen: ["b-gra", "b-don", "b-pie"], ukuran: 40, posisi: { kanan: 14, bawah: 8 }, opasitas: 0.55 }
  ]
};

var appBeranda = {
  "istilah": "Penjualan",
  "tunggu": "Draft",
  "tungguTeks": "belum dibayar",
  /* Kunci landing (dibaca landing.js lewat beranda.js): tema, hero, gerak, ikon*, logo, detik, nav, footer, slides, bagian.
     hero.gen = ilustrasi gen.js "slug/varian/mode" (svg/gen.data.js). Warna aksen dan latar: appAksen di atas, dibaca aksen.js. */
  "tema": {"palet": "laut", "font": "sans", "sudut": "bulat", "kartu": "bayangan"},
  "hero": {"layout": "foto", "gen": "kasir/0/scene", "gelap": 0.6, "tinggi": 460, "tinggiPonsel": 560},
  "gerak": {"hero": "geser", "kartu": "angkat"},
  "ikonOpasitas": 0.12, "logo": "donat", "detik": 7,
  "slides": [
    {"kelas":"v0","gen":"kasir/1/scene","art":"cart","judul":"Kasir Toko","teks":"Catat penjualan, cetak struk, dan pantau omzet dari satu aplikasi.","tombol":[["Buka Dashboard","dashboard"],["Daftar Produk","m_produk-m_produk"]]},
    {"kelas":"v1","gen":"kasir/2/scene","art":"struk","pill":"Penjualan","judul":"Dari draft sampai selesai","teks":"Buat penjualan, catat pembayaran, lalu selesaikan. Saat ini {tunggu} penjualan belum dibayar.","tombol":[["Penjualan","m_penjualan-m_penjualan"],["Penjualan per Bulan","lap-bulanan"]]},
    {"kelas":"v2","gen":"kasir/3/scene","art":"laporan","pill":"Laporan","judul":"Laporan siap cetak","teks":"{produk} produk dalam {kategori} kategori. Rekap dibaca dari data yang sama.","tombol":[["Rekap Produk","lap-rekap"],["Kategori","m_kategori-m_kategori"]]}
  ],
  "bagian": [
    {"tipe": "kpi"},
    {"tipe": "menu", "id": "layanan", "eyebrow": "Layanan", "judul": "Kelompok menu", "teks": "Pilih kelompok untuk membuka halamannya."},
    {"tipe": "kartu", "id": "fitur", "eyebrow": "Fitur", "judul": "Yang bisa dikerjakan", "kolom": 3, "item": [{"ikon": "cart", "judul": "Katalog dan keranjang", "teks": "Pilih produk lalu bayar Tunai atau QRIS."}, {"ikon": "struk", "judul": "Struk dan nota", "teks": "Cetak langsung dari data penjualan."}, {"ikon": "chart", "judul": "Laporan", "teks": "Rekap produk dan penjualan per bulan."}]},
    {"tipe": "langkah", "id": "alur", "eyebrow": "Alur", "judul": "Satu alur dari produk ke laporan", "teks": "Setiap penjualan dicatat sekali, lalu dipakai struk, laporan, dan dashboard.", "langkah": [["Kategori dan Produk", "Daftar barang, harga, dan stok."], ["Penjualan", "Draft, dibayar, selesai."], ["Struk", "Cetak struk atau nota."], ["Laporan", "Rekap per bulan dan per kategori."]]},
    {"tipe": "faq", "id": "tanya", "eyebrow": "FAQ", "judul": "Pertanyaan umum", "item": [["Data disimpan di mana?", "Di peramban perangkat ini (localStorage). Data tidak disinkronkan ke perangkat lain."], ["Apakah stok berkurang otomatis?", "Tidak. Stok diperbarui oleh petugas di halaman Produk."], ["Apakah login ini aman?", "Login hanya untuk demo dan prototipe, bukan pengaman data sungguhan."]]},
    {"tipe": "cta", "id": "mulai", "nav": "Mulai", "ikon": "donat", "judul": "Mulai dari ringkasan penjualan", "teks": "Lihat angka terbaru atau ambil berkas yang disediakan.", "tombol": [["Buka Dashboard", "dashboard"], ["Unduhan", "m_unduhan-m_unduhan"]]}
  ],
  "kpi": [
    {"nama":"Jumlah Produk","icon":"database","tb":"produk"},
    {"nama":"Nilai Stok","icon":"koin","tb":"produk","jumlah":"#nilai"},
    {"nama":"Jumlah Kategori","icon":"check","tb":"kategori"},
    {"nama":"Jumlah Penjualan","icon":"cart","tb":"penjualan"}
  ],
  "kpi2": [
    {"nama":"Belum Dibayar","icon":"bel","tunggu":1},
    {"nama":"Penjualan Selesai","icon":"check","tb":"penjualan","saring":{"status":"Selesai"}},
    {"nama":"Omzet Selesai","icon":"uang","tb":"penjualan","jumlah":"#total","saring":{"status":"Selesai"}},
    {"nama":"Penjualan Tunai","icon":"dompet","tb":"penjualan","saring":{"metode":"Tunai"}},
    {"nama":"Antrian Menunggu","icon":"bel","tb":"antrian","saring":{"status":"Menunggu"}}
  ],
  "bar": {"judul":"Nilai Stok per Kategori (Rp ribu)","tb":"produk","per":"kategori_id","jumlah":"#nilai","bagi":1000,"satuan":"ribu"},
  "terbaru": {"tb":"penjualan","tgl":"tgl","kolom":["tgl","nomor","nama","#total"]},
  "alur": {"judul":"Satu alur dari produk ke laporan","teks":"Setiap penjualan dicatat sekali, lalu dipakai oleh struk, laporan, dan dashboard.","langkah":[["Kategori dan Produk","Daftar barang dagangan, harga, dan stok."],["Penjualan","Draft, dibayar, selesai; item ada di tab."],["Struk","Cetak struk atau nota dari penjualan."],["Laporan","Rekap per bulan dan per kategori."]]}
};

// pilih warna aksen sesuai palet aktif; palet tidak dikenal = aksen asli
appAksen.warna = appAksenPalet[appBeranda.tema.palet] || {};

var menuData = {
  "rute": { "beranda": "beranda/beranda/1", "dashboard": "beranda/dashboard/1", "profil": "beranda/profil/1", "m_kategori-m_kategori": "m_kategori/m_kategori/1", "m_produk-m_produk": "m_produk/m_produk/1", "m_penjualan-m_penjualan": "m_penjualan/m_penjualan/1", "katalog": "katalog/katalog/1", "m_unduhan-m_unduhan": "m_unduhan/m_unduhan/1", "m_antrian-m_antrian": "m_antrian/m_antrian/1", "lap-rekap": "lap/rekap/1", "lap-bulanan": "lap/bulanan/semua" },
  "nav": [
    {"id":1,"parent_id":0,"slot":1,"nama":"Beranda","singkat":"Beranda","deskripsi":"","url":"beranda","ikon":"house"},
    {"id":2,"parent_id":0,"slot":3,"nama":"Dashboard","singkat":"Dashboard","deskripsi":"Ringkasan data","url":"dashboard","ikon":"menu"},
    {"id":3,"parent_id":0,"slot":2,"nama":"Data Master","singkat":"Master","deskripsi":"","url":"","ikon":"database"},
    {"id":4,"parent_id":3,"nama":"Kategori","singkat":"Kategori","deskripsi":"Kelompok produk","url":"m_kategori-m_kategori","ikon":""},
    {"id":5,"parent_id":3,"nama":"Produk","singkat":"Produk","deskripsi":"Produk, harga, dan stok","url":"m_produk-m_produk","ikon":""},
    {"id":6,"parent_id":0,"slot":4,"nama":"Kasir","singkat":"Kasir","deskripsi":"","url":"","ikon":"cart"},
    {"id":12,"parent_id":6,"nama":"Katalog","singkat":"Katalog","deskripsi":"Pilih produk, keranjang, dan bayar","url":"katalog","ikon":""},
    {"id":13,"parent_id":6,"nama":"Antrian","singkat":"Antrian","deskripsi":"Panggil dan selesaikan antrian","url":"m_antrian-m_antrian","ikon":""},
    {"id":7,"parent_id":6,"nama":"Penjualan","singkat":"Penjualan","deskripsi":"Transaksi, pembayaran, dan struk","url":"m_penjualan-m_penjualan","ikon":""},
    {"id":14,"parent_id":0,"slot":4,"nama":"Unduhan","singkat":"Unduhan","deskripsi":"Berkas yang bisa diunduh","url":"m_unduhan-m_unduhan","ikon":"download"},
    {"id":8,"parent_id":0,"slot":4,"nama":"Laporan","singkat":"Laporan","deskripsi":"","url":"","ikon":"chart"},
    {"id":9,"parent_id":8,"nama":"Rekap Produk","singkat":"Rekap Produk","deskripsi":"Jumlah dan nilai stok per kategori","url":"lap-rekap","ikon":""},
    {"id":10,"parent_id":8,"nama":"Penjualan per Bulan","singkat":"Per Bulan","deskripsi":"Omzet per bulan, chip metode bayar","url":"lap-bulanan","ikon":""},
    {"id":11,"parent_id":0,"slot":5,"nama":"Profil","singkat":"Profil","deskripsi":"Akun dan hak akses","url":"profil","ikon":"person"}
  ]
};
