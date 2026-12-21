// Klinik › Setting › Kelajuan app (owner). Berapa saat setiap fungsi ambil masa, dari phone staf sebenar.
// Biasa = separuh panggilan lebih laju dari ni. Lambat = 1 dalam 10 panggilan lebih lambat dari ni.
let LJ = null, ljHari = 3;
const LJ_NAMA = {staf: 'HR', pusat: 'Pusat', cs: 'CS', stock: 'Stock', bayaran: 'Gaji Dr', quotation: 'Quotation', marketing: 'Marketing', cogs: 'COGS'};
const LJ_FN = {login: 'Login', getHome: 'Buka Utama', clockScan: 'Clock in / out (scan)', getRoster: 'Jadual minggu', getCuti: 'Cuti', listTodo: 'To-do', rosterBulan: 'Kalendar klinik (bulan)', rosterHari: 'Kalendar klinik (hari)', rosterRingkas: 'Klinik hari ni', ping: 'Notifikasi', pending: 'Pending', getState: 'CS Portal', kehadiran: 'Kehadiran'};
KV.laju = async () => { LJ = await api('lajuRingkas', ljHari); ljLukis(); };
function ljLukis() {
  const s = ms => (ms / 1000).toFixed(1) + 's', w = ms => ms >= 6000 ? '#b42318' : ms >= 3000 ? '#8a6d00' : '#145c33';
  page('<div class="view gj ld" style="max-width:860px">' + kKepala('Kelajuan app', 'Masa sebenar dari phone dan laptop staf') +
    '<section class="card bt"><div class="pills">' + [1, 3, 7, 14].map(h => '<button class="pill' + (ljHari === h ? ' on' : '') + '" data-lh="' + h + '">' + (h === 1 ? 'Hari ni' : h + ' hari') + '</button>').join('') + '</div>' +
    '<div class="muted" style="margin-top:8px">' + LJ.jumlah + ' panggilan. <b>Biasa</b> = masa kebanyakan orang tunggu. <b>Lambat</b> = 1 dalam 10 kali lebih lambat dari ni.</div>' +
    '<div class="muted">Hijau bawah 3 saat · kuning 3 hingga 6 saat · merah lebih 6 saat.</div></section>' +
    '<section class="card bt"><table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="text-align:left;color:#555;font-size:12.5px"><th>Fungsi</th><th>Kali</th><th>Biasa</th><th>Lambat</th><th>Gagal</th></tr>' +
    (LJ.list.length ? LJ.list.slice(0, 40).map(x => '<tr style="border-top:1px solid #eee"><td style="padding:8px 4px"><b>' + esc(LJ_FN[x.fungsi] || x.fungsi) + '</b><div class="muted" style="font-size:12px">' + esc((LJ_NAMA[x.modul] || x.modul) + ' · ' + Object.keys(x.peranti).map(k => k + ' ' + x.peranti[k]).join(', ')) + '</div></td><td>' + x.bil + '</td><td style="color:' + w(x.biasa) + ';font-weight:700">' + s(x.biasa) + '</td><td style="color:' + w(x.lambat) + ';font-weight:700">' + s(x.lambat) + '</td><td>' + (x.gagal || '') + '</td></tr>').join('') : '<tr><td colspan="5" class="muted" style="padding:10px 4px">Belum ada data. Data masuk bila staf guna app (hantar setiap 2 minit).</td></tr>') +
    '</table></section></div>');
  document.querySelectorAll('[data-lh]').forEach(b => b.onclick = async () => { ljHari = Number(b.dataset.lh); LJ = await api('lajuRingkas', ljHari); ljLukis(); });
}
