# DonatJS Kit (template)

Template untuk membuat banyak aplikasi web serupa (kasir, perpustakaan, LMS, keuangan, gudang, antrian, parkir, rekam medis, halaman landing, dan lainnya) tanpa backend dan tanpa dependensi: JS dan CSS murni, data di `dataset` + `localStorage`.

**Pengembang aplikasi hanya membuat tiga berkas:** `index.html`, `config.js`, dan `<aplikasi>.data.js`. Semua CSS dan JS dimuat dari kit yang di-host di **https://kit.donat.id/**. Aplikasi berdiri sendiri: tiga berkas itu cukup di hosting statis mana pun, tanpa menyalin kit. Satu-satunya tambahan adalah `sw.js` (satu baris) bila aplikasi memakai [PWA](#pwa-opsional). [SSO](#sso-opsional-appsso) cukup diatur di `config.js`.

```
https://kit.donat.id/    kit bersama (folder kit/ ini di-host apa adanya di akar domain)
kasir/                   index.html + config.js + kasir.data.js          (contoh)
perpustakaan/            index.html + config.js + perpustakaan.data.js   (contoh)
landing/                 index.html + config.js + landing.data.js        (contoh landing, appLanding)
```

```
cd kasir && python3 -m http.server 8000     # http://localhost:8000/
```

Aplikasi memuat kit lewat internet, jadi perlu koneksi ke kit.donat.id. Untuk bekerja offline atau menguji perubahan kit: jalankan kit di port lain (`cd kit && python3 -m http.server 8001`) dan ganti `https://kit.donat.id/` menjadi `http://localhost:8001/` di `index.html` (satu ganti-semua; kembalikan sebelum diunggah).

Aturan kerja untuk pengembang dan AI ada di [INSTRUKSI.md](INSTRUKSI.md).

## Isi kit

- Halaman daftar generik: kolom, filter (chip dan pilihan), pencarian, paging, tambah/ubah/hapus, alur status (tombol Lanjut), semuanya dari `dataset[tb].tipe`.
- Menu tabel seragam di setiap tabel: satu tombol **Lainnya** berisi **Ekspor CSV**, **Impor CSV** (kecuali laporan), dan **Cetak** (`ui.aksiTabel`); popover di desktop, bottom sheet di layar <= 700 px. Di daftar, menu juga berisi **Filter**: drawer berisi info jumlah data, chip filter aktif, Reset, pilihan filter, dan baris per halaman; pencarian tetap di halaman.
- Detail bertab untuk tabel anak, bersarang tanpa batas; alamat bisa di-bookmark.
- Beranda (landing dengan slider), Dashboard (KPI, bar, pie), Profil (ubah profil dan foto), Notifikasi.
- **Landing generik** (`landing.js` + `landing.css`, dibaca dari `appLanding`): slider, angka, simulasi alur, perbandingan, kartu fitur, katalog berfilter, harga, FAQ, ajakan. Ikon latar kartu bisa diatur dari data (posisi, ukuran, warna, opasitas, animasi, rotasi, tampil). **Tema** (palet, font, sudut, gaya kartu) dan **layout hero** (split, tengah, polos, foto) juga dari data.
- Laporan baca-saja dengan Cetak dan chip variasi.
- Dokumen cetak (nota, struk, kwitansi, surat, bukti) dari satu definisi data, A4 tegak, lewat `cetak/`.
- Menu: sidebar; di layar <= 700 px menjadi 5 slot (bar bawah <= 450 px, bar atas 451-700 px; tombol Lainnya = bottom sheet / panel turun dari bar atas); menu kiri halaman yang menjadi tabs di layar kecil.
- Tema warna lewat variabel CSS; pustaka ikon SVG (`svg/index.html` menampilkan semua ikon) dan, terpisah dan opsional, generator ilustrasi niche (`svg/gen.js` + `svg/gen.data.js`; `svg/gen.html` menampilkan semua).
- **Aksen warna dan latar gen.js** (`aksen.js`): skrip biasa (bukan modul, jadi aman dimuat lintas domain tanpa CORS), dimuat paling akhir dengan `defer` setelah `svg/gen.data.js` dan `svg/gen.js`; dibaca dari `appAksen` dan `appAksenPalet` di `config.js`. Matikan sementara dengan `?polos`. Manual `latar: []`: `README-latar.md`.
- **PWA** (opsional, `pwa.js` + `pwa/sw-kit.js`): bisa dipasang ke layar utama dan dibuka offline.
- **Login demo dan SSO** (opsional, `auth.js`): masuk, daftar, lupa password, peran; satu aplikasi bisa menjadi penerbit SSO untuk aplikasi lain.
- **Penunjuk gulir**: garis posisi di tepi atas dan tombol kembali ke atas (muncul setelah digulir 300 px), aktif di semua aplikasi; matikan dengan `appInfo.gulir: false`.
- **LMS, pesan, dan kinerja** (opsional, `lms.js`, `pesan.js`, `kinerja.js`): kursus, ujian, sertifikat, pesan internal, dan laporan kinerja dosen.

## Membuat aplikasi baru

1. Salin folder `kasir/` (atau `perpustakaan/`; untuk halaman landing, `landing/`), ganti namanya, dan ganti nama berkas data (`<aplikasi>.data.js`).
2. `index.html`: ganti `<title>`, meta description, `apple-mobile-web-app-title`, teks sidebar awal, dan nama berkas data di `<script>`. URL `https://kit.donat.id/...` dan urutan `<script>` tidak diubah.
3. `<aplikasi>.data.js`: ganti `dataset` dengan tabel aplikasi dan naikkan `datasetVersi` setiap skema berubah.
4. `config.js`: isi `appInfo` (`prefix` wajib unik per aplikasi), lalu `appModul`, `appHitung`, `appCetak`, `appLaporan`, `appBeranda`, `menuData` sesuai tabel. Aplikasi landing mengisi `appInfo` dan `appLanding`.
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

