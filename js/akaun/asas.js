// Accounting (v46): laluan. Owner & Ruby: #gajidr · #setting. Dr: #saya (Gaji saya: approve / dispute).
const AN = {sale: 'Daily sale', pending: 'Pending terima', x: 'Expenses', gaji: 'Gaji', tahun: 'Laporan tahunan', analisa: 'Analisa', gajidr: 'Gaji Dr', setting: 'Setting Gaji Dr', saya: 'Gaji saya'};
const akUrus = () => PS.win() === 'owner' || PS.win() === 'manager';
const akApa = () => { const p = laluan()[0]; if (!akUrus()) return 'saya'; return AN[p] ? p : 'sale'; };
function akNav() { return ['akaun', AN[akApa()] || '']; }
const AV = {};
function akMula() { window.addEventListener('hashchange', akLaluan); akLaluan(); }
async function akLaluan() {
  window.scrollTo(0, 0); if (PS.akHp && PS.akHp() && akApa() !== 'saya') return page(PS.kadLaptop('Gaji Dr'));   // V91
  page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  try { await AV[akApa()](); } catch (e) { page('<div class="view"><div class="card"><b>Tak dapat dibuka</b><div class="muted">' + esc(/Fungsi tiada|tidak dikenali|Unknown/i.test(e.message) ? 'Server Pusat belum v46. Paste fail Apps Script baru dan deploy New version.' : e.message) + '</div></div></div>'); }
}
const akRM = v => (v < 0 ? '− ' : '') + 'RM ' + Math.abs(Number(v) || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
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
