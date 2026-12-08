// PROSmile Staf: aliran skrin menu utama → login → (tawar kunci) → kunci → menu.
const $ = id => document.getElementById(id);
function show(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }

async function next() {
  const s = Sess.get();
  if (!s) return showLogin();
  if (!Lock.isOpen()) return show('scrLock');
  if (!Lock.has() && !localStorage.getItem('psLockAsked') && await Lock.supported()) return show('scrSetup');
  const back = sessionStorage.getItem('psReturn');
  if (back) { sessionStorage.removeItem('psReturn'); location.href = back; return; }
  showHome(s);
}

// ---------- Login Google ----------
let gReady = false;
function showLogin() {
  show('scrLogin');
  if (gReady) return;
  if (!window.google || !google.accounts) { setTimeout(showLogin, 300); return; }
  google.accounts.id.initialize({client_id: APP_CONFIG.CLIENT_ID, callback: onGoogle, ux_mode: 'popup', auto_select: true});
  google.accounts.id.renderButton($('gBtn'), {theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', width: 280});
  gReady = true;
}
async function onGoogle(resp) {
  $('loginMsg').style.color = '#555'; $('loginMsg').textContent = 'Menyemak…';
  try {
    const u = await apiPost({action: 'login', idToken: resp.credential});
    Sess.set({sid: u.sid, email: u.email, name: u.name, role: u.role});
    sessionStorage.setItem('psOpenAt', Date.now()); // baru login: tak perlu kunci lagi
    $('loginMsg').textContent = '';
    next();
  } catch (e) {
    const m = String(e.message);
    $('loginMsg').style.color = '#b42318';
    $('loginMsg').textContent = m.indexOf('NO_ACCESS') >= 0
      ? 'Akaun ' + m.split('NO_ACCESS:')[1] + ' belum didaftar. Minta Dr / Manager tambah email anda.'
      : 'Gagal login: ' + m;
    google.accounts.id.disableAutoSelect();
  }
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
function onRelock() { show('scrLock'); $('lockMsg').textContent = 'Dikunci selepas 1 minit tidak digunakan.'; }

// ---------- Menu utama ----------
function showHome(s) {
  $('who').innerHTML = '<b></b><br><small></small>';
  $('who').querySelector('b').textContent = s.name;
  $('who').querySelector('small').textContent = s.role + ' · ' + s.email;
  $('stockLink').href = APP_CONFIG.STOCK_URL;
  $('lockToggle').textContent = Lock.has() ? 'Buang kunci cap jari' : 'Aktifkan cap jari';
  show('scrHome');
}
$('lockToggle').onclick = async () => {
  if (Lock.has()) { if (confirm('Buang kunci cap jari di phone ini?')) { Lock.remove(); sessionStorage.setItem('psOpenAt', Date.now()); showHome(Sess.get()); } }
  else { localStorage.removeItem('psLockAsked'); next(); }
};
$('logout').onclick = async () => {
  const s = Sess.get();
  try { if (s) await apiPost({action: 'logout', sid: s.sid}); } catch (e) {}
  Sess.clear();
  if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
  showLogin();
};

// ---------- Install + mula ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
let ev; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; $('install').style.display = 'block'; });
$('install').onclick = () => { if (ev) { ev.prompt(); ev = null; $('install').style.display = 'none'; } };
next();
