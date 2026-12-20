/* Data menu (urutan = urutan di sidebar). Dibaca menu.js.
   parent_id 0 = menu utama (satu item di sidebar; singkat = label layar kecil; slot = urutan 5 slot di layar <= 700 px (bar bawah <= 450 px, bar atas 451-700 px), slot yang sama digabung jadi satu tombol "Lainnya" (bottom sheet di bar bawah, panel turun di bar atas), maks 5 slot; slot tengah = lingkaran di bar bawah); parent_id grup = menu kiri halaman (ui.subnav).
   url = kunci menu; "rute" memetakan url ke rute DonatJS (modul/fungsi/param). Data saja, tanpa fungsi. */
var menuData = {
  "rute": { "beranda": "beranda/beranda/1", "dashboard": "beranda/dashboard/1", "profil": "beranda/profil/1", "m_kategori-m_kategori": "m_kategori/m_kategori/1", "m_barang-m_barang": "m_barang/m_barang/1", "m_dokumen-m_dokumen": "m_dokumen/m_dokumen/1", "lap-rekap": "lap/rekap/1", "lap-bulanan": "lap/bulanan/semua" },
  "nav": [
    {"id":1,"parent_id":0,"slot":1,"nama":"Beranda","singkat":"Beranda","deskripsi":"","url":"beranda","ikon":"house"},
    {"id":2,"parent_id":0,"slot":3,"nama":"Dashboard","singkat":"Dashboard","deskripsi":"Ringkasan data","url":"dashboard","ikon":"menu"},
    {"id":3,"parent_id":0,"slot":2,"nama":"Data Master","singkat":"Master","deskripsi":"","url":"","ikon":"database"},
    {"id":4,"parent_id":3,"nama":"Kategori","singkat":"Kategori","deskripsi":"Data master sederhana","url":"m_kategori-m_kategori","ikon":""},
    {"id":5,"parent_id":3,"nama":"Barang","singkat":"Barang","deskripsi":"Daftar dengan relasi ke master","url":"m_barang-m_barang","ikon":""},
    {"id":6,"parent_id":0,"slot":4,"nama":"Transaksi","singkat":"Transaksi","deskripsi":"","url":"","ikon":"card"},
    {"id":7,"parent_id":6,"nama":"Dokumen","singkat":"Dokumen","deskripsi":"Alur status dan rincian bertab","url":"m_dokumen-m_dokumen","ikon":""},
    {"id":8,"parent_id":0,"slot":4,"nama":"Laporan","singkat":"Laporan","deskripsi":"","url":"","ikon":"chart"},
    {"id":9,"parent_id":8,"nama":"Rekap Barang","singkat":"Rekap Barang","deskripsi":"Jumlah dan nilai per kategori","url":"lap-rekap","ikon":""},
    {"id":10,"parent_id":8,"nama":"Laporan Bulanan","singkat":"Laporan Bulanan","deskripsi":"Dokumen per bulan, chip jenis","url":"lap-bulanan","ikon":""},
    {"id":11,"parent_id":0,"slot":5,"nama":"Profil","singkat":"Profil","deskripsi":"Akun dan hak akses","url":"profil","ikon":"person"}
  ]
};
