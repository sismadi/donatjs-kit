// dataset.js - data contoh DonatJS Kit. Ganti tabel di bawah dengan tabel proyek Anda; helper _T dan _tipe di atas tidak diubah.
// MODE DEVELOP: 2 record per tabel; lebih dari itu hanya dengan persetujuan.
// Tiap tabel punya id, nama, status, keterangan (kolom yang tidak ditulis di spesifikasi ditambahkan otomatis oleh _T).
// Format DonatJS: { tipe: [definisi form], data: [isi] }. Tipe field: hidden | text | textarea | option | number | rp | date | ref
//   rp = rupiah bulat; date = YYYY-MM-DD; ref = kunci asing (arr = nama tabel, nilai = id). Helper _T menyusun tipe dari teks "kolom:tipe:arr|...".
// Relasi contoh: kategori = master. barang -> kategori. dokumen <- dokumen_item (rincian anak; item -> barang).
var _tipe = function (id, nama, arr, info, perlu) { return { id: id, nama: nama, arr: arr || '', info: info || '', perlu: perlu || '0' }; };
var _ID = _tipe('id', 'hidden', '', 'otomatis', '0');
var _T = function (f, rows, nama) {
  // nama (teks atau fungsi baris) dipakai bila spesifikasi tidak punya kolom nama; status bawaan "Aktif" bila tidak ada kolom status
  var tipe = [_ID];
  f.split('|').forEach(function (s) { var p = s.split(':'); tipe.push(_tipe(p[0], p[1] || 'text', p[2] || '', '', p[0] === 'nama' ? '1' : '0')); });
  var ks = tipe.slice(1).map(function (t) { return t.id; }), autoNama = ks.indexOf('nama') < 0, autoStatus = ks.indexOf('status') < 0;
  // auto = kolom pelengkap skema (tidak ditampilkan di tabel inti, tetap ada di drawer dan form)
  if (autoNama) { var tn = _tipe('nama', 'text', '', '', '1'); tn.auto = 1; tipe.splice(2, 0, tn); }
  if (autoStatus) { var ts = _tipe('status', 'option', 'Aktif,Nonaktif'); ts.auto = 1; tipe.push(ts); }
  tipe.push(_tipe('keterangan', 'textarea'));
  return { tipe: tipe, data: rows.map(function (r, i) {
    var o = { id: i + 1 }; ks.forEach(function (k, j) { o[k] = r[j]; });
    if (autoNama) { o.nama = typeof nama === 'function' ? nama(r) : (nama || ''); }
    if (autoStatus) { o.status = 'Aktif'; }
    o.keterangan = ''; return o; }) };
};
// naikkan datasetVersi bila skema berubah: d.service.init membuang salinan lama di localStorage
var datasetVersi = '2026-11-30a';
var _ALUR = 'Draft,Diajukan,Disetujui,Selesai', _AKT = 'Aktif,Nonaktif';

var dataset = {
  // ---- master: tabel acuan sederhana ----
  kategori: _T('kode|nama|status:option:' + _AKT, [['K01', 'Kategori A', 'Aktif'], ['K02', 'Kategori B', 'Aktif']]),

  // ---- data utama: kolom ref (kunci asing), date, rp, number, option ----
  barang: _T('kode|nama|kategori_id:ref:kategori|tgl:date|stok:number|harga:rp|kondisi:option:Baik,Rusak|status:option:' + _AKT, [
    ['BRG-001', 'Barang Contoh 1', 1, '2026-10-01', 500, 25000, 'Baik', 'Aktif'], ['BRG-002', 'Barang Contoh 2', 2, '2026-10-15', 800, 9000, 'Baik', 'Aktif']]),

  // ---- transaksi: alur status (tombol Lanjut) + tabel anak (tab di halaman detail) ----
  dokumen: _T('jenis:option:Masuk,Keluar|nomor|tgl:date|nama|status:option:' + _ALUR, [
    ['Masuk', 'DOK-001/2026', '2026-10-02', 'Penerimaan barang contoh', 'Selesai'], ['Keluar', 'DOK-002/2026', '2026-10-09', 'Pengeluaran barang contoh', 'Diajukan']]),
  dokumen_item: _T('dokumen_id:ref:dokumen|barang_id:ref:barang|jumlah:number|harga:rp', [
    [1, 1, 100, 25000], [2, 2, 20, 9000]], 'Rincian dokumen')
};
