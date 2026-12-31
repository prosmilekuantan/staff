// PROSmile Staf: skrin Utama — clock in, tugas hari ni, to-do, serah tugas. Modul lain semua dalam sidebar.
// Owner / Manager / Dr: kad tambahan dalam js/staf/utama-mgr.js
V.utama = {tab: 'utama', async render() {
  const h = HOME || await loadHome(), s = Sess.get(), me = h.me, w = PS.win();
  if (me.peranan === 'PC') return pcSkrin();   // akaun klinik: daftar PC ni untuk QR
  const ava = s.picture ? '<img class="ava" src="' + esc(s.picture) + '" alt="" referrerpolicy="no-referrer">' : '<div class="ava">' + esc((me.nama || '?').replace(/^Dr /, '')[0]) + '</div>';
  const duty = w === 'owner' ? 'Window Owner' : w === 'dr' || me.peranan === 'Dr' ? 'Doktor' : h.duty && h.duty.status === 'Kerja' && h.duty.duty ? 'Duty hari ni: ' + h.duty.duty
    : h.duty && h.duty.status === 'RD' ? 'Hari ni: off (' + h.duty.label + ')' : '';
  const kiri = (w === 'owner' ? '' : clockCard(h)) + (w === 'dr' ? drCard() : '') + (w === 'owner' ? orKotak() + lhKotak() : w === 'manager' ? appBetul() + actCard() + lhKotak() : '') + (w === 'staf' || w === 'manager' ? ssKotak() + aqKotak() + taskCard(h) + usKotak() : '');   // usKotak: Siapa kerja + My off day + Baki saya (utama2.js)
  const kanan = (w === 'staf' || w === 'manager' || w === 'dr' || w === 'owner' ? eoKotak() : '') + '<div id="hnBox"></div>' + (w === 'owner' ? '<div id="otBox"></div>' : todoCard(h)) + (w === 'dr' ? bayarCard() : serahCard(h));
  if (PS.v2 && PS.v2() && (w === 'staf' || w === 'dr')) {   // V51: layout baru (bottom menu) — satu kolum ikut mockup
    page('<div class="view u v2u"><div class="hello">' + ava + '<div class="t"><div class="d">' + esc(tarikh(h.date, h.hari)) + '</div><h1 class="n">Hai, ' + esc(me.nama) + '</h1><div class="u2">' + esc(duty) + '</div></div></div>' +
      clockCard(h) + (w === 'staf' ? '<div id="v2St"></div>' : '') + '<div id="hnBox"></div>' + (w === 'dr' ? drCard() : aqKotak()) + todoCard(h) + (w === 'staf' ? taskCard(h) + ssKotak() + '<div hidden>' + usKotak() + '</div>' : bayarCard()) + serahCard(h) + '</div>');
    LAJU.banyak('pusat', [['rosterRingkas'], ...(w === 'staf' ? [['rosterMinggu', [US.d || h.date]], ['utamaSaya'], ['tugasHari'], ['arahanSaya'], ['tncSaya'], ['suratSaya'], ['probSaya'], ['probTugas']] : [])]);
    if (Sess.get().sids.pusat) hnMuat(); tdLoad(); if (w === 'dr') drLoad(); else { usMuat(); aqMuat(); ssUtama(); }
    return;
  }
  page('<div class="view u"><div class="hello">' + ava + '<div class="t"><div class="d">' + esc(tarikh(h.date, h.hari)) + '</div><h1 class="n">Hai, ' + esc(me.nama) + '</h1><div class="u2">' + esc(duty) + '</div></div></div>' +
    '<div class="ug"><div>' + kiri + '</div><div>' + kanan + '</div></div></div>');
  // V37: semua bacaan Pusat untuk Utama dalam satu panggilan server (lebih laju)
  LAJU.banyak('pusat', [['rosterRingkas'], w === 'owner' ? ['ringkasanSaya'] : null, w === 'owner' ? ['pending'] : null,
    ...(w === 'staf' || w === 'manager' ? [['rosterMinggu', [US.d || h.date]], ['utamaSaya'], ['tugasHari'], ['arahanSaya'], ['tncSaya'], ['suratSaya'], ['probSaya'], ['probTugas']] : [])].filter(Boolean));
  if (Sess.get().sids.pusat) hnMuat();
  if (w === 'owner') { orMuat(); lhMuat(); pdMuat(orRosak); otLoad(); } else tdLoad(); if (w === 'manager') { actLoad(); lhMuat(); } if (w === 'dr') drLoad(); if (w === 'staf' || w === 'manager') { usMuat(); aqMuat(); ssUtama(); }
}};   // V47: EOTM dibuang dari Utama

