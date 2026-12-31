// PROSmile Staf: sambungan ke server (Apps Script) + sesi login.
// Satu login Google = satu sesi untuk setiap modul (cs, stock). Disimpan di phone ini.
const Sess = {
  get() {
    try { const s = JSON.parse(localStorage.getItem('psSess') || 'null'); return s && s.sids ? s : null; }
    catch (e) { return null; }
  },
  set(s) { localStorage.setItem('psSess', JSON.stringify(s)); },
  clear() { localStorage.removeItem('psSess'); }
};

async function apiPost(mod, body) {
  if (psLatihOn()) return psLatihCall(mod, body);   // Mode latihan: semua dalam phone ni, tiada ke server sebenar
  const t0 = Date.now(); let ok = 0;
  try {
    const r = await fetch(APP_CONFIG.API[mod], {
      method: 'POST',
      headers: {'Content-Type': 'text/plain;charset=utf-8'}, // teks biasa: elak semakan CORS
      body: JSON.stringify(body)
    });
    const d = await r.json();
    if (!d.ok) throw new Error(d.error || 'Ralat server');
    ok = 1; return d.data;
  } finally { if (body.action !== 'lajuSimpan') lajuCatat(mod, body.action, Date.now() - t0, ok); }
}
/* ---------- Log kelajuan: setiap panggilan server direkod (modul, fungsi, saat) dan dihantar ke Pusat ---------- */
function lajuCatat(mod, fn, ms, ok) {
  try {
    const L = JSON.parse(localStorage.getItem('psLaju') || '[]'), ua = navigator.userAgent;
    L.push([new Date().toISOString(), mod, fn, ms, ok, /iPhone|iPad/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : 'PC', navigator.onLine === false ? 0 : 1]);
    localStorage.setItem('psLaju', JSON.stringify(L.slice(-300)));
  } catch (e) {}
}
let lajuHantarSedang = false;
async function lajuHantar() {
  const s = Sess.get(); if (lajuHantarSedang || !s || !s.sids.pusat || psLatihOn()) return;
  let L; try { L = JSON.parse(localStorage.getItem('psLaju') || '[]'); } catch (e) { L = []; } if (!L.length) return;
  lajuHantarSedang = true;
  try { await apiPost('pusat', {action: 'lajuSimpan', args: [L], sid: s.sids.pusat}); const B = JSON.parse(localStorage.getItem('psLaju') || '[]'); localStorage.setItem('psLaju', JSON.stringify(B.slice(L.length))); }
  catch (e) {} finally { lajuHantarSedang = false; }
}
if (typeof window !== 'undefined') { setTimeout(lajuHantar, 8000); setInterval(lajuHantar, 120000); document.addEventListener('visibilitychange', () => { if (document.hidden) lajuHantar(); }); }

// Panggil fungsi modul. Sesi tamat → balik ke skrin login.
async function psApi(mod, action, args) {
  const s = Sess.get();
  const sid = s && s.sids[mod];
  // V157: modul yang tak bersambung JANGAN lompat ke skrin login semasa sesi masih ada: skrin login hantar balik ke sini, jadi app berulang-alik tanpa henti.
  if (!sid) {
    if (!s || (mod === 'staf' && !s.sids.lab)) { Sess.clear(); location.href = './'; throw new Error('Sila login'); }
    if (mod === 'pusat' && s.sids.staf) psBarLogin();
    throw new Error('Sambungan ' + mod + ' terputus. Log masuk semula.');
  }
  try { return await apiPost(mod, {action: action, args: args || [], sid: sid}); }
  catch (e) {
    if (String(e.message).indexOf('SESSION_EXPIRED') >= 0) {
      // Sesi utama (staf / pusat) tamat → log masuk semula. Modul lain (cth. Ortho) tamat → jangan buang semua sesi / lompat ke Utama.
      if (mod === 'staf' || mod === 'pusat') { Sess.clear(); location.href = './'; }
      else { const z = Sess.get(); if (z && z.sids) { delete z.sids[mod]; Sess.set(z); } throw new Error('Sesi ' + mod + ' tamat. Log keluar dan log masuk semula.'); }
    }
    throw e;
  }
}

