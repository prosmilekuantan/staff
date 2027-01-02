/* DIJANA oleh build_latih_lab.py · jangan ubah di sini. Practice mode Lab: tiada apa dihantar ke server. */
window.LATIHLAB = (function () {
// Tiruan Google Sheet / Drive dalam memori. Guna untuk ujian (node) dan Practice mode (browser).
const TIRUAN = {tab: {}, fail: {}, prop: {SHEET: 'x', FOLDER: 'f'}, cache: {}};
const _tab = n => ({
  getDataRange: () => ({getValues: () => TIRUAN.tab[n].map(r => r.slice())}), getLastRow: () => TIRUAN.tab[n].length,
  getRange: (r, c, nr, nc) => { const o = {setNumberFormat: () => o, setFontWeight: () => o, setValues: v => { v.forEach((row, i) => { const R = r - 1 + i; while (TIRUAN.tab[n].length <= R) TIRUAN.tab[n].push([]); row.forEach((x, j) => { TIRUAN.tab[n][R][c - 1 + j] = String(x); }); }); return o; }}; return o; },
  deleteRow: r => TIRUAN.tab[n].splice(r - 1, 1), setFrozenRows: () => {}
});
const SpreadsheetApp = {openById: () => ({getSheetByName: n => TIRUAN.tab[n] ? _tab(n) : null, insertSheet: n => { TIRUAN.tab[n] = []; return _tab(n); }}), flush: () => {}};
const PropertiesService = {getScriptProperties: () => ({getProperty: k => TIRUAN.prop[k] || null, setProperty: (k, v) => { TIRUAN.prop[k] = v; }})};
const CacheService = {getScriptCache: () => ({get: k => TIRUAN.cache[k] || null, put: (k, v) => { TIRUAN.cache[k] = v; }, remove: k => { delete TIRUAN.cache[k]; }})};
const LockService = {getScriptLock: () => ({waitLock: () => {}, releaseLock: () => {}})};
let _uid = 0;
const Utilities = {
  formatDate: (d, z, f) => { const s = new Date(d.getTime() + 288e5).toISOString(); return f.length > 10 ? s.slice(0, 10) + ' ' + s.slice(11, 16) : s.slice(0, 10); },
  DigestAlgorithm: {SHA_256: 1}, computeDigest: (a, s) => { const o = []; for (let i = 0; i < 32; i++) { let h = 2166136261 ^ (i * 7919); for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); o.push(h & 127); } return o; },   // tiruan sahaja
  getUuid: () => (Math.random().toString(16).slice(2, 10).padEnd(8, '0') + (++_uid).toString(16) + Date.now().toString(16) + Math.random().toString(16).slice(2) + '00000000000000').slice(0, 32),
  base64Decode: s => s, base64Encode: s => s, newBlob: (b, t, n) => ({b, t, n, getAs: () => ({getBytes: () => 'PDF:' + b}), getContentType: () => t, getBytes: () => b, getDataAsString: () => b})
};
const _folder = () => ({getId: () => 'f', createFolder: _folder, createFile: b => { const id = 'F' + Date.now().toString(36) + (++_uid); TIRUAN.fail[id] = b; return {getId: () => id}; }});
const DriveApp = {getFolderById: _folder, getFileById: id => ({getBlob: () => TIRUAN.fail[id], setTrashed: () => { delete TIRUAN.fail[id]; }})};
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
  Klien: ['ID', 'Jenis', 'Nama', 'Klinik', 'Email', 'Aktif', 'Data'],
  Denture: ['ID', 'Status', 'Dr', 'Pesakit', 'Ubah', 'Data'],
  Tetap: ['Kunci', 'Nilai'],
  Sesi: ['Hash', 'Email', 'Dibuat', 'Nama', 'Gambar'],
  Log: ['Masa', 'Siapa', 'Aksi', 'Butir']
};
// Nilai asal. Semua boleh diubah dalam Pusat Lab › Settings.
const ASAL = {terms: 14, sla: 3, fee: 350,   // plan aligner, termasuk refinement pertama (alnRef)
  batch: 10, due: 7, invAwal: 'INV', invMula: 1001, kodMula: 1041, lambat: 7,
  alnPct: 80, alnAwal: 2, alnHari: 10, alnAmbil: 6, alnRm: 50, alnAks: 200, alnRef: 1,
  hadDr: 1000, hadKlinik: 3000, hadHari: 30, tutup: {on: false, siapa: 'luar', hingga: '', teks: ''},
  dentTambah: 50, dentLama: 30,   // denture: tambahan atas kos lab setiap visit (RM) · amaran item siap tapi belum digunakan (hari)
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

/** Tab. Kalau versi baru tambah tab, ia dibuat sendiri (tak perlu run setup semula). */
function tab_(n) {
  const b = buku_(), s = b.getSheetByName(n); if (s) return s;
  const t = b.insertSheet(n); t.getRange(1, 1, 1, TAB[n].length).setValues([TAB[n]]).setFontWeight('bold'); t.setFrozenRows(1); return t;
}
/** Semua row satu tab → [{kolum: teks, d: objek Data, _r: nombor row}]. Dibaca sekali setiap panggilan. */
function semua_(n) {
  if (MEMO_[n]) return MEMO_[n];
  const v = tab_(n).getDataRange().getValues(), h = v.shift();
  return MEMO_[n] = v.map((r, i) => {
    const o = {_r: i + 2}; h.forEach((k, j) => { o[k] = String(r[j] === null ? '' : r[j]); });
    if (o.Data !== undefined) { try { o.d = JSON.parse(o.Data || '{}'); } catch (e) { o.d = {}; } delete o.Data; }
    return o;
  }).filter(o => o[h[0]]);
}
/** Tambah (tiada _r) atau kemas kini satu row. */
function letak_(n, o) {
  const s = tab_(n), L = semua_(n), baru = !o._r;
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
  const o = JSON.parse(JSON.stringify(ASAL)); semua_('Tetap').forEach(r => { try { o[r.Kunci] = JSON.parse(r.Nilai); } catch (e) {} });
  if (Number(o.fee) === 300 && !o.feeBaru) o.fee = ASAL.fee;   // harga lama RM300 yang tersimpan sebelum 2027. Owner masih boleh set 300 dalam Settings
  return o;
}
function setSimpan_(k, v) { const r = semua_('Tetap').find(x => x.Kunci === k) || {Kunci: k}; r.Nilai = JSON.stringify(v); letak_('Tetap', r); }
/** Nombor seterusnya (kes / invois). Panggil dalam kunci_ sahaja. */
function nombor_(k, mula) { const s = set_(), n = Math.max(Number(s[k]) || 0, mula - 1) + 1; setSimpan_(k, n); return n; }

// PUSAT LAB · 3. Pintu masuk (API), login Google, sesi dan akses.
const API = {
  labMuat: labMuat_, labSimpan: labSimpan_, labSetSimpan: labSetSimpan_, labImport: labImport_, labAkses: labAkses_, labAksesSync: labAksesSync_,
  labFailNaik: labFailNaik_, labFailAmbil: labFailAmbil_, labFotoNaik: labFotoNaik_, labFoto: labFoto_,
  invSenarai: invSenarai_, invJana: invJana_, invJanaTerus: invJanaTerus_, invTolak: invTolak_, invTolakBatal: invTolakBatal_,
  invSlip: invSlip_, invSlipLihat: invSlipLihat_, invBayar: invBayar_, invIngat: invIngat_, invBatal: invBatal_, invPdf: invPdf_,
  klienPilih: klienPilih_, klienSenarai: klienSenarai_, klienSimpan: klienSimpan_, klienKawal: klienKawal_, labTutupSimpan: labTutupSimpan_,
  alnHantar: alnHantar_, alnTrack: alnTrack_, alnBuat: alnBuat_,
  dentMuat: dentMuat_, dentSimpan: dentSimpan_, dentTakPerlu: dentTakPerlu_, dentHantar: dentHantar_, dentUndur: dentUndur_, dentBatal: dentBatal_,
  dentBayar: dentBayar_, dentBatalBayar: dentBatalBayar_, dentMinta: dentMinta_, dentLulus: dentLulus_,
  notiMuat: notiMuat_, notiSimpan: notiSimpan_, notiUji: notiUji_, notiSambung: notiSambung_
};
function doPost(e) {
  let out; MEMO_ = {}; NOTI_ = [];
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.action === 'login') out = login_(q.idToken);
    else if (q.action === 'logout') out = logout_(q.sid);
    else if (q.action === 'kabar') out = notiMasuk_(q.kunci, q.L);   // noti dari server PROSmile
    else {
      const me = saya_(q.sid), fn = Object.prototype.hasOwnProperty.call(API, q.action) && API[q.action];
      if (!fn) throw new Error('Fungsi tiada: ' + q.action);
      out = fn.apply(null, [me].concat(q.args || []));
      try { notiHantar_(); } catch (x) { try { log_(me, 'Noti gagal', x.message); } catch (y) {} }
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
    if (a.Luar) { const r = drLuar_(email); r.d.login = hariIni_(); letak_('Klien', r); }
  });
  return {sid: sid, email: email, name: a.Nama, role: a.Window, luar: !!a.Luar, picture: g.picture || ''};
}
function logout_(sid) {
  const h = hash_(sid); CacheService.getScriptCache().remove('s' + h);
  kunci_(() => { const r = semua_('Sesi').find(x => x.Hash === h); if (r) buku_().getSheetByName('Sesi').deleteRow(r._r); });
}
/** Employee PROSmile dahulu, kemudian Dr klinik luar (Pusat Lab › Clients). */
const orang_ = email => semua_('Akses').find(x => x.Email.toLowerCase() === email && x.Aktif === 'Ya') || drMasuk_(email);
function drMasuk_(email) { const r = drLuar_(email); return r && r.Aktif === 'Ya' ? {Email: r.Email, Nama: r.Nama, Window: 'dr', Lab: '', Luar: true, Klinik: r.Klinik} : null; }
/** Siapa yang panggil. Akses disemak setiap kali. */
function saya_(sid) {
  if (!sid) throw new Error('SESSION_EXPIRED');
  const c = CacheService.getScriptCache(), h = hash_(sid); let email = c.get('s' + h);
  if (!email) { const had = hadSesi_(), r = semua_('Sesi').find(x => x.Hash === h && x.Dibuat >= had); if (!r) throw new Error('SESSION_EXPIRED'); email = r.Email; c.put('s' + h, email, 3600); }
  const a = orang_(email); if (!a) throw new Error('SESSION_EXPIRED');
  return bentukSaya_(a);
}
function bentukSaya_(a) {
  const w = a.Window; return {email: a.Email.toLowerCase(), nama: a.Nama, win: w, owner: w === 'owner', urus: w === 'owner' || w === 'manager', lab: w === 'owner' || w === 'manager' || a.Lab === 'Ya', dr: w === 'dr' || w === 'owner', luar: !!a.Luar, klinik: a.Klinik || ''};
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
const KUNCI_SERVER_ = ['kod', 'email', 'masa', 'tMula', 'tHantar', 'tTerima', 'inv', 'hist', 'jejak', 'dent', 'guna'];   // medan yang app tak boleh ubah

function kesRow_(k) { return {Kod: k.kod, Status: k.st, Klinik: k.klinik, Dr: k.dr, Pesakit: k.p, RM: k.rm, Invois: (k.inv || {}).no || '', Ubah: kini_(), d: k}; }
function kesLetak_(k, lama) { return letak_('Kes', Object.assign(lama || {}, kesRow_(k))); }
const kesCari_ = kod => semua_('Kes').find(x => x.Kod === kod);

/** Muat data app Lab. Dr: kes dia sahaja. Lab / Ruby / owner: semua yang aktif + 60 hari lepas. */
function labMuat_(me) {
  perlu_(me.lab || me.dr, 'Lab'); try { alnIngat_(me); } catch (e) {}
  const ini = hariIni_(), set = set_(), had = me.lab ? 60 : 180;
  const kes = semua_('Kes').filter(x => (me.lab || x.d.email === me.email) && (SELESAI_.indexOf(x.Status) < 0 || (x.d.aligner && !x.d.tamat) || bezaHari_(x.d.tTerima || x.d.masa || ini, ini) <= had))
    .map(x => Object.assign({}, x.d, {saya: x.d.email === me.email}, x.d.aligner ? {aln: alnStatus_(x.d, set)} : {}, me.lab || (x.d.plan || {}).st === 'stl' ? {} : {stl: undefined})).sort((a, b) => String(b.masa).localeCompare(String(a.masa)));
  const shp = me.lab ? semua_('Shp').map(x => Object.assign({}, x.d, {hari: x.d.tBil ? bezaHari_(x.d.tBil, ini) : 0})).filter(x => x.st !== 'paid' || x.hari <= 90).reverse() : [];
  const bank = (set.syarikat || {}).bank || '', hantar = me.luar ? hantarBoleh_({luar: true, klinik: me.klinik, email: me.email}, set) : me.lab ? null : hantarBoleh_({luar: false}, set);
  if (!me.urus) delete set.syarikat; if (!me.lab) { delete set.tier; delete set.hadKlinik; }
  return {me: me, kes: kes, shp: shp, set: set, hantar: hantar, bank: me.luar ? bank : '', seq: Math.max(Number(set.kodAkhir) || 0, ASAL.kodMula - 1)};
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
    (P.plan || []).forEach(x => { const r = punya(x.kod); if (!r.d.plan) return; Object.assign(r.d.plan, x.ok ? {st: 'approved', buat: x.buat === 'dr' && !r.d.dal ? 'dr' : ''} : {st: 'doing', rev: (r.d.plan.rev || 0) + 1, komen: String(x.komen || '').slice(0, 500)}); kesLetak_(r.d, r); noti_(me, notiOwner_(), 'planjawab', x.ok ? 'Plan approved' : 'Plan: changes asked', x.kod + ' · ' + me.nama + (x.ok && r.d.plan.buat === 'dr' ? ' · wants the STL files' : '')); });
    if ((P.kes || []).length || (P.shp || []).length) perlu_(me.lab, 'Lab');
    (P.kes || []).forEach(x => { const n = kesUbah_(me, x); if (n) notis.push(n); });
    (P.shp || []).forEach(x => shpUbah_(me, x));
  });
  return Object.assign(labMuat_(me), {kodBaru: kodBaru, notis: notis});
}