// ---------- Akaun klinik (PC) ----------
function pcSkrin() {
  const ada = PS.qr();
  page('<div class="view"><div><h1 class="h1">Laptop kaunter</h1><div class="muted" style="font-size:14.5px;margin-top:3px">Akaun klinik ni hanya untuk papar QR clock in di laptop kaunter.</div></div>' +
    '<div class="card"><h3>QR clock in</h3><div class="muted" style="font-size:14.5px;line-height:1.5">' + (ada ? 'Laptop kaunter ni dah didaftar. Butang QR ada dalam sidebar, tak kira siapa yang login.' : 'Tekan butang di bawah sekali sahaja, di laptop kaunter klinik. Lepas tu sesiapa yang login di laptop kaunter nampak butang QR dalam sidebar. Jangan tekan di phone atau laptop peribadi anda.') + '</div>' +
    (ada ? '<a class="btn" style="text-align:center" href="qr.html">Papar QR clock in</a><button class="btn ghost" onclick="pcBuang()">Buang QR dari PC ni</button>' : '<button class="btn gold" onclick="pcDaftar()">Daftar laptop ni sebagai laptop kaunter</button>') + '</div>' +
    '<div class="card"><h3>Nak guna app?</h3><div class="muted" style="font-size:14.5px;line-height:1.5">Log keluar, kemudian login guna Gmail sendiri. Owner, Manager, Dr dan Staf masuk window masing-masing.</div><button class="btn ghost" onclick="PS.logout()">Log keluar</button></div></div>');
}
/** Sesi QR disimpan berasingan daripada sesi app, jadi QR kekal walaupun orang lain login / log keluar di PC ni. */
async function pcDaftar() {
  if (!confirm('Ini laptop kaunter klinik? QR clock in hanya patut keluar di laptop kaunter sahaja.')) return;
  const s = Sess.get();
  localStorage.setItem('psQr', JSON.stringify({sid: s.sids.staf, sejak: Date.now()}));
  $('busy').classList.add('on');
  await Promise.all(Object.keys(s.sids).filter(m => m !== 'staf').map(m => apiPost(m, {action: 'logout', sid: s.sids[m]}).catch(() => {})));
  Sess.clear(); ['psInfo', 'psWin'].forEach(k => localStorage.removeItem(k)); localStorage.setItem('psLoggedOut', '1');
  location.replace('qr.html');
}
function pcBuang() { if (confirm('Buang QR dari laptop ni?')) { localStorage.removeItem('psQr'); HOME = null; V.utama.render(); } }

function clockCard(h) {
  const x = h.hadir;
  if (!x) return '<button class="clock" onclick="go(\'scan\')"><span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M21 14v7h-7"/></svg></span>' +
    '<span><b>Belum clock in</b><span class="small">Tekan untuk scan QR di laptop kaunter</span></span></button>';
  const late = x.lewat > 0;
  let sub = late ? 'Lewat ' + x.lewat + ' minit' : 'Tepat masa';
  if (late) sub += ' · ' + (x.keputusan === 'Belum isi sebab' ? 'isi sebab sekarang' : x.keputusan === 'Menunggu' ? 'menunggu Dr' : 'Dr: ' + x.keputusan.toLowerCase());
  const out = x.keluar ? ' · keluar ' + jam(x.keluar) : '';
  return '<div class="clock in' + (late ? ' late' : '') + '"><span class="ic" style="background:' + (late ? '#d4af37' : '#18794e') + ';border-radius:999px;width:36px;height:36px;color:#fff;font-weight:900">✓</span>' +
    '<span style="flex:1"><b style="color:' + (late ? '#7a4b00' : '') + '">Clock in ' + esc(jam(x.masuk)) + esc(out) + '</b><span class="small" style="color:' + (late ? '#7a4b00' : '') + '">' + esc(sub) + '</span></span>' +
    (late && x.keputusan === 'Belum isi sebab' ? '<button class="lnk" onclick="go(\'lewat\')">Isi sebab</button>' : '<button class="lnk" onclick="go(\'scan\')">' + (x.keluar ? 'Scan semula' : 'Clock out') + '</button>') + '</div>';
}

