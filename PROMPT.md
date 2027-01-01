# Prompt membuat aplikasi baru

Salin, isi bagian dalam kurung, lalu kirim ke AI. Bila AI tidak bisa membuka tautan, lampirkan INSTRUKSI.md, README.md, dan tiga berkas acuan.

```
Bangun aplikasi [sekolah] dengan DonatJS Kit.

BACA DULU, seluruhnya, sebelum menulis kode:
1. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/INSTRUKSI.md
2. https://raw.githubusercontent.com/sismadi/donatjs-kit/main/README.md
3. Pilih SATU acuan yang paling relevan dengan DOMAIN di bawah, lalu baca ketiga berkasnya:
   - jual beli, katalog, pembayaran, stok, antrian -> kasir/
     https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/index.html
     https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/config.js
     https://raw.githubusercontent.com/sismadi/donatjs-kit/main/kasir/kasir.data.js
   - siswa/anggota, jadwal, kehadiran, nilai, tagihan, pendaftaran, kursus -> sekolah/
     https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/index.html
     https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/config.js
     https://raw.githubusercontent.com/sismadi/donatjs-kit/main/sekolah/sekolah.data.js
Sebutkan acuan yang dipilih dan alasannya. Bila berkas tidak bisa dibuka, BERHENTI dan minta saya melampirkannya.

DOMAIN
- Pengguna: [admin sekolah, guru]
- Modul: [siswa, guru, kelas, mapel, jadwal, absensi, nilai, SPP]
- Menu wajib (selalu ada): Beranda, Dashboard, Data Master, Unduhan, Laporan, Profil (INSTRUKSI.md bagian 0.4)
- Warna: palet laut (bagian 0.4.1)
- Beranda: minimal 3 slide + kpi, menu, fitur, alur, FAQ, ajakan, dengan aksen (bagian 0.4.2)
- Alur status: [SPP: Belum Bayar > Lunas]
- Dokumen cetak: [rapor, kwitansi SPP]
- Laporan: [SPP per bulan, siswa per kelas]
- Nama organisasi dan kota: [SMP Contoh, Tangerang]

HASIL: tepat 3 berkas lengkap dan siap pakai: index.html, config.js, [sekolah].data.js.
- index.html ditulis utuh dari index.html acuan. Ubah hanya title, meta, teks sidebar, dan nama berkas data. Jangan menyuruh saya menyalin atau mengedit sendiri.
- Pakai hanya kunci config, tipe kolom, dan nama ikon yang ada di contoh, README, atau svg/svg.data.js.
- 2 record contoh per tabel, semua ref menunjuk id yang ada. appInfo.prefix unik. Ganti semua sisa teks dan data contoh, dan buang modul yang tidak diminta, kecuali menu wajib.
- config.js berisi data saja; jangan menyalin blok kode di akhir sekolah/config.js.

SEBELUM MENYERAHKAN, periksa dan laporkan hasilnya:
- node --check untuk config.js dan [sekolah].data.js
- setiap ref, cols, "#hitungan", dan url menu punya pasangan
- palet laut dipakai; beranda lengkap dan aksen aktif
- enam menu wajib ada, dan appBeranda memuat istilah, tunggu, tungguTeks, slides, kpi, kpi2, bar, terbaru
- bila repositori kit tersedia: node alat/periksa.js <folder-aplikasi> = LOLOS
- login akun demo berakhir di dashboard
- bila bisa menjalankan peramban: buka setiap rute di desktop dan 390 px tanpa error konsol; bila tidak, tulis "belum diuji di peramban"

Kebutuhan yang tidak didukung kit (mis. rata-rata nilai, login sungguhan) sebutkan di awal beserta alternatifnya, jangan diam-diam dilewati.
```

## Versi minimal

Cukup satu baris. AI mengikuti INSTRUKSI.md bagian 0: memprediksi acuan, menyertakan menu wajib, palet laut, beranda lengkap beraksen, menyebut asumsi, lalu meneruskan.

```
Bangun aplikasi parkir dengan DonatJS Kit: https://github.com/sismadi/donatjs-kit
```

Tambahkan hanya yang ingin berbeda dari bawaan, misalnya: `Modul: ... . Akses: tanpa login.`
