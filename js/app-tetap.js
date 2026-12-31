// app.html#mula = skrin mula (sekali setiap app) · app.html = Setting app: kunci, noti, apa app ni buat.
(function () {
  const A = APP_INFO[APP_KINI], EN = !!A.en, t = (bm, en) => EN ? en : bm, $ = document.getElementById('at'), E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const akar = window.PS_DIR ? '../' : '', info = (() => { try { return JSON.parse(localStorage.getItem('psInfo') || '{}') || {}; } catch (e) { return {}; } })(), s = Sess.get(), owner = !!s && (/owner/i.test(String((info.me || {}).peranan || s.role || '')) || (s.roles || {}).lab === 'owner');
  document.title = A.n; document.documentElement.lang = EN ? 'en' : 'ms';
  const LL = '<ul>' + A.buat.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>' + (A.lain ? '<p class="l">' + E(A.lain) + '</p>' : '');
  if (location.hash === '#mula') {
    $.innerHTML = '<main class="at-m"><div class="i"><img src="' + akar + A.ik + '" alt=""><h1>' + E(A.n) + '</h1><p>' + E(A.siapa) + '</p><h2>' + t('Apa yang anda boleh buat di sini', 'What you can do here') + '</h2>' + LL + '</div><div><button class="at-b">' + t('Mula guna', 'Start') + '</button></div></main>';
    $.querySelector('button').onclick = () => { try { localStorage.setItem('psKenal_' + APP_KINI, '1'); } catch (e) {} const b = sessionStorage.getItem('psReturn') || A.url; sessionStorage.removeItem('psReturn'); location.replace(b.indexOf('app.html') === 0 ? A.url : b); };
    return;
  }
  if (!s) return;
  let N = null, sub = null, ralat = '', sibuk = false, adaKunci = false;
  const klinik = ['chat', 'cuti', 'gaji', 'am', 'lulus'], J = A.noti.filter(k => owner || (A.owner || []).indexOf(k) < 0), perluKlinik = J.some(k => klinik.indexOf(k) >= 0);
  const boleh = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, iOS = /iPhone|iPad/.test(navigator.userAgent), latih = (typeof psLatihOn === 'function' && psLatihOn()) || localStorage.getItem('psLabLatih') === '1';
  function kadNoti() {
    if (!J.length) return '';
    let isi = '', baris = J.map(k => { const on = !!(N && N.j[k]); return '<label class="at-r"><span><b>' + E(NOTI_N[k][0]) + '</b><small>' + E(NOTI_N[k][1]) + '</small></span><input type="checkbox" role="switch" data-n="' + k + '"' + (on ? ' checked' : '') + (sibuk ? ' disabled' : '') + '></label>'; }).join('');
    const nota = (x, r) => '<div class="at-n' + (r ? ' r' : '') + '">' + x + '</div>';
    if (latih) isi = nota(t('Noti tak dihantar dalam Mode latihan.', 'Notifications are off in Practice mode.'));
    else if (!boleh) isi = nota(iOS ? t('iPhone: install app ke Home Screen dahulu, kemudian buka Setting ni dari app tu.', 'iPhone: add the app to your Home Screen first, then open Settings from there.') : t('Browser ni tak menyokong noti. Guna Chrome.', 'This browser does not support notifications. Use Chrome.'));
    else if (!N && !ralat) isi = nota(t('Memuatkan…', 'Loading…'));
    else if (N && N.tutup) isi = nota(E(N.tutup)) + (N.sambung ? '<button class="at-t" data-s>Sambung noti klinik</button>' : '');
    else if (N) isi = baris + (J.some(k => N.j[k]) ? '<button class="at-t" data-u' + (sibuk ? ' disabled' : '') + '>' + t('Hantar noti ujian', 'Send a test notification') + '</button>' : '');
    return '<section class="at-k"><h2>' + t('Notification', 'Notifications') + '</h2><p>' + t('Pilih apa yang anda nak tahu. Yang lain senyap.', 'Choose what you want to hear about. The rest stays quiet.') + '</p>' + isi + (ralat ? nota(E(ralat), 1) : '') + '</section>';
  }
  function lukis() {
    const L = Lock.has(), m = Lock.minit();
    $.innerHTML = '<header class="at-h"><button aria-label="' + t('Balik', 'Back') + '">‹</button><div><b>' + t('Setting app', 'Settings') + '</b><span>' + E(A.n) + '</span></div></header><main class="at-v">' +
      '<section class="at-k"><h2>' + t('Kunci app', 'App lock') + '</h2><p>' + t('Setting ni untuk phone ni sahaja.', 'This applies to this phone only.') + '</p>' + (adaKunci || L ? '<label class="at-r"><span><b>' + t('Cap jari / Face ID', 'Fingerprint / Face ID') + '</b><small>' + (L ? t('App minta cap jari bila dibuka', 'The app asks for it when you open it') : t('App terus terbuka tanpa kunci', 'The app opens without a lock')) + '</small></span><input type="checkbox" role="switch" data-l' + (L ? ' checked' : '') + '></label>' +
        (L ? '<label class="at-r"><span><b>' + t('Kunci semula selepas', 'Lock again after') + '</b><small>' + t('Bila app ditinggalkan', 'When you leave the app') + '</small></span><select data-m>' + [[1, t('1 minit', '1 minute')], [15, t('15 minit', '15 minutes')], [60, t('1 jam', '1 hour')]].map(x => '<option value="' + x[0] + '"' + (x[0] === m ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' : '') : '<div class="at-n">' + t('Phone atau laptop ni tiada cap jari / Face ID yang boleh digunakan.', 'This device has no fingerprint or Face ID that can be used.') + '</div>') + '</section>' +
      kadNoti() + '<section class="at-k"><h2>' + t('Apa app ni boleh buat', 'What this app does') + '</h2><p>' + E(A.siapa) + '</p>' + LL + '</section></main>';
    $.querySelector('.at-h button').onclick = () => { if (history.length > 1 && document.referrer.indexOf(location.origin) === 0) history.back(); else location.replace(A.url); };
    const l = $.querySelector('[data-l]'); if (l) l.onchange = async () => {
      try { if (l.checked) { await Lock.setup(s.email); localStorage.setItem('psLockAsked', '1'); } else { await Lock.unlock(); Lock.remove(); sessionStorage.setItem('psOpenAt', Date.now()); } } catch (e) {}   // buang kunci pun perlu cap jari
      lukis();
    };
    const m2 = $.querySelector('[data-m]'); if (m2) m2.onchange = () => { localStorage.setItem('psLockMin', m2.value); };
    $.querySelectorAll('[data-n]').forEach(x => { x.onchange = () => tukar(x.dataset.n, x.checked); });
    const u = $.querySelector('[data-u]'); if (u) u.onclick = async () => { u.disabled = true; u.textContent = t('Menghantar…', 'Sending…'); ralat = ''; try { await psApi('lab', 'notiUji', [sub.endpoint, APP_KINI]); u.textContent = t('Dihantar. Tengok skrin phone.', 'Sent. Look at your screen.'); } catch (e) { ralat = e.message; lukis(); } };
    const q = $.querySelector('[data-s]'); if (q) q.onclick = async () => { q.disabled = true; q.textContent = 'Menyambung…'; ralat = ''; try { const k = await psApi('lab', 'notiSambung', []); await psApi('pusat', 'notiSambungKlinik', [APP_CONFIG.API.lab, k.kunci]); N = null; await muat(); } catch (e) { ralat = /Fungsi tiada|tiada/i.test(e.message) ? 'Server PROSmile Pusat belum ada fail NotiKlinik. Paste dan deploy di laptop dahulu.' : e.message; } lukis(); };
  }
  async function daftar() {
    const reg = await navigator.serviceWorker.ready, b = N.kunci.replace(/-/g, '+').replace(/_/g, '/'), k = Uint8Array.from(atob(b + '==='.slice((b.length + 3) % 4)), c => c.charCodeAt(0));
    let x = await reg.pushManager.getSubscription(); const lama = x && x.options && x.options.applicationServerKey;
    if (lama && String(new Uint8Array(lama)) !== String(k)) { await x.unsubscribe(); x = null; }
    return x || reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: k});
  }
  async function tukar(k, on) {
    sibuk = true; ralat = '';
    try {
      if (on && Notification.permission !== 'granted') { const p = await Notification.requestPermission(); if (p !== 'granted') throw new Error(p === 'denied' ? t('Noti disekat oleh phone. Buka Setting phone › Apps › ' + A.n + ' › Notifications, hidupkan, kemudian cuba lagi.', 'Notifications are blocked. Open phone Settings › Apps › ' + A.n + ' › Notifications, allow them, then try again.') : t('Tekan Allow bila phone tanya, supaya noti boleh masuk.', 'Tap Allow when your phone asks.')); }
      lukis(); sub = sub || await daftar(); const j = Object.assign({}, N.j); if (on) j[k] = APP_KINI; else delete j[k];
      N.j = (await psApi('lab', 'notiSimpan', [sub.toJSON(), j, iOS ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'Laptop'])).j;
    } catch (e) { ralat = e.message; }
    sibuk = false; lukis();
  }
  async function muat() {
    if (!J.length || latih || !boleh) return;
    if (!s.sids.lab) { N = {j: {}, tutup: t('Log keluar dan log masuk sekali, kemudian buka Setting ni semula untuk hidupkan noti.', 'Log out and log in once, then open Settings again to turn on notifications.')}; return; }
    try {
      const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((ok, no) => setTimeout(() => no(new Error(t('App belum siap. Tutup dan buka semula.', 'The app is not ready. Close it and open it again.'))), 8000))]); sub = await reg.pushManager.getSubscription();
      const K = perluKlinik ? psApi('pusat', 'notiStatusKlinik', []).then(x => x.sambung, () => false) : Promise.resolve(true); N = await psApi('lab', 'notiMuat', [sub ? sub.endpoint : '']);
      if (!(await K)) N = {j: {}, tutup: owner && APP_KINI === 'owner' ? 'Noti klinik belum disambung. Tekan sekali untuk hidupkan bagi semua staf dan Dr.' : 'Noti belum dibuka oleh klinik. Pilihan akan muncul di sini bila siap.', sambung: owner && APP_KINI === 'owner'};
    } catch (e) { if (/Fungsi tiada/i.test(e.message)) N = {j: {}, tutup: t('Noti belum dibuka lagi. Pilihan akan muncul di sini bila siap.', 'Notifications are not open yet. The choices will appear here when they are ready.')}; else ralat = e.message; }
  }
  if (boleh) navigator.serviceWorker.register(akar + 'sw.js').catch(() => {});
  lukis(); Lock.supported().then(x => { adaKunci = x; lukis(); }); muat().then(lukis);
})();
