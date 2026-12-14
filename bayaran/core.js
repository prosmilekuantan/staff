// Bayaran Dr: asas — panggil server, toast, tukar skrin, format RM / tarikh, kiraan harian.
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const BOOT = {};
let BULAN = '';        // bulan aktif 'MM/yyyy'

async function api(fn, ...args) {
  $('busy').classList.add('on');
  try { return await psApi('bayaran', fn, args); }
  catch (e) { toast(e.message, true); throw e; }
  finally { $('busy').classList.remove('on'); }
}
function toast(msg, err) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 3500);
}
function page(html) { $('root').innerHTML = html; window.scrollTo(0, 0); }

// ---------- Format ----------
const rm = v => (Number(v) < 0 ? '− ' : '') + 'RM ' + Math.abs(Number(v || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const HARI = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
const NAMA_BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
function hariLabel(t) { const p = t.split('/'); return HARI[new Date(p[2], p[1] - 1, p[0]).getDay()] + ' ' + Number(p[0]) + '/' + Number(p[1]); }
function bulanLabel(b) { const p = b.split('/'); return NAMA_BULAN[p[0] - 1] + ' ' + p[1]; }
function geserBulan(b, n) {
  const p = b.split('/'); let m = Number(p[0]) - 1 + n, y = Number(p[1]) + Math.floor(m / 12);
  m = ((m % 12) + 12) % 12; return String(m + 1).padStart(2, '0') + '/' + y;
}
const SESI = {PAGI: 'Pagi 10–6.45', PENUH: 'Penuh 10–9', PETANG: 'Petang 2–9', MALAM: 'Malam 6–9'};
const ST = {MENUNGGU: ['MENUNGGU', 's-wait'], APPROVED: ['APPROVED', 's-ok'], DISPUTE: ['DISPUTE', 's-dis']};
const chip = s => '<span class="chip ' + (ST[s] || ST.MENUNGGU)[1] + '">' + esc((ST[s] || ST.MENUNGGU)[0]) + '</span>';
const pct = p => Math.round(Number(p || 0) * 100) + '%';
function ringkas(h) {   // "Pagi · net RM 2,150 · komisen 35%" / "… · basic · kurang RM 300"
  return (SESI[h.sesi] || h.sesi) + ' · net ' + rm(h.net) + ' · ' +
    (h.cara === 'KOMISEN' ? 'komisen ' + pct(h.pct) : 'basic' + (h.kurang > 0 ? ' · kurang ' + rm(h.kurang) : ''));
}
function monNav() {
  return '<div class="mon"><button onclick="tukarBulan(-1)" aria-label="Bulan sebelum">‹</button><b>' + bulanLabel(BULAN) +
    '</b><button onclick="tukarBulan(1)" aria-label="Bulan seterusnya">›</button></div>';
}
function tukarBulan(n) { BULAN = geserBulan(BULAN, n); route(); }

// Kiraan satu hari (sama untuk kaunter & doktor)
function kiraanHtml(h, jam, kadar) {
  return '<div class="card"><b style="font-size:14px">Kiraan</b>' +
    '<div class="kv"><span>Jumlah sales</span><span>' + rm(h.sales) + '</span></div>' +
    '<div class="kv"><span>Potongan (SKU + lab BDL)</span><span class="red">− ' + rm(h.potongan) + '</span></div>' +
    '<div class="kv b"><span>Net sales</span><span>' + rm(h.net) + '</span></div>' +
    '<div class="kv line"><span>' + (h.pct ? 'Komisen ' + pct(h.pct) : 'Komisen (bawah tier minimum)') + '</span><span>' + rm(h.komisen) + '</span></div>' +
    '<div class="kv"><span>Basic ' + jam + ' jam × ' + rm(kadar) + '</span><span>' + rm(h.basic) + '</span></div>' +
    (h.kurang > 0 ? '<div class="kv"><span>Kurang untuk komisen</span><span>' + rm(h.kurang) + '</span></div>' : '') +
    '<div class="paid"><span>Dibayar (lebih tinggi)</span><b>' + rm(h.dibayar) + '</b></div></div>';
}
// Kumpul baris sales ikut pesakit
function ikutPesakit(items) {
  const g = {};
  items.forEach(x => {
    const k = x.membership || x.pesakit;
    (g[k] = g[k] || {nama: x.pesakit, mem: x.membership, rawatan: [], nett: 0, lab: 0, rows: []});
    g[k].rawatan.push(x.rawatan); g[k].nett += x.nett; g[k].lab += x.labFee; g[k].rows.push(x);
  });
  return Object.values(g);
}

// ---------- Tukar skrin: #hari|tarikh|doktor ----------
function go(...p) { location.hash = p.map(encodeURIComponent).join('|'); }
async function route() {
  const p = location.hash.slice(1).split('|').map(decodeURIComponent);
  const dr = BOOT.me.peranan === 'DOKTOR';
  try {
    if (p[0] === 'hari') return dr ? drHari(p[1]) : kHari(p[1], p[2]);
    if (p[0] === 'slip') return slipList();
    if (p[0] === 'setting' && BOOT.me.peranan === 'OWNER') return sUtama(p[1]);
    if (p[0] === 'owner' && BOOT.me.peranan === 'OWNER') return oUtama();
    return dr ? drBulan() : kUtama();
  } catch (e) { console.error(e); }
}
window.addEventListener('hashchange', route);
async function start() {
  try { Object.assign(BOOT, await api('getBoot')); } catch (e) {
    page('<div class="pad"><div class="card">Tak dapat buka Bayaran Dr. ' + esc(e.message) + '<a href="staf.html">← Menu</a></div></div>'); return;
  }
  BULAN = BOOT.bulanIni; route();
}
