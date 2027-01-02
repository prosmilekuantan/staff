// PROSmile Staf: aliran skrin menu utama → login → (tawar kunci) → kunci → menu.
const $ = id => document.getElementById(id);
function show(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }

async function next() {
  const s = Sess.get();
  if (!s) return showLogin();
  if (!Lock.isOpen()) return show('scrLock');
  if (!Lock.has() && !localStorage.getItem('psLockAsked') && await Lock.supported()) return show('scrSetup');
  if (!window.PS_DIR && !sessionStorage.getItem('psReturn')) sessionStorage.setItem('psLihat', 'staf');   // dibuka dari ikon PROSmile Staf
  // Menu utama sekarang = window staf (staf.html). CS / Stock buka dari situ.
  let back = sessionStorage.getItem('psReturn') || window.PS_HOME || 'staf.html';   // V64: folder app → balik ke launcher app tu
  sessionStorage.removeItem('psReturn');
  if (back.indexOf('stock.html') === 0 && !s.sids.stock) back = 'staf.html';
  if (back.indexOf('cs.html') === 0 && !s.sids.cs) back = 'staf.html';
  if (back.indexOf('bayaran.html') === 0 && !s.sids.bayaran) back = 'staf.html';
  if (back.indexOf('marketing.html') === 0 && !s.sids.marketing) back = 'staf.html';
  if (back.indexOf('cogs.html') === 0 && !s.sids.cogs) back = 'staf.html';
  if (back.indexOf('quotation.html') === 0 && !s.sids.quotation) back = 'staf.html';
  if (!s.sids.staf && back.indexOf('apps.html') < 0) back = 'lab.html';   // akaun Lab sahaja (Dr klinik luar)
  if (/^(arahan|employee|gaji|adm|klinik|ledger|akaun)\.html/.test(back) && !s.sids.pusat) back = 'staf.html';
  // Skrin mula: apa app ni boleh buat (sekali sahaja setiap app)
  if (!localStorage.getItem('psKenal_' + (window.PS_DIR || 'staf')) && !localStorage.getItem('psQr') && String(s.role || '').toUpperCase() !== 'PC' && back.indexOf('app.html') !== 0 && back.indexOf('apps.html') < 0) { sessionStorage.setItem('psReturn', back); back = 'app.html#mula'; }
  location.replace(back);
}

// Senarai pendek di bawah butang login: menu app ni dan gunanya (ayat dalam js/app-info.js)
{ const a = APP_INFO[APP_KINI]; $('apaApp').innerHTML = '<h3>' + (a.en ? 'What this app does' : 'Apa app ni buat') + '</h3><dl>' + a.menu.map(m => '<div><dt>' + m[0] + '</dt><dd>' + m[1] + '</dd></div>').join('') + '</dl>'; }

