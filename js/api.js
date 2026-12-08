// PROSmile Staf: sambungan ke server (Apps Script) + sesi login.
// Sesi disimpan di phone ini (localStorage). Server tamatkan sesi selepas 6 jam tak guna.
const Sess = {
  get() { try { return JSON.parse(localStorage.getItem('psSess') || 'null'); } catch (e) { return null; } },
  set(s) { localStorage.setItem('psSess', JSON.stringify(s)); },
  clear() { localStorage.removeItem('psSess'); }
};

async function apiPost(body) {
  const r = await fetch(APP_CONFIG.CS_API, {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=utf-8'}, // teks biasa: elak semakan CORS
    body: JSON.stringify(body)
  });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || 'Ralat server');
  return d.data;
}

// Panggil fungsi CS. Sesi tamat → balik ke skrin login.
async function api(action, args) {
  const s = Sess.get();
  if (!s) { location.href = './'; throw new Error('Sila login'); }
  try { return await apiPost({action: action, args: args || [], sid: s.sid}); }
  catch (e) {
    if (String(e.message).indexOf('SESSION_EXPIRED') >= 0) { Sess.clear(); location.href = './'; }
    throw e;
  }
}