Tanpa berkas contoh sama sekali, AI tidak akan tahu format `config.js`; tanpa `INSTRUKSI.md` AI tidak tahu aturan (tiga berkas saja, di luar lingkup apa). Batas yang tidak bisa dilewati lewat contoh: kebutuhan di luar kemampuan kit (stok otomatis, login sungguhan, backend) memerlukan perluasan kit oleh pemelihara kit, bukan oleh pembuat aplikasi.

## Menghosting kit (kit.donat.id)

- Unggah isi folder `kit/` apa adanya ke akar kit.donat.id (`/donat/`, `/svg/`, `/cetak/`, `app.js`, `style.css`, `landing.js`, `landing.css`, dan seterusnya). `INSTRUKSI.md` dan `README.md` boleh ikut dipublikasikan.
- Hosting statis biasa cukup. Aplikasi memuat kit lewat `<script>` dan `<link>`, jadi header CORS tidak diperlukan, kecuali untuk PWA: agar berkas kit bisa disimpan untuk offline, kit harus mengirim `Access-Control-Allow-Origin`. Berkas `_headers` sudah memuatnya untuk hosting yang membaca berkas itu; di hosting lain, atur di server dan periksa header responsnya. `localStorage` tetap milik origin aplikasi, bukan kit.donat.id.
- Semua aplikasi memakai kit yang sama dan langsung terdampak setiap perubahan di sana. Perubahan harus kompatibel mundur (opsi baru, bukan perilaku baru untuk konfigurasi lama); perubahan yang merusak diterbitkan di jalur berversi (mis. `/v2/`) dan aplikasi memilih jalurnya sendiri di `index.html`.
- Cache: beri umur cache pendek atau pakai penanda versi pada jalur bila perubahan harus cepat sampai ke semua aplikasi. Naikkan `?v=` di `index.html` dan `kitVersi` di `script.js` setiap kit diunggah.
- Urutan muat CSS: `landing.css` dimuat setelah `style.css`, dan `cetak/cetak.css` setelah `style.css`; jangan dipindahkan.
- Setelah mengubah kit, uji ulang `kasir/`, `perpustakaan/`, dan `landing/` sebelum menerbitkan.

## Mengunggah perubahan kit

1. Unggah kit lebih dulu, semua berkas yang berubah sekaligus.
2. Naikkan `kitVersi` di `script.js` dan `?v=` di `index.html` setiap aplikasi (juga `VER` di `preview.html`). `app.js` lama dari cache bersama `landing.js` baru membuat halaman landing kosong.
3. Baru unggah `config.js` yang memakai kunci baru.

Bila cache semua aplikasi tidak bisa dijamin serentak, terbitkan di jalur berversi (`/v2/`).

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

Data saja: tanpa fungsi, tanpa penugasan turunan, tanpa tabel `dataset` (tabel ada di `<aplikasi>.data.js`). Tujuh objek global untuk aplikasi data, ditambah `appLanding`, `appKatalog`, `appAksen`, dan `appAksenPalet` (opsional), serta `appAkses`, `appSso`, `appInfo.login`, dan `appInfo.pwa` (opsional):

### `appInfo`

