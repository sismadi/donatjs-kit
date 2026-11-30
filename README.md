# DonatJS Kit

Kerangka (template) aplikasi web berbasis [DonatJS](donat/donat.js). Dipakai untuk dua hal: **proyek baru** dan **konversi aplikasi lama ke DonatJS**. Tanpa backend, tanpa dependensi (JS dan CSS murni): data di `dataset.js` + `localStorage`.
Satu tabel di dataset sudah cukup untuk menghasilkan halaman daftar, filter, pencarian, form, drawer, dan detail bertab.

```
python3 -m http.server 8000     # lalu buka http://localhost:8000
```

## Isi kerangka

- Halaman daftar generik: kolom, filter (chip dan pilihan), pencarian, paging, tambah/ubah/hapus, alur status (tombol Lanjut).
- Menu tabel seragam di setiap tabel (daftar, tab anak, laporan): **Ekspor CSV**, **Impor CSV** (kecuali laporan, yang baca-saja), dan **Cetak**; satu komponen `ui.aksiTabel`, tanpa konfigurasi. Ekspor mengikuti filter dan pencarian; impor meninjau dulu, lalu menambah baris baru dan memperbarui baris ber-id sama; Cetak mencetak semua baris, bukan satu halaman paging.
- Detail bertab untuk tabel anak, bersarang tanpa batas; alamat bisa di-bookmark dan tombol Back berfungsi.
- Beranda (landing dengan slider), Dashboard (KPI, bar, pie), Profil (ubah profil dan foto), Notifikasi.
- Laporan baca-saja dengan tombol Cetak dan chip variasi.
- Semua cetak lewat pustaka `cetak/` (tidak ada `window.print()` langsung di halaman): tombol Cetak pada tabel (daftar, tab anak, laporan) membuka `?cetak/tabel/<id>` dengan kop, judul, tanggal cetak, seluruh baris terfilter, dan jumlah baris, A4 lanskap.
- Dokumen cetak (nota, surat jalan, struk) dari satu definisi data: kop, info, rincian, ringkasan, terbilang, tanda tangan, catatan; A4 tegak; alamat bisa di-bookmark. Pustaka `cetak/`, setara `donat/` dan `svg/`.
- Menu: sidebar, bar bawah ponsel (maks 5 slot, slot sama digabung jadi "Lainnya"), menu kiri halaman yang menjadi tabs di layar kecil.
- Tema warna lewat variabel CSS, dapat diganti saat berjalan; pustaka ikon SVG (`svg/index.html` menampilkan semua ikon).

## Dua lapisan

| Lapisan | Berkas |
| --- | --- |
| **Kerangka** (sama di semua proyek) | `donat/`, `svg/`, `cetak/`, `app.js`, `crud.js`, `menu.js`, `script.js`, `style.css`, `index.html` |
| **Proyek** (diganti per proyek) | `app.data.js`, `menu.data.js`, `dataset.js`, `hitung.js`, `laporan.js`, `beranda.js`, `notif.js` |

Kekhasan domain ditulis sebagai data di lapisan proyek, bukan dengan mengubah berkas kerangka. Urutan `<script>` di `index.html` penting: `app.js` dan `hitung.js` sebelum `crud.js`. Urutan `<link>`: `cetak/cetak.css` setelah `style.css` (aturan `@page` bernama harus mengikuti `@page` lanskap laporan).
`donat/`, `svg/`, dan `cetak/` adalah pustaka bersama lintas proyek: ubah hanya di sumbernya.

## Mulai proyek (baru atau konversi)

1. Salin folder ini dan ganti namanya. Catat versi kerangka yang dipakai di README proyek.
2. `app.data.js` → `appInfo`: `nama`, `organisasi`, `deskripsi`, `prefix` (awalan kunci `localStorage`, **ganti per proyek**), `profil` bawaan, `kop` (logo, kota, alamat untuk dokumen cetak).
3. `index.html`: ubah `<title>`, `<meta description>`, `apple-mobile-web-app-title`, dan ikon PWA. Judul tab dan teks sidebar ditimpa dari `appInfo` saat dijalankan.
4. `dataset.js`: ganti tabel contoh dengan tabel proyek. Naikkan `datasetVersi` setiap skema berubah.
5. Untuk tiap halaman: satu entri di `app.data.js` dan satu di `menu.data.js` (resep di bawah). Untuk tiap dokumen cetak: satu entri `appCetak`.
6. Sesuaikan `hitung.js`, `laporan.js`, dan teks di `beranda.js` (slide, KPI, alur landing); hapus yang tidak dibutuhkan.
7. Salin `INSTRUKSI.md` ke instruksi proyek AI Anda, ganti `{NamaProyek}`, dan isi "Domain proyek" (untuk konversi, isi juga "Aplikasi sumber").

