// ===== SENARAI SOP PROSmile — EDIT DI SINI SAHAJA =====
// Nak tambah panduan / topik: salin satu baris { ... }, tukar isi, upload semula fail ni ke GitHub.
//   video: link page video (kosongkan '' kalau tiada)   pdf: link fail PDF (kosongkan '' kalau tiada)
//   Kalau video DAN pdf kosong, item keluar sebagai "Akan datang".

// 1) PANDUAN PENGGUNA BARU — cara guna app PROSmile Staf
const PANDUAN = [
  { tajuk: 'Stock untuk Staf', ringkas: 'Kira stok, request barang dan terima barang dalam app.', masa: '1 minit', video: 'stock.html', pdf: 'SOP-Stock-Staf.pdf' },
  { tajuk: 'Mula guna app PROSmile Staf', ringkas: 'Install app (Android / iPhone), login dengan Gmail, kunci cap jari dan menu utama.', masa: '1 minit', video: 'mula.html', pdf: 'SOP-Mula-Guna-App.pdf' },
  { tajuk: 'COGS Calculator (owner & manager)', ringkas: 'Kos rawatan, margin, harga, promo. Manager: cara hantar harga bahan untuk kelulusan.', masa: '5 minit baca', video: '', pdf: 'SOP-COGS.pdf' },
  { tajuk: 'Lapor live TikTok & Google review', ringkas: 'Mula live, screenshot skrin detail, tuntut review dan upload soalan komen.', masa: '1 minit', video: 'live.html', pdf: 'SOP-Live-Review.pdf' },
];

// 2) SOP KLINIK — ikut topik. Setiap topik ada beberapa SOP.
const SOP = [
  { topik: 'Operasi & Stok', ringkas: 'Urusan stor, stok dan pembelian barang klinik.', senarai: [
    { tajuk: 'Rekod stok & request barang', ringkas: 'Semua stok direkod dalam app. Request barang melalui Buying List, bukan WhatsApp.', video: 'stock.html', pdf: 'SOP-Stock-Staf.pdf' },
  ]},
  { topik: 'Kaunter', ringkas: 'Kerja harian staf kaunter.', senarai: [
    { tajuk: 'Upload CSV Kumodent harian', ringkas: 'Untuk Bayaran Dr.', video: '', pdf: '' },
  ]},
  { topik: 'Surgery', ringkas: 'Kerja harian DSA di surgery.', senarai: [] },
  { topik: 'Lab', ringkas: 'Kerja harian staf lab BDL.', senarai: [] },
  { topik: 'Peraturan Staf', ringkas: 'Kehadiran, cuti dan disiplin.', senarai: [] },
];