function kesBaru_(me, x) {
  perlu_(me.dr, 'Submit case'); const f = x.f || {}, luar = me.luar || f.asal === 'luar', namaK = me.luar ? me.klinik : String(f.klinik || '').trim();
  if (!String(x.p || '').trim()) throw new Error('Nama pesakit kosong');
  const klinik = !luar ? 'PROSmile' : namaK ? klinikAda_(namaK, me).Nama : 'Klinik luar', b = hantarBoleh_({luar: luar, klinik: klinik, email: me.email}, set_());
  if ((b.st === 'tutup' && !(me.owner && !luar)) || (b.st === 'tahan' && !x.redo)) throw new Error(b.teks);   // redo dibenarkan walaupun had penuh
  const redo = String(x.redo || ''), asas = redo.split('-R')[0];
  let kod = redo ? asas + '-R' + (semua_('Kes').filter(r => r.Kod.indexOf(asas + '-R') === 0).length + 1) : 'L' + nombor_('kodAkhir', ASAL.kodMula);
  const k = {kod: kod, p: String(x.p).trim().slice(0, 120), i: String(x.i || '').slice(-4), dr: me.nama, email: me.email, klinik: klinik, dal: !luar, dept: x.dept, sum: String(x.sum || '').slice(0, 500), rm: rm_(x.rm),
    due: x.due || '', dueISO: x.dueISO || '', urg: !!x.urg, pct: Number(x.pct) || 0, sub: x.sub || '', file: x.sub === 'cloud', redo: redo, f: f, st: 'in', masa: kini_(), jejak: [['in', kini_(), me.nama]]};
  const o = f.or || {}; delete o.foto;   // gambar disimpan dalam Drive, bukan dalam borang
  if (x.dept === 'Ortho' && ['Aligner planning', 'Refinement'].indexOf(o.svc) >= 0) alnBaru_(me, k, o, luar, x.foto);   // Aligner.gs
  if (dentKes_(k)) k.dent = '';   // denture: ikut visit plan, invois keluar pada hari item digunakan (Denture.gs)
  kesLetak_(k); if (k.plan && k.plan.st === 'pay') { const v = invKeluar_(me, {kes: [kesCari_(kod)], luar: true}); k.inv = {no: v.no, st: v.st}; }   // klinik luar: invois yuran plan terus keluar
  log_(me, 'Kes baru', kod + ' · ' + k.p);
  if (k.plan) noti_(me, notiOwner_(), 'planbaru', k.plan.ref ? 'Refinement requested' : 'New aligner case', kod + ' from ' + me.nama + (k.plan.ref ? ' · refinement of ' + k.plan.ref : '')); else noti_(me, notiLab_(), 'kesbaru', k.urg ? 'New case · URGENT' : 'New case', kod + ' from ' + me.nama);
  return k;
}
/** Tukar status + rekod masa setiap peringkat (untuk Analysis: di mana kes tersangkut). */
function tukarSt_(me, k, st) {
  if (k.st === st) return; k.st = st; k.jejak = (k.jejak || []).concat([[st, kini_(), me.nama]]).slice(-60);
  if (st === 'prod' && !k.tMula) k.tMula = kini_();
  if (st === 'shipped') k.tHantar = kini_();
  if (st === 'received') { k.tTerima = kini_(); k.tkh = hariIni_(); }
}
function kesUbah_(me, x) {
  const r = kesCari_(x.kod); if (!r) throw new Error('Kes ' + x.kod + ' tak dijumpai'); const k = r.d, stLama = k.st, stBaru = x.st, batch = k.batch, planLama = (k.plan || {}).st, foto = k.plan && {foto: k.plan.foto, fotoK: k.plan.fotoK, pus: k.plan.pus, ref: k.plan.ref};
  if (stLama === 'qc' && stBaru === 'out') perlu_(me.owner, 'Pass QC');
  if (stBaru === 'received' && stLama !== 'received') throw new Error('Dr yang sahkan terima, bukan lab');
  if (x.plan && x.plan.st === 'stl' && planLama !== 'stl') throw new Error('Use Send the STL to the doctor');
  if (stBaru === 'shipped' && stLama !== 'shipped' && k.aligner && !k.dal && (k.inv || {}).st !== 'bayar') throw new Error(k.inv ? 'Payment first: invoice ' + k.inv.no + ' is not paid yet' : 'Payment first: issue the invoice for this batch');
  if (x.plan && k.plan && k.plan.st === 'pay' && x.plan.st !== 'pay') perlu_(me.owner, 'Sahkan bayaran plan');
  if (k.aligner && x.batch !== batch) { delete k.setDari; delete k.setHingga; }
  if (k.aligner && x.batch && batch && x.batch !== batch) k.hist = (k.hist || []).concat([{batch: batch, trays: (k.trays || []).length, hantar: k.tHantar || '', inv: (k.inv || {}).no || ''}]);   // batch lama disimpan, tak ditulis atas
  const invLama = k.aligner && x.batch !== batch ? null : k.inv, simpan = {}; KUNCI_SERVER_.forEach(m => { simpan[m] = k[m]; }); const rm = k.rm;
  Object.keys(x).forEach(m => { if (KUNCI_SERVER_.indexOf(m) < 0 && ALN_KUNCI_.indexOf(m) < 0 && m !== 'saya' && m !== 'st') k[m] = x[m]; });
  if (foto && k.plan) k.plan = JSON.parse(JSON.stringify(Object.assign({}, k.plan, foto)));   // gambar dan nombor pusingan: server sahaja
  if (!me.urus) k.rm = rm;   // harga: owner / Ruby sahaja
  if (invLama) k.inv = invLama; else delete k.inv;
  if (stBaru === 'prod' && stLama === 'in') { k.tiket = 'queue'; k.team = k.team || {D: '', P: '', F: ''}; }   // Print station cetak tiket
  tukarSt_(me, k, stBaru); kesLetak_(k, r);
  if (stBaru !== stLama) log_(me, stLama + ' → ' + stBaru, k.kod);
  if (k.plan && k.plan.st === 'review' && planLama !== 'review') noti_(me, [k.email], 'plan', 'Aligner plan is ready', k.kod + ' · watch it, then approve');
  if (stBaru !== stLama) { if (stBaru === 'qc') noti_(me, notiOwner_(), 'qc', 'Waiting for QC', k.kod); const N = {prod: 'The lab accepted your case', shipped: 'Your case is on the way'}; if (N[stBaru]) noti_(me, [k.email], 'kes', N[stBaru], k.kod); }
  return stBaru === 'shipped' && stLama !== 'shipped' && k.dal ? {kod: k.kod, p: k.p, dr: k.dr, sum: k.sum} : null;
}
function shpUbah_(me, x) {
  let r = semua_('Shp').find(s => s.ID === x.id && (s.d.kes || []).join() === (x.kes || []).join());
  if (!r) {   // penghantaran baru (klinik luar): nombor diberi server
    const n = 'S' + nombor_('shpAkhir', 101), d = {id: n, klinik: x.klinik, dr: x.dr, kes: x.kes, cara: x.cara, kurier: '', st: 'ready', slip: false, t: kini_()}, i = ((kesCari_((x.kes || [])[0]) || {d: {}}).d.inv); if (i) { d.inv = i.no; d.st = i.st === 'bayar' ? 'paid' : 'billed'; d.tBil = hariIni_(); }   // aligner: invois dah keluar sebelum hantar
   
    letak_('Shp', {ID: n, Status: d.st, Klinik: x.klinik, Ubah: kini_(), d: d}); return;
  }
  const d = r.d;
  if (d.st === 'ready' && x.st === 'billed') { invKeluar_(me, {shp: d, kurier: x.kurier}); return; }
  if (d.st === 'billed' && x.st === 'paid') { perlu_(me.owner, 'Sahkan bayaran'); invBayarNo_(me, d.inv, true); return; }
  if (d.slip && x.slip === false) { perlu_(me.owner, 'Tolak slip'); d.slip = false; const v = invCari_(d.inv); if (v) { v.d.slip = null; invLetak_(v.d, v); } letak_('Shp', Object.assign(r, {Ubah: kini_()})); }
}

function labSetSimpan_(me, o) {
  perlu_(me.owner, 'Settings');
  kunci_(() => { ['terms', 'sla', 'fee', 'batch', 'due', 'lambat', 'hadDr', 'hadKlinik', 'hadHari', 'dentTambah', 'dentLama', 'alnPct', 'alnAwal', 'alnHari', 'alnAmbil', 'alnRm', 'alnAks', 'alnRef', 'tier', 'syarikat'].forEach(k => { if (o && o[k] !== undefined) setSimpan_(k, o[k]); }); if (o && o.fee !== undefined) setSimpan_('feeBaru', 1); log_(me, 'Settings', Object.keys(o || {}).join(', ')); });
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
/** Item denture dalam visit plan yang belum digunakan pada pesakit: invois belum patut keluar. */
const dentTunggu_ = k => !!k.dent && k.dent !== '-' && !k.guna;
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
  if (o.luar) { dal = false; klinik = R[0].d.klinik; kurier = rm_(Number(o.kurier) || 0); }   // aligner klinik luar: bayar dulu, tiada penghantaran lagi
  const ada = R.find(r => r.d.inv); if (ada) return invCari_(ada.d.inv.no).d;   // dah dijana orang lain
  if (o.terus) { const t = o.terus; dr = t.dr; email = t.email || ''; baris = [{kod: '', p: t.p, sum: t.sum, rm: t.rm}]; }
  else { dr = R[0].d.dr; email = R[0].d.email; baris = R.map(r => ({kod: r.d.kod, p: r.d.p, sum: r.d.dept + ' · ' + r.d.sum, rm: rm_(r.d.rm)})); }
  if (baris.some(b => !(b.rm > 0)) && !R.every(r => r.d.redo)) throw new Error('HARGA_KOSONG:' + baris.filter(b => !(b.rm > 0)).map(b => b.kod).join(','));
  const s = set_(), no = s.invAwal + nombor_('invAkhir', Number(s.invMula));
  const v = {id: id_('V'), no: no, t: hariIni_(), dal: dal, klinik: klinik, dr: dr, email: email, baris: baris, kurier: kurier, jum: rm_(baris.reduce((a, b) => a + b.rm, 0) + kurier), st: 'keluar', oleh: me.nama, ingat: 0}; if (o.luar) v.dulu = true;   // bayar dulu: barang belum keluar, jadi tak dikira dalam had hutang
 
  if (dal && !v.jum) { v.st = 'bayar'; v.byr = {t: hariIni_(), oleh: 'RM 0'}; }   // redo percuma: tiada apa nak ditolak atau dibayar
  jejakInv_(me, v, 'Invois dijana'); invLetak_(v);
  R.forEach(r => { r.d.inv = {no: no, st: v.st}; kesLetak_(r.d, r); });
  if (o.shp) { const h = semua_('Shp').find(x => x.ID === o.shp.id); Object.assign(h.d, {kurier: kurier, st: 'billed', tBil: hariIni_(), inv: no}); letak_('Shp', Object.assign(h, {Status: 'billed', Ubah: kini_()})); }
  log_(me, 'Jana invois', no + ' · RM ' + v.jum.toFixed(2)); return v;
}
/** Salin status invois ke kes & penghantaran supaya semua skrin nampak benda sama. */
function invSegar_(v) {
  v.baris.forEach(b => { const r = b.kod && kesCari_(b.kod); if (!r) return; const kini = r.d.inv && r.d.inv.no === v.no; if (v.st === 'batal') { if (kini) delete r.d.inv; } else if (kini) r.d.inv = {no: v.no, st: v.st, tolak: v.tolak ? v.tolak.t : ''};
    const p = kini && r.d.st === 'plan' && r.d.plan; if (p && p.st === 'pay') { p.slip = v.st === 'bayar' || !!v.slip && v.st === 'keluar'; if (v.st === 'bayar') { p.st = 'new'; p.mula = hariIni_(); } }   // yuran plan dah bayar: kes masuk giliran Planner
    kesLetak_(r.d, r); });
  const h = semua_('Shp').find(x => x.d.inv === v.no); if (h) { h.d.st = v.st === 'bayar' ? 'paid' : v.st === 'batal' ? 'ready' : 'billed'; if (v.st === 'batal') { delete h.d.inv; h.d.tBil = ''; h.d.kurier = ''; } h.d.slip = !!v.slip && v.st === 'keluar'; letak_('Shp', Object.assign(h, {Status: h.d.st, Ubah: kini_()})); }
}

/** Jana untuk satu kes. o = {kod, rm (kalau harga kosong), kurier (klinik luar)}. Kalau dah ada, pulangkan yang sama. */
function invJana_(me, o) {
  perlu_(me.lab, 'Jana invois'); let v, sedia = false;
  kunci_(() => {
    const r = kesCari_(o.kod); if (!r) throw new Error('Kes ' + o.kod + ' tak dijumpai');
    if (r.d.inv) { v = invCari_(r.d.inv.no).d; sedia = true; return; }
    if (r.d.st === 'plan') throw new Error('Kes ni masih di Planner');
    if (dentTunggu_(r.d) && !me.urus) throw new Error('Denture: the invoice comes out by itself on the day the doctor uses it');
    if (Number(o.rm) > 0 && (!(r.d.rm > 0) || me.urus)) { if (rm_(o.rm) !== r.d.rm) log_(me, 'Harga', r.d.kod + ': RM ' + (r.d.rm || 0) + ' → RM ' + rm_(o.rm)); r.d.rm = rm_(o.rm); }
    if (r.d.dal) v = invKeluar_(me, {kes: [r]});
    else if (r.d.aligner) {   // klinik luar: invois keluar lepas QC, batch dihantar selepas dibayar
      if (['out', 'shipped', 'received'].indexOf(r.d.st) < 0) throw new Error('Aligner: issue the invoice after the batch passes QC'); if (o.kurier === '' || o.kurier === undefined || !(Number(o.kurier) >= 0)) throw new Error('Isi kos courier dulu');
      v = invKeluar_(me, {kes: [r], luar: true, kurier: o.kurier}); noti_(me, [r.d.email], 'kes', 'Your aligner batch is ready', r.d.kod + ' · pay invoice ' + v.no + ' and we ship it');
    }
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
  const L = semua_('Invois').map(x => x.d).filter(v => (me.lab || v.email === me.email) && (v.st === 'keluar' || bezaHari_(v.t, ini) <= 366)).map(v => Object.assign({}, v, {hari: bezaHari_(v.t, ini)})).reverse();
  if (!me.lab) return {list: L, belum: [], me: me, terms: s.terms, bank: L.some(v => !v.dal) ? (s.syarikat || {}).bank || '' : ''};
  const belum = semua_('Kes').map(x => x.d).filter(k => !k.inv && k.st !== 'plan' && !(k.plan && k.plan.st === 'stl') && bezaHari_(k.masa || ini, ini) <= 366)
    .map(k => ({kod: k.kod, p: k.p, dr: k.dr, email: k.email, klinik: k.klinik, dal: k.dal, sum: k.dept + ' · ' + k.sum, rm: k.rm, st: k.st, redo: !!k.redo, dent: dentTunggu_(k), t: (k.tHantar || k.masa || '').slice(0, 10), hantar: !!k.tHantar, hari: bezaHari_(k.tHantar || k.masa || ini, ini)}));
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
  invSlipBoleh_(me, no); if (!/^(image\/|application\/pdf)/.test(jenis)) throw new Error('Gambar atau PDF sahaja');
  const id = failSimpan_('Slip ' + no + ' ' + nama, jenis, b64); let v;
  kunci_(() => { const r = invCari_(no); if (!r) throw new Error('Invois tak dijumpai'); v = r.d; if (v.st !== 'keluar') throw new Error(no + ' dah selesai'); v.slip = {id: id, t: kini_(), oleh: me.nama}; jejakInv_(me, v, 'Slip dimuat naik'); invLetak_(v, r); invSegar_(v); }); noti_(me, notiOwner_(), 'slip', 'Payment slip uploaded', no); return v;
}
/** Lab, atau Dr klinik luar untuk invois dia sendiri. */
function invSlipBoleh_(me, no) { if (me.lab) return; const r = invCari_(no); perlu_(r && !r.d.dal && r.d.email === me.email, 'Slip'); }
function invSlipLihat_(me, no) { invSlipBoleh_(me, no); const r = invCari_(no); if (!r || !r.d.slip) throw new Error('Tiada slip'); return failBaca_(r.d.slip.id); }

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
  const r = kesCari_(kod); if (!r || !(me.lab || r.d.email === me.email) || !((r.d.plan || {}).fail || []).concat((r.d.plan || {}).foto || []).some(f => f.id === id)) throw new Error('Fail tak dijumpai'); return failBaca_(id);
}

/** Gambar borang aligner. Dimuat naik semasa Dr isi borang (kes belum ada), jadi server beri tiket: hanya Dr yang upload boleh guna tiket tu. */
function fotoTanda_(me, id) { const p = PropertiesService.getScriptProperties(); let k = p.getProperty('FOTO_RAHSIA'); if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('FOTO_RAHSIA', k); } return hash_(id + '|' + me.email + '|' + k).slice(0, 24); }
function labFotoNaik_(me, slot, jenis, b64) {
  perlu_(me.dr, 'Photo'); if (!/^image\/(jpeg|png|webp)$/.test(jenis)) throw new Error('Photos only (JPG or PNG)'); if (String(b64).length > 8e6) throw new Error('Photo is too large');
  const id = failSimpan_('Aligner ' + String(slot).slice(0, 30) + ' ' + kini_().replace(':', '.') + '.jpg', jenis, b64); return {t: id + '.' + fotoTanda_(me, id)};
}
/** L = [{s: nama slot, t: tiket, k: gambar kecil}] → simpan dalam plan. Semua gambar kecil duduk dalam satu fail supaya galeri buka laju. */
function fotoSimpan_(me, kod, L) {
  const F = (L || []).slice(0, 20).map(x => { const id = String(x.t || '').split('.')[0]; if (!id || String(x.t) !== id + '.' + fotoTanda_(me, id)) throw new Error('Photo "' + x.s + '" is not valid. Upload it again'); return {s: String(x.s).slice(0, 30), id: id, k: /^data:image\/jpeg;base64,[\w+\/=]+$/.test(x.k || '') && x.k.length < 30000 ? x.k : ''}; });
  if (!F.length) return {}; const kecil = {}; F.forEach(x => { kecil[x.id] = x.k; });
  return {foto: F.map(x => ({s: x.s, id: x.id})), fotoK: folder_().createFile(Utilities.newBlob(JSON.stringify(kecil), 'application/json', kod + ' photos.json')).getId()};
}
/** Galeri: semua gambar kecil sekali. Gambar penuh diambil satu-satu dengan labFailAmbil. */
function labFoto_(me, kod) {
  const r = kesCari_(kod); if (!r || !r.d.plan || !(me.lab || r.d.email === me.email)) throw new Error('Case not found'); let K = {}; try { if (r.d.plan.fotoK) K = JSON.parse(DriveApp.getFileById(r.d.plan.fotoK).getBlob().getDataAsString()); } catch (e) {}
  return (r.d.plan.foto || []).map(f => ({s: f.s, id: f.id, k: K[f.id] || ''}));
}

