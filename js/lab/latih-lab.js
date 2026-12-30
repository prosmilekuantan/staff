/* DIJANA oleh build_latih_lab.py · jangan ubah di sini. Practice mode Lab: tiada apa dihantar ke server. */
window.LATIHLAB = (function () {
// Tiruan Google Sheet / Drive dalam memori. Guna untuk ujian (node) dan Practice mode (browser).
const TIRUAN = {tab: {}, fail: {}, prop: {SHEET: 'x', FOLDER: 'f'}, cache: {}};
const _tab = n => ({
  getDataRange: () => ({getValues: () => TIRUAN.tab[n].map(r => r.slice())}), getLastRow: () => TIRUAN.tab[n].length,
  getRange: (r, c, nr, nc) => { const o = {setNumberFormat: () => o, setFontWeight: () => o, setValues: v => { v.forEach((row, i) => { const R = r - 1 + i; while (TIRUAN.tab[n].length <= R) TIRUAN.tab[n].push([]); row.forEach((x, j) => { TIRUAN.tab[n][R][c - 1 + j] = String(x); }); }); return o; }}; return o; },
  deleteRow: r => TIRUAN.tab[n].splice(r - 1, 1), setFrozenRows: () => {}
});
const SpreadsheetApp = {openById: () => ({getSheetByName: n => TIRUAN.tab[n] ? _tab(n) : null}), flush: () => {}};
const PropertiesService = {getScriptProperties: () => ({getProperty: k => TIRUAN.prop[k] || null, setProperty: (k, v) => { TIRUAN.prop[k] = v; }})};
const CacheService = {getScriptCache: () => ({get: k => TIRUAN.cache[k] || null, put: (k, v) => { TIRUAN.cache[k] = v; }, remove: k => { delete TIRUAN.cache[k]; }})};
const LockService = {getScriptLock: () => ({waitLock: () => {}, releaseLock: () => {}})};
let _uid = 0;
const Utilities = {
  formatDate: (d, z, f) => { const s = new Date(d.getTime() + 288e5).toISOString(); return f.length > 10 ? s.slice(0, 10) + ' ' + s.slice(11, 16) : s.slice(0, 10); },
  getUuid: () => (Date.now().toString(16) + (++_uid).toString(16) + Math.random().toString(16).slice(2) + '00000000000000').slice(0, 32),
  base64Decode: s => s, base64Encode: s => s, newBlob: (b, t, n) => ({b, t, n, getAs: () => ({getBytes: () => 'PDF:' + b}), getContentType: () => t, getBytes: () => b})
};
const DriveApp = {getFolderById: () => ({createFile: b => { const id = 'F' + (++_uid); TIRUAN.fail[id] = b; return {getId: () => id}; }}), getFileById: id => ({getBlob: () => TIRUAN.fail[id]})};
const Logger = {log: () => {}};

const OWNER = [];
// PUSAT LAB · 1. Asas: tetapan, simpanan (Sheet) dan alat kecil.
// Setiap fail lain guna fungsi di sini sahaja untuk baca / tulis, jadi struktur Sheet ada di satu tempat.
const CLIENT_ID = '940976996217-cjhpu453k0ra7ncj371o4lf57ja1f1lm.apps.googleusercontent.com';
const HARI_SESI = 30;
const TAB = {
  Kes: ['Kod', 'Status', 'Klinik', 'Dr', 'Pesakit', 'RM', 'Invois', 'Ubah', 'Data'],
  Shp: ['ID', 'Status', 'Klinik', 'Ubah', 'Data'],
  Invois: ['ID', 'No', 'Tarikh', 'Jenis', 'Klinik', 'Dr', 'Pesakit', 'Jumlah', 'Status', 'Data'],
  Akses: ['Email', 'Nama', 'Window', 'Lab', 'Aktif'],
  Tetap: ['Kunci', 'Nilai'],
  Sesi: ['Hash', 'Email', 'Dibuat', 'Nama', 'Gambar'],
  Log: ['Masa', 'Siapa', 'Aksi', 'Butir']
};
// Nilai asal. Semua boleh diubah dalam Pusat Lab › Settings.
const ASAL = {terms: 14, sla: 3, fee: 300, batch: 10, due: 7, invAwal: 'INV', invMula: 1001, kodMula: 1041, lambat: 7,
  tier: [[5000, 500], [8000, 800], [10000, 1000]],
  syarikat: {n: 'Bobby Dental Lab', reg: '', a: '', bank: '', tel: ''}};

let BUKU_ = null, MEMO_ = {};
const buku_ = () => BUKU_ = BUKU_ || SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET'));
const kini_ = () => Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm');
const hariIni_ = () => kini_().slice(0, 10);
const id_ = p => p + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
const teks_ = v => v === undefined || v === null ? '' : String(v).replace(/^=/, ' =');   // teks bermula '=' jangan jadi formula
const bezaHari_ = (a, b) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5);
const rm_ = v => Math.round((Number(v) || 0) * 100) / 100;
const perlu_ = (ok, apa) => { if (!ok) throw new Error('Anda tiada akses: ' + apa); };

/** Semua row satu tab → [{kolum: teks, d: objek Data, _r: nombor row}]. Dibaca sekali setiap panggilan. */
function semua_(n) {
  if (MEMO_[n]) return MEMO_[n];
  const v = buku_().getSheetByName(n).getDataRange().getValues(), h = v.shift();
  return MEMO_[n] = v.map((r, i) => {
    const o = {_r: i + 2}; h.forEach((k, j) => { o[k] = String(r[j] === null ? '' : r[j]); });
    if (o.Data !== undefined) { try { o.d = JSON.parse(o.Data || '{}'); } catch (e) { o.d = {}; } delete o.Data; }
    return o;
  }).filter(o => o[h[0]]);
}
/** Tambah (tiada _r) atau kemas kini satu row. */
function letak_(n, o) {
  const s = buku_().getSheetByName(n), L = semua_(n), baru = !o._r;
  if (baru) { o._r = Math.max(s.getLastRow(), 1) + 1; L.push(o); }
  s.getRange(o._r, 1, 1, TAB[n].length).setNumberFormat('@').setValues([TAB[n].map(k => k === 'Data' ? JSON.stringify(o.d || {}) : teks_(o[k]))]);
  return o;
}
function kunci_(fn) {
  const l = LockService.getScriptLock(); l.waitLock(20000); MEMO_ = {};   // baca semula lepas dapat kunci: elak dua orang jana benda sama
  try { return fn(); } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}
function log_(me, aksi, butir) {   // terus tambah di bawah, tak baca tab (Log boleh panjang)
  const s = buku_().getSheetByName('Log'); s.getRange(Math.max(s.getLastRow(), 1) + 1, 1, 1, 4).setNumberFormat('@').setValues([[kini_(), teks_(me.nama), aksi, teks_(String(butir || '').slice(0, 300))]]);
}

function set_() {
  const o = JSON.parse(JSON.stringify(ASAL)); semua_('Tetap').forEach(r => { try { o[r.Kunci] = JSON.parse(r.Nilai); } catch (e) {} }); return o;
}
function setSimpan_(k, v) { const r = semua_('Tetap').find(x => x.Kunci === k) || {Kunci: k}; r.Nilai = JSON.stringify(v); letak_('Tetap', r); }
/** Nombor seterusnya (kes / invois). Panggil dalam kunci_ sahaja. */
function nombor_(k, mula) { const s = set_(), n = Math.max(Number(s[k]) || 0, mula - 1) + 1; setSimpan_(k, n); return n; }

// PUSAT LAB · 3. Pintu masuk (API), login Google, sesi dan akses.
const API = {
  labMuat: labMuat_, labSimpan: labSimpan_, labSetSimpan: labSetSimpan_, labImport: labImport_, labAkses: labAkses_, labAksesSync: labAksesSync_,
  labFailNaik: labFailNaik_, labFailAmbil: labFailAmbil_,
  invSenarai: invSenarai_, invJana: invJana_, invJanaTerus: invJanaTerus_, invTolak: invTolak_, invTolakBatal: invTolakBatal_,
  invSlip: invSlip_, invSlipLihat: invSlipLihat_, invBayar: invBayar_, invIngat: invIngat_, invBatal: invBatal_, invPdf: invPdf_
};
function doPost(e) {
  let out; MEMO_ = {};
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.action === 'login') out = login_(q.idToken);
    else if (q.action === 'logout') out = logout_(q.sid);
    else {
      const me = saya_(q.sid), fn = Object.prototype.hasOwnProperty.call(API, q.action) && API[q.action];
      if (!fn) throw new Error('Fungsi tiada: ' + q.action);
      out = fn.apply(null, [me].concat(q.args || []));
    }
    out = {ok: true, data: out === undefined ? null : out};
  } catch (err) { out = {ok: false, error: String(err && err.message || err)}; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('PROSmile Pusat Lab OK'); }

