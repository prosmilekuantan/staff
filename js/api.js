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
  const r = await fetch(APP_CONFIG.API[mod], {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=utf-8'}, // teks biasa: elak semakan CORS
    body: JSON.stringify(body)
  });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || 'Ralat server');
  return d.data;
}

// Panggil fungsi modul. Sesi tamat → balik ke skrin login.
async function psApi(mod, action, args) {
  const s = Sess.get();
  const sid = s && s.sids[mod];
  if (!sid) { location.href = './'; throw new Error('Sila login'); }
  try { return await apiPost(mod, {action: action, args: args || [], sid: sid}); }
  catch (e) {
    if (String(e.message).indexOf('SESSION_EXPIRED') >= 0) { Sess.clear(); location.href = './'; }
    throw e;
  }
}