const e_ = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
/** Logo: staff/bdl-logo.jpg di GitHub. Nak tukar logo, ganti fail tu sahaja. Tak dapat ambil = invois keluar tanpa logo. */
function invLogo_() {
  const c = CacheService.getScriptCache(), ada = c.get('logoInv'); if (ada) return ada;
  try { const r = UrlFetchApp.fetch('https://prosmilekuantan.github.io/staff/bdl-logo.jpg', {muteHttpExceptions: true}); if (r.getResponseCode() !== 200) return ''; const d = 'data:image/jpeg;base64,' + Utilities.base64Encode(r.getContent()); try { c.put('logoInv', d, 21600); } catch (x) {} return d; } catch (e) { return ''; }
}
/** "Others · Night guard · 2.0 mm · Upper" → baris 1 jabatan, baris 2 kerja, baris seterusnya model 3D. */
function invBaris_(sum) {
  const P = String(sum || '').split(' · ').filter(x => x && !/^No (photos|custom)$/.test(x)), M = P.filter(x => /^3D model /.test(x)), K = P.filter(x => !/^3D model /.test(x)), ada = ['Fixed', 'Removable', 'Ortho', 'Others'].indexOf(K[0]) >= 0;
  return {dept: ada ? K[0] : '', kerja: K.slice(ada ? 1 : 0).join(', '), model: M[0] || ''};
}
const invTk_ = t => { const p = String(t || '').slice(0, 10).split('-'); return p.length === 3 ? Number(p[2]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] + ' ' + p[0] : t; };
/** mdl = {kod: harga model}, supaya harga model keluar sebaris dengan model. */
function invHtml_(v, s, logo, mdl) {
  const c = s.syarikat || {}, m = n => 'RM ' + rm_(n).toFixed(2), G = 'border-bottom:1px solid #ddd', td = x => '<td valign="top" style="padding:' + x, h = (t, a) => '<th align="' + a + '" style="padding:8px 6px;border-bottom:2px solid #111">' + t + '</th>';
  const rows = v.baris.map(b => {
    const x = invBaris_(b.sum), hm = x.model && mdl && Number(mdl[b.kod]) > 0 && Number(mdl[b.kod]) < b.rm ? Number(mdl[b.kod]) : 0, L = [];
    if (x.dept) L.push([e_(x.dept), '']); if (x.kerja) L.push([e_(x.kerja), m(b.rm - hm)]); if (x.model) L.push([e_(x.model), hm ? m(hm) : '']); if (!x.kerja && L.length) L[0][1] = m(b.rm - hm);
    L.unshift(['<b>' + e_(b.p) + '</b>', L.length ? '' : m(b.rm)]);
    return L.map((y, i) => { const p = (i ? '2px' : '10px') + ' 6px ' + (i === L.length - 1 ? '10px;' + G : '2px') + '"'; return '<tr>' + td(p) + '>' + (i ? '&nbsp;' : e_(b.kod || '-')) + '</td>' + td(p) + '>' + y[0] + '</td>' + td(p) + ' align="right">' + (y[1] || '&nbsp;') + '</td></tr>'; }).join('');
  }).join('') + (v.kurier ? '<tr>' + td('10px 6px;' + G + '"') + '>&nbsp;</td>' + td('10px 6px;' + G + '"') + '>Shipping</td>' + td('10px 6px;' + G + '"') + ' align="right">' + m(v.kurier) + '</td></tr>' : '');
  return '<html><body style="font-family:Arial,sans-serif;font-size:12px;line-height:1.45;color:#111"><table width="100%" style="font-size:12px"><tr><td valign="top" style="padding:0">' + (logo ? '<img src="' + logo + '" width="200"><div style="font-size:10px;line-height:14px">&nbsp;</div>' : '') + '<b style="font-size:' + (logo ? 14 : 20) + 'px">' + e_(c.n || 'Bobby Dental Lab') + '</b>' + (c.reg ? '<br>' + e_(c.reg) : '') + (c.a ? '<br>' + e_(c.a).replace(/\n/g, '<br>') : '') + (c.tel ? '<br>' + e_(c.tel) : '') + '</td><td align="right" valign="top"><div style="font-size:22px;font-weight:bold">INVOICE</div><b style="font-size:14px">' + e_(v.no) + '</b><br>' + e_(invTk_(v.t)) + '</td></tr></table><hr>' +
    '<p>Bill to: <b>' + e_(v.dal ? 'PROSmile Kuantan' : v.klinik) + '</b><br>Doctor: ' + e_(v.dr) + '</p><table width="100%" cellspacing="0" style="font-size:12px"><tr>' + h('Case', 'left') + h('Patient and work', 'left') + h('Amount', 'right') + '</tr>' + rows + '<tr><td></td><td align="right" style="padding:12px 6px"><b>Total</b></td><td align="right" style="padding:12px 6px;font-size:15px"><b>' + m(v.jum) + '</b></td></tr></table>' +
    (v.st === 'bayar' ? '<p><b>PAID</b> ' + e_(invTk_((v.byr || {}).t)) + '</p>' : v.dal ? '<p>Internal invoice. Payment by transfer from clinic account to lab account.</p>' : '<p>Payment within ' + Number(s.terms) + ' days.<br>Please write <b>' + e_(v.no) + '</b> in the transfer reference.' + (Number(s.hadHari) > 0 && !v.dulu ? '<br>New case submission will be on hold while any invoice is unpaid for more than ' + Number(s.hadHari) + ' days.' : '') + '</p>' + (c.bank ? '<p>Pay to:<br><b>' + e_(c.bank).replace(/\n/g, '<br>') + '</b></p>' : '')) + '</body></html>';
}
function invPdf_(me, no) {
  const r = invCari_(no); if (!r || !(me.lab || r.d.email === me.email)) throw new Error('Invois tak dijumpai');
  const mdl = {}; r.d.baris.forEach(b => { const k = b.kod && /3D model /.test(b.sum) && kesCari_(b.kod); if (k && k.d.model && b.sum.indexOf(k.d.model.teks) >= 0) mdl[b.kod] = k.d.model.rm; });
  return Utilities.base64Encode(Utilities.newBlob(invHtml_(r.d, set_(), invLogo_(), mdl), 'text/html', no + '.html').getAs('application/pdf').getBytes());
}

// PUSAT LAB · 7. Klien: senarai klinik luar + Dr luar, had hutang, tutup klinik, tutup lab sementara.
// Had dikira untuk kerja KLINIK LUAR sahaja. Kes dalaman PROSmile ditolak dari Dr, jadi tiada had.
// Hutang = invois belum bayar + kerja yang dah keluar dari lab tapi belum ada invois.
const klien_ = jenis => semua_('Klien').filter(x => x.Jenis === jenis);
const samaNama_ = (a, b) => String(a || '').trim().toLowerCase().replace(/\s+/g, ' ') === String(b || '').trim().toLowerCase().replace(/\s+/g, ' ');
const klinikNama_ = n => klien_('klinik').find(x => samaNama_(x.Nama, n));
const drLuar_ = email => klien_('dr').find(x => x.Email.toLowerCase() === email);
const buka_ = (d, ini) => !!d.izin && d.izin >= ini;   // owner benarkan sementara, sampai tarikh ni

/** Semua hutang klinik luar, sekali baca. [{email, dr, klinik, rm, hari, no, invois}] */
function hutang_() {
  const ini = hariIni_(), L = [];
  semua_('Invois').forEach(x => { const v = x.d; if (!v.dal && v.st === 'keluar') L.push({email: v.email, dr: v.dr, klinik: v.klinik, rm: rm_(v.jum), hari: bezaHari_(v.t, ini), no: v.no, slip: !!v.slip, dulu: !!v.dulu}); });
  semua_('Kes').forEach(x => { const k = x.d; if (!k.dal && !k.inv && k.tHantar) L.push({email: k.email, dr: k.dr, klinik: k.klinik, rm: rm_(k.rm), hari: bezaHari_(k.tHantar, ini), no: '', kod: k.kod}); });
  return L;
}
const jumlah_ = L => ({rm: rm_(L.reduce((a, x) => a + x.rm, 0)), n: L.length, lama: L.reduce((a, x) => Math.max(a, x.hari), 0)});

/** Status satu had. st: ok · dekat (80%) · tahan · izin (owner benarkan). */
function had_(h, had, hadHari, izin) {
  const lebih = had > 0 && h.rm >= had, lewat = hadHari > 0 && h.lama > hadHari;
  return Object.assign({had: had, hadHari: hadHari, st: lebih || lewat ? (izin ? 'izin' : 'tahan') : had > 0 && h.rm >= had * 0.8 ? 'dekat' : 'ok', sebab: lebih ? 'had' : lewat ? 'hari' : ''}, h);
}
/** Lab tutup sementara? s.tutup = {on, siapa: 'luar' | 'semua', hingga, teks} */
function labTutup_(s, luar) {
  const t = s.tutup || {}; if (!t.on || (t.hingga && t.hingga <= hariIni_()) || (t.siapa !== 'semua' && !luar)) return '';
  return 'The lab is not taking new cases right now' + (t.hingga ? ' until ' + t.hingga : '') + '.' + (t.teks ? ' ' + t.teks : '');
}
/** Boleh hantar kes baru? Pulang {st, teks, dr, klinik}. st 'tahan' / 'tutup' = tak boleh. */
function hantarBoleh_(o, s) {
  const tt = labTutup_(s, o.luar); if (tt) return {st: 'tutup', teks: tt};
  if (!o.luar) return {st: 'ok', teks: ''};
  const ini = hariIni_(), k = klinikNama_(o.klinik), d = drLuar_(o.email), kd = k ? k.d : {}, dd = d ? d.d : {}, H = hutang_().filter(x => !x.dulu);
  if (k && kd.tutup) return {st: 'tutup', teks: 'New cases from ' + k.Nama + ' are closed. ' + (kd.tutup.teks || 'Please contact the lab.')};
  if (dd.tutup) return {st: 'tutup', teks: 'New cases from this account are closed. ' + (dd.tutup.teks || 'Please contact the lab.')};
  const a = had_(jumlah_(H.filter(x => x.email === o.email)), nilai_(dd.had, s.hadDr), Number(s.hadHari), buka_(dd, ini)), b = had_(jumlah_(H.filter(x => samaNama_(x.klinik, o.klinik))), nilai_(kd.had, s.hadKlinik), Number(s.hadHari), buka_(kd, ini));
  const r = {st: a.st === 'tahan' || b.st === 'tahan' ? 'tahan' : a.st === 'dekat' || b.st === 'dekat' ? 'dekat' : 'ok', dr: a, klinik: b, teks: ''}, x = a.st === 'tahan' ? a : b, siapa = x === a ? 'Your account' : o.klinik, R = n => 'RM ' + n.toFixed(2);
  if (r.st === 'tahan') r.teks = 'New cases are on hold. ' + siapa + (x.sebab === 'hari' ? ' has an invoice unpaid for ' + x.lama + ' days (limit ' + x.hadHari + ' days).' : ' owes ' + R(x.rm) + ' (limit ' + R(x.had) + ').') + ' It opens again by itself once the payment is verified.';
  if (r.st === 'dekat') { const y = a.st === 'dekat' ? a : b; r.teks = (y === a ? 'Your account' : o.klinik) + ' owes ' + R(y.rm) + ' of the ' + R(y.had) + ' limit. Please pay soon so new cases are not put on hold.'; }
  return r;
}
const nilai_ = (v, asal) => v === undefined || v === null || v === '' ? Number(asal) : Number(v);

/** Klinik yang Dr PROSmile boleh pilih bila hantar kes "Another clinic", dan status dia. */
function klienPilih_(me, klinik) {
  perlu_(me.dr, 'Submit case');
  return {klinik: me.luar ? [me.klinik] : klien_('klinik').filter(x => x.Aktif === 'Ya').map(x => x.Nama).sort(), status: klinik ? hantarBoleh_({luar: true, klinik: klinik, email: me.email}, set_()) : null};
}