const hash_ = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s)).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
const hadSesi_ = () => Utilities.formatDate(new Date(Date.now() - HARI_SESI * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm');

function login_(token) {
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token || ''), {muteHttpExceptions: true});
  if (r.getResponseCode() !== 200) throw new Error('Login Google tak sah');
  const g = JSON.parse(r.getContentText());
  if (g.aud !== CLIENT_ID || String(g.email_verified) !== 'true' || Number(g.exp) * 1000 < Date.now()) throw new Error('Login Google tak sah');
  const email = String(g.email).toLowerCase(), a = orang_(email); if (!a) throw new Error('NO_ACCESS:' + email);
  const sid = Utilities.getUuid() + Utilities.getUuid();
  kunci_(() => {
    const had = hadSesi_(), s = buku_().getSheetByName('Sesi'); semua_('Sesi').filter(x => x.Dibuat < had).reverse().forEach(x => s.deleteRow(x._r)); MEMO_ = {};
    letak_('Sesi', {Hash: hash_(sid), Email: email, Dibuat: kini_(), Nama: g.name || '', Gambar: g.picture || ''});
  });
  return {sid: sid, email: email, name: a.Nama, role: a.Window, picture: g.picture || ''};
}
function logout_(sid) {
  const h = hash_(sid); CacheService.getScriptCache().remove('s' + h);
  kunci_(() => { const r = semua_('Sesi').find(x => x.Hash === h); if (r) buku_().getSheetByName('Sesi').deleteRow(r._r); });
}
const orang_ = email => semua_('Akses').find(x => x.Email.toLowerCase() === email && x.Aktif === 'Ya');
/** Siapa yang panggil. Akses disemak setiap kali. */
function saya_(sid) {
  if (!sid) throw new Error('SESSION_EXPIRED');
  const c = CacheService.getScriptCache(), h = hash_(sid); let email = c.get('s' + h);
  if (!email) { const had = hadSesi_(), r = semua_('Sesi').find(x => x.Hash === h && x.Dibuat >= had); if (!r) throw new Error('SESSION_EXPIRED'); email = r.Email; c.put('s' + h, email, 3600); }
  const a = orang_(email); if (!a) throw new Error('SESSION_EXPIRED');
  return bentukSaya_(a);
}
function bentukSaya_(a) {
  const w = a.Window; return {email: a.Email.toLowerCase(), nama: a.Nama, win: w, owner: w === 'owner', urus: w === 'owner' || w === 'manager', lab: w === 'owner' || w === 'manager' || a.Lab === 'Ya', dr: w === 'dr' || w === 'owner'};
}
/** Senarai akses (owner). */
function labAkses_(me) { perlu_(me.owner, 'Akses'); return semua_('Akses').map(x => ({email: x.Email, nama: x.Nama, win: x.Window, lab: x.Lab === 'Ya', aktif: x.Aktif === 'Ya'})); }
/** Salin akses daripada Employee (satu tempat sahaja untuk ubah akses: Employee). L = [{email, nama, win, lab, aktif}] */
function labAksesSync_(me, L) {
  perlu_(me.owner, 'Akses'); if (!Array.isArray(L) || !L.length) throw new Error('Senarai Employee kosong');
  return kunci_(() => {
    const ada = {}; let n = 0;
    L.forEach(p => {
      const email = String(p.email || '').trim().toLowerCase(); if (!email) return; ada[email] = 1;
      const lama = semua_('Akses').find(x => x.Email.toLowerCase() === email), tetap = OWNER.indexOf(email) >= 0;
      const baru = {Email: email, Nama: String(p.nama || email), Window: tetap ? 'owner' : ['owner', 'manager', 'dr', 'staf'].indexOf(p.win) >= 0 ? p.win : 'staf', Lab: tetap || p.lab ? 'Ya' : '', Aktif: tetap || p.aktif && p.win !== 'pc' ? 'Ya' : ''};
      if (lama && ['Nama', 'Window', 'Lab', 'Aktif'].every(k => lama[k] === baru[k])) return;
      letak_('Akses', Object.assign(lama || {}, baru)); n++;
    });
    semua_('Akses').forEach(x => { if (!ada[x.Email.toLowerCase()] && OWNER.indexOf(x.Email.toLowerCase()) < 0 && x.Aktif === 'Ya') { x.Aktif = ''; letak_('Akses', x); n++; } });
    if (n) log_(me, 'Akses', n + ' orang dikemas kini dari Employee');
    return {n: n};
  });
}