/** Log masuk semula, kemudian balik ke skrin yang sama. */
function psLoginSemula() { sessionStorage.setItem('psReturn', location.pathname.split('/').pop() + location.search + location.hash); Sess.clear(); location.href = './'; }
/** Jalur kuning bila server Pusat tak bersambung. Clock in guna server HR, jadi masih boleh dibuat. */
function psBarLogin() {
  if (!document.body || document.getElementById('psBarL')) return;
  const d = document.createElement('div'), b = document.createElement('button'), t = document.createElement('span'); d.id = 'psBarL';
  d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:9000;background:#fff7dc;border:1.5px solid #d4af37;border-radius:14px;padding:12px;display:flex;gap:10px;align-items:center;font:600 14px/1.35 system-ui,sans-serif;color:#111;box-shadow:0 6px 20px rgba(0,0,0,.15)';
  t.style.flex = '1'; t.textContent = 'Jadual dan chat tak bersambung. Clock in masih boleh.';
  b.textContent = 'Log masuk semula'; b.style.cssText = 'background:#111;color:#fff;border:0;border-radius:10px;padding:11px 12px;font:700 14px system-ui,sans-serif'; b.onclick = psLoginSemula;
  d.append(t, b); document.body.appendChild(d);
}

/** Sebab login modul gagal (disimpan masa login). Untuk dipapar kepada pengguna. */
function psSebabLogin(mod) {
  let m = ''; try { m = (JSON.parse(localStorage.getItem('psLoginErr') || '{}'))[mod] || ''; } catch (e) {}
  if (!m) return '';
  if (m.indexOf('NO_ACCESS') >= 0) return 'Email ' + m.split('NO_ACCESS:')[1] + ' tiada dalam senarai Staff ' + mod + ' (atau tak aktif).';
  if (/fetch|network|Load failed/i.test(m)) return 'Server ' + mod + ' tak dapat dihubungi (' + m + ').';
  return 'Server ' + mod + ': ' + m;
}

/** Sambung login modul yang belum siap masa login (cth. Quotation lambat). Token Google sah lebih kurang 1 jam, simpan dalam sessionStorage sahaja. */
async function lengkapLogin() {
  let L; try { L = JSON.parse(sessionStorage.getItem('psLoginLagi') || 'null'); } catch (e) {} if (!L || Date.now() - L.t > 50 * 60000) return sessionStorage.removeItem('psLoginLagi');
  sessionStorage.removeItem('psLoginLagi');
  const res = await Promise.all(L.m.map(m => apiPost(m, {action: 'login', idToken: L.c}).then(u => ({m, u}), e => ({m, e}))));
  const s = Sess.get(); if (!s) return; let salah = {}; try { salah = JSON.parse(localStorage.getItem('psLoginErr') || '{}'); } catch (e) {}
  res.forEach(r => { if (r.u) { s.sids[r.m] = r.u.sid; if (r.u.role) s.roles[r.m] = r.u.role; delete salah[r.m]; } else salah[r.m] = String(r.e.message || r.e).slice(0, 200); });
  Sess.set(s); localStorage.setItem('psLoginErr', JSON.stringify(salah)); localStorage.removeItem('psInfo');
  if (document.getElementById('psBarL') && s.sids.pusat) return location.reload();   // Pusat dah bersambung: muat semula skrin
  if (typeof PS !== 'undefined' && PS.draw) try { PS.draw(); } catch (e) {}
}
if (typeof window !== 'undefined' && !/index\.html$|\/$/.test(location.pathname)) setTimeout(lengkapLogin, 300);

/* ---------- Mode latihan ----------
 * Staf boleh cuba semua butang tanpa mengusik data sebenar. Server Pusat dijalankan dalam phone ni (js/latih/enjin.js) dengan data olok-olok.
 * Mula: Saya → Mode latihan. Keluar: butang kuning LATIHAN di bawah kiri → Keluar latihan.
 */