## Konversi aplikasi lama ke DonatJS

Konversi berarti **memindahkan perilaku bisnis ke data**, bukan menyalin kode lama. Aplikasi lama (PHP, jQuery, framework apa pun) hanya menjadi sumber acuan; tidak ada kodenya yang dibawa ke proyek. Kerjakan per domain atau modul, satu selesai dan teruji sebelum lanjut.

**Alur**

1. **Inventaris.** Daftar semua entitas (tabel dan kolom bertipe), relasi, status dan alurnya, halaman, hitungan, laporan, dan peran pengguna dari aplikasi lama. Hasilnya satu tabel inventaris.
2. **Pemetaan.** Petakan tiap butir ke padanan DonatJS memakai tabel di bawah. Butir tanpa padanan ditandai, bukan ditebak.
3. **Putusan.** Butir yang di luar lingkup atau ambigu ditanyakan dahulu (login, upload, ekspor, integrasi, aturan validasi khusus).
4. **Skema.** Tulis `dataset.js` (tabel, tipe kolom, `ref`), lalu `app.data.js` dan `menu.data.js`. Naikkan `datasetVersi`.
5. **Hitungan dan laporan.** Pindahkan rumus ke `hitung.js`, laporan ke `laporan.js`.
6. **Data.** Mode develop memakai 2 record contoh per tabel. Pemindahan data nyata dikerjakan sebagai langkah terpisah dan hanya dengan persetujuan (lihat "Data lama").
7. **Verifikasi kesetaraan.** Bandingkan fitur lama dan baru dalam satu tabel: Fitur lama | Padanan DonatJS | Status (Setara, Disederhanakan, Ditunda, Di luar lingkup).

**Pemetaan konsep**

| Aplikasi lama | DonatJS |
| --- | --- |
| Tabel database / entitas | Tabel di `dataset.js` (`_T`) |
| Kunci asing | Kolom `ref` (nilai = id tabel induk) |
| Enum, lookup kecil | Kolom `option` |
| Header dan rincian (induk-anak) | `anak` pada entri induk: tab di halaman detail |
| Status dan alur persetujuan | Kolom `status:option` + `alur` (tombol Lanjut) |
| Kolom turunan: total, subtotal, nilai | `hitung.kol`, ditulis `"#nama"` di `cols` |
| Halaman daftar, form tambah/ubah, hapus | Satu entri `appModul` + satu entri `menu.data.js`; form datang dari `tipe` |
| Dropdown atau tab penyaring | Chip filter (otomatis dari kolom `option`/`ref`) |
| Laporan tabel yang dicetak | `lap.controller` + `ui.laporan` (tombol Cetak sudah ada); variasi = chip |
| Tombol Print atau `window.print()` pada halaman tabel | `ui.aksiTabel`; cetak lewat `cetak/tabel/<id>` |
| Dokumen cetak: nota, surat jalan, struk, kwitansi | Satu entri `appCetak` per jenis dokumen; kop dari `appInfo` |
| Dashboard, ringkasan | `beranda.js` (KPI, bar, pie) |
| Pemberitahuan | `notif.js` |
| Menu dan navigasi | `menu.data.js` |
| Warna, tema, logo | Variabel CSS `:root` di `style.css`; ikon dari `svg/` |

**Halaman cetak lama.** Satu halaman HTML cetak per dokumen (dengan kop, tabel, dan gaya yang disalin) digabung menjadi entri `appCetak`; halaman yang hanya berbeda isi menjadi entri berbeda, bukan berkas baru. Dibuang: prototipe dan salinan identik, salinan dengan data contoh, fungsi tabel dan CSS cetak lama, serta serah-terima data lewat `localStorage` (data kini dibaca langsung dari dataset berdasarkan id). Halaman cetak yang hanya berisi tabel adalah laporan: pakai `ui.laporan`. Teks tetap (alamat, rekening, catatan) menjadi data di `appInfo.kop` atau `catatan`.

**Di luar lingkup kerangka** (tanyakan dahulu bila aplikasi lama memilikinya): login dan hak akses, audit trail, upload berkas, ekspor PDF/Excel, integrasi API pihak lain, proses latar belakang, real-time.

**Data lama**

- Pindahkan data dengan skrip sekali jalan di luar kerangka (bukan bagian aplikasi) yang menghasilkan isi `data` di `dataset.js`. Hasilnya harus mengikuti format: `rp` bilangan bulat, `date` `YYYY-MM-DD`, `ref` berisi id tabel induk, `id` bilangan bulat unik per tabel.
- `_T` memberi `id` berurutan mulai 1. Bila id lama harus dipertahankan (mis. dirujuk dokumen lain), tulis objek `{ tipe, data }` langsung dengan id aslinya.
- Data disimpan di `localStorage` (sekitar 5 MB per origin). Data besar tidak cocok; tanyakan dahulu sebelum memuat data nyata dalam jumlah banyak.