function taskCard(h) {
  if (h.me.peranan === 'Dr') return '';
  const t = h.tasks, done = t.filter(x => x.siap).length, all = t.length && done === t.length, inn = !!h.hadir;
  let body;
  if (!t.length) body = '<div class="muted">' + (h.duty && h.duty.status === 'RD' ? 'Hari ni ' + h.duty.label + '. Tiada tugas.' : 'Tiada tugas untuk anda hari ni.') + '</div>';
  else body = (inn ? '' : '<div class="muted">Clock in dulu untuk mula tick tugas.</div>') + t.map(x =>
    '<button class="tick' + (x.siap ? ' done' : '') + (inn ? '' : ' dis') + '" ' + (inn ? 'onclick="tick(\'' + x.jenis + '\')"' : '') + '><span class="bx">' + (x.siap ? '✓' : '') + '</span>' +
    '<span><span class="k">' + esc(x.jenis) + '</span><br><span class="v">' + esc(x.tugasan) + '</span>' + (x.siap ? '<br><span class="s">Siap ' + esc(jam(x.siap)) + '</span>' : '') + '</span></button>').join('');
  const chip = !t.length ? '' : all ? '<span class="chip ok">Semua siap ✓</span>' : '<span class="chip">' + done + ' / ' + t.length + ' · sebelum ' + esc(jam(h.deadline)).replace(' pagi', '') + '</span>';
  return '<div class="card"><h3>Tugas hari ni' + chip + '</h3>' + body +
    '<div class="row"><span class="small" style="flex:1">' + (h.duty && h.duty.rehat ? 'Rest ' + esc(h.duty.rehat) + ' · ' : '') + 'Seksyen ' + esc(h.duty && h.duty.seksyen || '—') + '</span>' +
    '<button class="lnk" onclick="go(\'chat\')">+ Lapor rosak / catatan (Chat)</button></div></div>';
}
async function tick(jenis) { HOME.tasks = await api('tickTask', jenis); V.utama.render(); }

// ---------- To-do: tick & tambah terus di Utama ----------
let TDU = null;
function todoCard(h) {
  return '<div class="card"><h3>To-do list' + (h.todo.open ? '<span class="chip">' + h.todo.open + ' belum siap</span>' : '') + '</h3><div id="tdBox">' + tdRows() + '</div>' +
    '<form class="row" onsubmit="tduAdd();return false"><input class="in" id="tduN" maxlength="200" placeholder="Tambah to-do" aria-label="Tambah to-do" style="flex:1"><button class="btn" style="width:48px;padding:0;color:#d4af37;font-size:22px" aria-label="Tambah">+</button></form>' +
    '<button class="lnk" style="text-align:left" onclick="go(\'todo\')">Lihat semua to-do ›</button></div>';
}
function tdRows() {
  if (!TDU) return '<div class="muted">Memuatkan…</div>';
  const l = TDU.filter(x => !x.siap).concat(TDU.filter(x => x.siap)).slice(0, 5);
  return l.length ? l.map(x => '<button class="tick' + (x.siap ? ' done' : '') + '" style="background:none;padding:6px 0" onclick="tduTog(\'' + esc(x.id) + '\')"><span class="bx">' + (x.siap ? '✓' : '') + '</span><span style="flex:1"><span class="v"' + (x.siap ? ' style="text-decoration:line-through;opacity:.6"' : '') + '>' + esc(x.t) + '</span><br><span class="small">' +
    (x.dari === 'Dr' ? 'Dari Dr' : x.dari === 'Auto' ? 'Auto' : 'Saya') + (x.due ? ' · ' + esc(x.due) : '') + '</span></span></button>').join('') : '<div class="muted">Tiada to-do.</div>';
}
function tdShow(r) { TDU = r; HOME.todo.open = r.filter(x => !x.siap).length; if ($('tdBox')) $('tdBox').innerHTML = tdRows(); }
async function tdLoad() {   // V119b: gabung to-do Pusat (cth peringatan dari app Marketing) dengan to-do lama
  try { const [L, P] = await Promise.all([psApi('staf', 'listTodo', []), psApi('pusat', 'todoSaya', []).catch(() => [])]);
    tdShow((P || []).map(x => ({id: 'P:' + x.id, t: x.t, siap: !!x.siap, dari: x.dari ? 'Dr' : '', due: x.dari ? 'dari ' + x.dari : ''})).concat(L || [])); }
  catch (e) { if ($('tdBox')) $('tdBox').innerHTML = '<div class="muted">To-do tak dapat dimuatkan.</div>'; } }