/** Senarai penuh (Pusat Lab › Clients). Semua lab boleh tengok, owner sahaja boleh ubah. */
function klienSenarai_(me) {
  perlu_(me.lab, 'Clients'); const s = set_(), ini = hariIni_(), H = hutang_(), hh = Number(s.hadHari), akhir = {};
  semua_('Kes').forEach(x => { if (x.d.dal) return; ['e:' + x.d.email, 'k:' + String(x.d.klinik).trim().toLowerCase()].forEach(k => { const a = akhir[k] = akhir[k] || {t: '', n: 0}; a.n++; if (String(x.d.masa) > a.t) a.t = String(x.d.masa); }); });
  const bentuk = (x, L, asal, kunci) => Object.assign({id: x.ID, nama: x.Nama, aktif: x.Aktif === 'Ya', tel: x.d.tel || '', hadSendiri: x.d.had === undefined ? '' : x.d.had, izin: buka_(x.d, ini) ? x.d.izin : '', tutup: x.d.tutup || null, kes: (akhir[kunci] || {}).n || 0, akhir: ((akhir[kunci] || {}).t || '').slice(0, 10)}, had_(jumlah_(L), nilai_(x.d.had, asal), hh, buka_(x.d, ini)));
  const K = klien_('klinik').map(x => bentuk(x, H.filter(h => samaNama_(h.klinik, x.Nama)), s.hadKlinik, 'k:' + x.Nama.trim().toLowerCase()));
  const D = klien_('dr').map(x => Object.assign(bentuk(x, H.filter(h => h.email === x.Email.toLowerCase()), s.hadDr, 'e:' + x.Email.toLowerCase()), {email: x.Email, klinik: x.Klinik, login: x.d.login || ''}));
  return {me: me, klinik: K, dr: D, had: {dr: Number(s.hadDr), klinik: Number(s.hadKlinik), hari: hh}, tutup: s.tutup, jum: jumlah_(H)};
}
function klinikAda_(nama, me) {   // klinik baru: masuk senarai sendiri. Panggil dalam kunci_ sahaja.
  const n = String(nama || '').trim().replace(/\s+/g, ' ').slice(0, 80); if (!n) throw new Error('Nama klinik kosong'); const ada = klinikNama_(n); if (ada) return ada;
  log_(me, 'Klinik baru', n); return letak_('Klien', {ID: id_('C'), Jenis: 'klinik', Nama: n, Klinik: '', Email: '', Aktif: 'Ya', d: {}});
}
/** Tukar / gabung nama klinik: semua rekod ikut, supaya hutang lama tak hilang. Panggil dalam kunci_ sahaja. */
function tukarNama_(lama, nama) {
  klien_('dr').filter(x => samaNama_(x.Klinik, lama)).forEach(x => { x.Klinik = nama; letak_('Klien', x); });
  semua_('Kes').filter(x => !x.d.dal && samaNama_(x.d.klinik, lama)).forEach(x => { x.d.klinik = nama; kesLetak_(x.d, x); });
  semua_('Shp').filter(x => samaNama_(x.d.klinik, lama)).forEach(x => { x.d.klinik = nama; letak_('Shp', Object.assign(x, {Klinik: nama})); });
  semua_('Invois').filter(x => !x.d.dal && samaNama_(x.d.klinik, lama)).forEach(x => { x.d.klinik = nama; invLetak_(x.d, x); });
}
/** Tambah / ubah klien. o = {id, jenis, nama, klinik, email, tel, had, aktif} */
function klienSimpan_(me, o) {
  perlu_(me.owner, 'Clients'); const nama = String(o.nama || '').trim().slice(0, 80), email = String(o.email || '').trim().toLowerCase(); if (!nama) throw new Error('Isi nama');
  if (o.had !== undefined && o.had !== '' && !(Number(o.had) >= 0)) throw new Error('Had mesti nombor');
  kunci_(() => {
    let r = o.id ? semua_('Klien').find(x => x.ID === o.id) : null; if (o.id && !r) throw new Error('Klien tak dijumpai'); const jenis = r ? r.Jenis : o.jenis === 'dr' ? 'dr' : 'klinik';
    const sama = jenis === 'klinik' ? klinikNama_(nama) : null, gabung = sama && sama !== r;
    if (gabung && !(r && o.gabung)) throw new Error('KLINIK_ADA: ' + sama.Nama + ' dah ada dalam senarai');
    if (gabung) { tukarNama_(r.Nama, sama.Nama); r.Jenis = 'digabung'; r.Aktif = ''; letak_('Klien', r); log_(me, 'Gabung klinik', r.Nama + ' → ' + sama.Nama); return; }
    if (jenis === 'dr') {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Email Gmail Dr tak betul'); const s = drLuar_(email); if (s && s !== r) throw new Error('Email ni dah ada: ' + s.Nama);
      if (semua_('Akses').some(x => x.Email.toLowerCase() === email && x.Aktif === 'Ya')) throw new Error('Email ni dah ada dalam Employee PROSmile');
      klinikAda_(o.klinik, me);
    }
    const lama = r && jenis === 'klinik' ? r.Nama : ''; r = r || {ID: id_('C'), Jenis: jenis, d: {}};
    Object.assign(r, {Nama: nama, Klinik: jenis === 'dr' ? klinikNama_(o.klinik).Nama : '', Email: jenis === 'dr' ? email : '', Aktif: o.aktif === false ? '' : 'Ya'});
    r.d.tel = String(o.tel || '').slice(0, 30); if (o.had === '' || o.had === undefined) delete r.d.had; else r.d.had = Number(o.had); letak_('Klien', r);
    if (lama && lama !== nama) tukarNama_(lama, nama);
    log_(me, 'Klien', nama + (r.d.had !== undefined ? ' · had RM ' + r.d.had : ''));
  });
  return klienSenarai_(me);
}
/** Benarkan sementara (hari = 0 untuk tarik balik) atau tutup / buka. o = {id, izin: hari} atau {id, tutup: true|false, teks} */
function klienKawal_(me, o) {
  perlu_(me.owner, 'Clients');
  kunci_(() => {
    const r = semua_('Klien').find(x => x.ID === o.id); if (!r) throw new Error('Klien tak dijumpai');
    if (o.izin !== undefined) { const h = Math.min(90, Math.max(0, Math.round(Number(o.izin) || 0))); if (h) r.d.izin = Utilities.formatDate(new Date(Date.now() + h * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); else delete r.d.izin; log_(me, 'Had: ' + (h ? 'benarkan ' + h + ' hari' : 'tarik balik'), r.Nama); }
    if (o.tutup !== undefined) { if (o.tutup) r.d.tutup = {t: hariIni_(), teks: String(o.teks || '').slice(0, 200), oleh: me.nama}; else delete r.d.tutup; log_(me, o.tutup ? 'Tutup klien' : 'Buka klien', r.Nama); }
    letak_('Klien', r);
  });
  return klienSenarai_(me);
}
/** Tutup lab sementara. o = {on, siapa, hingga, teks} */
function labTutupSimpan_(me, o) {
  perlu_(me.owner, 'Clients'); if (o.hingga && !/^\d{4}-\d\d-\d\d$/.test(o.hingga)) throw new Error('Tarikh tak betul');
  kunci_(() => { setSimpan_('tutup', {on: !!o.on, siapa: o.siapa === 'semua' ? 'semua' : 'luar', hingga: o.hingga || '', teks: String(o.teks || '').slice(0, 200)}); log_(me, o.on ? 'Lab tutup' : 'Lab buka', (o.siapa || '') + ' ' + (o.hingga || '')); });
  return klienSenarai_(me);
}

// PUSAT LAB · 8. Denture: visit plan Dr + kutipan kaunter. Kes PROSmile sahaja.
// Dr submit kes lab → isi visit plan → siap satu visit ("Send to counter") → invois lab keluar pada TARIKH ITEM DIGUNAKAN → kaunter kutip sekurang-kurangnya minimum.
// Minimum = kos lab yang digunakan visit tu + dentTambah (Settings), tak lebih dari baki. Stage Issue = semua baki.
// Visit: plan (belum) · hantar (tunggu kaunter) · bayar (kaunter dah rekod).   Plan: aktif · siap · batal
const DENT_SVC_ = ['Denture', 'Special tray', 'Bite rim'], DENT_STAGE_ = ['1st impression', '2nd impression', 'MMR', 'Try-in', 'Issue', 'Review'], DENT_CARA_ = ['QR', 'Kad', 'Tunai'];

const dentKes_ = k => !!k.dal && k.dept === 'Removable' && DENT_SVC_.indexOf((((k.f || {}).rm) || {}).svc || String(k.sum || '').split(' · ')[0]) >= 0;
const dentKaunter_ = me => me.urus || (me.win === 'staf' && !me.lab);   // staf lab tak nampak harga pesakit
const dentCari_ = id => { const r = semua_('Denture').find(x => x.ID === id); if (!r) throw new Error('Visit plan not found'); return r; };
const dentLetak_ = (d, r) => letak_('Denture', Object.assign(r || {ID: d.id}, {Status: d.st, Dr: d.dr, Pesakit: d.p, Ubah: kini_(), d: d}));
const dentBayar1_ = d => rm_((d.bayar || []).filter(b => !b.batal).reduce((a, b) => a + b.rm, 0));
const dentBaki_ = d => rm_((Number(d.harga) || 0) - dentBayar1_(d));
const dentPunya_ = (me, r) => { if (r.d.email !== me.email && !me.owner) throw new Error('This plan belongs to ' + r.d.dr); return r.d; };
const dentVisit_ = (d, vid) => { const v = d.visit.find(x => x.id === vid); if (!v) throw new Error('Visit not found'); return v; };
/** Kos lab + minimum satu visit. Visit yang dah dihantar guna angka masa dihantar. */
function dentKira_(d, v, s) {
  const kos = v.kos !== undefined ? v.kos : rm_(v.item.reduce((a, kod) => { const r = kesCari_(kod); return a + (r ? Number(r.d.rm) || 0 : 0); }, 0));
  const baki = Math.max(0, dentBaki_(d)), min = v.stage === 'Issue' ? baki : Math.min(baki, rm_(kos + Number(v.tambah !== undefined ? v.tambah : s.dentTambah)));
  return {kos: kos, min: v.st === 'bayar' ? v.min : min};
}

/** Semua untuk skrin Dr dan kaunter. Dr: pesakit sendiri. Kaunter / Ruby / owner: semua. */
function dentMuat_(me) {
  perlu_(me.dr || dentKaunter_(me), 'Denture'); const s = set_(), ini = hariIni_(), K = semua_('Kes').map(x => x.d).filter(dentKes_), semua = dentKaunter_(me);
  const it = k => ({kod: k.kod, sum: k.sum, rm: rm_(k.rm), st: k.st, siap: (k.tHantar || '').slice(0, 10), guna: k.guna || '', inv: (k.inv || {}).no || ''});
  const plan = semua_('Denture').map(x => x.d).filter(d => (semua || d.email === me.email) && (d.st === 'aktif' || bezaHari_(d.t, ini) <= 366)).map(d => Object.assign({}, d, {saya: d.email === me.email, dibayar: dentBayar1_(d), baki: dentBaki_(d), item: K.filter(k => k.dent === d.id).map(it), visit: d.visit.map(v => Object.assign({}, v, dentKira_(d, v, s)))})).reverse();
  const tiada = K.filter(k => k.email === me.email && !k.dent && !k.guna && !(k.inv || {}).tolak && bezaHari_(k.masa || ini, ini) <= 60).map(k => Object.assign(it(k), {p: k.p, i: k.i, t: String(k.masa).slice(0, 10)}));
  const lama = me.urus ? K.filter(k => k.tHantar && !k.guna && !(k.inv || {}).tolak && bezaHari_(k.tHantar, ini) > Number(s.dentLama)).map(k => Object.assign(it(k), {p: k.p, dr: k.dr, hari: bezaHari_(k.tHantar, ini)})) : [];
  return {me: me, hari: ini, plan: plan, tiada: tiada, lama: lama, set: {tambah: Number(s.dentTambah), lama: Number(s.dentLama)}, stage: DENT_STAGE_, cara: DENT_CARA_, kutip: semua};
}

/** Dr simpan plan. o = {id (kosong = baru), kes: [kod], harga, visit: [{id, t, stage, item}]}. Visit yang dah dihantar tak boleh diubah. */
function dentSimpan_(me, o) {
  perlu_(me.dr, 'Visit plan'); let id;
  kunci_(() => {
    let r = o.id ? dentCari_(o.id) : null, d = r ? dentPunya_(me, r) : null; if (d && d.st === 'batal') throw new Error('This plan was cancelled');
    if (!d) {
      const k0 = (o.kes || []).map(kesCari_).find(Boolean); if (!k0) throw new Error('Submit the lab case first');
      if (k0.d.email !== me.email && !me.owner) throw new Error('This case belongs to ' + k0.d.dr);
      d = {id: id_('D'), p: k0.d.p, i: k0.d.i || '', dr: k0.d.dr, email: k0.d.email, harga: 0, st: 'aktif', t: hariIni_(), visit: [], bayar: []};
    }
    (o.kes || []).forEach(kod => dentSambung_(me, d, kod));
    if (o.harga !== undefined) { const h = rm_(o.harga); if (!(h >= 0)) throw new Error('Patient price must be a number'); if (h < dentBayar1_(d)) throw new Error('The patient has already paid RM ' + dentBayar1_(d).toFixed(2)); if (d.harga && h !== d.harga) log_(me, 'Denture harga', d.p + ': RM ' + d.harga + ' → RM ' + h); d.harga = h; }
    if (o.visit) {
      const tetap = d.visit.filter(v => v.st !== 'plan'), guna = {}; tetap.forEach(v => v.item.forEach(k => { guna[k] = 1; }));
      if (o.visit.length > 12) throw new Error('Too many visits');
      const L = o.visit.map(x => { const v = tetap.find(y => y.id === x.id); if (v) return v;
        if (x.t && !/^\d{4}-\d\d-\d\d$/.test(x.t)) throw new Error('Check the visit date');   // kosong = tarikh diisi sendiri bila dihantar
        if (DENT_STAGE_.indexOf(x.stage) < 0) throw new Error('Choose the stage for every visit');
        const item = (x.item || []).filter(k => { const c = kesCari_(k); if (guna[k] || !c || c.d.dent !== d.id) return false; guna[k] = 1; return true; });   // satu item sekali guna sahaja
        return {id: x.id || id_('W'), t: x.t || '', stage: x.stage, item: item, st: 'plan'}; });
      tetap.forEach(v => { if (L.indexOf(v) < 0) L.push(v); }); d.visit = L; if (d.st === 'siap' && L.some(v => v.st !== 'bayar')) d.st = 'aktif';
    }
    dentLetak_(d, r); id = d.id;
  });
  return Object.assign(dentMuat_(me), {id: id});
}
/** Kaitkan kes lab dengan plan. Panggil dalam kunci_ sahaja. */
function dentSambung_(me, d, kod) {
  const c = kesCari_(kod); if (!c || !dentKes_(c.d)) throw new Error(kod + ' is not a denture case'); if (c.d.email !== d.email) throw new Error(kod + ' belongs to ' + c.d.dr);
  if (c.d.dent === d.id) return; if (c.d.dent && c.d.dent !== '-') throw new Error(kod + ' is already in another plan'); c.d.dent = d.id; kesLetak_(c.d, c);
}
/** Kes yang tak perlu visit plan (contoh denture lama yang dah separuh jalan). */
function dentTakPerlu_(me, kod) { kunci_(() => { const c = kesCari_(kod); if (!c || c.d.email !== me.email || c.d.dent) return; c.d.dent = '-'; kesLetak_(c.d, c); }); return dentMuat_(me); }

/** Dr siap satu visit. Invois lab keluar hari ni untuk setiap item yang digunakan, walaupun lab siap lama dulu. */
function dentHantar_(me, id, vid) {
  perlu_(me.dr, 'Visit plan');
  kunci_(() => {
    const r = dentCari_(id), d = dentPunya_(me, r), v = dentVisit_(d, vid), s = set_(); if (d.st === 'batal') throw new Error('This plan was cancelled'); if (v.st !== 'plan') return;
    if (!(d.harga > 0)) throw new Error('Fill in the patient price first'); if (!v.t || v.t > hariIni_()) v.t = hariIni_();   // siap lebih awal / tarikh kosong: guna hari ni
    const K = v.item.map(kesCari_), kosong = K.find(c => !(c.d.rm > 0) && !c.d.redo && !c.d.inv); if (kosong) throw new Error('Lab price for ' + kosong.d.kod + ' is empty. Ask the lab to fill it in first.');
    v.auto = [];
    K.forEach(c => { c.d.guna = v.t; if (c.d.st === 'shipped') tukarSt_(me, c.d, 'received'); kesLetak_(c.d, c);
      if (!c.d.inv) { const n = invKeluar_(me, {kes: [c]}); if (n.t !== v.t) { n.t = v.t; invLetak_(n, invCari_(n.no)); } v.auto.push(n.no); } });
    v.kos = rm_(K.reduce((a, c) => a + (Number(c.d.rm) || 0), 0)); v.tambah = Number(s.dentTambah); v.st = 'hantar'; v.tHantar = kini_(); v.min = dentKira_(d, v, s).min;
    dentLetak_(d, r); log_(me, 'Denture ke kaunter', d.p + ' · ' + v.stage + ' · min RM ' + v.min.toFixed(2));
  });
  return dentMuat_(me);
}
/** Dr undur (tersalah tekan). Boleh selagi kaunter belum rekod bayaran. Invois yang keluar tadi dibatalkan. */
function dentUndur_(me, id, vid) {
  perlu_(me.dr, 'Visit plan');
  kunci_(() => {
    const r = dentCari_(id), d = dentPunya_(me, r), v = dentVisit_(d, vid); if (v.st === 'plan') return; if (v.st === 'bayar') throw new Error('The counter has recorded the payment. Ask Ruby to cancel the payment first.');
    const V = (v.auto || []).map(invCari_).filter(x => x && x.d.st !== 'batal'), t = V.find(x => x.d.tolak || x.d.st === 'bayar' && x.d.jum); if (t) throw new Error(t.No + ' is already deducted or paid. Ask Ruby to undo it first.');
    V.forEach(x => { x.d.st = 'batal'; x.d.sebab = 'Denture visit undone'; jejakInv_(me, x.d, 'Dibatalkan: visit diundur'); invLetak_(x.d, x); invSegar_(x.d); });
    v.item.forEach(kod => { const c = kesCari_(kod); if (c) { delete c.d.guna; kesLetak_(c.d, c); } });
    ['kos', 'tambah', 'min', 'auto', 'tHantar', 'minta', 'lulus'].forEach(k => { delete v[k]; }); v.st = 'plan'; dentLetak_(d, r); log_(me, 'Denture undur', d.p + ' · ' + v.stage);
  });
  return dentMuat_(me);
}

/** Kaunter rekod bayaran. vid kosong = bayaran tambahan luar visit. o = {rm, cara, sebab} */
function dentBayar_(me, id, vid, o) {
  perlu_(dentKaunter_(me), 'Kutipan denture');
  kunci_(() => {
    const r = dentCari_(id), d = r.d, rm = rm_(o.rm), sebab = String(o.sebab || '').trim().slice(0, 200), v = vid ? dentVisit_(d, vid) : null, baki = dentBaki_(d); let min = 0;
    if (d.st === 'batal') throw new Error('Plan ni dah dibatalkan'); if (!(Number(o.rm) >= 0)) throw new Error('Isi jumlah dibayar'); if (rm > baki) throw new Error('Baki pesakit RM ' + baki.toFixed(2) + ' sahaja'); if (rm > 0 && DENT_CARA_.indexOf(o.cara) < 0) throw new Error('Pilih cara bayaran');
    if (v) {
      if (v.st === 'plan') throw new Error('Dr belum hantar visit ni'); if (v.st === 'bayar') throw new Error('Visit ni dah direkod oleh ' + v.oleh);
      min = dentKira_(d, v, set_()).min; if (rm < min && !sebab) throw new Error('Kurang dari minimum RM ' + min.toFixed(2) + '. Tulis sebab.');
      if (v.stage === 'Issue' && rm < baki && !v.lulus) throw new Error('Issue mesti bayar penuh, atau minta owner luluskan dulu');
      v.st = 'bayar'; v.min = min; v.tBayar = kini_(); v.oleh = me.nama;
    } else if (!rm) throw new Error('Isi jumlah dibayar');
    d.bayar.push({id: id_('B'), v: vid || '', t: kini_(), rm: rm, cara: rm ? o.cara : '-', min: min, sebab: rm < min ? sebab : '', oleh: me.nama});
    dentHabis_(d); dentLetak_(d, r); log_(me, 'Denture bayar', d.p + ' · RM ' + rm.toFixed(2) + (rm < min ? ' (min RM ' + min.toFixed(2) + ': ' + sebab + ')' : ''));
  });
  return dentMuat_(me);
}
function dentHabis_(d) { d.st = d.visit.some(v => v.stage === 'Issue' && v.st === 'bayar') && dentBaki_(d) <= 0 && d.visit.every(v => v.st === 'bayar') ? 'siap' : 'aktif'; }
/** Betulkan rekod tersalah: Ruby / owner batalkan dengan sebab. Rekod asal kekal, visit dibuka semula untuk kaunter. */
function dentBatalBayar_(me, id, bid, sebab) {
  perlu_(me.urus, 'Batal bayaran denture'); if (!String(sebab || '').trim()) throw new Error('Tulis sebab');
  kunci_(() => { const r = dentCari_(id), d = r.d, b = d.bayar.find(x => x.id === bid); if (!b || b.batal) return; b.batal = {t: kini_(), oleh: me.nama, sebab: String(sebab).slice(0, 200)};
    const v = b.v && d.visit.find(x => x.id === b.v); if (v) { v.st = 'hantar'; delete v.tBayar; delete v.oleh; } dentHabis_(d); dentLetak_(d, r); log_(me, 'Denture batal bayaran', d.p + ' · RM ' + b.rm.toFixed(2) + ' · ' + b.batal.sebab); });
  return dentMuat_(me);
}
/** Issue dengan baki: kaunter minta, owner luluskan. */
function dentMinta_(me, id, vid, sebab) {
  perlu_(dentKaunter_(me), 'Kutipan denture'); if (!String(sebab || '').trim()) throw new Error('Tulis sebab');
  kunci_(() => { const r = dentCari_(id), v = dentVisit_(r.d, vid); if (v.st !== 'hantar') return; v.minta = {t: kini_(), oleh: me.nama, sebab: String(sebab).slice(0, 200)}; delete v.lulus; dentLetak_(r.d, r); log_(me, 'Denture minta lulus', r.d.p + ' · ' + v.minta.sebab); });
  return dentMuat_(me);
}
function dentLulus_(me, id, vid, ya) {
  perlu_(me.owner, 'Luluskan Issue dengan baki');
  kunci_(() => { const r = dentCari_(id), v = dentVisit_(r.d, vid); if (v.st !== 'hantar') return; if (ya) v.lulus = {t: kini_(), oleh: me.nama}; else delete v.lulus; if (v.minta) v.minta.jwb = ya ? 'lulus' : 'tolak'; dentLetak_(r.d, r); log_(me, ya ? 'Denture lulus baki' : 'Denture tolak baki', r.d.p); });
  return dentMuat_(me);
}
/** Batalkan plan (pesakit tak jadi). Kes lab dilepaskan dari plan. */
function dentBatal_(me, id, sebab) {
  perlu_(me.dr, 'Visit plan'); if (!String(sebab || '').trim()) throw new Error('Write a reason');
  kunci_(() => { const r = dentCari_(id), d = dentPunya_(me, r); if (dentBayar1_(d) > 0) throw new Error('The patient has already paid RM ' + dentBayar1_(d).toFixed(2) + '. Settle the refund first.'); if (d.visit.some(v => v.st === 'hantar')) throw new Error('Undo the visit that is waiting at the counter first');
    semua_('Kes').filter(c => c.d.dent === id).forEach(c => { c.d.dent = c.d.guna ? '-' : ''; kesLetak_(c.d, c); }); d.st = 'batal'; d.sebab = String(sebab).slice(0, 200); dentLetak_(d, r); log_(me, 'Denture batal', d.p + ' · ' + d.sebab); });
  return dentMuat_(me);
}

// PUSAT LAB · 9. Aligner: batch ikut pusingan 1 (80%), harga batch, tracking pesakit, refinement.
// SOP: pusingan 1 = 80% pertama ikut plan (Settings). Selebihnya WAJIB refinement: scan semula, kes baru. Baki set plan asal tak dibuat.
// k.hr = {tray, aks}: harga tray dan aksesori dikunci masa kes di-submit. Satu pesakit ikut satu harga sampai habis, termasuk refinement.
// Harga plan (Settings: fee) termasuk refinement pertama (alnRef). Tray dikira setiap batch.
// k.pt = {mula, hari, beri, kini: {set, t}}   beri = set yang dah diberi kepada pesakit (sampai nombor ni)
const ALN_KUNCI_ = ['hr', 'pt', 'minta', 'tamat', 'setDari', 'setHingga', 'penuh', 'aln'];   // app tak boleh ubah terus

/** Berapa set jumlah, dan sampai set berapa untuk pusingan 1. Refinement: siap semua terus. */
function alnKira_(k, s) {
  const p = k.plan || {}, n = Math.max(Number(p.U) || 0, Number(p.L) || 0), r = k.penuh || p.ref ? n : Math.max(1, Math.floor(n * Number(s.alnPct) / 100));
  return {n: n, r1: Math.min(n, r), penuh: r >= n};
}
const alnHingga_ = (k, s) => k.batch ? Number(k.setHingga) || Math.min(alnKira_(k, s).n, k.batch * Number(s.batch)) : 0;

/** Kedudukan pesakit hari ni dan apa yang perlu dibuat seterusnya. st: mula · ambil · batch · tunggu · scan · siap · ok · tamat */
function alnStatus_(k, s) {
  const ini = hariIni_(), z = alnKira_(k, s), pt = k.pt || {}, dibuat = alnHingga_(k, s), sampai = k.st === 'shipped' || k.st === 'received' ? dibuat : (k.hist || []).reduce((a, h) => Math.max(a, Number(h.hingga) || 0), 0);
  const hari = Number(pt.hari) || Number(s.alnHari), beri = Number(pt.beri) || 0, asas = pt.kini && pt.kini.set ? pt.kini : {set: 1, t: pt.mula};
  const kini = pt.mula ? Math.max(1, Math.min(z.r1, asas.set + Math.max(0, Math.floor(bezaHari_(asas.t, ini) / hari)))) : 0, awal = Number(s.alnAwal);
  const o = {n: z.n, r1: z.r1, penuh: z.penuh, dibuat: dibuat, sampai: sampai, beri: beri, kini: kini, hari: hari, mula: pt.mula || '', dari: beri + 1, hingga: Math.min(sampai, beri + Number(s.alnAmbil))};
  if (kini) { const t = new Date(Date.parse(asas.t) + (kini - asas.set + 1) * hari * 864e5); o.tukar = kini < z.r1 ? t.toISOString().slice(0, 10) : '';
    const tamatR = new Date(Date.parse(asas.t) + (z.r1 - asas.set + 1) * hari * 864e5).toISOString().slice(0, 10); if (!z.penuh) { o.akhir = tamatR; o.lewat = Math.max(0, bezaHari_(tamatR, ini)); } }
  const bezaR = z.r1 - kini;
  if (k.tamat) { o.st = 'tamat'; o.teks = k.tamat.kod ? 'Refinement started, case ' + k.tamat.kod : 'Treatment finished ' + k.tamat.t; }
  else if (!sampai) { o.st = 'tunggu'; o.teks = 'Batch ' + k.batch + ' is in the lab'; }
  else if (!pt.mula) { o.st = 'mula'; o.teks = 'Enter the start date and how many sets were given'; }
  else if (z.penuh && kini >= z.n && beri >= z.n) { o.st = 'siap'; o.teks = 'On the last set, ' + z.n + '. Check and close the case, or send a refinement'; }
  else if (sampai > beri && kini >= beri) { o.st = 'ambil'; o.teks = 'Collect sets ' + o.dari + ' to ' + o.hingga + ' now'; }
  else if (!z.penuh && bezaR <= awal) { o.st = 'scan'; o.teks = o.lewat ? 'Refinement is late. The last set ended ' + o.lewat + ' day' + (o.lewat > 1 ? 's' : '') + ' ago' : bezaR > 0 ? 'Book the rescan. Round 1 ends at set ' + z.r1 + ', then refinement' : 'Last set of round 1. Rescan and send the refinement'; }
  else if (k.minta) { o.st = 'tunggu'; o.teks = 'Next batch asked by ' + k.minta.oleh + ', waiting for the planner'; }
  else if (dibuat < z.r1 && kini >= dibuat - awal) { o.st = 'batch'; o.teks = 'Start the next batch. The last set made is ' + dibuat; }
  else if (dibuat > sampai) { o.st = 'ok'; o.teks = 'Batch ' + k.batch + ' is in the lab'; }
  else { o.st = 'ok'; o.teks = sampai > beri ? 'Sets ' + o.dari + ' to ' + sampai + ' are ready at the clinic' : 'On track'; }
  return o;
}

/** Planner hantar batch seterusnya. Server kira set dan harga: tiada siapa perlu ingat. */
function alnHantar_(me, kod) {
  // plan.buat = 'dr': client fabricate sendiri, STL dihantar terus (Stl.gs)
  perlu_(me.owner, 'Send batch'); let nota = '';
  kunci_(() => {
    const r = kesCari_(kod); if (!r || !r.d.plan) throw new Error('Kes ' + kod + ' tak dijumpai'); const k = r.d, s = set_(), p = k.plan, z = alnKira_(k, s), lama = alnHingga_(k, s);
    if (!z.n) throw new Error('Enter the number of aligners first'); if (p.buat === 'dr') throw new Error('The doctor makes these aligners. Send the STL instead'); if (!k.batch && p.st !== 'approved') throw new Error('The doctor has not approved this plan yet'); if (k.tamat) throw new Error('This round is closed');
    if (k.batch && ['shipped', 'received'].indexOf(k.st) < 0) throw new Error('Batch ' + k.batch + ' is still in the lab');
    if (lama >= z.r1) throw new Error(z.penuh ? 'All sets are made' : 'Round 1 is finished at set ' + z.r1 + '. The rest needs a refinement');
    const nb = (k.batch || 0) + 1, dari = lama + 1, hingga = Math.min(z.r1, lama + Number(s.batch)), U = Number(p.U) || 0, L = Number(p.L) || 0, kira = x => Math.max(0, Math.min(x, hingga) - dari + 1), biji = kira(U) + kira(L), rahang = (U ? 1 : 0) + (L ? 1 : 0), planRm = nb === 1 && k.dal ? Number(p.fee) || 0 : 0;   // PROSmile: harga plan masuk invois batch 1. Klinik luar bayar plan dahulu
    if (k.batch) k.hist = (k.hist || []).concat([{batch: k.batch, trays: (k.trays || []).length, hingga: lama, hantar: k.tHantar || '', inv: (k.inv || {}).no || '', rm: k.rm}]);
    if (!k.batch && k.inv) p.inv = k.inv.no; delete k.inv; delete k.minta; delete k.tHantar; delete k.tTerima; delete k.tkh;
    const due = new Date(Date.now() + 288e5 + Number(s.due) * 864e5);
    const hr = k.hr = k.hr || {tray: Number(s.alnRm), aks: Number(s.alnAks)};
    Object.assign(k, {aligner: true, batch: nb, setDari: dari, setHingga: hingga, trays: Array(hingga - dari + 1).fill(0), arch: U && L ? 'UL' : U ? 'U' : 'L', rm: rm_(biji * hr.tray + (nb === 1 && !p.ref ? rahang * hr.aks : 0) + planRm), biji: biji,
      due: due.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][due.getUTCMonth()], sum: (p.ref ? 'Refinement' : 'Aligner') + ' · Batch ' + nb + ' · Set ' + dari + '–' + hingga + ' · ' + (U && L ? 'Upper + Lower' : U ? 'Upper only' : 'Lower only') + (planRm ? ' · Treatment plan RM' + planRm : ''), team: {D: '', P: '', F: ''}, chk: [], foto: false, qcNota: ''});
    p.st = 'prod'; tukarSt_(me, k, 'prod'); kesLetak_(k, r); nota = 'Batch ' + nb + ' (set ' + dari + '–' + hingga + ') sent to the lab'; log_(me, 'Aligner', kod + ' · ' + nota + ' · RM ' + k.rm);
  });
  return Object.assign(labMuat_(me), {nota: nota});
}
const alnPunya_ = (me, kod) => { const r = kesCari_(kod); if (!r || !r.d.aligner) throw new Error('Aligner case not found'); if (!me.lab && r.d.email !== me.email) throw new Error('Kes ' + kod + ' bukan kes anda'); return r; };
/** Rekod pesakit: tarikh mula, hari setiap set, set diberi, set sekarang. Lab atau Dr kes tu. */
function alnTrack_(me, kod, o) {
  perlu_(me.lab || me.dr, 'Aligner'); const tarikh = t => { if (!/^\d{4}-\d\d-\d\d$/.test(t)) throw new Error('Enter a date'); return t; };
  kunci_(() => {
    const r = alnPunya_(me, kod), k = r.d, s = set_(), a = alnStatus_(k, s), pt = k.pt = Object.assign({}, k.pt), apa = [];
    if (o.mula !== undefined) { if (pt.mula !== o.mula) delete pt.kini; pt.mula = tarikh(o.mula); apa.push('mula ' + o.mula); }
    if (o.hari !== undefined) { const h = Number(o.hari); if (!(h >= 5 && h <= 30)) throw new Error('Days per set: 5 to 30'); if (pt.hari !== h && pt.mula && a.kini) pt.kini = {set: a.kini, t: hariIni_()}; pt.hari = h; }
    if (o.beri !== undefined) { const b = Math.round(Number(o.beri)); if (!(b >= 0 && b <= a.sampai)) throw new Error('Only sets up to ' + a.sampai + ' have left the lab'); pt.beri = b; apa.push('diberi sampai set ' + b); }
    if (o.kini !== undefined) { const n = Math.round(Number(o.kini)); if (!(n >= 1 && n <= a.r1)) throw new Error('Set 1 to ' + a.r1); if (!pt.mula) throw new Error('Enter the start date first'); if (n !== a.kini) { pt.kini = {set: n, t: hariIni_()}; apa.push('kini set ' + n); } }
    pt.log = (pt.log || []).concat(apa.length ? [[kini_(), me.nama, apa.join(', ')]] : []).slice(-40); kesLetak_(k, r);
  });
  return labMuat_(me);
}
/** apa: 'batch' (Dr minta batch seterusnya) · 'tutup' (rawatan siap) · 'buka' */
function alnBuat_(me, kod, apa) {
  perlu_(me.lab || me.dr, 'Aligner');
  kunci_(() => {
    const r = alnPunya_(me, kod), k = r.d, a = alnStatus_(k, set_());
    if (apa === 'batch') { if (a.dibuat >= a.r1) throw new Error('All sets of this round are made'); k.minta = {t: hariIni_(), oleh: me.nama}; noti_(me, notiOwner_(), 'aln', 'Next batch requested', kod + ' · ' + me.nama); }
    else if (apa === 'tutup') k.tamat = {t: hariIni_(), kod: '', oleh: me.nama};
    else if (apa === 'buka') { if (k.tamat && k.tamat.kod) throw new Error('A refinement is already running'); delete k.tamat; }
    else throw new Error('?');
    kesLetak_(k, r); log_(me, 'Aligner ' + apa, kod);
  });
  return labMuat_(me);
}
/** Kes baru aligner / refinement → masuk Planner. Dipanggil oleh kesBaru_. */
function alnBaru_(me, k, o, luar, foto) {
  const s = set_(), ref = o.svc === 'Refinement' ? String(o.ref || '').split(' ')[0] : '', p = {st: 'new', fee: Number(s.fee) || 0, slip: false, mula: hariIni_(), U: '', L: '', ipr: '', att: '', link: '', nota: '', rev: 0, fail: []};
  if (o.svc === 'Aligner planning' && (o.cc || []).indexOf('Midline Correction') >= 0 && !(o.mid === 'Upper' || o.mid === 'Lower' || o.mid === 'Others' && String(o.midR || '').trim())) throw new Error('Answer: which midline to follow?');
  k.hr = {tray: Number(s.alnRm), aks: Number(s.alnAks)}; Object.assign(p, fotoSimpan_(me, k.kod, foto));
  if (o.svc === 'Refinement') {
    const r = kesCari_(ref); if (!r || r.d.email !== me.email || !r.d.plan) throw new Error('Choose the existing aligner case'); if (r.d.tamat && r.d.tamat.kod) throw new Error('Refinement ' + r.d.tamat.kod + ' is already running for this patient');
    p.ref = ref; p.pus = (Number(r.d.plan.pus) || 0) + 1; if (p.pus <= Number(s.alnRef)) p.fee = 0;   // refinement pertama termasuk dalam harga plan
    if (r.d.hr) k.hr = r.d.hr; r.d.tamat = {t: hariIni_(), kod: k.kod, oleh: me.nama}; delete r.d.minta; kesLetak_(r.d, r);
  }
  if (k.urg) p.fee = rm_(p.fee * 1.3); if (luar && p.fee > 0) { p.st = 'pay'; p.mula = ''; }
  k.st = 'plan'; k.plan = p; k.rm = p.fee;
}
/** Sekali sehari (orang pertama buka app hari tu): noti kepada Dr bila pesakit perlu rescan / refinement atau batch baru. Diulang setiap 7 hari selagi belum dibuat. */
function alnIngat_(me) {
  const p = PropertiesService.getScriptProperties(), ini = hariIni_(); if (p.getProperty('ALN_HARI') === ini) return; p.setProperty('ALN_HARI', ini); const s = set_();
  const L = semua_('Kes').filter(r => r.d.aligner && !r.d.tamat && r.d.email).map(r => ({r: r, a: alnStatus_(r.d, s)})).filter(x => { const g = (x.r.d.pt || {}).ing; return ['scan', 'batch'].indexOf(x.a.st) >= 0 && !(g && g.st === x.a.st && bezaHari_(g.t, ini) < 7); }); if (!L.length) return;
  kunci_(() => L.forEach(x => { const r = kesCari_(x.r.Kod), k = r.d; k.pt = Object.assign({}, k.pt, {ing: {st: x.a.st, t: ini}}); kesLetak_(k, r); noti_({email: ''}, [k.email], 'aln', x.a.st === 'batch' ? 'Aligner: next batch' : x.a.lewat ? 'Refinement is late' : 'Aligner: rescan and refinement', k.kod + ' · open Status › Aligner patients'); if (x.a.st === 'batch') noti_({email: ''}, notiOwner_(), 'aln', 'Aligner: next batch', k.kod + ' · make the STL for the next batch'); }));
}

