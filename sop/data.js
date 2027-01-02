// ===== SENARAI SOP PROSmile — EDIT DI SINI SAHAJA =====
// Nak tambah panduan / topik: salin satu baris { ... }, tukar isi, upload semula fail ni ke GitHub.
//   video: nama fail video dalam folder sop/ (cth 'SOP-Stock-Staf.mp4') atau link   pdf: nama fail PDF atau link (kosongkan '' kalau tiada)
//   Owner juga boleh tambah SOP dari app: Stock › Setting › SOP / Tutorial (tanpa ubah fail ni).
//   Kalau video DAN pdf kosong, item keluar sebagai "Akan datang".

// 1) PANDUAN PENGGUNA BARU — cara guna app PROSmile Staf
const PANDUAN = [
  { tajuk: 'Tambah Dr baru (owner)', ringkas: 'Google Cloud, Employee, mesej WhatsApp untuk Dr, padankan gaji, dan tutup akaun bila Dr berhenti. Laptop.', masa: '2 minit baca', video: '', pdf: 'SOP-Tambah-Dr.pdf' },
  { tajuk: 'Hidupkan noti di phone', ringkas: 'Untuk semua staf. Hidupkan 4 suis, tekan Allow, hantar noti ujian. Termasuk apa nak buat kalau noti tak keluar.', masa: '1 minit baca', video: '', pdf: 'SOP-Hidupkan-Noti.pdf' },
  { tajuk: 'App mana untuk siapa, kunci, noti dan buang data · V172', ringkas: 'App sendiri (PROSmile Owner, Dr, Staf, BDL Dr, Planner) dan enam Pusat. Setting kunci dan notification.', masa: '1 minit baca', video: '', pdf: 'SOP-App-Mana.pdf' },
  { tajuk: 'Stock', ringkas: 'Stock take satu rak seminggu, minta barang, terima barang dengan gambar.', masa: '2 minit baca', video: '', pdf: 'SOP-Stock-Staf.pdf' },
  { tajuk: 'Stock: Buying List, Bought List, aset dan seller (owner) · V198', ringkas: 'Available / Sold out, order akhir dan bayaran, voucher, barang sampai kurang, Daftar Aset, supplier dental. Laptop atau tab.', masa: '2 minit baca', video: '', pdf: 'SOP-Stock-Seller.pdf' },
  { tajuk: 'Mula guna app PROSmile Staf', ringkas: 'Install app (Android / iPhone), login dengan Gmail, kunci cap jari dan menu utama.', masa: '1 minit', video: 'mula.html', pdf: 'SOP-Mula-Guna-App.pdf' },
  { tajuk: 'CS Portal (Leads, No Show, reminder)', ringkas: 'Susunan phone baru: Pagi, Petang, Reminder, daftar lead baru, upload report dan checklist tutup hari. Buka di laptop (tak keluar dalam menu phone).', masa: '2.5 minit', video: 'cs.html', pdf: 'SOP-CS-Portal.pdf' },
  { tajuk: 'Quotation (sebut harga)', ringkas: 'Dr buat sebut harga, CS hantar, follow up hari 7, 14, 21 dan rekod jawapan pesakit. Buka di laptop (tak keluar dalam menu phone).', masa: '3 minit baca', video: '', pdf: 'SOP-Quotation.pdf' },
  { tajuk: 'Apa baru v34', ringkas: 'Utama staf (tugas, siapa kerja, off day, baki), pemeriksa, Employee of the Month, lulus cuti dengan warna, kerja luar, Dr part-timer, Resit, Arahan staf, Log aktiviti, Surat & T&C, Probation, Ortho, Fail saya, Letak jawatan, Log akses PDPA, Cover sesi Dr, Mode latihan, Chat, Ringkasan minggu, Planner IG, peringatan tugas, MC luar Kuantan, Master Reset, Gaji Dr baru (CSV Kumodent, approve / dispute ikut pesakit).', masa: '3 minit baca', video: '', pdf: 'SOP-Apa-Baru-v34.pdf' },
  { tajuk: 'Content: video, slide & jadual (owner)', ringkas: 'Baca skrip dan shoot, hantar footage untuk edit, buat slide dan jadualkan. Buka di phone dan laptop.', masa: '2 minit baca', video: '', pdf: 'SOP-Content.pdf' },
  { tajuk: 'Catat kes, satu kes dua post (PROSmile + BDW) · V175', ringkas: 'Catat kes sebaik siap rawatan. Bila lapang, satu prompt buat dua post: pesakit dan dentist.', masa: '1 minit baca', video: '', pdf: 'SOP-Catat-Kes-Content.pdf' },
  { tajuk: 'Report Google (SEO) dari agency · V147', ringkas: 'Share PDF terus dari email ke app Marketing, atau upload di Prestasi › Google. App baca nombor, tanda bulan dan buat analisis. Phone dan laptop.', masa: '1 minit baca', video: '', pdf: 'SOP-Report-Google.pdf' },
  { tajuk: 'Phone dan laptop', ringkas: 'Menu apa ada di phone, apa kena buka di laptop, ikut role. Manager lulus advance.', masa: '2 minit baca', video: '', pdf: 'SOP-Phone-Laptop.pdf' },
  { tajuk: 'Kalendar klinik', ringkas: 'Siapa bertugas setiap hari, PH, SH, klinik tutup. Sama dengan SOP Roster.', masa: '4 minit baca', video: '', pdf: 'SOP-Roster-Kalendar.pdf' },
  { tajuk: 'Ledger (Manager & owner)', ringkas: 'Bil dan duit keluar, reconcile dengan bank statement, resit Shopee, dan export untuk accountant. Buka di laptop (tak keluar dalam menu phone).', masa: '4 minit baca', video: '', pdf: 'SOP-Ledger.pdf' },
  { tajuk: 'Window Dr (kes, cuti, APC, CPD)', ringkas: 'Post kes untuk pendapat Dr lain, mohon cuti dengan pengganti, upload APC, rekod CPD dan scorecard.', masa: '3 minit baca', video: '', pdf: 'SOP-Window-Dr.pdf' },
  { tajuk: 'Meeting, poll, kerosakan & laporan', ringkas: 'Semua: sahkan hadir dan undi. Manager: urus kerosakan. Owner: kelulusan cuti, laporan bulanan, director fee.', masa: '3 minit baca', video: '', pdf: 'SOP-Meeting-Kerosakan-Laporan.pdf' },
  { tajuk: 'Owner: Pending, Employee, PC kaunter', ringkas: 'Keputusan harian dalam Pending, tambah staf, buka modul, tukar email, Google Cloud test users (staf baru), daftar PC kaunter.', masa: '2 minit baca', video: '', pdf: 'SOP-Owner-Harian.pdf' },
  { tajuk: 'Roster, kalendar & pergerakan', ringkas: 'Kalendar C/S/L, ubah jadual satu hari, rekod kerja luar, susun roster, Tukar RD, Master Reset.', masa: '4 minit baca', video: '', pdf: 'SOP-Roster-Kalendar.pdf' },
  { tajuk: 'Label dan job ticket: print, ubah design, upload STL ArchForm · V189', ringkas: 'Pusat Lab › Labels di laptop. Label aligner, fixed, denture dan retainer, job ticket untuk Print station, dan cara upload STL dari ArchForm.', masa: '1 minit baca', video: '', pdf: 'SOP-Label.pdf' },
  { tajuk: 'Aligner: submit sampai refinement, syarat 80%, ganti tray, IPR visits, upload dan buang STL · V194', ringkas: 'Termasuk klinik luar: bayar dulu, STL kepada Dr. Dr submit dengan gambar, Planner kerja di laptop (simulation, STL), staf download STL, plan RM350, 80% ikut plan, selebihnya wajib refinement, patient tracking. Siapa buat apa, di app mana.', masa: '4 minit baca', video: '', pdf: 'SOP-Aligner.pdf' },
  { tajuk: 'Klinik luar: had hutang & tutup klinik · V151', ringkas: 'Tambah Dr luar, had RM1,000 / RM3,000, hold sendiri, benarkan 7 hari, tutup klinik atau tutup lab, dan slip bayaran Dr.', masa: '3 minit baca', video: '', pdf: 'SOP-Had-Hutang-Klinik.pdf' },
  { tajuk: 'Invoice sendiri: pilih tarikh bayaran (owner) · V200', ringkas: 'Owner › Resit › Invoice. Pilih Invoice date dan Payment date, atau tukar tarikh bayaran kemudian.', masa: '1 minit baca', video: '', pdf: 'SOP-Invoice-Owner.pdf' },
  { tajuk: 'Invois lab, caj model 3D, hantar beberapa kes sekali · V197', ringkas: 'Jana invois dari 3 tempat (Pusat Lab di phone, Pusat Lab di laptop, Daily sale), tolak dari Dr pada hari pasang, tanda bayar, dan Dr tengok invois sendiri.', masa: '3 minit baca', video: '', pdf: 'SOP-Invois-Lab.pdf' },
  { tajuk: 'Kad Swipey: statement dan invois · V174', ringkas: 'Upload statement Swipey setiap bulan dan invois untuk setiap belanja kad. Laptop sahaja.', masa: '1 minit baca', video: '', pdf: 'SOP-Kad-Swipey.pdf' },
  { tajuk: 'Accounting Ruby lengkap · V142', ringkas: 'Minggu Daily sale + Tutup minggu, upload invois (No. invois, supplier), lulus & bayar, Pending terima, Daily sale + Reset, deduction Prosedur/Lab/Material, butang Isi lab, Ledger jadual & tutup bulan.', masa: '6 minit baca', video: '', pdf: 'SOP-Accounting-Ruby.pdf' },
  { tajuk: 'Payment voucher · V131', ringkas: 'Gaji Dr bulanan / 2x sebulan, untick hari, Jana PV, Dah bayar, sejarah & penyata Dr.', masa: '2 minit baca', video: '', pdf: 'SOP-Payment-Voucher.pdf' },
  { tajuk: 'Braces pakej baru (BB) · V106', ringkas: 'Nama servis (BB) dalam Kumodent, sales Dr tetap, cash wallet, debond.', masa: '2 minit baca', video: '', pdf: 'SOP-Braces-BB.pdf' },
  { tajuk: 'Admin laptop · V102', ringkas: 'Ruby + owner: Hari ni, checklist Mingguan/Bulanan/Tahunan, Kalendar klinik (tutup minggu, publish), Staf & Dr, jana surat, Arkib surat.', masa: '4 minit baca', video: '', pdf: 'SOP-Admin-Laptop.pdf' },
  { tajuk: 'App Staf (ringan) · V101', ringkas: 'Menu baru: Hari ni, Chat, Cuti, Saya. Jadual ikut stesen, tukar off day, to-do, chat ikut penerima.', masa: '3 minit baca', video: '', pdf: 'SOP-App-Staf.pdf' },
  { tajuk: 'Kehadiran, cuti & kerosakan', ringkas: 'Clock in QR, tugas hari ni, mohon cuti, MC, tukar off, claim RL, lapor rosak.', masa: '3 minit baca', video: '', pdf: 'SOP-Kehadiran-Cuti.pdf' },
  { tajuk: 'Gaji Staf', ringkas: 'Staf: advance, claim, payslip. Owner: setting dan sahkan gaji. Manager: transfer.', masa: '3 minit baca', video: '', pdf: 'SOP-Gaji-Staf.pdf' },
  { tajuk: 'Gaji Dr', ringkas: 'Kaunter upload CSV harian, Dr approve, owner tutup bulan dan payslip. Buka di laptop (tak keluar dalam menu phone).', masa: '3 minit baca', video: '', pdf: 'SOP-Gaji-Dr.pdf' },
  { tajuk: 'COGS Calculator (owner & manager)', ringkas: 'Kos rawatan, margin, harga, promo. Manager: cara hantar harga bahan untuk kelulusan.', masa: '5 minit baca', video: '', pdf: 'SOP-COGS.pdf' },
  { tajuk: 'Lapor live TikTok & Google review', ringkas: 'Mula live, screenshot skrin detail, tuntut review dan upload soalan komen.', masa: '1 minit', video: 'live.html', pdf: 'SOP-Live-Review.pdf' },
];

