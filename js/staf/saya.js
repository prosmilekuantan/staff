// PROSmile Staf: Roster & Saya — buat masa ini: profil, kunci cap jari, log keluar.
// Fasa 2 (Roster, cuti, MC) dan Fasa 3 (payslip, gaji, claim) akan masuk di sini.
const soon = items => '<div class="card"><h3>Akan datang<span class="chip">Fasa seterusnya</span></h3>' +
  items.map(x => '<div class="muted">• ' + x + '</div>').join('') + '</div>';

V.roster = {tab: 'roster', async render() {
  page('<div class="bar"><div style="padding-left:8px"><b>Roster</b><small>Siapa kerja · cuti · tukar off day</small></div></div><div class="view">' +
    soon(['Roster mingguan (Bekerja / Tak bekerja)', 'Mohon cuti (Annual / Unpaid / Ihsan) & upload MC', 'Tukar off day suka sama suka', 'Claim RL (cuti umum jatuh off day)', 'Kalendar klinik']) + '</div>');
}};

V.saya = {tab: 'saya', async render() {
  const h = HOME || await loadHome(), s = Sess.get();
  page('<div class="bar"><div style="padding-left:8px"><b>Saya</b><small>' + esc(s.email) + '</small></div></div><div class="view">' +
    '<div class="card"><div class="row"><b style="font-size:18px;flex:1">' + esc(h.me.nama) + '</b><span class="chip dark">' + esc(h.me.peranan) + '</span></div>' +
    '<div class="muted">' + esc(h.me.bahagian || '—') + (h.me.pic ? ' · PIC' : '') + '</div></div>' +
    soon(['Baki cuti (AL / MC) + progress bar', 'Payslip & gaji saya', 'Medical claim', 'Pendahuluan gaji, OT', 'Dokumen rasmi, T&C, profil']) +
    '<button class="btn ghost" id="lockBtn" onclick="lockToggle()">' + (Lock.has() ? 'Buang kunci cap jari' : 'Aktifkan cap jari') + '</button>' +
    '<button class="btn ghost" onclick="logout()">Log keluar</button></div>');
}};

async function lockToggle() {
  if (Lock.has()) { if (confirm('Buang kunci cap jari di phone ini?')) { Lock.remove(); sessionStorage.setItem('psOpenAt', Date.now()); show(); } }
  else { localStorage.removeItem('psLockAsked'); sessionStorage.setItem('psReturn', 'staf.html#saya'); location.href = './'; }
}
async function logout() {
  if (!confirm('Log keluar dari app?')) return;
  const s = Sess.get();
  if (s) await Promise.all(Object.keys(s.sids).map(m => apiPost(m, {action: 'logout', sid: s.sids[m]}).catch(() => {})));
  Sess.clear(); localStorage.setItem('psLoggedOut', '1'); location.replace('./');
}