function psLatihOn() { try { return localStorage.getItem('psLatih') === '1'; } catch (e) { return false; } }
let psLatihMuat = null;
function psLatihEnjin() {
  if (window.LATIH) return Promise.resolve(window.LATIH);
  return psLatihMuat = psLatihMuat || new Promise((ok, no) => { const s = document.createElement('script'); s.src = (typeof PS !== 'undefined' && PS.root || '') + 'js/latih/enjin.js?v=5'; s.onload = () => ok(window.LATIH); s.onerror = () => { psLatihMuat = null; no(new Error('Mode latihan tak dapat dimuatkan. Cuba lagi bila ada internet.')); }; document.head.appendChild(s); });
}
async function psLatihCall(mod, body) {
  const L = await psLatihEnjin(); await new Promise(r => setTimeout(r, 120));
  if (!L.ada()) { localStorage.removeItem('psLatih'); location.reload(); throw new Error('Mode latihan tamat'); }
  return L.call(mod, body);
}
function psLatihBersih() { try { if (window.LAJU) LAJU.buang(); else [localStorage, sessionStorage].forEach(s => Object.keys(s).forEach(k => { if (k.indexOf('L|') === 0) s.removeItem(k); })); sessionStorage.removeItem('psNoti'); sessionStorage.removeItem('psPt'); } catch (e) {} }
/** Mula latihan. o = {nama, win, bahagian}. Owner boleh pilih latih sebagai window lain. */
async function psLatihMula(o) {
  const L = await psLatihEnjin(); psLatihBersih(); L.mula(o);
  if (o.lihat) localStorage.setItem('psWin', o.lihat);
  location.href = (window.PS && PS.base || '') + 'staf.html#utama'; setTimeout(() => location.reload(), 50);
}
async function psLatihKeluar() {
  const L = await psLatihEnjin().catch(() => null); if (L) L.keluar(); else { localStorage.removeItem('psLatih'); localStorage.removeItem('psLatihDB'); }
  localStorage.removeItem('psWin'); psLatihBersih(); location.href = (window.PS && PS.base || '') + 'staf.html#utama'; setTimeout(() => location.reload(), 50);
}
function psLatihBar() {
  if (!psLatihOn() || document.getElementById('psLatih')) return;
  const st = document.createElement('style');
  st.textContent = 'html.latih::after{content:"";position:fixed;inset:0;border:4px solid #f5b400;pointer-events:none;z-index:99998}#psLatih{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99999;font:700 13px system-ui,sans-serif}#psLatih>button{background:#f5b400;color:#111;border:0;border-radius:999px;padding:9px 14px;box-shadow:0 4px 14px rgba(0,0,0,.25)}#psLatih .m{display:none;position:absolute;bottom:44px;left:0;background:#fff;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:8px;width:250px}#psLatih.on .m{display:block}#psLatih .m b{display:block;padding:6px 8px 2px}#psLatih .m small{display:block;padding:0 8px 6px;color:#666;font-weight:400}#psLatih .m button{display:block;width:100%;text-align:left;background:none;border:0;padding:10px 8px;border-radius:8px;font:600 14px system-ui,sans-serif;color:#111}#psLatih .m button:hover{background:#f4f4f4}#psLatih .m .x{color:#b42318}';
  document.head.appendChild(st); document.documentElement.classList.add('latih');
  const d = document.createElement('div'); d.id = 'psLatih';
  d.innerHTML = '<div class="m"><b>Mode latihan</b><small>Data olok-olok dalam phone ni sahaja. Tiada apa masuk sistem sebenar.</small><button data-l="lulus">Simulasi: permohonan saya diluluskan</button><button data-l="semula">Mula semula (data asal)</button><button data-l="keluar" class="x">Keluar latihan</button></div><button data-l="buka">LATIHAN ▴</button>';
  d.onclick = async e => {
    const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.l;
    if (k === 'buka') { d.classList.toggle('on'); return; }
    d.classList.remove('on'); const L = await psLatihEnjin();
    if (k === 'lulus') { const n = L.simulasiLulus(); psLatihBersih(); alert(n ? n + ' permohonan diluluskan (latihan). Tengok Updates.' : 'Tiada permohonan anda yang menunggu.'); location.reload(); }
    if (k === 'semula' && confirm('Buang semua yang anda buat dalam latihan dan mula semula?')) { L.semula(); psLatihBersih(); location.reload(); }
    if (k === 'keluar' && confirm('Keluar mode latihan? Data latihan dibuang.')) psLatihKeluar();
  };
  document.body.appendChild(d);
}
if (typeof window !== 'undefined' && typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', psLatihBar); else psLatihBar(); }