// PUSAT LAB · 10. Noti: push notification ke phone (percuma, tanpa Firebase).
// Setiap orang pilih sendiri noti apa yang dia nak, dalam Setting app masing-masing. Tiada pilihan = tiada noti.
// Noti tak pernah tulis nama pesakit atau jumlah RM, sebab ia keluar di skrin kunci phone.
TAB.Noti = ['ID', 'Email', 'Peranti', 'Dibuat', 'Data'];   // Data: {ep, k, a, j: {jenis: app}}
const NOTI_JENIS_ = ['kesbaru', 'qc', 'slip', 'plan', 'kes', 'planbaru', 'planjawab', 'aln', 'chat', 'cuti', 'gaji', 'lulus', 'am'];
const NOTI_HOS_ = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
let NOTI_ = [];   // giliran dalam satu panggilan, dihantar selepas data disimpan

/** Beratur satu noti. L = email. Pengirim sendiri tak dapat. */
function noti_(me, L, jenis, tajuk, teks) { L = L.filter((e, i) => e && e !== me.email && L.indexOf(e) === i); if (L.length) NOTI_.push({L: L, j: jenis, t: tajuk, b: teks}); }
const notiOwner_ = () => semua_('Akses').filter(x => x.Aktif === 'Ya' && x.Window === 'owner').map(x => x.Email.toLowerCase());
const notiLab_ = () => semua_('Akses').filter(x => x.Aktif === 'Ya' && (x.Lab === 'Ya' || x.Window === 'owner')).map(x => x.Email.toLowerCase());

/** App: kunci awam untuk daftar phone, dan pilihan semasa phone ni. */
function notiMuat_(me, ep) { const r = semua_('Noti').find(x => x.Email === me.email && x.d.ep === ep); return {kunci: notiKunci_().awam, j: r ? r.d.j : {}}; }
/** Simpan pilihan phone ni. j = {jenis: app}. Kosong = phone ni berhenti terima noti. */
function notiSimpan_(me, sub, j, peranti) {
  sub = sub || {}; const k = sub.keys || {}, ep = String(sub.endpoint || ''), pilih = {};
  Object.keys(j || {}).forEach(x => { if (NOTI_JENIS_.indexOf(x) >= 0) pilih[x] = String(j[x]).replace(/[^a-z]/g, '').slice(0, 10); });
  if (!NOTI_HOS_.test(ep) || !/^[\w-]{80,100}$/.test(k.p256dh || '') || !/^[\w-]{16,40}$/.test(k.auth || '')) throw new Error('Phone ini tidak menyokong notification');
  return kunci_(() => {
    const L = semua_('Noti').filter(x => x.d.ep === ep), r = L.find(x => x.Email === me.email) || {ID: id_('N')}, s = tab_('Noti');
    if (Object.keys(pilih).length) letak_('Noti', Object.assign(r, {Email: me.email, Peranti: String(peranti || '').slice(0, 40), Dibuat: kini_(), d: {ep: ep, k: k.p256dh, a: k.auth, j: pilih}}));
    L.filter(x => x !== r || !Object.keys(pilih).length).map(x => x._r).sort((a, b) => b - a).forEach(n => s.deleteRow(n)); MEMO_ = {};
    return {j: pilih};
  });
}
/** Noti ujian ke phone ni sahaja. */
function notiUji_(me, ep, app) {
  const r = semua_('Noti').find(x => x.Email === me.email && x.d.ep === ep); if (!r) throw new Error('Hidupkan satu noti dahulu');
  const n = notiKirim_([{r: r, m: {t: 'Noti berfungsi', b: 'Phone ni dah boleh terima noti.', a: String(app || '').replace(/[^a-z]/g, ''), k: 'uji'}}]); if (!n) throw new Error('Noti tak sampai. Matikan dan hidupkan semula noti.');
  return {ok: true};
}
/** Hantar semua yang beratur. Gagal di sini tak ganggu kerja yang dah disimpan. */
function notiHantar_() {
  const Q = NOTI_; NOTI_ = []; if (!Q.length) return 0;
  const D = semua_('Noti'), L = []; if (!D.length) return 0;
  Q.forEach(q => D.forEach(r => { if (q.L.indexOf(r.Email) >= 0 && r.d.j[q.j]) L.push({r: r, m: {t: q.t, b: q.b, a: r.d.j[q.j], k: q.j}}); }));
  return L.length ? notiKirim_(L.slice(0, 60)) : 0;
}
function notiKirim_(L) {
  const K = notiKunci_(), jwt = {}, R = L.map(x => {
    const d = x.r.d, aud = d.ep.match(/^https:\/\/[^\/]+/)[0]; jwt[aud] = jwt[aud] || notiJwt_(K, aud);
    return {url: d.ep, method: 'post', contentType: 'application/octet-stream', payload: isyarat_(notiKunciMesej_(JSON.stringify(x.m), d.k, d.a)), muteHttpExceptions: true,
      headers: {'Content-Encoding': 'aes128gcm', TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + jwt[aud] + ', k=' + K.awam}};
  });
  const st = UrlFetchApp.fetchAll(R).map(r => r.getResponseCode()), mati = L.filter((x, i) => st[i] === 404 || st[i] === 410).map(x => x.r.ID);   // app dah dibuang dari phone
  if (mati.length) kunci_(() => { semua_('Noti').filter(x => mati.indexOf(x.ID) >= 0).map(x => x._r).sort((a, b) => b - a).forEach(n => tab_('Noti').deleteRow(n)); MEMO_ = {}; });
  return st.filter(c => c >= 200 && c < 300).length;
}