## Resep

**Halaman daftar baru** (contoh `pemasok`):

```js
// dataset.js
pemasok: _T('kode|nama|kota|status:option:' + _AKT, [['P01', 'Pemasok A', 'Bandung', 'Aktif'], ['P02', 'Pemasok B', 'Medan', 'Aktif']]),
```
```json
// app.data.js (appModul)
"m_pemasok": {"tb":"pemasok","judul":"Pemasok","sub":"Data master pemasok"}
```
```json
// menu.data.js: satu pasang di "rute", satu entri di "nav"
"m_pemasok-m_pemasok": "m_pemasok/m_pemasok/1"
{"id":12,"parent_id":3,"nama":"Pemasok","singkat":"Pemasok","deskripsi":"","url":"m_pemasok-m_pemasok","ikon":""}
```

**Tabel anak:** tabel anak punya kolom `ref` ke induknya; tulis `"anak":["nama_tabel"]` pada entri induk. Bersarang atau dengan kolom hitung: `{"tb":"x","cols":[...],"anak":[...]}`.
**Laporan baru:** satu fungsi di `lap.controller` yang memanggil `ui.laporan(...)`, plus satu `rute` dan satu `nav` di `menu.data.js`. Variasi = chip lewat `lap.view.pilih`.
**Kolom hitung:** tambah `{t, s, f}` di `hitung.kol`, lalu tulis `"#nama"` di `cols` entri modul.
**Cetak tabel:** tanpa langkah; setiap tabel daftar, tab anak, dan laporan otomatis memakai `?cetak/tabel/<id>`. Tabel buatan khusus: `ui.aksiTabel(id, { judul, cols, rows })` dengan `id` huruf kecil. Tidak boleh memanggil `window.print()` langsung; satu-satunya pemanggil adalah `cetak.controller.cetak`.

**Dokumen cetak baru:** satu entri di `appCetak` (`app.data.js`), tanpa berkas baru. Tombol Cetak muncul di halaman detail tabel `tb`; bila satu tabel punya beberapa jenis, jenis lain menjadi chip di halaman cetak.

```json
"kwitansi": {"judul":"Kwitansi","tb":"dokumen","nomor":"nomor","tanggal":"tgl","meta":["nama"],"ringkas":["#total"],"terbilang":"#total","ttd":[["Penerima"]]}
```

## Referensi konfigurasi

**Tipe kolom dataset** (`_T('kolom:tipe:arr|...')`): `text` (bawaan), `textarea`, `number`, `rp` (rupiah bulat), `date` (`YYYY-MM-DD`), `option` (`arr` = pilihan dipisah koma), `ref` (`arr` = tabel induk, nilai = id). Kolom `id`, `nama`, `status`, `keterangan` dilengkapi otomatis bila tidak ditulis.

**Entri `appModul`:**

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `tb` | tabel dataset | wajib |
| `judul`, `sub` | judul dan subjudul halaman | wajib / kosong |
| `cols` | kolom tabel; `"#nama"` = kolom hitung | dari dataset (maks 7) |
| `filter` | kolom `option`/`ref` untuk filter | dari dataset (maks 4) |
| `cari` | kolom yang dicari | kolom `text` dan `ref` |
| `alur` | urutan status untuk tombol Lanjut | tanpa alur |
| `anak` | tabel rincian (tab di halaman detail) | tanpa anak |

**Entri `menuData.nav`:** `parent_id` 0 = menu utama (sidebar), selain itu = menu kiri halaman dalam grup. `slot` = urutan di bar bawah ponsel (slot sama digabung jadi "Lainnya", maks 5 slot), `singkat` = label layar kecil, `url` = kunci di `menuData.rute`, `ikon` = nama ikon `svg/`.

**Rute:** `?modul/fungsi/param`, mis. `?m_dokumen/detail/1.dokumen_item`. Slug diubah ke huruf kecil, jadi `param` ditulis huruf kecil tanpa spasi.

**Entri `appCetak`** (rute `?cetak/dok/jenis.id`, mis. `?cetak/dok/nota.1`; kunci jenis huruf kecil tanpa spasi):

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `judul` | judul dokumen (dicetak huruf besar) dan label tombol/chip | wajib |
| `tb` | tabel utama; rekaman dipilih lewat id di rute | wajib |
| `nomor`, `tanggal` | kolom `tb` untuk nomor dan tanggal di kanan atas | tanpa |
| `meta` | kolom `tb` di bawah kop (judul: nilai) | tanpa |
| `anak` | `{"tb":"...","cols":[...]}` rincian; `cols` boleh `"#nama"` | tanpa rincian |
| `ringkas` | kolom atau `"#nama"` di bawah tabel (rata kanan) | tanpa |
| `terbilang` | kolom hitung uang yang dieja ("Dua juta ... rupiah") | tanpa |
| `ttd` | `[[judul, nama, jabatan]]`; nama kosong = garis kosong | tanpa |
| `catatan` | baris catatan kaki | tanpa |
| `kop` | `"ringkas"` = hanya baris alamat pertama | kop penuh |