// ---------- Login Google ----------
let gReady = false;
function showLogin() {
  show('scrLogin');
  if (gReady) return;
  if (!window.google || !google.accounts) { setTimeout(showLogin, 300); return; }
  google.accounts.id.initialize({client_id: APP_CONFIG.CLIENT_ID, callback: onGoogle, ux_mode: 'popup', auto_select: true});
  if (localStorage.getItem('psLoggedOut')) google.accounts.id.disableAutoSelect();
  google.accounts.id.renderButton($('gBtn'), {theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', width: 280});
  gReady = true;
}
async function onGoogle(resp) {
  $('loginMsg').style.color = '#555'; $('loginMsg').textContent = 'Menyemak…';
  // Login ke setiap modul serentak. Staf (HR) wajib; CS / Stock ikut akses dalam tab Staff modul itu.
  const mods = Object.keys(APP_CONFIG.API).filter(m => APP_CONFIG.API[m]), siap = {};
  // Tunggu HR (staf) dan Pusat sahaja. Modul lain diberi 1.5 saat lagi; yang belum siap disambung di belakang dalam staf.html (lengkapLogin).
  // V157: HR dan Pusat dicuba sekali lagi kalau server tersangkut (bukan sebab tiada akses).
  const masuk = m => apiPost(m, {action: 'login', idToken: resp.credential});
  const janji = mods.map(m => masuk(m).catch(e => { if (['staf', 'pusat'].indexOf(m) < 0 || /NO_ACCESS/.test(e.message)) throw e; return new Promise(ok => setTimeout(ok, 1200)).then(() => masuk(m)); }).then(u => (siap[m] = {m, u}), e => (siap[m] = {m, e})));
  await Promise.all(janji.filter((p, i) => ['staf', 'pusat'].indexOf(mods[i]) >= 0));
  await Promise.race([Promise.all(janji), new Promise(ok => setTimeout(ok, 1500))]);
  if ((/^bdl/.test(window.PS_DIR || '') || /^(pusat-)?lab\.html/.test(sessionStorage.getItem('psReturn') || '')) && mods.indexOf('lab') >= 0) await Promise.race([janji[mods.indexOf('lab')], new Promise(ok => setTimeout(ok, 20000))]);   // nak buka Lab: tunggu akses Lab siap
  const res = mods.filter(m => siap[m]).map(m => siap[m]), lagi = mods.filter(m => !siap[m] || (m === 'pusat' && siap[m].e && !/NO_ACCESS/.test(siap[m].e.message)));
  if (lagi.length) sessionStorage.setItem('psLoginLagi', JSON.stringify({c: resp.credential, m: lagi, t: Date.now()})); else sessionStorage.removeItem('psLoginLagi');
  let cs = res.find(r => r.m === 'staf');
  if (cs.e && /^bdl/.test(window.PS_DIR || '')) { const lb = res.find(r => r.m === 'lab' && r.u); if (lb) cs = lb; }   // app BDL Lab: Dr klinik luar masuk guna akaun Lab sahaja
  if (cs.e) {
    const m = String(cs.e.message);
    $('loginMsg').style.color = '#b42318';
    $('loginMsg').textContent = m.indexOf('NO_ACCESS') >= 0
      ? 'Akaun ' + m.split('NO_ACCESS:')[1] + (/^bdl/.test(window.PS_DIR || '') ? ' is not registered. Ask Bobby Dental Lab to add your Gmail (WhatsApp 011-2051 0944).' : ' belum didaftar. Minta Dr / Manager tambah email anda.')
      : 'Gagal login: ' + m;
    google.accounts.id.disableAutoSelect();
    return;
  }
  const sids = {}, roles = {};
  res.forEach(r => { if (r.u) { sids[r.m] = r.u.sid; if (r.u.role) roles[r.m] = r.u.role; } });
  const salah = {}; res.forEach(r => { if (r.e) salah[r.m] = String(r.e.message || r.e).slice(0, 200); });
  localStorage.setItem('psLoginErr', JSON.stringify(salah));   // sebab sebenar modul gagal login, dipapar dalam skrin modul tu
  localStorage.removeItem('psInfo'); localStorage.removeItem('psWin'); // sidebar ikut akses terbaru
  Sess.set({sids: sids, roles: roles, email: cs.u.email, name: cs.u.name, role: cs.u.role, picture: cs.u.picture || '', pusat: APP_CONFIG.API.pusat});
  localStorage.removeItem('psLoggedOut');
  localStorage.setItem('psOpenAt', Date.now()); // baru login: tak perlu kunci lagi
  $('loginMsg').textContent = '';
  next();
}

// ---------- Kunci cap jari ----------
$('setupYes').onclick = async () => {
  try { await Lock.setup(Sess.get().email); localStorage.setItem('psLockAsked', '1'); next(); }
  catch (e) { $('setupMsg').textContent = e.name === 'NotAllowedError' ? 'Dibatalkan. Cuba lagi atau tekan Nanti dulu.' : 'Tak dapat aktifkan: ' + e.message; }
};
$('setupNo').onclick = () => { localStorage.setItem('psLockAsked', '1'); next(); };
$('unlockBtn').onclick = async () => {
  $('lockMsg').textContent = '';
  try { await Lock.unlock(); next(); }
  catch (e) { $('lockMsg').textContent = e.name === 'NotAllowedError' ? 'Dibatalkan. Tekan Buka kunci untuk cuba lagi.' : e.message; }
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Sess.get() && $('scrLock').classList.contains('on') && Lock.isOpen()) next(); });   // dah dibuka dalam tab lain
function onRelock() { show('scrLock'); $('lockMsg').textContent = 'Dikunci kerana app ditinggalkan. Tukar masa di Setting app.'; }

// ---------- Install + mula ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register((window.PS_DIR ? '../' : '') + 'sw.js');
let ev; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; $('install').style.display = 'block'; });
$('install').onclick = () => { if (ev) { ev.prompt(); ev = null; $('install').style.display = 'none'; } };
next();