/** Sambungan dari server PROSmile (NotiKlinik.gs). Kunci rahsia diberi kepada owner sahaja, melalui app. */
function notiSambung_(me) { perlu_(me.owner, 'Noti'); const p = PropertiesService.getScriptProperties(); let k = p.getProperty('NOTI_SAMBUNG'); if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('NOTI_SAMBUNG', k); } return {kunci: k}; }
/** L = [{untuk: [email], j, t, b}] */
function notiMasuk_(kunci, L) {
  const k = PropertiesService.getScriptProperties().getProperty('NOTI_SAMBUNG'); if (!k || String(kunci) !== k) throw new Error('Kunci noti salah');
  (L || []).slice(0, 60).forEach(x => { if (NOTI_JENIS_.indexOf(x.j) >= 0) NOTI_.push({L: (x.untuk || []).map(e => String(e).toLowerCase()), j: x.j, t: String(x.t || '').slice(0, 80), b: String(x.b || '').slice(0, 160)}); });
  return {n: notiHantar_()};
}

// PUSAT LAB · 11. Noti: matematik kunci (standard Web Push: RFC 8291, 8188, 8292). Tak perlu diubah.
const PQ_ = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), NQ_ = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const GQ_ = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
const S0_ = BigInt(0), S1_ = BigInt(1), S2_ = BigInt(2), S3_ = BigInt(3), S8_ = BigInt(8);
const mod_ = (a, m) => { const r = a % m; return r < S0_ ? r + m : r; };
function songsang_(a, m) { let [r0, r1, s0, s1] = [m, mod_(a, m), S0_, S1_]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return mod_(s0, m); }
function ganda_(P) {   // titik Jacobian
  const [x, y, z] = P; if (!y) return [S0_, S1_, S0_]; const a = mod_(y * y, PQ_), b = mod_(BigInt(4) * x * a, PQ_), zz = mod_(z * z, PQ_), m = mod_(S3_ * (x - zz) * (x + zz), PQ_), X = mod_(m * m - S2_ * b, PQ_);
  return [X, mod_(m * (b - X) - S8_ * a * a, PQ_), mod_(S2_ * y * z, PQ_)];
}
function campur_(P, Q) {   // Q = titik biasa [x, y]
  const [x, y, z] = P; if (!z) return [Q[0], Q[1], S1_]; const zz = mod_(z * z, PQ_), h = mod_(Q[0] * zz - x, PQ_), r = mod_(Q[1] * zz * z - y, PQ_);
  if (!h) return r ? [S0_, S1_, S0_] : ganda_(P); const hh = mod_(h * h, PQ_), hhh = mod_(h * hh, PQ_), v = mod_(x * hh, PQ_), X = mod_(r * r - hhh - S2_ * v, PQ_);
  return [X, mod_(r * (v - X) - y * hhh, PQ_), mod_(z * h, PQ_)];
}
function darab_(k, Q) { let P = [S0_, S1_, S0_]; const b = k.toString(2); for (let i = 0; i < b.length; i++) { P = ganda_(P); if (b[i] === '1') P = campur_(P, Q); } const zi = songsang_(P[2], PQ_), z2 = mod_(zi * zi, PQ_); return [mod_(P[0] * z2, PQ_), mod_(P[1] * z2 * zi, PQ_)]; }

const isyarat_ = b => b.map(x => x > 127 ? x - 256 : x), bait_ = b => b.map(x => x & 255), teksBait_ = s => bait_(Utilities.newBlob(s).getBytes());
const besar_ = b => BigInt('0x' + (b.map(x => ('0' + x.toString(16)).slice(-2)).join('') || '0')), kecil32_ = n => { const h = n.toString(16).padStart(64, '0'), o = []; for (let i = 0; i < 64; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return o; };
const b64u_ = b => Utilities.base64EncodeWebSafe(isyarat_(b)).replace(/=+$/, ''), dariB64u_ = s => bait_(Utilities.base64DecodeWebSafe(s + '==='.slice((s.length + 3) % 4)));
const sha_ = b => bait_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, isyarat_(b))), hmac_ = (k, b) => bait_(Utilities.computeHmacSha256Signature(isyarat_(b), isyarat_(k)));
/** 32 bait rawak daripada UUID Google (penjana rawak selamat). */
const rawak_ = () => sha_(teksBait_(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid()));
const rahsia_ = () => mod_(besar_(rawak_()), NQ_ - S1_) + S1_, titikBait_ = P => [4].concat(kecil32_(P[0]), kecil32_(P[1]));

/** Kunci server, dibuat sekali dan disimpan dalam Script Properties. */
function notiKunci_() {
  const p = PropertiesService.getScriptProperties(), a = p.getProperty('NOTI_KUNCI'); if (a) return JSON.parse(a);
  return kunci_(() => { const b = p.getProperty('NOTI_KUNCI'); if (b) return JSON.parse(b); const d = rahsia_(), k = {awam: b64u_(titikBait_(darab_(d, GQ_))), d: b64u_(kecil32_(d))}; p.setProperty('NOTI_KUNCI', JSON.stringify(k)); return k; });
}
/** Tandatangan ES256, sah 12 jam, disimpan 5 jam. */
function notiJwt_(K, aud) {
  const c = CacheService.getScriptCache(), n = 'jwt' + aud, ada = c.get(n); if (ada) return ada;
  const s = b64u_(teksBait_(JSON.stringify({typ: 'JWT', alg: 'ES256'}))) + '.' + b64u_(teksBait_(JSON.stringify({aud: aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'mailto:bobbydentallab25@gmail.com'})));
  const e = besar_(sha_(teksBait_(s))), d = besar_(dariB64u_(K.d)); let r, t;
  do { const k = rahsia_(); r = mod_(darab_(k, GQ_)[0], NQ_); t = mod_(songsang_(k, NQ_) * (e + r * d), NQ_); } while (!r || !t);
  const j = s + '.' + b64u_(kecil32_(r).concat(kecil32_(t))); c.put(n, j, 18000); return j;
}
/** Kunci mesej supaya phone penerima sahaja boleh baca. */
function notiKunciMesej_(teks, p256dh, auth) {
  const ua = dariB64u_(p256dh), U = [besar_(ua.slice(1, 33)), besar_(ua.slice(33))]; if (ua.length !== 65 || mod_(U[1] * U[1] - (U[0] * U[0] * U[0] - S3_ * U[0] + BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b')), PQ_)) throw new Error('Kunci phone tak sah');
  const d = rahsia_(), as = titikBait_(darab_(d, GQ_)), ecdh = kecil32_(darab_(d, U)[0]), garam = rawak_().slice(0, 16), T = teksBait_, N = '\u0000';
  const ikm = hmac_(hmac_(dariB64u_(auth), ecdh), T('WebPush: info' + N).concat(ua, as, [1])), prk = hmac_(garam, ikm);
  const cek = hmac_(prk, T('Content-Encoding: aes128gcm' + N).concat([1])).slice(0, 16), iv = hmac_(prk, T('Content-Encoding: nonce' + N).concat([1])).slice(0, 12);
  return garam.concat([0, 0, 16, 0, 65], as, gcm_(cek, iv, T(teks).concat([2])));
}

let SBOX_ = null;
const x2_ = a => ((a << 1) ^ (a & 128 ? 27 : 0)) & 255;
function sbox_() { if (SBOX_) return SBOX_; const s = [99]; let p = 1, q = 1; do { p = p ^ x2_(p); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; const r = (v, n) => ((v << n) | (v >> (8 - n))) & 255; s[p] = q ^ r(q, 1) ^ r(q, 2) ^ r(q, 3) ^ r(q, 4) ^ 99; } while (p !== 1); return SBOX_ = s; }
function aes_(kunci) {
  const S = sbox_(), w = []; for (let i = 0; i < 4; i++) w.push(kunci.slice(i * 4, i * 4 + 4));
  for (let i = 4, rc = 1; i < 44; i++) { let t = w[i - 1].slice(); if (i % 4 === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = x2_(rc); } w.push(w[i - 4].map((x, j) => x ^ t[j])); }
  const rk = r => [].concat(w[r * 4], w[r * 4 + 1], w[r * 4 + 2], w[r * 4 + 3]);
  return blok => {
    let s = blok.map((x, i) => x ^ rk(0)[i]);
    for (let r = 1; r <= 10; r++) {
      const t = s.map((_, i) => S[s[(i + 4 * (i % 4)) % 16]]), k = rk(r); s = t;
      if (r < 10) { s = []; for (let c = 0; c < 16; c += 4) { const a = t.slice(c, c + 4), e = a[0] ^ a[1] ^ a[2] ^ a[3]; a.forEach((x, i) => s.push(x ^ e ^ x2_(x ^ a[(i + 1) % 4]))); } }
      s = s.map((x, i) => x ^ k[i]);
    }
    return s;
  };
}
/** AES-128-GCM → teks terkunci + tag 16 bait. */
function gcm_(kunci, iv, data) {
  const E = aes_(kunci), R = BigInt('0xe1000000000000000000000000000000'), H = besar_(E(new Array(16).fill(0))), kira = n => iv.concat([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]), out = [];
  for (let i = 0; i < data.length; i += 16) { const k = E(kira(i / 16 + 2)); data.slice(i, i + 16).forEach((x, j) => out.push(x ^ k[j])); }
  let y = S0_; const serap = b => { const x = besar_(b.concat(new Array(16 - b.length).fill(0))) ^ y; let z = S0_, v = H; for (let i = 127; i >= 0; i--) { if ((x >> BigInt(i)) & S1_) z ^= v; v = v & S1_ ? (v >> S1_) ^ R : v >> S1_; } y = z; };
  for (let i = 0; i < out.length; i += 16) serap(out.slice(i, i + 16));
  const n = out.length * 8; serap([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  const t0 = E(kira(1)), h = y.toString(16).padStart(32, '0'); return out.concat(t0.map((x, i) => x ^ parseInt(h.substr(i * 2, 2), 16)));
}

// PUSAT LAB · 12. STL aligner. Dua laluan:
//   1. Lab buat: planner upload ikut batch, staf lab download di Production.
//   2. Client buat sendiri (plan.buat = 'dr'): plan approve + yuran plan dah bayar → STL dihantar kepada Dr (stlHantar).
// Letak fail ni PALING BAWAH dalam project.
// k.stl = {nombor batch, atau 'dr' untuk client: [{i: id Drive, n: nama, b: saiz asal, z: 1 kalau dimampatkan}]}. Fail duduk dalam Drive › Pusat Lab › STL.
ALN_KUNCI_.push('stl');   // app tak boleh ubah terus
API.stlNaik = stlNaik_; API.stlAmbil = stlAmbil_; API.stlBuang = stlBuang_; API.stlHantar = stlHantar_;

function stlFolder_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('FOLDER_STL'); if (id) try { return DriveApp.getFolderById(id); } catch (e) {}
  const f = folder_().createFolder('STL'); p.setProperty('FOLDER_STL', f.getId()); return f;
}
/** STL yang diupload sekarang untuk batch mana: batch 1 kalau belum hantar, batch seterusnya kalau yang lama dah keluar. */
const stlBatch_ = k => k.plan.buat === 'dr' && !k.batch ? 'dr' : !k.batch ? 1 : ['shipped', 'received'].indexOf(k.st) >= 0 ? k.batch + 1 : k.batch;
const stlKes_ = kod => { const r = kesCari_(kod); if (!r || !r.d.plan) throw new Error('Case not found'); return r; };
const stlTrash_ = id => { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} };

/** o = {n: nama, b: saiz asal, z: dimampatkan}. Nama sama = ganti yang lama. */
function stlNaik_(me, kod, o, b64) {
  perlu_(me.owner, 'Upload STL'); const n = String((o || {}).n || '').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 60);
  if (!/\.(stl|zip|3mf|obj|ply)$/i.test(n)) throw new Error(n + ': STL, 3MF, OBJ, PLY or ZIP only'); if (!b64 || b64.length > 38e6) throw new Error(n + ' is too large');
  stlKes_(kod); const id = stlFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), o.z ? 'application/gzip' : 'application/octet-stream', kod + ' ' + n + (o.z ? '.gz' : ''))).getId();
  let ganti = [], hasil;
  try { kunci_(() => {
    const r = stlKes_(kod), k = r.d, B = stlBatch_(k), S = k.stl = Object.assign({}, k.stl), L = S[B] || []; if (L.filter(f => f.n !== n).length >= 120) throw new Error('120 files at most per batch. Use a ZIP');
    ganti = L.filter(f => f.n === n).map(f => f.i); S[B] = L.filter(f => f.n !== n).concat([Object.assign({i: id, n: n, b: Math.round(Number(o.b)) || 0}, o.z ? {z: 1} : {})]); kesLetak_(k, r); hasil = {b: B, L: S[B]};
  }); } catch (e) { stlTrash_(id); throw e; }
  ganti.forEach(stlTrash_); return hasil;
}
function stlAmbil_(me, kod, id) {
  const k = stlKes_(kod).d, S = k.stl || {}; perlu_(me.lab || k.email === me.email && k.plan.st === 'stl', 'STL'); if (!Object.keys(S).some(b => S[b].some(f => f.i === id))) throw new Error('File not found');
  return Utilities.base64Encode(DriveApp.getFileById(id).getBlob().getBytes());
}
/** id kosong = buang semua STL batch tu. */
function stlBuang_(me, kod, b, id) {
  perlu_(me.owner, 'Remove STL'); let buang = [], hasil;
  kunci_(() => { const r = stlKes_(kod), S = r.d.stl = Object.assign({}, r.d.stl), L = S[b] || []; buang = L.filter(f => !id || f.i === id).map(f => f.i); S[b] = L.filter(f => buang.indexOf(f.i) < 0); if (!S[b].length) delete S[b]; kesLetak_(r.d, r); hasil = {b: b, L: S[b] || []}; });
  buang.forEach(stlTrash_); return hasil;
}
/** Yuran plan dah selesai? RM0 (refinement pertama) atau PROSmile = tiada apa nak dibayar dulu. Kes lama tanpa invois: ikut tanda bayar Planner. */
const stlBayar_ = k => k.dal || !(Number(k.plan.fee) > 0) || (k.inv ? k.inv.st === 'bayar' : !!k.plan.slip);
/** Hantar STL kepada Dr yang fabricate sendiri. */
function stlHantar_(me, kod) {
  perlu_(me.owner, 'Send STL');
  kunci_(() => {
    const r = stlKes_(kod), k = r.d, p = k.plan, n = ((k.stl || {}).dr || []).length; if (p.buat !== 'dr') throw new Error('This case is made by the lab'); if (p.st !== 'approved') throw new Error('The doctor has not approved this plan yet');
    if (!stlBayar_(k)) throw new Error('The plan fee is not paid yet' + (k.inv ? ' (invoice ' + k.inv.no + ')' : '')); if (!n) throw new Error('Upload the STL files first');
    p.st = 'stl'; p.tStl = hariIni_(); tukarSt_(me, k, 'received'); kesLetak_(k, r); log_(me, 'STL kepada Dr', kod + ' · ' + n + ' fail'); noti_(me, [k.email], 'plan', 'Your STL files are ready', kod + ' · open Status to download');
  });
  return Object.assign(labMuat_(me), {nota: 'STL sent to the doctor'});
}

// PUSAT LAB · 13. Buang data (owner, laptop). Letak fail ni PALING BAWAH dalam project, selepas Stl.
// Rekod masuk tab Tong dulu (30 hari, boleh pulih). Selepas itu rekod, gambar, video dan STL dibuang terus.
TAB.Tong = ['ID', 'Masa', 'Oleh', 'Jenis', 'Tajuk', 'Data'];
API.buangSenarai = buangSenarai_; API.buangJalan = buangJalan_; API.buangTong = buangTong_; API.buangPulih = buangPulih_; API.buangKekal = buangKekal_;
const BG_HARI = 30, BG_ST = {plan: 'Planning', in: 'Case in', prod: 'Production', qc: 'QC', out: 'Ready to pack', shipped: 'Shipped', received: 'Received'};
// kunci: [nama, tab, tajuk, butiran, tarikh, ada fail?]
const BG_ = {
  kes: ['Kes lab dan aligner', 'Kes', d => d.p, d => [d.kod, d.dr, d.sum, BG_ST[d.st] || d.st, d.inv ? d.inv.no + (d.inv.st === 'bayar' ? ' (dah bayar)' : '') : ''], d => d.masa, d => bgFail_(d).length],
  invois: ['Invois', 'Invois', d => d.no + ' · ' + (d.baris || []).map(b => b.p).join(', '), d => [d.t, d.klinik, d.dr, 'RM ' + rm_(d.jum).toFixed(2), d.tolak ? 'dah ditolak dari Dr' : d.st === 'bayar' ? 'dah bayar' : d.st === 'batal' ? 'batal' : 'belum bayar'], d => d.t, d => d.slip ? 1 : 0],
  denture: ['Plan visit denture', 'Denture', d => d.p, d => [d.t, d.dr, (d.visit || []).length + ' visit', d.st], d => d.t, () => 0],
  shp: ['Penghantaran', 'Shp', d => d.id + ' · ' + d.klinik, d => [(d.kes || []).join(', '), d.cara, d.inv], d => d.t, () => 0],
  klien: ['Client', 'Klien', (d, r) => r.Nama, (d, r) => [r.Jenis === 'dr' ? 'Doktor · ' + r.Klinik : r.Jenis, r.Email], () => '', () => 0]
};
/** Semua fail Drive milik satu kes: gambar, video / simulation, STL. */
const bgFail_ = d => { const p = d.plan || {}, S = d.stl || {}; return [].concat((p.foto || []).map(f => f.id), p.fotoK || [], (p.fail || []).map(f => f.id), ...Object.keys(S).map(b => S[b].map(f => f.i))).filter(Boolean); };
const bgKunci_ = {Kes: 'Kod', Invois: 'ID', Denture: 'ID', Shp: 'ID', Klien: 'ID'};

