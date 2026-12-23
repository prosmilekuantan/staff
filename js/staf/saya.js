// PROSmile Staf: Saya — profil, baki cuti (AL / MC + tahap seterusnya), kunci cap jari, log keluar.
// Fasa 3 (payslip, gaji, claim, dokumen) akan masuk di sini.
const soon = items => '<div class="card"><h3>Akan datang<span class="chip">Fasa seterusnya</span></h3>' +
  items.map(x => '<div class="muted">• ' + x + '</div>').join('') + '</div>';

V.saya = {tab: 'saya', async render() {
  const h = HOME || await loadHome(), s = Sess.get();
  page('<div class="bar"><div style="padding-left:8px"><b>Saya</b><small>' + esc(s.email) + '</small></div></div><div class="view">' +
    '<div class="card"><div class="row"><b style="font-size:18px;flex:1">' + esc(h.me.nama) + '</b><span class="chip dark">' + esc(h.me.peranan) + '</span></div>' +
    '<div class="muted">' + esc(h.me.bahagian || '—') + (h.me.pic ? ' · PIC' : '') + '</div></div>' +
    (h.me.peranan === 'Staf' ? '<div id="leave"></div>' : '') +
    (APP_CONFIG.API.pusat && h.me.peranan === 'Staf' ? '<div class="g2"><a class="btn ghost" style="text-align:center" href="#gaji">Gaji & payslip</a><a class="btn ghost" style="text-align:center" href="#mohon">Advance & claim</a></div>' : '') +
    (APP_CONFIG.API.pusat && h.me.peranan !== 'Doktor' ? '<a class="btn ghost" style="text-align:center" href="#failsaya">📁 Fail saya (kontak kecemasan, aset, sejarah)</a>' : '') +
    '<button class="btn ghost" id="lockBtn" onclick="lockToggle()">' + (Lock.has() ? 'Buang kunci cap jari' : 'Aktifkan cap jari') + '</button>' +
    '<button class="btn ghost" onclick="logout()">Log keluar</button></div>');
  if (h.me.peranan === 'Staf') leaveCard();
}};

/** Baki cuti + bar kemajuan ke tahap kuota seterusnya (ikut tempoh khidmat). */
async function leaveCard() {
  const c = await api('getCuti'), q = c.q, u = c.used, box = $('leave');
  if (!box) return;
  const barr = (used, max) => '<div style="height:10px;background:#ededef;border-radius:9px;overflow:hidden"><i style="display:block;height:100%;width:' + Math.min(100, used / Math.max(1, max) * 100) + '%;background:#d4af37"></i></div>';
  let tier = 'Isi "Tarikh mula" dalam tab Staf untuk kira tahap kuota.';
  if (q.tierNext) {
    const left = Math.ceil((new Date(q.tierNext) - new Date(c.today)) / 864e5);
    tier = 'AL naik ke <b>' + q.alNext + ' hari</b> & MC ke <b>' + q.mcNext + ' hari</b> dalam <b>' + left + ' hari</b> (' + dm(q.tierNext) + '/' + q.tierNext.slice(0, 4) + ')';
  } else if (q.start) tier = 'Anda dah di tahap kuota tertinggi.';
  box.innerHTML = '<div class="card"><h3>Cuti ' + c.today.slice(0, 4) + '<button class="lnk" style="margin-left:auto" onclick="go(\'cuti\')">Mohon ›</button></h3>' +
    '<div class="row"><span class="small" style="flex:1">AL dipakai ' + u.al + ' / ' + q.al + ' (EL ' + u.el + ')</span><b>Baki ' + (q.al - u.al) + '</b></div>' + barr(u.al, q.al) +
    '<div class="row"><span class="small" style="flex:1">MC dipakai ' + u.mc + ' / ' + q.mc + '</span><b>Baki ' + (q.mc - u.mc) + '</b></div>' + barr(u.mc, q.mc) +
    '<div class="small">' + tier + '</div></div>';
}

async function lockToggle() {
  if (Lock.has()) { if (confirm('Buang kunci cap jari di phone ini?')) { Lock.remove(); sessionStorage.setItem('psOpenAt', Date.now()); show(); } }
  else { localStorage.removeItem('psLockAsked'); sessionStorage.setItem('psReturn', 'staf.html#saya'); location.href = './'; }
}
function logout() { PS.logout(); }
