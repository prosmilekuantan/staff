// Accounting (v46): laluan. Owner & Ruby: #gajidr · #setting. Dr: #saya (Gaji saya: approve / dispute).
const AN = {kalendar: 'Kalendar', ledger: 'Ledger bulanan', sale: 'Daily sale', pending: 'Pending terima', x: 'Expenses', gaji: 'Gaji', tahun: 'Laporan tahunan', analisa: 'Analisa', gajidr: 'Gaji Dr', setting: 'Setting Gaji Dr', saya: 'Gaji saya', bb: 'Braces patient (BB)', pv: 'Payment voucher'};
const akUrus = () => PS.win() === 'owner' || PS.win() === 'manager';
const akApa = () => { const p = laluan()[0]; if (!akUrus()) return p === 'bb' ? 'bb' : 'saya'; return AN[p] ? p : 'sale'; };
function akNav() { return ['akaun', AN[akApa()] || '']; }
const AV = {};
function akMula() { window.addEventListener('hashchange', akLaluan); akLaluan(); }
async function akLaluan() {
  window.scrollTo(0, 0); akSisi(); if (AK_BIZ() === 'lab' && document.body.classList.contains('ak-lp')) return akLab(LB.menu || 'Billing'); if (PS.akHp && PS.akHp() && akApa() !== 'saya' && akApa() !== 'bb') return page(PS.kadLaptop('Gaji Dr'));   // V91
  page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  try { await AV[akApa()](); } catch (e) { page('<div class="view"><div class="card"><b>Tak dapat dibuka</b><div class="muted">' + esc(/Fungsi tiada|tidak dikenali|Unknown/i.test(e.message) ? 'Server Pusat belum v46. Paste fail Apps Script baru dan deploy New version.' : e.message) + '</div></div></div>'); }
}
const akRM = v => (v < 0 ? '− ' : '') + Math.abs(Number(v) || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const akKp = (t, d, x) => '<div class="row kp"><div><h1 class="h1">' + t + '</h1>' + (d ? '<div class="sb">' + d + '</div>' : '') + '</div>' + (x || '') + '</div>';
const akOn = (sel, fn) => document.querySelectorAll('#root ' + sel).forEach(x => x.onclick = ev => fn(x, ev));
const AK_ST = {Calculating: ['Calculating', 'y'], Hantar: ['Menunggu Dr', 'y'], Approved: ['Approved', 'g'], Dispute: ['Dispute', 'r'], Closed: ['Closed', 'g']};
const akSt = s => { const x = AK_ST[s] || [s, '']; return '<span class="akst ' + x[1] + '">' + esc(x[0]) + '</span>'; };
const akBln = b => { const [y, m] = b.split('-'); return ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'][m - 1] + ' ' + y; };
const akGeser = (b, n) => { const d = new Date(b + '-01T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const akHari = t => ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'][new Date(t + 'T00:00:00Z').getUTCDay()] + ' ' + t.slice(8) + '/' + t.slice(5, 7);
/** Staging kiraan (sama untuk Ruby & Dr) */
function akStaging(K) {
  const r = (n, v, c) => '<div class="akk ' + (c || '') + '"><span>' + n + '</span><b>' + akRM(v) + '</b></div>';
  return '<div class="akstg">' + r('Total sales', K.sale) + r('− Caj cara bayar (kad / panel)', K.caj) + r('= Nett payment', K.nettPay, 'b') + r('− Lab / material / cash wallet / ubat / produk', K.tolak) + (K.tambah ? r('+ Tambahan', K.tambah) : '') +
    r('= Nett sales', K.ns, 'b') + r('Commission (' + K.rate + '%)', K.kom) + r('Basic (' + K.jam + ' jam)', K.basic) + r('Earning (mana lebih tinggi)', K.earn, 'g') + '</div>';
}
/** Satu row pesakit: nama + rawatan · mode | sale | deduction + sebab | (tick) */
function akPesakit(p, ekor) {
  const tl = p.tolak.reduce((a, x) => a + x[1], 0);
  return '<div class="akp"><span><b>' + esc(p.n) + '</b><small>' + esc(p.it || '—') + ' · ' + esc(p.m) + '</small></span><span class="r">' + akRM(p.rm) + '</span>' +
    '<span class="r"><b class="' + (tl > 0 ? 'pos' : 'neg') + '">' + (p.tolak.length ? akRM(-tl).replace('− ', '') : '—') + '</b>' + p.tolak.map(x => '<small class="' + (x[1] > 0 ? 'pos' : '') + '">' + esc(x[0]) + ' ' + (x[1] > 0 ? '+' : '−') + Math.abs(x[1]).toFixed(2) + '</small>').join('') + '</span>' + (ekor || '') + '</div>';
}
// V95: laptop owner & Ruby → sidebar Accounting ikut mockup (Klinik | Lab). Phone kekal menu bawah.
const AK_BIZ = () => { try { return localStorage.getItem('akBiz') || 'klinik'; } catch (e) { return 'klinik'; } };
const AK_MENU = [['1', 'Daily sale', 'duit masuk', 'sale'], ['2', 'Pending terima', 'orang hold', 'pending'], ['3', 'Expenses', 'duit keluar', 'x', [['x/inbox', '📥 Resit masuk'], ['x/claim', 'Claim'], ['x/supp', 'Supplier'], ['x/lab', 'Lab'], ['x/shopee', 'Shopee'], ['x/swipey', 'Kad Swipey'], ['pv', 'Payment voucher'], ['x/petty', 'Petty cash']]],
  ['4', 'Gaji', 'Dr · staf', 'gaji', [['gaji', 'Tutup bulan'], ['gajidr', 'Gaji Dr harian'], ['bb', 'Braces patient (BB)']]], ['5', 'Ledger bulanan', 'laporan', 'ledger'], ['6', 'Laporan tahunan', 'arkib', 'tahun'], ['7', 'Analisa', 'graf · banding', 'analisa'], ['8', 'Kalendar', 'status · FYE', 'kalendar'], ['9', 'Setting', 'kadar · Dr', 'setting']];
const AK_LAB = [['1', 'Billing', 'invois luar & BDL'], ['2', 'Pending terima', 'klien belum bayar'], ['3', 'Expenses', 'bahan, courier'], ['4', 'Gaji lab', 'komisen'], ['5', 'Ledger bulanan', '0244'], ['6', 'Laporan tahunan', 'arkib'], ['7', 'Setting', 'harga · terma']];
function akSisi() {
  const lp = akUrus() && !(PS.akHp && PS.akHp()) && window.innerWidth >= 900;
  document.body.classList.toggle('ak-lp', lp); document.body.classList.toggle('ak-lab', lp && AK_BIZ() === 'lab'); let s = $('akSide'); if (!lp) { if (s) s.remove(); return; }
  if (!s) { document.body.insertAdjacentHTML('afterbegin', '<aside id="akSide" class="ak-side"></aside>'); s = $('akSide'); }
  const biz = AK_BIZ(), h = location.hash.slice(1), k = h.split('/')[0] || 'sale';
  const sw = '<div class="ak-sw">' + [['klinik', 'Klinik'], ['lab', 'Lab']].map(z => '<button data-biz="' + z[0] + '"' + (biz === z[0] ? ' class="on"' : '') + '>' + z[1] + '</button>').join('') + '</div>';
  const M = biz === 'lab' ? AK_LAB.map(m => '<a class="ak-m" data-lab="' + esc(m[1]) + '"><span>' + m[0] + '</span><b>' + esc(m[1]) + '</b><small>' + esc(m[2]) + '</small></a>').join('')
    : AK_MENU.map(m => { const on = k === m[3] || (m[4] && m[4].some(z => z[0].split('/')[0] === k)); return '<a class="ak-m' + (on ? ' on' : '') + '" href="#' + (m[4] ? m[4][0][0] : m[3]) + '"><span>' + m[0] + '</span><b>' + esc(m[1]) + (m[4] ? ' ▾' : '') + '</b><small>' + esc(m[2]) + '</small></a>' +
      (m[4] && on ? m[4].map(z => '<a class="ak-s' + (h === z[0] || (z[0] === 'x/inbox' && h === 'x') ? ' on' : '') + '" href="#' + z[0] + '">' + esc(z[1]) + '</a>').join('') : ''); }).join('');
  s.innerHTML = '<div class="ak-lg"><small>' + (biz === 'lab' ? 'BOBBY DENTAL LAB' : 'PROSMILE KLINIK') + '</small><b>Pusat Accounting</b></div>' + sw + '<nav>' + M + (PS.real && PS.real() === 'owner' ? '<a class="ak-m" href="buang.html#' + (biz === 'lab' ? 'lab' : 'akaun') + '"><span>×</span><b>Buang data</b><small>owner sahaja</small></a>' : '') + '</nav><div class="ak-ft">' + (biz === 'lab' ? 'Billing dan Pending terima dah hidup. Menu lain menyusul.' : 'Susunan ikut kerja harian. Ledger bulanan paling hujung.') + '</div>';
  s.querySelectorAll('[data-biz]').forEach(b => b.onclick = () => { try { localStorage.setItem('akBiz', b.dataset.biz); } catch (e) {} akSisi(); if (b.dataset.biz === 'lab') akLab('Billing'); else akLaluan(); });
  s.querySelectorAll('[data-lab]').forEach(b => b.onclick = () => akLab(b.dataset.lab));
}
function akLab(n) { LB.menu = n; if (lbAda() && (n === 'Billing' || n === 'Pending terima')) return lbHalaman(n); page('<div class="view gj ds"><section class="card ds-s ds-bdl"><small class="muted"><b>BOBBY DENTAL LAB · AKAUN 0244</b></small><h1 class="h1">' + esc(n) + '</h1><div>Menu Lab dah ada. Isi setiap page akan disalin dari Klinik bila Klinik dah final, dengan susunan yang sama: upload di atas, senarai di bawah, langkah pada setiap row.</div></section></div>'); }
window.addEventListener('hashchange', () => akSisi()); window.addEventListener('resize', () => { akSisi(); if (document.querySelector('[data-sempit]') && !PS.akHp()) akLaluan(); });
