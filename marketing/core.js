// PROSmile Marketing: asas — panggil server, tab, toast, gambar.
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let B = null;            // data dari server (getBoot)
let T = 'live';          // tab semasa
const V = {};            // V.nama = fungsi lukis tab

async function api(action, ...args) {
  $('busy').classList.add('on');
  try { return await psApi('marketing', action, args); }
  catch (e) { toast(e.message, true); throw e; }
  finally { $('busy').classList.remove('on'); }
}
async function act(action, ...args) { B = await api(action, ...args); draw(); return B; }
function toast(msg, err) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 3200);
}

function tabs() {
  const r = B.me.role, n = B.semak ? B.semak.live.length + B.semak.review.length : 0;
  const L = [['live', 'Live'], ['review', 'Review & soalan'], ['ringkasan', 'Bulan ni']];
  if (B.me.portal) L.push(['prestasi', 'Prestasi'], ['planner', 'Planner'], ['video', 'Video']);
  if (r === 'Owner' || r === 'Manager') L.push(['semak', 'Semak', n]);
  if (r === 'Owner') L.push(['setting', 'Setting']);
  return L;
}
function draw() {
  const L = tabs();
  if (!L.some(x => x[0] === T)) T = L[0][0];
  $('root').innerHTML = '<div class="bar"><a class="back" href="staf.html" aria-label="Menu">‹</a><div><b>Marketing</b><small>' +
    esc(B.me.nama) + ' · ' + esc(B.me.role) + '</small></div></div>' +
    '<div class="tabs2">' + L.map(x => '<button class="' + (x[0] === T ? 'on' : '') + '" onclick="tab(\'' + x[0] + '\')">' + x[1] +
      (x[2] ? '<span class="n">' + x[2] + '</span>' : '') + '</button>').join('') + '</div>' +
    '<div class="view">' + V[T]() + '</div>';
  if (V[T].after) V[T].after();
}
async function tab(t) {
  T = t;
  if (['prestasi', 'planner', 'video'].indexOf(t) >= 0 && !PT) { try { PT = await api('getPortal', PM); } catch (e) { return; } }
  draw(); window.scrollTo(0, 0);
}
// Data portal (Prestasi & Planner): dimuat bila tab dibuka.
let PT = null, PM = '';
async function pact(action, ...args) { PT = await api(action, ...args); PM = PT.bulan; draw(); return PT; }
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
  try { B = await psApi('marketing', 'getBoot', []); draw(); }
  catch (e) { $('root').innerHTML = '<div class="view"><div class="empty">' + esc(e.message) + '<br><br><a class="lnk2" href="staf.html">← Menu</a></div></div>'; }
}
