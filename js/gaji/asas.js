// Gaji Staf: laluan. #bulan · #mohon · #dibayar · #setting (owner) dan #transfer (Manager).
const GN = {bulan: 'Gaji bulan ni', mohon: 'Advance, OT & claim', dibayar: 'Gaji dibayar', setting: 'Setting gaji'};
const gjApa = () => { const p = laluan()[0]; return PS.win() === 'manager' ? (p === 'mohon' ? 'mohon' : 'transfer') : GN[p] ? p : 'bulan'; };   // Manager: lulus advance + transfer
function gjNav() { const a = gjApa(); return ['gaji', GN[a] || '']; }
const GV = {};   // skrin: GV.nama = fungsi buka
function gjMula() { window.addEventListener('hashchange', gjLaluan); gjLaluan(); }
async function gjLaluan() {
  window.scrollTo(0, 0); if (PS.akHp && PS.akHp() && gjApa() !== 'mohon') return page(PS.kadLaptop('Gaji staf'));   // V91
  page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  try { await GV[gjApa()](); } catch (e) { page('<div class="view"><div class="card"><b>Tak dapat dibuka</b><div class="muted">' + esc(/Fungsi tiada/.test(e.message) ? 'Server Pusat belum dikemas kini. Paste fail Apps Script baru dan deploy New version.' : e.message) + '</div></div></div>'); }
}
const kepala = (t, d, x) => '<div class="row kp"><div><h1 class="h1">' + t + '</h1>' + (d ? '<div class="sb">' + d + '</div>' : '') + '</div>' + (x || '') + '</div>';
const pasang = (sel, fn) => document.querySelectorAll("#root " + sel).forEach(x => x.onclick = () => fn(x));
// Data baru sampai di belakang tabir → lukis semula skrin yang sama.
LAJU.segar = (m, a, d) => { const s = {gajiBulan: 'bulan', listMohon: 'mohon', gajiSenarai: 'dibayar', gajiSetting: 'setting', transfer: 'transfer'}[a]; if (s === gjApa() && !ST.buka) GV[s](true); };