async function tduAdd() { const v = $('tduN').value.trim(); if (!v) return; const r = await api('addTodo', v, ''); $('tduN').value = ''; tdShow(r); }
async function tduTog(id) { if (String(id).indexOf('P:') === 0) { await psApi('pusat', 'todoTanda', [id.slice(2)]); return tdLoad(); } tdShow(await api('toggleTodo', id)); }

function serahCard(h) {
  return h.me.bahagian ? '<div class="card"><h3>Serah tugas ' + esc(h.me.bahagian) + '</h3><div class="muted" style="font-size:14px">' + (h.serah ? h.serah + ' nota belum selesai' : 'Tiada nota daripada shift sebelum ni.') + '</div>' +
    '<button class="btn ghost" onclick="go(\'serah\')">' + (h.serah ? 'Buka nota' : '+ Tulis nota serah tugas') + '</button></div>' : '';
}

// ---------- Hari ni (roster): siapa cukup, amaran, pergerakan ----------
async function hnMuat() {
  if (PS.win && PS.win() === 'owner') return;   // V74: Owner — Klinik hari ni dah masuk Ringkasan hari ni
  try {
    const r = await psApi('pusat', 'rosterRingkas', []), b = $('hnBox'); if (!b) return;
    if (r.sur && document.querySelector('.v2u')) return v2Bertugas(r, b);
    const c = {g: 'g', a: 'a', r: 'r', x: 'x'}, K = r.kira;
    b.innerHTML = '<div class="card hn"><h3>Klinik hari ni</h3>' + (r.tutup ? '<div class="muted">Klinik tutup.</div>' :
      '<div class="kp"><span class="' + c[r.st.C] + '">Counter ' + K.C.pagi + ' pagi · ' + K.C.petang + ' petang</span><span class="' + c[r.st.S] + '">Surgery ' + K.S.staf + '/' + K.S.dr + '</span><span class="' + c[r.st.L] + '">' + (K.L.tutup ? 'Lab tutup' : 'Lab ' + K.L.n + '/' + K.L.min) + '</span></div>' +
      (r.amaran.length ? '<div class="am ' + (['C', 'S', 'L'].some(k => r.st[k] === 'r') ? 'r' : 'a') + '">' + r.amaran.map(a => '<div>' + esc(a) + '</div>').join('') + '</div>' : '') +
      (r.gerak ? '<div class="small">' + r.gerak + ' pergerakan diluluskan hari ni.</div>' : '')) + '<button class="btn ghost" onclick="go(\'kalendar\')">Lihat siapa bertugas ›</button></div>';
  } catch (e) {}
}

