// Window Lab (V54) · Dr dalaman PROSmile → BDL. Kronologi: Hantar · Status · Diterima · Billing · Lagi (menu bawah).
// Staf lab & owner: klinik.html#labprod (terima kes, production, QC). Server: Pusat 60_Lab.gs
['lab', 'labstatus', 'labterima', 'labbil', 'lablagi', 'labprod'].forEach(k => KN[k] = ['kes', '']);
let LB = null, LBb = '';
const LBF = {step: 1, pN: '', pI: '', dept: '', svc: '', pil: {}, gigi: [], scan: '', link: '', due: '', nota: '', redo: ''};
let LF = JSON.parse(JSON.stringify(LBF));
const LB_G = {
  'Crown & Bridge': [['Material', ['Zirconia', 'e.max', 'PFM', 'Temporary']], ['Shade', ['A1', 'A2', 'A3', 'B1', 'Ikut nota']]],
  'Veneer': [['Material', ['e.max', 'Composite']], ['Shade', ['BL2', 'A1', 'A2', 'Ikut nota']]],
  'Inlay / Onlay': [['Material', ['e.max', 'Zirconia', 'Composite']], ['Shade', ['A1', 'A2', 'A3', 'Ikut nota']]],
  'Denture': [['Langkah', ['Special tray', 'Bite block', 'Try-in', 'Process & siap', 'Repair', 'Reline']], ['Rahang', ['Atas', 'Bawah', 'Atas & bawah']], ['Jenis', ['Akrilik', 'Flexi', 'Cobalt chrome']], ['Shade gigi', ['A2', 'A3', 'B2', 'Ikut nota']]],
  'Night guard': [['Jenis', ['Soft', 'Hard', 'Dual laminate']], ['Rahang', ['Atas', 'Bawah']]],
  'Splint': [['Jenis', ['Stabilisation', 'Repositioning']], ['Rahang', ['Atas', 'Bawah']]],
  'Aligner': [['Peringkat', ['Planning', 'Production batch']], ['Rahang', ['Atas', 'Bawah', 'Atas & bawah']]],
  'Retainer': [['Jenis', ['Essix', 'Hawley', 'Fixed']], ['Rahang', ['Atas', 'Bawah', 'Atas & bawah']], ['Kuantiti', ['1 set', '2 set']]]};
const LB_X = {'Hawley': [['Warna akrilik', ['Clear', 'Pink', 'Biru', 'Glitter', 'Corak (nota)']], ['Clasp', ['Adams', 'Ball']], ['Labial bow', ['Standard', 'Wraparound']]],
  'Essix': [['Ketebalan', ['0.75 mm', '1.0 mm']]], 'Fixed': [['Gigi', ['3-3', '2-2', 'Lain (nota)']], ['Wire', ['Twistflex', 'Dead soft']]]};
const LB_SCAN = ['Shining 3D link', 'Medit link', 'Upload STL (link Drive)', 'Impression fizikal'];
const LB_UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28], LB_LO = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const lbGrup = () => LF.svc ? LB_G[LF.svc].concat(LF.svc === 'Retainer' && LB_X[LF.pil.Jenis] ? LB_X[LF.pil.Jenis] : []) : [];
const lbChip = (on, attr, n) => '<button type="button" class="lbc' + (on ? ' on' : '') + '" ' + attr + '>' + esc(n) + '</button>';
const lbTkh = t => String(t || '').slice(0, 16).replace('T', ' ');
async function lbMuat(f) { LB = await api('labSenarai'); f(); }
KV.lab = () => lbMuat(lbHantar); KV.labstatus = () => lbMuat(lbStatus); KV.labterima = () => lbMuat(lbTerima); KV.labbil = () => lbMuat(lbBil); KV.lablagi = () => lbMuat(lbLagi); KV.labprod = () => lbMuat(lbProd);

