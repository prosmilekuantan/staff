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

// ---------- Sidebar: skrin mana = menu mana (isi menu dalam js/shell/menu.js) ----------
const MENU_OF = {dokumen: ['utama', ''], rhari: ['utama', ''], rchat: ['chat', ''], rcuti: ['roster', ''], rsaya: ['saya', ''], chat: ['chat', ''], latih: ['latih', ''], failsaya: ['saya', 'Fail saya'], letak: ['saya', ''], ortho: ['ortho', ''], surat: ['employee', 'Surat & T&C'], suratsaya: ['suratsaya', ''], aktiviti: ['aktiviti', ''], arahanstaf: ['arahanstaf', ''], resit: ['resit', ''], invoice: ['resit', 'Invoice maker'], petty: ['resit', 'Petty cash'], claim: ['resit', 'Resit'], beli: ['pending', ''], hutang: ['resit', 'Resit'], planner: ['roster', ''], lagi: ['utama', ''], pending: ['pending', ''], hadir: ['roster', 'Kehadiran'], roster: ['roster', 'Jadual minggu'], kalendar: ['roster', 'Kalendar klinik'], susun: ['roster', 'Susun tugas harian'], tukar: ['roster', 'Tukar RD'],
  cuti: ['roster', 'Mohon cuti / MC'], gerak: ['roster', 'Pergerakan'], corak: ['roster', 'Susun roster'], rl: ['roster', 'Claim RL'], updates: ['updates', ''], saya: ['saya', 'Profil'], gaji: ['saya', 'Gaji & payslip'], mohon: ['saya', 'Advance & claim'], soon: ['', '']};
function navAt() {
  const p = (location.hash || '#utama').slice(1).split('/'), at = MENU_OF[p[0]] || ['utama', ''];
  if (p[0] === 'soon') { const n = decodeURIComponent(p[1] || ''); const k = SOON_OF[n] || ''; return [k, ['cs', 'ortho', 'roster', 'employee', 'bayaran'].indexOf(k) >= 0 ? n : '']; }
  return at;
}
const SOON_OF = {'Pending': 'pending', 'Surat & T&C': 'employee', 'Braces': 'ortho', 'Aligner': 'ortho', 'Meeting & poll': 'meeting', 'Kerosakan': 'rosak', 'Gaji Staf': 'gaji', 'Director fee': 'bayaran', 'Laporan': 'laporan', 'Mode latihan': 'latih', 'Lesen & APC': 'lesen', 'Ledger': 'ledger', 'Setting': 'setting', 'Employee': 'employee', 'Kelulusan cuti': 'roster', 'Mohon cuti': 'roster', 'Cari pengganti': 'roster',
  'APC & CPD': 'saya', 'Bincang kes': 'kes', 'Quotation': 'quotation', 'Arahan ke CS': 'arahan', 'Arahan Dr': 'cs', 'Log patient': 'cs'};
function navDraw() { PS.draw(); }
V.soon = {render() {
  const n = decodeURIComponent((location.hash.split('/')[1]) || '');
  page('<div class="view"><div class="card" style="padding:18px"><h1 class="h1">' + esc(n) + '</h1><div class="muted" style="font-size:15px;line-height:1.5">Bahagian ni belum siap. Bila dah siap, ia keluar di sini sendiri, tak perlu install semula.</div></div></div>');
}};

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

async function loadHome() { HOME = await api('getHome'); PS.setHome(HOME); return HOME; }
LAJU.segar = (m, a, d) => {
  const di = (location.hash || '#utama').slice(1).split('/')[0];
  if (a === 'getHome') { HOME = d; PS.setHome(d); if (!V[di] || di === 'utama') V.utama.render(); }
  else if (a === 'pending') { PD.srv = d; pdKira(); if (di === 'pending') pdLukis(); else if ($('pdBox')) $('pdBox').innerHTML = pdKadUtama(); }
  else if (a === 'listTodo') { if (di === 'utama' && $('tdBox')) tdShow(d); else if (di === 'todo') show(); }
  else if ({getRoster: ['roster', 'tukar', 'rl'], getCuti: ['cuti', 'rl'], kehadiran: ['hadir'], gajiSaya: ['gaji', 'mohon']}[a] && ({getRoster: ['roster', 'tukar', 'rl'], getCuti: ['cuti', 'rl'], kehadiran: ['hadir'], gajiSaya: ['gaji', 'mohon']}[a].indexOf(di) >= 0)) V[di].render();
};
async function start() { try { await loadHome(); } catch (e) {} show(); }