// ---------- V51: Bertugas hari ni (S1 / S2 pagi / S2 malam) + statistik saya ----------
function v2Bertugas(r, b) {
  const K = r.sur.kol || [], L = r.sur.lain || [], nm = a => a.length ? a.map(esc).join(', ') : '—';
  b.innerHTML = '<div class="card v2bt"><h3>Bertugas hari ni</h3>' + (r.tutup ? '<div class="muted">Klinik tutup' + (r.phNama ? ' · ' + esc(r.phNama) : '') + '.</div>' :
    (K.length ? '<div class="v2k" style="grid-template-columns:repeat(' + Math.min(K.length, 3) + ',minmax(0,1fr))">' + K.map(k => '<div><small>' + esc(k.s) + '</small><b>' + nm(k.dr) + '</b><span>' + nm(k.as) + '</span>' + (k.masa ? '<em>' + esc(k.masa) + '</em>' : '') + '</div>').join('') + '</div>' : '<div class="muted">Surgery belum diagih.</div>') +
    L.map(z => '<div class="v2l"><span>' + esc(z.t) + '</span><span>' + nm(z.n) + (z.masa ? ' · ' + esc(z.masa) : '') + '</span></div>').join('') +
    (r.amaran && r.amaran.length ? '<div class="am a">' + r.amaran.map(a => '<div>' + esc(a) + '</div>').join('') + '</div>' : '')) +
    '<button class="btn ghost" onclick="go(\'kalendar\')">Roster penuh ›</button></div>';
}
function v2Stat() {
  const b = $('v2St'); if (!b) return;
  const z = US.me || {}, c = US.cu || {}, al = c.q && c.used ? c.q.al - c.used.al : null, mc = c.q && c.used ? c.q.mc - c.used.mc : null;
  const kad = (v, l) => '<div><b>' + (v == null || v === '' ? '–' : esc(String(v))) + '</b><small>' + l + '</small></div>';
  b.innerHTML = '<div class="v2s">' + kad(z.lewat ? z.lewat.guna + (z.lewat.had ? '/' + z.lewat.had : '') : null, 'Lewat bulan ni') + kad(al, 'Baki AL') + kad(mc, 'Baki MC') + '</div>';
}
(function () {
  const s = document.createElement('style');
  s.textContent = '.v2u{display:flex;flex-direction:column;gap:12px;max-width:640px}.v2u>.card,.v2u>div>.card{margin:0}' +
    '.v2s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.v2s>div{background:#fff;border-radius:14px;padding:10px;text-align:center;border:1px solid #eee}.v2s b{display:block;font-size:20px;font-weight:900}.v2s small{font-size:11.5px;color:#555;font-weight:700}' +
    '.v2bt .v2k{display:grid;gap:6px;margin:6px 0}.v2bt .v2k>div{background:#f6f6f6;border-radius:12px;padding:8px}.v2bt .v2k small{display:block;font-size:10.5px;font-weight:900;color:#b45309;letter-spacing:.04em}.v2bt .v2k b{display:block;font-size:13px;margin-top:3px}.v2bt .v2k span{display:block;font-size:12.5px;color:#555}.v2bt .v2k em{display:block;font-style:normal;font-size:11px;color:#777;margin-top:2px}' +
    '.v2bt .v2l{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #f0f0f0;font-size:14px}.v2bt .v2l span:first-child{font-weight:800}.v2bt .v2l span:last-child{color:#555;text-align:right}';
  document.head.appendChild(s);
})();

// V119b: To-do owner (dari Pusat, cth "Padam media asal dari phone" dari app Marketing). Kad keluar hanya bila ada.
async function otLoad() {
  try { const L = (await psApi('pusat', 'todoSaya', [])).filter(x => !x.siap); const el = $('otBox'); if (!el) return;
    el.innerHTML = L.length ? '<div class="card"><h3>To-do saya<span class="chip">' + L.length + '</span></h3>' + L.slice(0, 8).map(x => '<button class="tick" style="background:none;padding:6px 0" onclick="otTanda(\'' + esc(x.id) + '\')"><span class="bx"></span><span style="flex:1"><span class="v">' + esc(x.t) + '</span></span></button>').join('') + '</div>' : ''; } catch (e) {}
}
async function otTanda(id) { await psApi('pusat', 'todoTanda', [id]); toast('Siap ✓'); otLoad(); }