Rute tabel `?cetak/tabel/<id>` (id = kunci `ui.tbl`, mis. `laporan`, `m_barang`, `m_dokumen.dokumen_item`) tanpa konfigurasi; kop dari `appInfo`. Tidak bisa di-bookmark: dibuka tanpa halaman asal, tampil pesan dan tombol Kembali.

`appInfo.kop`: `logo` (berkas gambar logo organisasi; kosong = logo pustaka `svg/`), `kota` (awalan tanggal), `alamat` (baris di bawah nama organisasi). Nama organisasi dari `appInfo.organisasi`.

## Pola yang dicontohkan

| Pola | Contoh | Lokasi |
| --- | --- | --- |
| Master sederhana | `kategori` | `m_kategori` |
| Daftar berelasi, filter, kolom hitung `#nilai` | `barang` | `m_barang` |
| Alur status + tabel anak sebagai tab + kolom `#total` | `dokumen`, `dokumen_item` | `m_dokumen` |
| Laporan + Cetak; laporan dengan chip variasi | `rekap`; `bulanan` | `laporan.js` |
| Dokumen cetak: nota (terbilang, tanda tangan), surat jalan (tanpa harga), struk (kop ringkas) | `nota`, `jalan`, `struk` | `appCetak`, `cetak/` |
| Landing, dashboard, profil | `beranda/*` | `beranda.js` |
| Notifikasi | dokumen berstatus Diajukan | `notif.js` |
| Slot "Lainnya" di ponsel | Transaksi dan Laporan berbagi slot 4 | `menu.data.js` |

## Pengujian

Uji lewat server statis di 390 px dan desktop, tanpa error konsol. Kerangka ini diuji di Chromium pada kedua lebar tersebut: landing, dashboard, profil, daftar, tambah, detail bertab, alur status, laporan dan chip, notifikasi, menu ponsel. Belum diuji: layar 451-700 px dan `localStorage` penuh. Dokumen cetak diuji di Chromium (layar 390 px dan desktop, hasil PDF A4 tegak satu halaman, laporan tetap lanskap); belum diuji di Firefox dan Safari, yang dukungannya pada halaman bernama (`@page dok`) perlu dicek sebelum dipakai. Cetak tabel diuji di Chromium headless (laporan, daftar, tab anak: halaman template terbuka, Cetak dipanggil sekali, Kembali memulihkan halaman asal, dibuka langsung = pesan); tampilan 390 px dan hasil PDF A4 lanskap belum diuji.

## Catatan

- `dataset` dan `datasetVersi` di `localStorage` ditulis `donat/donat.js` tanpa awalan. Dua proyek pada origin yang sama saling menimpa data; pakai port berbeda per proyek. Ini penting saat aplikasi lama dan hasil konversinya dijalankan berdampingan untuk dibandingkan.
- Cetak tabel (`?cetak/tabel/<id>`) tidak bisa di-bookmark karena isinya (filter, pencarian) hidup di halaman asal; dibuka langsung, tampil pesan dan tombol Kembali. Kertasnya A4 lanskap lewat halaman bernama `tabel`.
- Dokumen cetak memakai ukuran kertas A4 tegak lewat halaman bernama; bila peramban tidak mendukungnya, ukuran mengikuti `@page` di `style.css` (A4 lanskap) atau pilihan pengguna di dialog cetak.
- `apple-touch-icon` di `index.html` menunjuk ke `donat.id`. Ganti dengan ikon proyek saat membuat PWA (manifest dan service worker belum ada).
- Di luar lingkup kerangka: backend, login dan hak akses, audit trail, ekspor PDF/Excel (hanya CSV dan Cetak).
- CSV memakai pemisah titik koma (`ui.csv.PEMISAH` di `app.js`; Excel berlokal Indonesia membukanya langsung), UTF-8 dengan BOM. Impor mengenali koma, titik koma, dan tab, dan CSV Excel lama (Windows-1252). Batas impor 500 baris dan 1 MB per berkas (`ui.csv.MAKS`), karena data tinggal di `localStorage`.
- Hal yang belum dirapikan di kerangka (palet status literal, dua komponen tab) ada di `INSTRUKSI.md` bagian 12; cara memperbarui kerangka di bagian 13; panduan konversi lengkap (termasuk halaman cetak lama) di bagian 14.
- Asal kerangka: diturunkan dari proyek NsistemDonatJS. Modul daftar dan laporan yang hanya berbeda dataset diringkas menjadi satu contoh per pola.
