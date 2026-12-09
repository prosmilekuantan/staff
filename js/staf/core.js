// PROSmile Staf: asas window staf — panggil server, tukar skrin, nav bawah, toast, gambar.
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const V = {};          // senarai skrin: V.nama = {tab, render(arg)}
let HOME = null;       // data skrin Utama (dari server)

async function api(action, ...args) {
  $('busy').classList.add('on');
  try { return await psApi('staf', action, args); }
  catch (e) { toast(e.message, true); throw e; }
  finally { $('busy').classList.remove('on'); }
}
function toast(msg, err) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 3200);
}

// ---------- Tukar skrin (ikut #hash supaya butang Back phone berfungsi) ----------
function go(name) { if (location.hash !== '#' + name) location.hash = name; else show(); }
function back() { history.length > 1 ? history.back() : go('utama'); }
let leaving = null;
async function show() {
  if (leaving) { try { leaving(); } catch (e) {} leaving = null; }
  const name = (location.hash || '#utama').slice(1).split('/')[0];
  const v = V[name] || V.utama;
  navDraw(v.tab || '');
  window.scrollTo(0, 0);
  try { await v.render(); } catch (e) { console.error(e); }
}
window.addEventListener('hashchange', show);

/** Kepala untuk skrin kecil: butang kembali + tajuk. */
function bar(title, sub) {
  return '<div class="bar"><button class="back" onclick="back()" aria-label="Kembali">‹</button><div><b>' + esc(title) + '</b>' +
    (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div>';
}
function page(html) { $('root').innerHTML = html; }

// ---------- Nav bawah ----------
const NAV = [
  ['utama', 'Utama', '<path d="M3 11l9-7 9 7v9H3z"/>'],
  ['roster', 'Roster', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
  ['updates', 'Updates', '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>'],
  ['saya', 'Saya', '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>']
];
function navDraw(tab) {
  const n = $('nav');
  n.style.display = tab ? 'grid' : 'none';
  n.innerHTML = NAV.map(x => '<button class="' + (x[0] === tab ? 'on' : '') + '" onclick="go(\'' + x[0] + '\')"><svg viewBox="0 0 24 24">' + x[2] + '</svg>' + x[1] +
    (x[0] === 'updates' && HOME && HOME.unread ? '<span class="dot">' + HOME.unread + '</span>' : '') + '</button>').join('');
}

// ---------- Tarikh ----------
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
function tarikh(ymd, hari) { const p = ymd.split('-'); return (hari ? hari + ', ' : '') + Number(p[2]) + ' ' + BULAN[Number(p[1]) - 1]; }
function jam(hm) { // "13:05" -> "1:05 petang"
  if (!hm) return '';
  const p = String(hm).split(':'), h = Number(p[0]);
  return ((h + 11) % 12 + 1) + ':' + p[1] + (h < 12 ? ' pagi' : h < 19 ? ' petang' : ' malam');
}

// ---------- Gambar: kecilkan sebelum hantar (jimat data & masa) ----------
function pickPhoto(inputId, boxId, cb) {
  $(inputId).onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.72);
      $(boxId).innerHTML = '<img src="' + url + '" alt="">Tukar gambar';
      cb(url); URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
}

async function loadHome() { HOME = await api('getHome'); return HOME; }
async function start() { try { await loadHome(); } catch (e) {} show(); }
