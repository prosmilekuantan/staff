// PROSmile Staf: skrin Utama — clock in, tugas hari ni, to-do, serah tugas, CS / Stock / SOP.
V.utama = {tab: 'utama', async render() {
  const h = HOME || await loadHome(), s = Sess.get(), me = h.me;
  if (me.peranan === 'PC') { location.replace('qr.html'); return; }   // PC kaunter terus ke skrin QR
  const ava = s.picture ? '<img class="ava" src="' + esc(s.picture) + '" alt="" referrerpolicy="no-referrer">'
    : '<div class="ava">' + esc((me.nama || '?')[0]) + '</div>';
  const duty = me.peranan === 'Dr' ? 'Doktor' : h.duty && h.duty.status === 'Kerja' && h.duty.duty ? 'Duty hari ni: ' + h.duty.duty
    : h.duty && h.duty.status === 'RD' ? 'Hari ni: off (' + h.duty.label + ')' : '';
  page('<div class="hd"><div class="brand"><img src="icon-192.png" alt=""><span>PRO<span class="gold">Smile</span> Staf</span></div>' +
    '<div class="hello">' + ava + '<div class="t"><div class="d">' + esc(tarikh(h.date, h.hari)) + '</div><div class="n">Hai, ' + esc(me.nama) + '</div>' +
    '<div class="u">' + esc(duty) + '</div></div>' +
    (me.lab ? '<div class="cl"><button class="on">Clinic</button><button onclick="openLab()">Lab</button></div>' : '') +
    '</div></div><div class="view">' + clockCard(h) + taskCard(h) + miniCards(h) + tiles(h, s) + '</div>');
}};

// Butang Lab buka portal BDL (link dalam Config LAB_URL).
function openLab() { if (HOME.labUrl) location.href = HOME.labUrl; else toast('Window Lab akan datang'); }

function clockCard(h) {
  const x = h.hadir;
  if (!x) return '<button class="clock" onclick="go(\'scan\')"><span class="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#D4AF37" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/></svg></span>' +
    '<span><b>Belum clock in</b><span class="small">Tekan untuk scan QR di PC kaunter</span></span></button>';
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
    '<button class="lnk" onclick="go(\'rosak\')">+ Lapor rosak / catatan</button></div></div>';
}

async function tick(jenis) {
  HOME.tasks = await api('tickTask', jenis);
  V.utama.render();
}

function miniCards(h) {
  const td = '<button class="mini" onclick="go(\'todo\')"><span><b>To-do</b><span class="small">' + (h.todo.dr ? h.todo.dr + ' dari Dr' : 'Senarai saya') + '</span></span>' +
    '<span class="badge' + (h.todo.open ? '' : ' z') + '">' + h.todo.open + '</span></button>';
  const sr = h.me.bahagian ? '<button class="mini" onclick="go(\'serah\')"><span><b>Serah tugas</b><span class="small">' + esc(h.me.bahagian) + '</span></span>' +
    '<span class="badge ' + (h.serah ? 'g' : 'z') + '">' + h.serah + '</span></button>' : '';
  const pic = h.me.pic ? '<button class="mini" onclick="go(\'susun\')"><span><b>Susun tugas</b><span class="small">PIC · esok</span></span><span class="badge g">›</span></button>' : '';
  return '<div class="g2">' + td + sr + pic + '</div>';
}

function tiles(h, s) {
  const t = (on, href, b, sp, cls) => '<a class="tile ' + (cls || '') + (on ? '' : ' off') + '" ' + (on ? 'href="' + href + '"' : '') + '><b>' + b + '</b><span>' + sp + '</span></a>';
  return '<div class="g3">' + t(!!s.sids.cs, 'cs.html', 'CS Portal', 'Leads · FTA') + t(!!s.sids.stock, 'stock.html', 'Stock', 'Inventori') +
    t(!!s.sids.bayaran, 'bayaran.html', 'Bayaran Dr', 'CSV · semakan') + t(!!s.sids.marketing, 'marketing.html', 'Marketing', 'Live · review') +
    (s.sids.cogs ? t(true, 'cogs.html', 'COGS', 'Kos · margin') : '') + t(true, 'sop/', 'SOP', 'Panduan · video', 'w') + '</div>' +
    (h.me.pcqr ? '<a class="lnk" href="qr.html" style="text-align:center">Papar QR clock in (untuk PC kaunter) ›</a>' : '');
}