// PUSAT LAB · 4. Kes: borang Dr → accept → production → QC → dispatch → received.
// st: plan (di Planner) · in · prod · qc · out · shipped · received
const SELESAI_ = ['received'];
const KUNCI_SERVER_ = ['kod', 'email', 'masa', 'tMula', 'tHantar', 'tTerima', 'inv', 'hist', 'jejak'];   // medan yang app tak boleh ubah

function kesRow_(k) { return {Kod: k.kod, Status: k.st, Klinik: k.klinik, Dr: k.dr, Pesakit: k.p, RM: k.rm, Invois: (k.inv || {}).no || '', Ubah: kini_(), d: k}; }
function kesLetak_(k, lama) { return letak_('Kes', Object.assign(lama || {}, kesRow_(k))); }
const kesCari_ = kod => semua_('Kes').find(x => x.Kod === kod);

/** Muat data app Lab. Dr: kes dia sahaja. Lab / Ruby / owner: semua yang aktif + 60 hari lepas. */
function labMuat_(me) {
  perlu_(me.lab || me.dr, 'Lab');
  const ini = hariIni_(), set = set_(), had = me.lab ? 60 : 180;
  const kes = semua_('Kes').filter(x => (me.lab || x.d.email === me.email) && (SELESAI_.indexOf(x.Status) < 0 || bezaHari_(x.d.tTerima || x.d.masa || ini, ini) <= had))
    .map(x => Object.assign({}, x.d, {saya: x.d.email === me.email})).sort((a, b) => String(b.masa).localeCompare(String(a.masa)));
  const shp = me.lab ? semua_('Shp').map(x => Object.assign({}, x.d, {hari: x.d.tBil ? bezaHari_(x.d.tBil, ini) : 0})).filter(x => x.st !== 'paid' || x.hari <= 90).reverse() : [];
  if (!me.urus) delete set.syarikat;
  return {me: me, kes: kes, shp: shp, set: set, seq: Math.max(Number(set.kodAkhir) || 0, ASAL.kodMula - 1)};
}

/** Simpan perubahan daripada app. P = {baru, terima, plan, rate} (Dr) · {kes, shp} (lab). */
function labSimpan_(me, P) {
  perlu_(me.lab || me.dr, 'Lab'); P = P || {};
  const kodBaru = [], notis = [];
  kunci_(() => {
    (P.baru || []).forEach(x => { const k = kesBaru_(me, x); kodBaru.push({lama: x.kodSementara, kod: k.kod}); });
    const punya = kod => { const r = kesCari_(kod); if (!r || r.d.email !== me.email) throw new Error('Kes ' + kod + ' bukan kes anda'); return r; };
    (P.terima || []).forEach(kod => { const r = punya(kod); if (r.d.st !== 'shipped') return; tukarSt_(me, r.d, 'received'); kesLetak_(r.d, r); });
    (P.rate || []).forEach(x => { const r = punya(x.kod); r.d.bintang = Math.max(1, Math.min(5, Number(x.n) || 0)); r.d.ulasan = String(x.nota || '').slice(0, 300); kesLetak_(r.d, r); });
    (P.plan || []).forEach(x => { const r = punya(x.kod); if (!r.d.plan) return; Object.assign(r.d.plan, x.ok ? {st: 'approved'} : {st: 'doing', rev: (r.d.plan.rev || 0) + 1, komen: String(x.komen || '').slice(0, 500)}); kesLetak_(r.d, r); });
    if ((P.kes || []).length || (P.shp || []).length) perlu_(me.lab, 'Lab');
    (P.kes || []).forEach(x => { const n = kesUbah_(me, x); if (n) notis.push(n); });
    (P.shp || []).forEach(x => shpUbah_(me, x));
  });
  return Object.assign(labMuat_(me), {kodBaru: kodBaru, notis: notis});
}