function lbKad(x, aksi) {
  const bar = '<div class="lbb">' + LB.st.map((n, j) => '<span class="' + (j <= x.st ? 'on' : '') + '"></span>').join('') + '</div>';
  const buka = LBb === x.id;
  return '<div class="lbk"><button type="button" class="lbh" data-bk="' + esc(x.id) + '"><div class="row"><div><b>' + esc(x.kod) + ' · ' + esc(x.pesakit) + '</b><div class="small">' + esc(x.ringkas) + (LB.lab ? ' · ' + esc(x.dr) : '') + '</div></div><span class="lbt s' + x.st + '">' + esc(x.status) + '</span></div>' + bar + '</button>' +
    (buka ? '<div class="lbd">' + x.log.map(l => '<div>● <b>' + esc(LB.st[l.st]) + '</b> · ' + esc(lbTkh(l.t)) + ' · ' + esc(l.oleh) + '</div>').join('') +
      '<div>Scan: ' + esc(x.scan) + (x.link ? ' · <a href="' + esc(x.link) + '" target="_blank" rel="noopener">buka</a>' : '') + '</div>' + (x.due ? '<div>Perlu siap: ' + esc(tkh(x.due)) + '</div>' : '') + (x.nota ? '<div>Nota: ' + esc(x.nota) + '</div>' : '') +
      '<a class="btn ghost" href="staf.html#chat" style="margin-top:6px">Chat lab tentang kes ni</a></div>' : '') + (aksi || '') + '</div>';
}
function lbPasangKad(f) { kPasang('[data-bk]', b => { LBb = LBb === b.dataset.bk ? '' : b.dataset.bk; f(); }); }
function lbGerakBtn(x, ke, t, cls) { return '<button class="btn ' + (cls || 'gold') + ' lbg" data-gk="' + esc(x.id) + '" data-ke="' + ke + '">' + t + '</button>'; }
function lbPasangGerak(f, msg) { kPasang('[data-gk]', b => kBuat(d => { LB = d; f(); toast(msg[b.dataset.ke] || 'Dikemas kini'); }, 'labGerak', b.dataset.gk, Number(b.dataset.ke))); }

