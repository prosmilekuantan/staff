// PROSmile Marketing: asas — panggil server, pill utama + sub-pill, toast, gambar.
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let B = null;            // data asas (getBoot)
let PT = null, PM = '';  // data portal (getPortal) & bulan dipilih
let T = '';              // pill utama
const SUB = {};          // sub-pill dipilih bagi setiap pill utama
const V = {};            // V['utama.sub'] atau V['utama'] = fungsi lukis

// Pill utama ikut peranan
const MAIN = {
  Owner: ['planner', 'prestasi'],   // V45: Planner (grid IG) + Prestasi sahaja. Setting dibuka dari bawah Planner
  Marketing: ['lapor', 'planner', 'prestasi'],
  Manager: ['lapor', 'semak', 'prestasi'],
  Kaunter: ['lapor', 'prestasi']
};
const NAMA = {lapor: 'Lapor', semak: 'Semak', prestasi: 'Prestasi', planner: 'Planner', archive: 'Archive', setting: 'Setting'};
function subs(t) {
  if (t === 'lapor') return [['live', 'Live'], ['review', 'Review'], ['soalan', 'Soalan']];
  if (t === 'prestasi' && B.me.portal) return [['live', 'Live'], ['review', 'Review'], ['followers', 'Followers'], ['leads', 'Leads/Organik'], ['top', 'Top content'], ['kpi', 'KPI']];
  if (t === 'archive') return [['soalan', 'Bank soalan'], ['footage', 'Footage'], ['video', 'Video']];
  return null;
}
const needPT = t => B.me.portal && ['prestasi', 'planner', 'archive', 'buat', 'hasil', 'shoot'].indexOf(t) >= 0;

async function api(action, ...args) {
  $('busy').classList.add('on');
  try { return await psApi('marketing', action, args); }
  catch (e) { toast(e.message, true); throw e; }
  finally { $('busy').classList.remove('on'); }
}
async function act(action, ...args) { B = await api(action, ...args); if (PT && B.me.portal) PT = await api('getPortal', PM); draw(); return B; }
async function pact(action, ...args) { PT = await api(action, ...args); PM = PT.bulan; draw(); return PT; }
function toast(msg, err) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 3200);
}

function draw() {
  const L = MAIN[B.me.role] || MAIN.Kaunter;
  if (!T || (L.indexOf(T) < 0 && T !== 'semak' && !(T === 'setting' && B.me.role === 'Owner'))) T = L[0];
  const S = subs(T);
  if (S && !S.some(x => x[0] === SUB[T])) SUB[T] = S[0][0];
  const n = B.semak ? B.semak.live.length + B.semak.review.length : 0;
  const key = S ? T + '.' + SUB[T] : T;
  $('root').innerHTML = '<div class="bar">' + (window.PS_DIR ? '' : '<a class="back" href="staf.html" aria-label="Menu">‹</a>') + '<div><b>Marketing</b><small>' +
    esc(B.me.nama) + ' · ' + esc(B.me.role) + '</small></div></div>' +
    '<div class="tabs2">' + L.map(x => '<button class="' + (x === T ? 'on' : '') + '" onclick="tab(\'' + x + '\')">' + NAMA[x] +
      (x === 'semak' && n ? '<span class="n">' + n + '</span>' : '') + '</button>').join('') + '</div>' +
    (S ? '<div class="sub2' + (S.length <= 3 ? ' c' : '') + '">' + S.map(x => '<button class="' + (x[0] === SUB[T] ? 'on' : '') + '" onclick="sub(\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>' : '') +
    '<div class="view">' + (V[key] ? V[key]() : '<div class="empty">—</div>') + '</div>';
}
async function tab(t) {
  T = t;
  if (needPT(t) && !PT) { try { PT = await api('getPortal', PM); PM = PT.bulan; } catch (e) { return; } }
  draw(); window.scrollTo(0, 0);
}
function sub(s) { SUB[T] = s; draw(); window.scrollTo(0, 0); }

// Bulan
const BULAN2 = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
function bulanNama(m) { const p = m.split('-'); return BULAN2[Number(p[1]) - 1] + ' ' + p[0]; }
function bulanStep(n) {
  const p = (PM || PT.bulan).split('-'), d = new Date(Number(p[0]), Number(p[1]) - 1 + n, 1);
  PM = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  pact('getPortal', PM);
}
function bulanBar() {
  return '<div class="row" style="gap:8px"><button class="pill" onclick="bulanStep(-1)">‹</button><b style="flex:1;text-align:center">' +
    bulanNama(PT.bulan) + '</b><button class="pill" onclick="bulanStep(1)">›</button></div>';
}

// Tarikh "2026-12-14 20:12" → "14/12 8:12 mlm"
function bila(s) {
  if (!s) return '';
  const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}):(\d{2}))?/);
  if (!m) return esc(s);
  let t = Number(m[3]) + '/' + Number(m[2]);
  if (m[4]) { const h = Number(m[4]); t += ' ' + ((h + 11) % 12 + 1) + ':' + m[5] + (h < 12 ? ' pg' : h < 19 ? ' ptg' : ' mlm'); }
  return t;
}
const rm = n => 'RM' + Number(n || 0).toLocaleString('en-MY');
function stat(s) {
  const c = {'Berjalan': 'run', 'Tunggu semak': 'w', 'Disahkan': 'ok', 'Ditolak': 'no', 'Batal': 'no'}[s] || 'w';
  return '<span class="st ' + c + '">' + esc(s) + '</span>';
}

// Gambar → {data, mime, name}. Saiz 1600px supaya nombor masih jelas untuk dibaca.
function readPhoto(file) {
  return new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.85);
      URL.revokeObjectURL(img.src);
      ok({url: url, data: url.split(',')[1], mime: 'image/jpeg', name: (file.name || 'gambar').replace(/\.[^.]+$/, '') + '.jpg'});
    };
    img.onerror = () => no(new Error('Gambar tak dapat dibaca'));
    img.src = URL.createObjectURL(file);
  });
}
const strip = f => f ? {data: f.data, mime: f.mime, name: f.name} : null;

async function start() {
  try {
    // V183: owner / marketing → data asas dan data planner diambil serentak, bukan satu lepas satu
    const awal = /^(owner|marketing)$/i.test(String((PS.info().role || {}).marketing || '')) ? psApi('marketing', 'getPortal', []) : null; if (awal) awal.catch(() => {});
    B = await psApi('marketing', 'getBoot', []);
    const L0 = MAIN[B.me.role] || MAIN.Kaunter, h = location.hash.slice(1); T = L0.indexOf(h) >= 0 ? h : L0[0];   // menu tepi: marketing.html#planner / #prestasi
    if (needPT(T)) { PT = await (awal || psApi('marketing', 'getPortal', [])); PM = PT.bulan; }
    draw();
  } catch (e) { $('root').innerHTML = '<div class="view"><div class="empty">' + esc(e.message) + '<br><br><a class="lnk2" href="staf.html">← Menu</a></div></div>'; }
}