function kesBaru_(me, x) {
  perlu_(me.dr, 'Submit case'); const f = x.f || {}, luar = f.asal === 'luar';
  if (!String(x.p || '').trim()) throw new Error('Nama pesakit kosong');
  const redo = String(x.redo || ''), asas = redo.split('-R')[0];
  let kod = redo ? asas + '-R' + (semua_('Kes').filter(r => r.Kod.indexOf(asas + '-R') === 0).length + 1) : 'L' + nombor_('kodAkhir', ASAL.kodMula);
  const k = {kod: kod, p: String(x.p).trim().slice(0, 120), i: String(x.i || '').slice(-4), dr: me.nama, email: me.email, klinik: luar ? 'Klinik luar' : 'PROSmile', dal: !luar, dept: x.dept, sum: String(x.sum || '').slice(0, 500), rm: rm_(x.rm),
    due: x.due || '', dueISO: x.dueISO || '', urg: !!x.urg, pct: Number(x.pct) || 0, sub: x.sub || '', file: x.sub === 'cloud', redo: redo, f: f, st: 'in', masa: kini_(), jejak: [['in', kini_(), me.nama]]};
  const o = f.or || {};
  if (x.dept === 'Ortho' && o.svc === 'Aligner planning') { k.st = 'plan'; k.plan = {st: luar ? 'pay' : 'new', fee: luar ? Number(set_().fee) : 0, slip: false, mula: luar ? '' : hariIni_(), U: '', L: '', ipr: '', att: '', link: '', nota: '', rev: 0, fail: []}; }
  kesLetak_(k); log_(me, 'Kes baru', kod + ' · ' + k.p); return k;
}
/** Tukar status + rekod masa setiap peringkat (untuk Analysis: di mana kes tersangkut). */
function tukarSt_(me, k, st) {
  if (k.st === st) return; k.st = st; k.jejak = (k.jejak || []).concat([[st, kini_(), me.nama]]).slice(-60);
  if (st === 'prod' && !k.tMula) k.tMula = kini_();
  if (st === 'shipped') k.tHantar = kini_();
  if (st === 'received') { k.tTerima = kini_(); k.tkh = hariIni_(); }
}
function kesUbah_(me, x) {
  const r = kesCari_(x.kod); if (!r) throw new Error('Kes ' + x.kod + ' tak dijumpai'); const k = r.d, stLama = k.st, stBaru = x.st, batch = k.batch;
  if (stLama === 'qc' && stBaru === 'out') perlu_(me.owner, 'Pass QC');
  if (stBaru === 'received' && stLama !== 'received') throw new Error('Dr yang sahkan terima, bukan lab');
  if (x.plan && k.plan && k.plan.st === 'pay' && x.plan.st !== 'pay') perlu_(me.owner, 'Sahkan bayaran plan');
  if (k.aligner && x.batch && batch && x.batch !== batch) k.hist = (k.hist || []).concat([{batch: batch, trays: (k.trays || []).length, hantar: k.tHantar || '', inv: (k.inv || {}).no || ''}]);   // batch lama disimpan, tak ditulis atas
  const invLama = k.aligner && x.batch !== batch ? null : k.inv, simpan = {}; KUNCI_SERVER_.forEach(m => { simpan[m] = k[m]; }); const rm = k.rm;
  Object.keys(x).forEach(m => { if (KUNCI_SERVER_.indexOf(m) < 0 && m !== 'saya' && m !== 'st') k[m] = x[m]; });
  if (!me.urus) k.rm = rm;   // harga: owner / Ruby sahaja
  if (invLama) k.inv = invLama; else delete k.inv;
  if (stBaru === 'prod' && stLama === 'in') { k.tiket = 'queue'; k.team = k.team || {D: '', P: '', F: ''}; }   // Print station cetak tiket
  tukarSt_(me, k, stBaru); kesLetak_(k, r);
  if (stBaru !== stLama) log_(me, stLama + ' → ' + stBaru, k.kod);
  return stBaru === 'shipped' && stLama !== 'shipped' && k.dal ? {kod: k.kod, p: k.p, dr: k.dr, sum: k.sum} : null;
}
function shpUbah_(me, x) {
  let r = semua_('Shp').find(s => s.ID === x.id && (s.d.kes || []).join() === (x.kes || []).join());
  if (!r) {   // penghantaran baru (klinik luar): nombor diberi server
    const n = 'S' + nombor_('shpAkhir', 101), d = {id: n, klinik: x.klinik, dr: x.dr, kes: x.kes, cara: x.cara, kurier: '', st: 'ready', slip: false, t: kini_()};
    letak_('Shp', {ID: n, Status: 'ready', Klinik: x.klinik, Ubah: kini_(), d: d}); return;
  }
  const d = r.d;
  if (d.st === 'ready' && x.st === 'billed') { invKeluar_(me, {shp: d, kurier: x.kurier}); return; }
  if (d.st === 'billed' && x.st === 'paid') { perlu_(me.owner, 'Sahkan bayaran'); invBayarNo_(me, d.inv, true); return; }
  if (d.slip && x.slip === false) { perlu_(me.owner, 'Tolak slip'); d.slip = false; const v = invCari_(d.inv); if (v) { v.d.slip = null; invLetak_(v.d, v); } letak_('Shp', Object.assign(r, {Ubah: kini_()})); }
}

