# DonatJS Kit (template)

Template untuk membuat banyak aplikasi web serupa (kasir, perpustakaan, LMS, keuangan, gudang, antrian, parkir, rekam medis, dan lainnya) tanpa backend dan tanpa dependensi: JS dan CSS murni, data di `dataset` + `localStorage`.

**Pengembang aplikasi hanya membuat tiga berkas:** `index.html`, `config.js`, dan `<aplikasi>.data.js`. Semua CSS dan JS dimuat dari kit yang di-host di **https://kit.donat.id/**. Aplikasi berdiri sendiri: tiga berkas itu cukup di hosting statis mana pun, tanpa menyalin kit.

```
https://kit.donat.id/    kit bersama (folder kit/ ini di-host apa adanya di akar domain)
kasir/                   index.html + config.js + kasir.data.js          (contoh)
perpustakaan/            index.html + config.js + perpustakaan.data.js   (contoh)
```

```
cd kasir && python3 -m http.server 8000     # http://localhost:8000/
```

Aplikasi memuat kit lewat internet, jadi perlu koneksi ke kit.donat.id. Untuk bekerja offline atau menguji perubahan kit: jalankan kit di port lain (`cd kit && python3 -m http.server 8001`) dan ganti `https://kit.donat.id/` menjadi `http://localhost:8001/` di `index.html` (satu ganti-semua; kembalikan sebelum diunggah).

Aturan kerja untuk pengembang dan AI ada di [INSTRUKSI.md](INSTRUKSI.md).

## Isi kit

- Halaman daftar generik: kolom, filter (chip dan pilihan), pencarian, paging, tambah/ubah/hapus, alur status (tombol Lanjut), semuanya dari `dataset[tb].tipe`.
- Menu tabel seragam di setiap tabel: **Ekspor CSV**, **Impor CSV** (kecuali laporan), **Cetak** (`ui.aksiTabel`).
- Detail bertab untuk tabel anak, bersarang tanpa batas; alamat bisa di-bookmark.
- Beranda (landing dengan slider), Dashboard (KPI, bar, pie), Profil (ubah profil dan foto), Notifikasi.
- Laporan baca-saja dengan Cetak dan chip variasi.
- Dokumen cetak (nota, struk, kwitansi, surat, bukti) dari satu definisi data, A4 tegak, lewat `cetak/`.
- Menu: sidebar, bar bawah ponsel (maks 5 slot), menu kiri halaman yang menjadi tabs di layar kecil.
- Tema warna lewat variabel CSS; pustaka ikon SVG (`svg/index.html` menampilkan semua ikon).

## Membuat aplikasi baru

