// PROSmile: siapa yang login, window mana, dan peranan dia dalam setiap modul (disimpan dalam phone, dikemas kini sendiri).
PS.info = function () {
  const s = Sess.get() || {sids: {}}; let i = null;
  try { i = JSON.parse(localStorage.getItem('psInfo') || 'null'); } catch (e) {}
  if (!i || i.email !== s.email) i = {email: s.email, me: {}, role: Object.assign({}, s.roles), stock: {}, at: {}};
  return i;
};
PS.save = function (fn) { const i = PS.info(); fn(i); localStorage.setItem('psInfo', JSON.stringify(i)); return i; };

/** Window sebenar: ikut Employee (pusat) → kalau belum ada, ikut peranan dalam HR & modul. */
PS.real = function () {
  const s = Sess.get() || {}, i = PS.info(), up = v => String(v || '').toUpperCase(), hr = up(i.me.peranan || s.role);
  if (hr === 'PC') return 'pc';
  if (i.win) return i.win;
  if (hr === 'OWNER') return 'owner';
  if (hr === 'DR' || hr === 'DOKTOR') return 'dr';
  if (hr === 'MANAGER' || Object.keys(i.role).some(k => up(i.role[k]) === 'MANAGER')) return 'manager';
  return 'staf';
};
/** Window yang sedang dilihat. Owner boleh tukar; orang lain tetap. */
PS.win = function () {
  const r = PS.real(), v = localStorage.getItem('psWin');
  // Satu app, satu window: app Dr sentiasa Dr, app Owner sentiasa Owner. Tak ikut app lain dalam phone yang sama.
  if (r === 'owner' && !window.PS_DIR && PS.page === 'staf' && sessionStorage.getItem('psLihat') === 'staf') return 'staf';   // V181: app PROSmile Staf sentiasa rupa Staf, walaupun owner yang buka
  if (r === 'owner' && /^(admin|akaun)$/.test(window.PS_DIR || '') && /^(adm|akaun|gaji)$/.test(PS.page)) return 'owner';   // V201: dalam Pusat Admin / Accounting, owner kekal kuasa owner (menu bawah tetap menu pusat: phone.js)
  if (r === 'owner' && !(typeof psLatihOn === 'function' && psLatihOn())) return {dr: 'dr', bdldr: 'dr', admin: 'manager', akaun: 'manager'}[window.PS_DIR] || 'owner';
  if (r === 'manager' && (window.PS_DIR === 'admin' || window.PS_DIR === 'akaun')) return 'manager';
  if (r === 'manager' && v === 'staf') return 'staf';   // V62: PROSmile Admin · Ruby tukar ke window Staff sendiri
  return r === 'owner' && ['manager', 'dr', 'staf'].indexOf(v) >= 0 ? v : r;
};
/** PC klinik yang didaftar untuk papar QR clock in (sekali sahaja, guna akaun klinik). */
PS.qr = () => !!localStorage.getItem('psQr');
PS.setWin = function (w) { localStorage.setItem('psWin', w); location.href = PS.base + 'staf.html#utama'; if (PS.page === 'staf') location.reload(); };

/** Simpan data Utama (HR) untuk sidebar. */
PS.setHome = function (h) {
  PS.save(i => { i.me = {nama: h.me.nama, peranan: h.me.peranan, bahagian: h.me.bahagian || '', pic: !!h.me.pic, lab: !!h.me.lab, unread: h.unread || 0}; i.labUrl = h.labUrl || ''; });
  PS.draw();
};
PS.setRole = function (mod, role, more) {
  const a = JSON.stringify(PS.info());
  PS.save(i => { i.role[mod] = role; i.at[mod] = Date.now(); if (more) more(i); });
  if (JSON.stringify(PS.info()).replace(/"at":\{[^}]*\}/, '') !== a.replace(/"at":\{[^}]*\}/, '')) PS.draw();
};
PS.setStock = b => PS.setRole('stock', b.me.role, i => { const p = b.perms || {}; i.stock = {buy: !!(p.viewBuy || p.checkout || p.receive), bought: !!p.checkout, rcv: !!(p.receive || p.checkout), set: !!p.editItem}; });

/** Peranan modul yang belum diketahui / dah 12 jam → tanya server di belakang tabir. */
PS.learn = function () {
  const s = Sess.get(); if (!s) return;
  const i = PS.info(), lama = m => s.sids[m] && Date.now() - (i.at[m] || 0) > 12 * 36e5, ask = (m, a) => apiPost(m, {action: a, args: [], sid: s.sids[m]});
  if (lama('stock') && PS.page !== 'stock') LAJU.ambil('stock', 'getBoot', [], 6e5).then(PS.setStock).catch(() => {});   // V47: kongsi cache dengan prefetch (elak panggilan berganda)
  if (lama('marketing') && PS.page !== 'marketing' && (PS.win() === 'owner' || PS.win() === 'manager')) ask('marketing', 'getBoot').then(b => PS.setRole('marketing', b.me.role)).catch(() => {});
};
PS.logout = async function () {
  if (!confirm('Log keluar dari app?')) return;
  const s = Sess.get();
  try {   // phone ni berhenti terima noti untuk orang yang log keluar
    const r = s && s.sids.lab && 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(), n = r && r.pushManager && await r.pushManager.getSubscription();
    if (n) { await Promise.race([apiPost('lab', {action: 'notiSimpan', args: [n.toJSON(), {}, ''], sid: s.sids.lab}), new Promise(ok => setTimeout(ok, 4000))]).catch(() => {}); await n.unsubscribe(); }
  } catch (e) {}
  if (s) await Promise.all(Object.keys(s.sids).map(m => apiPost(m, {action: 'logout', sid: s.sids[m]}).catch(() => {})));
  Sess.clear(); ['psInfo', 'psWin', 'psNoti', 'psLatih', 'psLatihDB', 'psOpenAt'].forEach(k => localStorage.removeItem(k));
  sessionStorage.removeItem('psPt'); sessionStorage.removeItem('psNoti');
  localStorage.setItem('psLoggedOut', '1'); location.replace(PS.base || './');
};