function labSetSimpan_(me, o) {
  perlu_(me.owner, 'Settings');
  kunci_(() => { ['terms', 'sla', 'fee', 'batch', 'due', 'lambat', 'tier', 'syarikat'].forEach(k => { if (o && o[k] !== undefined) setSimpan_(k, o[k]); }); log_(me, 'Settings', Object.keys(o || {}).join(', ')); });
  return labMuat_(me);
}
/** Pindahkan kes daripada server Pusat lama (sekali). Kes yang dah ada tak disentuh. */
function labImport_(me, D) {
  perlu_(me.owner, 'Pindah data'); let n = 0, s = 0;
  kunci_(() => {
    (D.kes || []).forEach(x => { if (!x.kod || kesCari_(x.kod)) return; const k = Object.assign({}, x); delete k.saya; k.masa = k.masa || kini_(); k.email = String(k.email || '').toLowerCase(); k.jejak = [[k.st, kini_(), 'import']]; kesLetak_(k); n++; });
    (D.shp || []).forEach(x => { if (!x.id || semua_('Shp').some(r => r.ID === x.id)) return; const d = Object.assign({}, x); if (d.st !== 'ready') d.tBil = Utilities.formatDate(new Date(Date.now() - (Number(d.hari) || 0) * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); letak_('Shp', {ID: d.id, Status: d.st, Klinik: d.klinik, Ubah: kini_(), d: d}); s++; });
    const mx = Math.max.apply(null, [0].concat(semua_('Kes').map(r => Number((r.Kod.match(/^L(\d+)/) || [])[1]) || 0))); if (mx > (Number(set_().kodAkhir) || 0)) setSimpan_('kodAkhir', mx);
    const ms = Math.max.apply(null, [0].concat(semua_('Shp').map(r => Number(String(r.ID).slice(1)) || 0))); if (ms > (Number(set_().shpAkhir) || 0)) setSimpan_('shpAkhir', ms);
    log_(me, 'Import', n + ' kes, ' + s + ' penghantaran');
  });
  return {kes: n, shp: s};
}

// PUSAT LAB · 5. Invois lab. SATU KES = SATU INVOIS, tak kira siapa yang jana (lab staff, Pusat Lab, atau Ruby di Daily sale).
// Dalaman (PROSmile): keluar → ditolak dari Dr (hari pasang) → bayar 8065 ke 0244.   Klinik luar: keluar → slip → owner sahkan → bayar.
// st: keluar · bayar · batal
const invCari_ = no => semua_('Invois').find(x => x.No === no);
function invLetak_(v, lama) {
  return letak_('Invois', Object.assign(lama || {ID: v.id}, {No: v.no, Tarikh: v.t, Jenis: v.dal ? 'PROSmile' : 'Klinik luar', Klinik: v.klinik, Dr: v.dr, Pesakit: v.baris.map(b => b.p).filter((x, i, a) => a.indexOf(x) === i).join(', '), Jumlah: v.jum, Status: v.st, d: v}));
}
const jejakInv_ = (me, v, apa) => { v.log = (v.log || []).concat([[kini_(), me.nama, apa]]).slice(-40); };

/** Bina invois. Panggil dalam kunci_ sahaja. o = {kes: [row]} (dalaman) atau {shp, kurier} (klinik luar) atau {terus}. */
function invKeluar_(me, o) {
  let R = o.kes || [], kurier = 0, dal = true, klinik = 'PROSmile', dr, email = '', baris;
  if (o.shp) {
    if (o.kurier === '' || o.kurier === undefined || !(Number(o.kurier) >= 0)) throw new Error('Isi kos courier dulu');
    kurier = rm_(o.kurier); dal = false; klinik = o.shp.klinik; R = o.shp.kes.map(kesCari_).filter(Boolean); if (!R.length) throw new Error('Kes dalam penghantaran tak dijumpai');
  }
  const ada = R.find(r => r.d.inv); if (ada) return invCari_(ada.d.inv.no).d;   // dah dijana orang lain
  if (o.terus) { const t = o.terus; dr = t.dr; email = t.email || ''; baris = [{kod: '', p: t.p, sum: t.sum, rm: t.rm}]; }
  else { dr = R[0].d.dr; email = R[0].d.email; baris = R.map(r => ({kod: r.d.kod, p: r.d.p, sum: r.d.dept + ' · ' + r.d.sum, rm: rm_(r.d.rm)})); }
  if (baris.some(b => !(b.rm > 0)) && !R.every(r => r.d.redo)) throw new Error('HARGA_KOSONG:' + baris.filter(b => !(b.rm > 0)).map(b => b.kod).join(','));
  const s = set_(), no = s.invAwal + nombor_('invAkhir', Number(s.invMula));
  const v = {id: id_('V'), no: no, t: hariIni_(), dal: dal, klinik: klinik, dr: dr, email: email, baris: baris, kurier: kurier, jum: rm_(baris.reduce((a, b) => a + b.rm, 0) + kurier), st: 'keluar', oleh: me.nama, ingat: 0};
  if (dal && !v.jum) { v.st = 'bayar'; v.byr = {t: hariIni_(), oleh: 'RM 0'}; }   // redo percuma: tiada apa nak ditolak atau dibayar
  jejakInv_(me, v, 'Invois dijana'); invLetak_(v);
  R.forEach(r => { r.d.inv = {no: no, st: v.st}; kesLetak_(r.d, r); });
  if (o.shp) { const h = semua_('Shp').find(x => x.ID === o.shp.id); Object.assign(h.d, {kurier: kurier, st: 'billed', tBil: hariIni_(), inv: no}); letak_('Shp', Object.assign(h, {Status: 'billed', Ubah: kini_()})); }
  log_(me, 'Jana invois', no + ' · RM ' + v.jum.toFixed(2)); return v;
}
/** Salin status invois ke kes & penghantaran supaya semua skrin nampak benda sama. */
function invSegar_(v) {
  v.baris.forEach(b => { const r = b.kod && kesCari_(b.kod); if (!r) return; const kini = r.d.inv && r.d.inv.no === v.no; if (v.st === 'batal') { if (kini) delete r.d.inv; } else if (kini) r.d.inv = {no: v.no, st: v.st, tolak: v.tolak ? v.tolak.t : ''}; kesLetak_(r.d, r); });
  const h = semua_('Shp').find(x => x.d.inv === v.no); if (h) { h.d.st = v.st === 'bayar' ? 'paid' : v.st === 'batal' ? 'ready' : 'billed'; if (v.st === 'batal') { delete h.d.inv; h.d.tBil = ''; h.d.kurier = ''; } h.d.slip = !!v.slip && v.st === 'keluar'; letak_('Shp', Object.assign(h, {Status: h.d.st, Ubah: kini_()})); }
}

/** Jana untuk satu kes. o = {kod, rm (kalau harga kosong), kurier (klinik luar)}. Kalau dah ada, pulangkan yang sama. */
function invJana_(me, o) {
  perlu_(me.lab, 'Jana invois'); let v, sedia = false;
  kunci_(() => {
    const r = kesCari_(o.kod); if (!r) throw new Error('Kes ' + o.kod + ' tak dijumpai');
    if (r.d.inv) { v = invCari_(r.d.inv.no).d; sedia = true; return; }
    if (r.d.st === 'plan') throw new Error('Kes ni masih di Planner');
    if (Number(o.rm) > 0 && (!(r.d.rm > 0) || me.urus)) { if (rm_(o.rm) !== r.d.rm) log_(me, 'Harga', r.d.kod + ': RM ' + (r.d.rm || 0) + ' → RM ' + rm_(o.rm)); r.d.rm = rm_(o.rm); }
    if (r.d.dal) v = invKeluar_(me, {kes: [r]});
    else { const h = semua_('Shp').find(x => x.d.st === 'ready' && x.d.kes.indexOf(o.kod) >= 0); if (!h) throw new Error('Kes klinik luar: dispatch dulu, baru jana invois'); v = invKeluar_(me, {shp: h.d, kurier: o.kurier}); }
  });
  return {inv: v, sedia: sedia};
}
/** Kerja lab tanpa kes dalam sistem (contoh one-day dentistry, Dr tak sempat submit). Ruby / lab isi sendiri. */
function invJanaTerus_(me, o) {
  perlu_(me.lab, 'Jana invois'); const t = {p: String(o.p || '').trim().slice(0, 120), dr: String(o.dr || '').trim(), email: String(o.email || '').toLowerCase(), sum: String(o.sum || '').trim().slice(0, 300), rm: rm_(o.rm)};
  if (!t.p || !t.sum || !(t.rm > 0)) throw new Error('Isi nama pesakit, kerja dan jumlah');
  let v; kunci_(() => { v = invKeluar_(me, {terus: t}); }); return {inv: v, sedia: false};
}

/** Semua yang perlu untuk skrin invois. Dr nampak invois sendiri sahaja. */
function invSenarai_(me) {
  perlu_(me.lab || me.dr, 'Invois'); const ini = hariIni_(), s = set_();
  const L = semua_('Invois').map(x => x.d).filter(v => (me.lab || v.dal && v.email === me.email) && (v.st === 'keluar' || bezaHari_(v.t, ini) <= 366)).map(v => Object.assign({}, v, {hari: bezaHari_(v.t, ini)})).reverse();
  if (!me.lab) return {list: L, belum: [], me: me, terms: s.terms};
  const belum = semua_('Kes').map(x => x.d).filter(k => !k.inv && k.st !== 'plan' && bezaHari_(k.masa || ini, ini) <= 366)
    .map(k => ({kod: k.kod, p: k.p, dr: k.dr, email: k.email, klinik: k.klinik, dal: k.dal, sum: k.dept + ' · ' + k.sum, rm: k.rm, st: k.st, redo: !!k.redo, t: (k.tHantar || k.masa || '').slice(0, 10), hantar: !!k.tHantar, hari: bezaHari_(k.tHantar || k.masa || ini, ini)}));
  return {list: L, belum: belum, me: me, terms: s.terms, lambat: s.lambat, syarikat: s.syarikat};
}

/** Ruby tolak dari Dr pada hari pesakit pasang. Ditanda dulu di sini supaya tak ditolak dua kali. o = {t, dr, so} */
function invTolak_(me, no, o) {
  perlu_(me.urus, 'Tolak dari Dr'); let v;
  kunci_(() => { const r = invCari_(no); if (!r) throw new Error('Invois tak dijumpai'); v = r.d; if (v.st === 'batal') throw new Error(no + ' dah dibatalkan'); if (!v.dal) throw new Error('Invois klinik luar tak ditolak dari Dr'); if (v.tolak) throw new Error(no + ' dah ditolak pada ' + v.tolak.t + ' oleh ' + v.tolak.oleh);
    v.tolak = {t: String(o.t).slice(0, 10), dr: String(o.dr || ''), so: String(o.so || ''), oleh: me.nama}; jejakInv_(me, v, 'Ditolak dari Dr · sale ' + v.tolak.t); invLetak_(v, r); invSegar_(v); });
  return v;
}
function invTolakBatal_(me, no) {
  perlu_(me.urus, 'Tolak dari Dr'); let v = null;
  kunci_(() => { const r = invCari_(no); if (!r || !r.d.tolak) return; v = r.d; delete v.tolak; jejakInv_(me, v, 'Tolakan dibatalkan'); invLetak_(v, r); invSegar_(v); }); return v;
}

/** Slip bayaran (gambar / PDF). */
function invSlip_(me, no, nama, jenis, b64) {
  perlu_(me.lab, 'Slip'); if (!/^(image\/|application\/pdf)/.test(jenis)) throw new Error('Gambar atau PDF sahaja');
  const id = failSimpan_('Slip ' + no + ' ' + nama, jenis, b64); let v;
  kunci_(() => { const r = invCari_(no); if (!r) throw new Error('Invois tak dijumpai'); v = r.d; v.slip = {id: id, t: kini_(), oleh: me.nama}; jejakInv_(me, v, 'Slip dimuat naik'); invLetak_(v, r); invSegar_(v); }); return v;
}
function invSlipLihat_(me, no) { perlu_(me.lab, 'Slip'); const r = invCari_(no); if (!r || !r.d.slip) throw new Error('Tiada slip'); return failBaca_(r.d.slip.id); }

/** Tanda bayar. Dalaman: owner / Ruby (transfer 8065 → 0244). Klinik luar: owner sahaja. */
function invBayar_(me, no, ya) { let v; kunci_(() => { v = invBayarNo_(me, no, ya); }); return v; }
function invBayarNo_(me, no, ya) {
  const r = invCari_(no); if (!r) throw new Error('Invois tak dijumpai'); const v = r.d; perlu_(v.dal ? me.urus : me.owner, 'Sahkan bayaran'); if (v.st === 'batal') throw new Error(no + ' dah dibatalkan');
  v.st = ya === false ? 'keluar' : 'bayar'; v.byr = ya === false ? null : {t: hariIni_(), oleh: me.nama}; jejakInv_(me, v, ya === false ? 'Bayaran dibatalkan' : 'Dibayar'); invLetak_(v, r); invSegar_(v); log_(me, v.st === 'bayar' ? 'Invois dibayar' : 'Bayaran dibatalkan', no); return v;
}
function invIngat_(me, no) { perlu_(me.lab, 'Reminder'); let v; kunci_(() => { const r = invCari_(no); v = r.d; v.ingat = (v.ingat || 0) + 1; v.ingatT = hariIni_(); jejakInv_(me, v, 'Reminder ke-' + v.ingat); invLetak_(v, r); }); return v; }
/** Batal: owner sahaja, sebab wajib. Nombor kekal dalam rekod, kes boleh dijana semula. */
function invBatal_(me, no, sebab) {
  perlu_(me.owner, 'Batal invois'); if (!String(sebab || '').trim()) throw new Error('Tulis sebab'); let v;
  kunci_(() => { const r = invCari_(no); if (!r) throw new Error('Invois tak dijumpai'); v = r.d; if (v.tolak) throw new Error('Batalkan tolakan Dr dulu'); if (v.st === 'bayar') throw new Error('Invois dah dibayar'); v.st = 'batal'; v.sebab = String(sebab).slice(0, 200); jejakInv_(me, v, 'Dibatalkan: ' + v.sebab); invLetak_(v, r); invSegar_(v); log_(me, 'Batal invois', no + ' · ' + v.sebab); }); return v;
}

// PUSAT LAB · 6. Fail dalam Drive (slip, video plan) dan PDF invois.
function folder_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('FOLDER'); if (id) try { return DriveApp.getFolderById(id); } catch (e) {}
  const f = DriveApp.createFolder('Pusat Lab'); p.setProperty('FOLDER', f.getId()); return f;
}
function failSimpan_(nama, jenis, b64) {
  if (!b64 || b64.length > 38e6) throw new Error('Fail kosong atau terlalu besar (had 25 MB)');
  return folder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), jenis, String(nama).replace(/[\\/:*?"<>|]/g, ' ').slice(0, 120))).getId();
}
function failBaca_(id) { const b = DriveApp.getFileById(id).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()); }

