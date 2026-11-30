// contoh.data.js - skema dan data contoh aplikasi Kasir (helper _T ada di dataset.js).
// MODE DEVELOP: 2 record per tabel. Naikkan datasetVersi bila skema berubah.
// Relasi: produk -> kategori. penjualan <- penjualan_item (rincian anak; item -> produk).
var datasetVersi = "2026-11-30b";

var dataset = {
  // master
  kategori: _T("kode|nama|status:option:Aktif,Nonaktif", [["K01", "Makanan", "Aktif"], ["K02", "Minuman", "Aktif"]]),

  // data utama
  produk: _T("kode|nama|kategori_id:ref:kategori|stok:number|harga:rp|status:option:Aktif,Nonaktif", [
    ["P001", "Nasi Goreng", 1, 100, 25000, "Aktif"], ["P002", "Kopi Susu", 2, 200, 18000, "Aktif"]]),

  // transaksi: alur Draft > Dibayar > Selesai, rincian di tabel anak
  penjualan: _T("nomor|tgl:date|nama|metode:option:Tunai,QRIS,Transfer|bayar:rp|status:option:Draft,Dibayar,Selesai", [
    ["JL-001/2026", "2026-11-28", "Pelanggan umum", "Tunai", 100000, "Selesai"], ["JL-002/2026", "2026-11-29", "Meja 3", "QRIS", 0, "Draft"]]),
  penjualan_item: _T("penjualan_id:ref:penjualan|produk_id:ref:produk|jumlah:number|harga:rp", [
    [1, 1, 3, 25000], [2, 2, 2, 18000]], "Rincian penjualan")
};