1. Salin folder `kasir/` (atau `perpustakaan/`), ganti namanya, dan ganti nama berkas data (`<aplikasi>.data.js`).
2. `index.html`: ganti `<title>`, meta description, `apple-mobile-web-app-title`, teks sidebar awal, dan nama berkas data di `<script>`. URL `https://kit.donat.id/...` dan urutan `<script>` tidak diubah.
3. `<aplikasi>.data.js`: ganti `dataset` dengan tabel aplikasi dan naikkan `datasetVersi` setiap skema berubah.
4. `config.js`: isi `appInfo` (`prefix` wajib unik per aplikasi), lalu `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, `menuData` sesuai tabel.
5. Uji di 390 px dan desktop, tanpa error konsol.

Kebutuhan yang tidak bisa dinyatakan lewat konfigurasi diselesaikan dengan memperluas kit (satu tempat, berlaku untuk semua aplikasi), bukan dengan berkas tambahan di folder aplikasi. Lihat INSTRUKSI.md bagian 8.

## Membuat aplikasi dengan bantuan AI

Aplikasi baru bisa dibuat AI dari contoh saja, karena yang ditulis hanya data. Makin lengkap bahan yang diberikan, makin kecil risiko AI mengarang kunci konfigurasi.

| Bahan yang diberikan | Hasil |
| --- | --- |
| 3 berkas contoh (satu aplikasi) + `INSTRUKSI.md` | Cukup untuk domain yang mirip contoh: AI meniru pola, tetapi hanya mengenal opsi yang tampak di contoh. Tidak bisa menguji. |
| 6 berkas contoh (dua aplikasi) + `INSTRUKSI.md` | Lebih baik: dua pola alur, laporan dengan chip, dan dokumen cetak berbeda terlihat. Opsi di luar contoh (mis. `kurang`, `n`, `pJudul`) hanya ada bila tampak di contoh. |
| Di atas + `README.md` kit (rekomendasi) | Referensi lengkap semua kunci `config.js` dan tipe `_T`; AI tidak perlu menebak. |
| Di atas + akses internet ke kit.donat.id | AI juga bisa membuka kit dan README terbaru, dan menguji hasil di peramban. |

Tanpa berkas contoh sama sekali, AI tidak akan tahu format `config.js`; tanpa `INSTRUKSI.md` AI tidak tahu aturan (tiga berkas saja, di luar lingkup apa). Batas yang tidak bisa dilewati lewat contoh: kebutuhan di luar kemampuan kit (stok otomatis, login, backend) memerlukan perluasan kit oleh pemelihara kit, bukan oleh pembuat aplikasi.

## Menghosting kit (kit.donat.id)

- Unggah isi folder `kit/` apa adanya ke akar kit.donat.id (`/donat/`, `/svg/`, `/cetak/`, `app.js`, `style.css`, dan seterusnya). `INSTRUKSI.md` dan `README.md` boleh ikut dipublikasikan.
- Hosting statis biasa cukup. Aplikasi memuat kit lewat `<script>` dan `<link>`, jadi header CORS tidak diperlukan. `localStorage` tetap milik origin aplikasi, bukan kit.donat.id.
- Semua aplikasi memakai kit yang sama dan langsung terdampak setiap perubahan di sana. Perubahan harus kompatibel mundur (opsi baru, bukan perilaku baru untuk konfigurasi lama); perubahan yang merusak diterbitkan di jalur berversi (mis. `/v2/`) dan aplikasi memilih jalurnya sendiri di `index.html`.
- Cache: beri umur cache pendek atau pakai penanda versi pada jalur bila perubahan harus cepat sampai ke semua aplikasi.
- Setelah mengubah kit, uji ulang `kasir/` dan `perpustakaan/` sebelum menerbitkan.

## Berkas data: `<aplikasi>.data.js`

```js
var datasetVersi = "2026-11-30a";
var dataset = {
  kategori: _T("kode|nama|status:option:Aktif,Nonaktif", [["K01", "Makanan", "Aktif"], ["K02", "Minuman", "Aktif"]]),
  produk: _T("kode|nama|kategori_id:ref:kategori|stok:number|harga:rp|status:option:Aktif,Nonaktif", [ ... ])
};
```

`_T("kolom:tipe:arr|...", baris, namaBawaan?)` ada di `kit/dataset.js`. Tipe kolom: `text` (bawaan), `textarea`, `number`, `rp` (rupiah bulat), `date` (`YYYY-MM-DD`), `option` (`arr` = pilihan dipisah koma), `ref` (`arr` = tabel induk, nilai = id). Kolom `id`, `nama`, `status`, `keterangan` dilengkapi otomatis bila tidak ditulis. Mode develop: 2 record per tabel.

## Berkas konfigurasi: `config.js`

Data saja. Tujuh objek global:

### `appInfo`

| Kunci | Arti |
| --- | --- |
| `nama`, `organisasi`, `deskripsi` | judul tab, nama sidebar, teks landing, kop cetak |
| `prefix` | awalan kunci `localStorage` (dataset, profil, foto, notifikasi); unik per aplikasi |
| `warna` | (opsional) peta status ke warna untuk status di luar bawaan (Draft, Diajukan, Selesai, Aktif, Nonaktif, Baik, Rusak) |
| `kop` | `logo` (berkas gambar; kosong = logo pustaka), `kota`, `alamat` (baris di bawah nama organisasi) |
| `profil` | bawaan profil: `nama`, `jabatan`, `peran`, `unit`, `email`, `telepon`, `bio` |

### `appModul` (halaman daftar)

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `tb` | tabel dataset | wajib |
| `judul`, `sub` | judul dan subjudul halaman | wajib / kosong |
| `cols` | kolom tabel; `"#nama"` = kolom hitung `appHitung` | dari dataset (maks 7) |
| `filter` | kolom `option`/`ref` untuk filter | dari dataset (maks 4) |
| `cari` | kolom yang dicari | kolom `text` dan `ref` |
| `alur` | urutan status untuk tombol Lanjut | tanpa alur |
| `anak` | tabel rincian (tab di detail): `["tb"]` atau `{"tb","cols","anak"}` bersarang | tanpa anak |

Rute: `?m_xxx/m_xxx/1` (daftar), `?m_xxx/detail/<id>.<tabelAnak>` (detail). Tabel anak punya kolom `ref` ke induknya.

### `appHitung` (kolom hitung)

`appHitung[nama] = { tb, t, fmt?, <satu rumus> }`. `tb` = tabel pemilik baris, `t` = judul kolom, `fmt: "angka"` bila bukan rupiah. Dipakai sebagai `"#nama"` di `cols`, `ringkas`, `terbilang`, laporan, dan KPI.

| Rumus | Arti |
| --- | --- |
| `"kali": ["jumlah","harga"]` | hasil kali dua kolom baris |
| `"kurang": ["bayar","#total"]` | selisih; operand = kolom atau `#hitungan` |
| `"jumlah": {"tb":"x_item","kol":"#jml"}` | jumlah `kol` (kolom atau `#hitungan`) di baris anak |
| `"n": "x_item"` | banyak baris anak |