function labFailNaik_(me, kod, nama, jenis, b64) {
  perlu_(me.owner, 'Upload plan'); const id = failSimpan_(kod + ' ' + nama, jenis, b64);
  kunci_(() => { const r = kesCari_(kod); if (!r || !r.d.plan) throw new Error('Kes tak dijumpai'); r.d.plan.fail = (r.d.plan.fail || []).concat([{id: id, nama: String(nama).slice(0, 80), jenis: jenis}]); kesLetak_(r.d, r); });
  return labMuat_(me);
}
function labFailAmbil_(me, kod, id) {
  const r = kesCari_(kod); if (!r || !(me.lab || r.d.email === me.email) || !((r.d.plan || {}).fail || []).some(f => f.id === id)) throw new Error('Fail tak dijumpai'); return failBaca_(id);
}

const e_ = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
function invHtml_(v, s) {
  const c = s.syarikat || {}, m = n => 'RM ' + rm_(n).toFixed(2), td = 'style="padding:9px 6px;border-bottom:1px solid #ddd"';
  const rows = v.baris.map(b => '<tr><td ' + td + '>' + e_(b.kod || '-') + '</td><td ' + td + '><b>' + e_(b.p) + '</b><br>' + e_(b.sum) + '</td><td ' + td + ' align="right">' + m(b.rm) + '</td></tr>').join('') + (v.kurier ? '<tr><td ' + td + '></td><td ' + td + '>Courier</td><td ' + td + ' align="right">' + m(v.kurier) + '</td></tr>' : '');
  return '<html><body style="font-family:Arial,sans-serif;font-size:12px;color:#111"><table width="100%"><tr><td><div style="font-size:20px;font-weight:bold">' + e_(c.n || 'Bobby Dental Lab') + '</div>' + (c.reg ? e_(c.reg) + '<br>' : '') + e_(c.a).replace(/\n/g, '<br>') + (c.tel ? '<br>' + e_(c.tel) : '') + '</td><td align="right" valign="top"><div style="font-size:20px;font-weight:bold">INVOICE</div><b>' + e_(v.no) + '</b><br>' + e_(v.t) + '</td></tr></table><hr>' +
    '<p>Bill to: <b>' + e_(v.dal ? 'PROSmile Kuantan' : v.klinik) + '</b><br>Doctor: ' + e_(v.dr) + '</p><table width="100%" cellspacing="0"><tr><th align="left" ' + td + '>Case</th><th align="left" ' + td + '>Patient and work</th><th align="right" ' + td + '>Amount</th></tr>' + rows + '<tr><td></td><td align="right" style="padding:12px 6px"><b>Total</b></td><td align="right" style="padding:12px 6px;font-size:15px"><b>' + m(v.jum) + '</b></td></tr></table>' +
    (v.st === 'bayar' ? '<p><b>PAID</b> ' + e_((v.byr || {}).t) + '</p>' : v.dal ? '<p>Internal invoice. Payment by transfer from clinic account to lab account.</p>' : '<p>Payment within ' + Number(s.terms) + ' days. Please write ' + e_(v.no) + ' in the transfer reference.' + (c.bank ? '<br><b>' + e_(c.bank).replace(/\n/g, '<br>') + '</b>' : '') + '</p>') + '</body></html>';
}
function invPdf_(me, no) {
  const r = invCari_(no); if (!r || !(me.lab || r.d.dal && r.d.email === me.email)) throw new Error('Invois tak dijumpai');
  return Utilities.base64Encode(Utilities.newBlob(invHtml_(r.d, set_()), 'text/html', no + '.html').getAs('application/pdf').getBytes());
}

