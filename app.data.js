/* Konfigurasi aplikasi (data saja, tanpa fungsi). Dibaca script.js, crud.js, beranda.js, notif.js.
   appInfo = identitas aplikasi (judul tab, nama sidebar, teks landing, awalan kunci localStorage, profil bawaan, kop dokumen cetak: kop.logo/alamat/kota).
   appModul = konfigurasi halaman daftar. Dibaca crud.js; kolom, filter (chip), pencarian otomatis dari dataset.js.
   tb = tabel dataset; judul, sub = judul halaman; cols = hanya bila ada kolom hitung ("#nama" -> hitung.kol); alur = urutan status (tombol Lanjut);
   anak = tabel rincian (kolom ref ke tb di dataset): klik baris induk membuka halaman detail bertab (kunci/detail/param), satu tab per anak;
   anak bersarang ditulis {"tb":"x","anak":[...],"cols":[...]}; klik baris tabel paling bawah membuka drawer edit. Rute: kunci/kunci/1.
   appCetak = dokumen cetak (nota, surat jalan, struk). Dibaca cetak/cetak.js; satu entri = satu jenis dokumen, tombol Cetak muncul di detail tabel tb.
   tb = tabel utama; judul; nomor, tanggal = kolom tb; meta = kolom tb di bawah kop; anak = {tb, cols} rincian (kolom hitung "#nama"); ringkas = kolom/hitungan di bawah tabel;
   terbilang = kolom hitung uang yang dieja; ttd = [[judul, nama, jabatan]]; catatan = baris catatan kaki; kop "ringkas" = hanya baris alamat pertama. Rute: cetak/dok/jenis.id. */
var appInfo = {
  "nama": "DonatJS Kit",
  "organisasi": "Nama Organisasi",
  "deskripsi": "Kerangka aplikasi DonatJS: daftar, detail bertab, alur status, laporan, dashboard, dan profil dari satu dataset.",
  "prefix": "kit",
  "kop": {
    "logo": "",
    "kota": "Kota",
    "alamat": ["Alamat lengkap organisasi", "Telp 021-0000-0000 | pengguna@example.com"]
  },
  "profil": {
    "nama": "Nama Pengguna",
    "jabatan": "Jabatan",
    "peran": "Administrator",
    "unit": "Nama Unit",
    "email": "pengguna@example.com",
    "telepon": "0812-0000-0000",
    "bio": "Ganti isi profil ini di app.data.js (appInfo.profil)."
  }
};

var appModul = {
  "m_kategori": {"tb":"kategori","judul":"Kategori","sub":"Data master; dipakai sebagai acuan di halaman lain"},
  "m_barang": {"tb":"barang","judul":"Barang","sub":"Daftar dengan filter, pencarian, dan kolom hitung","cols":["kode","nama","kategori_id","stok","harga","#nilai","status"]},
  "m_dokumen": {"tb":"dokumen","judul":"Dokumen","sub":"Alur status dan rincian di tab","cols":["nomor","tgl","jenis","nama","#total","status"],"alur":["Draft","Diajukan","Disetujui","Selesai"],"anak":[{"tb":"dokumen_item","cols":["barang_id","jumlah","harga","#jml"]}]}
};

var appCetak = {
  "nota": {"judul":"Nota","tb":"dokumen","nomor":"nomor","tanggal":"tgl","meta":["jenis","nama"],"anak":{"tb":"dokumen_item","cols":["barang_id","jumlah","harga","#jml"]},"ringkas":["#total"],"terbilang":"#total","ttd":[["Penerima","",""],["Hormat Kami","Nama Penanda Tangan","Jabatan"]],"catatan":["Barang yang sudah diterima dalam kondisi baik.","Pembayaran ke rekening atas nama organisasi."]},
  "jalan": {"judul":"Surat Jalan","tb":"dokumen","nomor":"nomor","tanggal":"tgl","meta":["jenis","nama"],"anak":{"tb":"dokumen_item","cols":["barang_id","jumlah"]},"ttd":[["Penerima"],["Bagian Gudang"],["Hormat Kami"]]},
  "struk": {"judul":"Struk","kop":"ringkas","tb":"dokumen","nomor":"nomor","tanggal":"tgl","anak":{"tb":"dokumen_item","cols":["barang_id","jumlah","#jml"]},"ringkas":["#total"]}
};
