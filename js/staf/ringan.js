// PROSmile Staf · V101 · app staf versi ringan (4 menu bawah): Hari ni · Chat · Cuti · Saya.
// Data: Pusat 71_StafRingan.gs (ringanHari = satu panggilan untuk Hari ni, todoHantar/todoTanda, tukarCalon/tukarOrangMohon, mgrStatus, chatRingan/chatUntuk).
// Laju: data terakhir disimpan dalam phone (LAJU), setiap menu muat datanya sendiri bila dibuka, chat 20 mesej terakhir, gambar dikecilkan dalam phone.
const RG = {h: null, tk: null, chat: null, mod: 0, untuk: '', hari: false, foto: '', tahap: 0, cu: null, todoLama: []};
const rgRingan = () => PS.win() === 'staf' && PS.v2 && PS.v2();
const rgP = (a, ...g) => { $('busy').classList.add('on'); return psApi('pusat', a, g).catch(e => { toast(e.message, true); throw e; }).finally(() => $('busy').classList.remove('on')); };
const rgDm = d => { const x = new Date(d + 'T12:00:00'); return ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'][x.getDay()] + ' ' + x.getDate() + ' ' + ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'][x.getMonth()]; };
const rgBelum = () => (RG.h && RG.h.todo || []).filter(x => !x.siap).length + RG.todoLama.filter(x => !x.siap).length;
function rgLencana() { PS.lencana = {saya: rgBelum()}; PS.draw(); }