// Practice mode Lab · data contoh + watak. Disambung selepas kod server oleh build_latih_lab.py.
const KUNCI_DB = 'psPusatLabDB', ORANG = {owner: ['bobby@latih', 'Dr Bobby', 'owner', 'Ya'], ruby: ['ruby@latih', 'Ruby', 'manager', 'Ya'], staf: ['daus@latih', 'Daus', 'staf', 'Ya'], drlain: ['yasrin@latih', 'Dr Yasrin', 'dr', '']};
function benih() {
  Object.keys(TAB).forEach(n => { TIRUAN.tab[n] = [TAB[n].slice()]; }); TIRUAN.fail = {}; TIRUAN.cache = {}; MEMO_ = {};
  Object.keys(ORANG).forEach(k => { const o = ORANG[k]; letak_('Akses', {Email: o[0], Nama: o[1], Window: o[2], Lab: o[3], Aktif: 'Ya'}); });
  const h = n => Utilities.formatDate(new Date(Date.now() - n * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm'), tk = n => { const d = new Date(Date.now() + 288e5 + n * 864e5); return d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]; };
  const E = {'Dr Bobby': 'bobby@latih', 'Dr Yasrin': 'yasrin@latih'}, T = {D: '', P: '', F: ''}, me = bentukSaya_(orang_('bobby@latih'));
  const X = (kod, p, dr, kl, dept, sum, st, rm, hari, o) => { const j = {in: ['in'], plan: ['in'], prod: ['in', 'prod'], qc: ['in', 'prod', 'qc'], out: ['in', 'prod', 'qc', 'out'], shipped: ['in', 'prod', 'qc', 'out', 'shipped'], received: ['in', 'prod', 'qc', 'out', 'shipped', 'received']}[st], jejak = j.map((s, i) => [s, h(Math.max(0, hari - i * hari / Math.max(1, j.length) * (i === 1 ? .4 : 1))), dr]);
    kesLetak_(Object.assign({kod, p, i: '1234', dr, email: E[dr] || '', klinik: kl, dal: kl === 'PROSmile', dept, sum, st, rm, due: tk(3), file: true, sub: 'cloud', masa: h(hari), tHantar: /shipped|received/.test(st) ? jejak[4][1] : undefined, tTerima: st === 'received' ? jejak[5][1] : undefined, tkh: st === 'received' ? h(0).slice(0, 10) : undefined, jejak, team: st === 'in' || st === 'plan' ? undefined : T, sg: st === 'prod' ? 1 : undefined, chk: st === 'out' ? [] : undefined}, o || {})); };
  X('L1031', 'Patient K', 'Dr Yasrin', 'PROSmile', 'Fixed', 'Fabricate · Crown 36 · Zirconia · A2', 'in', 250, 1);
  X('L1032', 'Patient M', 'Dr Hana', 'Klinik Sinar', 'Removable', 'Denture · Acrylic 3D Print · 6 teeth', 'in', 480, 1, {sub: 'model', file: false, urg: true, pct: 70});
  X('L1012', 'Patient D', 'Dr Bobby', 'PROSmile', 'Fixed', 'Fabricate · Crown 36 · Zirconia · A2', 'prod', 250, 4);
  X('L1019', 'Patient L', 'Dr Yasrin', 'PROSmile', 'Fixed', 'Veneer 11, 21 · 3D Printed · A1', 'prod', 360, 2, {sg: 3, foto: true});
  X('L1020', 'Patient N', 'Dr Lim', 'Klinik Ceria', 'Removable', 'Night guard 2.0 mm · Upper', 'prod', 120, 3, {sg: 0});
  X('L1010', 'Patient A', 'Dr Bobby', 'PROSmile', 'Removable', 'Denture · Acrylic 3D Print · 14 teeth', 'qc', 600, 6);
  X('L1005', 'Patient E', 'Dr Bobby', 'PROSmile', 'Ortho', 'Retainer · Essix · Upper + Lower', 'out', 100, 3);
  X('L1001', 'Patient R', 'Dr Amir', 'Klinik Mesra', 'Fixed', 'Fabricate · Crown 46 · PFM · A3', 'out', 200, 5);
  X('L1002', 'Patient B', 'Dr Bobby', 'PROSmile', 'Fixed', 'Crown 26 · 3D Printed · A3', 'shipped', 200, 5, {cara: 'PROSmile box'});
  X('L0988', 'Patient G', 'Dr Yasrin', 'PROSmile', 'Removable', 'Repair · Add tooth', 'received', 62, 9); X('L0995', 'Patient F', 'Dr Amir', 'Klinik Mesra', 'Fixed', 'Crown 14 · Zirconia · A3', 'shipped', 250, 8, {cara: 'Courier · JT6300098'});
  X('L0990', 'Patient T', 'Dr Hana', 'Klinik Sinar', 'Fixed', 'Crown 11 · Emax · A1', 'received', 345, 30); X('L0980', 'Patient S', 'Dr Bobby', 'PROSmile', 'Fixed', 'Crown 26 · Zirconia · A3', 'received', 250, 14);
  const pl = (st, o) => Object.assign({st, fee: 0, slip: false, mula: h(2).slice(0, 10), U: '', L: '', ipr: '', att: '', link: '', nota: '', rev: 0, fail: []}, o || {});
  X('L1027', 'Patient AC', 'Dr Yasrin', 'PROSmile', 'Ortho', 'Aligner planning · Upper + Lower', 'plan', 0, 2, {plan: pl('new')}); X('L1022', 'Patient AE', 'Dr Bobby', 'PROSmile', 'Ortho', 'Aligner planning · Upper + Lower', 'plan', 0, 5, {plan: pl('review', {U: '18', L: '18', hantar: h(1).slice(0, 10), link: 'https://example.com/plan'})});
  X('L1009', 'Patient P', 'Dr Bobby', 'PROSmile', 'Ortho', 'Aligner · Batch 2 · Upper + Lower', 'prod', 0, 6, {aligner: true, batch: 2, arch: 'UL', trays: [5, 5, 4, 3, 3, 3, 1, 1, 0, 0], hist: [{batch: 1, trays: 10, hantar: h(70), inv: ''}], plan: pl('prod', {U: '28', L: '26'})});
  setSimpan_('kodAkhir', 1040); setSimpan_('shpAkhir', 113);
  [['S112', 'Klinik Mesra', 'Dr Amir', 'L0995', 'J&T JT6300098', 7], ['S113', 'Klinik Sinar', 'Dr Hana', 'L0990', 'J&T JT6300041', 28]].forEach(s => letak_('Shp', {ID: s[0], Status: 'ready', Klinik: s[1], Ubah: kini_(), d: {id: s[0], klinik: s[1], dr: s[2], kes: [s[3]], cara: s[4], kurier: '', st: 'ready', slip: false, t: h(s[5])}}));
  const v = invJana_(me, {kod: 'L0990', kurier: 12}).inv, r = invCari_(v.no); r.d.t = h(20).slice(0, 10); invLetak_(r.d, r); const w = invJana_(me, {kod: 'L0980'}).inv; invTolak_(me, w.no, {t: h(3), dr: 'x', so: 'x'}); simpanDB();
}
function simpanDB() { try { localStorage.setItem(KUNCI_DB, JSON.stringify({v: 1, tab: TIRUAN.tab})); } catch (e) {} }
function muatDB() { try { const z = JSON.parse(localStorage.getItem(KUNCI_DB) || 'null'); if (z && z.v === 1) { TIRUAN.tab = z.tab; return; } } catch (e) {} benih(); }
muatDB();
return {
  call(watak, fn, args) { MEMO_ = {}; const me = bentukSaya_(orang_((ORANG[watak] || ORANG.owner)[0])), r = API[fn].apply(null, [me].concat(JSON.parse(JSON.stringify(args || [])))); simpanDB(); return JSON.parse(JSON.stringify(r === undefined ? null : r)); },
  semula() { benih(); }
};

})();