function buangSenarai_(me, pusat, k, o) {
  perlu_(me.owner, 'Buang data'); k = BG_[k] ? k : 'kes'; o = o || {}; const j = BG_[k], q = String(o.cari || '').trim().toLowerCase(), mula = Number(o.lagi) || 0;
  const L = semua_(j[1]).map(r => ({r: r, d: r.d || {}, t: String(j[4](r.d || {}) || '').slice(0, 10)})).filter(x => (!o.dari || x.t >= o.dari) && (!o.hingga || x.t && x.t <= o.hingga))
    .map(x => ({id: x.r[bgKunci_[j[1]]], t: String(j[2](x.d, x.r) || '(tiada nama)').slice(0, 120), b: [k === 'kes' ? x.t : ''].concat(j[3](x.d, x.r)).filter(Boolean).join(' · '), f: j[5](x.d) ? 1 : 0})).filter(x => !q || (x.id + ' ' + x.t + ' ' + x.b).toLowerCase().indexOf(q) >= 0).reverse();
  return {J: Object.keys(BG_).map(n => ({k: n, n: BG_[n][0], bil: semua_(BG_[n][1]).length})), k: k, jum: L.length, L: L.slice(mula, mula + 200)};
}
const bgRow_ = (n, id) => semua_(n).find(r => r[bgKunci_[n]] === id);
const bgSalin_ = (n, r) => { const o = Object.assign({}, r, {d: r.d}); delete o._r; return {n: n, r: JSON.parse(JSON.stringify(o))}; };

/** Kumpul satu rekod dengan semua yang bergantung padanya. Q.padam = rekod yang dipadam, Q.ikat = pautan yang perlu disambung semula bila pulih. */
function bgKumpul_(n, r, Q) {
  if (Q.padam.some(x => x.n === n && x.r[bgKunci_[n]] === r[bgKunci_[n]])) return; Q.padam.push(bgSalin_(n, r)); const d = r.d || {};
  if (n === 'Kes') {
    semua_('Invois').filter(v => (v.d.baris || []).some(b => b.kod === d.kod)).forEach(v => { const lain = v.d.baris.filter(b => b.kod && b.kod !== d.kod && bgRow_('Kes', b.kod)).map(b => b.kod); if (lain.length && v.d.st !== 'batal') throw new Error(d.kod + ': invois ' + v.d.no + ' dikongsi dengan ' + lain.join(', ') + '. Buang invois tu dulu'); if (!lain.length) bgKumpul_('Invois', v, Q); });
    semua_('Shp').filter(h => (h.d.kes || []).indexOf(d.kod) >= 0).forEach(h => { if (h.d.kes.every(x => x === d.kod)) bgKumpul_('Shp', h, Q); else { h.d.kes = h.d.kes.filter(x => x !== d.kod); letak_('Shp', h); Q.ikat.push({a: 'shp', id: h.ID, kod: d.kod}); } });
    semua_('Kes').filter(x => x.d.tamat && x.d.tamat.kod === d.kod).forEach(x => { Q.ikat.push({a: 'tamat', kod: x.Kod, v: x.d.tamat}); delete x.d.tamat; kesLetak_(x.d, x); });   // kes ni refinement: kes asal aktif semula
  }
  if (n === 'Invois') {
    (d.baris || []).forEach(b => { const c = b.kod && bgRow_('Kes', b.kod); if (c && c.d.inv && c.d.inv.no === d.no) { if (!Q.padam.some(x => x.n === 'Kes' && x.r.Kod === b.kod)) Q.ikat.push({a: 'inv', kod: b.kod, v: c.d.inv}); delete c.d.inv; kesLetak_(c.d, c); } });
    semua_('Shp').filter(h => h.d.inv === d.no).forEach(h => { Q.ikat.push({a: 'shpInv', id: h.ID, v: {inv: h.d.inv, st: h.d.st, tBil: h.d.tBil, kurier: h.d.kurier}}); delete h.d.inv; h.d.st = 'ready'; h.d.tBil = ''; h.d.kurier = ''; letak_('Shp', Object.assign(h, {Status: 'ready'})); });
  }
  if (n === 'Denture') semua_('Kes').filter(x => x.d.dent === d.id).forEach(x => { Q.ikat.push({a: 'dent', kod: x.Kod, v: d.id}); delete x.d.dent; kesLetak_(x.d, x); });
  if (n === 'Klien' && r.Jenis === 'klinik' && semua_('Klien').some(x => x.Jenis === 'dr' && samaNama_(x.Klinik, r.Nama))) throw new Error(r.Nama + ' masih ada doktor. Buang doktor tu dulu');
}
function buangJalan_(me, pusat, k, L) {
  perlu_(me.owner, 'Buang data'); const j = BG_[k]; if (!j) throw new Error('Jenis rekod tak dikenali'); L = (L || []).slice(0, 200); if (!L.length) throw new Error('Pilih rekod dulu'); let bil = 0; const lepas = [];
  L.forEach(id => { try { kunci_(() => {   // satu rekod satu kunci: kalau satu tak boleh dibuang, yang lain tetap jalan
    const r = bgRow_(j[1], id); if (!r) return; const Q = {padam: [], ikat: []}, t = String(j[2](r.d || {}, r) || '').slice(0, 120); bgSemak_(j[1], r); bgKumpul_(j[1], r, Q);
    letak_('Tong', {ID: id_('T'), Masa: kini_(), Oleh: me.nama, Jenis: j[0], Tajuk: t, d: Q}); SpreadsheetApp.flush(); bgPadam_(Q.padam); bil++; log_(me, 'Buang data', j[0] + ' · ' + id + ' · ' + t); }); } catch (e) { lepas.push(e.message); } });
  if (!bil) throw new Error(lepas[0] || 'Rekod dah tiada. Refresh dan cuba lagi'); return {bil: bil, lepas: lepas};
}
/** Semak had saiz sebelum apa-apa berubah (satu sel Sheet muat 50,000 huruf). */
function bgSemak_(n, r) { if (JSON.stringify(r.d || {}).length > 40000) throw new Error((r.Kod || r.ID) + ' terlalu besar untuk tong sampah'); if (n === 'Kes') { const kod = r.Kod; semua_('Invois').filter(v => v.d.st !== 'batal' && (v.d.baris || []).some(b => b.kod === kod)).forEach(v => { const lain = v.d.baris.filter(b => b.kod && b.kod !== kod && bgRow_('Kes', b.kod)).map(b => b.kod); if (lain.length) throw new Error(kod + ': invois ' + v.d.no + ' dikongsi dengan ' + lain.join(', ') + '. Buang invois tu dulu'); }); } }
function bgPadam_(P) {
  const T = {}; P.forEach(x => { const r = bgRow_(x.n, x.r[bgKunci_[x.n]]); if (r) (T[x.n] = T[x.n] || []).push(r._r); });
  Object.keys(T).forEach(n => { const s = tab_(n); if (s.getMaxRows && T[n].length >= s.getMaxRows() - 1) s.insertRowsAfter(s.getMaxRows(), 1); T[n].sort((a, b) => b - a).forEach(i => s.deleteRow(i)); delete MEMO_[n]; });
}
function buangTong_(me) {
  perlu_(me.owner, 'Buang data'); try { bgTamat_(); } catch (e) {}
  return {hari: BG_HARI, L: semua_('Tong').map(r => ({id: r.ID, m: r.Masa, o: r.Oleh, p: 'lab', j: r.Jenis, t: r.Tajuk, n: (r.d.padam || []).length, baki: Math.max(0, BG_HARI - bezaHari_(r.Masa, hariIni_()))})).reverse()};
}
function buangPulih_(me, ids) {
  perlu_(me.owner, 'Buang data'); let bil = 0;
  (ids || []).forEach(id => kunci_(() => {
    const t = semua_('Tong').find(x => x.ID === id); if (!t) return;
    t.d.padam.forEach(x => { const kk = x.r[bgKunci_[x.n]]; if (bgRow_(x.n, kk)) throw new Error(kk + ' dah ada dalam sistem'); }); t.d.padam.forEach(x => letak_(x.n, Object.assign({}, x.r)));
    t.d.ikat.forEach(x => { const c = x.kod && bgRow_('Kes', x.kod), h = x.id && bgRow_('Shp', x.id);
      if (x.a === 'shp' && h && h.d.kes.indexOf(x.kod) < 0) { h.d.kes.push(x.kod); letak_('Shp', h); } if (x.a === 'shpInv' && h && !h.d.inv) { Object.assign(h.d, x.v); letak_('Shp', Object.assign(h, {Status: h.d.st})); }
      if (c && ((x.a === 'tamat' && !c.d.tamat) || (x.a === 'inv' && !c.d.inv) || (x.a === 'dent' && !c.d.dent))) { c.d[x.a] = x.v; kesLetak_(c.d, c); } });
    const s = tab_('Tong'); s.deleteRow(t._r); delete MEMO_.Tong; bil++; log_(me, 'Pulih data', t.Jenis + ' · ' + t.Tajuk);
  })); return {bil: bil};
}
function buangKekal_(me, ids) { perlu_(me.owner, 'Buang data'); const n = bgKekal_(r => ids === 'semua' || (ids || []).indexOf(r.ID) >= 0); log_(me, 'Buang terus', n + ' rekod'); return {bil: n}; }
function bgTamat_() { const lama = r => bezaHari_(r.Masa, hariIni_()) > BG_HARI; if (semua_('Tong').some(lama)) bgKekal_(lama); }
function bgKekal_(pilih) {
  const F = []; let n = 0;
  kunci_(() => { const s = tab_('Tong'); semua_('Tong').filter(pilih).sort((a, b) => b._r - a._r).forEach(r => { (r.d.padam || []).forEach(x => { if (x.n === 'Kes') F.push(...bgFail_(x.r.d)); if (x.n === 'Invois' && (x.r.d.slip || {}).id) F.push(x.r.d.slip.id); }); s.deleteRow(r._r); n++; }); delete MEMO_.Tong; });
  F.slice(0, 300).forEach(f => { try { DriveApp.getFileById(f).setTrashed(true); } catch (e) {} }); return n;
}

// PUSAT LAB · 14. IPR visit dan pusing gambar. Fail baru, letak PALING BAWAH dalam project.
// Planner simpan preset dalam plan.iprP (ikut labSimpan biasa). Dr ubah hari visit dengan iprDr → k.iprD. Preset planner tak ditulis atas.
ALN_KUNCI_.push('iprD');   // app tak boleh ubah terus
API.iprDr = iprDr_; API.fotoPusing = fotoPusing_;

/** o = {v: [set mula setiap visit], p: {kontak: nombor visit}, asal: cap masa preset}. null = balik kepada preset. IPR tak boleh lewat dari collision. */
function iprDr_(me, kod, o) {
  kunci_(() => {
    const r = kesCari_(kod), k = r && r.d, P = k && (k.plan || {}).iprP; if (!k || !(me.owner || k.email === me.email)) throw new Error('Case not found'); if (!P) throw new Error('This plan has no IPR visits');
    if (!o) { delete k.iprD; kesLetak_(k, r); return; }
    if (o.asal !== P.t) throw new Error('The planner changed this plan. Close it and open it again');
    const n = Number(P.n) || 1, v = (o.v || []).map(Number); if (!v.length || v.length > 20 || v[0] !== 1 || v.some((x, i) => x !== Math.floor(x) || x > n || i && x <= v[i - 1])) throw new Error('The visit sets are not in order');
    const p = {}; Object.keys(o.p || {}).forEach(i => { const c = (P.c || [])[i], j = Number(o.p[i]); if (!c || !(v[j] >= 1)) return; if (v[j] > Number(c[3])) throw new Error(c[0] + '/' + c[1] + ' must be done before set ' + c[3]); p[i] = j; });
    k.iprD = {v: v, p: p, asal: P.t, oleh: me.nama, t: kini_()}; kesLetak_(k, r); log_(me, 'IPR visits', kod);
    if (!me.owner) noti_(me, notiOwner_(), 'plan', 'Dr changed the IPR visits', kod);
  });
  return labMuat_(me);
}
/** Arah gambar borang: 0, 90, 180 atau 270. Fail asal tak diubah. */
function fotoPusing_(me, kod, id, drj) {
  drj = ((Math.round(Number(drj) / 90) * 90) % 360 + 360) % 360;
  kunci_(() => { const r = kesCari_(kod), k = r && r.d, F = k && (k.plan || {}).foto || []; if (!k || !(me.lab || k.email === me.email) || !F.some(f => f.id === id)) throw new Error('Photo not found'); F.forEach(f => { if (f.id === id) f.r = drj; }); kesLetak_(k, r); });
  return {id: id, r: drj};
}

// PUSAT LAB · 15. Design semua label dan job ticket. Fail baru, letak PALING BAWAH dalam project.
// Design disimpan dalam Script properties, satu untuk setiap label, supaya semua PC lab print design yang sama.
// Setting printer (pusing, anjak mm) kekal dalam PC masing-masing, bukan di sini.
API.labelMuat = labelMuat_; API.labelSimpan = labelSimpan_;
const LABEL_JENIS_ = ['zip', 'box', 'fix', 'den', 'ort', 'oth', 'tix'];   // ziplock, kotak, fixed, denture, retainer, others, job ticket

function labelMuat_(me) {
  perlu_(me.lab, 'Labels'); const p = PropertiesService.getScriptProperties(), o = {};
  LABEL_JENIS_.forEach(j => { try { o[j] = JSON.parse(p.getProperty('LABEL_' + j) || 'null'); } catch (e) { o[j] = null; } }); return o;
}
/** d = {w, h, e: [elemen]} dalam mm. null = balik ke design asal. Owner sahaja. */
function labelSimpan_(me, j, d) {
  perlu_(me.owner, 'Edit label'); if (LABEL_JENIS_.indexOf(j) < 0) throw new Error('Label not found'); let t = '';
  if (d) {
    if (!(d.w >= 20 && d.w <= 110 && d.h >= 15 && d.h <= 200)) throw new Error('Label size: 20 to 110 mm wide, 15 to 200 mm high');
    if (!Array.isArray(d.e) || !d.e.length || d.e.length > 40) throw new Error('A label holds 1 to 40 items');
    t = JSON.stringify({w: d.w, h: d.h, e: d.e, oleh: me.nama, t: kini_()}); if (t.length > 8500) throw new Error('This design is too long. Shorten the text');
  }
  PropertiesService.getScriptProperties().setProperty('LABEL_' + j, t); log_(me, 'Label', j + (d ? ' design saved' : ' back to original')); return labelMuat_(me);
}

// PUSAT LAB · 16. Simpan STL untuk batch akan datang (contoh batch 2 semasa batch 1 masih dibuat). Fail baru, letak PALING BAWAH dalam project.
// ArchForm export semua set sekali, jadi planner upload sekali sahaja. Batch sekarang tetap guna stlNaik dalam Stl.gs.
API.stlNaikB = stlNaikB_;

/** o = {bt: nombor batch, n, b, z}. o.cuba = semak fail ni dah dipasang. */
function stlNaikB_(me, kod, o, b64) {
  perlu_(me.owner, 'Upload STL'); o = o || {}; if (o.cuba) return {ok: 1}; const n = String(o.n || '').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 60), B = Number(o.bt);
  if (!/\.(stl|zip|3mf|obj|ply)$/i.test(n)) throw new Error(n + ': STL, 3MF, OBJ, PLY or ZIP only'); if (!b64 || b64.length > 38e6) throw new Error(n + ' is too large');
  const semak = k => { const s = set_(), kini = stlBatch_(k), baki = alnKira_(k, s).r1 - (alnHingga_(k, s) || 0); if (kini === 'dr') throw new Error('The doctor makes these aligners'); if (k.tamat) throw new Error('This round is closed'); const akhir = kini + Math.ceil(baki / Number(s.batch)) - (k.batch && k.batch === kini ? 0 : 1); if (B !== Math.floor(B) || B <= kini || B > akhir) throw new Error('Batch ' + o.bt + ' is not part of this plan'); };
  semak(stlKes_(kod).d); const id = stlFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), o.z ? 'application/gzip' : 'application/octet-stream', kod + ' ' + n + (o.z ? '.gz' : ''))).getId();
  let ganti = [], hasil;
  try { kunci_(() => {
    const r = stlKes_(kod), k = r.d; semak(k); const S = k.stl = Object.assign({}, k.stl), L = S[B] || []; if (L.filter(f => f.n !== n).length >= 120) throw new Error('120 files at most per batch');
    ganti = L.filter(f => f.n === n).map(f => f.i); S[B] = L.filter(f => f.n !== n).concat([Object.assign({i: id, n: n, b: Math.round(Number(o.b)) || 0}, o.z ? {z: 1} : {})]); kesLetak_(k, r); hasil = {b: B, L: S[B]};
  }); } catch (e) { stlTrash_(id); throw e; }
  ganti.forEach(stlTrash_); return hasil;
}

// PUSAT LAB · 17. Model 3D untuk kes Fixed, Removable, retainer dan night guard: lab tanda kalau print, baru dicaj. Fail baru, letak PALING BAWAH dalam project.
// Kadang crown diprint terus tanpa model, jadi borang Dr tak caj model. Siapa dalam lab pun boleh tanda, sebelum invois keluar.
// Harga ditukar di Pusat Lab > Settings > Numbers.
ASAL.mdlPenuh = 15; ASAL.mdlSeparuh = 10; ASAL.mdlV = 3;   // RM setiap rahang: full arch, half arch
KUNCI_SERVER_.push('model', 'sum', 'rm');   // app tak boleh ubah terus
API.kesModel = kesModel_;
API.labSetSimpan = (me, o) => {
  perlu_(me.owner, 'Settings'); kunci_(() => { ['mdlPenuh', 'mdlSeparuh'].forEach(k => { const v = Number((o || {})[k]); if (v > 0) setSimpan_(k, v); }); });
  return labSetSimpan_(me, o);
};