| Kunci | Arti |
| --- | --- |
| `nama`, `organisasi`, `deskripsi` | judul tab, nama sidebar, teks landing, kop cetak |
| `prefix` | awalan kunci `localStorage` (dataset, profil, foto, notifikasi); unik per aplikasi |
| `warna` | (opsional) peta status ke warna untuk status di luar bawaan (Draft, Diajukan, Selesai, Aktif, Nonaktif, Baik, Rusak) |
| `kop` | `logo` (berkas gambar; kosong = logo pustaka), `kota`, `alamat` (baris di bawah nama organisasi) |
| `profil` | bawaan profil: `nama`, `jabatan`, `peran`, `unit`, `email`, `telepon`, `bio` |
| `login` | (opsional) `true` = semua halaman selain `auth` hanya terbuka setelah masuk (`auth.js`); lihat bagian `auth` di bawah |
| `pwa` | (opsional) pengaturan PWA, atau `false` untuk mematikan; lihat bagian [PWA](#pwa-opsional) |
| `gulir` | (opsional) `false` mematikan garis penunjuk gulir dan tombol kembali ke atas |
| `qris` | (opsional) berkas gambar QRIS statis toko untuk pembayaran QRIS di `appKatalog`; kosong = kotak penanda |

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

`kartu` (opsional): halaman tampil sebagai kartu berkas yang bisa diunduh, bukan tabel, untuk tamu dan peran di luar `kelola`. Bentuk: `{"berkas": kolom alamat berkas, "teks": kolom uraian, "kelompok": kolom pengelompokan, "kelola": [peran yang tetap melihat tabel]}`.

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
- `chip`: kolom `option` atau `ref` penyaring; param rute = nilai (untuk `ref`, id) dalam huruf kecil, atau `semua`.

Kunci tambahan (opsional):

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `grup` | nama kelompok; laporan sekelompok bisa dipilih lewat chip jenis laporan | tanpa |
| `awal` | `true` pada laporan yang menjadi entri menu kelompoknya | laporan pertama di kelompok |
| `singkat` | teks chip jenis laporan | `judul` |
| `lbl` | daftar kolom yang digabung menjadi nama kelompok (mis. kode dan nama), menggantikan nilai `per` | tanpa |
| `tgl` | kolom tanggal untuk filter periode; `"kolomRef.kolom"` = tanggal dari tabel induk; `false` = tanpa periode | `per` bila bertipe `date`, atau kolom `tgl` |
| `rinci` | kolom daftar dokumen di panel samping (muncul saat baris diklik) | kolom `appModul` tabel itu, atau kolom dasar |

Setiap laporan punya pencarian, urutan (nama, nilai terbesar, nilai terkecil), baris Total, serta Ekspor CSV dan Cetak. Filter periode: semua, hari ini, 7 atau 30 hari terakhir, bulan ini, bulan lalu, kuartal ini, tahun ini, tahun lalu, atau rentang tanggal.

Untuk kelompok laporan, `menuData.rute` cukup satu entri per kelompok. Param rute boleh `<laporan>.<chip>` untuk membuka laporan lain di kelompok yang sama.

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

`menuData = { rute, nav }`. `rute` memetakan kunci menu ke rute (`"m_produk-m_produk": "m_produk/m_produk/1"`, laporan `"lap-bulanan": "lap/bulanan/semua"`). `nav`: `parent_id` 0 = menu utama (sidebar), selain itu = menu kiri halaman dalam grup; `slot` = urutan 5 slot di layar <= 700 px, bar bawah (<= 450 px) dan bar atas (451-700 px) (slot sama digabung jadi "Lainnya", maks 5 slot; tanpa `slot` semua menu jatuh ke satu tombol Lainnya); `singkat` = label layar kecil; `url` = kunci di `rute`; `ikon` = nama ikon `svg/`. Menu `beranda`, `dashboard`, `profil` wajib ada di `rute`.

### `appLanding` (halaman landing, opsional)

Dibaca `landing.js` (aktif hanya bila `appLanding` ada). Aplikasi landing memuat `landing.css` setelah `style.css` dan `landing.js` setelah `app.js` (urutan `<script>` mengikuti `landing/index.html`). Rute: `landing/landing/1` (dipasang juga sebagai `beranda/beranda/1` bila modul `beranda` tidak dimuat). Tabel katalog ada di `<aplikasi>.data.js`.

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `merek` | nama di menu atas dan JSON-LD | wajib |
| `demo`, `kontak` | alamat dasar; `{demo}` dan `{kontak}` di tujuan tombol diganti nilainya | kosong |
| `rpp` | kartu per halaman katalog | 10 |
| `detik` | jeda slider otomatis (detik) | 6 |
| `logo` | nama ikon `svg/` di depan merek pada menu atas | tanpa |
| `nav` | `{tautan: [[teks, id bagian]], tombol: [teks, tujuan]}` | wajib |
| `slides` | `[{kelas, art, pill, judul, teks, tombol, ikonPos?, latar?, layout?, foto?, fotoAlt?}]`; `ikonPos` (`ka`, `kb`, `ki`) memasang ikon latar besar di slide; `layout`, `foto`, `fotoAlt` menimpa `hero` untuk satu slide | wajib |
| `tema` | `{palet?, font?, sudut?, kartu?}`; lihat bagian Tema dan hero | tampilan lama |
| `hero` | `{layout?, foto?}`; lihat bagian Tema dan hero | `split` |
| `bagian` | daftar blok berurutan (tipe di bawah) | wajib |
| `footer` | `{tautan: [[teks, alamat]]}` | tanpa |
| `ikonPos` dan opsi ikon lain | lihat tabel opsi ikon | lihat tabel |

Tujuan tombol: `#id` = gulir ke bagian, `http...` = tab baru, selain itu pindah halaman. Teks boleh memuat `{aplikasi}` (jumlah baris katalog) dan `{harga}` (paket termurah); pada `judul` dan `slides[].judul`, `[[kata]]` diberi warna tema. JSON-LD (Product, FAQPage, ItemList) dibangun dari data yang sama.

**Kunci umum tiap bagian:** `tipe`, `id` (sasaran gulir), `eyebrow`, `judul`, `teks`, `tombol` (`[[label, tujuan], [label, tujuan]]`, dua tombol di bawah teks; pada tipe `katalog` kunci ini berarti teks tombol kartu), `latar` + `latarPos` (ikon besar samar di belakang bagian; `ka` bawaan), `jarak` (`"atas"` atau `["atas","bawah"]`, angka polos = px, boleh negatif).

| `tipe` | Kunci khusus |
| --- | --- |
| `slide` | tanpa kunci lain; menempatkan slider di urutan ini (tanpa entri ini slider tetap di atas) |
| `angka` | `item: [{nama, icon, isi, info}]`; perhatikan kunci ikonnya `icon` |
| `sim` | `sim: {judul, label, status: [awal, diproses, selesai], awalan, loket, maks, sedang, ke, tambah, lanjut, catatan, buka: [teks, tujuan], nama: [...], tiket: [[no, nama, status, loket?]]}` |
| `banding` | `kiri` dan `kanan`: `{judul, ikon, item, coret?}`; item = teks atau `[teks, 1\|0]` (0 = tidak termasuk) |
| `langkah` | `tree: [baris]`, `kode: [baris]`, `langkah: [[judul, teks]]` |
| `kartu` | `kolom` (1-4, bawaan 3), `item: [{ikon, judul, teks}]` |
| `katalog` | `tb`, `kunci` (kolom slug demo), `per` (kolom pengelompok, jadi chip), `desk`, `cari` (placeholder), `tombol`, `ikonBawaan`, `ikon: {kelompok: ikon}`, `modal?` (`true` = tombol membuka modal rincian, bukan pindah ke `demo` + slug) |
| `tag` | `item: [teks]` |
| `harga` | `paket: [{nama, ikon, harga, ket, tag?, pick?, tombol: [teks, tujuan], isi: [[teks, 1\|0]]}]`, `khusus?: {nama, ikon, harga, teks, tombol}`, `catatan?` |
| `faq` | `item: [[pertanyaan, jawaban]]` |
| `cta` | `ikon` (ikon latar, bawaan `donat`), `ikonPos`, `judul`, `teks`, `tombol` |

#### Tema dan hero

Semua opsi di bagian ini opsional. Nilai di luar daftar diabaikan (tampilan lama dipakai), dan tanpa `tema` serta `hero` tampilan landing tidak berubah.

```json
"tema": {"palet": "hutan", "font": "serif", "sudut": "bulat", "kartu": "garis"},
"hero": {"layout": "foto", "foto": "https://contoh.com/hero.jpg"}
```

| Kunci | Nilai | Bawaan |
| --- | --- | --- |
| `tema.palet` | `laut`, `hutan`, `senja`, `anggur`, `batu`, `mawar`, `emas` | `laut` |
| `tema.font` | `sans`, `serif` (judul), `mono` (judul dan isi) | `sans` |
| `tema.sudut` | `tajam`, `bulat` | sudut bawaan kit |
| `tema.kartu` | `bayangan`, `datar` (tanpa bayangan, latar warna terang tema), `garis` (tanpa bayangan, garis tebal) | `bayangan` |
| `hero.layout` | `split` (teks kiri, ikon kanan), `tengah` (teks di tengah), `polos` (teks tanpa ikon), `foto` (foto penuh dengan lapisan warna tema) | `split` |
| `hero.foto` | URL foto untuk layout `foto` | tanpa |
| `slides[].layout`, `slides[].foto`, `slides[].fotoAlt` | menimpa `hero` untuk satu slide; `fotoAlt` = teks alternatif foto | dari `hero` |
| `hero.ponsel` | `latar` = di layar <= 700 px ikon hero tampil samar di kanan bawah dan tinggi slide mengikuti teks terpanjang (`hero.tinggiPonsel` didahulukan). Hanya untuk layout `split` | tanpa |

Catatan:

- Palet dipasang di `body` (`body[data-palet]`, definisi warna di `style.css`), bukan di pembungkus landing, supaya ikon SVG yang membaca warna dari `body` ikut berganti. Font, sudut, dan kartu dipasang di pembungkus `.lp-solo` (aturan di `landing.css`).
- Foto hanya diterima bila berupa URL `https://...`, `data:image/...`, atau jalur dari akar situs (`/gambar/hero.jpg`). Selain itu layout `foto` kembali ke `split`. Gradien slide (`v0`, `v1`, `v2`) menjadi cadangan bila gambar gagal dimuat.
- Layout `tengah`, `polos`, dan `foto` menyembunyikan ikon besar di sisi kanan hero, termasuk latar `ikonPos`.
- Foto adalah satu-satunya gambar eksternal yang diizinkan kit, khusus konten hero; ikon tetap lewat pustaka `svg/`.

#### Modal rincian katalog

Dengan `"modal": true`, tombol kartu membuka modal berisi `nama`, kolom `per`, dan kolom `desk`; bila slug berupa URL `http(s)`, ada tautan "Buka sumber". Alamat menjadi `?p=<slug>`; membuka alamat itu (atau `#p-<slug>`) langsung menampilkan modalnya. `<slug>` = kolom `kunci` huruf kecil, selain huruf dan angka menjadi `-`. Tutup lewat tombol, Escape, atau klik latar.

Alamat `?p=` harus sampai ke `landing.js` sebelum router membacanya. Pakai `index.html` hasil `preview.html`, atau tambahkan di `<head>`:

```html
<script>var p=new URLSearchParams(location.search).get('p');if(p)window.kySlug=p;if(location.search)history.replaceState(null,'',location.pathname+location.hash)</script>
```

#### Opsi ikon latar kartu

Berlaku bertingkat: **item > bagian > `appLanding` > bawaan** (yang pertama terisi dipakai). Tulis di item kartu/paket, di bagian, atau di `appLanding`.

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `ikonPos` | `kb` kanan bawah, `ka` kanan atas, `ki` kiri atas | `kb` |
| `ikonUkuran` | sisi ikon, px | 150 |
| `ikonWarna` | nama warna, hex, atau `var(--pDarkColor)`; jangan memakai karakter `/` | warna tema |
| `ikonOpasitas` | 0 sampai 1 | 0.2 |
| `ikonAnimasi` | `spin`, `float`, atau `pulse` | tanpa |
| `ikonPutar` | rotasi, derajat | -15 (`ka`: 15) |
| `ikonTampil` | `false` = ikon disembunyikan (atau tulis `"ikon": ""`) | tampil |

Contoh:

```json
{"tipe":"kartu","ikonOpasitas":0.3,"item":[
  {"ikon":"cart","judul":"Kasir","teks":"...","ikonUkuran":200,"ikonWarna":"var(--pDarkColor)"},
  {"ikon":"chart","judul":"Laporan","teks":"...","ikonPos":"ka","ikonPutar":10},
  {"ikon":"check","judul":"Alur","teks":"...","ikonTampil":false}
]}
```

Berlaku di bagian `angka`, `sim`, `banding`, `kartu`, `harga` (termasuk `khusus`), dan kartu aplikasi `katalog`. Ikon `cta`, hero (`slides`), dan `latar` memakai kunci sendiri dan tidak ikut. Tampilan bawaan tidak berubah bila tidak ada opsi yang ditulis.

Batasan:

- Posisi tetap `-30px` dari tepi kartu, jadi ikon besar lebih banyak terpotong. Offset bebas belum ada.
- Gradasi dengan `var()` (mis. `var(--a)-var(--b)`) tidak jalan; gradasi nama warna (`gold-red`) jalan.
- Warna `var(--...)` dibaca saat ikon dirender; ganti tema sesudahnya butuh render ulang (`landing.controller.landing()`).
- Pakai `var(--...)` untuk `ikonWarna`; hex baru bertentangan dengan aturan tema (INSTRUKSI bagian 9).
- Mengubah satu kartu saat berjalan tanpa render ulang: `kartu.style.setProperty('--ikonOpa', .5)`.

### `appAksen` dan `appAksenPalet` (aksen warna, opsional)

Dibaca `aksen.js`. `appAksenPalet` = peta nama palet ke warna `{biru, navy, emas, langit, hijau, indigo}`; `appAksen` = pengaturan ilustrasi dan latar (lihat `README-latar.md`). Kosongkan `appAksen.warna`: `aksen.js` memakai `appAksenPalet[tema.palet]` dari `appLanding` atau `appBeranda`. `warna` yang diisi tetap didahulukan.

### `appKatalog` (kasir katalog, opsional)

Dibaca `katalog.js` (aktif hanya bila `appKatalog` ada): kartu produk, keranjang di drawer, pembayaran Tunai atau QRIS. Rute: `katalog/katalog/1`. Tanpa CSS baru (memakai `.card`, `ui.table`, `ui.detail`, `ui.chip`, `ui.btn`).

| Kunci | Arti | Bawaan |
| --- | --- | --- |
| `judul`, `sub` | judul dan subjudul halaman | wajib / kosong |
| `tb` | tabel produk | wajib |
| `harga` | kolom harga di `tb` | wajib |
| `stok` | kolom stok; kosong = stok tidak dibatasi | tanpa |
| `chip` | kolom `ref` kategori untuk chip filter | tanpa |
| `ikon` | ikon kartu: nama ikon, atau peta `{nama kategori: ikon, "*": ikon bawaan}` | `cart` |
| `keranjang.induk` | tabel transaksi; wajib punya kolom `nomor`, `tgl`, `nama`, `metode`, `bayar`, `status` | wajib |
| `keranjang.item` | tabel rincian; wajib punya kolom `ref` ke induk dan ke produk, serta `jumlah` dan `harga` | wajib |
| `keranjang.metode` | pilihan metode (isi `option` metode); `Tunai` = input uang diterima, `QRIS` = layar QR | wajib |
| `keranjang.status` | status awal transaksi tersimpan | wajib |
| `keranjang.awalan` | awalan nomor (`"JL-"` menjadi `JL-001/2026`) | `JL-` |
| `keranjang.nama` | isi kolom `nama` transaksi | kosong |
| `keranjang.cetak` | kunci `appCetak` untuk tombol cetak setelah bayar | tanpa |

Opsi toko (semua opsional):

| Kunci | Arti |
|---|---|
| `simpan` | `true` = keranjang disimpan di `localStorage` |
| `rute` | `{ "chip": "toko", "keranjang": "keranjang" }` memasang rute `toko/lihat/slug`, `toko/katalog`, `keranjang/lihat` |
| `kegiatan[].login` | `true` = harus masuk sebelum menyimpan |
| `kegiatan[].akun` | `{ kolom induk: kolom akun }`, diisi dari akun yang masuk |
| `kegiatan[].sama` | kolom produk yang harus sama di seluruh keranjang, disalin ke induk |
| `kegiatan[].wajib` | kolom form yang tidak boleh kosong |
| `kegiatan[].untukSemua` | bersama `login`: setiap akun yang masuk boleh membuat transaksi ini; ubah dan hapus tetap mengikuti `appAkses` |

**Kegiatan** (opsional). Tanpa `appKatalog.kegiatan`, keranjang bekerja sebagai kasir biasa. Dengan `kegiatan`, pengguna memilih jenis transaksi (jual, beli, retur, mutasi, dan sebagainya) di drawer keranjang, dan isinya disimpan ke tabel kegiatan itu. Rute `katalog/katalog/<nama>` membuka kegiatan tertentu.

| Kunci `kegiatan[]` | Arti |
| --- | --- |
| `nama`, `ikon` | label dan ikon pilihan |
| `bayar` | `true` = kegiatan kasir (Tunai/QRIS, uang diterima, kembalian); tabel, status, awalan, dan cetak diambil dari `keranjang` kecuali ditulis lagi |
| `induk`, `item`, `awalan`, `status`, `cetak` | tabel transaksi, tabel rincian, awalan nomor, status awal, dan kunci `appCetak` |
| `harga` | `true` = harga produk (tetap), `"edit"` = bisa diubah di keranjang, `false` = tanpa harga |
| `isi` | `{kolom: nilai}` nilai tetap untuk tabel induk |
| `form` | kolom induk yang diisi di keranjang |
| `saring` | pembatas pilihan `ref`, mis. `{"pelanggan_id": {"kategori": "Pelanggan"}}` |
| `opsional` | kolom `form` yang boleh kosong (kolom `ref` dan `option` lain wajib) |
| `satu` | kolom `form` yang minimal salah satunya harus diisi |
| `modul` | halaman daftar yang dibuka lewat tombol setelah simpan |

`appKatalog.catat = {"kegiatan": kolom, "ringkasan": kolom}` (opsional): setiap kegiatan juga tercatat di `keranjang.induk`; kegiatan selain bayar ditulis sebagai satu baris berisi nomor dokumen dan ringkasan. Kedua kolom ada di tabel `keranjang.induk`.

Batasan: tanpa `simpan`, keranjang hanya di memori (hilang saat halaman dimuat ulang); pembayaran QRIS dikonfirmasi manual oleh kasir; stok tidak dikurangi otomatis (di luar lingkup kit). Menyimpan lewat `d.service.req`, jadi mengikuti mode offline atau API host.

### `auth` (login demo, opsional)

`auth.js` menyediakan rute `auth/login/1`, `auth/register/1`, dan `auth/forgot/1`, dengan captcha hitung sederhana. Aktif sebagai penjaga halaman bila `appInfo.login` bernilai `true`; tombol di beranda menjadi "Masuk" untuk tamu dan "Profil" setelah login; Keluar ada di halaman Profil. Sidebar tidak menampilkan status login.

**Hanya untuk demo dan prototipe.** Akun, sesi, dan kode reset disimpan di `localStorage` peramban (kata sandi di-hash SHA-256 bergaram, kunci berawalan `appInfo.prefix`); kode reset ditampilkan di layar karena tidak ada email. Ini bukan kontrol akses yang aman: siapa pun yang bisa membuka konsol peramban bisa melewatinya, dan tiap perangkat punya akun sendiri. Login dan hak akses sungguhan memerlukan server dan ada di luar lingkup kit.

### SSO (opsional, `appSso`)

Satu kali masuk di aplikasi **penerbit** (server SSO) untuk membuka aplikasi **klien**. Bagian dari `auth.js`; aktif hanya bila `config.js` memuat `appSso`. Tanpa `appSso` perilaku login tidak berubah.

**Hanya untuk demo:** token tidak bertanda tangan, jadi siapa pun bisa memalsukannya. SSO sungguhan memerlukan server.

Syarat: penerbit dan klien sama-sama memuat `auth.js` dan punya `appAkses` (tabel pengguna, kolom email dan peran).

**Alur**

1. Klien membuka halaman masuk, lalu dialihkan ke `<server>?auth/login/<slug>` dengan penanda sekali pakai (`state`).
2. Pengguna masuk di penerbit. Penerbit memeriksa apakah aplikasinya `Aktif` dan pengguna punya akses.
3. Penerbit mengembalikan token ke `<url klien>?auth/sso/1#sso=<token>`. Alamat tujuan hanya diambil dari `appSso.klien`.
4. Klien memeriksa `state`, penerbit, tujuan, dan masa berlaku, lalu membuat sesi. Akun dicocokkan lewat email; bila belum ada, dibuat otomatis.

**Konfigurasi klien**

```js
var appSso = { "server": "https://sso.contoh.id/", "slug": "kasir", "app": "KASIR", "peranDitolak": ["Admin"] };
```

**Konfigurasi penerbit**

```js
var appSso = { "klien": { "kasir": { "app": "KASIR", "url": "https://kasir.contoh.id/" } } };
```

| Kunci | Sisi | Isi |
| --- | --- | --- |
| `server` | klien | alamat penerbit |
| `slug` | klien | nama klien, harus sama dengan kunci di `appSso.klien` penerbit |
| `app` | klien | kode aplikasi, harus sama dengan `klien.<slug>.app` dan kolom `kode` di tabel aplikasi |
| `peranDitolak` | klien | peran yang tidak boleh masuk lewat SSO; gunakan login lokal |
| `klien` | penerbit | `{"<slug>": {"app": "KODE", "url": "https://..."}}` |
| `tunggu`, `umur` | penerbit | batas menunggu login (bawaan 600000 ms) dan umur token (bawaan 60000 ms) |
| `tabel` | penerbit | nama tabel `{"aplikasi": "...", "akses": "..."}` bila berbeda |

**Tabel di penerbit:** aplikasi (`kode`, `nama`, `status`) dan akses (`pengguna_id`, `aplikasi_id`, `tgl`, `sampai`, `status`). Pengguna boleh membuka aplikasi bila aplikasinya `Aktif`, akunnya tidak `Nonaktif`, dan ia admin (`appAkses.admin`) atau punya akses `Aktif` yang masih berlaku.

**Sesi dan keluar**

- Sesi di klien disimpan di `sessionStorage`, jadi berakhir saat tab ditutup.
- Keluar di klien juga mengakhiri sesi di penerbit (`<server>?logout=<slug>`), lalu kembali ke klien. Sesi klien lain yang sedang terbuka tidak ikut berakhir.
- `?auth/login/lokal` di klien membuka form login lokal tanpa dialihkan.
- `?login` di penerbit adalah alamat pendek menuju dashboard.

**Halaman portal (penerbit):** pasang di `appModul` yang memakai tabel aplikasi: `"kartu": {"portal": true, "kelola": [], "teks": "<kolom uraian>", "berkas": "<kolom alamat>"}`. Hanya aplikasi yang boleh dibuka yang tampil, masing-masing dengan tombol Buka. `berkas` dipakai untuk aplikasi yang tidak terdaftar di `appSso.klien`.

### LMS dan hak akses (opsional)

Modul tambahan, dimuat hanya oleh aplikasi yang memerlukan: `lms.js` (kursus, ujian, sertifikat; `appLms`), `pesan.js` (pesan internal), `kinerja.js` (laporan kinerja dosen). Urutan `<script>`: `kinerja.js` dan `pesan.js` setelah `laporan.js`; lalu `beranda.js`, `notif.js`, `auth.js`, `lms.js`, `menu.js`. `auth.js` harus dimuat setelah `app.js`, `<aplikasi>.data.js`, dan `config.js`.

| Kunci | Isi |
| --- | --- |
| `appAkses.tb`, `.email`, `.peran` | tabel pengguna, serta nama kolom email dan peran di tabel itu |
| `appAkses.bawaan` | peran untuk akun baru atau akun tanpa baris pengguna |
| `appAkses.akunDemo` | `[{peran, email, nama, password}]`: akun dibuat saat halaman dimuat dan ditampilkan di halaman Masuk. **Hanya demo**: kata sandi terbuka, hapus sebelum produksi |
| `appAkses.ketat` | `true` = menu disaring, rute ditolak, penulisan diperiksa. Otomatis aktif bila ada `admin`, `bebas`, `delegasi`, `milik`, atau `lihat` |
| `appAkses.admin` | nama peran admin |
| `appAkses.bebas` | rute tanpa login, `["modul/fungsi"]` |
| `appAkses.aturan[peran].milik` / `.lihat` | kepemilikan baris (baca-tulis / baca saja), mis. `{"materi": "kursus_id.pengguna_id"}` |
| `appAkses.delegasi` | `{tb, akun, izin, sampai, untuk, peta}`: hak sementara |
| `appBeranda.peran` | menimpa `appBeranda` per peran (`tamu` atau nama peran) |
| `appBeranda.cetak` | `{teks, menu}`: tombol cetak di dashboard |
| `profilPublik.slug`, `.status`, `.bio` | nama kolom alamat profil, status tampil, dan bio (bawaan `bio`) |
| `profilPublik.terbuka`, `.tertutup` | nilai `status` untuk profil yang dibagikan dan yang privat; akun baru privat |
| `profilPublik.tampil` | kolom yang tampil di profil publik (`?auth/publik/<slug>`) |
| `profilPublik.peserta` | kolom di baris pengguna yang dipakai mencocokkan `rincian` |
| `profilPublik.pesan` | nama kolom izin dikirimi pesan |
| `profilPublik.kontak` | `[{k, label, jenis: email\|telepon\|url\|sosial, basis?, contoh?}]` |
| `profilPublik.rincian` | `{tb, fk, kolom, saring?, judul?}`: baris `tb` yang `fk`-nya sama dengan nilai `peserta`; satu rincian, atau per peran |

Semua pembatasan hanya di antarmuka (peramban), bukan keamanan server.

#### LMS (`appLms`)

`appLms = { kursus, materi, soal, peserta, sertifikat, terbit, pelajar, awalan }`. Lima kunci pertama adalah nama tabel. `terbit` = status kursus yang tampil, `pelajar` = peran yang boleh mendaftar, `awalan` = awalan nomor sertifikat (bawaan `CRT-`). Perlu `app.js`, `auth.js`, dan `appAkses`.

| Tabel | Kolom yang dipakai |
| --- | --- |
| `kursus` | `kode`, `nama`, `slug`, `pengguna_id`, `deskripsi`, `lulus`, `durasi` (menit), `status`, `periode` (`option`) |
| `materi` | `kursus_id`, `nama`, `urut`, `isi`, `pdf`, `youtube` |
| `soal` | `kursus_id`, `nama`, `a`, `b`, `c`, `d`, `kunci` (`A` sampai `D`), `pdf`, `youtube` |
| `peserta` | `pengguna_id`, `kursus_id`, `tgl`, `selesai`, `nilai`, `status` |
| `sertifikat` | `nomor`, `nama`, `pengguna_id`, `kursus_id`, `tgl`, `nilai`, `status` |

Alur: katalog, daftar, belajar semua materi, ujian berwaktu, lalu sertifikat bila nilai mencapai `lulus`. Nomor sertifikat bisa diperiksa di `lms/verifikasi/<nomor>`. Penilaian berjalan di peramban dan kunci jawaban bisa dibaca pengguna, jadi ujian resmi memerlukan server.

#### Pesan dan laporan kinerja

**Pesan** (`pesan.js`): kotak masuk, terkirim, tulis, dan balas, dengan rute `pesan/kotak/masuk`, `pesan/kotak/keluar`, `pesan/baca/<id>`, dan `pesan/tulis/1`. Perlu tabel `pesan` = `pengirim_id`, `penerima_id`, `nama` (subjek), `isi`, `tgl`, `jam`, `status` (`Belum dibaca` atau `Dibaca`). Pada aplikasi ber-`appLms`, selain peran `pelajar` bisa mengirim siaran ke peserta satu kursus. Pesan tersimpan di `localStorage` peramban yang sama, jadi hanya untuk demo.

**Kinerja** (`kinerja.js`): laporan per periode yang siap cetak, rute `kinerja/semester/p1` (`p<N>` = urutan pilihan `kursus.periode`). Hanya kursus berstatus `terbit` yang dihitung. Perlu `app.js`, `hitung.js`, `lms.js`, dan `cetak/cetak.js`.

### PWA (opsional)

Aplikasi bisa dipasang ke layar utama dan dibuka offline. Manifest dibuat otomatis dari `appInfo`, jadi tidak perlu `manifest.json`.

1. Di `index.html`, setelah `config.js`: `<script src="https://kit.donat.id/pwa.js?v=2026-12-26a" defer></script>`
2. Di folder aplikasi, berkas `sw.js` berisi satu baris: `importScripts('https://kit.donat.id/pwa/sw-kit.js');`
3. Opsional, di dalam `appInfo` pada `config.js`:

```js
"pwa": { "nama": "", "namaPendek": "", "warna": "#164391", "latar": "#ffffff",
         "ikon": { "192": "", "512": "", "maskable": "" } }
```

Nilai kosong memakai bawaan: nama dari `appInfo.nama`, warna dari `<meta name="theme-color">`, ikon dari `pwa/icons/` di kit.

**Cara kerja offline**

- Jaringan dulu, cache sebagai cadangan (saat offline, atau bila jaringan lebih lambat dari 4 detik dan salinan tersedia).
- Yang disimpan hanya permintaan `GET` ke aplikasi sendiri, kit, dan Google Fonts. Server lain (SSO, API) tidak disentuh.
- Halaman disimpan tanpa query, sehingga semua rute memakai satu cangkang.
- Offline berlaku setelah satu kali kunjungan saat online. Data tetap di `localStorage` dan tidak disinkronkan.

**Syarat:** disajikan lewat HTTPS (atau `localhost`), dan kit mengirim header CORS (lihat [Menghosting kit](#menghosting-kit-kitdonatid)). Tanpa `sw.js`, manifest tetap terpasang tetapi aplikasi tidak bisa dibuka offline.

**Mematikan:** `"pwa": false` di `appInfo` melepas service worker dan menghapus cache PWA aplikasi itu. Biarkan `pwa.js` tetap dimuat supaya pembersihan berjalan.

**Menguji dengan kit lokal:** sebelum `importScripts`, tulis `self.donatKit = 'http://localhost:8001/';` di `sw.js`, arahkan `importScripts` ke alamat yang sama, dan jalankan kit dengan server yang mengirim header CORS (`python3 -m http.server` tidak mengirimnya).

**PWA bersama SSO:** login SSO butuh koneksi ke penerbit, dan sesinya berakhir saat aplikasi ditutup. Jadi klien SSO yang dibuka lagi saat offline tidak bisa masuk lewat SSO.

## Pola yang dicontohkan

| Pola | `kasir/` | `perpustakaan/` |
| --- | --- | --- |
| Master sederhana | `kategori` | `kategori`, `anggota` |
| Daftar berelasi, kolom hitung | `produk` (`#nilai`) | `buku` |
| Alur status + tabel anak sebagai tab | `penjualan` + `penjualan_item` (`#total`, `#kembali`) | `peminjaman` + `peminjaman_item` (`#buku`) |
| Laporan dengan chip | `bulanan` (chip metode), `rekap` | `bulanan` (chip status), `rekap` |
| Dokumen cetak | `struk` (kop ringkas), `nota` (terbilang, tanda tangan) | `bukti` |

Halaman landing dicontohkan di `landing/` (`appLanding`: slider, simulasi, kartu, katalog, harga, FAQ).

## Pengujian

Uji lewat server statis dari folder induk di 390 px dan desktop, tanpa error konsol. Diuji di Chromium: landing, dashboard, profil, daftar, detail bertab, alur status, tambah item, laporan dan chip, dokumen cetak (tampilan layar). Belum diuji: layar 451-700 px, `localStorage` penuh, hasil cetak PDF dari template baru, dan cetak di Firefox/Safari (halaman bernama `@page dok` perlu dicek).

Opsi ikon kartu landing (`ikonUkuran`, `ikonWarna`, `ikonOpasitas`, `ikonAnimasi`, `ikonPutar`, `ikonTampil`) baru lolos pemeriksaan sintaks dan belum diuji di peramban. Uji di 390 px dan desktop, dan pastikan `kasir/` dan `perpustakaan/` tidak berubah.

Opsi `tema` dan `hero` (palet, font, sudut, kartu, layout hero, foto hero) juga baru disusun dan belum diuji di peramban. Yang perlu diperiksa: landing tanpa `tema` dan `hero` identik dengan sebelumnya; tiap palet mewarnai ikon dengan benar dan teks pada tombol, badge, dan hero tetap terbaca; tiap layout hero di 390 px dan desktop; layout `foto` dengan URL yang gagal dimuat jatuh ke gradien; `kasir/` dan `perpustakaan/` tidak berubah.

## Catatan

- CSV memakai pemisah titik koma, UTF-8 dengan BOM; impor mengenali koma, titik koma, tab, dan CSV Excel lama. Batas impor 500 baris dan 1 MB per berkas (`ui.csv.MAKS`).
- PWA: lihat bagian `PWA (opsional)`.
- Di luar lingkup kit: backend, login dan hak akses sungguhan (yang ada hanya demo di peramban), audit trail, upload berkas, ekspor PDF/Excel, integrasi API, perhitungan yang mengubah data antar tabel (mis. stok otomatis), denda otomatis dari tanggal.
- Asal kit: diturunkan dari DonatJS Kit; lapisan proyek lama (`app.data.js`, `menu.data.js`, `dataset.js`, `hitung.js`, `laporan.js`, `beranda.js`, `notif.js`) kini generik atau digabung ke `config.js` dan `<aplikasi>.data.js`.

## Beranda memakai mesin landing

Mesin bersama `lp.buat(config, nama)` ada di `app.js`, bersama komponen `ui.*`; `landing.js` hanya membuat instance dari `appLanding` dan menyalakan `lp.aktif`. `beranda.js` membuat instance dari `appBeranda`. `landing` (appLanding) dan `beranda` (appBeranda) membuat instance masing-masing, jadi hero, tema, gerak, ikon, dan bagian tampil dengan kode yang sama.

- `hero.ponsel: "latar"`: ikon hero tampil sebagai latar di ponsel dan tinggi slide mengikuti teks. Bagian `katalog` dengan `modal: true`: tombol kartu membuka rincian, alamat `?p=slug`.
- `appAksen.warna` boleh dikosongkan: `aksen.js` memakai `appAksenPalet[tema.palet]`.
- Aktif bila `landing.js` dimuat (`lp.aktif`) (sebelum `beranda.js`, dan `landing.css` setelah `style.css`) dan `appBeranda` atau `appBeranda.peran[...]` memuat salah satu kunci `bagian`, `hero`, `tema`, `gerak`. Tanpa itu beranda tetap memakai tampilan lama.
- Kunci landing yang dibaca dari `appBeranda`: `tema`, `hero` (termasuk `tinggi`, `tinggiPonsel`, `gelap`, `gen`), `gerak`, `ikon*`, `logo`, `detik`, `nav`, `footer`, `slides`, `bagian`. Isi per peran menimpa kunci yang sama.
- `bagian` memakai tipe landing (`angka`, `langkah`, `kartu`, `banding`, `faq`, `cta`, dll.) ditambah dua tipe beranda: `kpi` (angka dari data hidup, bawaan `appBeranda.kpi`) dan `menu` (kartu kelompok menu yang bisa diklik). Tanpa `bagian`: kpi, menu, alur, ajakan.
- Tujuan tombol dan `kartu[].tujuan`: `#id`, alamat https, kunci menu (`menuData.rute`), atau rute `app/modul/halaman`.
- `appBeranda.tema.palet` dipasang di `body` sekali saat `beranda.js` dimuat, sehingga seluruh halaman aplikasi ikut palet itu. Font, sudut, dan kartu hanya berlaku di beranda.
- Mesin menerima `config.tipe = {nama: function(b, M)}` untuk tipe bagian tambahan, `config.teksFn` untuk penanda teks tambahan, dan `config.seo = false` untuk mematikan JSON-LD.
- Ilustrasi hero (`hero.gen`) memerlukan `svg/gen.data.js` lalu `svg/gen.js` (opsional, tidak ikut daftar skrip dasar); keduanya membaca konfigurasi aktif dari `window.lpAktif` bila tidak ada `appLanding`. Pasang setelah `config.js` dan `svg.js`, sebelum `landing.js`: `<script src="https://kit.donat.id/svg/gen.data.js?v=..." defer></script>` lalu `gen.js`. Pemakaian di luar hero: `<img data-gen="slug/varian/mode">` (varian 0 sampai 17; mode `scene` atau `prop`; segmen ke-4 `slice` untuk latar).
