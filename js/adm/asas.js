// PROSmile Admin laptop (V102) · owner + Ruby. Sidebar ikut kekerapan kerja: Hari ni · Mingguan · Bulanan · Tahunan · Kalendar klinik · Staf & Dr · Arkib surat · Setting.
// Kerja Accounting tak dibuat di sini: dalam checklist ia jadi peringatan "buka Accounting di laptop".
// Data: Pusat 72_Admin.gs (adm*), 30_Minggu.gs (rosterMinggu, rosterUbahHari, rosterTerbitMinggu), 41_Surat.gs (surat*), 21_Lesen.gs (APC).
const ADM = [['☀', 'Hari ni', 'perlu tindakan', 'hari'], ['W', 'Mingguan', 'roster · kehadiran', 'minggu'], ['B', 'Bulanan', 'gaji · tutup akaun', 'bulan'], ['T', 'Tahunan', 'FYE · lesen', 'tahun'],
  ['📅', 'Kalendar klinik', 'roster · daily task', 'kalendar'], ['👥', 'Staf & Dr', 'profil · timeline', 'staf'], ['🗂', 'Arkib surat', 'log semua surat', 'arkib'], ['🏛', 'Lawatan', 'CKAPS · SSM · sejarah', 'lawatan'], ['📁', 'Dokumen', 'SSM · lesen · cukai', 'dokumen'], ['⚙', 'Setting', 'item · preset', 'setting']];
const AV2 = {};
const admBoleh = () => PS.win() === 'owner' || PS.win() === 'manager' || PS.real() === 'manager';
const admApa = () => { const p = laluan()[0]; return ADM.some(m => m[3] === p) ? p : 'hari'; };
function admNav() { return ['adm', (ADM.find(m => m[3] === admApa()) || [])[1] || '']; }
function admMula() { window.addEventListener('hashchange', admLaluan); window.addEventListener('resize', () => { admSisi(); if (document.querySelector('[data-sempit]') && window.innerWidth >= 900) admLaluan(); }); admLaluan(); }
async function admLaluan() {
  window.scrollTo(0, 0); admSisi();
  if (!admBoleh()) return page('<div class="view"><div class="card"><b>Admin untuk owner & Manager sahaja.</b></div></div>');
  if (window.innerWidth < 900) return page(PS.kadLaptop('Admin'));
  page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  try { await AV2[admApa()](); } catch (e) { page('<div class="view"><div class="card"><b>Tak dapat dibuka</b><div class="muted">' + esc(/Fungsi tiada|tidak dikenali|Unknown/i.test(e.message) ? 'Server Pusat belum v70. Paste fail Apps Script baru dan deploy New version.' : e.message) + '</div></div></div>'); }
}
function admSisi() {
  const lp = window.innerWidth >= 900; document.body.classList.toggle('ak-lp', lp); let s = $('akSide'); if (!lp) { if (s) s.remove(); return; }
  if (!s) { document.body.insertAdjacentHTML('afterbegin', '<aside id="akSide" class="ak-side"></aside>'); s = $('akSide'); }
  const k = admApa();
  s.innerHTML = '<div class="ak-lg"><small>PROSMILE</small><b>Pusat Admin</b></div><nav>' + ADM.map(m => '<a class="ak-m' + (k === m[3] ? ' on' : '') + '" href="#' + m[3] + '"><span>' + m[0] + '</span><b>' + esc(m[1]) + '</b><small>' + esc(m[2]) + '</small></a>').join('') +
    (PS.real && PS.real() === 'owner' ? '<a class="ak-m" href="buang.html#admin"><span>×</span><b>Buang data</b><small>owner sahaja</small></a>' : '') + '</nav><div class="ak-ft">Owner + Ruby. Edit di laptop; staf nampak hasil di phone.</div>';
}
const admKp = (t, d, x) => '<div class="row kp"><div><h1 class="h1">' + esc(t) + '</h1>' + (d ? '<div class="sb">' + d + '</div>' : '') + '</div>' + (x || '') + '</div>';
const admOn = (sel, fn) => document.querySelectorAll('#root ' + sel).forEach(x => x.onclick = ev => fn(x, ev));
const admTk = d => d ? Number(d.slice(8, 10)) + ' ' + BLN[Number(d.slice(5, 7)) - 1] + ' ' + d.slice(0, 4) : '—';
const admHr = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const admKini = () => ymd(new Date());
/** Kecilkan gambar dalam laptop sebelum hantar (max 1600px, JPEG 75%). PDF terus. */
function admFail(f) {
  return new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { if (!/^image\//.test(f.type)) return ok(r.result); const i = new Image(); i.onerror = no; i.onload = () => {
    const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.75)); }; i.src = r.result; }; r.readAsDataURL(f); });
}