/** Kes yang ditanya soal model. Aligner, ganti tray dan pesanan model 3D tak termasuk. */
const mdlKes_ = k => !k.aligner && !k.plan && (k.dept === 'Fixed' || k.dept === 'Removable' || k.dept === 'Ortho' && /^Retainer/.test(k.sum || '') || k.dept === 'Others' && /^Night guard/.test(k.sum || ''));
/** Borang lama: RM20 dah termasuk dalam harga. f.mdl 1 = Fixed dan Removable sahaja, 2 = semua. */
const mdlLama_ = k => k.sub === 'cloud' && k.f && k.f.dept && !(Number(k.f.mdl) >= (k.dept === 'Fixed' || k.dept === 'Removable' ? 1 : 2));
/** o = {r: '' (tiada model) | 'U' | 'L' | 'UL', penuh: full arch?, rm: lab fee kalau kes belum ada harga}. Boleh ditukar sehingga invois keluar. */
function kesModel_(me, kod, o) {
  perlu_(me.lab, 'Model'); o = typeof o === 'object' && o ? o : {r: ['', 'U', 'UL'][Number(o)]}; const J = {'': 0, U: 1, L: 1, UL: 2}, n = J[o.r]; if (n === undefined) throw new Error('Choose upper, lower or both');
  kunci_(() => {
    const r = kesCari_(kod); if (!r) throw new Error('Case ' + kod + ' not found'); const k = r.d, lama = k.model || {}, s = set_();
    if (k.inv) throw new Error('Invoice ' + k.inv.no + ' is already issued'); if (k.aligner || k.plan) throw new Error('Not for aligner cases');
    const ada = mdlKes_(k); if (n && !ada) throw new Error('Only for Fixed, Removable, retainer and night guard cases');
    if (n && mdlLama_(k)) throw new Error('This older case already includes RM20 for the model');
    let asas = rm_((Number(k.rm) || 0) - (Number(lama.rm) || 0)); if (!(asas > 0) && Number(o.rm) > 0) { asas = rm_(o.rm); log_(me, 'Harga', kod + ': RM 0 → RM ' + asas); }
    if (n && !(asas > 0) && !k.redo) throw new Error('This case has no price yet. Fill in the lab fee first');
    const penuh = o.penuh === undefined ? k.dept !== 'Fixed' : !!o.penuh, rm = rm_(n * Number(penuh ? s.mdlPenuh : s.mdlSeparuh)), teks = n ? '3D model ' + (penuh ? 'full' : 'half') + ' arch ' + {U: 'upper', L: 'lower', UL: 'upper + lower'}[o.r] : '';
    let sum = String(k.sum || ''); if (lama.teks && sum.slice(-(lama.teks.length + 3)) === ' · ' + lama.teks) sum = sum.slice(0, -(lama.teks.length + 3));
    k.sum = sum + (teks ? ' · ' + teks : ''); k.rm = rm_(asas + rm); if (ada) k.model = {n: n, r: o.r, penuh: penuh, rm: rm, teks: teks, oleh: me.nama, t: kini_()};
    kesLetak_(k, r); if (ada) log_(me, 'Model 3D', kod + ' · ' + (teks ? teks + ' · RM ' + rm : 'No model'));
  });
  return labMuat_(me);
}

// Practice mode Lab · data contoh + watak. Disambung selepas kod server oleh build_latih_lab.py.
const KUNCI_DB = 'psPusatLabDB', ORANG = {owner: ['bobby@latih', 'Dr Bobby', 'owner', 'Ya'], ruby: ['ruby@latih', 'Ruby', 'manager', 'Ya'], staf: ['daus@latih', 'Daus', 'staf', 'Ya'], drlain: ['yasrin@latih', 'Dr Yasrin', 'dr', ''], drluar: ['amir@latih'], cs: ['wana@latih', 'Wana', 'staf', '']};
function benih() {
  Object.keys(TAB).forEach(n => { TIRUAN.tab[n] = [TAB[n].slice()]; }); TIRUAN.fail = {}; TIRUAN.cache = {}; MEMO_ = {};
  Object.keys(ORANG).filter(k => k !== 'drluar').forEach(k => { const o = ORANG[k]; letak_('Akses', {Email: o[0], Nama: o[1], Window: o[2], Lab: o[3], Aktif: 'Ya'}); });
  const h = n => Utilities.formatDate(new Date(Date.now() - n * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm'), tk = n => { const d = new Date(Date.now() + 288e5 + n * 864e5); return d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]; };
  [['klinik', 'Klinik Mesra'], ['klinik', 'Klinik Sinar'], ['klinik', 'Klinik Ceria'], ['dr', 'Dr Amir', 'Klinik Mesra', 'amir@latih'], ['dr', 'Dr Hana', 'Klinik Sinar', 'hana@latih'], ['dr', 'Dr Lim', 'Klinik Ceria', 'lim@latih']].forEach((k, i) => letak_('Klien', {ID: 'C' + i, Jenis: k[0], Nama: k[1], Klinik: k[2] || '', Email: k[3] || '', Aktif: 'Ya', d: k[0] === 'dr' ? {tel: '60120000000', login: h(i).slice(0, 10)} : {}}));
  setSimpan_('syarikat', {n: 'Bobby Dental Lab', reg: '', a: '', tel: '', bank: 'Example Bank 0000 0000 0000'});
  const E = {'Dr Bobby': 'bobby@latih', 'Dr Yasrin': 'yasrin@latih', 'Dr Amir': 'amir@latih', 'Dr Hana': 'hana@latih', 'Dr Lim': 'lim@latih'}, T = {D: '', P: '', F: ''}, me = bentukSaya_(orang_('bobby@latih'));
  const X = (kod, p, dr, kl, dept, sum, st, rm, hari, o) => { const j = {in: ['in'], plan: ['in'], prod: ['in', 'prod'], qc: ['in', 'prod', 'qc'], out: ['in', 'prod', 'qc', 'out'], shipped: ['in', 'prod', 'qc', 'out', 'shipped'], received: ['in', 'prod', 'qc', 'out', 'shipped', 'received']}[st], jejak = j.map((s, i) => [s, h(Math.max(0, hari - i * hari / Math.max(1, j.length) * (i === 1 ? .4 : 1))), dr]);
    kesLetak_(Object.assign({kod, p, i: '1234', dr, email: E[dr] || '', klinik: kl, dal: kl === 'PROSmile', dept, sum, st, rm, due: tk(3), file: true, sub: 'cloud', masa: h(hari), tHantar: /shipped|received/.test(st) ? jejak[4][1] : undefined, tTerima: st === 'received' ? jejak[5][1] : undefined, tkh: st === 'received' ? h(0).slice(0, 10) : undefined, jejak, team: st === 'in' || st === 'plan' ? undefined : T, sg: st === 'prod' ? 1 : undefined, chk: st === 'out' ? [] : undefined}, o || {})); };
  X('L1031', 'Patient K', 'Dr Yasrin', 'PROSmile', 'Fixed', 'Fabricate · Crown 36 · Zirconia · A2', 'in', 250, 1);
  X('L1032', 'Patient M', 'Dr Hana', 'Klinik Sinar', 'Removable', 'Denture · Acrylic 3D Print · 6 teeth', 'in', 480, 1, {sub: 'model', file: false, urg: true, pct: 70});
  X('L1012', 'Patient D', 'Dr Bobby', 'PROSmile', 'Fixed', 'Fabricate · Crown 36 · Zirconia · A2', 'prod', 250, 4);
  X('L1019', 'Patient L', 'Dr Yasrin', 'PROSmile', 'Fixed', 'Veneer 11, 21 · 3D Printed · A1', 'prod', 360, 2, {sg: 3, foto: true});
  X('L1020', 'Patient N', 'Dr Lim', 'Klinik Ceria', 'Others', 'Night guard · 2.0 mm · Upper', 'prod', 120, 3, {sg: 0});
  X('L1010', 'Patient A', 'Dr Bobby', 'PROSmile', 'Removable', 'Denture · Acrylic 3D Print · 14 teeth', 'qc', 600, 6);
  X('L1005', 'Patient E', 'Dr Bobby', 'PROSmile', 'Ortho', 'Retainer · Essix · Upper + Lower', 'out', 100, 3);
  X('L1001', 'Patient R', 'Dr Amir', 'Klinik Mesra', 'Fixed', 'Fabricate · Crown 46 · PFM · A3', 'out', 200, 5);
  X('L1002', 'Patient B', 'Dr Bobby', 'PROSmile', 'Fixed', 'Crown 26 · 3D Printed · A3', 'shipped', 200, 5, {cara: 'PROSmile box'});
  X('L0988', 'Patient G', 'Dr Yasrin', 'PROSmile', 'Removable', 'Repair · Add tooth', 'received', 62, 9); X('L0995', 'Patient F', 'Dr Amir', 'Klinik Mesra', 'Fixed', 'Crown 14 · Zirconia · A3', 'shipped', 250, 8, {cara: 'Courier · JT6300098'});
  X('L0990', 'Patient T', 'Dr Hana', 'Klinik Sinar', 'Fixed', 'Crown 11 · Emax · A1', 'received', 345, 30); X('L0980', 'Patient S', 'Dr Bobby', 'PROSmile', 'Fixed', 'Crown 26 · Zirconia · A3', 'received', 250, 14);
  X('L0975', 'Patient V', 'Dr Amir', 'Klinik Mesra', 'Removable', 'Denture · Flexible · 10 teeth', 'received', 780, 26);
  const pl = (st, o) => Object.assign({st, fee: 0, slip: false, mula: h(2).slice(0, 10), U: '', L: '', ipr: '', att: '', link: '', nota: '', rev: 0, fail: []}, o || {});
  X('L1027', 'Patient AC', 'Dr Yasrin', 'PROSmile', 'Ortho', 'Aligner planning · Upper + Lower', 'plan', 0, 2, {plan: pl('new')}); X('L1022', 'Patient AE', 'Dr Bobby', 'PROSmile', 'Ortho', 'Aligner planning · Upper + Lower', 'plan', 0, 5, {plan: pl('review', {U: '18', L: '18', hantar: h(1).slice(0, 10), link: 'https://example.com/plan'})});
  X('L1037', 'Patient AT', 'Dr Amir', 'Klinik Mesra', 'Ortho', 'Aligner planning · Upper + Lower', 'plan', 350, 4, {plan: pl('review', {fee: 350, slip: true, U: '16', L: '14', hantar: h(0).slice(0, 10), link: 'https://example.com/plan'})});
  X('L1038', 'Patient AU', 'Dr Amir', 'Klinik Mesra', 'Ortho', 'Aligner · Batch 1 · Set 1–10 · Upper + Lower', 'out', 1400, 12, {aligner: true, batch: 1, arch: 'UL', trays: Array(10).fill(5), setDari: 1, setHingga: 10, chk: [], plan: pl('prod', {fee: 350, slip: true, U: '14', L: '14'})});
  X('L1009', 'Patient P', 'Dr Bobby', 'PROSmile', 'Ortho', 'Aligner · Batch 2 · Upper + Lower', 'prod', 0, 6, {aligner: true, batch: 2, arch: 'UL', trays: [5, 5, 4, 3, 3, 3, 1, 1, 0, 0], setDari: 11, setHingga: 20, hist: [{batch: 1, trays: 10, hingga: 10, hantar: h(70), inv: ''}], pt: {mula: h(66).slice(0, 10), hari: 10, beri: 6}, plan: pl('prod', {U: '28', L: '26'})});
  const al = (kod, p, dr, nb, dari, hingga, U, L, pt) => X(kod, p, dr, 'PROSmile', 'Ortho', 'Aligner · Batch ' + nb + ' · Set ' + dari + '–' + hingga + ' · Upper + Lower', 'received', 0, 20, {aligner: true, batch: nb, setDari: dari, setHingga: hingga, arch: 'UL', trays: Array(hingga - dari + 1).fill(5), inv: {no: 'INV0900', st: 'bayar', tolak: h(5).slice(0, 10)}, hist: nb > 1 ? [{batch: 1, trays: 10, hingga: 10, hantar: h(150), inv: ''}] : [], pt, plan: pl('prod', {U, L})});
  al('L0940', 'Patient AL', 'Dr Bobby', 1, 1, 10, '20', '18', undefined); al('L0941', 'Patient AM', 'Dr Yasrin', 1, 1, 10, '22', '22', {mula: h(72).slice(0, 10), hari: 10, beri: 10}); al('L0942', 'Patient AN', 'Dr Bobby', 2, 11, 18, '23', '20', {mula: h(165).slice(0, 10), hari: 10, beri: 18}); al('L0943', 'Patient AO', 'Dr Bobby', 1, 1, 10, '24', '24', {mula: h(24).slice(0, 10), hari: 10, beri: 6});
  setSimpan_('kodAkhir', 1040); setSimpan_('shpAkhir', 113);
  [['S112', 'Klinik Mesra', 'Dr Amir', 'L0995', 'J&T JT6300098', 7], ['S113', 'Klinik Sinar', 'Dr Hana', 'L0990', 'J&T JT6300041', 28], ['S111', 'Klinik Mesra', 'Dr Amir', 'L0975', 'J&T JT6300022', 24]].forEach(s => letak_('Shp', {ID: s[0], Status: 'ready', Klinik: s[1], Ubah: kini_(), d: {id: s[0], klinik: s[1], dr: s[2], kes: [s[3]], cara: s[4], kurier: '', st: 'ready', slip: false, t: h(s[5])}}));
  const v = invJana_(me, {kod: 'L0990', kurier: 12}).inv, r = invCari_(v.no); r.d.t = h(20).slice(0, 10); invLetak_(r.d, r); const w = invJana_(me, {kod: 'L0980'}).inv; invTolak_(me, w.no, {t: h(3), dr: 'x', so: 'x'}); benihDenture(X, me, h); const z = invJana_(me, {kod: 'L0975', kurier: 8}).inv, rz = invCari_(z.no); rz.d.t = h(16).slice(0, 10); invLetak_(rz.d, rz); simpanDB();
}
/** Denture: satu pesakit tengah jalan (tray + bite rim siap lama), satu belum ada plan. */
function benihDenture(X, me, h) {
  const F = (svc, arch) => ({asal: 'prosmile', rm: {svc, arch}});
  X('L1033', 'Pak Ali', 'Dr Bobby', 'PROSmile', 'Removable', 'Special tray · Upper', 'shipped', 30, 9, {dent: '', f: F('Special tray', 'Upper'), cara: 'PROSmile box'});
  X('L1034', 'Pak Ali', 'Dr Bobby', 'PROSmile', 'Removable', 'Bite rim · Upper', 'shipped', 20, 9, {dent: '', f: F('Bite rim', 'Upper'), cara: 'PROSmile box'});
  X('L1036', 'Mak Cik Senah', 'Dr Bobby', 'PROSmile', 'Removable', 'Special tray · Upper + Lower', 'in', 60, 1, {dent: '', f: F('Special tray', 'Upper + Lower'), i: '4410'});
  X('L0970', 'Puan Rohani', 'Dr Yasrin', 'PROSmile', 'Removable', 'Denture · Acrylic 3D Print · 6 teeth', 'received', 150, 44, {dent: '', f: F('Denture', ''), tHantar: h(36), i: '9072'});
  const t = n => h(-n).slice(0, 10), id = dentSimpan_(me, {kes: ['L1033', 'L1034'], harga: 1200, visit: [{t: t(-13), stage: '1st impression', item: []}, {t: t(0), stage: '2nd impression', item: ['L1033', 'L1034']}, {t: '', stage: 'Try-in', item: []}, {t: '', stage: 'Issue', item: []}]}).id;
  dentHantar_(me, id, dentCari_(id).d.visit[0].id); const r = dentCari_(id); dentBayar_(me, id, r.d.visit[0].id, {rm: 100, cara: 'QR'}); const b = dentCari_(id); b.d.bayar[0].t = h(13); b.d.bayar[0].oleh = 'Wana'; dentLetak_(b.d, b);
}
function simpanDB() { try { localStorage.setItem(KUNCI_DB, JSON.stringify({v: 5, tab: TIRUAN.tab, label: Object.fromEntries(Object.entries(TIRUAN.prop).filter(x => x[0].indexOf('LABEL_') === 0))})); } catch (e) {}
  try { const F = {}; Object.keys(TIRUAN.fail).slice(-40).forEach(k => { const b = TIRUAN.fail[k]; F[k] = [b.b, b.t, b.n]; }); localStorage.setItem(KUNCI_DB + 'F', JSON.stringify(F)); } catch (e) {} }   // gambar latihan
function muatDB() { try { const z = JSON.parse(localStorage.getItem(KUNCI_DB) || 'null'); if (z && z.v === 5) { TIRUAN.tab = z.tab; Object.assign(TIRUAN.prop, z.label || {}); const F = JSON.parse(localStorage.getItem(KUNCI_DB + 'F') || '{}'); Object.keys(F).forEach(k => { TIRUAN.fail[k] = Utilities.newBlob(F[k][0], F[k][1], F[k][2]); }); return; } } catch (e) {} benih(); }
muatDB();
return {
  call(watak, fn, args) { MEMO_ = {}; muatDB(); if (!orang_('wana@latih')) letak_('Akses', {Email: 'wana@latih', Nama: 'Wana', Window: 'staf', Lab: '', Aktif: 'Ya'}); const me = bentukSaya_(orang_((ORANG[watak] || ORANG.owner)[0])), r = API[fn].apply(null, [me].concat(JSON.parse(JSON.stringify(args || [])))); simpanDB(); return JSON.parse(JSON.stringify(r === undefined ? null : r)); },
  semula() { benih(); }
};

})();