// ---------- Hantar ----------
function lbHantar() {
  if (!LB.dr) return page('<div class="view"><div class="card">Window Lab untuk doktor. Staf lab guna Hari ini › Kes lab.</div></div>');
  const L = LB.list.filter(x => x.saya && x.st === 0), s = LF.step, dept = LB.dept;
  let f = '';
  if (s === 1) {
    const q = LF.pN.trim().toLowerCase(), cad = q.length >= 2 ? LB.pesakit.filter(p => p.n.toLowerCase().indexOf(q) >= 0 && p.n !== LF.pN.trim()).slice(0, 5) : [];
    f = '<label class="lb">Nama pesakit<input class="in" id="lbN" value="' + esc(LF.pN) + '" placeholder="Taip nama" autocomplete="off"></label>' +
      (cad.length ? '<div class="lbs">' + cad.map(p => '<button type="button" data-ps="' + esc(p.n) + '" data-pi="' + esc(p.i) + '">' + esc(p.n) + ' <span>· …' + esc(p.i) + ' · pesakit lama</span></button>').join('') + '</div>' : '') +
      '<label class="lb">4 digit akhir IC<input class="in" id="lbI" value="' + esc(LF.pI) + '" inputmode="numeric" maxlength="4" placeholder="cth: 1234"></label>';
  } else if (s === 2) {
    f = '<div class="lbq">Department</div><div class="lbr">' + Object.keys(dept).map(d => lbChip(LF.dept === d, 'data-dp="' + esc(d) + '"', d)).join('') + '</div>' +
      (LF.dept ? '<div class="lbq">Servis</div><div class="lbr">' + dept[LF.dept].map(v => lbChip(LF.svc === v, 'data-sv="' + esc(v) + '"', v)).join('') + '</div>' : '') +
      lbGrup().map(g => '<div class="lbq">' + esc(g[0]) + '</div><div class="lbr">' + g[1].map(v => lbChip(LF.pil[g[0]] === v, 'data-pg="' + esc(g[0]) + '" data-pv="' + esc(v) + '"', v)).join('') + '</div>').join('') +
      (LF.dept === 'Fixed' && LF.svc ? '<div class="lbq">Gigi · ' + (LF.gigi.length ? LF.gigi.slice().sort((a, b) => a - b).join(' ') : 'tekan untuk pilih') + '</div>' + [LB_UP, LB_LO].map(r => '<div class="lbgi">' + r.map(n => '<button type="button" class="' + (LF.gigi.indexOf(n) >= 0 ? 'on' : '') + '" data-gg="' + n + '">' + n + '</button>').join('') + '</div>').join('') : '') +
      (LF.svc ? '<div class="lbq">Scan</div><div class="lbr">' + LB_SCAN.map(v => lbChip(LF.scan === v, 'data-sc="' + esc(v) + '"', v)).join('') + '</div>' +
        (/link/i.test(LF.scan) ? '<input class="in" id="lbL" value="' + esc(LF.link) + '" placeholder="Tampal link scan">' : '') +
        '<label class="lb">Perlu siap<input class="in" type="date" id="lbD" value="' + esc(LF.due) + '"></label><label class="lb">Nota untuk lab (pilihan)<textarea class="in" id="lbT" rows="3">' + esc(LF.nota) + '</textarea></label>' : '');
  } else {
    const rk = [LF.svc].concat(LF.gigi.length ? [LF.gigi.slice().sort((a, b) => a - b).join(' ')] : []).concat(lbGrup().map(g => LF.pil[g[0]])).join(' · ');
    const unit = LF.dept === 'Fixed' ? LF.gigi.length : 1, rm = Number(LB.harga[LF.svc] || 0) * unit;
    f = '<div class="lbv">' + [['Pesakit', LF.pN + ' (…' + LF.pI + ')'], ['Servis', LF.dept + ' · ' + rk], ['Scan', LF.scan + (LF.link ? ' ✓' : '')], ['Perlu siap', LF.due ? tkh(LF.due) : '–'], ['Kos lab', kRM(rm)]].concat(LF.nota ? [['Nota', LF.nota]] : []).concat(LF.redo ? [['Redo', 'dari ' + LF.redo]] : [])
      .map(r => '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('') + '</div><div class="small" style="color:#92400e;font-weight:700">Kes dalaman: tiada invois. Kos lab dipaparkan dalam Billing.</div>';
  }
  page('<div class="view lbw" style="max-width:640px"><div class="card"><div class="row"><b style="font-size:16px">' + (LF.redo ? 'Redo kes' : 'Hantar kes baru') + '</b><span class="lbt in">Kes dalaman</span></div>' +
    (LF.redo ? '<div class="lbre">REDO untuk ' + esc(LF.redo) + '. Fail scan lama diguna semula.</div>' : '') +
    '<div class="lbst">' + ['Pesakit', 'Kes', 'Semak'].map((n, i) => '<div class="' + (i < s ? 'on' : '') + '"><span></span>' + n + '</div>').join('') + '</div>' + f +
    '<div class="row" style="gap:8px;margin-top:10px">' + (s > 1 ? '<button class="btn ghost" id="lbBk" style="flex:none;width:auto">‹ Balik</button>' : '') + '<button class="btn gold" id="lbNx" style="flex:1">' + (s === 3 ? 'Hantar ke lab' : 'Seterusnya ›') + '</button></div>' +
    (LF.redo || LF.pN ? '<button class="lnk" id="lbX">Kosongkan borang</button>' : '') + '</div>' +
    '<div class="card"><b>Baru dihantar · tunggu lab terima</b>' + (L.length ? L.map(x => lbKad(x)).join('') : '<div class="empty">Tiada.</div>') + '</div></div>');
  const ikut = () => { if ($('lbN')) LF.pN = $('lbN').value; if ($('lbI')) LF.pI = $('lbI').value.replace(/\D/g, '').slice(0, 4); if ($('lbL')) LF.link = $('lbL').value; if ($('lbD')) LF.due = $('lbD').value; if ($('lbT')) LF.nota = $('lbT').value; };
  if ($('lbN')) $('lbN').oninput = () => { const p = $('lbN').selectionStart; ikut(); lbHantar(); const n = $('lbN'); n.focus(); n.setSelectionRange(p, p); };
  ['lbI', 'lbL', 'lbD', 'lbT'].forEach(i => { if ($(i)) $(i).onchange = ikut; });
  kPasang('[data-ps]', b => { LF.pN = b.dataset.ps; LF.pI = b.dataset.pi; lbHantar(); });
  kPasang('[data-dp]', b => { ikut(); LF.dept = b.dataset.dp; LF.svc = ''; LF.pil = {}; LF.gigi = []; lbHantar(); });
  kPasang('[data-sv]', b => { ikut(); LF.svc = b.dataset.sv; LF.pil = {}; LF.gigi = []; lbHantar(); });
  kPasang('[data-pg]', b => { ikut(); const k = b.dataset.pg; if (k === 'Jenis' && LF.svc === 'Retainer') Object.keys(LF.pil).forEach(z => { if (z !== 'Rahang' && z !== 'Kuantiti') delete LF.pil[z]; }); LF.pil[k] = b.dataset.pv; lbHantar(); });
  kPasang('[data-gg]', b => { ikut(); const n = Number(b.dataset.gg); LF.gigi = LF.gigi.indexOf(n) >= 0 ? LF.gigi.filter(z => z !== n) : LF.gigi.concat([n]); lbHantar(); });
  kPasang('[data-sc]', b => { ikut(); LF.scan = b.dataset.sc; lbHantar(); });
  if ($('lbBk')) $('lbBk').onclick = () => { ikut(); LF.step--; lbHantar(); };
  if ($('lbX')) $('lbX').onclick = () => { LF = JSON.parse(JSON.stringify(LBF)); lbHantar(); };
  $('lbNx').onclick = async () => {
    ikut();
    if (s === 1) { if (!LF.pN.trim() || LF.pI.length !== 4) return toast('Isi nama dan 4 digit akhir IC'); LF.step = 2; return lbHantar(); }
    if (s === 2) {
      const m = !LF.dept ? 'Pilih department' : !LF.svc ? 'Pilih servis' : (lbGrup().find(g => !LF.pil[g[0]]) ? 'Pilih ' + lbGrup().find(g => !LF.pil[g[0]])[0].toLowerCase() : LF.dept === 'Fixed' && !LF.gigi.length ? 'Pilih gigi' : !LF.scan ? 'Pilih scan' : /link/i.test(LF.scan) && !LF.link.trim() ? 'Tampal link scan' : '');
      if (m) return toast(m); LF.step = 3; return lbHantar();
    }
    const d = await kBuat(null, 'labHantar', {pesakit: LF.pN, ic4: LF.pI, dept: LF.dept, servis: LF.svc, pil: LF.pil, gigi: LF.gigi, scan: LF.scan, link: LF.link, due: LF.due, nota: LF.nota, redo: LF.redo});
    if (d && d.list) { LB = d; LF = JSON.parse(JSON.stringify(LBF)); lbHantar(); toast((d.baru || 'Kes') + ' dihantar. Ikut di tab Status.'); }
  };
  lbPasangKad(lbHantar);
}
// ---------- Status ----------
function lbStatus() {
  const L = LB.list.filter(x => (x.saya || !LB.dr) && x.st < 3);
  page('<div class="view lbw" style="max-width:640px"><div class="lbn">' + [0, 1, 2].map(i => '<div><b>' + L.filter(x => x.st === i).length + '</b><span>' + ['Tunggu lab', 'Production', 'QC owner'][i] + '</span></div>').join('') + '</div>' +
    '<div class="card"><b>Kes sedang berjalan · ' + L.length + '</b>' + (L.length ? L.map(x => lbKad(x)).join('') : '<div class="empty">Tiada kes sedang berjalan.</div>') + '</div></div>');
  lbPasangKad(lbStatus);
}
// ---------- Diterima ----------
let lbCari = '';
function lbTerima() {
  const mine = LB.list.filter(x => x.saya), S = mine.filter(x => x.st === 3), q = lbCari.trim().toLowerCase();
  const H = mine.filter(x => x.st === 4 && (!q || (x.pesakit + ' ' + x.kod).toLowerCase().indexOf(q) >= 0));
  page('<div class="view lbw" style="max-width:640px"><div class="card"><b>Dah sampai · sahkan terima</b><div class="small">Lepas sahkan, staf kaunter dimaklumkan untuk set temujanji.</div>' +
    (S.length ? S.map(x => lbKad(x, lbGerakBtn(x, 4, 'Sahkan terima ✓'))).join('') : '<div class="empty">Tiada kes menunggu.</div>') + '</div>' +
    '<input class="in" id="lbQ" value="' + esc(lbCari) + '" placeholder="Cari nama pesakit atau kod kes">' +
    '<div class="card"><b>History kes diterima · ' + H.length + '</b>' + (H.length ? H.map(x => lbKad(x, '<button class="btn lbg" data-rd="' + esc(x.id) + '">Redo</button>')).join('') : '<div class="empty">Tiada kes sepadan.</div>') + '</div></div>');
  $('lbQ').onchange = () => { lbCari = $('lbQ').value; lbTerima(); };
  lbPasangGerak(lbTerima, {4: 'Disahkan. Kaunter dimaklumkan untuk set temujanji.'});
  kPasang('[data-rd]', b => { const x = LB.list.find(z => z.id === b.dataset.rd); if (!x) return;
    LF = Object.assign(JSON.parse(JSON.stringify(LBF)), {step: 2, pN: x.pesakit, pI: x.ic4, dept: x.dept, svc: x.servis, pil: Object.assign({}, x.butiran.pil || {}), gigi: (x.butiran.gigi || []).slice(), scan: x.scan, link: x.link, nota: 'Sebab redo: ', redo: x.kod});
    location.hash = '#lab'; toast('Borang redo dibuka. Isi sebab redo.'); });
  lbPasangKad(lbTerima);
}
// ---------- Billing ----------
function lbBil() {
  const b = new Date().toISOString().slice(0, 7), L = LB.list.filter(x => x.saya && String(x.masa).slice(0, 7) === b), jum = L.reduce((a, x) => a + x.rm, 0);
  page('<div class="view lbw" style="max-width:640px"><div class="card lbtot"><small>KOS LAB ' + esc(blnNama(b).toUpperCase()) + '</small><b>' + kRM(jum) + '</b><span>Payor: PROSmile Kuantan. Kes dalaman, tiada invois.</span></div>' +
    '<div class="card"><div class="row"><b>Ikut kes</b><span class="small">View only</span></div>' + (L.length ? L.map(x => '<div class="lbbl"><div><b>' + esc(x.kod) + ' · ' + esc(x.pesakit) + '</b><div class="small">' + esc(x.ringkas) + '</div></div><b>' + kRM(x.rm) + '</b></div>').join('') : '<div class="empty">Tiada kes bulan ni.</div>') + '</div>' +
    '<div class="small">Potongan kos lab dalam Gaji Dr akan disambung kemudian.</div></div>');
}
// ---------- Lagi ----------
function lbLagi() {
  const H = LB.harga;
  page('<div class="view lbw" style="max-width:640px"><div class="card"><b>Senarai harga</b>' + Object.keys(LB.dept).map(d => '<div class="lbq">' + esc(d) + '</div>' + LB.dept[d].map(v => '<div class="lbbl"><span>' + esc(v) + (d === 'Fixed' ? ' <span class="small">/ unit</span>' : '') + '</span>' +
      (LB.owner ? '<input class="in lbhp" data-hg="' + esc(v) + '" inputmode="decimal" value="' + esc(H[v]) + '">' : '<b>' + kRM(H[v]) + '</b>') + '</div>').join('')).join('') +
    (LB.owner ? '<button class="btn gold" id="lbHS" style="margin-top:8px">Simpan harga</button><div class="small">Owner sahaja. Harga baru untuk kes yang dihantar selepas ni.</div>' : '') + '</div>' +
    '<div class="card"><b>Cara hantar scan</b><div class="small" style="line-height:1.6">Shining 3D / Medit: share kes dari cloud scanner, salin link, tampal dalam borang.<br>STL: upload ke Google Drive, share link.<br>Impression fizikal: letak dalam bekas lab di klinik.</div></div>' +
    '<div class="card"><a class="lbbl" href="sop/#p" style="text-decoration:none;color:inherit"><b>SOP Lab</b><span>›</span></a><a class="lbbl" href="staf.html#chat" style="text-decoration:none;color:inherit"><b>Chat lab</b><span>›</span></a></div></div>');
  if ($('lbHS')) $('lbHS').onclick = () => { const h = {}; document.querySelectorAll('[data-hg]').forEach(i => h[i.dataset.hg] = i.value); kBuat(d => { LB = d; lbLagi(); toast('Harga disimpan'); }, 'labHargaSimpan', h); };
}
// ---------- Production (staf lab & owner) ----------
function lbProd() {
  if (!LB.lab) return page('<div class="view"><div class="card">Untuk staf lab dan owner sahaja.</div></div>');
  const sec = [[0, 'Kes baru', x => lbGerakBtn(x, 1, 'Accept job')], [1, 'Dalam production', x => lbGerakBtn(x, 2, 'Siap → QC owner', 'dark')], [2, 'QC owner', x => LB.owner ? lbGerakBtn(x, 3, 'QC lulus · hantar ke klinik') : '<div class="small">Tunggu owner semak.</div>'], [3, 'Dah hantar · tunggu Dr sahkan', () => '']];
  page('<div class="view lbw" style="max-width:640px">' + kKepala('Kes lab', 'Terima kes, siapkan, owner QC, hantar ke klinik.') +
    sec.map(s => { const L = LB.list.filter(x => x.st === s[0]); return '<div class="card"><b>' + s[1] + ' · ' + L.length + '</b>' + (L.length ? L.map(x => lbKad(x, s[2](x))).join('') : '<div class="empty">Tiada.</div>') + '</div>'; }).join('') + '</div>');
  lbPasangGerak(lbProd, {1: 'Kes diterima. Dr dimaklumkan.', 2: 'Masuk QC owner', 3: 'QC lulus. Dr dimaklumkan.'});
  lbPasangKad(lbProd);
}
(function () {
  const s = document.createElement('style');
  s.textContent = '.lbw .card{display:flex;flex-direction:column;gap:8px}.lbw .lbt{flex:none;font-size:11px;font-weight:800;border-radius:99px;padding:3px 9px;white-space:nowrap;background:#e0e7ff;color:#3730a3}.lbw .lbt.in,.lbw .lbt.s0{background:#fef3c7;color:#92400e}.lbw .lbt.s3,.lbw .lbt.s4{background:#dcfce7;color:#166534}' +
    '.lbw .lbst{display:flex;gap:4px}.lbw .lbst div{flex:1;text-align:center;font-size:11px;font-weight:800;color:#999}.lbw .lbst span{display:block;height:6px;border-radius:99px;background:#eee;margin-bottom:3px}.lbw .lbst .on{color:#111}.lbw .lbst .on span{background:#d4af37}' +
    '.lbw .lbq{font-size:12px;font-weight:800;color:#555;margin-top:4px}.lbw .lbr{display:flex;flex-wrap:wrap;gap:6px}.lbw .lbc{min-height:38px;padding:0 13px;border-radius:99px;border:1px solid #ddd;background:#fff;font-weight:800;font-size:13px;cursor:pointer;color:#111}.lbw .lbc.on{background:#111;color:#fff;border-color:#111}' +
    '.lbw .lbgi{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:2px}.lbw .lbgi button{height:30px;padding:0;border-radius:5px;border:1px solid #ddd;background:#fff;font-size:9.5px;font-weight:800;cursor:pointer;color:#111}.lbw .lbgi button.on{background:#d4af37;border-color:#d4af37}' +
    '.lbw .lbs{background:#f7f7f7;border-radius:10px;padding:2px 10px}.lbw .lbs button{display:block;width:100%;text-align:left;min-height:38px;border:0;background:none;font-weight:700;font-size:13.5px;cursor:pointer}.lbw .lbs span{color:#777;font-weight:600}' +
    '.lbw .lbv{background:#f7f7f7;border-radius:12px;padding:8px 12px}.lbw .lbv div{display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:13.5px}.lbw .lbv span{color:#666}.lbw .lbv b{text-align:right}.lbw .lbre{background:#fee2e2;color:#991b1b;border-radius:10px;padding:8px 10px;font-size:13px;font-weight:700}' +
    '.lbw .lbk{border-top:1px solid #f0f0f0;padding:8px 0}.lbw .lbh{display:block;width:100%;text-align:left;border:0;background:none;padding:0;cursor:pointer;color:#111;font:inherit}.lbw .lbb{display:flex;gap:3px;margin-top:8px}.lbw .lbb span{flex:1;height:5px;border-radius:99px;background:#eee}.lbw .lbb span.on{background:#d4af37}' +
    '.lbw .lbd{font-size:12.5px;color:#444;line-height:1.6;margin-top:8px;background:#fafafa;border-radius:10px;padding:8px 10px}.lbw .lbg{margin-top:8px;min-height:40px}.lbw .lbn{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.lbw .lbn div{background:#fff;border-radius:14px;padding:10px;text-align:center}.lbw .lbn b{display:block;font-size:20px}.lbw .lbn span{font-size:11px;font-weight:800;color:#555}' +
    '.lbw .lbtot{background:#111;color:#fff}.lbw .lbtot small{color:#d4af37;font-weight:800;font-size:12px}.lbw .lbtot b{font-size:28px}.lbw .lbtot span{font-size:12.5px;color:#ccc}.lbw .lbbl{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #f0f0f0}.lbw .lbhp{width:110px;text-align:right;margin:0}';
  document.head.appendChild(s);
})();