### `appCetak` (dokumen cetak)

Rute `?cetak/dok/<jenis>.<id>`. Tombol Cetak muncul di detail tabel `tb`; jenis lain untuk tabel yang sama menjadi chip.

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `judul` | judul dokumen (huruf besar) dan label tombol/chip | wajib |
| `tb` | tabel utama; rekaman dipilih lewat id di rute | wajib |
| `nomor`, `tanggal` | kolom `tb` untuk nomor dan tanggal kanan atas | tanpa |
| `meta` | kolom `tb` di bawah kop | tanpa |
| `anak` | `{"tb","cols"}` rincian; `cols` boleh `"#nama"` | tanpa rincian |
| `ringkas` | kolom atau `"#nama"` di bawah tabel | tanpa |
| `terbilang` | kolom hitung uang yang dieja | tanpa |
| `ttd` | `[[judul, nama, jabatan]]`; nama kosong = garis kosong | tanpa |
| `catatan` | baris catatan kaki | tanpa |
| `kop` | `"ringkas"` = hanya baris alamat pertama | kop penuh |

Tombol Cetak tabel (`?cetak/tabel/<id>`) ada di setiap tabel tanpa konfigurasi.

### `appLaporan`

`appLaporan[id] = { judul, sub, tb, per, pJudul?, kolom, chip? }`. Rute `?lap/<id>/<param>`.

- `per`: kolom pengelompok. `ref` = satu baris per baris tabel acuan (termasuk yang kosong), `date` = per bulan (`MM/YYYY`), `option` = per nilai.
- `pJudul`: judul kolom pengelompok (bawaan dari nama kolom).
- `kolom`: `[[judul, kolom?]]`. Tanpa kolom = banyak baris; dengan nama kolom atau `"#hitungan"` = jumlahnya.
- `chip`: kolom `option` penyaring; param rute = nilai huruf kecil atau `semua`.

### `appBeranda` (landing, dashboard, profil, notifikasi)

