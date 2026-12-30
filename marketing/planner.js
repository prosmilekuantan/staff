// PROSmile Marketing: Planner (V45) — grid 3 kolum gaya IG, sentiasa tunjuk minggu ni + 3 minggu ke depan.
// Kolum tetap: 1 = Video Dr · 2 = Kes sebenar · 3 = Untuk disimpan. Satu row = satu minggu (paling jauh di atas, macam IG).
// Petak (V112): 3 keadaan — kosong (+, idea pun dikira kosong) · 🕒 Scheduled · dah naik (gambar sahaja). Bawah = platform (IG / FB / TikTok).
// Notis cuti umum: imbas 3 minggu ke depan. Owner pilih Tutup / Buka / Separuh hari → notis masuk kolum Untuk disimpan.
// Tetapan baru (Scheduled, notis, cuti) disimpan di Pusat (54_MkPlanner.gs). Sebelum Pusat v45 dipaste: disimpan dalam phone ni dulu.
const PL = {edit: '', O: null, nx: null, nxB: '', amaran: 0};
const HARI = ['', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'];
const PCOL = {ig: '#C13584', fb: '#1877F2', tt: '#111', yt: '#FF0000', gbp: '#34A853'};
const PNAMA = {ig: 'IG', fb: 'FB', tt: 'TikTok', yt: 'YT', gbp: 'Google'};
// V114: platform ikut jenis — Video: IG·FB·YouTube · Clinical case: IG·FB · Simpan (poster): IG·FB·Google (Business Profile). TikTok urusan Ayu, tak masuk Planner.
const PL_PLAT = {vid: ['ig', 'fb', 'yt'], kes: ['ig', 'fb'], sim: ['ig', 'fb', 'gbp']};
const plat = kol => PL_PLAT[kol] || ['ig', 'fb'];
// Data tambahan disimpan dalam kunci PostStat (server Pusat hanya terima kunci tertentu): _kol (jenis) · _th (thumbnail link) · _tick (YouTube/Google) · _susun
const plMeta = k => { const v = plJ('PostStat', {})['_' + k]; return v && typeof v === 'object' ? v : (v || {}); };
async function plMetaSet(o) { const M = plJ('PostStat', {}); for (const k in o) M['_' + k] = o[k]; await plSet('PostStat', M); }
const plOn = (s, k) => !!(s && s.id && (k === 'ig' || k === 'fb' || k === 'tt' ? s[k] : (plMeta('tick')[s.id] || {})[k]));
const plNaik = s => !!(s && s.id && (s.ig || s.fb || s.tt || ['yt', 'gbp'].some(k => plOn(s, k))));
function plPills(s) {
  const mb = peringkat(s).k === 'mb';
  return plat(kolS(s)).map(k => { const on = plChipOn(s, k); return '<span class="pill' + (on ? ' on' : '') + '" style="' + (mb ? 'cursor:pointer;' : 'cursor:default;') + (on ? 'background:' + PCOL[k] + ';color:#fff;border-color:transparent' : 'opacity:.55') + '"' + (mb ? ' onclick="plMetricool(\'' + s.id + '\')"' : '') + '>' + (on ? plChipTanda(s) + ' ' : '') + PNAMA[k] + '</span>'; }).join('') +
    (mb ? '<button class="btn gold" style="margin-top:6px;width:100%" onclick="plMetricool(\'' + s.id + '\')">✓ Dah set di Metricool</button>' : '');
}
async function plTickX(id, k, v) {
  if (k === 'ig' || k === 'fb' || k === 'tt') return plTick(id, k, v);
  const T = plMeta('tick'); T[id] = Object.assign({}, T[id] || {}, {[k]: v}); await plMetaSet({tick: T}); draw();
}
const KOL = [['vid', 'Video Dr', 'Pitch idea → skrip → shoot'], ['kes', 'Kes sebenar', 'Gambar before / after pesakit'], ['sim', 'Untuk disimpan', 'Tips, notis, info untuk orang save']];
const JNS = {vid: 'Edukasi', kes: 'Before/after', sim: 'Santai'};   // V112: nama yang server Marketing kenal (nama lain jadi Santai)
// V112/V114: jenis sebenar disimpan dalam PostStat._kol (id → vid/kes/sim), sebab server simpan semua sebagai Santai
const kolS = s => ((s && s.id && plMeta('kol')[s.id]) || kolOf(s && s.jenis));
const kolOf = j => /video|edukasi/i.test(j) ? 'vid' : /kes|before|after/i.test(j) ? 'kes' : 'sim';   // nama lama (Edukasi, Before/after, Santai) pun dikenali
const CUTI_ASAL = [['2026-12-25', 'Krismas'], ['2027-01-01', 'Tahun Baru'], ['2027-01-02', 'Tahun Baru (cuti klinik)'], ['2027-02-06', 'Tahun Baru Cina'], ['2027-02-07', 'Tahun Baru Cina (hari kedua)'], ['2027-03-10', 'Hari Raya Aidilfitri'], ['2027-03-11', 'Hari Raya Aidilfitri (hari kedua)'], ['2027-05-01', 'Hari Pekerja'], ['2027-05-17', 'Hari Raya Aidiladha'], ['2027-05-20', 'Hari Wesak'], ['2027-06-06', 'Awal Muharram'], ['2027-07-30', 'Hari Keputeraan Sultan Pahang']];
// Content yang dah ada dalam Metricool / page Content (23 Dis). Masuk sekali sahaja ke Planner.
const IMPORT1 = [
  {d: '2026-12-23', j: 'sim', t: 'Sakit gigi tengah malam? Buat 5 benda ni dulu', st: 'naik', p: ['ig', 'fb']},
  {d: '2026-12-26', j: 'kes', t: 'Geraham bongsu tertutup gusi', st: 'jadual'},
  {d: '2026-12-27', j: 'kes', t: 'Ingat satu lubang. Rupanya dua.', st: 'jadual'},
  {d: '2026-12-28', j: 'sim', t: 'Gigi berlapis: braces, aligner atau veneer?', st: ''},
  {d: '2026-12-30', j: 'vid', t: 'Sakit gigi hilang sendiri. Dah sembuh ke?', st: ''},
  {d: '2026-12-31', j: 'kes', t: 'Gigi geraham hilang. Biar je ke?', st: ''}];

V['planner'] = () => { if (!PL.O) { plMuat(); return '<div class="empty">Memuatkan planner…</div>'; } plNext(); return notisView() + gridView(); };

// ---------- Tetapan (Pusat, atau phone ni) ----------
const plLokal = () => { try { return JSON.parse(localStorage.getItem('psMkTetap') || '{}'); } catch (e) { return {}; } };
async function plMuat() {
  if (PL.sedang) return; PL.sedang = 1;
  const ss = Sess.get(); if (!ss || !ss.sids || !ss.sids.pusat) { PL.O = plLokal(); PL.pusat = false; PL.sedang = 0; draw(); return; }   // tiada sesi Pusat: jangan lompat ke Utama, guna simpanan phone
  try { PL.O = await psApi('pusat', 'mkAmbil', []); PL.pusat = true; const L = plLokal(), T = L._tunda || {};
    for (const k in L) { if (k === '_tunda') continue; if (!(k in PL.O) || T[k]) { try { await psApi('pusat', 'mkSimpan', [k, L[k]]); delete T[k]; } catch (e) {} PL.O[k] = L[k]; } }   // bawa naik yang tersimpan dalam phone (termasuk yang tertunda)
    L._tunda = T; localStorage.setItem('psMkTetap', JSON.stringify(L)); }
  catch (e) { PL.O = plLokal(); PL.pusat = false; }
  PL.th = Object.assign({}, plMeta('th'), PL.th || {});   // V112: thumbnail dari link (cth Metricool)
  PL.sedang = 0; draw(); plImport(); ktBersih(); plSusun3().then(plSusun4).then(plSusun5).then(plSusun6);
}
const plJ = (k, asal) => { try { const v = JSON.parse((PL.O || {})[k] || 'null'); return v == null ? asal : v; } catch (e) { return asal; } };
async function plSet(k, v) {   // V127: ralat sekali tak lagi putuskan sync Pusat untuk seluruh sesi; simpanan phone ditanda 'tunda' dan dihantar semula
  const s = typeof v === 'string' ? v : JSON.stringify(v); PL.O[k] = s;
  if (PL.pusat) {
    for (let cuba = 0; cuba < 2; cuba++) {
      try { const O = await psApi('pusat', 'mkSimpan', [k, s]); PL.O = Object.assign(O, {[k]: s}); const L = plLokal(); if (L._tunda && L._tunda[k]) { delete L._tunda[k]; localStorage.setItem('psMkTetap', JSON.stringify(L)); } draw(); return; }
      catch (e) { if (/Kunci tak dikenali/.test(e.message || '')) break; if (cuba === 0) await new Promise(r => setTimeout(r, 1500)); }
    }
  }
  const L = plLokal(); L[k] = s; L._tunda = Object.assign({}, L._tunda || {}, {[k]: 1}); localStorage.setItem('psMkTetap', JSON.stringify(L));
  if (!PL.amaran++) toast('Internet lemah · disimpan dalam phone dulu, akan sync sendiri');
  draw();
}
// Bulan depan juga dimuat, supaya 3 minggu ke depan sentiasa nampak walaupun lepas hujung bulan
function plBulan(m, n) { const p = m.split('-'), d = new Date(Number(p[0]), Number(p[1]) - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
async function plNext() {
  const b = plBulan(PT.bulan, 1); if (PL.nxB === b) return; PL.nxB = b;
  try { PL.nx = await psApi('marketing', 'getPortal', [b]); draw(); } catch (e) { PL.nx = null; }
}
const semuaSlot = () => { const A = (PT.planner.slots || []).concat(PL.nx && PL.nx.bulan !== PT.bulan ? PL.nx.planner.slots || [] : []), seen = {}; return A.filter(s => { const k = s.tarikh + '|' + (s.id || '') + '|' + (s.id ? '' : s.jenis); if (seen[k]) return false; seen[k] = 1; return true; }); };

// ---------- Grid ----------
const tkhP = d => HARI[(new Date(d + 'T12:00:00').getDay() || 7)] + ' ' + Number(d.slice(8)) + '/' + Number(d.slice(5, 7));
const tambahHr = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const isnin = d => { const x = new Date(d + 'T12:00:00Z'); return tambahHr(d, -((x.getUTCDay() + 6) % 7)); };
// V84: petak kosong tunjuk tarikh cadangan (Video = Isnin, Clinical case = Rabu, Simpan = Jumaat). Minggu ni: kalau hari tu dah lepas, guna hari ni.
const hariCadang = (m, kol) => { const d = tambahHr(m, ({vid: 0, kes: 2, sim: 4})[kol]); return d < B.today && tambahHr(m, 6) >= B.today ? B.today : d; };
function peringkat(s) {   // V118: kosong (+) · 📤 belum di Metricool · 🕒 Scheduled (dah set di Metricool) · dah naik
  if (!s || !s.id) return {t: 'Masih kosong', k: 'ks'};
  const j = plJ('PostStat', {})[s.id] === 'jadual', lalu = s.tarikh < B.today;
  if (j && plMeta('mb')[s.id]) return {t: '📤 Belum di Metricool', k: 'mb'};
  if (lalu && (j || plNaik(s))) return {t: 'Dah naik', k: 'dh'};
  if (j || plNaik(s)) return {t: '🕒 Scheduled', k: 'ok'};
  return {t: 'Idea', k: 'bl'};
}
// V118: langkah akhir — sahkan dah set di Metricool, baru platform berwarna
async function plMetricool(id) {
  if (!confirm('Dah set post ni dalam Metricool (IG, FB, dan platform lain)?\n\nTekan OK hanya kalau dah.')) return;
  const M = plJ('PostStat', {}); M._mb = Object.assign({}, M._mb || {}); delete M._mb[id]; await plSet('PostStat', M); draw(); toast('🕒 Scheduled · platform ditanda');
  // V123: kit WhatsApp Status — staf Status yang kerja hari tu dapat to-do dengan gambar / video + caption
  try { const x = semuaSlot().find(q => q.id === id); if (x) { const k = kolS(x), dari = ((typeof shInfo === 'function' ? shInfo() : {})[id] || {}).dari || ''; let FL = (PL.fl && (PL.fl[id] || PL.fl[dari])) || [];
    if (!FL.length) { const o = await psApi('pusat', 'mkFailSenarai', [[id, dari].filter(Boolean)]).catch(() => ({})); FL = (o[id] || []).concat(o[dari] || []); }
    const F = FL.map(f => f.u).filter(Boolean);
    await psApi('pusat', 'waKitSimpan', [{tarikh: x.tarikh, tajuk: x.tajuk, jenis: ({vid: 'Video', kes: 'Clinical case', sim: 'Poster'})[k], fail: k === 'sim' ? [F[0], F[F.length - 1]].filter((v, i, A) => v && A.indexOf(v) === i) : F.slice(0, 1),
      caption: x.tajuk + (k === 'sim' ? ' · Save untuk family 🙏' : '') + ' · Penuh di IG @prosmile.kuantan'}]); } } catch (e) {}
}
// V117: platform berwarna sendiri ikut jenis bila dah schedule (🕒) atau dah naik (✓). Tick manual hanya rekod lama (post lama yang naik sebahagian platform je).
const plChipOn = (s, k) => { const p = peringkat(s); if (p.k === 'ok') return true; if (p.k !== 'dh') return false; const ada = plat(kolS(s)).some(q => plOn(s, q)); return ada ? plOn(s, k) : true; };
const plChipTanda = s => (peringkat(s).k === 'dh' ? '✓' : '🕒');
function gridView() {
  const today = B.today, m0 = isnin(today), W = [-3, -2, -1, 0, 1, 2, 3].map(i => tambahHr(m0, i * 7)).reverse(), S = semuaSlot(), canEd = B.me.role === 'Owner' || B.me.role === 'Marketing';
  const dlm = (s, m) => s.tarikh >= m && s.tarikh <= tambahHr(m, 6);
  const cells = []; let k0 = {ks: 0, bl: 0, ok: 0, dh: 0, mb: 0};
  const tile = (s, kol, m) => {
    const p = peringkat(s); k0[p.k]++; const cd = s ? s.tarikh : hariCadang(m, kol), key = s ? s.tarikh + '|' + (s.id || '') + '|' + kol : '|' + cd + '|' + kol;
    const th = s && s.id && PL.th && PL.th[s.id] && (p.k === 'ok' || p.k === 'dh' || p.k === 'mb') ? PL.th[s.id] : '';
    return '<div class="pgc' + (PL.edit === key ? ' sel' : '') + '"><button class="pgt ' + (p.k === 'bl' ? 'ks' : p.k) + (th && (p.k === 'ok' || p.k === 'dh' || p.k === 'mb') ? ' th" style="background-size:cover;background-position:center;background-image:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.05) 40%,rgba(0,0,0,.75)),url(' + th + ')' : '') + '"' + (canEd ? (s && s.id ? ' onclick="PL.edit=\'' + key + '\';draw();setTimeout(()=>$(\'pgEd\')&&$(\'pgEd\').scrollIntoView({block:\'center\'}),30)"' : ' onclick="ktDariPlan(\'' + kol + '\',\'' + cd + '\')"') : '') + '>' +
      '<span class="pga"><b>' + tkhP(cd) + '</b>' + (p.k === 'ok' ? '<i class="ok">🕒 Scheduled</i>' : p.k === 'mb' ? '<i class="bl">📤 Belum di Metricool</i>' : p.k === 'dh' ? '' : '<i class="ks">Masih kosong</i>') + '</span>' +
      (p.k === 'ks' || p.k === 'bl' ? '<span class="pgm"><em>+</em>' + ({vid: 'Video', kes: 'Clinical case', sim: 'Simpan'})[kol] + '</span>'
        : ((p.k === 'ok' || p.k === 'mb') && !th ? '<span class="pgk2">' + (p.k === 'mb' ? '📤' : '🕒') + '</span>' : '') + (th ? '' : '<span class="pgm">' + esc(s.tajuk) + '</span><span class="pgj">' + ({vid: 'Video', kes: 'Clinical case', sim: 'Simpan'})[kol] + '</span>')) + '</button>' +
      '<span class="pgp">' + plat(kol).map(k => { const on = s && s.id && plChipOn(s, k); return '<s class="' + (on ? 'on' : '') + '" style="--c:' + PCOL[k] + '">' + (on ? plChipTanda(s) : '') + PNAMA[k] + '</s>'; }).join('') + '</span></div>';
  };
  // V82: muat thumbnail semua post dalam grid (sekali, kemudian lukis semula)
  if (!PL.thMuat) { const ids = S.filter(s => s.id).map(s => s.id); PL.thMuat = 1; psApi('pusat', 'mkThumbMuat', [ids]).then(o => { PL.th = Object.assign(PL.th || {}, o || {}); if (Object.keys(o || {}).length) draw(); }).catch(() => {}); }
  // V86: timeline macam IG grid — semua petak (post + slot kosong) disusun ikut tarikh, paling jauh di kiri atas, turun ke hari ni (sama susunan dengan Owner Planner)
  const IT = [];
  W.forEach(m => {
    const L = S.filter(s => dlm(s, m) && (s.id || s.tarikh >= today)), lalu = m < m0;
    KOL.forEach(([kol], ki) => {
      const X = L.filter(s => kolS(s) === kol), ada = X.filter(s => s.id), kos = X.filter(s => !s.id && !ada.some(a => a.tarikh === s.tarikh)), T = ada.concat(kos);
      (T.length ? T : lalu ? [] : [null]).forEach(s => IT.push({d: s ? s.tarikh : hariCadang(m, kol), ki: ki, s: s, kol: kol, m: m}));
    });
  });
  IT.sort((a, b) => b.d.localeCompare(a.d) || b.ki - a.ki);
  const rows = IT.map(x => tile(x.s, x.kol, x.m)).join('');
  return '<div class="card pgk"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="st w">' + (k0.ks + k0.bl) + ' masih kosong</span><span class="st ok">' + k0.ok + ' scheduled</span><span class="st">' + k0.dh + ' dah naik</span></div>' +
      ktIngat() + '<div class="small">Macam grid IG: tarikh paling jauh di kiri atas, turun ke hari ni. Petak putus-putus = masih kosong. Petak hitam = dah ada tajuk (tunggu shoot/edit). Bawah: platform (berwarna = dah post). Tekan petak untuk isi atau ubah.</div></div>' +
    editView() +
    '<div class="pgg">' + rows + '</div>' +
    (B.me.role === 'Owner' ? '<details class="card"><summary style="font-weight:800;cursor:pointer">⚙ Tarikh cuti umum (untuk notis)</summary><div class="small">Satu baris satu cuti: tarikh, kemudian nama. Sahkan dengan kalendar klinik.</div><textarea class="in" id="ct_l" rows="8">' + esc(cutiL().map(c => c[0] + ' ' + c[1]).join('\n')) + '</textarea><button class="btn ghost" onclick="cutiSimpan()">Simpan tarikh cuti</button></details>' +
      // V70: Pola posting dibuang — 3 kolum tetap (Video · Clinical case · Simpan), sasaran 1 setiap kolum seminggu

      '<button class="lnk" onclick="tab(\'setting\')">⚙ Setting Marketing</button>' : '');
}
// Panel isi / ubah (atas grid)
function editViewLama() {   // V87: diganti oleh marketing/langkah.js
  if (!PL.edit) return ''; const [d, id, kol] = PL.edit.split('|'), owner = B.me.role === 'Owner', canTick = owner || B.me.role === 'Marketing';
  const s = d ? semuaSlot().find(x => x.tarikh === d && (x.id || '') === id) : null, p = peringkat(s), dd = d || id;   // slot tanpa pola: id = isnin minggu tu
  return '<div class="card pge" id="pgEd"><div class="kv"><b>' + tkhP(s ? s.tarikh : dd) + ' · ' + JNS[kol] + '</b><button class="lnk" onclick="PL.edit=\'\';draw()">Tutup</button></div>' +
    '<div class="small">' + KOL.find(x => x[0] === kol)[2] + '</div>' +
    (owner || B.me.role === 'Marketing' ? '<input class="in" id="pe_t" value="' + esc(s ? s.tajuk : '') + '" placeholder="Tajuk content">' + (s ? '' : '<input class="in" type="date" id="pe_d" value="' + dd + '">') +
      '<div class="acts"><button class="btn gold" onclick="savePostE(\'' + (s ? s.tarikh : '') + '\',\'' + (s && s.id || '') + '\',\'' + kol + '\')">Simpan</button>' + (s && s.id ? '<button class="btn ghost" onclick="if(confirm(\'Padam content ni?\'))pact(\'delPost\',\'' + s.id + '\')">Padam</button>' : '') + '</div>' : '') +
    (s && s.id && canTick ? '<div class="lb">Kolum (jenis content)</div><div class="pills">' + KOL.map(x => '<button class="pill' + (kolS(s) === x[0] ? ' on' : '') + '" onclick="tukarKol(\'' + s.id + '\',\'' + x[0] + '\')">' + ({vid: 'Video', kes: 'Clinical case', sim: 'Simpan'})[x[0]] + '</button>').join('') + '</div>' : '') +
    (s && s.id && canTick && typeof shSalin === 'function' ? '<div class="lb">Siapkan content</div><div class="small">1. Tekan 📋 Prompt · 2. Buka Claude, upload gambar/video, paste · 3. Bila siap, tekan Siap ✓</div><div class="acts"><button class="btn" onclick="shSalin(\'' + s.id + '\')">📋 Prompt</button>' + (p.k === 'bl' ? '<button class="btn dark" onclick="shSiap(\'' + s.id + '\')">Siap ✓</button>' : '') + '</div>' : '') +
    (s && s.id ? '<div class="lb">Peringkat</div><div class="pills">' + [['bl', 'Belum schedule'], ['ok', '🕒 Scheduled']].map(x => '<button class="pill' + (p.k === x[0] ? ' on' : '') + '"' + (canTick ? ' onclick="setPeringkat(\'' + s.id + '\',\'' + x[0] + '\')"' : ' disabled') + '>' + x[1] + '</button>').join('') + '</div>' +
      '<div class="lb">Thumbnail</div><div class="row" style="gap:8px;align-items:center">' + (PL.th && PL.th[s.id] ? '<img src="' + PL.th[s.id] + '" alt="" style="width:56px;height:70px;object-fit:cover;border-radius:8px">' : '') + '<button class="btn" style="width:auto;margin:0" onclick="shThumb(\'' + s.id + '\')">🖼 ' + (PL.th && PL.th[s.id] ? 'Tukar thumbnail' : 'Pilih thumbnail') + '</button></div>' +
      '<div class="lb">Platform (auto ikut jenis)</div><div class="row" style="gap:6px">' + plPills(s) + '</div>' : '<div class="small">Tulis tajuk dan tekan Simpan. Slot kekal kosong (+) sampai hasil di-schedule.</div>') + '</div>';
}
async function plTick(id, k, v) { await pact('tickPost', id, k, v); PL.nxB = ''; }
async function setPeringkat(id, k) { const M = plJ('PostStat', {}); if (k === 'ok') M[id] = 'jadual'; else delete M[id]; await plSet('PostStat', M); toast(k === 'ok' ? 'Ditanda Scheduled' : 'Schedule dibatalkan'); }
async function savePostE(tarikh, id, kol) {
  const t = $('pe_t').value.trim(), d = tarikh || ($('pe_d') || {}).value; if (!t) return toast('Tulis tajuk dulu', true); if (!d) return toast('Pilih tarikh', true);
  await pact('savePost', {tarikh: d, id: id, tajuk: t, jenis: JNS[kol]}); PL.nxB = '';
  const n = semuaSlot().find(x => x.id && x.tarikh === d && x.tajuk === t); PL.edit = n ? d + '|' + n.id + '|' + kol : ''; draw();   // V85: panel kekal terbuka pada post baru (boleh terus 📋 Prompt)
  toast(id ? 'Disimpan' : 'Idea disimpan · langkah 2: tekan 📋 Prompt');
}

async function tukarKol(id, kol) {
  const s = semuaSlot().find(x => x.id === id); if (!s || kolS(s) === kol) return;
  const K = plMeta('kol'); K[id] = kol; await plMetaSet({kol: K}); PL.edit = s.tarikh + '|' + id + '|' + kol; draw(); toast('Dipindah ke ' + ({vid: 'Video', kes: 'Clinical case', sim: 'Simpan'})[kol]);
}
// ---------- Notis cuti umum (hari berturut dengan nama sama digabung, cth Tahun Baru 1–2 Jan) ----------
const cutiL = () => plJ('CutiUmum', CUTI_ASAL);
function cutiKump() {
  const today = B.today, had = tambahHr(today, 21), L = cutiL().filter(c => c[1] && tambahHr(c[0], 0) >= today && c[0] <= had), G = [];
  L.forEach(c => { const z = G[G.length - 1], asas = s => s.replace(/\s*\(.*\)\s*$/, ''); if (z && tambahHr(z.akhir, 1) === c[0] && asas(z.n) === asas(c[1])) z.akhir = c[0]; else G.push({mula: c[0], akhir: c[0], n: c[1].replace(/\s*\(.*\)\s*$/, '')}); });
  return G;
}
const julat = g => g.mula === g.akhir ? tkhP(g.mula) : tkhP(g.mula) + ' – ' + tkhP(g.akhir);
function notisView() {
  if (B.me.role !== 'Owner' && B.me.role !== 'Marketing') return '';
  const G = cutiKump(), N = plJ('NotisCuti', {}); if (!G.length) return '';
  return '<div class="card pgn"><b>📢 Notis cuti umum · 3 minggu ke depan</b>' + G.map(g => { const n = N[g.mula];
    return n ? '<div class="pgr ok"><span><b>' + esc(g.n) + '</b> · ' + julat(g) + ' · ' + (n === 'tiada' ? 'tak perlu notis' : 'klinik ' + esc(n) + ', notis dah masuk planner') + '</span>' + (B.me.role === 'Owner' ? '<button class="lnk" onclick="notisPilih(\'' + g.mula + '\',\'\')">Ubah</button>' : '') + '</div>'
      : '<div class="pgr"><span><b>' + esc(g.n) + '</b> · ' + julat(g) + '<br><span class="small">Klinik buka atau tutup? Notis akan masuk kolum Untuk disimpan sebelum tarikh ni.</span></span>' + (B.me.role === 'Owner' ? '<div class="row" style="gap:6px"><button class="btn gold" onclick="notisPilih(\'' + g.mula + '\',\'tutup\')">Tutup</button><button class="btn ghost" onclick="notisPilih(\'' + g.mula + '\',\'buka\')">Buka</button><button class="btn ghost" onclick="notisPilih(\'' + g.mula + '\',\'buka separuh hari\')">Separuh hari</button><button class="lnk" onclick="notisPilih(\'' + g.mula + '\',\'tiada\')">Tak perlu</button></div>' : '<span class="small">Menunggu keputusan owner</span>') + '</div>'; }).join('') + '</div>';
}
async function notisPilih(d, st) {
  const N = plJ('NotisCuti', {}), g = cutiKump().find(x => x.mula === d) || {mula: d, akhir: d, n: 'cuti'}; if (!st) delete N[d]; else N[d] = st;
  await plSet('NotisCuti', N);
  if (st && st !== 'tiada') {
    const today = B.today, s = semuaSlot().filter(x => !x.id && kolS(x) === 'sim' && x.tarikh < d && x.tarikh >= today).pop(), t = s ? s.tarikh : (tambahHr(d, -3) >= today ? tambahHr(d, -3) : today);
    await pact('savePost', {tarikh: t, tajuk: 'Notis: Klinik ' + st + ' ' + julat(g) + ' sempena ' + g.n, jenis: JNS.sim}); PL.nxB = '';
    toast('Notis masuk planner, ' + tkhP(t));
  }
}
async function cutiSimpan() {
  const L = $('ct_l').value.split('\n').map(l => l.trim().match(/^(\d{4}-\d{2}-\d{2})\s+(.+)$/)).filter(Boolean).map(m => [m[1], m[2].trim()]).sort((a, b) => a[0].localeCompare(b[0]));
  if (!L.length) return toast('Format: 2027-01-01 Tahun Baru', true); await plSet('CutiUmum', L); toast('Tarikh cuti disimpan');
}

// ---------- Import sekali: content yang dah ada (Metricool / page Content) ----------
async function plImport() {
  if (B.me.role !== 'Owner' || (PL.O || {}).Import === 'v1' || PL.importing) return; PL.importing = 1;
  try {
    await plSet('Import', 'v1');   // V87: tanda dulu supaya import tak berulang (punca post bertindih)
    const M = plJ('PostStat', {});
    for (const x of IMPORT1) {
      if (semuaSlot().some(s => s.id && s.tarikh === x.d && s.tajuk === x.t)) continue;
      await api('savePost', {tarikh: x.d, tajuk: x.t, jenis: JNS[x.j]}).then(r => { if (r && r.bulan === PT.bulan) PT = r; });
      PL.nxB = ''; const nx = await psApi('marketing', 'getPortal', [x.d.slice(0, 7)]).catch(() => null);
      const s = nx && nx.planner.slots.find(z => z.id && z.tarikh === x.d && z.tajuk === x.t); if (!s) continue;
      if (x.st === 'jadual') M[s.id] = 'jadual';
      if (x.st === 'naik') for (const k of x.p) await api('tickPost', s.id, k, true).catch(() => 0);
    }
    await plSet('PostStat', M); await plSet('Import', 'v1');
    PT = await api('getPortal', PT.bulan); PL.nxB = ''; draw(); toast('Content yang dah dijadual dimasukkan ke Planner');
  } catch (e) {} finally { PL.importing = 0; }
}

// ---------- V111: susun semula minggu 28 Dis (sekali sahaja, owner) ----------
// Buang post bertindih (tajuk sama) dan agih: sasaran 1 Video + 1 Clinical case + 1 Simpan seminggu.
const SUSUN1 = [
  {c: 'sakit gigi hilang sendiri', d: '2026-12-30', j: 'vid'},
  {c: 'gigi geraham hilang', d: '2026-12-31', j: 'kes'},
  {c: 'notis: klinik tutup', d: '2026-12-29', j: 'sim'},
  {c: 'azam tahun baru', d: '2027-01-04', j: 'sim'},
  {c: 'gigi berlapis', d: '2027-01-15', j: 'sim'}];
const plNorm = t => String(t || '').toLowerCase().replace(/\s+/g, ' ');
async function plSusun() {
  if (B.me.role !== 'Owner' || (PL.O || {}).Susun === 'v1' || PL.susun || !PL.pusat) return; PL.susun = 1;
  try {
    await plSet('Susun', 'v1');
    const bln = ['2026-12', '2027-01'], A = [];
    for (const b of bln) { const r = await psApi('marketing', 'getPortal', [b]).catch(() => null); ((r && r.planner.slots) || []).forEach(x => { if (x.id && !A.some(y => y.id === x.id)) A.push(x); }); }
    const M = plJ('PostStat', {}), mata = x => (x.ig || x.fb || x.tt ? 4 : 0) + (M[x.id] === 'jadual' ? 2 : 0) + (PL.th && PL.th[x.id] ? 1 : 0);
    let ubah = 0;
    for (const z of SUSUN1) {
      const X = A.filter(x => plNorm(x.tajuk).indexOf(z.c) >= 0).sort((a, b) => mata(b) - mata(a) || a.tarikh.localeCompare(b.tarikh)); if (!X.length) continue;
      const simpan = X[0];
      for (const x of X.slice(1)) if (!(x.ig || x.fb || x.tt)) { await api('delPost', x.id).catch(() => 0); ubah++; }   // salinan yang belum naik dibuang
      if (simpan.ig || simpan.fb || simpan.tt) continue;   // dah naik: jangan alih
      if (simpan.tarikh !== z.d || kolS(simpan) !== z.j) { await api('savePost', {tarikh: z.d, id: simpan.id, tajuk: simpan.tajuk, jenis: JNS[z.j]}).catch(() => 0); ubah++; }
    }
    PT = await api('getPortal', PT.bulan); PL.nxB = ''; PL.thMuat = 0; draw();
    if (ubah) toast('Planner disusun: post bertindih dibuang, 3 post seminggu');
  } catch (e) {} finally { PL.susun = 0; }
}

// ---------- V112: ingat jenis post baru (server simpan semua sebagai Santai) ----------
(function () {
  if (typeof pact !== 'function' || pact._kol) return; const asal = pact;
  pact = async function (a, ...args) {
    const r = await asal(a, ...args); const o = args[0];
    if (a === 'savePost' && o && o.jenis) {
      const kol = Object.keys(JNS).find(k => JNS[k] === o.jenis); if (!kol) return r;
      let A = (PT && PT.planner && PT.planner.slots) || [];
      let x = o.id ? A.find(z => z.id === o.id) : A.find(z => z.id && z.tarikh === o.tarikh && z.tajuk === o.tajuk);
      if (!x && o.tarikh) { const n = await psApi('marketing', 'getPortal', [o.tarikh.slice(0, 7)]).catch(() => null); A = (n && n.planner.slots) || []; x = o.id ? A.find(z => z.id === o.id) : A.find(z => z.id && z.tarikh === o.tarikh && z.tajuk === o.tajuk); }
      if (x && kolOf(x.jenis) !== kol) { const K = plMeta('kol'); if (K[x.id] !== kol) { K[x.id] = kol; await plMetaSet({kol: K}).catch(() => 0); } }
    }
    return r;
  };
  pact._kol = 1;
})();

// ---------- V112: betulkan Planner ikut Metricool (sekali sahaja, owner) ----------
// Server tak simpan jenis dan tak boleh tukar tarikh: jenis → PostKol, tarikh → padam + buat semula. Status & thumbnail ikut Metricool (30 Dis).
const MTR = 'https://static.metricool.com/';
const SUSUN2 = [
  {c: 'sakit gigi tengah malam', j: 'sim', st: 'naik', p: ['ig', 'fb', 'gbp'], th: MTR + 'common/202612/8278289-mtr_8523286976120888187.png'},
  {c: 'geraham bongsu', j: 'kes', st: 'naik', p: ['ig', 'fb'], th: MTR + 'common/202612/8278289-mtr_16345294297283643505.jpg'},
  {c: 'ingat satu lubang', j: 'kes', st: 'naik', p: ['ig', 'fb'], th: MTR + 'planner/202612/8278289-file-3917958032578712250.jpg'},
  {c: 'sakit gigi hilang sendiri', j: 'vid', st: 'jadual', th: MTR + 'planner/202612/8278289-file-2532466384275456254.jpg'},
  {c: 'notis: klinik tutup', j: 'sim', p: ['gbp'], th: MTR + 'planner/202612/8278289-file-1808412138458667029.jpg'},   // GBP dah naik 28/12; IG & FB belum
  {c: 'gigi geraham hilang', j: 'kes'},
  {c: 'azam tahun baru', j: 'sim', d: '2027-01-04'},
  {c: 'gigi berlapis', j: 'sim', d: '2027-01-15'}];
async function plSusun3() {
  if (B.me.role !== 'Owner' || plMeta('susun') === 'v3' || PL.susun) return; PL.susun = 1;
  try {
    const A = []; for (const b of ['2026-12', '2027-01']) { const r = await psApi('marketing', 'getPortal', [b]).catch(() => null); ((r && r.planner.slots) || []).forEach(x => { if (x.id && !A.some(y => y.id === x.id)) A.push(x); }); }
    const K = plMeta('kol'), TH = plMeta('th'), T = plMeta('tick'), M = plJ('PostStat', {});
    for (const z of SUSUN2) {
      const X = A.filter(x => plNorm(x.tajuk).indexOf(z.c) >= 0); if (!X.length) continue;
      let x = X[0];
      for (const y of X.slice(1)) if (!(y.ig || y.fb || y.tt)) await api('delPost', y.id).catch(() => 0);
      if (z.d && x.tarikh !== z.d && !(x.ig || x.fb || x.tt)) {
        await api('savePost', {tarikh: z.d, tajuk: x.tajuk, jenis: JNS[z.j]}).catch(() => 0);
        const n = await psApi('marketing', 'getPortal', [z.d.slice(0, 7)]).catch(() => null), b = n && n.planner.slots.find(q => q.id && q.tarikh === z.d && q.tajuk === x.tajuk);
        if (b) { await api('delPost', x.id).catch(() => 0); x = b; }
      }
      K[x.id] = z.j; if (z.st) M[x.id] = 'jadual'; if (z.th) TH[x.id] = z.th;
      for (const k of z.p || []) { if (k === 'ig' || k === 'fb') { if (!x[k]) await api('tickPost', x.id, k, true).catch(() => 0); } else T[x.id] = Object.assign({}, T[x.id] || {}, {[k]: true}); }
    }
    M._kol = K; M._th = TH; M._tick = T; M._susun = 'v3'; await plSet('PostStat', M); PL.th = Object.assign(PL.th || {}, TH);
    PT = await api('getPortal', PT.bulan); PL.nxB = ''; draw(); toast('Planner dikemas kini ikut Metricool');
  } catch (e) {} finally { PL.susun = 0; }
}

// V116: thumbnail notis Tahun Baru (poster dari Google Business Profile) — sekali sahaja
async function plSusun4() {
  if (B.me.role !== 'Owner' || plMeta('susun4') || PL.susun) return;
  const x = semuaSlot().find(q => q.id && plNorm(q.tajuk).indexOf('notis: klinik tutup') >= 0); if (!x) return;
  const TH = plMeta('th'); TH[x.id] = MTR + 'planner/202612/8278289-file-1808412138458667029.jpg';
  await plMetaSet({th: TH, susun4: 1}).catch(() => 0); PL.th = Object.assign(PL.th || {}, TH); draw();
}

// V118: 'Gusi bengkak' (8/1) di-schedule dalam app sebelum langkah Metricool wujud — tanda belum di Metricool (sekali sahaja)
async function plSusun5() {
  if (B.me.role !== 'Owner' || plMeta('susun5') || PL.susun) return;
  const x = semuaSlot().find(q => q.id && plNorm(q.tajuk).indexOf('gusi bengkak') >= 0), M = plJ('PostStat', {});
  M._mb = Object.assign({}, M._mb || {}); if (x && M[x.id] === 'jadual') M._mb[x.id] = 1; M._susun5 = 1; await plSet('PostStat', M).catch(() => 0); draw();
}

// V123: notis Tahun Baru dah dijadual ke IG + FB (30/12, 12 tengah hari) — tanda IG & FB lepas masa tu (sekali sahaja)
async function plSusun6() {
  if (B.me.role !== 'Owner' || plMeta('susun6') || PL.susun) return;
  const n = new Date(); if (n < new Date('2026-12-30T12:05:00+08:00')) return;
  const x = semuaSlot().find(q => q.id && plNorm(q.tajuk).indexOf('notis: klinik tutup') >= 0); if (!x) return;
  for (const k of ['ig', 'fb']) if (!x[k]) await api('tickPost', x.id, k, true).catch(() => 0);
  await plMetaSet({susun6: 1}).catch(() => 0); PT = await api('getPortal', PT.bulan).catch(() => PT); PL.nxB = ''; draw();
}

// V127: content yang dah di-schedule (post wujud dengan tajuk sama + status schedule) tak patut kekal dalam Tunggu hasil — buang sendiri
async function ktBersih() {
  if (typeof shInfo !== 'function') return; await new Promise(r => setTimeout(r, 1200));
  const I = shInfo(), M = plJ('PostStat', {}), S = semuaSlot(); let ubah = 0;
  Object.keys(I).forEach(id => { const c = I[id]; if (id.indexOf('c:') !== 0 || !c || c.st === 'idea') return;
    const p = S.find(x => x.id && x.tajuk === c.tajuk && (M[x.id] === 'jadual' || plNaik(x)));
    if (p) { if (!I[p.id]) I[p.id] = {st: 'siap', dari: id, skrip: c.skrip || ''}; delete I[id]; ubah++; } });
  if (ubah) { await plSet('Shoot', I); draw(); }
}
