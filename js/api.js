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
  const s = Sess.get(); if (lajuHantarSedang || !s || !s.sids.pusat) return;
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
  if (!sid) { location.href = './'; throw new Error('Sila login'); }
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
  if (typeof PS !== 'undefined' && PS.draw) try { PS.draw(); } catch (e) {}
}
if (typeof window !== 'undefined' && !/index\.html$|\/$/.test(location.pathname)) setTimeout(lengkapLogin, 300);
