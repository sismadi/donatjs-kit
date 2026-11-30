/* Konfigurasi aplikasi Kasir (data saja; tanpa kode). Semua modul bersama di ../kit/ membaca berkas ini:
   appInfo = identitas, awalan localStorage, kop cetak, profil bawaan (script.js, beranda.js, cetak/).
   appModul = halaman daftar (crud.js): tb, judul, sub, cols ("#nama" = appHitung), alur (tombol Lanjut), anak (tab rincian).
   appHitung = kolom hitung (hitung.js): kali | kurang | jumlah | n.
   appCetak = dokumen cetak (cetak/cetak.js). appLaporan = laporan (laporan.js). appBeranda = landing dan dashboard (beranda.js, notif.js).
   menuData = menu dan rute (menu.js). Skema tabel ada di contoh.data.js. */
var appInfo = {
  "nama": "Demo Kit (Kasir)",
  "organisasi": "Toko Contoh",
  "deskripsi": "Aplikasi kasir sederhana: produk, penjualan beralur status, struk, laporan, dan dashboard dari satu dataset.",
  "prefix": "kitdemo",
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

var appModul = {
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

var appBeranda = {
  "istilah": "Penjualan",
  "tunggu": "Draft",
  "tungguTeks": "belum dibayar",
  "slides": [
    {"kelas":"v0","art":"cart","judul":"Kasir Toko","teks":"Catat penjualan, cetak struk, dan pantau omzet dari satu aplikasi.","tombol":[["Buka Dashboard","dashboard"],["Daftar Produk","m_produk-m_produk"]]},
    {"kelas":"v1","art":"struk","pill":"Penjualan","judul":"Dari draft sampai selesai","teks":"Buat penjualan, catat pembayaran, lalu selesaikan. Saat ini {tunggu} penjualan belum dibayar.","tombol":[["Penjualan","m_penjualan-m_penjualan"],["Penjualan per Bulan","lap-bulanan"]]},
    {"kelas":"v2","art":"laporan","pill":"Laporan","judul":"Laporan siap cetak","teks":"{produk} produk dalam {kategori} kategori. Rekap dibaca dari data yang sama.","tombol":[["Rekap Produk","lap-rekap"],["Kategori","m_kategori-m_kategori"]]}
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
    {"nama":"Penjualan Tunai","icon":"dompet","tb":"penjualan","saring":{"metode":"Tunai"}}
  ],
  "bar": {"judul":"Nilai Stok per Kategori (Rp ribu)","tb":"produk","per":"kategori_id","jumlah":"#nilai","bagi":1000,"satuan":"ribu"},
  "terbaru": {"tb":"penjualan","tgl":"tgl","kolom":["tgl","nomor","nama","#total"]},
  "alur": {"judul":"Satu alur dari produk ke laporan","teks":"Setiap penjualan dicatat sekali, lalu dipakai oleh struk, laporan, dan dashboard.","langkah":[["Kategori dan Produk","Daftar barang dagangan, harga, dan stok."],["Penjualan","Draft, dibayar, selesai; item ada di tab."],["Struk","Cetak struk atau nota dari penjualan."],["Laporan","Rekap per bulan dan per kategori."]]}
};

var menuData = {
  "rute": { "beranda": "beranda/beranda/1", "dashboard": "beranda/dashboard/1", "profil": "beranda/profil/1", "m_kategori-m_kategori": "m_kategori/m_kategori/1", "m_produk-m_produk": "m_produk/m_produk/1", "m_penjualan-m_penjualan": "m_penjualan/m_penjualan/1", "lap-rekap": "lap/rekap/1", "lap-bulanan": "lap/bulanan/semua" },
  "nav": [
    {"id":1,"parent_id":0,"slot":1,"nama":"Beranda","singkat":"Beranda","deskripsi":"","url":"beranda","ikon":"house"},
    {"id":2,"parent_id":0,"slot":3,"nama":"Dashboard","singkat":"Dashboard","deskripsi":"Ringkasan data","url":"dashboard","ikon":"menu"},
    {"id":3,"parent_id":0,"slot":2,"nama":"Data Master","singkat":"Master","deskripsi":"","url":"","ikon":"database"},
    {"id":4,"parent_id":3,"nama":"Kategori","singkat":"Kategori","deskripsi":"Kelompok produk","url":"m_kategori-m_kategori","ikon":""},
    {"id":5,"parent_id":3,"nama":"Produk","singkat":"Produk","deskripsi":"Produk, harga, dan stok","url":"m_produk-m_produk","ikon":""},
    {"id":6,"parent_id":0,"slot":4,"nama":"Kasir","singkat":"Kasir","deskripsi":"","url":"","ikon":"cart"},
    {"id":7,"parent_id":6,"nama":"Penjualan","singkat":"Penjualan","deskripsi":"Transaksi, pembayaran, dan struk","url":"m_penjualan-m_penjualan","ikon":""},
    {"id":8,"parent_id":0,"slot":4,"nama":"Laporan","singkat":"Laporan","deskripsi":"","url":"","ikon":"chart"},
    {"id":9,"parent_id":8,"nama":"Rekap Produk","singkat":"Rekap Produk","deskripsi":"Jumlah dan nilai stok per kategori","url":"lap-rekap","ikon":""},
    {"id":10,"parent_id":8,"nama":"Penjualan per Bulan","singkat":"Per Bulan","deskripsi":"Omzet per bulan, chip metode bayar","url":"lap-bulanan","ikon":""},
    {"id":11,"parent_id":0,"slot":5,"nama":"Profil","singkat":"Profil","deskripsi":"Akun dan hak akses","url":"profil","ikon":"person"}
  ]
};