// 2) SOP KLINIK — ikut topik. Setiap topik ada beberapa SOP.
const SOP = [
  { topik: 'Operasi & Stok', ringkas: 'Urusan stor, stok dan pembelian barang klinik.', senarai: [
    { tajuk: 'Rekod stok & request barang', ringkas: 'Semua stok direkod dalam app. Request barang melalui Buying List, bukan WhatsApp.', video: '', pdf: 'SOP-Stock-Staf.pdf' },
  ]},
  { topik: 'Kaunter', ringkas: 'Kerja harian staf kaunter.', senarai: [
    { tajuk: 'Rutin CS harian', ringkas: 'Pagi: hantar mesej & reminder. Petang: rekod respon. Termasuk apa nak tekan dalam Kumodent.', video: 'cs.html', pdf: 'SOP-CS-Portal.pdf' },
    { tajuk: 'Tutup Hari', ringkas: 'Setiap hari sebelum balik: report Kumodent, bukti QR, resit CDM. Termasuk bila panel dah bayar. Buka di laptop (tak keluar dalam menu phone).', video: '', pdf: 'SOP-Tutup-Hari.pdf' },
    { tajuk: 'Hantar quotation & follow up', ringkas: 'Semua quotation dihantar oleh CS dari WhatsApp klinik, bukan Dr.', video: '', pdf: 'SOP-Quotation.pdf' },
    { tajuk: 'Upload CSV Kumodent harian', ringkas: 'Untuk Gaji Dr. Termasuk lab fee BDL.', video: '', pdf: 'SOP-Gaji-Dr.pdf' },
  ]},
  { topik: 'Surgery', ringkas: 'Kerja harian DSA di surgery.', senarai: [] },
  { topik: 'Lab', ringkas: 'Kerja harian staf lab BDL.', senarai: [] },
  { topik: 'Peraturan Staf', ringkas: 'Kehadiran, cuti dan disiplin.', senarai: [
    { tajuk: 'Kehadiran & cuti', ringkas: 'Clock in di laptop kaunter, mohon cuti 2 minggu awal, MC dari klinik Kuantan, claim RL dalam 3 bulan.', video: '', pdf: 'SOP-Kehadiran-Cuti.pdf' },
  ]},
];