| Kunci | Arti |
| --- | --- |
| `istilah` | kata untuk dokumen beralur (mis. "Penjualan"), dipakai di judul kartu |
| `tunggu`, `tungguTeks` | status yang dianggap menunggu tindakan dan frasanya (mis. "Draft", "belum dibayar"); dipakai dashboard dan notifikasi |
| `slides` | `[{kelas, art, pill?, judul, teks, tombol}]`; `art` = ikon `svg/`; `tombol` = `[[teks, kunciMenu]]`; teks boleh memuat `{tabel}` (banyak baris) dan `{tunggu}` |
| `kpi`, `kpi2` | `[{nama, icon, tb, jumlah?, saring?, tunggu?}]`: tanpa `jumlah` = banyak baris; `jumlah` = kolom atau `#hitungan`; `saring` = `{kolom: nilai}`; `tunggu: 1` = banyak yang menunggu. `kpi` juga menjadi angka di landing |
| `bar` | `{judul, tb, per, jumlah, bagi, satuan}`: nilai per kelompok dibagi `bagi` |
| `terbaru` | `{tb, tgl, kolom}`: 5 baris terbaru menurut kolom `tgl` |
| `alur` | `{judul, teks, langkah: [[judul, teks]]}`: bagian "alur" di landing |

Status alur (grafik status, kartu profil) diambil dari `alur` di `appModul`.

### `menuData`

`menuData = { rute, nav }`. `rute` memetakan kunci menu ke rute (`"m_produk-m_produk": "m_produk/m_produk/1"`, laporan `"lap-bulanan": "lap/bulanan/semua"`). `nav`: `parent_id` 0 = menu utama (sidebar), selain itu = menu kiri halaman dalam grup; `slot` = urutan di bar bawah ponsel (slot sama digabung jadi "Lainnya", maks 5 slot); `singkat` = label layar kecil; `url` = kunci di `rute`; `ikon` = nama ikon `svg/`. Menu `beranda`, `dashboard`, `profil` wajib ada di `rute`.

## Pola yang dicontohkan

| Pola | `kasir/` | `perpustakaan/` |
| --- | --- | --- |
| Master sederhana | `kategori` | `kategori`, `anggota` |
| Daftar berelasi, kolom hitung | `produk` (`#nilai`) | `buku` |
| Alur status + tabel anak sebagai tab | `penjualan` + `penjualan_item` (`#total`, `#kembali`) | `peminjaman` + `peminjaman_item` (`#buku`) |
| Laporan dengan chip | `bulanan` (chip metode), `rekap` | `bulanan` (chip status), `rekap` |
| Dokumen cetak | `struk` (kop ringkas), `nota` (terbilang, tanda tangan) | `bukti` |

## Pengujian

Uji lewat server statis dari folder induk di 390 px dan desktop, tanpa error konsol. Diuji di Chromium: landing, dashboard, profil, daftar, detail bertab, alur status, tambah item, laporan dan chip, dokumen cetak (tampilan layar). Belum diuji: layar 451-700 px, `localStorage` penuh, hasil cetak PDF dari template baru, dan cetak di Firefox/Safari (halaman bernama `@page dok` perlu dicek).

## Catatan

- CSV memakai pemisah titik koma, UTF-8 dengan BOM; impor mengenali koma, titik koma, tab, dan CSV Excel lama. Batas impor 500 baris dan 1 MB per berkas (`ui.csv.MAKS`).
- `apple-touch-icon` di `index.html` menunjuk ke `donat.id`; ganti dengan ikon aplikasi saat membuat PWA (manifest dan service worker belum ada).
- Di luar lingkup kit: backend, login dan hak akses, audit trail, upload berkas, ekspor PDF/Excel, integrasi API, perhitungan yang mengubah data antar tabel (mis. stok otomatis), denda otomatis dari tanggal.
- Asal kit: diturunkan dari DonatJS Kit; lapisan proyek lama (`app.data.js`, `menu.data.js`, `dataset.js`, `hitung.js`, `laporan.js`, `beranda.js`, `notif.js`) kini generik atau digabung ke `config.js` dan `<aplikasi>.data.js`.