// Skrin ringan: pills atas disorok (menu dah ada dalam skrin); page lain (Payslip, Mohon cuti…) kekal ada pills untuk balik
const rgPills = () => document.body.classList.toggle('rg-on', /^#r(hari|chat|cuti|saya)\b/.test(location.hash));
window.addEventListener('hashchange', rgPills); rgPills();
// Staf (layout baru): skrin Utama lama → Hari ni ringan
{ const u0 = V.utama.render; V.utama.render = function () { if (rgRingan()) { location.replace('#rhari'); return; } return u0.apply(this, arguments); }; }

/* ================= Hari ni ================= */
V.rhari = {tab: 'hari', async render() {
  const h = HOME || await loadHome();
  page('<div class="view rg"><div class="rg-hi"><small>' + esc(tarikh(h.date, h.hari)) + '</small><b>Hai, ' + esc(h.me.nama) + '</b></div>' + clockCard(h) +
    '<div id="rgJd"><div class="card muted">Memuat jadual…</div></div>' + taskCard(h).replace('Tugas hari ni', 'Tugasan hari ini').replace("go('chat')", "go('rchat')") + '<div id="rgTdH"></div><div id="rgOff"></div></div>');
  try { RG.h = await rgP('ringanHari'); } catch (e) { if ($('rgJd')) $('rgJd').innerHTML = '<div class="card muted">Jadual tak dapat dimuatkan.</div>'; throw e; }
  rgHari();
  api('listTodo').then(L => { RG.todoLama = L || []; rgLencana(); }).catch(() => {});
}};
function rgHari() {
  const z = RG.h, nm = a => a.length ? a.map(esc).join(' · ') : '<span class="muted">—</span>';
  if (!$('rgJd')) return;
  const m = z.manager, chip = m.st ? '<button class="rg-st ' + m.st.toLowerCase() + '"' + (m.boleh && m.st !== 'Cuti' ? ' onclick="rgMgr()"' : ' disabled') + '>' + esc(m.st) + (m.boleh && m.st !== 'Cuti' ? ' ⇄' : '') + '</button>' : '';
  $('rgJd').innerHTML = '<div class="card"><h3>Jadual hari ini</h3>' + (z.tutup ? '<div class="muted">Klinik tutup' + (z.phNama ? ' · ' + esc(z.phNama) : '') + '.</div>' :
    z.stesen.map(s => '<div class="rg-r"><span>' + esc(s.n) + '</span><span>' + (s.dr.length ? '<b>' + s.dr.map(esc).join(', ') + '</b>' + (s.org.length ? ' · ' : '') : '') + (s.org.length || !s.dr.length ? nm(s.org) : '') + '</span></div>').join('') +
    '<div class="rg-r"><span>Manager</span><span>' + esc(m.n) + ' ' + chip + '</span></div>' + (m.boleh ? '<div class="small">Tekan status untuk tukar Klinik / WFH.</div>' : '')) + '</div>';
  const H = z.todo.filter(x => x.hari && !x.siap && !x.story), ST = z.todo.filter(x => x.story && x.hari);
  $('rgTdH').innerHTML = ST.map(rgStory).join('') + (H.length ? '<div class="card"><h3>To-do hari ni</h3>' + H.map(rgTdBaris).join('') + '</div>' : '');
  $('rgOff').innerHTML = '<div class="card"><h3>Off day saya <span class="small">3 minggu ke depan</span></h3>' + (z.off.length ? z.off.map(o => {
    const t = o.mohon, ket = t ? (t.dengan ? 'tukar dengan ' + esc(t.dengan) : 'tukar ke ' + esc(rgDm(t.ke))) + ' · ' + (t.st === 'Lulus' ? 'diluluskan ✓' : 'menunggu manager') : '';
    return '<div class="rg-r"><span>' + esc(rgDm(o.d)) + (o.draf ? ' <small class="muted">draf</small>' : '') + '<br><small class="muted">' + esc(o.jenis) + '</small>' + (ket ? '<br><small class="rg-k">' + ket + '</small>' : '') + '</span>' +
      (t && t.st === 'Menunggu' ? '<button class="lnk" onclick="rgBatal(\'' + esc(t.id) + '\')">Batal</button>' : o.tukar && !t ? '<button class="rg-b" onclick="rgTukar(\'' + o.d + '\')">Tukar</button>' : '') + '</div>';
  }).join('') : '<div class="muted">Tiada off day dalam 3 minggu ni.</div>') + '</div>';
  rgLencana();
}
async function rgMgr() { const m = RG.h.manager; RG.h = await rgP('mgrStatus', m.st === 'WFH' ? 'M' : 'W'); toast('Status: ' + RG.h.manager.st); rgHari(); }
async function rgBatal(id) { if (!confirm('Batal permohonan tukar ni?')) return; RG.h = await rgP('tukarOrangBatal', id); rgHari(); }
async function rgTukar(d) {
  RG.tk = await rgP('tukarCalon', d); RG.tk.pilih = null; rgTkLukis();
}
function rgTkLukis() {
  const z = RG.tk, p = z.pilih;
  rgSheet('<b>Tukar off day ' + esc(rgDm(z.d)) + ' dengan siapa?</b>' + (p ? '<div class="small">' + esc(p.n) + ' off pada hari berikut minggu yang sama (anda kerja). Pilih satu:</div><div class="rg-ch">' +
    p.hari.map(h => '<button class="rg-b" onclick="rgTkHantar(\'' + h.d + '\')">' + esc(rgDm(h.d)) + '</button>').join('') + '</div><button class="lnk" onclick="RG.tk.pilih=null;rgTkLukis()">‹ Pilih orang lain</button>'
    : z.calon.map((c, i) => '<button class="rg-p"' + (c.sebab ? ' disabled' : ' onclick="rgTkPilih(' + i + ')"') + '><b>' + esc(c.n) + '</b>' + (c.sebab ? '<small>' + esc(c.sebab) + '</small>' : '') + '</button>').join('') || '<div class="muted">Tiada staf klinik lain.</div>') +
    '<div class="small">Tukar perlu kelulusan manager. Rakan anda dapat noti.</div>');
}
function rgTkPilih(i) { const c = RG.tk.calon[i]; if (c.hari.length === 1) return rgTkHantar(c.hari[0].d, c); RG.tk.pilih = c; rgTkLukis(); }
async function rgTkHantar(ke, c) {
  c = c || RG.tk.pilih; if (!confirm('Tukar dengan ' + c.n + '?\nAnda kerja ' + rgDm(RG.tk.d) + ', ' + c.n + ' kerja ' + rgDm(ke) + '.')) return;
  RG.h = await rgP('tukarOrangMohon', {d: RG.tk.d, ke: ke, dengan: c.e}); rgSheet(); toast('Dihantar · menunggu manager'); rgHari();
}
function rgSheet(html) {
  let s = $('rgSh'); if (!html) { if (s) s.remove(); return; }
  if (!s) { document.body.insertAdjacentHTML('beforeend', '<div id="rgSh" class="rg-sh"><button class="dim" aria-label="Tutup" onclick="rgSheet()"></button><div class="pn"></div></div>'); s = $('rgSh'); }
  s.querySelector('.pn').innerHTML = html;
}

/* ================= To-do (dalam Saya; to-do "hari ni" juga naik di Hari ni) ================= */
// V123: to-do boleh ada link (kit WhatsApp Status, footage) — link boleh ditekan, ' | ' jadi baris baru
const rgLink = t => esc(t).replace(/ \| /g, '<br>').replace(/https:\/\/[^\s<]+/g, u => '<a href="' + u + '" target="_blank" onclick="event.stopPropagation()" style="color:#b38f1d;font-weight:800">🔗 buka</a>');
// V125: tugas upload story — 4 tick box (IG, TikTok, WhatsApp, FB). Semua ditick = siap.
const RG_PLAT = [['ig', 'IG', '#C13584'], ['tt', 'TikTok', '#111'], ['ws', 'WhatsApp', '#25D366'], ['fb', 'FB', '#1877F2']];
function rgStory(x) {
  const p = x.p || {}, n = RG_PLAT.filter(q => p[q[0]]).length;
  return '<div class="card"><h3>📱 Upload story <span class="chip"' + (n === 4 ? ' style="background:#dcfce7;color:#166534"' : '') + '>' + n + '/4</span></h3><div class="small" style="margin-bottom:8px">' + rgLink(x.t) + '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + RG_PLAT.map(q => '<button class="tick' + (p[q[0]] ? ' done' : '') + '" style="border:1.5px solid ' + (p[q[0]] ? q[2] : '#e5e5e5') + ';border-radius:12px;padding:10px" onclick="rgPlat(\'' + esc(x.id) + '\',\'' + q[0] + '\')"><span class="bx">' + (p[q[0]] ? '✓' : '') + '</span><b>' + q[1] + '</b></button>').join('') + '</div></div>';
}
async function rgPlat(id, k) { try { const t = await rgP('todoPlat', id, k); RG.h.todo = t; const x = t.find(q => q.id === id); if (x && x.siap) toast('Story siap di 4 platform ✓'); rgHari(); } catch (e) { toast(e.message, true); } }
const rgTdBaris = x => '<button class="tick' + (x.siap ? ' done' : '') + '" onclick="' + (x.lama ? 'rgTdLama' : 'rgTd') + '(\'' + esc(x.id) + '\')"><span class="bx">' + (x.siap ? '✓' : '') + '</span><span style="flex:1"><span class="v">' + rgLink(x.t) + '</span><br><span class="small">' +
  (x.dari ? 'Dari ' + esc(x.dari) : 'Sendiri') + (x.hari ? ' · hari ni' : '') + (x.siap ? ' · siap' : '') + '</span></span></button>';
async function rgTd(id) {
  const x = (RG.h.todo || []).find(z => z.id === id); RG.h.todo = await rgP('todoTanda', id);
  if (x && !x.siap && x.dari) toast('Siap ✓ · ' + x.dari + ' dapat noti');
  rgHari(); if ($('rgTdS')) rgTdSaya();
}
async function rgTdLama(id) { RG.todoLama = await api('toggleTodo', id); rgTdSaya(); rgLencana(); }
function rgTdSaya() {
  const L = (RG.h ? RG.h.todo.filter(x => !x.story) : []).concat(RG.todoLama.map(x => ({id: x.id, t: x.t, dari: x.dari === 'Dr' ? 'Dr' : x.dari === 'Auto' ? 'sistem' : '', siap: x.siap, lama: 1})));
  L.sort((a, b) => (a.siap ? 1 : 0) - (b.siap ? 1 : 0));
  $('rgTdS').innerHTML = L.length ? L.map(rgTdBaris).join('') : '<div class="muted">Tiada to-do.</div>';
  rgLencana();
}
async function rgTdTambah() {
  const v = $('rgTdIn').value.trim(); if (!v) return;
  const r = await rgP('todoHantar', {teks: v, untuk: 'saya', hariIni: $('rgTdHr').checked}); RG.h.todo = r.todo; $('rgTdIn').value = ''; rgTdSaya();
}

/* ================= Saya ================= */
V.rsaya = {tab: 'saya', async render() {
  const h = HOME || await loadHome(), x = (PS.state && PS.state()) || {}, has = m => !!(x.sid && x.sid[m]);
  const L = [['Payslip', 'gaji'], ['Advance & claim', 'mohon'], ['Fail saya', 'failsaya'], ['Surat saya', 'suratsaya'], ['Profil', 'saya']];
  page('<div class="view rg"><div id="rgPf"></div><div class="card"><h3>To-do saya</h3><div class="row"><input class="in" id="rgTdIn" maxlength="300" placeholder="Tambah to-do sendiri…" style="flex:1"><button class="btn" style="width:auto;padding:0 16px" onclick="rgTdTambah()">+</button></div>' +
    '<label class="small rg-cb"><input type="checkbox" id="rgTdHr"> Hari ni (naik di Hari ni)</label><div id="rgTdS"><div class="muted">Memuat…</div></div>' +
    '<div class="small">To-do dari orang lain masuk sini. Bila anda tick siap, pengirim dapat noti. Yang dah siap hilang selepas 7 hari.</div></div>' +
    '<div class="card rg-ln">' + L.map(z => '<a href="#' + z[1] + '">' + esc(z[0]) + '<span>›</span></a>').join('') +
    '<a href="app.html">Setting app: kunci dan noti<span>›</span></a><a href="' + esc(PS.root + 'sop/#p') + '">SOP<span>›</span></a>' + (has('stock') ? '<a href="stock.html#inv">Stock app<span>›</span></a>' : '') + (/lab/i.test(h.me.bahagian || '') ? '<a href="lab.html">Kes lab<span>›</span></a>' : '') + (/kaunter|counter|cs/i.test(h.me.bahagian || '') ? '<a href="klinik.html#denture">Denture<span>›</span></a>' : '') + '</div></div>');
  psApi('pusat', 'profilSaya', []).then(p => { if (!$('rgPf')) return; const s = Sess.get() || {}, tk = d => d ? Number(d.slice(8, 10)) + ' ' + ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'][Number(d.slice(5, 7)) - 1] + ' ' + d.slice(0, 4) : '', f = [['Status', p.status], ['Mula kerja', tk(p.mula)], ['Tarikh lahir', tk(p.lahir)], ['Jawatan', p.jawatan]];
    $('rgPf').innerHTML = '<div class="card"><div class="row" style="gap:12px"><a href="#saya" class="rg-av">' + (s.picture ? '<img src="' + esc(s.picture) + '" alt="" referrerpolicy="no-referrer">' : esc((p.nama || '?')[0])) + '</a><div style="flex:1"><b style="font-size:17px">' + esc(p.nama) + '</b><div class="small">Butiran diset oleh manager. Salah? Mesej Ruby di Chat.</div></div></div><div class="rg-st4" style="margin-top:10px">' + f.map(x => '<div><small>' + x[0] + '</small><b style="font-size:14px">' + esc(x[1] || '—') + '</b></div>').join('') + '</div><a class="lnk" href="#suratsaya">Surat saya ›</a></div>'; }).catch(() => {});
  const [a, b] = await Promise.all([RG.h ? Promise.resolve(RG.h.todo) : rgP('todoSaya'), api('listTodo').catch(() => [])]);
  RG.h = RG.h || {todo: []}; RG.h.todo = a; RG.todoLama = b || []; rgTdSaya();
}};

/* ================= Cuti: statistik + sejarah ================= */
V.rcuti = {tab: 'cuti', async render() {
  page('<div class="view rg"><div id="rgCu"><div class="card muted">Memuat…</div></div></div>');
  const C = await api('getCuti'), q = C.q || {}, u = C.used || {}, y = String(C.today || '').slice(0, 4);
  const kad = (n, a, b) => '<div><small>' + n + '</small><b>' + esc(a) + (b != null ? '<i>/' + esc(b) + '</i>' : '') + '</b></div>';
  const cls = s => s === 'Lulus' ? 'ok' : s === 'Tolak' ? 'red' : s === 'Batal' ? '' : 'dark';
  $('rgCu').innerHTML = '<div class="card"><h3>Statistik cuti ' + esc(y) + '</h3><div class="rg-st4">' + kad('Baki AL', q.al - u.al, q.al) + kad('Baki MC', q.mc - u.mc, q.mc) + kad('Cuti ganti (RL)', u.rl != null ? u.rl : (C.rl || []).length || 0) + kad('Unpaid', u.unpaid || 0, 30) + '</div>' +
    (u.pend ? '<div class="small">' + u.pend + ' hari menunggu kelulusan (belum ditolak dari baki)</div>' : '') + '<a class="btn" href="#cuti" style="text-align:center;margin-top:10px">+ Mohon cuti / MC</a></div>' +
    '<div class="card"><h3>Sejarah permohonan</h3>' + ((C.list || []).length ? C.list.map(x => '<div class="rg-r"><span><b>' + esc(x.j) + ' · ' + esc(dm(x.mula)) + (x.tamat !== x.mula ? ' – ' + esc(dm(x.tamat)) : '') + '</b><br><small class="muted">' + esc(x.hari) + ' hari' + (x.mohon ? ' · mohon ' + esc(dm(String(x.mohon).slice(0, 10))) : '') + (x.nota ? ' · ' + esc(x.nota) : '') + '</small></span><span class="chip ' + cls(x.st) + '">' + esc(x.st) + '</span></div>').join('') : '<div class="muted">Tiada permohonan tahun ni.</div>') + '</div>';
}};

/* ================= Chat: Mesej / To-do / Kerosakan + penerima ================= */
const RG_UNTUK = [['semua', 'Semua'], ['manager', 'Manager'], ['owner', 'Owner'], ['dr', 'Dr bertugas']];
try { RG.untuk = sessionStorage.getItem('rgUntuk') || ''; } catch (e) {}
V.rchat = {tab: 'chat', async render() {
  page('<div class="view rg"><div id="rgCt"><div class="card muted">Memuat chat…</div></div><div class="card rg-tl" id="rgTl"></div></div>');
  rgTulis(); RG.chat = await rgP('chatRingan'); rgChat();
}};
function rgChat() {
  if (!$('rgCt')) return; const me = (Sess.get() || {}).email;
  $('rgCt').innerHTML = '<div class="card"><h3>Chat staf <span class="small">20 mesej terakhir</span></h3>' + (RG.chat.mesej.length ? RG.chat.mesej.map(m => '<div class="rg-m' + (m.e === me ? ' me' : '') + '"><small>' + esc(m.n) + ' · ' + esc(String(m.w).slice(11, 16)) + '</small>' + esc(m.t) + (m.foto ? ' 📷' : '') + '</div>').join('') : '<div class="muted">Belum ada mesej.</div>') +
    '<a class="lnk" href="#chat">Buka chat penuh ›</a></div>';
}
function rgTulis() {
  const M = ['Mesej', 'To-do', 'Kerosakan', 'Bank soalan'], md = RG.mod, simpan = !!RG.untuk && md < 2;   // V119: Bank soalan = screenshot soalan pesakit untuk content Q&A
  const pil = md >= 2 ? (md === 3 ? '<div class="small">Jumpa soalan menarik di IG, TikTok atau komen? Screenshot, tekan 📷, tulis soalan (pilihan). Masuk terus ke bank soalan Marketing.</div>' : '') : simpan ? '<div class="rg-to">Hantar kepada <b>' + esc((RG_UNTUK.find(z => z[0] === RG.untuk) || [, RG.untuk])[1]) + '</b><button class="lnk" onclick="rgUntuk(\'\')">Tukar</button><button class="lnk" onclick="rgUntuk(\'\')">Tamat sesi</button></div>'
    : '<div class="rg-ch">' + RG_UNTUK.map(z => '<button class="pill' + (RG.pilih === z[0] ? ' on' : '') + '" onclick="RG.pilih=\'' + z[0] + '\';rgTulis()">' + z[1] + '</button>').join('') + '</div><label class="small rg-cb"><input type="checkbox" id="rgKekal"' + (RG.kekal ? ' checked' : '') + ' onchange="RG.kekal=this.checked"> Kekalkan penerima untuk sesi ni</label>';
  $('rgTl').innerHTML = '<div class="rg-ch">' + M.map((n, i) => '<button class="pill' + (md === i ? ' on' : '') + '" onclick="RG.mod=' + i + ';rgTulis()">' + n + '</button>').join('') + '</div>' + pil +
    (md === 2 ? '<div class="rg-ch">' + TAHAP.map((x, i) => '<button class="pill' + (RG.tahap === i ? ' on' : '') + '" onclick="RG.tahap=' + i + ';rgTulis()">' + x[0] + '</button>').join('') + '</div>' : '') +
    (md === 1 ? '<label class="small rg-cb"><input type="checkbox" id="rgHr"' + (RG.hari ? ' checked' : '') + ' onchange="RG.hari=this.checked"> Untuk hari ni</label>' : '') +
    '<div class="row"><textarea class="in" id="rgTx" rows="2" maxlength="1000" placeholder="' + ['Tulis mesej…', 'Tulis to-do…', 'Apa yang rosak?', 'Soalan pesakit (pilihan)…'][md] + '" style="flex:1"></textarea></div>' +
    '<div class="row">' + (md !== 1 ? '<label class="btn ghost" style="width:auto;padding:0 14px">📷' + (RG.foto ? ' ✓' : '') + '<input type="file" accept="image/*" capture="environment" hidden onchange="rgFoto(this)"></label>' : '') + '<button class="btn gold" style="flex:1" onclick="rgHantar()">Hantar</button></div>';
}
function rgUntuk(u) { RG.untuk = u; RG.pilih = u; try { u ? sessionStorage.setItem('rgUntuk', u) : sessionStorage.removeItem('rgUntuk'); } catch (e) {} rgTulis(); }
/** Kecilkan gambar dalam phone (lebar max 1280, JPEG 70%) sebelum hantar. */
function rgKecil(f) {
  return new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { const i = new Image(); i.onerror = no; i.onload = () => {
    const k = Math.min(1, 1280 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.7)); }; i.src = r.result; }; r.readAsDataURL(f); });
}
async function rgFoto(el) { const f = el.files && el.files[0]; if (!f) return; RG.foto = await rgKecil(f); rgTulis(); }
async function rgHantar() {
  const t = $('rgTx').value.trim(), md = RG.mod, u = RG.untuk || RG.pilih;
  if (!t && !RG.foto) return toast('Tulis dulu', true);
  if (md < 2 && !u) return toast('Pilih hantar kepada siapa', true);
  if (md < 2 && RG.kekal && !RG.untuk) rgUntuk(u);
  if (md === 0) { await rgP('chatUntuk', {untuk: u, teks: t, foto: RG.foto}); RG.chat = await rgP('chatRingan'); rgChat(); toast('Mesej dihantar'); }
  else if (md === 1) { const r = await rgP('todoHantar', {teks: t, untuk: u, hariIni: RG.hari}); if (RG.h) RG.h.todo = r.todo; toast('To-do dihantar kepada ' + r.n + ' orang'); }
  else if (md === 3) { await rgP('soalanHantar', {teks: t, foto: RG.foto}); toast('Terima kasih · soalan masuk bank soalan'); }
  else { await api('addRosak', t, TAHAP[RG.tahap][0], RG.foto); toast('Kerosakan dilaporkan'); RG.tahap = 0; }
  RG.foto = ''; RG.hari = false; if (!RG.untuk) RG.pilih = ''; rgTulis();
}

// Data baru dari belakang tabir (LAJU): lukis semula skrin yang sedang dibuka
{ const s0 = LAJU.segar; LAJU.segar = (m, a, d) => { const di = location.hash.slice(1).split('/')[0];
  if (m === 'pusat' && a === 'ringanHari') { RG.h = d; if (di === 'rhari') rgHari(); }
  else if (m === 'pusat' && a === 'chatRingan') { RG.chat = d; if (di === 'rchat') rgChat(); }
  else if (s0) s0(m, a, d); }; }
