// sekolah.data.js - skema dan data contoh aplikasi Sekolah (helper _T ada di dataset.js).
// MODE DEVELOP: 2 record per tabel, semuanya fiktif. Naikkan datasetVersi bila skema berubah.
// Akun dan kursus: pengguna <- guru, siswa; kursus <- materi, soal, peserta, sertifikat.
// Relasi: kelas -> guru (wali); siswa -> kelas; jadwal -> kelas, guru; absensi dan nilai -> siswa, jadwal; spp -> siswa.
var datasetVersi = "2026-12-29d";

var dataset = {
  // akun aplikasi (login demo; email sama dengan appAkses.akunDemo): satu per peran
  pengguna: _T("nama|email|peran:option:admin,guru,siswa|slug|profil:option:Privat,Publik|bio:textarea|status:option:Aktif,Nonaktif", [
    ["Admin Sekolah", "admin@example.com", "admin", "admin-sekolah", "Privat", "", "Aktif"],
    ["Rina Wulandari", "guru@example.com", "guru", "rina-wulandari", "Privat", "", "Aktif"],
    ["Ahmad Fauzi", "siswa@example.com", "siswa", "ahmad-fauzi", "Privat", "", "Aktif"]]),

  // layanan publik (tampil tanpa login): antrian tata usaha, alur Menunggu > Dipanggil > Selesai
  antrian: _T("nomor|nama|layanan:option:Tata Usaha,Pembayaran,Konseling|tgl:date|status:option:Menunggu,Dipanggil,Selesai", [
    ["A-001", "Budi", "Tata Usaha", "2026-12-29", "Menunggu"], ["A-002", "Sari", "Pembayaran", "2026-12-29", "Dipanggil"]]),

  // berkas unduhan publik (ganti alamat dengan berkas sekolah; harus https)
  unduhan: _T("nama|kelompok|uraian|berkas", [
    ["Contoh Berkas 1", "Akademik", "Ganti dengan kalender akademik", "https://kit.donat.id/pwa/icons/icon-192.png"],
    ["Contoh Berkas 2", "Administrasi", "Ganti dengan formulir pendaftaran", "https://kit.donat.id/pwa/icons/icon-512.png"]]),

  // master
  guru: _T("kode|nama|pengguna_id:ref:pengguna|mapel|telepon|status:option:Aktif,Nonaktif", [
    ["G01", "Rina Wulandari", 2, "Matematika", "0812-0000-0001", "Aktif"], ["G02", "Dedi Saputra", "", "Bahasa Indonesia", "0812-0000-0002", "Aktif"]]),
  kelas: _T("kode|nama|tingkat:option:X,XI,XII|wali_id:ref:guru|ruang|status:option:Aktif,Nonaktif", [
    ["X-1", "Kelas X-1", "X", 1, "R-101", "Aktif"], ["XI-1", "Kelas XI-1", "XI", 2, "R-201", "Aktif"]]),
  siswa: _T("nomor|nama|pengguna_id:ref:pengguna|kelas_id:ref:kelas|jk:option:L,P|tgl_lahir:date|wali_murid|telepon|status:option:Aktif,Nonaktif", [
    ["S-001", "Ahmad Fauzi", 3, 1, "L", "2011-03-14", "Bapak Fauzi", "0812-0000-0011", "Aktif"],
    ["S-002", "Bunga Lestari", "", 2, "P", "2010-07-02", "Ibu Lestari", "0812-0000-0012", "Aktif"]]),

  // akademik
  jadwal: _T("kode|nama|kelas_id:ref:kelas|guru_id:ref:guru|hari:option:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu|jam|ruang|status:option:Aktif,Nonaktif", [
    ["JD-01", "Matematika X-1", 1, 1, "Senin", "07.00-08.30", "R-101", "Aktif"],
    ["JD-02", "Bahasa Indonesia XI-1", 2, 2, "Selasa", "08.30-10.00", "R-201", "Aktif"]]),
  absensi: _T("nomor|nama|tgl:date|siswa_id:ref:siswa|jadwal_id:ref:jadwal|status:option:Hadir,Izin,Sakit,Alpa", [
    ["AB-001", "Pertemuan 1", "2026-11-30", 1, 1, "Hadir"], ["AB-002", "Pertemuan 1", "2026-12-01", 2, 2, "Izin"]]),
  nilai: _T("nomor|nama|tgl:date|siswa_id:ref:siswa|jadwal_id:ref:jadwal|jenis:option:Tugas,UTS,UAS|skor:number|status:option:Draft,Final", [
    ["NL-001", "UAS Matematika", "2026-12-07", 1, 1, "UAS", 86, "Final"], ["NL-002", "UAS Bahasa Indonesia", "2026-12-08", 2, 2, "UAS", 90, "Draft"]]),

  // kursus, ujian (soal pilihan ganda), dan sertifikat: dipakai lms.js
  kursus: _T("kode|nama|slug|pengguna_id:ref:pengguna|deskripsi:textarea|lulus:number|durasi:number|status:option:Draf,Terbit", [
    ["KR-01", "Aljabar Dasar", "aljabar-dasar", 2, "Persamaan linear satu variabel.", 70, 15, "Terbit"],
    ["KR-02", "Statistika Dasar", "statistika-dasar", 2, "Mean, median, dan modus.", 70, 15, "Draf"]]),
  materi: _T("kursus_id:ref:kursus|nama|urut:number|isi:textarea|pdf|youtube", [
    [1, "Mengenal persamaan", 1, "Persamaan adalah kalimat terbuka yang memakai tanda sama dengan.", "", ""],
    [1, "Menyelesaikan persamaan", 2, "Lakukan operasi yang sama pada kedua ruas sampai variabel berdiri sendiri.", "", ""]]),
  soal: _T("kursus_id:ref:kursus|nama|a|b|c|d|kunci:option:A,B,C,D|pdf|youtube", [
    [1, "Nilai x pada x + 5 = 12 adalah", "5", "7", "12", "17", "B", "", ""],
    [1, "Nilai x pada 3x = 21 adalah", "7", "18", "24", "63", "A", "", ""]]),
  peserta: _T("pengguna_id:ref:pengguna|kursus_id:ref:kursus|tgl:date|selesai|nilai:number|status:option:Belajar,Lulus", [], "Peserta"),
  sertifikat: _T("nomor|nama|pengguna_id:ref:pengguna|kursus_id:ref:kursus|tgl:date|nilai:number|status:option:Berlaku,Dicabut", []),

  // PPDB (wajib login): pendaftar hanya menulis formulirnya sendiri; keputusan di tabel terpisah milik admin
  ppdb: _T("nomor|nama|pengguna_id:ref:pengguna|tgl:date|jk:option:L,P|tgl_lahir:date|asal_sekolah|jalur:option:Zonasi,Prestasi,Afirmasi,Perpindahan|wali_murid|telepon", [
    ["PPDB-001", "Citra Ayu", "", "2026-12-20", "P", "2011-05-09", "SMP Contoh", "Zonasi", "Ibu Ayu", "0812-0000-0021"]]),
  seleksi: _T("nomor|nama|tgl:date|ppdb_id:ref:ppdb|status:option:Diverifikasi,Diterima,Cadangan,Ditolak|catatan:textarea", [
    ["SL-001", "Verifikasi berkas", "2026-12-22", 1, "Diverifikasi", ""]]),

  // mata pelajaran dan rapor
  mapel: _T("kode|nama|kelompok:option:Umum,Peminatan,Muatan Lokal|kkm:number|status:option:Aktif,Nonaktif", [
    ["MTK", "Matematika", "Umum", 75, "Aktif"], ["BIN", "Bahasa Indonesia", "Umum", 75, "Aktif"]]),
  rapor: _T("nomor|nama|siswa_id:ref:siswa|mapel_id:ref:mapel|guru_id:ref:guru|semester:option:Ganjil,Genap|tahun|skor:number|catatan:textarea|status:option:Draft,Final", [
    ["RP-001", "Rapor Matematika", 1, 1, 1, "Ganjil", "2026/2027", 86, "Baik.", "Final"],
    ["RP-002", "Rapor Bahasa Indonesia", 2, 2, 2, "Ganjil", "2026/2027", 90, "", "Draft"]]),

  // keuangan: alur Belum > Lunas
  spp: _T("nomor|nama|tgl:date|siswa_id:ref:siswa|nominal:rp|potongan:rp|metode:option:Tunai,Transfer,QRIS|status:option:Belum,Lunas", [
    ["SPP-001/2026", "SPP November 2026", "2026-11-10", 1, 350000, 0, "Transfer", "Lunas"],
    ["SPP-002/2026", "SPP Desember 2026", "2026-12-10", 2, 350000, 50000, "", "Belum"]])
};
