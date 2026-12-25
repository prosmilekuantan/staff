/* PROSmile Staf · Mode latihan · enjin dalam browser.
 * Fail ini DIJANA (build_latih.py). Jangan edit terus.
 * Server Pusat sebenar dijalankan dalam phone ni dengan Sheet olok-olok. Tiada apa-apa dihantar ke server sebenar.
 * Data latihan disimpan dalam phone ni sahaja (localStorage psLatihDB) dan dibuang bila keluar latihan.
 */
(function (G) {
'use strict';
const KUNCI = 'psLatihDB', VER = 1;
const now8 = () => new Date(Date.now() + 288e5), todayS = () => now8().toISOString().slice(0, 10), hhmm = () => now8().toISOString().slice(11, 16);
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
/* ---------- bytes ---------- */
const TE = new TextEncoder();
const bytes = b => b instanceof Uint8Array ? b : Array.isArray(b) ? Uint8Array.from(b.map(x => x & 255)) : TE.encode(String(b == null ? '' : b));
const b64e = b => { const u = bytes(b); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => { const t = atob(String(s)); const u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
function sha256(msg) {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const m = bytes(msg), l = m.length, n = ((l + 9 + 63) >> 6) << 6, p = new Uint8Array(n); p.set(m); p[l] = 0x80;
  const bl = l * 8; for (let i = 0; i < 4; i++) p[n - 1 - i] = (bl >>> (8 * i)) & 255;
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]; const w = new Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (p[o + 4 * i] << 24) | (p[o + 4 * i + 1] << 16) | (p[o + 4 * i + 2] << 8) | p[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) { const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0; hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
    h = h.map((x, i) => (x + [a, b, c, d, e, f, g, hh][i]) | 0);
  }
  const out = []; h.forEach(x => { for (let i = 3; i >= 0; i--) out.push((x >>> (8 * i)) & 255); }); return out;
}
/* ---------- Sheet olok-olok ---------- */
class Sheet {
  constructor(n, d) { this.n = n; this.d = d || []; }
  getName() { return this.n }
  getLastRow() { let r = this.d.length; while (r && (this.d[r - 1] || []).every(x => x === '' || x === undefined || x === null)) r--; return r }
  getLastColumn() { return Math.max(0, ...this.d.map(r => { let c = r.length; while (c && (r[c - 1] === '' || r[c - 1] === undefined)) c--; return c })) }
  getMaxRows() { return 1000 } insertRowsAfter() {} setFrozenRows() {} setColumnWidth() {} setTabColor() {} hideSheet() {} showSheet() {}
  clear() { this.d = [] } clearContents() { this.d = [] }
  appendRow(a) { this.d.length = this.getLastRow(); this.d.push(a.map(x => typeof x === 'string' ? x.replace(/^'/, '') : x)); }
  deleteRow(r) { this.d.splice(r - 1, 1) } deleteRows(r, n) { this.d.splice(r - 1, n) }
  getDataRange() { const R = Math.max(1, this.d.length), C = Math.max(1, ...this.d.map(x => x.length)); return this.getRange(1, 1, R, C) }
  getRange(r, c, nr = 1, nc = 1) {
    if (typeof r === 'string') { r = 1; c = 1; }
    const s = this, g = {
      getValues() { const o = []; for (let i = 0; i < nr; i++) { const a = []; for (let j = 0; j < nc; j++) { const v = (s.d[r - 1 + i] || [])[c - 1 + j]; a.push(v === undefined || v === null ? '' : v) } o.push(a) } return o },
      getValue() { return g.getValues()[0][0] }, getDisplayValues() { return g.getValues().map(a => a.map(String)) },
      setValues(v) { v.forEach((a, i) => a.forEach((x, j) => { while (s.d.length < r + i) s.d.push([]); s.d[r - 1 + i][c - 1 + j] = typeof x === 'string' ? x.replace(/^'/, '') : x })); return g },
      setValue(x) { while (s.d.length < r) s.d.push([]); s.d[r - 1][c - 1] = typeof x === 'string' ? x.replace(/^'/, '') : x; return g },
      clearContent() { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (s.d[r - 1 + i]) s.d[r - 1 + i][c - 1 + j] = ''; return g },
      getRow() { return r }, getNumRows() { return nr }
    };
    ['setNumberFormat', 'setFontWeight', 'setDataValidation', 'insertCheckboxes', 'setBackground', 'setFontColor', 'setWrap', 'setHorizontalAlignment', 'setNote', 'setFormula', 'protect', 'sort', 'setBorder', 'merge'].forEach(k => g[k] = () => g);
    return g;
  }
}
class SS {
  constructor(id, t) { this.id = id; this.t = Object.keys(t).map(n => new Sheet(n, t[n])) }
  getId() { return this.id } getUrl() { return '#' } getName() { return 'Latihan' }
  createTextFinder(q) { const S = this; return {matchEntireCell() { return this }, matchCase() { return this }, replaceAllWith(b) { let n = 0; S.t.forEach(s => s.d.forEach(r => r.forEach((x, j) => { if (String(x).toLowerCase() === q) { r[j] = b; n++ } }))); return n }} }
  getSheets() { return this.t } getSheetByName(n) { return this.t.find(x => x.n === n) || (this.auto ? this.insertSheet(n, [['Email', 'Nama', 'Role', 'Peranan', 'Aktif', 'Doktor'], ['bos@x.com', 'Owner', 'Owner', 'OWNER', true, '']]) : null) }
  insertSheet(n, d) { const s = new Sheet(n, d); this.t.push(s); return s } deleteSheet(s) { this.t = this.t.filter(x => x !== s) }
}
/* ---------- Simpan / muat ---------- */
let ST = null;
function serial() {
  const o = {v: VER, persona: ST.persona, me: ST.me, sid: ST.sid, sids: ST.sids, extra: ST.extra, props: ST.props, cache: ST.cache, fl: ST.fl, B: {}};
  Object.keys(ST.B).forEach(k => { o.B[k] = {}; ST.B[k].t.forEach(s => o.B[k][s.n] = s.d); });
  return JSON.stringify(o, function (k, v) { const x = this[k]; return x instanceof Date ? {$d: x.getTime()} : v; });
}
function simpan() { try { localStorage.setItem(KUNCI, serial()); } catch (e) { try { ST.fl = {}; localStorage.setItem(KUNCI, serial()); } catch (e2) {} } }
function muat() {
  if (ST) return ST;
  let o = null; try { o = JSON.parse(localStorage.getItem(KUNCI) || 'null', (k, v) => v && typeof v === 'object' && '$d' in v ? new Date(v.$d) : v); } catch (e) {}
  if (!o || o.v !== VER) return null;
  const B = {}; Object.keys(o.B).forEach(k => { B[k] = new SS(k, o.B[k]); if (/^LATIH_\d/.test(k) && !Object.keys(o.B[k]).length) B[k].auto = 1; });
  ST = {persona: o.persona, me: o.me, sid: o.sid, sids: o.sids || {}, extra: o.extra || {}, props: o.props || {}, cache: o.cache || {}, fl: o.fl || {}, B: B};
  return ST;
}
/* ---------- Persekitaran Apps Script olok-olok ---------- */
function ctxOf() {
  const props = ST.props, cache = ST.cache, B = ST.B, FL = ST.fl; let kunci = 0;
  const blob = (b, t, n) => ({b: bytes(b), t: t || 'application/octet-stream', n: n || '', getAs(x) { return blob(this.b, x === 'application/pdf' ? 'text/html' : x, this.n) }, getBytes() { return this.b }, getContentType() { return this.t }, setName(m) { this.n = m; return this }, getName() { return this.n }, getDataAsString() { return new TextDecoder().decode(this.b) }});
  const simpanFail = b => { const i = 'fail' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); FL[i] = b.b && b.b.length < 150000 ? {t: b.t, s: b64e(b.b)} : {t: 'text/plain', s: b64e('(fail latihan)')}; return {getId: () => i, getUrl: () => '#', setName() { return this }, setSharing() { return this }}; };
  const folder = n => ({getId: () => 'FOLDER_LATIH', getUrl: () => '#', getName: () => n, getFoldersByName: () => ({hasNext: () => false}), getFilesByName: () => ({hasNext: () => false}), createFolder: m => folder(m), createFile: b => simpanFail(b), addFile() {}});
  return {
    console: G.console,
    SpreadsheetApp: {create(n) { const i = 'LATIH_LEDGER'; B[i] = B[i] || new SS(i, {Sheet1: []}); return B[i] }, newDataValidation() { const o = {requireValueInList(l) { o.l = l; return o }, setAllowInvalid() { return o }, requireCheckbox() { return o }, build() { return o }}; return o }, openById: i => { if (!B[i]) { B[i] = new SS(i, {}); B[i].auto = 1; } return B[i] }, getActive: () => B.PUSAT, flush() {}},
    PropertiesService: {getScriptProperties: () => ({setProperty(k, v) { props[k] = String(v) }, deleteProperty(k) { delete props[k] }, getKeys: () => Object.keys(props), getProperty: k => k in props ? props[k] : null, getProperties: () => Object.assign({}, props)})},
    CacheService: {getScriptCache: () => ({get: k => k in cache ? cache[k] : null, put(k, v) { cache[k] = String(v) }, remove(k) { delete cache[k] }, removeAll(a) { a.forEach(k => delete cache[k]) }, getAll: a => { const o = {}; a.forEach(k => { if (k in cache) o[k] = cache[k] }); return o }, putAll(o) { Object.keys(o).forEach(k => cache[k] = String(o[k])) }})},
    LockService: {getScriptLock: () => ({waitLock() { kunci = 1 }, tryLock() { return true }, releaseLock() { kunci = 0 }})},
    HtmlService: {createHtmlOutput: h => ({getBlob: () => blob(String(h), 'text/html'), getContent: () => String(h)})},
    Utilities: {DigestAlgorithm: {SHA_256: 1}, Charset: {UTF_8: 1}, computeDigest: (a, s) => sha256(s).map(b => b > 127 ? b - 256 : b), getUuid: () => (G.crypto && G.crypto.randomUUID ? G.crypto.randomUUID() : 'u' + Math.random().toString(36).slice(2) + Date.now().toString(36)),
      newBlob: (b, t, n) => blob(b, t, n), base64Decode: s => b64d(s), base64Encode: b => b64e(b), base64EncodeWebSafe: b => b64e(b).replace(/\+/g, '-').replace(/\//g, '_'), sleep() {},
      formatDate: (d, z, f) => { const s = new Date(d.getTime() + 288e5).toISOString(); return f.replace('yyyy', s.slice(0, 4)).replace('MM', s.slice(5, 7)).replace('dd', s.slice(8, 10)).replace('HH', s.slice(11, 13)).replace('mm', s.slice(14, 16)).replace('ss', s.slice(17, 19)) }},
    UrlFetchApp: {fetch: u => { const e = decodeURIComponent(String(u).split('id_token=')[1] || ''); return {getResponseCode: () => e.indexOf('@') > 0 ? 200 : 400, getContentText: () => JSON.stringify({aud: '940976996217-cjhpu453k0ra7ncj371o4lf57ja1f1lm.apps.googleusercontent.com', email: e, email_verified: 'true', exp: Date.now() / 1000 + 99999, name: e})} }},
    ScriptApp: {getProjectTriggers: () => [], deleteTrigger() {}, newTrigger: () => { const t = {timeBased() { return t }, everyHours() { return t }, everyDays() { return t }, everyMinutes() { return t }, nearMinute() { return t }, inTimezone() { return t }, onWeekDay() { return t }, atHour() { return t }, after() { return t }, create() { return t }}; return t }, WeekDay: {SUNDAY: 0, MONDAY: 1}},
    DriveApp: {createFolder: n => folder(n), getFolderById: () => folder('Claude'), getRootFolder: () => folder('Root'), getFileById: i => FL[i] ? {getBlob: () => blob(b64d(FL[i].s), FL[i].t), getId: () => i, getUrl: () => '#', setTrashed() {}, moveTo() {}, getName: () => i} : {getBlob: () => blob('(tiada)', 'text/plain'), getId: () => i, getUrl: () => '#', getParents: () => ({hasNext: () => false}), setTrashed() {}, moveTo() {}, getName: () => 'Fail ' + i, makeCopy: () => ({getId: () => i, getUrl: () => '#'}), setSharing() {}}},
    ContentService: {MimeType: {JSON: 1}, createTextOutput: s => ({s: s, setMimeType() { return this }})}
  };
}
/* ---------- Kod server Pusat (dijana) ---------- */
const KOD_PUSAT = function (console, SpreadsheetApp, PropertiesService, CacheService, LockService, HtmlService, Utilities, UrlFetchApp, ScriptApp, DriveApp, ContentService) {
// PROSmile PUSAT — 1. Setup. Kerja: Employee (master switch), Arahan Dr / Log patient, Kehadiran, Gaji staf.
// "setup" selamat dijalankan berulang kali. Data lama tak hilang.
// Langkah: paste semua fail → pilih fungsi "setup" → Run → Allow → Deploy › Web app.

const CLIENT_ID = '940976996217-cjhpu453k0ra7ncj371o4lf57ja1f1lm.apps.googleusercontent.com';   // sama macam js/config.js

// Sheet setiap modul. Kalau satu hari Sheet ditukar, ubah ID di sini sahaja.
const MODUL = {
  staf:      {id: 'LATIH_HR', tab: 'Staf',  nama: 'Staf HR'},
  cs:        {id: 'LATIH_1', tab: 'Staff', nama: 'CS Portal'},
  stock:     {id: 'LATIH_2', tab: 'Staff', nama: 'Stock'},
  bayaran:   {id: 'LATIH_4', tab: 'Akses', nama: 'Bayaran Dr'},
  marketing: {id: 'LATIH_3', tab: 'Staff', nama: 'Marketing'},
  cogs:      {id: 'LATIH_5', tab: 'Akses', nama: 'COGS'},
  quotation: {id: 'LATIH_6', tab: 'Staff', nama: 'Quotation'},
  ledger:    {get id() { return ldId_(); }, tab: 'Akses', nama: 'Ledger'},   // Sheet dicipta sendiri oleh setup
  ortho:     {get id() { return orId_(); }, tab: 'Akses', nama: 'Ortho'}     // Apps Script Ortho sendiri; Sheet dicari dalam Claude › Ortho (Ortho.gs)
};

// Tab dalam Sheet Pusat ini
const TAB = {
  Employee:  ['Email', 'Window', 'Dikemas kini', 'Transfer'],
  LogAkses:  ['Masa', 'Oleh', 'Siapa', 'Perubahan'],
  Pesakit:   ['ID', 'Nama', 'Member', 'Telefon', 'Akhir', 'Rawatan', 'Doktor', 'Sumber'],
  Arahan:    ['ID', 'PID', 'Nama', 'DrEmail', 'Dr', 'Jenis', 'Urgent', 'Teks', 'Status', 'Email', 'Oleh', 'Appt', 'Dibuat', 'Kemas', 'DrBaru', 'CsBaru'],
  Log:       ['Masa', 'ArahanID', 'PID', 'Email', 'Nama', 'Jenis', 'Aksi', 'Teks'],
  Sesi:      ['Hash', 'Email', 'Dibuat', 'Nama', 'Gambar'],
  // Gaji staf
  GajiStaf:  ['Email', 'Mula', 'Basic', 'ElaunHadir', 'ElaunTetap', 'KWSP', 'PERKESO', 'LINDUNG', 'PCB', 'NamaPenuh', 'Dicatat', 'Oleh'],
  GajiSet:   ['Kunci', 'Nilai', 'Nota'],
  GajiBulan: ['Bulan', 'Status', 'SahPada', 'BayarPada', 'CarumanPada', 'Bukti'],
  GajiUbah:  ['Bulan', 'Email', 'Elaun', 'Komisen', 'Tambah', 'TambahNota', 'Tolak', 'TolakNota'],
  Slip:      ['Bulan', 'Email', 'Nama', 'Data', 'Net', 'Caruman', 'Transfer'],
  Mohon:     ['ID', 'Email', 'Nama', 'Jenis', 'Amaun', 'Kali', 'Bulan', 'Sebab', 'Fail', 'Status', 'Dibuat', 'Putus', 'Transfer'],
  // Window Dr: perbincangan kes, lesen & APC, CPD, cuti Dr
  Kes:       ['ID', 'No', 'Tajuk', 'Jenis', 'Bahagian', 'Teks', 'Link', 'Fail', 'Email', 'Nama', 'Dibuat', 'Status', 'Kemas'],
  KesKomen:  ['ID', 'KesID', 'Email', 'Nama', 'Teks', 'Fail', 'Masa'],
  KesBaca:   ['Email', 'Masa'],
  Lesen:     ['ID', 'Jenis', 'Nama', 'Email', 'Rujukan', 'Mula', 'Tamat', 'Fail', 'Oleh', 'Masa', 'Aktif', 'Ingat'],
  Cpd:       ['ID', 'Email', 'Nama', 'Tarikh', 'Tajuk', 'Penganjur', 'Mata', 'Fail', 'Masa'],
  DrCuti:    ['ID', 'Email', 'Nama', 'Mula', 'Tamat', 'Sesi', 'Ganti', 'GantiNama', 'Status', 'Sebab', 'Nota', 'Dibuat', 'Putus'],
  Gerak:     ['ID', 'Email', 'Nama', 'Tarikh', 'Dari', 'Hingga', 'Jenis', 'Sebab', 'TanpaIn', 'TanpaOut', 'Status', 'Oleh', 'Dibuat', 'Putus', 'Balik', 'Gaji'],
  TukarRD:   ['ID', 'Email', 'Nama', 'Dari', 'Ke', 'Skop', 'Sebab', 'Status', 'Dibuat', 'Putus', 'Oleh'],
  // Meeting, poll, staf terbaik
  Meeting:   ['ID', 'Tarikh', 'Masa', 'Tajuk', 'Agenda', 'Minit', 'Status', 'Oleh', 'Dibuat'],
  Hadir2:    ['MeetingID', 'Email', 'Nama', 'Masa'],
  Poll:      ['ID', 'Jenis', 'Tajuk', 'Pilihan', 'Tamat', 'Untuk', 'Status', 'Oleh', 'Dibuat'],
  Undi:      ['PollID', 'Email', 'Pilihan', 'Sebab', 'Masa'],
  KlinikSet: ['Kunci', 'Nilai', 'Nota']
};
const HARI_SESI = 30;   // login semula selepas 30 hari

function setup() {
  const ss = SpreadsheetApp.getActive();
  PropertiesService.getScriptProperties().setProperty('SHEET', ss.getId());
  Object.keys(TAB).forEach(n => {
    const s = ss.getSheetByName(n) || ss.insertSheet(n);
    s.getRange(1, 1, s.getMaxRows(), TAB[n].length).setNumberFormat('@');   // teks: nombor telefon tak hilang 0 di depan
    s.getRange(1, 1, 1, TAB[n].length).setValues([TAB[n]]).setFontWeight('bold'); s.setFrozenRows(1);   // tajuk: selamat diulang, data tak disentuh
  });
  const adaSet = rows_('GajiSet').map(r => r.Kunci);
  Object.keys(GAJI_SET).filter(k => adaSet.indexOf(k) < 0).forEach(k => add_('GajiSet', {Kunci: k, Nilai: GAJI_SET[k][0], Nota: GAJI_SET[k][1]}));
  const kosong = ss.getSheetByName('Sheet1'); if (kosong && !kosong.getLastRow() && ss.getSheets().length > 1) ss.deleteSheet(kosong);
  simpan_(ss.getId());
  kalJenis_(); kalSekolah_(); kalPH_(); ldSetup_(); klSetup_(); rsSetup_(); try { ownerModul_(); } catch (e) {} try { rsTrigger_(); } catch (e) {}
  // Semak semua Sheet modul boleh dibuka
  const gagal = []; Object.keys(MODUL).forEach(m => { try { bacaModul_(m); } catch (e) { gagal.push(MODUL[m].nama + ' (' + e.message + ')'); } });
  if (gagal.length) throw new Error('Ada masalah dengan Sheet: ' + gagal.join(' · '));
  // Senarai patient dikemas kini sendiri setiap jam
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'binaPesakit').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('binaPesakit').timeBased().everyHours(1).create();
  const n = binaPesakit();
  console.log('SIAP. ' + Object.keys(akses_(true)).length + ' orang dalam Employee · ' + n + ' patient dalam senarai.');
}

// Semua fail sistem duduk dalam satu folder: My Drive › Claude › (nama modul). Folder tu private, akaun klinik sahaja.
const FOLDER_CLAUDE = 'LATIH_8';
function folder_(nama) {   // subfolder dalam Claude; buat kalau belum ada
  const f = DriveApp.getFolderById(FOLDER_CLAUDE), a = f.getFoldersByName(nama);
  return a.hasNext() ? a.next() : f.createFolder(nama);
}
function simpan_(id) { const f = folder_('Pusat'), x = DriveApp.getFileById(id), p = x.getParents(); if (!p.hasNext() || p.next().getId() !== f.getId()) x.moveTo(f); }

// ---------- alat kecil ----------
const BUKU_ = {}, buku_ = id => BUKU_[id] = BUKU_[id] || SpreadsheetApp.openById(id);   // buka setiap Sheet sekali sahaja: lebih laju
let idPusat_ = '';
const tab_ = n => buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET')).getSheetByName(n);
const kini_ = () => Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm');
const id_ = p => p + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
function rows_(n) {   // tab → [{kolum: nilai, _r: nombor row}]
  const v = tab_(n).getDataRange().getValues(), h = v.shift();
  return v.map((r, i) => { const o = {_r: i + 2}; h.forEach((k, j) => o[k] = String(r[j] === null ? '' : r[j])); return o; });
}
function add_(n, o) { const s = tab_(n); s.getRange(s.getLastRow() + 1, 1, 1, TAB[n].length).setNumberFormat('@').setValues([TAB[n].map(k => k === 'Data' ? String(o[k] || '') : teks_(o[k]))]); }
function set_(n, r, o) { const s = tab_(n); Object.keys(o).forEach(k => s.getRange(r, TAB[n].indexOf(k) + 1).setValue(teks_(o[k]))); }
const teks_ = v => v === undefined || v === null ? '' : String(v).slice(0, 1000).replace(/^=/, ' =');   // teks bermula '=' jangan jadi formula
function kunci_(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { SpreadsheetApp.flush(); l.releaseLock(); } }
function tkh_(v) {   // apa-apa format tarikh → yyyy-MM-dd
  if (v instanceof Date) return isNaN(v) ? '' : Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
  const s = String(v || ''), a = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/), b = s.match(/^\d{4}-\d{2}-\d{2}/);
  return a ? a[3] + '-' + ('0' + a[2]).slice(-2) + '-' + ('0' + a[1]).slice(-2) : b ? b[0] : '';
}

// PROSmile PUSAT — 2. Pintu masuk (API) + login Google + sesi.
const API = {
  ping: ping_, kehadiran: kehadiran_, listEmployee: listEmployee_, saveEmployee: saveEmployee_, savePerm: savePerm_, tukarEmail: tukarEmail_,
  listPesakit: listPesakit_, tambahPesakit: tambahPesakit_, logPesakit: logPesakit_, nota: nota_,
  listArahan: listArahan_, getArahan: getArahan_, hantar: hantar_, ambil: ambil_, appt: appt_, takJawab: takJawab_, cancel: cancel_, siap: siap_, mesej: mesej_,
  gajiBulan: gajiBulan_, gajiUbah: gajiUbah_, gajiSah: gajiSah_, gajiBuka: gajiBuka_, gajiBayar: gajiBayar_, gajiCaruman: gajiCaruman_, gajiSenarai: gajiSenarai_, gajiSetting: gajiSetting_, saveGajiStaf: saveGajiStaf_, saveGajiSet: saveGajiSet_,
  listMohon: listMohon_, putusMohon: putusMohon_, transfer: transfer_, transferTanda: transferTanda_, transferSiap: transferSiap_, advanceTransfer: advanceTransfer_, gajiSaya: gajiSaya_, hantarMohon: hantarMohon_, batalMohon: batalMohon_, gambar: gambar_, payslipPdf: payslipPdf_,
  pending: pending_, pendingPutus: pendingPutus_, pendingGambar: pendingGambar_,
  ledgerHari: ledgerHari_, ledgerCsv: ledgerCsv_, ledgerBukti: ledgerBukti_, ledgerPadanBukti: ledgerPadanBukti_, ledgerLepas: ledgerLepas_, ledgerBuangBukti: ledgerBuangBukti_, ledgerCdm: ledgerCdm_, ledgerCdmBatal: ledgerCdmBatal_, ledgerTutup: ledgerTutup_, ledgerBuka: ledgerBuka_,
  ledgerPanel: ledgerPanel_, ledgerPanelBayar: ledgerPanelBayar_, ledgerPanelBatal: ledgerPanelBatal_, ledgerBil: ledgerBil_, ledgerSaveBil: ledgerSaveBil_, ledgerRekod: ledgerRekod_, ledgerRekodFail: ledgerRekodFail_, ledgerRekodBuang: ledgerRekodBuang_,
  ledgerBulan: ledgerBulan_, ledgerClaimBayar: ledgerClaimBayar_, ledgerRecon: ledgerRecon_, ledgerStatement: ledgerStatement_, ledgerAuto: ledgerAuto_, ledgerPadan: ledgerPadan_, ledgerStmtBuang: ledgerStmtBuang_,
  ledgerResit: ledgerResit_, ledgerResitTambah: ledgerResitTambah_, ledgerResitPadan: ledgerResitPadan_, ledgerResitBuang: ledgerResitBuang_, ledgerSetting: ledgerSetting_, saveLedgerSet: saveLedgerSet_, ledgerFail: ledgerFail_,
  klinikFail: klinikFail_, klinikSetting: klinikSetting_, saveKlinikSet: saveKlinikSet_,
  kesSenarai: kesSenarai_, kesBuka: kesBuka_, kesSimpan: kesSimpan_, kesKomen: kesKomen_, kesStatus: kesStatus_, kesKomenPadam: kesKomenPadam_,
  lesenSenarai: lesenSenarai_, lesenSimpan: lesenSimpan_, lesenPadam: lesenPadam_, cpdSenarai: cpdSenarai_, cpdSimpan: cpdSimpan_, cpdPadam: cpdPadam_,
  rosterBulan: rosterBulan_, rosterHari: rosterHari_, rosterMinggu: rosterMinggu_, rosterUbahHari: rosterUbahHari_, tugasHarianSimpan: tugasHarianSimpan_, rosterTerbitMinggu: rosterTerbitMinggu_, utamaSaya: utamaSaya_, cutiIngat: cutiIngat_, tugasHari: tugasHari_, tugasSiap: tugasSiap_, tugasOK: tugasOK_, tugasGambar: tugasGambar_, tugasPeriksaSimpan: tugasPeriksaSimpan_, eotmSaya: eotmSaya_, eotmUndi: eotmUndi_, eotmOwner: eotmOwner_, eotmUmum: eotmUmum_, tambahPartTimer: tambahPartTimer_, resitSenarai: resitSenarai_, resitHantar: resitHantar_, resitLihat: resitLihat_, resitProses: resitProses_, resitBuang: resitBuang_, arahanStafSenarai: arahanStafSenarai_, arahanStafHantar: arahanStafHantar_, arahanSaya: arahanSaya_, arahanSiap: arahanSiap_, arahanGambar: arahanGambar_, arahanStafBuang: arahanStafBuang_, aktiviti: aktiviti_, ringkasanSaya: ringkasanSaya_, suratSenarai: suratSenarai_, suratDraf: suratDraf_, suratPratonton: suratPratonton_, suratKeluar: suratKeluar_, suratSaya: suratSaya_, suratLihat: suratLihat_, suratAkui: suratAkui_, suratBuang: suratBuang_, suratSet: suratSet_, suratSetSimpan: suratSetSimpan_, tncSaya: tncSaya_, tncTerima: tncTerima_, tncOwner: tncOwner_, tncSimpan: tncSimpan_, probTugas: probTugas_, probNilai: probNilai_, probSaya: probSaya_, probOwner: probOwner_, probSahkan: probSahkan_, banyak: banyak_, failStaf: failStaf_, failSimpan: failSimpan_, asetTambah: asetTambah_, asetPulang: asetPulang_, letakSaya: letakSaya_, letakJumpa: letakJumpa_, letakHantar: letakHantar_, letakBatal: letakBatal_, logAkses: logAkses_, drCover: drCover_, chat: chat_, chatHantar: chatHantar_, chatSiap: chatSiap_, chatPadam: chatPadam_, chatBaca: chatBaca_, chatGambar: chatGambar_, ringkasanMingguSaya: ringkasanMingguSaya_, chatCari: chatCari_, mkAmbil: mkAmbil_, mkSimpan: mkSimpan_, drSetting: drSetting_, drSetSimpan: drSetSimpan_, drUpload: drUpload_, drBulan: drBulan_, drHari: drHari_, drTolakTambah: drTolakTambah_, drTolakBuang: drTolakBuang_, drJam: drJam_, drHantar: drHantar_, drJawab: drJawab_, drPutus: drPutus_, drBuka: drBuka_, drCoverLepas: drCoverLepas_, logAksesSaya: logAksesSaya_, semakCuti: semakCuti_, rosterRingkas: rosterRingkas_, rosterUbah: rosterUbah_, rosterCorak: rosterCorak_, rosterCorakSimpan: rosterCorakSimpan_, rosterCorakMinggu: rosterCorakMinggu_, lajuSimpan: lajuSimpan_, lajuRingkas: lajuRingkas_, rosterSetting: rosterSetting_, rosterSegar: rosterSegar_, rosterTerbitInfo: rosterTerbitInfo_, rosterTerbit: rosterTerbit_,
  gerak: gerak_, gerakSemak: gerakSemak_, gerakMohon: gerakMohon_, gerakPutus: gerakPutus_, gerakBatal: gerakBatal_, gerakBalik: gerakBalik_, tukarRD: tukarRD_, tukarRDMohon: tukarRDMohon_, tukarRDPutus: tukarRDPutus_, kelulusanRoster: kelulusanRoster_, masterReset: masterReset_, masterResetJalan: masterResetJalan_,
  drCuti: drCuti_, drCutiMohon: drCutiMohon_, drCutiJawab: drCutiJawab_, drCutiPutus: drCutiPutus_, drCutiBatal: drCutiBatal_,
  meeting: meeting_, meetingSimpan: meetingSimpan_, meetingHadir: meetingHadir_, meetingPadam: meetingPadam_, pollBuat: pollBuat_, pollUndi: pollUndi_, pollTutup: pollTutup_,
  rosak: rosak_, rosakStatus: rosakStatus_, rosakGambar: rosakGambar_, kelulusan: kelulusan_, skor: skor_, laporan: laporan_, directorFee: directorFee_,
  kalendar: kalendar_, saveKalendar: saveKalendar_, padamKalendar: padamKalendar_
};

function doPost(e) {
  let out;
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.action === 'login') out = login_(q.idToken);
    else if (q.action === 'logout') out = logout_(q.sid);
    else {
      const me = saya_(q.sid), fn = API[q.action];
      if (!fn) throw new Error('Fungsi tiada: ' + q.action);
      const jalan = () => fn.apply(null, [me].concat(q.args || []));
      out = /^(pending|ringkasanSaya|ringkasanMingguSaya|gajiBulan|rosterMinggu|kalendar|laporan|skor|kelulusan|tugasHari|kehadiran|directorFee|rosterRingkas|rosterBulan)$/.test(q.action) ? bacaMemo_(jalan) : jalan();   // 44_Banyak: memo untuk bacaan berat sahaja
      aktLog_(me, q.action, q.args);   // 39_LogAktiviti: rekod fungsi yang menulis
      pdpaLog_(me, q.action, q.args);  // 50_LogAkses: rekod buka data staf lain
    }
    out = {ok: true, data: out === undefined ? null : out};
  } catch (err) { out = {ok: false, error: String(err && err.message || err)}; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {   // ?jadual=1 → jadual Dr untuk website (31_Awam.gs)
  if (e && e.parameter && e.parameter.jadual) { let z; try { z = jadualAwam_(); } catch (x) { z = JSON.stringify({ralat: 'Jadual tak dapat dimuat'}); } return ContentService.createTextOutput(z).setMimeType(ContentService.MimeType.JSON); }
  return ContentService.createTextOutput('PROSmile Pusat OK');
}

const hash_ = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s)).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');

function login_(token) {
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token || ''), {muteHttpExceptions: true});
  if (r.getResponseCode() !== 200) throw new Error('Login Google tak sah');
  const g = JSON.parse(r.getContentText());
  if (g.aud !== CLIENT_ID || String(g.email_verified) !== 'true' || Number(g.exp) * 1000 < Date.now()) throw new Error('Login Google tak sah');
  const email = String(g.email).toLowerCase(), a = akses_(true)[email];
  if (!a || !a.aktif) throw new Error('NO_ACCESS:' + email);
  const sid = Utilities.getUuid() + Utilities.getUuid();
  kunci_(() => { buangSesiLama_(); add_('Sesi', {Hash: hash_(sid), Email: email, Dibuat: kini_(), Nama: g.name || '', Gambar: g.picture || ''}); });
  return {sid: sid, email: email, name: a.nama, role: a.win, picture: g.picture || ''};
}
function logout_(sid) {
  const h = hash_(sid); CacheService.getScriptCache().remove('s' + h);
  kunci_(() => { const r = rows_('Sesi').find(x => x.Hash === h); if (r) tab_('Sesi').deleteRow(r._r); });
}
function buangSesiLama_() {
  const had = Utilities.formatDate(new Date(Date.now() - HARI_SESI * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm');
  rows_('Sesi').filter(x => x.Dibuat < had).reverse().forEach(x => tab_('Sesi').deleteRow(x._r));
}

/** Siapa yang panggil. Akses disemak setiap kali, jadi suis Employee terus berkuat kuasa di sini. */
function saya_(sid) {
  if (!sid) throw new Error('SESSION_EXPIRED');
  const c = CacheService.getScriptCache(), h = hash_(sid); let email = c.get('s' + h);
  if (!email) {
    const had = Utilities.formatDate(new Date(Date.now() - HARI_SESI * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm'), r = rows_('Sesi').find(x => x.Hash === h && x.Dibuat >= had);
    if (!r) throw new Error('SESSION_EXPIRED');
    email = r.Email; c.put('s' + h, email, 3600);
  }
  const a = akses_()[email];
  if (!a || !a.aktif) throw new Error('SESSION_EXPIRED');
  const bos = a.win === 'owner' || a.win === 'manager';
  return {email: email, nama: a.nama, win: a.win, cs: bos || a.mod.cs.on, qt: a.win === 'owner' || a.mod.quotation.on && a.mod.quotation.role !== 'Doktor', dr: a.win === 'dr' || a.win === 'owner', owner: a.win === 'owner', ld: a.win === 'owner' ? 'Owner' : (a.mod.ledger || {}).on ? a.mod.ledger.role : '', trf: a.trf === true};
}
const perlu_ = (ok, apa) => { if (!ok) throw new Error('Anda tiada akses: ' + apa); };

// PROSmile PUSAT — 3. Employee: master switch. Baca & tulis tab akses dalam Sheet setiap modul.
// Tiada salinan kedua: modul tetap baca tab dia sendiri, Pusat cuma mengubahnya.

// Nama kolum dalam setiap tab (dipadankan dengan permulaan tajuk, huruf besar / kecil tak kisah)
const KOLUM = {
  staf: {email: 'email', nama: 'nama', panggil: 'panggilan', role: 'peranan', bahagian: 'bahagian', status: 'status', aktif: 'aktif'},
  cs: {email: 'email', nama: 'name', role: 'role', aktif: 'active'},
  stock: {email: 'email', nama: 'nama', role: 'role', aktif: 'aktif', lokasi: 'lokasi', rak: 'tambahrak'},
  bayaran: {email: 'email', role: 'peranan', doktor: 'doktor', aktif: 'aktif'},
  marketing: {email: 'email', nama: 'nama', role: 'role', aktif: 'aktif'},
  cogs: {email: 'email', role: 'peranan', aktif: 'aktif'},
  quotation: {email: 'email', nama: 'nama', role: 'peranan', aktif: 'aktif'},
  ledger: {email: 'email', nama: 'nama', role: 'peranan', aktif: 'aktif'},
  ortho: {email: 'email', nama: 'nama', role: 'role', aktif: 'aktif'}
};
// Peranan yang boleh dipilih di Employee (Owner tak boleh diberi dari app)
const PERANAN = {cs: ['CS Staff', 'Manager'], stock: ['Staff'], bayaran: ['KAUNTER', 'MANAGER', 'DOKTOR'], marketing: ['Kaunter', 'Marketing', 'Manager'], cogs: ['MANAGER'], quotation: ['Staf', 'Doktor'], ledger: ['Kaunter', 'Manager'], ortho: ['Doktor', 'CS', 'Manager']};
const LOKASI = ['Surgery', 'Kaunter', 'Lab'];
const on_ = v => v === true || /^(true|ya|yes|1)$/i.test(String(v).trim());

function bacaModul_(m) {
  if (!MODUL[m].id) return {s: null, k: {}, list: [], kosong: 2};   // Ledger belum dipasang (setup belum run)
  const s = buku_(MODUL[m].id).getSheetByName(MODUL[m].tab), v = s.getDataRange().getValues(), h = v[0].map(x => String(x).trim().toLowerCase()), k = {};
  Object.keys(KOLUM[m]).forEach(f => { k[f] = h.findIndex(x => x.indexOf(KOLUM[m][f]) === 0); });
  if (k.email < 0 || k.aktif < 0 || k.role < 0) throw new Error('Tajuk kolum berubah dalam Sheet ' + MODUL[m].nama + ' › ' + MODUL[m].tab);
  const list = [];
  for (let i = 1; i < v.length; i++) {
    const email = String(v[i][k.email] || '').trim().toLowerCase(); if (!email) continue;
    const o = {r: i + 1}; Object.keys(k).forEach(f => { o[f] = k[f] < 0 ? '' : v[i][k[f]]; });
    o.email = email; o.on = on_(o.aktif); list.push(o);
  }
  // row kosong pertama (tab COGS ada checkbox sampai row 1000, jadi jangan guna appendRow)
  let kosong = 2; while (kosong <= v.length && String(v[kosong - 1][k.email] || '').trim()) kosong++;
  return {s: s, k: k, list: list, kosong: kosong};
}

/** Semua orang: {email: {nama, win, bahagian, status, aktif, mod: {cs: {on, role}, …}}} — simpan 5 minit. */
function akses_(baru) {
  const c = CacheService.getScriptCache(), z = !baru && c.get('akses'); if (z) return JSON.parse(z);
  const win = {}, trf = {}; rows_('Employee').forEach(x => { win[x.Email] = x.Window; trf[x.Email] = x.Transfer; });
  const d = {}; Object.keys(MODUL).forEach(m => { d[m] = bacaModul_(m).list; });
  const out = {};
  d.staf.forEach(p => {
    const mod = {}; let mgr = false;
    Object.keys(PERANAN).forEach(m => {
      const a = d[m].find(x => x.email === p.email), o = {on: !!(a && a.on), role: a ? String(a.role) : ''};
      if (m === 'stock') { const l = a ? String(a.lokasi) : ''; o.lokasi = /all/i.test(l) ? LOKASI.slice() : LOKASI.filter(x => l.indexOf(x) >= 0); o.rak = !!a && on_(a.rak); }
      if (m === 'bayaran') o.doktor = a ? String(a.doktor || '') : '';
      if (o.on && o.role.toUpperCase() === 'MANAGER') mgr = true;
      mod[m] = o;
    });
    const hr = String(p.role).toUpperCase(), asal = hr === 'OWNER' ? 'owner' : hr === 'PC' ? 'pc' : hr === 'DR' ? 'dr' : mgr ? 'manager' : 'staf';
    out[p.email] = {nama: String(p.nama || p.panggil), win: asal === 'owner' || asal === 'pc' ? asal : win[p.email] || asal, bahagian: String(p.bahagian || ''), status: String(p.status || ''), aktif: p.on, mod: mod};
    out[p.email].trf = out[p.email].win === 'manager' && trf[p.email] !== 'Tidak';   // boleh buat transfer gaji (nampak jumlah bersih sahaja)
  });
  c.put('akses', JSON.stringify(out), 300);
  return out;
}

/** Owner tak boleh diubah dalam Employee (akaun dikunci), jadi pastikan owner sentiasa ada akses Quotation sebagai Owner.
 *  Tanpa row ni, login Quotation gagal dan app minta "login semula" berulang kali. */
function ownerModul_() {
  const st = bacaModul_('staf').list.filter(p => String(p.role).toUpperCase() === 'OWNER' && p.on); if (!st.length || !MODUL.quotation.id) return 0;
  const Q = bacaModul_('quotation'); let n = 0;
  st.forEach(p => {
    const a = Q.list.find(x => x.email === p.email);
    if (a && a.on) return;
    if (a) Q.s.getRange(a.r, Q.k.aktif + 1).setValue(true);
    else { const w = Q.s.getRange(Q.kosong, 1, 1, Q.s.getLastColumn()).getValues()[0]; w[Q.k.email] = p.email; if (Q.k.nama >= 0) w[Q.k.nama] = String(p.nama || p.panggil || 'Owner'); w[Q.k.role] = 'Owner'; w[Q.k.aktif] = true; Q.s.getRange(Q.kosong, 1, 1, w.length).setValues([w]); Q.kosong++; }
    n++;
  });
  if (n) { SpreadsheetApp.flush(); CacheService.getScriptCache().remove('akses'); }
  return n;
}
function listEmployee_(me, baru) {
  if (me.owner) try { if (ownerModul_()) baru = true; } catch (e) {}
  perlu_(me.owner, 'Employee');
  const a = akses_(baru !== false), st = buku_(MODUL.stock.id).getSheetByName('Perms').getDataRange().getValues();
  const dr = buku_(MODUL.bayaran.id).getSheetByName('Doktor').getDataRange().getValues().slice(1);
  return {
    bolehEmail: true, emp: Object.keys(a).map(e => Object.assign({email: e}, a[e])), peranan: PERANAN, lokasi: LOKASI,
    doktor: dr.filter(r => r[1]).map(r => String(r[1])), perms: st.slice(1).filter(r => r[0]).map(r => ({k: String(r[0]), n: String(r[1]), on: r[2] === true})),
    log: rows_('LogAkses').slice(-30).reverse().map(x => ({w: x.Masa, o: x.Oleh, s: x.Siapa, t: x.Perubahan}))
  };
}

/** Simpan perubahan. list = [{email, nama, win, bahagian, status, aktif, mod, baru}] — hanya orang yang berubah. */
function saveEmployee_(me, list) {
  perlu_(me.owner, 'Employee');
  kunci_(() => {
    const lama = akses_(true), log = [];
    list.forEach(x => { x.email = String(x.email || '').trim().toLowerCase(); semak_(x, lama[x.email]); });   // semak semua dulu, baru tulis
    list.forEach(x => {
      const o = lama[x.email], ub = [];
      const hr = {nama: x.nama, role: x.win === 'dr' ? 'Dr' : 'Staf', bahagian: x.bahagian, status: x.status, aktif: x.aktif ? 'Ya' : 'Tidak'};
      if (!o) { hr.panggil = x.nama; tulis_('staf', x.email, hr, true); ub.push('employee baru'); }
      else {
        const h = {};
        if ((o.win === 'dr') !== (x.win === 'dr')) h.role = hr.role;
        if (o.bahagian !== x.bahagian) { h.bahagian = x.bahagian; ub.push('bahagian → ' + (x.bahagian || 'tiada')); }
        if (o.status !== x.status) { h.status = x.status; ub.push('status → ' + x.status); }
        if (o.aktif !== x.aktif) { h.aktif = hr.aktif; ub.push(x.aktif ? 'akaun dibuka' : 'akaun ditutup'); }
        if (Object.keys(h).length) tulis_('staf', x.email, h);
      }
      if (!o || o.win !== x.win) { setWin_(x.email, x.win); ub.push('window → ' + x.win); }
      if (x.win === 'manager' && typeof x.trf === 'boolean' && x.trf !== (o && o.win === 'manager' ? o.trf : true)) { setWin_(x.email, x.win, x.trf ? 'Ya' : 'Tidak'); ub.push('Transfer gaji ' + (x.trf ? 'ON' : 'OFF')); }
      Object.keys(PERANAN).forEach(m => {
        const b = x.mod[m]; if (!b) return; const a = o ? o.mod[m] : {on: false, role: '', lokasi: [], rak: false, doktor: ''}, t = {};
        if (!b.on && !a.on) return;   // memang tutup: jangan sentuh
        if (a.on !== b.on) { t.aktif = b.on; ub.push(MODUL[m].nama + (b.on ? ' ON' : ' OFF')); }
        if (b.on) {
          if (a.role !== b.role) { t.role = b.role; if (a.on) ub.push(MODUL[m].nama + ' → ' + b.role); }
          if (m === 'stock' && String(a.lokasi) !== String(b.lokasi)) { t.lokasi = b.lokasi.join(','); ub.push('Stock: ' + b.lokasi.join(', ')); }
          if (m === 'stock' && a.rak !== b.rak) { t.rak = b.rak; ub.push('Tambah rak ' + (b.rak ? 'ON' : 'OFF')); }
          if (m === 'bayaran' && a.doktor !== b.doktor) { t.doktor = b.doktor; }
        }
        if (Object.keys(t).length) tulis_(m, x.email, Object.assign({nama: x.nama}, t), true);
      });
      if (ub.length) log.push({Masa: kini_(), Oleh: me.nama, Siapa: x.nama, Perubahan: ub.join(' · ')});
    });
    log.forEach(l => add_('LogAkses', l));
    CacheService.getScriptCache().remove('akses');
  });
  return listEmployee_(me);
}
function semak_(x, o) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.email)) throw new Error('Email tak betul: ' + x.email);
  if (o && (o.win === 'owner' || o.win === 'pc')) throw new Error('Akaun ' + o.nama + ' dikunci. Ubah dalam Sheet Staf HR.');
  if (x.baru && o) throw new Error('Email ni dah ada: ' + x.email);
  if (!x.baru && !o) throw new Error('Employee tak dijumpai: ' + x.email);
  if (!String(x.nama || '').trim()) throw new Error('Isi nama');
  if (['staf', 'dr', 'manager'].indexOf(x.win) < 0) throw new Error('Window tak betul');
  Object.keys(PERANAN).forEach(m => {
    const b = x.mod[m]; if (!b || !b.on) return;
    if (PERANAN[m].indexOf(b.role) < 0) throw new Error(x.nama + ': pilih peranan untuk ' + MODUL[m].nama);
    if (m === 'stock' && !(b.lokasi = LOKASI.filter(l => (b.lokasi || []).indexOf(l) >= 0)).length) throw new Error(x.nama + ': pilih sekurang-kurangnya satu seksyen Stock');
    if (m === 'bayaran' && b.role === 'DOKTOR' && !b.doktor) throw new Error(x.nama + ': pilih nama doktor untuk Bayaran Dr');
    if (m === 'bayaran' && b.role !== 'DOKTOR') b.doktor = '';
  });
}
/** Tulis beberapa cell bagi satu email dalam tab modul. Row tiada → guna row kosong pertama. */
function tulis_(m, email, o, bolehBaru) {
  const t = bacaModul_(m), ada = t.list.find(x => x.email === email);
  if (!ada && !bolehBaru) throw new Error(email + ' tiada dalam ' + MODUL[m].nama);
  if (!t.s) throw new Error(MODUL[m].nama + ' belum dipasang. Run setup dalam PROSmile Central.');
  const r = ada ? ada.r : t.kosong, w = Object.assign({}, o);
  if (ada) delete w.nama; else w.email = email;
  Object.keys(w).forEach(f => { if (t.k[f] >= 0) t.s.getRange(r, t.k[f] + 1).setValue(w[f]); });
}
function setWin_(email, win, trf) {
  const r = rows_('Employee').find(x => x.Email === email), o = Object.assign({Email: email, Window: win, 'Dikemas kini': kini_()}, trf ? {Transfer: trf} : {});
  if (r) set_('Employee', r._r, o); else add_('Employee', o);
}
/** Kebenaran Stock: satu set untuk semua staf Stock (tab Perms dalam Sheet Stock). */
function savePerm_(me, k, on) {
  perlu_(me.owner, 'Employee');
  kunci_(() => {
    const s = buku_(MODUL.stock.id).getSheetByName('Perms'), v = s.getDataRange().getValues(), i = v.findIndex((r, j) => j && r[0] === k);
    if (i < 0) throw new Error('Kebenaran tiada');
    s.getRange(i + 1, 3).setValue(on === true);
    add_('LogAkses', {Masa: kini_(), Oleh: me.nama, Siapa: 'Semua staf Stock', Perubahan: v[i][1] + (on ? ' ON' : ' OFF')});
  });
  return listEmployee_(me, false);
}

// PROSmile PUSAT — 4. Senarai patient + Log patient.
// Sumber: Bayaran Dr › Sales (CSV harian Kumodent), CS › FTA dan Reminder (ada nombor telefon), dan patient baru yang Dr tambah.

/** "(BB) M12 - SITI BINTI ALI (A1-02)" → "SITI BINTI ALI" */
const bersih_ = n => String(n || '').toUpperCase().replace(/^(\s*\([^)]*\)\s*)+/, '').replace(/^\s*[A-Z]{0,2}\d{1,3}\s*-\s*/, '').replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
const padan_ = n => bersih_(n).replace(/[^A-Z]/g, '');
const cantik_ = n => bersih_(n).toLowerCase().replace(/(^|[\s'\/@.-])([a-z])/g, (a, b, c) => b + c.toUpperCase()).replace(/\b(Bin|Binti|Bt|B\.|A\/L|A\/P)(?=\s)/g, x => x.toLowerCase());
const rawat_ = s => String(s || '').split(',').map(x => x.replace(/^\s*\d+\.\s*/, '').replace(/\s*x\s*\d+\s*$/i, '').trim().toLowerCase().replace(/^./, c => c.toUpperCase())).filter((x, i, a) => x && a.indexOf(x) === i).join(', ');

function jadual_(m, tab) {   // tab modul → [{tajuk: nilai}]
  const s = buku_(MODUL[m].id).getSheetByName(tab); if (!s || s.getLastRow() < 2) return [];
  const v = s.getDataRange().getValues(), h = v.shift().map(String);
  return v.map(r => { const o = {}; h.forEach((k, i) => o[k] = r[i]); return o; });
}
function namaDr_() {
  const o = {}; jadual_('bayaran', 'Doktor').forEach(r => { if (r['Nama penuh (Kumodent)']) o[String(r['Nama penuh (Kumodent)']).toUpperCase().trim()] = r['Nama paparan']; });
  return n => o[String(n || '').toUpperCase().trim()] || (n ? 'Dr ' + cantik_(n) : '');
}

/** Kemas kini tab Pesakit. Dipanggil setiap jam oleh trigger. ID lama tak pernah berubah. */
function binaPesakit() {
  return kunci_(() => {
    const L = rows_('Pesakit'), dr = namaDr_(), byM = {}, byN = {}; let no = 0;
    const daftar = p => { if (p.Member) byM[p.Member] = p; (byN[padan_(p.Nama)] = byN[padan_(p.Nama)] || []).push(p); };
    L.forEach(p => { daftar(p); const m = p.ID.match(/^P(\d+)$/); if (m) no = Math.max(no, Number(m[1])); });
    const cari = (nama, member) => {
      const k = padan_(nama); if (!k) return null;
      let p = member && byM[member];
      if (!p) { const c = (byN[k] || []).filter(x => !member || !x.Member); if (c.length === 1) p = c[0]; else if (c.length > 1) return null; }   // nama sama lebih dari seorang: jangan teka
      if (!p) { p = {ID: member || 'P' + ('000' + (++no)).slice(-4), Nama: cantik_(nama), Member: member || '', Telefon: '', Akhir: '', Rawatan: '', Doktor: '', Sumber: 'Kumodent'}; L.push(p); daftar(p); }
      else if (member && !p.Member) { p.Member = member; byM[member] = p; }
      return p;
    };
    jadual_('bayaran', 'Sales').forEach(r => {
      const p = cari(r['Pesakit'], String(r['Membership #'] || '').trim()), t = tkh_(r['Tarikh']); if (!p || !t) return;
      if (t > p.Akhir) { p.Akhir = t; p.Rawatan = rawat_(r['Rawatan']); p.Doktor = dr(r['Doktor (Kumodent)']); }
    });
    jadual_('cs', 'FTA').forEach(r => { const p = cari(r.name, String(r.membership || '').trim()); if (p && r.phone) p.Telefon = tel_(r.phone); });
    jadual_('cs', 'Reminder').forEach(r => { const p = cari(r.name, ''); if (p && r.phone && !p.Telefon) p.Telefon = tel_(r.phone); });
    if (L.length) tab_('Pesakit').getRange(2, 1, L.length, TAB.Pesakit.length).setNumberFormat('@').setValues(L.map(p => TAB.Pesakit.map(k => teks_(p[k]))));
    CacheService.getScriptCache().put('pesakitBina', '1', 7200);
    return L.length;
  });
}
const tel_ = v => { const d = String(v || '').replace(/\D/g, ''); return d && d[0] !== '0' && d.slice(0, 2) !== '60' ? '0' + d : d; };

/** Senarai ringkas untuk kotak carian (tanpa nombor telefon). */
function listPesakit_(me) {
  perlu_(me.cs || me.dr, 'Log patient');
  if (!CacheService.getScriptCache().get('pesakitBina')) binaPesakit();
  return rows_('Pesakit').sort((a, b) => b.Akhir.localeCompare(a.Akhir)).slice(0, 8000).map(p => [p.ID, p.Nama, p.Member, p.Akhir, p.Rawatan]);
}
function tambahPesakit_(me, nama, tel) {
  perlu_(me.cs || me.dr, 'Log patient');
  nama = bersih_(nama); if (nama.length < 2) throw new Error('Isi nama patient');
  return kunci_(() => {
    const L = rows_('Pesakit'), t = tel_(tel), ada = L.find(p => padan_(p.Nama) === padan_(nama) && (!t || !p.Telefon || p.Telefon === t));
    if (ada) { if (t && !ada.Telefon) set_('Pesakit', ada._r, {Telefon: t}); return [ada.ID, ada.Nama, ada.Member, ada.Akhir, ada.Rawatan]; }   // dah ada: guna yang sama
    const no = L.reduce((a, p) => { const m = p.ID.match(/^P(\d+)$/); return m ? Math.max(a, Number(m[1])) : a; }, 0) + 1, p = {ID: 'P' + ('000' + no).slice(-4), Nama: cantik_(nama), Telefon: t, Sumber: 'Ditambah oleh ' + me.nama};
    add_('Pesakit', p); return [p.ID, p.Nama, '', '', ''];
  });
}
const pesakit_ = pid => { const p = rows_('Pesakit').find(x => x.ID === pid); if (!p) throw new Error('Patient tak dijumpai'); return p; };

/** Semua yang pernah jadi pada seorang patient, paling baru di atas. */
function logPesakit_(me, pid) {
  perlu_(me.cs || me.dr, 'Log patient');
  const p = pesakit_(pid), k = padan_(p.Nama), sama = (n, m) => p.Member && m ? String(m).trim() === p.Member : padan_(n) === k, dr = namaDr_(), log = [], hari = {};
  rows_('Log').filter(l => l.PID === pid).reverse().forEach(l => log.push(barisLog_(l)));
  jadual_('bayaran', 'Sales').filter(r => sama(r['Pesakit'], r['Membership #'])).forEach(r => {
    const t = tkh_(r['Tarikh']), d = dr(r['Doktor (Kumodent)']), z = t + d; (hari[z] = hari[z] || {w: t, o: d, l: []}).l.push(rawat_(r['Rawatan']));
  });
  Object.keys(hari).forEach(z => log.push({w: hari[z].w, o: hari[z].o, a: 'rawat patient', x: hari[z].l.filter((x, i, a) => a.indexOf(x) === i).join(', '), k: 'dr'}));
  jadual_('cs', 'FTA').filter(r => sama(r.name, r.membership)).forEach(r => log.push({w: tkh_(r.apptOrig), o: 'Kumodent', a: 'No Show', x: rawat_(r.interest), k: 'bad'}));
  jadual_('cs', 'Reminder').filter(r => padan_(r.name) === k).forEach(r => log.push({w: tkh_(r.date), o: 'Kumodent', a: 'appointment · ' + r.kStatus, x: rawat_(r.service), k: 'n'}));
  const t = rows_('Arahan').filter(a => a.PID === pid && a.Status !== 'Siap').pop();
  return {p: {id: p.ID, nama: p.Nama, member: p.Member, tel: p.Telefon, akhir: p.Akhir, rawatan: p.Rawatan}, log: log.sort((a, b) => b.w.localeCompare(a.w)),
    task: t && (me.cs || t.DrEmail === me.email) ? {id: t.ID, status: t.Status, oleh: t.Oleh} : null};
}
const barisLog_ = l => ({w: l.Masa, o: l.Nama, a: l.Aksi, x: l.Teks, k: l.Jenis, aid: l.ArahanID});
function nota_(me, pid, teks) {
  perlu_(me.cs || me.dr, 'Log patient'); teks = String(teks || '').trim(); if (!teks) throw new Error('Tulis nota dulu');
  pesakit_(pid); kunci_(() => catat_(me, '', pid, 'n', 'tulis nota', teks));
  return logPesakit_(me, pid);
}

// PROSmile PUSAT — 5. Arahan Dr → CS. Setiap tekan direkod dengan nama dan masa.
// Status: Baru → Diambil → Appt (appointment set) → Siap. Patient cancel → Cancel → Appt semula.

/** Versi server Pusat. App tunjuk amaran kepada owner kalau server lebih lama dari app. Tukar setiap kali zip Pusat baru. */
const PUSAT_VERSI = 'v47';

const catat_ = (me, aid, pid, jenis, aksi, teks) => add_('Log', {Masa: kini_(), ArahanID: aid, PID: pid, Email: me.email, Nama: me.nama, Jenis: jenis, Aksi: aksi, Teks: teks});
const ringkas_ = a => ({id: a.ID, pid: a.PID, nama: a.Nama, dr: a.Dr, jenis: a.Jenis, urgent: a.Urgent === 'Ya', teks: a.Teks, status: a.Status, oleh: a.Oleh, appt: a.Appt, dibuat: a.Dibuat, kemas: a.Kemas, drBaru: Number(a.DrBaru || 0), csBaru: Number(a.CsBaru || 0)});
const cariA_ = id => { const a = rows_('Arahan').find(x => x.ID === id); if (!a) throw new Error('Arahan tak dijumpai'); return a; };
const nampak_ = (me, a) => perlu_(me.cs || a.DrEmail === me.email, 'arahan ini');
const basi_ = () => CacheService.getScriptCache().removeAll(['noti']);

/** Dipanggil setiap 30 saat oleh app. Guna simpanan supaya ringan. */
/** Sebut harga yang tunggu CS hantar. Simpan 1 minit; segar = true lepas CS baru hantar. */
function quoteBaru_(segar) {
  const c = CacheService.getScriptCache(); let n = segar ? null : c.get('notiQ');
  if (n === null) { try { n = jadual_('quotation', 'Quotes').filter(r => r.Status === 'Belum dihantar' || r.Status === 'Draf' && r.PDF).length; } catch (e) { n = 0; } c.put('notiQ', String(n), 60); }
  return Number(n);
}
function ping_(me, segar) {
  const c = CacheService.getScriptCache(); let z = c.get('noti');
  if (!z) {
    const l = rows_('Arahan').filter(a => a.Status !== 'Siap' || Number(a.DrBaru) > 0), b = l.filter(a => a.Status === 'Baru').sort((x, y) => (y.Urgent === 'Ya') - (x.Urgent === 'Ya') || x.Dibuat.localeCompare(y.Dibuat)), o = {baru: b.length, first: b[0] ? {id: b[0].ID, nama: b[0].Nama, dr: b[0].Dr, jenis: b[0].Jenis} : null, dr: {}, cs: {}};
    l.forEach(a => { if (Number(a.DrBaru)) o.dr[a.DrEmail] = (o.dr[a.DrEmail] || 0) + 1; if (Number(a.CsBaru) && a.Email) o.cs[a.Email] = (o.cs[a.Email] || 0) + 1; });
    z = JSON.stringify(o); c.put('noti', z, 600);
  }
  const o = JSON.parse(z);
  return Object.assign(notiGaji_(me), notiLedger_(me), notiKlinik_(me), notiChat_(me), {pv: PUSAT_VERSI, win: me.win, baru: me.cs ? o.baru : 0, first: me.cs ? o.first : null, balas: o.dr[me.email] || 0, mesej: me.cs ? o.cs[me.email] || 0 : 0, quote: me.qt ? quoteBaru_(segar === true) : 0});
}

/** CS / Manager / Owner: semua. Dr: arahan sendiri. Yang siap lebih 30 hari tak dihantar. */
function listArahan_(me, sendiri) {
  perlu_(me.cs || me.dr, 'Arahan Dr');
  const had = Utilities.formatDate(new Date(Date.now() - 30 * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'), u = {Baru: 0, Cancel: 1, Diambil: 2, Appt: 3, Siap: 4};
  const l = rows_('Arahan').filter(a => (a.Status !== 'Siap' || a.Kemas >= had) && (me.cs && !sendiri && me.win !== 'dr' ? true : a.DrEmail === me.email));
  return {me: {nama: me.nama, cs: me.cs, dr: me.dr, win: me.win}, list: l.map(ringkas_).sort((a, b) => u[a.status] - u[b.status] || b.urgent - a.urgent || b.kemas.localeCompare(a.kemas))};
}
function getArahan_(me, id) {
  const a = cariA_(id); nampak_(me, a);
  // Dah dibaca → padam nombor noti
  if (a.DrEmail === me.email && Number(a.DrBaru)) { set_('Arahan', a._r, {DrBaru: 0}); a.DrBaru = 0; basi_(); }
  if (a.Email === me.email && Number(a.CsBaru)) { set_('Arahan', a._r, {CsBaru: 0}); a.CsBaru = 0; basi_(); }
  const p = rows_('Pesakit').find(x => x.ID === a.PID) || {};
  return Object.assign(ringkas_(a), {member: p.Member || '', tel: p.Telefon || '', akhir: p.Akhir || '', rawatan: p.Rawatan || '', saya: a.Email === me.email, sayaDr: a.DrEmail === me.email, log: rows_('Log').filter(l => l.ArahanID === id).map(barisLog_).reverse()});
}

function hantar_(me, o) {
  perlu_(me.dr, 'hantar arahan');
  const teks = String(o.teks || '').trim(), jenis = ['Set appointment', 'Follow up', 'Lain-lain'].indexOf(o.jenis) >= 0 ? o.jenis : 'Lain-lain';
  if (!teks) throw new Error('Tulis arahan dulu');
  const p = pesakit_(o.pid), id = id_('A'), t = kini_();
  kunci_(() => {
    add_('Arahan', {ID: id, PID: p.ID, Nama: p.Nama, DrEmail: me.email, Dr: me.nama, Jenis: jenis, Urgent: o.urgent ? 'Ya' : '', Teks: teks, Status: 'Baru', Dibuat: t, Kemas: t, DrBaru: 0, CsBaru: 0});
    catat_(me, id, p.ID, 'dr', 'hantar arahan', teks);
  });
  basi_(); return {id: id};
}

/** Semua kemas kini oleh CS lalu sini: kunci dulu, semak status, tulis, catat log, beritahu Dr. */
function ubah_(me, id, boleh, fn) {
  perlu_(me.cs, 'Arahan Dr');
  kunci_(() => {
    const a = cariA_(id);
    if (boleh.indexOf(a.Status) < 0) throw new Error(a.Oleh ? 'Dah dikemas kini oleh ' + a.Oleh + '. Buka semula arahan ni.' : 'Status arahan dah berubah. Buka semula.');
    const r = fn(a);
    set_('Arahan', a._r, Object.assign({Kemas: kini_(), DrBaru: a.DrEmail === me.email ? 0 : Number(a.DrBaru || 0) + 1}, r.set));
    catat_(me, id, a.PID, r.k || 'n', r.aksi, r.teks);
  });
  basi_(); return getArahan_(me, id);
}
function ambil_(me, id, dari) {   // dari = nama yang pegang sekarang (kosong = belum ada). Elak dua orang ambil serentak.
  return ubah_(me, id, ['Baru', 'Diambil', 'Cancel', 'Appt'], a => {
    if (a.Oleh !== String(dari || '')) throw new Error('Dah diambil oleh ' + a.Oleh);
    return {set: {Status: a.Status === 'Baru' ? 'Diambil' : a.Status, Email: me.email, Oleh: me.nama, CsBaru: 0}, aksi: a.Oleh ? 'ambil alih task' : 'ambil task', teks: a.Oleh ? 'Daripada ' + a.Oleh : ''};
  });
}
const pegang_ = (me, a) => { if (a.Email !== me.email) throw new Error('Task ni dipegang ' + (a.Oleh || 'tiada sesiapa') + '. Ambil dulu.'); };
function appt_(me, id, tarikh, masa) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tarikh) || !/^\d{2}:\d{2}$/.test(masa)) throw new Error('Pilih tarikh dan masa');
  return ubah_(me, id, ['Diambil', 'Cancel'], a => { pegang_(me, a); return {set: {Status: 'Appt', Appt: tarikh + ' ' + masa}, k: 'ok', aksi: a.Status === 'Cancel' ? 'set appointment semula' : 'set appointment', teks: labelAppt_(tarikh, masa)}; });
}
function labelAppt_(t, m) {
  const d = t.split('-').map(Number), h = m.split(':').map(Number), H = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'], B = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
  return H[new Date(Date.UTC(d[0], d[1] - 1, d[2])).getUTCDay()] + ' ' + d[2] + ' ' + B[d[1] - 1] + ', ' + ((h[0] + 11) % 12 + 1) + ':' + ('0' + h[1]).slice(-2) + (h[0] < 12 ? ' pagi' : h[0] < 19 ? ' petang' : ' malam');
}
function takJawab_(me, id) { return ubah_(me, id, ['Diambil', 'Cancel'], a => { pegang_(me, a); return {set: {}, aksi: 'call patient', teks: 'Patient tak jawab. Cuba lagi nanti.'}; }); }
/** Patient cancel: siapa yang tekan, dia yang pegang task seterusnya. */
function cancel_(me, id, sebab) { return ubah_(me, id, ['Appt'], a => ({set: {Status: 'Cancel', Appt: '', Email: me.email, Oleh: me.nama}, k: 'bad', aksi: 'rekod cancel', teks: String(sebab || '').trim() || 'Patient cancel'})); }
function siap_(me, id) { return ubah_(me, id, ['Diambil', 'Cancel', 'Appt'], a => { if (a.Status !== 'Appt') pegang_(me, a); return {set: {Status: 'Siap'}, k: 'ok', aksi: a.Status === 'Appt' ? 'rekod kehadiran' : 'tutup task', teks: a.Status === 'Appt' ? 'Patient dah datang' : 'Siap'}; }); }
function mesej_(me, id, teks) {
  teks = String(teks || '').trim(); if (!teks) throw new Error('Tulis mesej dulu');
  kunci_(() => {
    const a = cariA_(id); nampak_(me, a); const dr = a.DrEmail === me.email;
    set_('Arahan', a._r, dr ? {Kemas: kini_(), CsBaru: Number(a.CsBaru || 0) + 1} : {Kemas: kini_(), DrBaru: Number(a.DrBaru || 0) + 1});
    catat_(me, id, a.PID, dr ? 'dr' : 'n', 'mesej', teks);
  });
  basi_(); return getArahan_(me, id);
}

// PROSmile PUSAT — 6. Kehadiran: baca clock in, roster dan cuti daripada Sheet Staf HR (baca sahaja).
const HARI_ = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const masa_ = v => v instanceof Date ? Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'HH:mm') : String(v || '').trim().slice(0, 5);

function kehadiran_(me, tarikh) {
  perlu_(me.win === 'owner' || me.win === 'manager', 'Kehadiran');
  const ini = kini_().slice(0, 10), t = /^\d{4}-\d{2}-\d{2}$/.test(tarikh) && tarikh <= ini ? tarikh : ini, p = t.split('-').map(Number), hari = HARI_[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()];
  const ikut = l => { const o = {}; l.forEach(r => { o[String(r.Email).toLowerCase().trim()] = r; }); return o; };
  const hadir = ikut(jadual_('staf', 'Hadir').filter(r => tkh_(r.Tarikh) === t)), agih = ikut(jadual_('staf', 'Agihan').filter(r => tkh_(r.Tarikh) === t)), minggu = ikut(jadual_('staf', 'Mingguan').filter(r => r.Hari === hari));
  const gerakHari = {}; rows_('Gerak').filter(g => g.Tarikh === t && g.Status === 'Lulus').forEach(g => { (gerakHari[g.Email] = gerakHari[g.Email] || []).push(g); });
  const cuti = ikut(jadual_('staf', 'Cuti').filter(r => /lulus/i.test(r.Status) && tkh_(r.Mula) <= t && tkh_(r.Tamat) >= t)), a = akses_();
  const list = Object.keys(a).filter(e => a[e].aktif && ['staf', 'manager', 'dr'].indexOf(a[e].win) >= 0).map(e => {
    const x = a[e], h = hadir[e], r = agih[e] || minggu[e], lewat = h ? Number(h['Lewat minit'] || 0) : 0, off = r && r.Status && r.Status !== 'Kerja';
    const gk = gerakHari[e] || [], dib = gk.find(g => g.TanpaIn === 'Ya' || /lewat/i.test(g.Jenis));
    let k = h && masa_(h.Masuk) ? (lewat > 0 ? 'lewat' : 'tepat') : cuti[e] ? 'cuti' : off ? 'off' : 'belum'; if (dib && (k === 'belum' || k === 'lewat')) k = 'dibenar';
    return {nama: x.nama, d: k === 'cuti' ? String(cuti[e].Jenis) : (x.win === 'dr' ? 'Doktor' : x.win === 'manager' ? 'Manager' : String(r && r.Duty || x.bahagian || 'Staf')) + (h && masa_(h.Keluar) ? ' · keluar ' + masa_(h.Keluar) : '') + gk.map(g => ' · ' + g.Jenis.toLowerCase() + ' ' + g.Dari + '–' + g.Hingga + (g.TanpaIn === 'Ya' ? ' (tanpa clock in)' : '')).join(''), masuk: h ? masa_(h.Masuk) : '', lewat: lewat, k: k};
  });
  const u = {belum: 0, lewat: 1, dibenar: 2, tepat: 3, cuti: 4, off: 5};
  return {tarikh: t, hari: hari, hariIni: ini, list: list.sort((x, y) => u[x.k] - u[y.k] || x.nama.localeCompare(y.nama))};
}

// PROSmile PUSAT — 7. Gaji staf: kadar, setting dan cara kira. Semua angka boleh diubah dalam app › Gaji Staf › Setting gaji.
// Setting asal. Nilai sebenar duduk dalam tab GajiSet (diisi oleh setup, tak pernah ditulis semula).
const GAJI_SET = {
  KWSP_STAF: [11, 'KWSP: % staf'], KWSP_MAJ: [13, 'KWSP: % klinik, gaji RM5,000 ke bawah'], KWSP_MAJ_ATAS: [12, 'KWSP: % klinik, gaji lebih RM5,000'],
  PERKESO_STAF: [0.5, 'PERKESO: % staf'], PERKESO_MAJ: [1.75, 'PERKESO: % klinik'], SIP: [0.2, 'SIP: % staf dan klinik, setiap satu'], LINDUNG: [0.75, 'LINDUNG 24 Jam: % staf sahaja'], SILING: [6000, 'Siling gaji (RM) PERKESO dan SIP'],
  OT_KADAR: [1.5, 'OT: darab kadar sejam'], OT_HARI: [26, 'OT: hari sebulan untuk kadar sejam'], JAM_A: [8, 'OT: jam sehari Shift A'], JAM_B: [6.75, 'OT: jam sehari Shift B'], OT_MINIT: [30, 'minit minimum selepas habis shift baru dikira OT'],
  LEWAT_MAX: [2, 'hari lewat sebulan sebelum elaun kedatangan ditolak'], CLAIM_SETAHUN: [300, 'RM had claim medical setahun'], ADVANCE_KALI: [3, 'bulan maksimum untuk potong advance'], EOTM_BONUS: [100, 'RM bonus Employee of the Month (dibahagi kalau 2 pemenang)'],
  ELAUN_TETAP_CARUM: ['Tidak', 'Elaun tetap kena KWSP dan PERKESO? Ya / Tidak'], NAMA_KLINIK: ['Klinik Pergigian PROSmile Kuantan', 'Nama atas payslip'], ALAMAT: ['', 'Alamat atas payslip']
};
const r2_ = v => Math.round((Number(v) + Number.EPSILON) * 100) / 100;
const num_ = v => { const n = Number(String(v === undefined || v === null ? '' : v).replace(/[, ]/g, '')); return isFinite(n) ? n : 0; };
const blnIni_ = () => kini_().slice(0, 7);
const blnTambah_ = (b, n) => { const p = b.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 7); };
const hariBulan_ = b => { const p = b.split('-').map(Number); return new Date(Date.UTC(p[0], p[1], 0)).getUTCDate(); };
const semakBln_ = b => { if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(b))) throw new Error('Bulan tak betul'); return b; };

function gajiSet_() {
  const o = {}; Object.keys(GAJI_SET).forEach(k => { o[k] = GAJI_SET[k][0]; });
  rows_('GajiSet').forEach(r => { if (r.Kunci in o) o[r.Kunci] = typeof o[r.Kunci] === 'number' ? num_(r.Nilai) : r.Nilai; });
  return o;
}
/** Kadar gaji setiap staf pada bulan tu: {email: row terbaru yang Mula <= bulan}. Bulan lepas tak berubah bila kadar baru dimasukkan. */
function kadar_(bulan) {
  const o = {}; rows_('GajiStaf').filter(r => r.Mula <= bulan).sort((a, b) => a.Mula.localeCompare(b.Mula) || a._r - b._r).forEach(r => { o[r.Email] = r; });
  return o;
}

// ---------- Caruman ----------
/** KWSP ikut Jadual Ketiga: band RM20 (sampai RM5,000), RM100 (sampai RM20,000), bundar ke atas ringgit. */
function kwsp_(g, s) {
  if (g <= 10) return [0, 0];
  const maj = g > 5000 ? s.KWSP_MAJ_ATAS : s.KWSP_MAJ, u = g <= 5000 ? Math.ceil(r2_(g) / 20) * 20 : g <= 20000 ? Math.ceil(r2_(g) / 100) * 100 : g, up = v => Math.ceil(r2_(v));
  return [up(u * s.KWSP_STAF / 100), up(u * maj / 100)];
}
/** PERKESO, SIP, LINDUNG ikut band RM100: peratus dikira atas tengah band. Pulang {ps, pm, si, li} */
function perkeso_(g, s, lindung) {
  if (g <= 0) return {ps: 0, pm: 0, si: 0, li: 0};
  const mid = Math.ceil(r2_(Math.min(g, s.SILING)) / 100) * 100 - 50, lima = v => Math.round(r2_(v) * 20 + 1e-6) / 20;
  return {ps: lima(mid * s.PERKESO_STAF / 100), pm: r2_(Math.floor(r2_(mid * s.PERKESO_MAJ / 10)) / 10 + 0.05), si: r2_(mid * s.SIP / 100), li: lindung ? lima(mid * s.LINDUNG / 100) : 0};
}

// ---------- Data auto dari Staf HR: OT, lewat, cuti tanpa gaji ----------
function autoHR_(bulan, s) {
  const o = {}, ada = e => (o[e] = o[e] || {ot: 0, otHari: 0, lewat: 0, tolak: 0, unpaid: 0, hadir: 0, shift: 'A'}), cfg = {};
  jadual_('staf', 'Config').forEach(r => { if (/^SHIFT_[AB]_KELUAR$/.test(r.Kunci)) cfg[r.Kunci] = masa_(r.Nilai); });
  bacaStaf_().forEach(p => { ada(p.email).shift = String(p.shift).toUpperCase() === 'B' ? 'B' : 'A'; });
  const minit = t => { const p = String(t).split(':').map(Number); return p[0] * 60 + p[1]; };
  jadual_('staf', 'Hadir').forEach(r => {
    if (tkh_(r.Tarikh).slice(0, 7) !== bulan) return;
    const a = ada(String(r.Email).toLowerCase().trim()), k = masa_(r.Keluar); a.hadir++;
    if (Number(r['Lewat minit'] || 0) > 0) { a.lewat++; if (/tolak/i.test(r.Keputusan)) a.tolak++; }
    if (/^\d{1,2}:\d{2}$/.test(k)) { const m = minit(k) - minit(cfg['SHIFT_' + a.shift + '_KELUAR'] || '18:45'); if (m >= s.OT_MINIT) { a.ot += Math.floor(m / 30) * 0.5; a.otHari++; } }
  });
  const d1 = bulan + '-01', d2 = bulan + '-' + ('0' + hariBulan_(bulan)).slice(-2), beza = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
  jadual_('staf', 'Cuti').forEach(r => {
    if (!/unpaid|tanpa gaji/i.test(r.Jenis) || !/lulus/i.test(r.Status)) return;
    const m = tkh_(r.Mula), t = tkh_(r.Tamat) || m; if (!m || m > d2 || t < d1) return;
    ada(String(r.Email).toLowerCase().trim()).unpaid += m >= d1 && t <= d2 && num_(r.Hari) ? num_(r.Hari) : beza(m < d1 ? d1 : m, t > d2 ? d2 : t);
  });
  return o;
}
function bacaStaf_() {
  return jadual_('staf', 'Staf').filter(r => r.Email).map(r => ({email: String(r.Email).toLowerCase().trim(), shift: String(r.Shift || ''), penuh: String(r.Nama || '')}));
}

/** Kira gaji seorang. p = kadar (row GajiStaf), a = auto HR, u = pelarasan owner, m = permohonan yang dah lulus untuk bulan tu. */
function kira_(bulan, p, a, u, m, s) {
  const basic = num_(p.Basic), tetap = num_(p.ElaunTetap), jam = a.shift === 'B' ? s.JAM_B : s.JAM_A, carum = s.ELAUN_TETAP_CARUM === 'Ya';
  const gugur = a.lewat > s.LEWAT_MAX || a.tolak > 0, dapat = u.Elaun ? u.Elaun === 'Ya' : !gugur, hadir = dapat ? num_(p.ElaunHadir) : 0;
  const ot = r2_(m.ot * basic / s.OT_HARI / jam * s.OT_KADAR), kom = num_(u.Komisen), tam = num_(u.Tambah), tol = num_(u.Tolak), tg = r2_(basic / hariBulan_(bulan) * Math.min(a.unpaid, hariBulan_(bulan)));
  const gK = Math.max(0, basic + hadir + kom + tam + num_(m.bonus) + (carum ? tetap : 0) - tg), gP = gK + ot;
  const kw = p.KWSP === 'Tidak' ? [0, 0] : kwsp_(gK, s), pk = p.PERKESO === 'Tidak' ? {ps: 0, pm: 0, si: 0, li: 0} : perkeso_(gP, s, p.LINDUNG !== 'Tidak'), pcb = num_(p.PCB);
  const B = (n, v, x) => v ? [n, r2_(v), x || ''] : null;
  const masuk = [B('Gaji pokok', basic), B('Elaun kedatangan', hadir), B('Elaun tetap', tetap), B('Employee of the Month', m.bonus || 0), B('Komisen live & review', kom), B('OT ' + m.ot + ' jam', ot, 'RM ' + r2_(basic / s.OT_HARI / jam * s.OT_KADAR).toFixed(2) + ' sejam'), B(u.TambahNota || 'Tambahan', tam), B('Claim medical', m.claim)].filter(Boolean);
  const keluar = [B('Cuti tanpa gaji ' + a.unpaid + ' hari', tg), B('Advance', m.adv), B('KWSP ' + s.KWSP_STAF + '%', kw[0]), B('PERKESO', pk.ps), B('SIP', pk.si), B('LINDUNG 24 Jam', pk.li), B('PCB', pcb), B(u.TolakNota || 'Potongan lain', tol)].filter(Boolean);
  const klinik = [B('KWSP ' + (gK > 5000 ? s.KWSP_MAJ_ATAS : s.KWSP_MAJ) + '%', kw[1]), B('PERKESO', pk.pm), B('SIP', pk.si)].filter(Boolean), sum = l => r2_(l.reduce((x, b) => x + b[1], 0));
  const jm = sum(masuk), jk = sum(keluar), jc = sum(klinik);
  return {masuk: masuk, keluar: keluar, klinik: klinik, jm: jm, jk: jk, jc: jc, net: r2_(jm - jk), caruman: r2_(jc + kw[0] + pk.ps + pk.si + pk.li + pcb), gugur: gugur && !dapat, dapatElaun: dapat};
}

// PROSmile PUSAT — 8. Gaji sebulan: Semak → Sahkan (owner) → Transfer (Manager) → Dibayar, payslip keluar.
// Status: (kosong) semak · SAH = kiraan dikunci · BAYAR = dah dibayar.
const bln_ = b => rows_('GajiBulan').find(r => r.Bulan === b) || {Bulan: b, Status: ''};
function setBln_(b, o) { const r = rows_('GajiBulan').find(x => x.Bulan === b); if (r) set_('GajiBulan', r._r, o); else add_('GajiBulan', Object.assign({Bulan: b}, o)); }
const basiG_ = () => CacheService.getScriptCache().remove('notiG');

/** Kiraan hidup untuk bulan yang belum disahkan. */
function kiraBulan_(b) {
  const s = gajiSet_(), K = kadar_(b), A = autoHR_(b, s), X = akses_(), U = {}, M = rows_('Mohon'), KK = (() => { try { return kerjaKhas_(b, s); } catch (x) { return {}; } })(), kosong = {ot: 0, otHari: 0, lewat: 0, tolak: 0, unpaid: 0, hadir: 0, shift: 'A'};
  rows_('GajiUbah').filter(r => r.Bulan === b).forEach(r => { U[r.Email] = r; });
  const orang = Object.keys(X).filter(e => X[e].aktif && (X[e].win === 'staf' || X[e].win === 'manager'));
  const list = orang.filter(e => K[e] && num_(K[e].Basic) > 0).map(e => {
    const m = {ot: 0, claim: 0, adv: 0, khas: KK[e] || null, bonus: (() => { try { return eotmBonus_(b, e); } catch (x) { return 0; } })()}, a = A[e] || kosong, u = U[e] || {};   // bonus EOTM (35_EOTM.gs)
    M.filter(r => r.Email === e).forEach(r => {
      if (r.Jenis === 'OT' && r.Bulan === b && r.Status === 'Lulus') m.ot += num_(r.Amaun);
      if (r.Jenis === 'Claim' && r.Bulan === b && r.Status === 'Lulus') m.claim += num_(r.Amaun);
      if (r.Jenis === 'Advance' && r.Transfer) m.adv += ansuran_(r, b);
    });
    m.adv = r2_(m.adv);
    return {email: e, nama: X[e].nama, bah: X[e].win === 'manager' ? 'Manager' : X[e].bahagian || 'Staf', k: kira_(b, K[e], a, u, m, s), auto: {ot: a.ot, lewat: a.lewat, unpaid: a.unpaid, khas: KK[e] ? KK[e].nota.join(', ') + ' = RM' + KK[e].rm.toFixed(2) : ''}, ubah: {elaun: u.Elaun || '', komisen: num_(u.Komisen), tambah: num_(u.Tambah), tambahNota: u.TambahNota || '', tolak: num_(u.Tolak), tolakNota: u.TolakNota || ''}};
  });
  return {list: list, tiada: orang.filter(e => !K[e] || !(num_(K[e].Basic) > 0)).map(e => X[e].nama), A: A};
}
/** Potongan advance bulan ke-n. Ansuran akhir ambil baki supaya jumlah tepat. */
function ansuran_(r, b) {
  const kali = Math.max(1, num_(r.Kali)), tot = num_(r.Amaun), satu = r2_(tot / kali), p = r.Bulan.split('-').map(Number), q = b.split('-').map(Number), i = (q[0] - p[0]) * 12 + q[1] - p[1];
  return i < 0 || i >= kali ? 0 : i === kali - 1 ? r2_(tot - satu * (kali - 1)) : satu;
}
const slip_ = b => rows_('Slip').filter(r => r.Bulan === b);

/** Bulan yang patut dibuka: awal bulan, gaji bulan lepas yang belum dibayar didahulukan. */
function blnKerja_() { const i = blnIni_(), l = blnTambah_(i, -1); return Number(kini_().slice(8, 10)) <= 15 && bln_(l).Status !== 'BAYAR' && Object.keys(kadar_(l)).length ? l : i; }
function gajiBulan_(me, b) {
  perlu_(me.owner, 'Gaji Staf'); b = semakBln_(b || blnKerja_());
  const B = bln_(b), st = B.Status; let list, tiada = [], tunggu = [];
  if (st) list = slip_(b).map(r => Object.assign({email: r.Email, nama: r.Nama, siap: r.Transfer}, JSON.parse(r.Data)));
  else { const z = kiraBulan_(b); list = z.list; tiada = z.tiada; tunggu = mohonTunggu_(b, z.A).map(x => x.nama + ': ' + x.jenis); }
  const j = f => r2_(list.reduce((a, x) => a + x.k[f], 0));
  return {bulan: b, ini: blnIni_(), status: st, sah: B.SahPada || '', bayar: B.BayarPada || '', caruman: B.CarumanPada || '', bukti: !!B.Bukti, list: list, tiada: tiada, tunggu: tunggu, net: j('net'), car: j('caruman'), kos: r2_(j('net') + j('caruman'))};
}
/** Pelarasan seorang: elaun kedatangan ON/OFF, komisen, tambahan, potongan lain. */
function gajiUbah_(me, b, email, o) {
  perlu_(me.owner, 'Gaji Staf'); semakBln_(b); if (bln_(b).Status) throw new Error('Gaji bulan ni dah disahkan. Buka semula dulu.');
  if (!akses_()[email]) throw new Error('Staf tak dijumpai');
  ['komisen', 'tambah', 'tolak'].forEach(k => { if (num_(o[k]) < 0) throw new Error('Jumlah tak boleh negatif'); });
  kunci_(() => {
    const d = {Bulan: b, Email: email, Elaun: ['Ya', 'Tidak'].indexOf(o.elaun) >= 0 ? o.elaun : '', Komisen: r2_(num_(o.komisen)), Tambah: r2_(num_(o.tambah)), TambahNota: String(o.tambahNota || '').slice(0, 60), Tolak: r2_(num_(o.tolak)), TolakNota: String(o.tolakNota || '').slice(0, 60)};
    const r = rows_('GajiUbah').find(x => x.Bulan === b && x.Email === email); if (r) set_('GajiUbah', r._r, d); else add_('GajiUbah', d);
  });
  return gajiBulan_(me, b);
}
function gajiSah_(me, b) {
  perlu_(me.owner, 'Gaji Staf'); semakBln_(b);
  kunci_(() => {
    if (bln_(b).Status) throw new Error('Gaji bulan ni dah disahkan');
    if (b > blnIni_()) throw new Error('Bulan ni belum sampai');
    const z = kiraBulan_(b), t = mohonTunggu_(b, z.A);
    if (t.length) throw new Error(t.length + ' permohonan belum diputuskan');
    if (!z.list.length) throw new Error('Isi gaji staf dulu dalam Setting gaji');
    const neg = z.list.find(x => x.k.net < 0); if (neg) throw new Error(neg.nama + ': gaji bersih negatif. Semak potongan.');
    z.list.forEach(x => add_('Slip', {Bulan: b, Email: x.email, Nama: x.nama, Data: JSON.stringify({bah: x.bah, k: x.k}), Net: x.k.net, Caruman: x.k.caruman, Transfer: ''}));
    setBln_(b, {Status: 'SAH', SahPada: kini_()});
  });
  basiG_(); return gajiBulan_(me, b);
}
/** Buka semula untuk betulkan. Hanya selagi belum ada sesiapa ditransfer. */
function gajiBuka_(me, b) {
  perlu_(me.owner, 'Gaji Staf'); semakBln_(b);
  kunci_(() => {
    if (bln_(b).Status !== 'SAH') throw new Error('Tak boleh dibuka semula');
    const l = slip_(b); if (l.some(r => r.Transfer)) throw new Error('Dah ada staf yang ditransfer. Guna tambahan / potongan bulan depan.');
    l.map(r => r._r).sort((x, y) => y - x).forEach(r => tab_('Slip').deleteRow(r));
    setBln_(b, {Status: '', SahPada: ''});
  });
  basiG_(); return gajiBulan_(me, b);
}
function siapBayar_(b, fail) {
  setBln_(b, Object.assign({Status: 'BAYAR', BayarPada: kini_()}, fail ? {Bukti: fail} : {})); basiG_();
}
/** Owner transfer sendiri: tanda semua sekali gus. */
function gajiBayar_(me, b) {
  perlu_(me.owner, 'Gaji Staf'); semakBln_(b);
  kunci_(() => { if (bln_(b).Status !== 'SAH') throw new Error('Sahkan gaji dulu'); slip_(b).filter(r => !r.Transfer).forEach(r => set_('Slip', r._r, {Transfer: kini_()})); siapBayar_(b); });
  return gajiBulan_(me, b);
}
function gajiCaruman_(me, b) {
  perlu_(me.owner || me.trf, 'Gaji Staf'); semakBln_(b);
  kunci_(() => { if (bln_(b).Status !== 'BAYAR') throw new Error('Gaji belum dibayar'); setBln_(b, {CarumanPada: kini_()}); });
  return me.owner ? gajiSenarai_(me) : transfer_(me);
}
function gajiSenarai_(me) {
  perlu_(me.owner, 'Gaji Staf'); const S = rows_('Slip');
  return rows_('GajiBulan').filter(r => r.Status).sort((a, b) => b.Bulan.localeCompare(a.Bulan)).map(r => { const l = S.filter(x => x.Bulan === r.Bulan); return {bulan: r.Bulan, status: r.Status, bayar: r.BayarPada, caruman: r.CarumanPada, bukti: !!r.Bukti, n: l.length, net: r2_(l.reduce((a, x) => a + num_(x.Net), 0)), car: r2_(l.reduce((a, x) => a + num_(x.Caruman), 0)), staf: l.map(x => ({email: x.Email, nama: x.Nama, net: num_(x.Net)}))}; });
}

// ---------- Setting gaji (owner) ----------
function gajiSetting_(me) {
  perlu_(me.owner, 'Gaji Staf'); const b = blnIni_(), K = kadar_('9999-12'), N = kadar_(b), X = akses_(), s = gajiSet_(), P = {}; bacaStaf_().forEach(p => { P[p.email] = p; });
  const bentuk = r => r ? {mula: r.Mula, basic: num_(r.Basic), hadir: num_(r.ElaunHadir), tetap: num_(r.ElaunTetap), kwsp: r.KWSP !== 'Tidak', perkeso: r.PERKESO !== 'Tidak', lindung: r.LINDUNG !== 'Tidak', pcb: num_(r.PCB), penuh: r.NamaPenuh} : null;
  return {ini: b, set: Object.keys(GAJI_SET).map(k => ({k: k, v: s[k], n: GAJI_SET[k][1], t: typeof GAJI_SET[k][0]})),
    staf: Object.keys(X).filter(e => X[e].aktif && (X[e].win === 'staf' || X[e].win === 'manager')).map(e => ({email: e, nama: X[e].nama, shift: (P[e] || {}).shift || '', kini: bentuk(N[e]), akhir: bentuk(K[e]), log: rows_('GajiStaf').filter(r => r.Email === e).reverse().slice(0, 12).map(bentuk)}))};
}
function saveGajiStaf_(me, email, o) {
  perlu_(me.owner, 'Gaji Staf'); semakBln_(o.mula); if (!akses_()[email]) throw new Error('Staf tak dijumpai');
  if (!(num_(o.basic) > 0)) throw new Error('Isi gaji pokok'); ['hadir', 'tetap', 'pcb'].forEach(k => { if (num_(o[k]) < 0) throw new Error('Jumlah tak boleh negatif'); });
  kunci_(() => {
    if (rows_('GajiBulan').some(r => r.Status && r.Bulan >= o.mula)) throw new Error('Gaji ' + o.mula + ' dah disahkan. Pilih bulan selepas tu.');
    const y = v => v === false ? 'Tidak' : 'Ya', d = {Email: email, Mula: o.mula, Basic: r2_(num_(o.basic)), ElaunHadir: r2_(num_(o.hadir)), ElaunTetap: r2_(num_(o.tetap)), KWSP: y(o.kwsp), PERKESO: y(o.perkeso), LINDUNG: y(o.lindung), PCB: r2_(num_(o.pcb)), NamaPenuh: String(o.penuh || '').trim().slice(0, 80), Dicatat: kini_(), Oleh: me.nama};
    const r = rows_('GajiStaf').find(x => x.Email === email && x.Mula === o.mula); if (r) set_('GajiStaf', r._r, d); else add_('GajiStaf', d);
  });
  return gajiSetting_(me);
}
function saveGajiSet_(me, o) {
  perlu_(me.owner, 'Gaji Staf');
  kunci_(() => {
    const R = rows_('GajiSet');
    Object.keys(o).filter(k => k in GAJI_SET).forEach(k => {
      const nom = typeof GAJI_SET[k][0] === 'number', v = nom ? num_(o[k]) : String(o[k]).slice(0, 200); if (nom && (v < 0 || String(o[k]).trim() === '')) throw new Error('Isi nombor untuk ' + GAJI_SET[k][1]);
      if (nom && ['OT_HARI', 'JAM_A', 'JAM_B', 'SILING', 'ADVANCE_KALI'].indexOf(k) >= 0 && !(v > 0)) throw new Error('Nilai mesti lebih 0');
      const r = R.find(x => x.Kunci === k); if (r) set_('GajiSet', r._r, {Nilai: v}); else add_('GajiSet', {Kunci: k, Nilai: v, Nota: GAJI_SET[k][1]});
    });
  });
  return gajiSetting_(me);
}

// PROSmile PUSAT — 9. Advance, claim, OT (staf mohon → owner putus → Manager transfer), senarai transfer, dan gaji saya.
const mohonBentuk_ = r => ({id: r.ID, email: r.Email, nama: r.Nama, jenis: r.Jenis, amaun: num_(r.Amaun), kali: num_(r.Kali), bulan: r.Bulan, sebab: r.Sebab, resit: !!r.Fail, status: r.Status === 'Lulus' && r.Transfer ? 'Dah transfer' : r.Status, dibuat: r.Dibuat});

/** OT dari clock out yang belum diputuskan untuk bulan tu. Kalau jam bertambah selepas diputuskan, ia keluar semula. */
function otTunggu_(b, A) {
  const M = rows_('Mohon').filter(r => r.Jenis === 'OT' && r.Bulan === b), X = akses_();
  return Object.keys(A).filter(e => A[e].ot > 0 && X[e] && X[e].aktif && (X[e].win === 'staf' || X[e].win === 'manager')).filter(e => { const r = M.find(x => x.Email === e); return !r || num_(r.Kali) !== A[e].ot; })
    .map(e => ({id: 'OT|' + b + '|' + e, email: e, nama: X[e].nama, jenis: 'OT', amaun: A[e].ot, kali: 0, bulan: b, sebab: A[e].otHari + ' hari, ikut masa clock out', resit: false, status: 'Menunggu', dibuat: ''}));
}
function mohonTunggu_(b, A) { return rows_('Mohon').filter(r => r.Status === 'Menunggu').map(mohonBentuk_).concat(otTunggu_(b, A)); }

/** Owner: semua permohonan. Yang menunggu di atas. */
function listMohon_(me) {
  perlu_(me.owner || me.win === 'manager', 'Gaji Staf');
  if (!me.owner) {   // Manager: lulus Advance staf lain sahaja (bukan advance sendiri, bukan OT / claim)
    const R = rows_('Mohon').filter(r => r.Jenis === 'Advance' && kecil_(r.Email) !== me.email && (r.Status === 'Menunggu' || r.Dibuat.slice(0, 7) >= blnTambah_(blnIni_(), -3))).map(mohonBentuk_).reverse();
    return {tunggu: R.filter(r => r.status === 'Menunggu'), lama: R.filter(r => r.status !== 'Menunggu'), manager: true};
  }
  const s = gajiSet_(), b = blnIni_(), l = blnTambah_(b, -1); let ot = otTunggu_(b, autoHR_(b, s)); if (!bln_(l).Status) ot = otTunggu_(l, autoHR_(l, s)).concat(ot);
  const K = kadar_(b), had = blnTambah_(b, -3), kd = r => { const k = K[r.email]; return Object.assign(r, r.jenis === 'OT' && k ? {rm: r2_(r.amaun * num_(k.Basic) / s.OT_HARI / s.JAM_A * s.OT_KADAR)} : {}); };
  const R = rows_('Mohon').filter(r => r.Status === 'Menunggu' || r.Dibuat.slice(0, 7) >= had).map(mohonBentuk_).reverse();
  return {tunggu: ot.concat(R.filter(r => r.status === 'Menunggu')).map(kd), lama: R.filter(r => r.status !== 'Menunggu').map(kd)};
}
/** Bulan gaji yang masih terbuka (belum disahkan), mula dari b. */
function blnBuka_(b) { while (bln_(b).Status) b = blnTambah_(b, 1); return b; }
function putusMohon_(me, id, ok, jam) {
  perlu_(me.owner || me.win === 'manager', 'Gaji Staf');
  if (!me.owner) { const r = rows_('Mohon').find(x => x.ID === id); if (!r || r.Jenis !== 'Advance' || kecil_(r.Email) === me.email) throw new Error('Manager boleh lulus advance staf lain sahaja'); }
  putus1_(id, ok, jam); basiG_(); return listMohon_(me);
}
function putus1_(id, ok, jam) {
  kunci_(() => {
    if (String(id).indexOf('OT|') === 0) {
      const p = id.split('|'), b = semakBln_(p[1]), x = akses_()[p[2]]; if (!x) throw new Error('Staf tak dijumpai'); if (bln_(b).Status) throw new Error('Gaji bulan tu dah disahkan');
      const a = (autoHR_(b, gajiSet_())[p[2]] || {}).ot || 0, j = ok ? (jam === undefined || jam === null || jam === '' ? a : num_(jam)) : 0; if (j < 0 || j > 200) throw new Error('Jam OT tak betul');
      const d = {Email: p[2], Nama: x.nama, Jenis: 'OT', Amaun: j, Kali: a, Bulan: b, Sebab: 'Ikut masa clock out', Status: ok ? 'Lulus' : 'Ditolak', Putus: kini_()}, r = rows_('Mohon').find(y => y.Jenis === 'OT' && y.Bulan === b && y.Email === p[2]);
      if (r) set_('Mohon', r._r, d); else add_('Mohon', Object.assign({ID: id_('M'), Dibuat: kini_()}, d));
      return;
    }
    const r = rows_('Mohon').find(x => x.ID === id); if (!r) throw new Error('Permohonan tak dijumpai'); if (r.Status !== 'Menunggu') throw new Error('Dah diputuskan');
    set_('Mohon', r._r, Object.assign({Status: ok ? 'Lulus' : 'Ditolak', Putus: kini_()}, ok && r.Jenis === 'Claim' ? {Bulan: blnBuka_(blnIni_())} : {}));
  });
}

// ---------- Transfer (Manager / Owner) — nampak jumlah bersih sahaja ----------
function transfer_(me) {
  perlu_(me.owner || me.trf, 'Transfer gaji');
  const B = rows_('GajiBulan').filter(r => r.Status).sort((a, b) => b.Bulan.localeCompare(a.Bulan)), x = B.find(r => r.Status === 'SAH') || B[0];
  return {ini: blnIni_(), bulan: x ? x.Bulan : '', status: x ? x.Status : '', bayar: x ? x.BayarPada : '', caruman: x ? x.CarumanPada : '', list: x ? slip_(x.Bulan).map(r => ({email: r.Email, nama: r.Nama, net: num_(r.Net), siap: r.Transfer})) : [], car: x ? r2_(slip_(x.Bulan).reduce((a, r) => a + num_(r.Caruman), 0)) : 0,
    adv: rows_('Mohon').filter(r => r.Jenis === 'Advance' && r.Status === 'Lulus' && !r.Transfer).map(r => ({id: r.ID, nama: r.Nama, amaun: num_(r.Amaun)}))};
}
function transferTanda_(me, b, email, on) {
  perlu_(me.owner || me.trf, 'Transfer gaji'); semakBln_(b);
  kunci_(() => { if (bln_(b).Status !== 'SAH') throw new Error('Gaji bulan ni bukan untuk ditransfer'); const r = slip_(b).find(x => x.Email === email); if (!r) throw new Error('Staf tiada dalam senarai'); set_('Slip', r._r, {Transfer: on ? kini_() : ''}); });
  basiG_(); return transfer_(me);
}
function transferSiap_(me, b, gambar) {
  perlu_(me.owner || me.trf, 'Transfer gaji'); semakBln_(b);
  const fail = gambar ? simpanGambar_(gambar, 'Bukti Transfer', 'Gaji ' + b) : '';
  kunci_(() => { if (bln_(b).Status !== 'SAH') throw new Error('Gaji bulan ni bukan untuk ditransfer'); if (slip_(b).some(r => !r.Transfer)) throw new Error('Masih ada staf yang belum ditanda'); siapBayar_(b, fail); });
  return transfer_(me);
}
/** Advance dah ditransfer: potongan mula bulan gaji yang masih terbuka. */
function advanceTransfer_(me, id) {
  perlu_(me.owner || me.trf, 'Transfer gaji');
  kunci_(() => { const r = rows_('Mohon').find(x => x.ID === id); if (!r || r.Jenis !== 'Advance' || r.Status !== 'Lulus') throw new Error('Advance tak dijumpai'); if (r.Transfer) throw new Error('Dah ditransfer'); set_('Mohon', r._r, {Transfer: kini_(), Bulan: blnBuka_(blnIni_())}); });
  basiG_(); return transfer_(me);
}

// ---------- Staf: gaji saya + mohon ----------
const stafGaji_ = me => perlu_(me.win === 'staf' || me.win === 'manager', 'Gaji saya');
function claimGuna_(email) { const y = kini_().slice(0, 4); return r2_(rows_('Mohon').filter(r => r.Email === email && r.Jenis === 'Claim' && r.Status !== 'Ditolak' && r.Dibuat.slice(0, 4) === y).reduce((a, r) => a + num_(r.Amaun), 0)); }
function advBaki_(email) {   // advance yang belum habis dipotong (belum disahkan dalam mana-mana gaji)
  return r2_(rows_('Mohon').filter(r => r.Email === email && r.Jenis === 'Advance' && r.Status !== 'Ditolak').reduce((a, r) => { if (!r.Transfer) return a + num_(r.Amaun); let x = num_(r.Amaun); for (let i = 0; i < Math.max(1, num_(r.Kali)); i++) { const b = blnTambah_(r.Bulan, i); if (bln_(b).Status) x -= ansuran_(r, b); } return a + x; }, 0));
}
function gajiSaya_(me) {
  stafGaji_(me); const s = gajiSet_(), k = kadar_(blnIni_())[me.email], B = {}; rows_('GajiBulan').filter(r => r.Status === 'BAYAR').forEach(r => { B[r.Bulan] = r; });
  const basic = k ? num_(k.Basic) : 0;
  return {tetap: k ? {basic: basic, hadir: num_(k.ElaunHadir), elaun: num_(k.ElaunTetap)} : null, kali: s.ADVANCE_KALI, hadAdv: Math.max(0, r2_(basic - advBaki_(me.email))), hadClaim: s.CLAIM_SETAHUN, bakiClaim: Math.max(0, r2_(s.CLAIM_SETAHUN - claimGuna_(me.email))),
    slip: rows_('Slip').filter(r => r.Email === me.email && B[r.Bulan]).sort((a, b) => b.Bulan.localeCompare(a.Bulan)).map(r => ({bulan: r.Bulan, bayar: B[r.Bulan].BayarPada, k: JSON.parse(r.Data).k})), mohon: rows_('Mohon').filter(r => r.Email === me.email && (r.Jenis !== 'OT' || r.Status === 'Lulus')).map(mohonBentuk_).reverse().slice(0, 40)};
}
function hantarMohon_(me, o) {
  stafGaji_(me); const j = o.jenis === 'Claim' ? 'Claim' : 'Advance', v = r2_(num_(o.amaun)), g = gajiSaya_(me); if (!(v > 0)) throw new Error('Isi jumlah dulu');
  if (j === 'Advance') { if (!g.tetap) throw new Error('Gaji anda belum diisi oleh owner'); if (v > g.hadAdv) throw new Error('Lebih had. Baki yang boleh mohon RM ' + g.hadAdv.toFixed(2)); }
  else { if (v > g.bakiClaim) throw new Error('Lebih baki claim tahun ni, RM ' + g.bakiClaim.toFixed(2)); if (!o.foto) throw new Error('Upload gambar resit dulu'); }
  const fail = j === 'Claim' ? simpanGambar_(o.foto, 'Resit Claim', me.nama + ' ' + kini_().replace(/[: ]/g, '-')) : '';
  kunci_(() => add_('Mohon', {ID: id_('M'), Email: me.email, Nama: me.nama, Jenis: j, Amaun: v, Kali: j === 'Advance' ? Math.min(g.kali, Math.max(1, Math.round(num_(o.kali)))) : '', Bulan: '', Sebab: String(o.sebab || '').trim().slice(0, 200), Fail: fail, Status: 'Menunggu', Dibuat: kini_()}));
  basiG_(); return gajiSaya_(me);
}
function batalMohon_(me, id) {
  stafGaji_(me); kunci_(() => { const r = rows_('Mohon').find(x => x.ID === id && x.Email === me.email); if (!r || r.Status !== 'Menunggu') throw new Error('Tak boleh dibatalkan'); tab_('Mohon').deleteRow(r._r); });
  basiG_(); return gajiSaya_(me);
}

// ---------- Gambar (resit, bukti) dalam Claude › Pusat ----------
function simpanGambar_(url, sub, nama) {
  const m = String(url).match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+\/=]+)$/); if (!m) throw new Error('Gambar tak sah'); if (m[2].length > 6e6) throw new Error('Gambar terlalu besar');
  const p = folder_('Pusat'), a = p.getFoldersByName(sub), f = a.hasNext() ? a.next() : p.createFolder(sub);
  return f.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nama)).getId();
}
/** Owner tengok resit atau bukti dalam app (folder kekal private). jenis: 'resit' (id permohonan) / 'bukti' (bulan). */
function gambar_(me, jenis, id) {
  perlu_(me.owner, 'Gambar'); const r = jenis === 'bukti' ? rows_('GajiBulan').find(x => x.Bulan === id) : rows_('Mohon').find(x => x.ID === id), f = r && (r.Bukti || r.Fail); if (!f) throw new Error('Tiada gambar');
  const b = DriveApp.getFileById(f).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}

/** Bilangan untuk badge sidebar. */
function notiGaji_(me) {
  const c = CacheService.getScriptCache(); let z = c.get('notiG');
  if (!z) {
    const M = rows_('Mohon'), G = rows_('GajiBulan'), sah = G.filter(r => r.Status === 'SAH').map(r => r.Bulan), by = G.filter(r => r.Status === 'BAYAR').map(r => r.Bulan).sort();
    z = JSON.stringify({m: M.filter(r => r.Status === 'Menunggu').length, t: M.filter(r => r.Jenis === 'Advance' && r.Status === 'Lulus' && !r.Transfer).length + (sah.length ? Math.max(1, rows_('Slip').filter(r => sah.indexOf(r.Bulan) >= 0 && !r.Transfer).length) : 0), s: by[by.length - 1] || ''}); c.put('notiG', z, 600);
  }
  const o = JSON.parse(z); return {mohon: me.owner ? o.m : 0, trf: me.trf ? o.t : 0, trfOn: me.trf, slip: me.win === 'staf' || me.win === 'manager' ? o.s : ''};
}

// PROSmile PUSAT — 10. Payslip PDF. Staf: payslip sendiri. Owner: sesiapa.
function payslipPdf_(me, b, email) {
  semakBln_(b); email = String(email || me.email).toLowerCase(); perlu_(me.owner || email === me.email, 'payslip ni');
  const r = slip_(b).find(x => x.Email === email), B = bln_(b); if (!r || (!me.owner && B.Status !== 'BAYAR')) throw new Error('Payslip belum ada');
  const s = gajiSet_(), k = JSON.parse(r.Data), p = kadar_(b)[email] || {}, nama = p.NamaPenuh || r.Nama, BL = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], bl = BL[Number(b.slice(5)) - 1] + ' ' + b.slice(0, 4);
  const e = v => String(v).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), rm = v => Number(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const jad = (t, l, j, n) => '<table><tr><th>' + t + '</th><th class="r">RM</th></tr>' + l.map(x => '<tr><td>' + e(x[0]) + (x[2] ? ' <span>(' + e(x[2]) + ')</span>' : '') + '</td><td class="r">' + rm(x[1]) + '</td></tr>').join('') + '<tr class="j"><td>' + n + '</td><td class="r">' + rm(j) + '</td></tr></table>';
  const h = '<html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111;margin:36px 44px}h1{font-size:17pt;margin:0}.a{color:#555;font-size:10pt;margin-top:3px}.k{border-top:3px solid #d4af37;margin:14px 0 16px}table{width:100%;border-collapse:collapse;margin-bottom:16px}th{text-align:left;background:#111;color:#fff;padding:7px 10px;font-size:10.5pt}td{padding:6px 10px;border-bottom:1px solid #e4e4e7}.r{text-align:right}.j td{font-weight:bold;border-top:1.5px solid #111;border-bottom:0}span{color:#666;font-size:9.5pt}.n td{background:#f6edcf;font-weight:bold;font-size:13pt;border:0;padding:11px 10px}.i td{border:0;padding:3px 0}.f{color:#666;font-size:9pt}</style></head><body>' +
    '<h1>' + e(s.NAMA_KLINIK) + '</h1>' + (s.ALAMAT ? '<div class="a">' + e(s.ALAMAT) + '</div>' : '') + '<div class="k"></div><table class="i"><tr><td><b>PAYSLIP</b> · ' + bl + '</td><td class="r">' + (B.BayarPada ? 'Dibayar ' + B.BayarPada.slice(0, 10).split('-').reverse().join('/') : 'DRAF, belum dibayar') + '</td></tr><tr><td>' + e(nama) + '</td><td class="r">' + e(k.bah || '') + '</td></tr></table>' +
    jad('Pendapatan', k.k.masuk, k.k.jm, 'Jumlah pendapatan') + jad('Potongan', k.k.keluar, k.k.jk, 'Jumlah potongan') + '<table><tr class="n"><td>GAJI BERSIH</td><td class="r">RM ' + rm(k.k.net) + '</td></tr></table>' + jad('Caruman majikan (tidak dipotong daripada gaji)', k.k.klinik, k.k.jc, 'Jumlah caruman majikan') + '<div class="f">Payslip ini dijana oleh komputer dan tidak memerlukan tandatangan. Sulit.</div></body></html>';
  const nm = 'Payslip ' + r.Nama + ' ' + b + '.pdf', f = Utilities.newBlob(h, 'text/html', nm).getAs('application/pdf');
  return {nama: nm, b64: Utilities.base64Encode(f.getBytes())};
}

// PROSmile PUSAT — 11. Pending (owner sahaja): semua yang tunggu keputusan owner + to-do owner, untuk timeline ikut tarikh.
// Keputusan ditulis terus ke Sheet Staf HR (sama macam tukar column Status sendiri) dan staf dapat Updates.

/** Tab HR → {s: sheet, h: tajuk, d: [{tajuk: nilai, _r: row}]}. Tarikh jadi yyyy-MM-dd, masa jadi HH:mm. */
function hr_(tab) {
  const s = buku_(MODUL.staf.id).getSheetByName(tab); if (!s || s.getLastRow() < 1) return {s: s, h: [], d: []};
  const v = s.getDataRange().getValues(), h = v.shift().map(String);
  return {s: s, h: h, d: v.map((r, i) => { const o = {_r: i + 2}; h.forEach((k, j) => { o[k] = norm_(r[j]); }); return o; }).filter(o => h.some(k => o[k] !== ''))};
}
function norm_(v) {
  if (!(v instanceof Date)) return typeof v === 'string' ? v.replace(/^'/, '') : v;
  if (v.getFullYear() < 1901) return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'HH:mm');
  return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
}
const hrTeks_ = v => v === undefined || v === null ? '' : typeof v === 'string' && /^\d{4}-\d{2}-\d{2}|^\d{1,2}:\d{2}$/.test(v) ? "'" + v : typeof v === 'string' ? teks_(v) : v;
function hrTambah_(T, o) { T.s.appendRow(T.h.map(k => hrTeks_(o[k]))); }
function hrSet_(T, r, o) { Object.keys(o).forEach(k => { const c = T.h.indexOf(k); if (c >= 0) T.s.getRange(r, c + 1).setValue(hrTeks_(o[k])); }); }
const hrKabar_ = (untuk, ikon, tajuk, teks) => hrTambah_(hr_('Updates'), {ID: Utilities.getUuid().slice(0, 8), Untuk: untuk, Ikon: ikon, Tajuk: tajuk, Teks: teks, Masa: kini_()});
const kecil_ = v => String(v || '').toLowerCase().trim();
const hariKe_ = (a, b) => tkh_(a) + (tkh_(b) && tkh_(b) !== tkh_(a) ? ' hingga ' + tkh_(b) : '');

/** Semua yang belum selesai. w = tarikh kejadian (atau tarikh akhir untuk to-do). */
function pending_(me) {
  perlu_(me.owner, 'Pending'); const ini = kini_().slice(0, 10), L = [], add = o => { if (o.w) L.push(o); };
  const bah = {}; hr_('Staf').d.forEach(r => { bah[kecil_(r.Email)] = String(r.Bahagian || ''); });
  hr_('Hadir').d.filter(r => r.Keputusan === 'Menunggu').forEach(r => add({id: 'lewat|' + tkh_(r.Tarikh) + '|' + kecil_(r.Email), k: 'lewat', sek: 'Staf', jenis: 'Lewat', t: r.Nama + ' lewat ' + r['Lewat minit'] + ' minit', d: String(r.Sebab || ''), w: tkh_(r.Tarikh), bukti: !!r.Bukti}));
  let rC = null; const risk = r => { try { rC = rC || rsCtx_(true); return cutiRisiko_(rC, kecil_(r.Email), tkh_(r.Mula), tkh_(r.Tamat) || tkh_(r.Mula)); } catch (e) { return null; } };   // 34_CutiRisiko.gs
  hr_('Cuti').d.filter(r => r.Status === 'Menunggu').forEach(r => add({risiko: /^MC/i.test(String(r.Jenis)) ? null : risk(r), dimohon: tkh_(r.Dimohon), id: 'cuti|' + r.ID, k: 'cuti', sek: 'Staf', jenis: r.Jenis === 'MC' ? 'MC' : r.Jenis === 'EL' ? 'EL (kurang 2 minggu)' : r.Jenis === 'AL' ? 'AL' : 'Cuti', t: r.Nama + ' · ' + r.Jenis + ' ' + r.Hari + ' hari', d: String(r.Butiran || ''), dari: tkh_(r.Mula), hingga: tkh_(r.Tamat), w: tkh_(r.Dimohon) || tkh_(r.Mula), bukti: !!r.Bukti}));
  hr_('Tukar').d.filter(r => r.Status === 'Menunggu Dr').forEach(r => add({id: 'tukar|' + r.ID, k: 'tukar', sek: 'Staf', jenis: 'Tukar off', t: r['Nama dari'] + ' tukar off dengan ' + r['Nama dengan'], d: 'Dua-dua dah setuju', dari: tkh_(r['Off dari']), hingga: tkh_(r['Off dengan']), w: tkh_(r.Setuju) || tkh_(r.Dimohon)}));
  hr_('Rosak').d.filter(r => r.Status !== 'Selesai' && r.Perkara).forEach(r => add({id: 'rosak|' + r.ID, k: 'rosak', sek: /lab/i.test(bah[kecil_(r.Email)]) ? 'Lab' : 'Klinik', jenis: 'Rosak', t: String(r.Perkara), d: r.Nama + (r.Tahap ? ' · ' + r.Tahap : ''), w: tkh_(r.Tarikh), bukti: !!r.Gambar, urus: r.Status === 'Dalam tindakan'}));
  hr_('Todo').d.filter(r => kecil_(r.Email) === me.email && !r.Siap && r.Tugasan).forEach(r => { const a = String(r.Tugasan).match(/^\[(Klinik|Lab|Staf|Gaji)\]\s*/); add({id: 'todo|' + r.ID, k: 'todo', sek: a ? a[1] : '', jenis: 'To-do', t: String(r.Tugasan).slice(a ? a[0].length : 0), d: '', w: tkh_(r['Tarikh akhir']) || tkh_(r.Dibuat) || ini}); });
  rows_('DrCuti').filter(r => r.Status === 'Menunggu owner').forEach(r => add({id: 'drcuti|' + r.ID, k: 'drcuti', sek: 'Klinik', jenis: 'Cuti Dr', t: r.Nama + ' cuti' + (r.Sesi ? ' (' + r.Sesi + ')' : '') + ', diganti ' + (r.GantiNama || 'tiada'), d: r.Sebab, dari: r.Mula, hingga: r.Tamat, w: r.Dibuat.slice(0, 10)}));
  try { const h = klSet_().AMARAN_HARI; rows_('Lesen').filter(r => r.Aktif !== 'Tidak' && r.Tamat && klHari_(ini, r.Tamat) <= lsIngat_(r)).forEach(r => add({id: 'lesen|' + r.ID, k: 'lesen', sek: 'Klinik', jenis: r.Jenis === 'APC' ? 'APC' : 'Lesen', t: r.Nama + (r.Tamat < ini ? ' dah luput' : ' tamat ' + r.Tamat), d: 'Perbaharui, kemudian kemas kini dalam Lesen & APC', w: r.Tamat < ini ? r.Tamat : ini, href: 'klinik.html#lesen'})); } catch (e) {}
  rows_('Mohon').filter(r => r.Status === 'Menunggu').forEach(r => add({id: 'mohon|' + r.ID, k: 'mohon', sek: 'Gaji', jenis: r.Jenis === 'Claim' ? 'Claim' : r.Jenis, t: r.Nama + ' · ' + (r.Jenis === 'Claim' ? 'Claim medical' : r.Jenis) + ' RM ' + num_(r.Amaun).toFixed(2), d: [r.Sebab, r.Jenis === 'Advance' ? 'potong ' + r.Kali + ' bulan' : ''].filter(String).join(' · '), w: tkh_(r.Dibuat), bukti: !!r.Fail}));
  // OT bulan lepas sahaja: OT bulan ni masih bertambah.
  const b = blnTambah_(blnIni_(), -1), s = gajiSet_();
  if (!bln_(b).Status && Object.keys(kadar_(b)).length) otTunggu_(b, autoHR_(b, s)).forEach(r => add({id: 'mohon|' + r.id, k: 'mohon', sek: 'Gaji', jenis: 'OT', t: r.nama + ' · OT ' + r.amaun + ' jam', d: r.sebab, w: blnIni_() + '-01'}));
  try { gkPending_().forEach(add); } catch (e) {}
  try { orPending_().forEach(add); } catch (e) {}   // 43_Ortho
  try { ljPending_().forEach(add); } catch (e) {}   // 49_LetakJawatan
  return {hari: ini, list: L};
}

/** Putuskan satu. ok = true (terima / lulus / selesai) atau false (tolak; untuk rosak: tengah diurus). Selamat dihantar dua kali. */
function pendingPutus_(me, id, ok, nota) {
  perlu_(me.owner, 'Pending'); const p = String(id).split('|'), k = p[0], x = p.slice(1).join('|'); nota = String(nota || '').trim().slice(0, 200);
  if (k === 'drcuti') { drCutiPutus_(me, x, ok, nota); return true; }
  if (k === 'ortho') { orPutus_(me, x, ok, nota); return true; }
  if (k === 'letak') { ljPutus_(me, x, ok, nota); return true; }
  if (k === 'lesen') throw new Error('Kemas kini dalam Lesen & APC');
  if (k === 'gerak') { gerakPutus_(me, x, ok, nota); return true; }
  if (k === 'tukarrd') { tukarRDPutus_(me, x, ok, nota); return true; }
  if (k === 'gbalik') { if (ok) gerakBalik_(me, x); return true; }
  if (k === 'rsmerah') throw new Error('Ubah susunan dalam Roster › Kalendar');
  if (k === 'rsterbit') { if (ok) rosterTerbit_(me, x); return true; }
  if (k === 'mohon') { try { putus1_(x, ok); } catch (e) { if (!/Dah diputuskan/.test(e.message)) throw e; } basiG_(); return true; }
  const tab = {lewat: 'Hadir', cuti: 'Cuti', tukar: 'Tukar', rosak: 'Rosak', todo: 'Todo'}[k]; if (!tab) throw new Error('Jenis tak dikenali');
  kunci_(() => {
    const T = hr_(tab), r = T.d.find(z => k === 'lewat' ? tkh_(z.Tarikh) === p[1] && kecil_(z.Email) === p[2] : String(z.ID) === x && (k !== 'todo' || kecil_(z.Email) === me.email));
    if (!r) throw new Error('Rekod tak dijumpai'); const n = nota ? {'Catatan Dr': nota} : {}, nt = nota ? ' Nota Dr: ' + nota : '';
    if (k === 'todo') { if (!r.Siap) hrSet_(T, r._r, {Siap: kini_()}); return; }
    if (k === 'lewat') {
      if (r.Keputusan !== 'Menunggu') return; hrSet_(T, r._r, Object.assign({Keputusan: ok ? 'Terima' : 'Tolak'}, n));
      hrKabar_(kecil_(r.Email), ok ? '✓' : '!', ok ? 'Lewat datang diterima' : 'Lewat datang ditolak', tkh_(r.Tarikh) + ', lewat ' + r['Lewat minit'] + ' minit.' + nt);
    }
    if (k === 'cuti' && ok === 'luar') { if (r.Status !== 'Menunggu' || !/^MC/i.test(String(r.Jenis))) return; mcLuar_(me, r, nota); return; }   // 46_GajiAudit
    if (k === 'cuti') {
      if (r.Status !== 'Menunggu') return; hrSet_(T, r._r, Object.assign({Status: ok ? 'Lulus' : 'Tolak'}, n));
      hrKabar_(kecil_(r.Email), ok ? '✓' : '!', r.Jenis + ' ' + (ok ? 'diluluskan' : 'ditolak'), hariKe_(r.Mula, r.Tamat) + ' (' + r.Hari + ' hari).' + nt);
      if (ok && /^MC/i.test(String(r.Jenis))) try { mcPulangAL_(r); } catch (e) {}
      try { rsBasi_(); } catch (e) {}
    }
    if (k === 'rosak') {
      const st = ok ? 'Selesai' : 'Dalam tindakan'; if (r.Status === st || r.Status === 'Selesai') return; hrSet_(T, r._r, Object.assign({Status: st}, n));
      hrKabar_(kecil_(r.Email), ok ? '✓' : '•', 'Laporan rosak: ' + st, r.Perkara + (nota ? ' · ' + nota : ''));
    }
    if (k === 'tukar') {
      if (r.Status !== 'Menunggu Dr') return; if (ok) tukarOff_(r); hrSet_(T, r._r, {Status: ok ? 'Lulus' : 'Tolak'});
      if (!ok) [r.Dari, r.Dengan].forEach(e => hrKabar_(kecil_(e), '!', 'Tukar off day ditolak', r['Nama dari'] + ' dan ' + r['Nama dengan'] + '.' + nt));
    }
  });
  return true;
}

/** Sama macam applySwap_ dalam Staf HR: tukar susunan dua staf pada kedua-dua tarikh, kemudian tulis tab Agihan. */
function tukarOff_(r) {
  const A = kecil_(r.Dari), B = kecil_(r.Dengan), tk = [tkh_(r['Off dari']), tkh_(r['Off dengan'])], S = hr_('Staf').d.filter(z => z.Peranan === 'Staf' && /^(ya|yes|true)$/i.test(String(z.Aktif).trim())), M = hr_('Mingguan').d;
  if (!tk[0] || !tk[1] || ![A, B].every(e => S.some(z => kecil_(z.Email) === e))) throw new Error('Staf atau tarikh tak lengkap. Semak tab Tukar.');
  tk.forEach(t => {
    const T = hr_('Agihan'), ag = T.d.filter(z => tkh_(z.Tarikh) === t), q = t.split('-').map(Number), hari = HARI_[new Date(Date.UTC(q[0], q[1] - 1, q[2])).getUTCDay()], plan = {};
    (ag.length ? ag : M.filter(z => z.Hari === hari)).forEach(z => { plan[kecil_(z.Email)] = z; });
    const baris = S.map(z => { const e = kecil_(z.Email), g = plan[e] || {}; return {Tarikh: t, Email: e, Nama: z.Panggilan || z.Nama, Status: g.Status || 'RD', Duty: g.Duty || '', Seksyen: g.Seksyen || '', Rehat: g.Rehat || '', Oleh: 'Tukar off day'}; });
    const a = baris.find(z => z.Email === A), b = baris.find(z => z.Email === B); ['Status', 'Duty', 'Seksyen', 'Rehat'].forEach(k => { const v = a[k]; a[k] = b[k]; b[k] = v; });
    ag.slice().reverse().forEach(z => T.s.deleteRow(z._r)); baris.forEach(z => hrTambah_(T, z));
  });
  hrKabar_('ALL', '⇄', 'Roster berubah: ' + r['Nama dari'] + ' ⇄ ' + r['Nama dengan'], r['Nama dari'] + ' off ' + tk[1] + ', ' + r['Nama dengan'] + ' off ' + tk[0] + '. Diluluskan Dr.');
}

/** Gambar bukti (lewat, MC, rosak, resit) dibuka dalam app, jadi folder Drive kekal private. */
function pendingGambar_(me, id) {
  perlu_(me.owner, 'Pending'); const p = String(id).split('|'), x = p.slice(1).join('|'); if (p[0] === 'mohon') return gambar_(me, 'resit', x);
  const tab = {lewat: 'Hadir', cuti: 'Cuti', rosak: 'Rosak'}[p[0]]; if (!tab) throw new Error('Tiada gambar');
  const r = hr_(tab).d.find(z => p[0] === 'lewat' ? tkh_(z.Tarikh) === p[1] && kecil_(z.Email) === p[2] : String(z.ID) === x), f = r && String(r.Bukti || r.Gambar || '').match(/[-\w]{20,}/); if (!f) throw new Error('Tiada gambar');
  const b = DriveApp.getFileById(f[0]).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}

// PROSmile PUSAT — 12. Kalendar klinik. Satu kalendar untuk semua: tab Kalendar dalam Sheet Staf HR.
// Baris 1 (pergerakan staf) dibaca sendiri dari Cuti, Agihan dan Mingguan. Baris 2 (klinik & event) ditanda oleh owner.
// "Klinik tutup" dan "Cuti umum" terus dipakai oleh roster. "Klinik tutup" juga masuk kalendar cuti CS, jadi follow up langkau hari tu.
const KAL_JENIS = ['Klinik tutup', 'Cuti umum', 'Cuti umum wajib', 'Cuti sekolah', 'Perayaan', 'CDO', 'Mesyuarat', 'Event', 'Hari jadi'];
const kalHari_ = (t, n) => { const p = t.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); };

/** ym = 'yyyy-MM'. Hantar 6 minggu yang nampak dalam kalendar + acara 90 hari akan datang. */
function kalendar_(me, ym) {
  const ini = kini_().slice(0, 10); ym = /^\d{4}-\d{2}$/.test(ym) ? ym : ini.slice(0, 7);
  const c = CacheService.getScriptCache(), k = 'kal' + ym; let z = c.get(k);
  if (!z) {
    const p = ym.split('-').map(Number), dow = (new Date(Date.UTC(p[0], p[1] - 1, 1)).getUTCDay() + 6) % 7, mula = kalHari_(ym + '-01', -dow), tamat = kalHari_(mula, 41), a = akses_();
    const E = hr_('Kalendar').d.map(r => ({d: tkh_(r.Tarikh), j: String(r.Jenis || 'Event'), t: String(r.Tajuk || '')})).filter(x => x.d).sort((x, y) => x.d.localeCompare(y.d));
    const drc = rows_('DrCuti').filter(r => r.Status === 'Lulus'), cuti = hr_('Cuti').d.filter(r => /lulus/i.test(r.Status)), ag = hr_('Agihan').d, mg = hr_('Mingguan').d, G = {};
    const org = Object.keys(a).filter(e => a[e].aktif && ['staf', 'manager', 'dr'].indexOf(a[e].win) >= 0);
    for (let d = mula; d <= tamat; d = kalHari_(d, 1)) {
      const q = d.split('-').map(Number), hari = HARI_[new Date(Date.UTC(q[0], q[1] - 1, q[2])).getUTCDay()], g = {cuti: [], dr: [], kerja: [], off: []};
      const agD = ag.filter(r => tkh_(r.Tarikh) === d), src = agD.length ? agD : mg.filter(r => r.Hari === hari);   // sama macam roster: Agihan (tarikh khas) → Mingguan
      const cutiUmum = E.some(x => x.d === d && /^(Klinik tutup|Cuti umum)/.test(x.j));
      org.forEach(e => {
        const dc = drc.find(r => r.Email === e && r.Mula <= d && d <= r.Tamat);   // cuti Dr: pengganti dah setuju dan owner lulus
        if (dc) { g.cuti.push({n: a[e].nama, j: 'Cuti Dr' + (dc.Sesi ? ' (' + dc.Sesi + ')' : '')}); if (dc.GantiNama) g.dr.push({n: dc.GantiNama, j: 'Ganti ' + a[e].nama}); return; }
        const n = a[e].nama, l = cuti.find(r => kecil_(r.Email) === e && tkh_(r.Mula) <= d && d <= tkh_(r.Tamat)), r = src.find(x => kecil_(x.Email) === e);
        if (l) g.cuti.push({n: n, j: String(l.Jenis)});
        else if (r && r.Status === 'Kerja' && !(cutiUmum && !agD.length)) (a[e].win === 'dr' ? g.dr : g.kerja).push({n: n, j: String(r.Duty || '')});
        else if (r && r.Status) g.off.push(n);
      });
      if (g.cuti.length || g.dr.length || g.kerja.length || g.off.length) G[d] = g;
    }
    z = JSON.stringify({ym: ym, mula: mula, tamat: tamat, ev: E.filter(x => x.d >= mula && x.d <= tamat), depan: E.filter(x => x.d >= ini && x.d <= kalHari_(ini, 120)), gerak: G});
    if (z.length < 95000) c.put(k, z, 300);
  }
  return Object.assign(JSON.parse(z), {hari: ini, boleh: me.owner || me.win === 'manager', jenis: KAL_JENIS});
}
function kalBasi_() {
  const c = CacheService.getScriptCache(), p = kini_().slice(0, 7).split('-').map(Number), k = [];
  for (let i = -12; i <= 24; i++) k.push('kal' + new Date(Date.UTC(p[0], p[1] - 1 + i, 1)).toISOString().slice(0, 7));
  c.removeAll(k);
}
const kalSama_ = (r, o) => String(r.Jenis) === o.jenis && String(r.Tajuk) === o.tajuk && tkh_(r.Tarikh) >= o.mula && tkh_(r.Tarikh) <= o.tamat;
function kalBuang_(o) { const T = hr_('Kalendar'), l = T.d.filter(r => kalSama_(r, o)); l.map(r => r._r).sort((a, b) => b - a).forEach(r => T.s.deleteRow(r)); return l.length; }
function kalSemak_(o) {
  const t = /^\d{4}-\d{2}-\d{2}$/; o = {jenis: String(o.jenis || ''), tajuk: String(o.tajuk || '').trim().slice(0, 60), mula: String(o.mula || ''), tamat: String(o.tamat || o.mula || '')};
  if (KAL_JENIS.indexOf(o.jenis) < 0) throw new Error('Pilih jenis');
  if (!o.tajuk) o.tajuk = o.jenis;
  if (!t.test(o.mula) || !t.test(o.tamat)) throw new Error('Isi tarikh');
  if (o.tamat < o.mula) throw new Error('Tarikh tamat mesti sama atau selepas tarikh mula');
  if (o.tamat > kalHari_(o.mula, 61)) throw new Error('Paling panjang 62 hari sekali tanda');
  return o;
}
/** Tanda (atau ubah: lama = acara asal). kabar = true → keluar dalam Updates semua orang. */
function saveKalendar_(me, o, lama, kabar) {
  perlu_(me.owner || me.win === 'manager', 'Kalendar klinik'); o = kalSemak_(o);
  kunci_(() => {
    if (lama) kalBuang_(lama); kalBuang_(o);   // tekan dua kali pun tak berganda
    const T = hr_('Kalendar'), L = []; for (let d = o.mula; d <= o.tamat; d = kalHari_(d, 1)) L.push(T.h.map(k => hrTeks_({Tarikh: d, Jenis: o.jenis, Tajuk: o.tajuk}[k])));
    T.s.getRange(T.s.getLastRow() + 1, 1, L.length, T.h.length).setValues(L);
    if (o.jenis === 'Klinik tutup' || lama && lama.jenis === 'Klinik tutup') kalCS_();
    if (kabar) hrKabar_('ALL', '▦', o.jenis === o.tajuk ? o.tajuk : o.jenis + ': ' + o.tajuk, hariKe_(o.mula, o.tamat));
  });
  kalBasi_(); try { rsBasi_(); } catch (e) {} return kalendar_(me, o.mula.slice(0, 7));
}
function padamKalendar_(me, o) {
  perlu_(me.owner || me.win === 'manager', 'Kalendar klinik');
  kunci_(() => { kalBuang_(o); if (o.jenis === 'Klinik tutup') kalCS_(); });
  kalBasi_(); try { rsBasi_(); } catch (e) {} return kalendar_(me, o.mula.slice(0, 7));
}
/** Salin "Klinik tutup" ke CS › Settings › Kalendar cuti. Tarikh yang ditambah sendiri di CS tak disentuh. */
function kalCS_() {
  const s = buku_(MODUL.cs.id).getSheetByName('Config'); if (!s) return;
  const v = s.getDataRange().getValues(), i = v.findIndex(r => r[0] === 'closures'); let l = [];
  if (i >= 0) try { l = JSON.parse(v[i][1]) || []; } catch (e) {}
  l = l.filter(x => !x.kal); const ada = {}; l.forEach(x => { ada[x.date] = 1; });
  hr_('Kalendar').d.filter(r => r.Jenis === 'Klinik tutup' && tkh_(r.Tarikh) >= kini_().slice(0, 10)).forEach(r => { const d = tkh_(r.Tarikh); if (!ada[d]) { ada[d] = 1; l.push({date: d, label: String(r.Tajuk), kal: 1}); } });
  const j = JSON.stringify(l.sort((a, b) => a.date.localeCompare(b.date)));
  if (i >= 0) s.getRange(i + 1, 2).setValue(j); else s.appendRow(['closures', j]);
}
/** Dropdown "Jenis" dalam tab Kalendar asalnya tiada Cuti sekolah / Perayaan / Event, jadi Sheet menolak. Dipanggil oleh setup, selamat diulang. */
function kalJenis_() {
  const T = hr_('Kalendar'), c = T.h.indexOf('Jenis') + 1; if (!c) return;
  T.s.getRange(2, c, Math.max(T.s.getMaxRows() - 1, 1), 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(KAL_JENIS.concat('Lain-lain'), true).setAllowInvalid(false).build());
  T.d.filter(r => r.Tarikh && !r.Jenis && !r.Tajuk).map(r => r._r).sort((a, b) => b - a).forEach(r => T.s.deleteRow(r));   // row separuh siap (tarikh sahaja)
  SpreadsheetApp.flush();
}
/** Cuti sekolah Pahang 2027 (KPM, Kumpulan B). Dipanggil oleh setup, sekali sahaja. Boleh diubah dalam app. */
/** Cuti umum Pahang (jadual JPM 2027). Owner boleh ubah atau padam dalam Kalendar klinik. Cuti umum tak bermaksud klinik tutup. */
function kalPH_() {
  const T = hr_('Kalendar'); if (!T.h.length) return;   // tarikh yang dah ada tak ditambah dua kali
  const P = [['2026-12-25', 'Hari Krismas'], ['2027-01-01', 'Tahun Baharu'], ['2027-02-06', 'Tahun Baharu Cina'], ['2027-02-07', 'Tahun Baharu Cina hari kedua'], ['2027-02-08', 'Cuti ganti Tahun Baharu Cina'],
    ['2027-02-24', 'Nuzul Al-Quran'], ['2027-03-10', 'Hari Raya Aidilfitri'], ['2027-03-11', 'Hari Raya Aidilfitri hari kedua'], ['2027-05-01', 'Hari Pekerja'], ['2027-05-17', 'Hari Raya Aidiladha'],
    ['2027-05-20', 'Hari Wesak'], ['2027-05-22', 'Hari Hol Pahang'], ['2027-06-06', 'Awal Muharam'], ['2027-06-07', 'Hari Keputeraan Agong'], ['2027-06-08', 'Cuti ganti Awal Muharam'],
    ['2027-07-30', 'Hari Keputeraan Sultan Pahang'], ['2027-08-15', 'Maulidur Rasul'], ['2027-08-16', 'Cuti ganti Maulidur Rasul'], ['2027-08-31', 'Hari Kebangsaan'], ['2027-09-16', 'Hari Malaysia'],
    ['2027-10-28', 'Deepavali'], ['2027-12-25', 'Hari Krismas']];
  const ada = {}; T.d.forEach(r => { ada[tkh_(r.Tarikh) + '|' + r.Jenis] = 1; });
  const L = P.filter(x => !ada[x[0] + '|Cuti umum']).map(x => T.h.map(k => hrTeks_({Tarikh: x[0], Jenis: 'Cuti umum', Tajuk: x[1]}[k])));
  PropertiesService.getScriptProperties().setProperty('kalPH', '2027');
  if (!L.length) return; T.s.getRange(T.s.getLastRow() + 1, 1, L.length, T.h.length).setValues(L); SpreadsheetApp.flush(); try { kalBasi_(); rsBasi_(); } catch (e) {}
}
/** Cuti sekolah akhir tahun 2026, Kumpulan B (Pahang): 5–31 Dis 2026 (KPM Surat Siaran Bil. 3/2025). Diisi sekali (ScriptProperty kalSH26). */
function kalSH26_() {
  const P = PropertiesService.getScriptProperties(); if (P.getProperty('kalSH26') === '1') return;
  const T = hr_('Kalendar'); if (!T.h.length) return;
  const ada = {}; T.d.forEach(r => { if (r.Jenis === 'Cuti sekolah') ada[tkh_(r.Tarikh)] = 1; });
  const L = []; for (let d = '2026-12-05'; d <= '2026-12-31'; d = kalHari_(d, 1)) if (!ada[d]) L.push(T.h.map(k => hrTeks_({Tarikh: d, Jenis: 'Cuti sekolah', Tajuk: 'Cuti akhir tahun 2026'}[k])));
  if (L.length) { T.s.getRange(T.s.getLastRow() + 1, 1, L.length, T.h.length).setValues(L); SpreadsheetApp.flush(); }
  P.setProperty('kalSH26', '1'); try { kalBasi_(); rsBasi_(); } catch (e) {}
}
function kalSekolah_() {
  const T = hr_('Kalendar'); if (!T.h.length || T.d.some(r => r.Jenis === 'Cuti sekolah')) return;
  const L = []; [['2027-03-06', '2027-03-14', 'Cuti penggal 1'], ['2027-05-22', '2027-06-06', 'Cuti pertengahan tahun'], ['2027-08-28', '2027-09-05', 'Cuti penggal 2'], ['2027-12-04', '2027-12-31', 'Cuti akhir tahun']]
    .forEach(x => { for (let d = x[0]; d <= x[1]; d = kalHari_(d, 1)) L.push(T.h.map(k => hrTeks_({Tarikh: d, Jenis: 'Cuti sekolah', Tajuk: x[2]}[k]))); });
  T.s.getRange(T.s.getLastRow() + 1, 1, L.length, T.h.length).setValues(L);
  SpreadsheetApp.flush();
}

// PROSmile PUSAT — 13. Tukar email login seorang employee. Owner taip sekali, semua Sheet modul bertukar.
// Cell yang SAMA TEPAT dengan email lama sahaja ditukar, dalam semua tab. Jadi roster, cuti, gaji, stock dan log lama ikut orang yang sama.
function tukarEmail_(me, lama, baru) {
  perlu_(me.owner, 'Employee'); lama = kecil_(lama); baru = kecil_(baru);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(baru)) throw new Error('Email tak betul: ' + baru);
  if (lama === baru) throw new Error('Email sama. Tiada apa yang berubah.');
  kunci_(() => {
    const a = akses_(true), o = a[lama];
    if (!o) throw new Error('Employee tak dijumpai: ' + lama);
    if (o.win === 'owner' || o.win === 'pc') throw new Error('Akaun ' + o.nama + ' dikunci. Ubah dalam Sheet Staf HR.');
    if (a[baru]) throw new Error('Email ni dah dipakai oleh ' + a[baru].nama);
    // Semak semua dulu, baru tulis
    const M = Object.keys(MODUL).filter(m => MODUL[m].id), dua = M.filter(m => { const l = bacaModul_(m).list; return l.some(x => x.email === lama) && l.some(x => x.email === baru); });
    if (dua.length) throw new Error('Email baru dah ada dalam Sheet ' + dua.map(m => MODUL[m].nama).join(', ') + '. Padam row email baru tu dulu.');
    try {
      rows_('Sesi').filter(x => x.Email === lama).reverse().forEach(x => tab_('Sesi').deleteRow(x._r));   // email lama terus tak boleh guna app
      // Staf HR paling akhir: kalau terputus di tengah, tekan Tukar sekali lagi dan ia sambung
      M.filter(m => m !== 'staf').concat('PUSAT', 'staf').forEach(m => {
        const s = m === 'PUSAT' ? SpreadsheetApp.getActive() || buku_(PropertiesService.getScriptProperties().getProperty('SHEET')) : buku_(MODUL[m].id);
        try { s.createTextFinder(lama).matchEntireCell(true).matchCase(false).replaceAllWith(baru); SpreadsheetApp.flush(); }
        catch (e) { throw new Error('Terhenti di Sheet ' + (m === 'PUSAT' ? 'PROSmile Central' : MODUL[m].nama) + '. Tekan Tukar sekali lagi. (' + e.message + ')'); }
      });
      add_('LogAkses', {Masa: kini_(), Oleh: me.nama, Siapa: o.nama, Perubahan: 'email ' + lama + ' → ' + baru});
    } finally { CacheService.getScriptCache().remove('akses'); }
  });
  kalBasi_(); return listEmployee_(me);
}

// PROSmile PUSAT — 14. Ledger: Sheet sendiri ("PROSmile Ledger"), akses, setting dan alat kongsi.
// Sheet dicipta sendiri oleh setup dalam Claude › Ledger. Baris 1 setiap tab = tajuk, jangan tukar.
const LTAB = {
  Akses:      ['Email', 'Nama', 'Peranan', 'Aktif'],
  Hari:       ['Tarikh', 'Status', 'Oleh', 'Masa', 'Lewat', 'Nota', 'Bil', 'Jumlah'],
  Bayaran:    ['ID', 'Tarikh', 'Masa', 'Invois', 'Pesakit', 'Mode', 'Jenis', 'Jumlah', 'BuktiID', 'CdmID', 'PanelID'],   // dari report Kumodent
  Bukti:      ['ID', 'Fail', 'Tarikh', 'Oleh', 'Masa', 'Lewat', 'Cap'],
  Cdm:        ['ID', 'Tarikh', 'Jumlah', 'Cash', 'Nota', 'Fail', 'Oleh', 'Masa', 'Akaun'],
  PanelBayar: ['ID', 'Panel', 'Tarikh', 'Jumlah', 'Claim', 'Rujukan', 'Nota', 'Fail', 'Oleh', 'Masa', 'Akaun'],
  Rekod:      ['ID', 'Arah', 'Tarikh', 'Perkara', 'Penerima', 'Kategori', 'Akaun', 'Cara', 'Jumlah', 'Fail', 'BilID', 'Bulan', 'Nota', 'Email', 'Oleh', 'Masa'],
  Bil:        ['ID', 'Nama', 'Penerima', 'Kategori', 'Akaun', 'Amaun', 'Hari', 'Mula', 'Aktif'],
  Claim:      ['Kunci', 'RekodID'],   // claim owner yang dah dibayar balik
  Resit:      ['ID', 'Kunci', 'OrderSN', 'Kedai', 'Tarikh', 'Asal', 'Jumlah', 'Fail', 'Masa'],
  Statement:  ['ID', 'Akaun', 'Tarikh', 'Butiran', 'Arah', 'Jumlah', 'Padan', 'Masa'],
  Mode:       ['Mode', 'Jenis', 'Akaun'],
  Set:        ['Kunci', 'Nilai', 'Nota'],
  Log:        ['Masa', 'Oleh', 'Perkara']
};
// Setting asal. Semua boleh diubah dalam app: Ledger › Setting.
const LD_SET = {
  AKAUN:      ['8065=Klinik, 0244=Lab', 'Akaun bank. Akaun pertama dipakai untuk jualan harian'],
  MULA:       ['', 'Tarikh mula Tutup Hari. Kosong = hari pertama report di-upload'],
  OT_JAM:     [12, 'Kalau tanda OT, mesti tutup sebelum jam ni esoknya (12 = tengah hari)'],
  PANEL_HARI: [10, 'Panel patut bayar sebelum haribulan ni, bulan berikutnya'],
  CAJ_KAD:    [3, 'Caj kad dan e-wallet paling tinggi (%) bila padankan dengan statement'],
  LAMBAT:     [7, 'Selepas berapa hari rekod yang tiada dalam statement ditanda merah'],
  DR_TOLAK:   ['Dr Asyraf', 'Payslip Dr yang tidak dikira sebagai duit keluar (ambil director fee)'],
  KATEGORI:   ['Sewa, Elektrik & air, Internet & telefon, Bahan klinik, Lab luar, Marketing, Penyelenggaraan, Lesen & insurans, Cukai, Caj bank, Director fee, Lain-lain', 'Pilihan kategori duit keluar']
};
const LD_JENIS = ['bukti', 'cash', 'kad', 'ewallet', 'panel'];
const LD_SULIT = /director fee|dividen/i;   // kategori ni owner sahaja yang nampak

let idLd_ = '';
const ldId_ = () => idLd_ = idLd_ || PropertiesService.getScriptProperties().getProperty('LEDGER') || '';
function ldT_(n) { const id = ldId_(); if (!id) throw new Error('Ledger belum dipasang. Run setup dalam PROSmile Central.'); return buku_(id).getSheetByName(n); }
function ldR_(n) {   // tab → [{kolum: teks, _r: nombor row}]
  const v = ldT_(n).getDataRange().getValues(); v.shift();
  return v.map((r, i) => { const o = {_r: i + 2}; LTAB[n].forEach((k, j) => { o[k] = r[j] === undefined || r[j] === null ? '' : String(r[j]); }); return o; }).filter(o => o[LTAB[n][0]] !== '');
}
function ldAdd_(n, L) {
  if (!Array.isArray(L)) L = [L]; if (!L.length) return; const s = ldT_(n), h = LTAB[n];
  const r = s.getLastRow() + 1; if (r + L.length > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), L.length + 500);
  s.getRange(r, 1, L.length, h.length).setNumberFormat('@').setValues(L.map(o => h.map(k => teks_(o[k]))));
}
function ldSet_(n, r, o) { const s = ldT_(n), h = LTAB[n]; Object.keys(o).forEach(k => s.getRange(r, h.indexOf(k) + 1).setNumberFormat('@').setValue(teks_(o[k]))); }
function ldBuang_(n, L) { const s = ldT_(n); L.map(x => x._r).sort((a, b) => b - a).forEach(r => s.deleteRow(r)); }
const ldLog_ = (me, t) => ldAdd_('Log', {Masa: kini_(), Oleh: me.nama, Perkara: t});
const ldBasi_ = () => CacheService.getScriptCache().remove('notiL');
const ldJum_ = (L, k) => r2_(L.reduce((a, x) => a + num_(x[k || 'Jumlah']), 0));
const ldTkh_ = t => { t = String(t || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Error('Tarikh tak betul'); return t; };
const ldBeza_ = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);   // b − a, dalam hari

// ---------- Siapa boleh buat apa ----------
// Kaunter: Tutup Hari dan Panel · Manager: tambah Bil & duit keluar · Owner: semua
const ldBoleh_ = (me, t) => ({Owner: 3, Manager: 2, Kaunter: 1}[me.ld] || 0) >= t;
const ldPerlu_ = (me, t) => perlu_(ldBoleh_(me, t || 1), 'Ledger');

// ---------- Setting ----------
let ldS_ = null;
function ldSetan_() {
  if (ldS_) return ldS_; const o = {}; Object.keys(LD_SET).forEach(k => { o[k] = LD_SET[k][0]; });
  ldR_('Set').forEach(r => { if (r.Kunci in LD_SET) o[r.Kunci] = typeof LD_SET[r.Kunci][0] === 'number' ? num_(r.Nilai) : r.Nilai; });
  o.akaun = o.AKAUN.split(',').map(x => x.split('=').map(y => y.trim())).filter(x => x[0]).map(x => ({k: x[0], n: x[1] || x[0]}));
  o.kategori = o.KATEGORI.split(',').map(x => x.trim()).filter(Boolean); return ldS_ = o;
}
const ldUtama_ = () => ldSetan_().akaun[0].k;
function ldAkaun_(a) { if (!ldSetan_().akaun.some(x => x.k === a)) throw new Error('Pilih akaun'); return a; }
function ledgerSetting_(me) {
  ldPerlu_(me, 3); const s = ldSetan_();
  return {set: Object.keys(LD_SET).map(k => ({k: k, v: s[k], n: LD_SET[k][1], t: typeof LD_SET[k][0]})), mode: ldR_('Mode').map(r => ({m: r.Mode, j: r.Jenis, a: r.Akaun})), akaun: s.akaun, log: ldR_('Log').slice(-40).reverse().map(r => ({w: r.Masa, o: r.Oleh, t: r.Perkara})), url: 'https://docs.google.com/spreadsheets/d/' + ldId_() + '/edit'};
}
function saveLedgerSet_(me, o, mode) {
  ldPerlu_(me, 3);
  kunci_(() => {
    const R = ldR_('Set');
    Object.keys(o || {}).filter(k => k in LD_SET).forEach(k => {
      const nom = typeof LD_SET[k][0] === 'number', v = nom ? num_(o[k]) : String(o[k]).trim();
      if (nom && (String(o[k]).trim() === '' || v < 0)) throw new Error('Isi nombor: ' + LD_SET[k][1]);
      if (k === 'MULA' && v) ldTkh_(v); if (k === 'AKAUN' && !/^\s*\w+\s*=/.test(v)) throw new Error('Akaun: tulis macam 8065=Klinik, 0244=Lab');
      const r = R.find(x => x.Kunci === k); if (r) ldSet_('Set', r._r, {Nilai: v}); else ldAdd_('Set', {Kunci: k, Nilai: v, Nota: LD_SET[k][1]});
    });
    ldS_ = null; const M = ldR_('Mode'), B = (mode || []).length ? ldR_('Bayaran') : [];
    (mode || []).forEach(x => {
      const r = M.find(y => y.Mode === x.m); if (!r || (r.Jenis === x.j && r.Akaun === x.a)) return; if (LD_JENIS.indexOf(x.j) < 0) throw new Error('Jenis tak betul'); ldAkaun_(x.a);
      ldSet_('Mode', r._r, {Jenis: x.j, Akaun: x.a});
      if (r.Jenis !== x.j) B.filter(b => b.Mode === x.m && !b.BuktiID && !b.CdmID && !b.PanelID).forEach(b => ldSet_('Bayaran', b._r, {Jenis: x.j}));   // bayaran yang belum disentuh ikut jenis baru
    });
    ldLog_(me, 'ubah Setting');
  });
  ldBasi_(); return ledgerSetting_(me);
}

// ---------- Fail bukti: Claude › Ledger › Tahun › Bulan › Kategori (senang untuk accountant) ----------
const LD_BLN = ['01 Jan', '02 Feb', '03 Mac', '04 Apr', '05 Mei', '06 Jun', '07 Jul', '08 Ogos', '09 Sep', '10 Okt', '11 Nov', '12 Dis'];
function ldSimpan_(url, tarikh, kat, nama) {
  const m = String(url || '').match(/^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,([A-Za-z0-9+\/=]+)$/); if (!m) throw new Error('Guna gambar atau PDF sahaja'); if (m[2].length > 14e6) throw new Error('Fail terlalu besar. Had 10 MB.');
  let f = folder_('Ledger'); [tarikh.slice(0, 4), LD_BLN[Number(tarikh.slice(5, 7)) - 1], kat].forEach(n => { const a = f.getFoldersByName(n); f = a.hasNext() ? a.next() : f.createFolder(n); });
  return f.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], String(nama).replace(/[\/\\:*?"<>|]/g, '-').slice(0, 90) + (m[1] === 'application/pdf' ? '.pdf' : ''))).getId();
}
/** Tengok bukti dalam app. Folder Drive kekal private. */
function ledgerFail_(me, tab, id) {
  ldPerlu_(me, {Bukti: 1, Cdm: 1, PanelBayar: 1, Rekod: 2, Resit: 3}[tab] || 9);
  const r = ldR_(tab).find(x => x.ID === id); if (!r || !r.Fail || (tab === 'Rekod' && LD_SULIT.test(r.Kategori) && !ldBoleh_(me, 3))) throw new Error('Tiada fail');
  const b = DriveApp.getFileById(r.Fail).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}

// ---------- Dipanggil oleh setup ----------
function ldSetup_() {
  const p = PropertiesService.getScriptProperties(); let id = p.getProperty('LEDGER'), ss;
  if (id) ss = SpreadsheetApp.openById(id);
  else { ss = SpreadsheetApp.create('PROSmile Ledger'); id = ss.getId(); DriveApp.getFileById(id).moveTo(folder_('Ledger')); p.setProperty('LEDGER', id); }
  idLd_ = id; BUKU_[id] = ss;
  Object.keys(LTAB).forEach(n => { const s = ss.getSheetByName(n) || ss.insertSheet(n), h = LTAB[n]; s.getRange(1, 1, s.getMaxRows(), h.length).setNumberFormat('@'); s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold'); s.setFrozenRows(1); });
  ['Sheet1', 'Helaian1'].forEach(n => { const s = ss.getSheetByName(n); if (s && !s.getLastRow()) ss.deleteSheet(s); });
  const ada = ldR_('Set').map(r => r.Kunci); ldAdd_('Set', Object.keys(LD_SET).filter(k => ada.indexOf(k) < 0).map(k => ({Kunci: k, Nilai: LD_SET[k][0], Nota: LD_SET[k][1]})));
  const md = ldR_('Mode').map(r => r.Mode); ldAdd_('Mode', [['QR PAY', 'bukti'], ['Cash', 'cash'], ['Debit Card', 'kad'], ['SHOPEE PAY', 'ewallet'], ['EMAS PANEL', 'panel']].filter(x => md.indexOf(x[0]) < 0).map(x => ({Mode: x[0], Jenis: x[1], Akaun: '8065'})));
  SpreadsheetApp.flush();
}

// PROSmile PUSAT — 15. Tutup Hari (kaunter): report Kumodent → bukti QR → resit CDM → tutup.
// IC dan nombor telefon pesakit dibuang dalam browser, tak pernah sampai ke sini.
const ldTeka_ = m => /panel|insur|gl\b/i.test(m) ? 'panel' : /shopee|grab|touch|tng|boost|atome|wallet|later/i.test(m) ? 'ewallet' : /qr|transfer|duitnow|online|bank/i.test(m) ? 'bukti' : /card|kad|visa|master|debit|credit|kredit/i.test(m) ? 'kad' : /cash|tunai/i.test(m) ? 'cash' : 'bukti';

/** Hari yang patut ditutup tapi belum (tak termasuk hari ni). Hari "Klinik tutup" dalam kalendar dilangkau. */
function ldBelumTutup_(H) {
  const m = ldSetan_().MULA; if (!m) return []; const ini = kini_().slice(0, 10), T = {}, L = []; H.forEach(r => { T[r.Tarikh] = r.Status; });
  hr_('Kalendar').d.filter(r => r.Jenis === 'Klinik tutup').forEach(r => { const d = tkh_(r.Tarikh); T[d] = T[d] || 'Tutup'; });
  for (let d = m; d < ini && L.length < 60; d = kalHari_(d, 1)) if (T[d] !== 'Tutup') L.push({d: d, ot: T[d] === 'OT' && d === kalHari_(ini, -1) && Number(kini_().slice(11, 13)) < ldSetan_().OT_JAM});
  return L;
}
const ldBentuk_ = r => ({id: r.ID, w: r.Masa, inv: r.Invois, n: r.Pesakit, m: r.Mode, j: r.Jenis, rm: num_(r.Jumlah), b: r.BuktiID.indexOf('x:') === 0 ? '' : r.BuktiID, x: r.BuktiID.indexOf('x:') === 0 ? r.BuktiID.slice(2) : '', c: r.CdmID});

function ledgerHari_(me, t) {
  ldPerlu_(me); const ini = kini_().slice(0, 10), H = ldR_('Hari'), S = ldSetan_(), bl = ldBelumTutup_(H); t = t ? ldTkh_(t) : ini; if (t > ini) t = ini;
  const A = ldR_('Bayaran'), B = A.filter(r => r.Tarikh === t), h = H.find(r => r.Tarikh === t), cash = {}; A.filter(r => r.Jenis === 'cash' && !r.CdmID && r.Tarikh <= t).forEach(r => { cash[r.Tarikh] = r2_((cash[r.Tarikh] || 0) + num_(r.Jumlah)); });
  const guna = {}; A.forEach(r => { if (r.BuktiID) guna[r.BuktiID] = 1; }); const cid = {}; B.forEach(r => { if (r.CdmID) cid[r.CdmID] = 1; });
  const jalur = []; for (let i = 6; i >= 0; i--) { const d = kalHari_(ini, -i), r = H.find(x => x.Tarikh === d); jalur.push({d: d, s: r ? r.Status : '', l: r ? r.Lewat : '', b: bl.some(x => x.d === d)}); }
  return {ini: ini, tarikh: t, jam: kini_().slice(11, 16), had: S.OT_JAM, status: h ? h.Status : '', oleh: h ? h.Oleh : '', masa: h ? h.Masa : '', lewat: h ? h.Lewat : '', nota: h ? h.Nota : '', report: B.length > 0 || !!(h && h.Bil === '0'),
    bayar: B.map(ldBentuk_).sort((a, b) => b.w.localeCompare(a.w)), lepas: ldR_('Bukti').filter(r => !guna[r.ID] && r.Tarikh === t).map(r => ({id: r.ID, w: r.Masa, o: r.Oleh})),
    cash: Object.keys(cash).sort().map(d => ({d: d, rm: cash[d]})), cdm: ldR_('Cdm').filter(r => cid[r.ID] || r.Tarikh === t).map(r => ({id: r.ID, d: r.Tarikh, rm: num_(r.Jumlah), cash: num_(r.Cash), nota: r.Nota})),
    belum: bl, jalur: jalur, panelLewat: ldPanelLewat_(A).n, boleh: ldBoleh_(me, 2), akaun: S.akaun[0]};
}
/** hari = {'2026-11-28': [{w, inv, n, m, rm}]}. Upload sekali lagi pun selamat: bukti yang dah dipadan kekal. */
function ledgerCsv_(me, hari) {
  ldPerlu_(me); const T = Object.keys(hari || {}).sort(), ini = kini_().slice(0, 10); if (!T.length) throw new Error('Tiada bayaran dalam fail');
  if (T.length > 45) throw new Error('Fail ni ada lebih 45 hari. Export hari ni sahaja.');
  T.forEach(t => { ldTkh_(t); if (t > ini) throw new Error('Ada tarikh yang belum sampai: ' + t); });
  let baru = 0;
  kunci_(() => {
    const H = ldR_('Hari'), M = {}; ldR_('Mode').forEach(r => { M[r.Mode.toLowerCase()] = r.Jenis; });
    T.forEach(t => { const h = H.find(r => r.Tarikh === t); if (h && h.Status === 'Tutup') throw new Error(hariKe_(t, t) + ' dah ditutup. Minta Manager atau owner buka semula dulu.'); });
    const mb = []; let A = ldR_('Bayaran'); const tambah = [], buang = [];
    T.forEach(t => {
      const lama = {}, ke = {}; A.filter(r => r.Tarikh === t).forEach(r => { lama[r.ID] = r; });
      hari[t].forEach(x => {
        const m = String(x.m || 'Tiada mode').trim().slice(0, 40), j = M[m.toLowerCase()] || (mb.push({Mode: m, Jenis: ldTeka_(m), Akaun: ldUtama_()}), M[m.toLowerCase()] = ldTeka_(m)), inv = String(x.inv || '').slice(0, 30), v = r2_(num_(x.rm)); if (!v) return;
        const p = [t, inv || String(x.n || '').slice(0, 20), m, String(x.w || '').slice(0, 5)].join('|'); ke[p] = (ke[p] || 0) + 1; const id = p + '|' + ke[p], o = lama[id];
        if (o) { delete lama[id]; if (num_(o.Jumlah) !== v) ldSet_('Bayaran', o._r, {Jumlah: v}); if (!o.BuktiID && !o.CdmID && !o.PanelID && o.Jenis !== j) ldSet_('Bayaran', o._r, {Jenis: j}); }
        else { tambah.push({ID: id, Tarikh: t, Masa: String(x.w || '').slice(0, 5), Invois: inv, Pesakit: String(x.n || '').trim().slice(0, 80), Mode: m, Jenis: j, Jumlah: v}); baru++; }
      });
      Object.keys(lama).forEach(id => { const r = lama[id]; if (r.CdmID || r.PanelID) throw new Error('Invois ' + (r.Invois || r.Pesakit) + ' dah direkod sebagai ' + (r.CdmID ? 'bank-in' : 'dibayar panel') + ' tapi tiada dalam report baru. Beritahu owner.'); buang.push(r); });   // invois yang dah dibatalkan dalam Kumodent
    });
    if (mb.length) ldAdd_('Mode', mb.filter((x, i, a) => a.findIndex(y => y.Mode === x.Mode) === i)); if (buang.length) ldBuang_('Bayaran', buang); ldAdd_('Bayaran', tambah);
    if (!ldSetan_().MULA) { const r = ldR_('Set').find(x => x.Kunci === 'MULA'); ldSet_('Set', r._r, {Nilai: ini}); ldS_ = null; }
  });
  ldBasi_(); return Object.assign(ledgerHari_(me, T[T.length - 1]), {baru: baru, hari: T});
}
const ldBayar_ = id => { const r = ldR_('Bayaran').find(x => x.ID === id); if (!r) throw new Error('Bayaran tak dijumpai. Upload report semula.'); return r; };
const ldTerbuka_ = t => { const h = ldR_('Hari').find(r => r.Tarikh === t); if (h && h.Status === 'Tutup') throw new Error('Hari ni dah ditutup. Minta Manager atau owner buka semula.'); };

/** Upload satu bukti. ids = bayaran yang dibayar oleh bukti ni (kosong = pilih kemudian). */
function ledgerBukti_(me, t, foto, ids) {
  ldPerlu_(me); ldTkh_(t); ldTerbuka_(t); ids = ids || []; const cap = hash_(foto).slice(0, 20), sama = ldR_('Bukti').find(r => r.Cap === cap); if (sama) throw new Error('Gambar ni dah di-upload pada ' + sama.Masa + ' oleh ' + sama.Oleh); const id = id_('B'), fail = ldSimpan_(foto, t, 'Bukti QR', t + ' ' + kini_().slice(11).replace(':', '') + ' ' + id);
  kunci_(() => { ldAdd_('Bukti', {ID: id, Fail: fail, Tarikh: t, Oleh: me.nama, Masa: kini_(), Lewat: t < kini_().slice(0, 10) ? 'Ya' : '', Cap: cap}); ldPadanB_(id, ids); });
  return ledgerHari_(me, t);
}
function ldPadanB_(id, ids) { ids.forEach(b => { const r = ldBayar_(b); if (r.Jenis !== 'bukti') throw new Error('Bayaran ni tak perlu bukti'); if (r.BuktiID && r.BuktiID.indexOf('x:') !== 0) throw new Error(r.Pesakit + ' dah ada bukti'); ldSet_('Bayaran', r._r, {BuktiID: id}); }); }
function ledgerPadanBukti_(me, t, id, ids) {
  ldPerlu_(me); ldTerbuka_(t); kunci_(() => { if (!ldR_('Bukti').some(r => r.ID === id)) throw new Error('Bukti tak dijumpai'); ldPadanB_(id, ids || []); });
  return ledgerHari_(me, t);
}
/** Salah padan → lepaskan semula. Atau rekod sebab bila memang tiada bukti (owner nampak). */
function ledgerLepas_(me, t, bayaran, sebab) {
  ldPerlu_(me); ldTerbuka_(t); sebab = String(sebab || '').trim().slice(0, 80);
  kunci_(() => { const r = ldBayar_(bayaran); ldSet_('Bayaran', r._r, {BuktiID: sebab ? 'x:' + sebab : ''}); if (sebab) ldLog_(me, 'tiada bukti ' + r.Invois + ' ' + r.Pesakit + ': ' + sebab); });
  return ledgerHari_(me, t);
}
function ledgerBuangBukti_(me, t, id) {
  ldPerlu_(me); ldTerbuka_(t);
  kunci_(() => { const r = ldR_('Bukti').find(x => x.ID === id); if (!r) return; if (ldR_('Bayaran').some(x => x.BuktiID === id)) throw new Error('Bukti ni dah dipadan. Lepaskan dulu.'); ldBuang_('Bukti', [r]); try { DriveApp.getFileById(r.Fail).setTrashed(true); } catch (e) {} });
  return ledgerHari_(me, t);
}
/** Cash → CDM. hari = tarikh cash yang dibank-in sekali. Jumlah tak sama perlu nota (contoh CDM tak terima RM5). */
function ledgerCdm_(me, t, o) {
  ldPerlu_(me); ldTkh_(t); const v = r2_(num_(o.jumlah)), H = (o.hari || []).map(ldTkh_), d = ldTkh_(o.tarikh || t); if (!(v > 0)) throw new Error('Isi jumlah dalam resit CDM'); if (!H.length) throw new Error('Pilih cash hari mana'); if (!o.foto) throw new Error('Upload resit CDM dulu'); if (d > kini_().slice(0, 10)) throw new Error('Tarikh resit belum sampai');
  const pilih = () => ldR_('Bayaran').filter(r => r.Jenis === 'cash' && !r.CdmID && H.indexOf(r.Tarikh) >= 0), c = ldJum_(pilih()), nota = String(o.nota || '').trim().slice(0, 100);
  if (!c) throw new Error('Cash tu dah dibank-in'); if (c !== v && !nota) throw new Error('Cash RM ' + c.toFixed(2) + ', resit RM ' + v.toFixed(2) + '. Tulis sebab beza.');
  const id = id_('C'), fail = ldSimpan_(o.foto, d, 'Resit CDM', d + ' RM' + v + ' ' + id);
  kunci_(() => { const L = pilih(); if (ldJum_(L) !== c) throw new Error('Data berubah. Cuba sekali lagi.'); ldAdd_('Cdm', {ID: id, Tarikh: d, Jumlah: v, Cash: c, Nota: nota, Fail: fail, Oleh: me.nama, Masa: kini_(), Akaun: ldUtama_()}); L.forEach(r => ldSet_('Bayaran', r._r, {CdmID: id})); });
  ldBasi_(); return ledgerHari_(me, t);
}
function ledgerCdmBatal_(me, t, id) {
  ldPerlu_(me); kunci_(() => { const r = ldR_('Cdm').find(x => x.ID === id); if (!r) return; if (ldPadanan_()['c|' + id]) throw new Error('Dah dipadan dengan statement'); if (r.Masa.slice(0, 10) !== kini_().slice(0, 10) && !ldBoleh_(me, 2)) throw new Error('Minta Manager atau owner batalkan'); ldR_('Bayaran').filter(x => x.CdmID === id).forEach(x => ldSet_('Bayaran', x._r, {CdmID: ''})); ldBuang_('Cdm', [r]); ldLog_(me, 'batal resit CDM ' + r.Tarikh + ' RM ' + r.Jumlah); });
  ldBasi_(); return ledgerHari_(me, t);
}
/** cara: 'tutup' · 'ot' (siap esok pagi) · 'klinik' (klinik tutup / tiada pesakit) */
function ledgerTutup_(me, t, cara) {
  ldPerlu_(me); ldTkh_(t); const ini = kini_().slice(0, 10); if (t > ini) throw new Error('Tarikh belum sampai');
  kunci_(() => {
    const H = ldR_('Hari'), h = H.find(r => r.Tarikh === t), A = ldR_('Bayaran'), B = A.filter(r => r.Tarikh === t); if (h && h.Status === 'Tutup') throw new Error('Hari ni dah ditutup');
    let d;
    if (cara === 'ot') { if (t !== ini) throw new Error('OT untuk hari ni sahaja'); d = {Status: 'OT', Nota: 'OT'}; }
    else if (cara === 'klinik') { if (B.length) throw new Error('Hari ni ada bayaran. Guna Tutup Hari biasa.'); d = {Status: 'Tutup', Nota: 'Tiada pesakit', Bil: 0, Jumlah: 0, Lewat: ''}; }
    else {
      if (!B.length) throw new Error('Upload report Kumodent dulu');
      const q = B.filter(r => r.Jenis === 'bukti' && !r.BuktiID).length; if (q) throw new Error(q + ' bayaran QR belum ada bukti');
      const lama = A.filter(r => r.Jenis === 'cash' && !r.CdmID && r.Tarikh < t); if (lama.length) throw new Error('Cash ' + hariKe_(lama[0].Tarikh, lama[0].Tarikh) + ' belum dibank-in. Upload resit CDM dulu.');
      const ot = h && h.Status === 'OT' && ini === kalHari_(t, 1) && Number(kini_().slice(11, 13)) < ldSetan_().OT_JAM;
      d = {Status: 'Tutup', Nota: [ot ? 'OT' : '', B.some(r => r.Jenis === 'cash' && !r.CdmID) ? 'Cash dibank-in esok' : ''].filter(Boolean).join(', '), Bil: B.length, Jumlah: ldJum_(B), Lewat: t < ini && !ot ? 'Ya' : ''};
    }
    d = Object.assign({Tarikh: t, Oleh: me.nama, Masa: kini_()}, d); if (h) ldSet_('Hari', h._r, d); else ldAdd_('Hari', d);
  });
  ldBasi_(); return ledgerHari_(me, t);
}
function ledgerBuka_(me, t) {
  ldPerlu_(me, 2); kunci_(() => { const h = ldR_('Hari').find(r => r.Tarikh === t); if (!h) return; ldSet_('Hari', h._r, {Status: 'Buka', Lewat: ''}); ldLog_(me, 'buka semula Tutup Hari ' + t); });
  ldBasi_(); return ledgerHari_(me, t);
}

// PROSmile PUSAT — 16. Panel tertunggak, bil bulanan dan rekod duit keluar / masuk lain.

// ---------- Panel: rawatan hari ni, panel bayar bulan depan ----------
const ldHadPanel_ = t => { const p = t.split('-').map(Number); return new Date(Date.UTC(p[0], p[1], ldSetan_().PANEL_HARI)).toISOString().slice(0, 10); };
function ldPanelLewat_(A) { const ini = kini_().slice(0, 10), L = (A || ldR_('Bayaran')).filter(r => r.Jenis === 'panel' && !r.PanelID && ldHadPanel_(r.Tarikh) < ini), k = {}; L.forEach(r => { k[r.Mode + r.Tarikh.slice(0, 7)] = 1; }); return {n: Object.keys(k).length, rm: ldJum_(L)}; }
function ledgerPanel_(me) {
  ldPerlu_(me); const ini = kini_().slice(0, 10), G = {}, X = ldPadanan_();
  ldR_('Bayaran').filter(r => r.Jenis === 'panel' && !r.PanelID).forEach(r => { const k = r.Mode + '|' + r.Tarikh.slice(0, 7), g = G[k] = G[k] || {panel: r.Mode, bulan: r.Tarikh.slice(0, 7), had: ldHadPanel_(r.Tarikh), list: []}; g.list.push({id: r.ID, d: r.Tarikh, inv: r.Invois, n: r.Pesakit, rm: num_(r.Jumlah)}); });
  return {ini: ini, tunggu: Object.keys(G).map(k => G[k]).sort((a, b) => a.bulan.localeCompare(b.bulan)).map(g => Object.assign(g, {lewat: g.had < ini, rm: r2_(g.list.reduce((a, x) => a + x.rm, 0))})), boleh: ldBoleh_(me, 2),
    siap: ldR_('PanelBayar').slice(-40).reverse().map(r => ({id: r.ID, panel: r.Panel, d: r.Tarikh, rm: num_(r.Jumlah), claim: num_(r.Claim), ruj: r.Rujukan, nota: r.Nota, o: r.Oleh, padan: !!X['p|' + r.ID]})), akaun: ldSetan_().akaun};
}
function ledgerPanelBayar_(me, o) {
  ldPerlu_(me); const v = r2_(num_(o.jumlah)), t = ldTkh_(o.tarikh), ids = o.ids || []; if (!(v > 0)) throw new Error('Isi jumlah yang panel bayar'); if (!ids.length) throw new Error('Pilih claim yang dibayar'); if (!o.foto) throw new Error('Upload advice atau bukti bayaran dulu'); if (t > kini_().slice(0, 10)) throw new Error('Tarikh belum sampai');
  const ambil = () => ldR_('Bayaran').filter(r => ids.indexOf(r.ID) >= 0 && r.Jenis === 'panel' && !r.PanelID), c = ldJum_(ambil()), nota = String(o.nota || '').trim().slice(0, 100); if (ambil().length !== ids.length) throw new Error('Ada claim yang dah dibayar. Buka semula page ni.');
  if (c !== v && !nota) throw new Error('Claim RM ' + c.toFixed(2) + ', panel bayar RM ' + v.toFixed(2) + '. Tulis sebab beza.');
  const id = id_('P'), panel = ambil()[0].Mode, fail = ldSimpan_(o.foto, t, 'Panel', t + ' ' + panel + ' RM' + v + ' ' + id);
  kunci_(() => { const L = ambil(); if (L.length !== ids.length) throw new Error('Data berubah. Cuba sekali lagi.'); ldAdd_('PanelBayar', {ID: id, Panel: panel, Tarikh: t, Jumlah: v, Claim: c, Rujukan: String(o.ruj || '').slice(0, 60), Nota: nota, Fail: fail, Oleh: me.nama, Masa: kini_(), Akaun: ldUtama_()}); L.forEach(r => ldSet_('Bayaran', r._r, {PanelID: id})); });
  ldBasi_(); return ledgerPanel_(me);
}
function ledgerPanelBatal_(me, id) {
  ldPerlu_(me, 2); kunci_(() => { const r = ldR_('PanelBayar').find(x => x.ID === id); if (!r) return; if (ldPadanan_()['p|' + id]) throw new Error('Dah dipadan dengan statement. Buka padanan dulu.'); ldR_('Bayaran').filter(x => x.PanelID === id).forEach(x => ldSet_('Bayaran', x._r, {PanelID: ''})); ldBuang_('PanelBayar', [r]); ldLog_(me, 'batal bayaran panel ' + r.Panel + ' RM ' + r.Jumlah); });
  ldBasi_(); return ledgerPanel_(me);
}

// ---------- Bil bulanan + rekod ----------
const ldNampak_ = (me, r) => ldBoleh_(me, 3) || !LD_SULIT.test(r.Kategori + ' ' + (r.Nama || r.Perkara || ''));
const ldDue_ = (b, h) => { const p = b.split('-').map(Number), akhir = new Date(Date.UTC(p[0], p[1], 0)).getUTCDate(); return b + '-' + ('0' + Math.min(Math.max(1, num_(h)), akhir)).slice(-2); };
function ldBilBulan_(b, R) { R = R || ldR_('Rekod'); return ldR_('Bil').filter(x => x.Aktif !== 'Tidak' && x.Mula <= b).map(x => { const r = R.find(y => y.BilID === x.ID && y.Bulan === b); return Object.assign(x, {due: ldDue_(b, x.Hari), rekod: r}); }).sort((a, c) => a.due.localeCompare(c.due)); }
const ldBilLewat_ = R => { const ini = kini_().slice(0, 10), b = ini.slice(0, 7); return [blnTambah_(b, -1), b].reduce((a, m) => a.concat(ldBilBulan_(m, R).filter(x => !x.rekod && x.due < ini)), []); };
function ledgerBil_(me, b) {
  ldPerlu_(me, 2); const ini = kini_().slice(0, 10); b = semakBln_(b || ini.slice(0, 7)); const R = ldR_('Rekod'), X = ldPadanan_(), S = ldSetan_();
  return {ini: ini, bulan: b, akaun: S.akaun, kategori: S.kategori.filter(k => ldBoleh_(me, 3) || !LD_SULIT.test(k)), owner: ldBoleh_(me, 3), email: me.email,
    bil: ldBilBulan_(b, R).filter(x => ldNampak_(me, x)).map(x => ({id: x.ID, n: x.Nama, p: x.Penerima, kat: x.Kategori, a: x.Akaun, rm: num_(x.Amaun), hari: num_(x.Hari), mula: x.Mula, due: x.due, lewat: !x.rekod && x.due < ini, rekod: x.rekod ? {id: x.rekod.ID, d: x.rekod.Tarikh, rm: num_(x.rekod.Jumlah), f: !!x.rekod.Fail} : null})),
    rekod: R.filter(r => r.Tarikh.slice(0, 7) === b && ldNampak_(me, r)).sort((x, y) => y.Tarikh.localeCompare(x.Tarikh)).map(r => ({id: r.ID, arah: r.Arah, d: r.Tarikh, t: r.Perkara, p: r.Penerima, kat: r.Kategori, a: r.Akaun, cara: r.Cara, rm: num_(r.Jumlah), f: !!r.Fail, bil: r.BilID, nota: r.Nota, o: r.Oleh, e: r.Email, padan: !!X['r|' + r.ID]}))};
}
function ledgerSaveBil_(me, o) {
  ldPerlu_(me, 2); const n = String(o.n || '').trim().slice(0, 60), h = Math.round(num_(o.hari)); if (!n) throw new Error('Isi nama bil'); if (h < 1 || h > 31) throw new Error('Haribulan 1 hingga 31'); if (num_(o.rm) < 0) throw new Error('Jumlah tak betul'); if (!ldNampak_(me, {Kategori: o.kat || '', Nama: n})) throw new Error('Bil ni owner sahaja');
  kunci_(() => {
    const d = {Nama: n, Penerima: String(o.p || '').trim().slice(0, 60), Kategori: String(o.kat || 'Lain-lain').slice(0, 40), Akaun: ldAkaun_(o.a), Amaun: r2_(num_(o.rm)) || '', Hari: h, Aktif: o.tutup ? 'Tidak' : 'Ya'}, r = o.id && ldR_('Bil').find(x => x.ID === o.id);
    if (r) { if (!ldNampak_(me, r)) throw new Error('Bil ni owner sahaja'); ldSet_('Bil', r._r, d); } else ldAdd_('Bil', Object.assign({ID: id_('L'), Mula: semakBln_(o.mula || kini_().slice(0, 7))}, d)); ldLog_(me, (o.tutup ? 'tutup' : r ? 'ubah' : 'tambah') + ' bil ' + n);
  });
  ldBasi_(); return ledgerBil_(me, o.bulan);
}
/** o = {arah, tarikh, perkara, penerima, kategori, akaun, cara: 'Akaun'|'Claim', jumlah, nota, bil, bulan, foto} */
function ledgerRekod_(me, o) {
  ldPerlu_(me, 2); const v = r2_(num_(o.jumlah)), t = ldTkh_(o.tarikh), arah = o.arah === 'Masuk' ? 'Masuk' : 'Keluar', n = String(o.perkara || '').trim().slice(0, 80), cara = arah === 'Keluar' && o.cara === 'Claim' ? 'Claim' : 'Akaun', kat = String(o.kategori || 'Lain-lain').slice(0, 40);
  if (!n) throw new Error('Isi perkara'); if (!(v > 0)) throw new Error('Isi jumlah'); if (t > kini_().slice(0, 10)) throw new Error('Tarikh belum sampai. Rekod bila dah bayar.'); if (!ldNampak_(me, {Kategori: kat, Perkara: n})) throw new Error('Rekod ni owner sahaja'); const ak = cara === 'Akaun' ? ldAkaun_(o.akaun) : '';
  if (o.bil && ldR_('Rekod').some(r => r.BilID === o.bil && r.Bulan === o.bulan)) throw new Error('Bil bulan ni dah direkod');
  const id = id_('R'), fail = o.foto ? ldSimpan_(o.foto, t, kat, t + ' ' + n + ' RM' + v + ' ' + id) : '';
  kunci_(() => ldAdd_('Rekod', {ID: id, Arah: arah, Tarikh: t, Perkara: n, Penerima: String(o.penerima || '').trim().slice(0, 60), Kategori: kat, Akaun: ak, Cara: cara, Jumlah: v, Fail: fail, BilID: o.bil || '', Bulan: o.bil ? semakBln_(o.bulan) : '', Nota: String(o.nota || '').trim().slice(0, 120), Email: me.email, Oleh: me.nama, Masa: kini_()}));
  ldBasi_(); if (o.st) ledgerPadan_(me, o.st, ['r|' + id]); return o.st ? ledgerRecon_(me, ak) : ledgerBil_(me, o.lihat || t.slice(0, 7));
}
function ledgerRekodFail_(me, id, foto) {
  ldPerlu_(me, 2); const r = ldR_('Rekod').find(x => x.ID === id); if (!r || !ldNampak_(me, r)) throw new Error('Rekod tak dijumpai');
  const f = ldSimpan_(foto, r.Tarikh, r.Kategori, r.Tarikh + ' ' + r.Perkara + ' RM' + r.Jumlah + ' ' + id); kunci_(() => ldSet_('Rekod', r._r, {Fail: f})); return ledgerBil_(me, r.Tarikh.slice(0, 7));
}
function ledgerRekodBuang_(me, id) {
  ldPerlu_(me, 2); let b = '';
  kunci_(() => { const r = ldR_('Rekod').find(x => x.ID === id); if (!r || !ldNampak_(me, r)) throw new Error('Rekod tak dijumpai'); if (!ldBoleh_(me, 3) && r.Email !== me.email) throw new Error('Hanya owner boleh padam rekod orang lain'); if (ldPadanan_()['r|' + id]) throw new Error('Dah dipadan dengan statement. Buka padanan dulu.'); b = r.Tarikh.slice(0, 7); ldBuang_('Claim', ldR_('Claim').filter(x => x.RekodID === id)); ldBuang_('Rekod', [r]); ldLog_(me, 'padam ' + r.Perkara + ' RM ' + r.Jumlah + ' (' + r.Tarikh + ')'); });
  ldBasi_(); return ledgerBil_(me, b);
}

// PROSmile PUSAT — 17. Ledger sebulan (owner): kumpul semua duit masuk dan keluar daripada setiap modul.
// Tiada salinan kedua: jualan dari Tutup Hari, Shopee dari Stock, gaji dari Gaji Staf dan Gaji Dr dibaca terus.

/** Setiap amaun yang patut keluar dalam bank statement.
 *  k = kunci · j = sumber · d = tarikh · a = akaun · arah · rm · t = tajuk · s = butiran · f = bukti ada · kad = sudah tolak caj
 *  Kunci: b| bayaran QR · k| kad/e-wallet sehari · c| CDM · p| panel · r| rekod · s| Shopee · f| refund Shopee · d| payslip Dr · g| gaji staf · a| advance · u| caruman */
let ldI_ = null;
function ldItem_() {
  if (ldI_) return ldI_; const L = [], S = ldSetan_(), ut = ldUtama_(), AK = {}, K = {}, tolak = S.DR_TOLAK.split(',').map(kecil_).filter(Boolean), add = o => { if (o.rm > 0 && o.d) L.push(o); };
  ldR_('Mode').forEach(r => { AK[r.Mode] = r.Akaun || ut; });
  ldR_('Bayaran').forEach(r => {
    const a = AK[r.Mode] || ut;
    if (r.Jenis === 'bukti') add({k: 'b|' + r.ID, j: 'qr', d: r.Tarikh, w: r.Masa, a: a, arah: 'Masuk', rm: num_(r.Jumlah), t: r.Pesakit || r.Invois, s: r.Mode + ' · ' + r.Invois, f: r.BuktiID && r.BuktiID.indexOf('x:') !== 0 ? ['Bukti', r.BuktiID] : null, x: r.BuktiID.indexOf('x:') === 0 ? r.BuktiID.slice(2) : ''});
    else if (r.Jenis === 'kad' || r.Jenis === 'ewallet') { const k = 'k|' + r.Tarikh + '|' + r.Mode, o = K[k] = K[k] || {k: k, j: 'kad', d: r.Tarikh, a: a, arah: 'Masuk', rm: 0, n: 0, t: r.Mode, kad: 1}; o.rm = r2_(o.rm + num_(r.Jumlah)); o.n++; o.s = o.n + ' bayaran'; }
  });
  Object.keys(K).forEach(k => add(K[k]));
  ldR_('Cdm').forEach(r => add({k: 'c|' + r.ID, j: 'cdm', d: r.Tarikh, a: r.Akaun || ut, arah: 'Masuk', rm: num_(r.Jumlah), t: 'Bank-in cash (CDM)', s: r.Nota, f: ['Cdm', r.ID]}));
  ldR_('PanelBayar').forEach(r => add({k: 'p|' + r.ID, j: 'panel', d: r.Tarikh, a: r.Akaun || ut, arah: 'Masuk', rm: num_(r.Jumlah), t: r.Panel, s: [r.Rujukan, r.Nota].filter(Boolean).join(' · '), f: ['PanelBayar', r.ID]}));
  ldR_('Rekod').filter(r => r.Cara !== 'Claim').forEach(r => add({k: 'r|' + r.ID, j: 'rekod', d: r.Tarikh, a: r.Akaun, arah: r.Arah, rm: num_(r.Jumlah), t: r.Perkara, s: [r.Penerima, r.Nota].filter(Boolean).join(' · '), kat: r.Kategori, f: r.Fail ? ['Rekod', r.ID] : null, pb: !/^(caj bank|bayar balik claim)$/i.test(r.Kategori)}));
  const cuba = (nama, fn) => { try { fn(); } catch (e) { ldGagal_.push(nama); } };   // satu modul bermasalah tak patut tutup seluruh Ledger
  cuba('Stock', () => jadual_('stock', 'Checkouts').filter(r => r.ID).forEach(r => {
    const d = tkh_(r.Tarikh), n = num_(r.BilKedai); if (r.Cara !== 'Claim') add({k: 's|' + r.ID, j: 'shopee', d: d, a: String(r.Akaun || ut), arah: 'Keluar', rm: num_(r.Jumlah), t: 'Shopee · ' + n + ' kedai', s: String(r.Kedai || ''), kat: 'Shopee', url: String(r.Screenshot || ''), n: n});
    if (r.Cara !== 'Claim' && num_(r.RefundRM) > 0 && /dah|terima/i.test(String(r.RefundStatus))) add({k: 'f|' + r.ID, j: 'rekod', d: tkh_(r.RefundTarikh) || d, a: String(r.Akaun || ut), arah: 'Masuk', rm: num_(r.RefundRM), t: 'Refund Shopee', s: String(r.Kedai || ''), kat: 'Refund'});
  }));
  cuba('Gaji Dr', () => jadual_('bayaran', 'Payslip').filter(r => r.Doktor && tolak.indexOf(kecil_(r.Doktor)) < 0).forEach(r => add({k: 'd|' + ldBlnDr_(r.Bulan) + '|' + r.Doktor, j: 'gajidr', d: tkh_(r.Masa), a: ut, arah: 'Keluar', rm: num_(r['Jumlah (RM)']), t: 'Gaji ' + r.Doktor, s: 'Bulan ' + ldBlnDr_(r.Bulan), kat: 'Gaji Dr'})));
  cuba('Gaji Staf', () => {
    const B = {}; rows_('GajiBulan').forEach(r => { B[r.Bulan] = r; });
    rows_('Slip').filter(r => r.Transfer).forEach(r => add({k: 'g|' + r.Bulan + '|' + r.Email, j: 'gaji', d: r.Transfer.slice(0, 10), a: ut, arah: 'Keluar', rm: num_(r.Net), t: 'Gaji ' + r.Nama, s: 'Bulan ' + r.Bulan, kat: 'Gaji staf'}));
    Object.keys(B).filter(b => B[b].CarumanPada).forEach(b => add({k: 'u|' + b, j: 'gaji', d: B[b].CarumanPada.slice(0, 10), a: ut, arah: 'Keluar', rm: ldJum_(slip_(b), 'Caruman'), t: 'Caruman staf', s: 'KWSP, PERKESO, SIP, PCB · ' + b, kat: 'Gaji staf'}));
    rows_('Mohon').filter(r => r.Jenis === 'Advance' && r.Transfer).forEach(r => add({k: 'a|' + r.ID, j: 'gaji', d: r.Transfer.slice(0, 10), a: ut, arah: 'Keluar', rm: num_(r.Amaun), t: 'Advance ' + r.Nama, s: '', kat: 'Gaji staf'}));
  });
  return ldI_ = L;
}
const ldGagal_ = [];
/** Bulan dalam payslip Dr: "12/2026" atau tarikh → "2026-12" */
const ldBlnDr_ = v => { if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'yyyy-MM'); const a = String(v).match(/^(\d{1,2})\/(\d{4})$/); return a ? a[2] + '-' + ('0' + a[1]).slice(-2) : String(v); };
/** Kunci → baris statement yang dah dipadan. */
let ldP_ = null;
function ldPadanan_() { if (ldP_) return ldP_; const o = {}; ldR_('Statement').forEach(r => { if (r.Padan) r.Padan.split('\n').forEach(k => { o[k] = {id: r.ID, d: r.Tarikh, rm: num_(r.Jumlah)}; }); }); return ldP_ = o; }
/** Tarikh statement paling baru setiap akaun. Rekod sebelum tarikh ni sepatutnya dah keluar dalam statement. */
function ldSampai_() { const o = {}; ldR_('Statement').forEach(r => { if (!o[r.Akaun] || r.Tarikh > o[r.Akaun]) o[r.Akaun] = r.Tarikh; }); return o; }
/** 'ok' padan · 'x' tiada dalam statement · '' belum disemak */
function ldStatus_(i, X, P, h) { return X[i.k] ? 'ok' : P[i.a] && ldBeza_(i.d, P[i.a]) >= h ? 'x' : ''; }

/** Claim owner: beli guna duit sendiri (Shopee Claim + rekod Claim). */
function ldClaim_() {
  const R = {}; ldR_('Claim').forEach(r => { R[r.Kunci] = r.RekodID; }); const L = [];
  ldR_('Rekod').filter(r => r.Cara === 'Claim').forEach(r => L.push({k: 'r|' + r.ID, d: r.Tarikh, t: r.Perkara, rm: num_(r.Jumlah), siap: R['r|' + r.ID] || ''}));
  try { jadual_('stock', 'Checkouts').filter(r => r.ID && r.Cara === 'Claim').forEach(r => L.push({k: 's|' + r.ID, d: tkh_(r.Tarikh), t: 'Shopee: ' + r.Kedai, rm: num_(r.Jumlah), siap: R['s|' + r.ID] || ''})); } catch (e) {}
  return L.sort((a, b) => a.d.localeCompare(b.d));
}
/** Company dah bayar balik kepada owner → satu rekod duit keluar. */
function ledgerClaimBayar_(me, kunci, o) {
  ldPerlu_(me, 3); const L = ldClaim_().filter(x => !x.siap && kunci.indexOf(x.k) >= 0); if (!L.length || L.length !== kunci.length) throw new Error('Pilih claim yang belum dibayar'); const t = ldTkh_(o.tarikh); if (t > kini_().slice(0, 10)) throw new Error('Tarikh belum sampai');
  kunci_(() => { const id = id_('R'); ldAdd_('Rekod', {ID: id, Arah: 'Keluar', Tarikh: t, Perkara: 'Bayar balik claim owner (' + L.length + ')', Penerima: me.nama, Kategori: 'Bayar balik claim', Akaun: ldAkaun_(o.akaun), Cara: 'Akaun', Jumlah: ldJum_(L, 'rm'), Nota: L.map(x => x.t).join(', ').slice(0, 120), Email: me.email, Oleh: me.nama, Masa: kini_()}); ldAdd_('Claim', L.map(x => ({Kunci: x.k, RekodID: id}))); });
  return ledgerBulan_(me, t.slice(0, 7));
}

function ledgerBulan_(me, b) {
  ldPerlu_(me, 3); const ini = kini_().slice(0, 10); b = semakBln_(b || ini.slice(0, 7)); const S = ldSetan_(), X = ldPadanan_(), P = ldSampai_(), A = ldR_('Bayaran'), T = A.filter(r => r.Tarikh.slice(0, 7) === b), H = {}, C = {}, dalam = d => d.slice(0, 7) === b;
  ldR_('Hari').forEach(r => { H[r.Tarikh] = r; }); ldR_('Cdm').forEach(r => { C[r.ID] = r; });
  const I = ldItem_().map(i => Object.assign(i, {st: ldStatus_(i, X, P, S.LAMBAT)})), IK = {}; I.forEach(i => { IK[i.k] = i; });
  const masuk = [], G = {};
  // Jualan: satu baris setiap hari setiap cara bayar. Cash dikira pada hari jualan; CDM ialah buktinya.
  T.filter(r => r.Jenis !== 'panel').forEach(r => { const j = r.Jenis === 'bukti' ? 'qr' : r.Jenis, k = r.Tarikh + '|' + (j === 'qr' ? 'qr' : j === 'cash' ? 'cash' : r.Mode), g = G[k] = G[k] || {d: r.Tarikh, j: j, t: r.Mode, rm: 0, n: 0, items: [], kk: j === 'qr' || j === 'cash' ? '' : 'k|' + r.Tarikh + '|' + r.Mode}; g.rm = r2_(g.rm + num_(r.Jumlah)); g.n++; if (j === 'qr') g.items.push('b|' + r.ID); if (j === 'cash') g.items.push(r.CdmID ? 'c|' + r.CdmID : ''); });
  Object.keys(G).forEach(k => {
    const g = G[k], it = g.kk ? [IK[g.kk]] : g.items.map(x => IK[x] || null), ok = it.filter(x => x && x.st === 'ok').length, x = it.filter(y => y && y.st === 'x').length;
    masuk.push({d: g.d, j: g.j, t: g.j === 'cash' ? 'Cash' : g.t, s: g.n + ' bayaran', rm: g.rm, a: (it.find(Boolean) || {a: ldUtama_()}).a, st: ok === it.length ? 'ok' : x ? 'x' : '', ok: ok, n: it.length, b: g.j === 'cash' ? (g.items.every(Boolean) ? 'ok' : 'x') : g.j === 'qr' ? (it.every(y => y && y.f) ? 'ok' : 'x') : '', items: g.j === 'qr' ? it.filter(Boolean).map(y => ({k: y.k, w: y.w, t: y.t, s: y.s, rm: y.rm, st: y.st, f: y.f, x: y.x})) : []});
  });
  I.filter(i => i.arah === 'Masuk' && dalam(i.d) && ['panel', 'rekod'].indexOf(i.j) >= 0).forEach(i => masuk.push({d: i.d, j: i.j, k: i.k, t: i.t, s: i.s, rm: i.rm, a: i.a, st: i.st, b: i.f ? 'ok' : i.pb ? 'x' : '', f: i.f, items: []}));
  const RS = {}; ldR_('Resit').forEach(r => { RS[r.Kunci] = (RS[r.Kunci] || 0) + 1; });
  const keluar = I.filter(i => i.arah === 'Keluar' && dalam(i.d)).map(i => ({d: i.d, j: i.j, k: i.k, t: i.t, s: i.s, kat: i.kat, rm: i.rm, a: i.a, st: i.st, b: i.j === 'shopee' ? ((RS[i.k] || 0) >= i.n ? 'ok' : 'x') : i.pb ? (i.f ? 'ok' : 'x') : '', f: i.f, url: i.url, resit: i.j === 'shopee' ? [RS[i.k] || 0, i.n] : null}));
  const susun = (x, y) => y.d.localeCompare(x.d) || String(x.j).localeCompare(String(y.j)), jum = L => r2_(L.reduce((a, x) => a + x.rm, 0)), KT = {}; keluar.forEach(x => { KT[x.kat || 'Lain-lain'] = r2_((KT[x.kat || 'Lain-lain'] || 0) + x.rm); });
  const pn = A.filter(r => r.Jenis === 'panel' && !r.PanelID), cl = ldClaim_(), bl = ldBelumTutup_(Object.keys(H).map(k => H[k])), bil = ldBilLewat_(), pl = ldPanelLewat_(A), R = ldR_('Statement').filter(r => !r.Padan);
  return {ini: ini, bulan: b, akaun: S.akaun, jualan: ldJum_(T), panelBulan: ldJum_(T.filter(r => r.Jenis === 'panel')), masuk: masuk.sort(susun), keluar: keluar.sort(susun), jm: jum(masuk), jk: jum(keluar), kat: Object.keys(KT).map(k => ({k: k, rm: KT[k]})).sort((x, y) => y.rm - x.rm),
    panel: {rm: ldJum_(pn), n: pn.length}, claim: cl.filter(x => !x.siap), gagal: ldGagal_.slice(),
    buat: {belum: bl.map(x => x.d), bil: bil.length, panel: pl.n, stmt: R.length, x: I.filter(i => i.st === 'x').length, tiada: I.filter(i => i.x && dalam(i.d)).length, lewat: Object.keys(H).filter(d => dalam(d) && H[d].Lewat === 'Ya').length}};
}

/** Badge sidebar: hari belum ditutup + panel lewat (+ bil lewat untuk Manager & Owner). */
function notiLedger_(me) {
  if (!me.ld || !ldId_()) return {ld: me.ld && ldId_() ? me.ld : '', ldT: 0, ldH: 0}; const c = CacheService.getScriptCache(); let z = c.get('notiL');
  if (!z) { try { const h = ldBelumTutup_(ldR_('Hari')).filter(x => !x.ot).length; z = JSON.stringify({h: h, p: ldPanelLewat_().n, b: ldBilLewat_().filter(x => !LD_SULIT.test(x.Kategori)).length}); } catch (e) { z = '{"h":0,"p":0,"b":0}'; } c.put('notiL', z, 900); }
  const o = JSON.parse(z); return {ld: me.ld, ldH: o.h, ldT: o.h + o.p + (ldBoleh_(me, 2) ? o.b : 0)};
}

// PROSmile PUSAT — 18. Reconcile: baris bank statement ↔ rekod Ledger. Dan resit Shopee untuk accountant.
// Statement dibaca dalam browser owner. Yang sampai ke sini hanya tarikh, butiran dan jumlah: tiada nombor akaun.

const ldMuat_ = K => { const t = K.join('\n'); if (t.length > 990) throw new Error('Terlalu banyak rekod untuk satu baris. Pecahkan.'); return t; };
const ldS1_ = r => ({id: r.ID, d: r.Tarikh, t: r.Butiran, arah: r.Arah, rm: num_(r.Jumlah), p: r.Padan ? r.Padan.split('\n') : []});
function ledgerRecon_(me, a) {
  ldPerlu_(me, 3); const S = ldSetan_(), X = ldPadanan_(), P = ldSampai_(), had = kalHari_(kini_().slice(0, 10), -120); a = a ? ldAkaun_(a) : ldUtama_();
  const I = ldItem_().filter(i => i.a === a), N = {}; I.forEach(i => { N[i.k] = i; });
  const b = i => ({k: i.k, j: i.j, d: i.d, t: i.t, s: i.s, arah: i.arah, rm: i.rm, kad: i.kad, st: ldStatus_(i, X, P, S.LAMBAT)}), L = ldR_('Statement').filter(r => r.Akaun === a && r.Tarikh >= had).map(ldS1_).sort((x, y) => y.d.localeCompare(x.d));
  return {ini: kini_().slice(0, 10), akaun: S.akaun, a: a, sampai: P[a] || '', caj: S.CAJ_KAD, kategori: S.kategori, stmt: L.map(s => Object.assign(s, {n: s.p.map(k => N[k] ? {t: N[k].t, d: N[k].d, rm: N[k].rm} : {t: 'Rekod dah tiada', d: '', rm: 0})})),
    rekod: I.filter(i => !X[i.k] && i.d >= had).map(b).sort((x, y) => y.d.localeCompare(x.d)), gagal: ldGagal_.slice()};
}
/** rows = [{d, t, arah, rm, b (baki)}]. Baris yang sama tak masuk dua kali walaupun statement bertindih. Kemudian padan automatik. */
function ledgerStatement_(me, a, rows) {
  ldPerlu_(me, 3); ldAkaun_(a); if (!rows || !rows.length) throw new Error('Tiada baris untuk disimpan'); if (rows.length > 1500) throw new Error('Terlalu banyak baris. Upload sebulan sekali.');
  let baru = 0;
  kunci_(() => {
    const ada = {}; ldR_('Statement').forEach(r => { ada[r.ID] = 1; }); const ke = {}, L = [], m = kini_();
    rows.forEach(x => {
      const d = ldTkh_(x.d), v = r2_(num_(x.rm)), arah = x.arah === 'Masuk' ? 'Masuk' : 'Keluar', t = String(x.t || '').replace(/\d{9,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, 140); if (!(v > 0)) return;   // nombor panjang (akaun) dibuang
      const p = [a, d, arah, v, x.b === undefined || x.b === null ? '' : x.b, x.b ? '' : t].join('|'); ke[p] = (ke[p] || 0) + 1; const id = hash_(p + '|' + ke[p]).slice(0, 16); if (ada[id]) return; ada[id] = 1;
      L.push({ID: id, Akaun: a, Tarikh: d, Butiran: t, Arah: arah, Jumlah: v, Padan: '', Masa: m}); baru++;
    });
    ldAdd_('Statement', L); ldP_ = null; SpreadsheetApp.flush(); ldAuto_(a); ldLog_(me, 'upload statement ' + a + ', ' + baru + ' baris baru');
  });
  ldBasi_(); return Object.assign(ledgerRecon_(me, a), {baru: baru});
}
/** Padan sendiri, dari paling pasti ke paling longgar. Yang meragukan dibiarkan untuk owner. */
function ldAuto_(a) {
  const X = ldPadanan_(), S = ldR_('Statement').filter(r => r.Akaun === a && !r.Padan).sort((x, y) => x.Tarikh.localeCompare(y.Tarikh)); let I = ldItem_().filter(i => i.a === a && !X[i.k]); const jadi = [];
  const ambil = (s, L) => { if (L.map(i => i.k).join('\n').length > 990) return; jadi.push([s, L.map(i => i.k)]); s.siap = 1; I = I.filter(i => L.indexOf(i) < 0); };
  const dekat = (s, i, lepas) => { const z = ldBeza_(i.d, s.Tarikh); return z >= -1 && z <= lepas; };
  // Butiran statement bagi petunjuk: CDM / cash atau QR / transfer. Kad jarang masuk penuh, jadi ia pilihan terakhir.
  const tapis = (s, c) => { if (c.length < 2) return c; const j = /cdm|cash|tunai/i.test(s.Butiran) ? 'cdm' : /qr|duitnow|transfer|ibg|fpx|instant/i.test(s.Butiran) ? 'qr' : '', p = c.filter(i => i.j === j); if (p.length) return p; const q = c.filter(i => !i.kad); return q.length ? q : c; };
  // 1. Jumlah sama tepat, tarikh paling dekat
  S.forEach(s => { const v = num_(s.Jumlah); let c = I.filter(i => i.arah === s.Arah && i.rm === v && dekat(s, i, 4)).sort((x, y) => Math.abs(ldBeza_(x.d, s.Tarikh)) - Math.abs(ldBeza_(y.d, s.Tarikh))); c = tapis(s, c); if (!c.length) return; const j = Math.abs(ldBeza_(c[0].d, s.Tarikh)), sama = c.filter(i => Math.abs(ldBeza_(i.d, s.Tarikh)) === j); if (sama.length === 1 || sama.every(i => i.j === 'qr')) ambil(s, [c[0]]); });   // QR sama jumlah sama hari: mana-mana pun betul
  // 2. Satu baris statement = jumlah sekumpulan (QR sehari, gaji semua staf, Dr semua)
  const kump = j => { const g = {}; I.filter(i => i.j === j).forEach(i => { const k = j === 'qr' ? i.d : i.k.split('|').slice(0, 2).join('|'); (g[k] = g[k] || []).push(i); }); return Object.keys(g).map(k => g[k]).filter(l => l.length > 1); };
  S.filter(s => !s.siap).forEach(s => { const v = num_(s.Jumlah); for (const j of ['qr', 'gaji', 'gajidr']) { const c = kump(j).filter(l => l[0].arah === s.Arah && dekat(s, l[0], 4) && r2_(l.reduce((x, i) => x + i.rm, 0)) === v); if (c.length === 1) { ambil(s, c[0]); return; } } });
  // 3. Kad dan e-wallet: duit masuk kurang sikit sebab caj
  const caj = ldSetan_().CAJ_KAD / 100; S.filter(s => !s.siap && s.Arah === 'Masuk').forEach(s => { const v = num_(s.Jumlah), c = I.filter(i => i.kad && dekat(s, i, 4) && v < i.rm && v >= i.rm * (1 - caj)); if (c.length === 1) ambil(s, c); });
  jadi.forEach(x => ldSet_('Statement', x[0]._r, {Padan: ldMuat_(x[1])})); ldP_ = null; return jadi.length;
}
function ledgerAuto_(me, a) { ldPerlu_(me, 3); let n = 0; kunci_(() => { n = ldAuto_(ldAkaun_(a)); }); return Object.assign(ledgerRecon_(me, a), {auto: n}); }
/** Padan sendiri. kunci kosong = buka padanan. */
function ledgerPadan_(me, id, kunci) {
  ldPerlu_(me, 3); let a = ''; kunci = kunci || []; if (kunci.length > 20) throw new Error('Pilih paling banyak 20 rekod');
  kunci_(() => { ldP_ = null; ldI_ = null; const r = ldR_('Statement').find(x => x.ID === id); if (!r) throw new Error('Baris statement tak dijumpai'); a = r.Akaun; const X = ldPadanan_(), I = ldItem_(); kunci.forEach(k => { const i = I.find(y => y.k === k); if (!i) throw new Error('Rekod tak dijumpai'); if (i.arah !== r.Arah || i.a !== a) throw new Error('Rekod ni bukan untuk akaun atau arah yang sama'); if (X[k] && X[k].id !== id) throw new Error(i.t + ' dah dipadan dengan baris lain'); }); ldSet_('Statement', r._r, {Padan: ldMuat_(kunci)}); ldP_ = null; });
  return ledgerRecon_(me, a);
}
function ledgerStmtBuang_(me, id) { ldPerlu_(me, 3); let a = ''; kunci_(() => { const r = ldR_('Statement').find(x => x.ID === id); if (!r) throw new Error('Baris tak dijumpai'); if (r.Padan) throw new Error('Buka padanan dulu'); a = r.Akaun; ldBuang_('Statement', [r]); }); ldP_ = null; return ledgerRecon_(me, a); }

// ---------- Resit Shopee (satu resit setiap kedai, keluar lepas order selesai) ----------
function ledgerResit_(me, th) {
  ldPerlu_(me, 3); th = /^\d{4}$/.test(th) ? th : kini_().slice(0, 4); const X = ldPadanan_(), R = ldR_('Resit');
  const C = jadual_('stock', 'Checkouts').filter(r => r.ID).map(r => ({k: 's|' + r.ID, d: tkh_(r.Tarikh), rm: num_(r.Jumlah), kedai: String(r.Kedai || ''), n: num_(r.BilKedai), cara: r.Cara === 'Claim' ? 'Claim' : String(r.Akaun || ''), padan: !!X['s|' + r.ID]})).filter(c => c.d.slice(0, 4) === th).sort((a, b) => b.d.localeCompare(a.d));
  return {th: th, ini: kini_().slice(0, 10), co: C.map(c => { const l = R.filter(r => r.Kunci === c.k).map(r => ({id: r.ID, sn: r.OrderSN, n: r.Kedai, d: r.Tarikh, asal: num_(r.Asal), rm: num_(r.Jumlah)})); return Object.assign(c, {resit: l, jum: r2_(l.reduce((a, x) => a + x.rm, 0))}); }), lepas: R.filter(r => !r.Kunci).map(r => ({id: r.ID, sn: r.OrderSN, n: r.Kedai, d: r.Tarikh, rm: num_(r.Jumlah)}))};
}
/** o = {sn, kedai, tarikh, asal, jumlah, pdf}. Dipadan ikut kumpulan Order SN, kemudian ikut jumlah dan tarikh. */
function ledgerResitTambah_(me, o) {
  ldPerlu_(me, 3); const sn = String(o.sn || '').toUpperCase().trim().slice(0, 30), t = ldTkh_(o.tarikh), v = r2_(num_(o.jumlah)); if (!sn || !(v > 0)) throw new Error('Resit tak lengkap'); if (ldR_('Resit').some(r => r.OrderSN === sn)) throw new Error(sn + ' dah ada');
  const fail = ldSimpan_(o.pdf, t, 'Shopee', t + ' ' + sn + ' RM' + v), id = id_('S');
  kunci_(() => { ldAdd_('Resit', {ID: id, Kunci: '', OrderSN: sn, Kedai: String(o.kedai || '').trim().slice(0, 80), Tarikh: t, Asal: r2_(num_(o.asal)) || v, Jumlah: v, Fail: fail, Masa: kini_()}); ldPadanResit_(); });
  return true;
}
/** Order SN yang dibayar sekali bermula sama (12 huruf pertama). Jumlah sekumpulan = jumlah checkout → padan. */
function ldPadanResit_() {
  const R = ldR_('Resit'), G = {}, C = jadual_('stock', 'Checkouts').filter(r => r.ID).map(r => ({k: 's|' + r.ID, d: tkh_(r.Tarikh), rm: num_(r.Jumlah), n: num_(r.BilKedai)}));
  const penuh = {}; R.filter(r => r.Kunci).forEach(r => { const g = r.OrderSN.slice(0, 12); penuh[r.Kunci] = r2_((penuh[r.Kunci] || 0) + num_(r.Jumlah)); G[g] = r.Kunci; });
  const L = {}; R.filter(r => !r.Kunci).forEach(r => { (L[r.OrderSN.slice(0, 12)] = L[r.OrderSN.slice(0, 12)] || []).push(r); });
  Object.keys(L).forEach(g => { const j = ldJum_(L[g]); let k = G[g]; if (!k) { const c = C.filter(x => !penuh[x.k] && Math.abs(ldBeza_(x.d, L[g][0].Tarikh)) <= 2 && Math.abs(x.rm - j) < 0.011); if (c.length === 1) k = c[0].k; } if (k) { L[g].forEach(r => ldSet_('Resit', r._r, {Kunci: k})); penuh[k] = r2_((penuh[k] || 0) + j); } });
}
function ledgerResitPadan_(me, ids, k, th) { ldPerlu_(me, 3); kunci_(() => { const R = ldR_('Resit'); ids.forEach(id => { const r = R.find(x => x.ID === id); if (r) ldSet_('Resit', r._r, {Kunci: k || ''}); }); }); return ledgerResit_(me, th); }
function ledgerResitBuang_(me, id, th) { ldPerlu_(me, 3); kunci_(() => { const r = ldR_('Resit').find(x => x.ID === id); if (!r) return; ldBuang_('Resit', [r]); try { DriveApp.getFileById(r.Fail).setTrashed(true); } catch (e) {} }); return ledgerResit_(me, th); }

// PROSmile PUSAT — 19. Alat kongsi untuk modul klinik: setting, simpan fail, notifikasi.
const KL_SET = {
  CPD_TARGET:  [20, 'Sasaran mata CPD setiap Dr setahun'],
  AMARAN_HARI: [60, 'Lesen dan APC ditanda merah bila tinggal berapa hari'],
  CUTI_DR_HARI:[14, 'Dr mohon cuti sekurang-kurangnya berapa hari lebih awal'],
  DIR_FEE:     [10000, 'Director fee owner sebulan (RM)'],
  DR_OWNER:    ['Dr Asyraf', 'Nama owner dalam Gaji Dr (untuk Director fee)'],
  KES_JENIS:   ['Crown & bridge, Endo, Ortho, Aligner, Implant, Surgery, Denture, Paeds, Perio, Restorative, Lain-lain', 'Pilihan jenis kes'],
  SESI_DR:     ['Pagi, Petang, Malam, Penuh', 'Pilihan sesi Dr'],
  MASA_ASAL:   ['9.45-6.45', 'Roster: masa kerja asal (mula-tamat). Clock out lepas masa tamat dikira OT'],
  PETANG_MULA: ['2.00', 'Roster: shift petang bermula pukul berapa'],
  MIN_COUNTER_PAGI:   [1, 'Roster: minimum staf Counter waktu pagi'],
  MIN_COUNTER_PETANG: [1, 'Roster: minimum staf Counter waktu petang'],
  MIN_LAB:     [1, 'Roster: minimum staf Lab sehari'],
  LAB_TUTUP:   ['Jumaat', 'Roster: hari lab tutup (pisah dengan koma)'],
  SURGERY:     ['S1, S2, S3', 'Roster: senarai surgery'],
  GERAK_JENIS: ['Kerja luar, Keluar sekejap, Lunch awal, Datang lewat, Balik awal', 'Pergerakan: pilihan jenis'],
  GERAK_TANPA_GAJI: ['Keluar sekejap', 'Pergerakan: jenis yang ditanda tanpa gaji (pisah dengan koma, kosong = tiada)'],
  ROSTER_AHAD: ['Ya', 'Roster minggu depan dihantar ke Updates setiap Ahad petang (Ya / Tidak)'],
  RINGKAS_PAGI: ['Ya', 'Owner dapat Ringkasan pagi dalam Updates setiap hari (Ya / Tidak)'],
  RINGKAS_JAM: [7, 'Ringkasan pagi dihantar lepas pukul berapa (0-23)'],
  RINGKAS_MINGGU: ['Ya', 'Owner dapat Ringkasan minggu lepas setiap Isnin (Ya / Tidak)'],
  RINGKAS_MINGGU_JAM: [8, 'Ringkasan mingguan dihantar hari Isnin lepas pukul berapa (0-23)'],
  PROB_KRITERIA: ['Kehadiran & masa, Kemahiran kerja, Sikap & kerjasama, Inisiatif, Layanan pesakit', 'Probation: kriteria penilaian (pisah dengan koma)'],
  PROB_BULAN: [6, 'Probation: tempoh maksimum (bulan)'],
  PROB_LULUS: [70, 'Probation: % purata dicadang untuk sahkan jawatan'],
  TUGAS_INGAT: ['0950', 'Tugas harian: ingatkan staf yang belum Siap pada pukul (4 nombor)'],
  TUGAS_PERIKSA: ['1015', 'Tugas harian: hantar senarai belum siap kepada pemeriksa pada pukul (4 nombor)'],
  NOTIS_HARI: [30, 'Letak jawatan: tempoh notis (hari)']
};
let klS_ = null;
function klSet_() {
  if (klS_) return klS_; const o = {}; Object.keys(KL_SET).forEach(k => { o[k] = KL_SET[k][0]; });
  rows_('KlinikSet').forEach(r => { if (r.Kunci in KL_SET) o[r.Kunci] = typeof KL_SET[r.Kunci][0] === 'number' ? num_(r.Nilai) : r.Nilai; });
  o.jenis = String(o.KES_JENIS).split(',').map(x => x.trim()).filter(Boolean); o.sesi = String(o.SESI_DR).split(',').map(x => x.trim()).filter(Boolean); return klS_ = o;
}
function klSetup_() { const ada = rows_('KlinikSet').map(r => r.Kunci); Object.keys(KL_SET).filter(k => ada.indexOf(k) < 0).forEach(k => add_('KlinikSet', {Kunci: k, Nilai: KL_SET[k][0], Nota: KL_SET[k][1]})); }
const klBasi_ = () => { CacheService.getScriptCache().removeAll(['notiK']); };
const klTkh_ = t => { t = String(t || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Error('Tarikh tak betul'); return t; };
const klTeks_ = (s, n) => String(s || '').trim().slice(0, n || 200);
const klHari_ = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const klIni_ = () => kini_().slice(0, 10);
const klSaat_ = () => Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm:ss');   // kes & komen: ikut saat supaya 'baru' tepat
const klStaf_ = me => me.win === 'staf' || me.win === 'manager';

/** Fail (gambar/PDF dalam data URL) → Drive: Claude › Klinik › subfolder. Pulang ID fail. */
function klSimpan_(url, sub, nama) {
  const m = String(url || '').match(/^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,([A-Za-z0-9+\/=]+)$/); if (!m) throw new Error('Guna gambar atau PDF sahaja'); if (m[2].length > 14e6) throw new Error('Fail terlalu besar. Had 10 MB.');
  let f = folder_('Klinik'); const a = f.getFoldersByName(sub); f = a.hasNext() ? a.next() : f.createFolder(sub);
  return f.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], String(nama).replace(/[\/\\:*?"<>|]/g, '-').slice(0, 90) + (m[1] === 'application/pdf' ? '.pdf' : ''))).getId();
}
function klFailData_(id) { const b = DriveApp.getFileById(id).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()); }
/** Tengok fail dalam app. Akses disemak ikut jenis. */
function klinikFail_(me, tab, id, i) {
  const R = {Kes: 'Kes', KesKomen: 'KesKomen', Lesen: 'Lesen', Cpd: 'Cpd'}[tab]; if (!R) throw new Error('Tiada fail'); const r = rows_(R).find(x => x.ID === id); if (!r || !r.Fail) throw new Error('Tiada fail');
  if (R === 'Kes' || R === 'KesKomen') perlu_(me.dr, 'Kes');
  if (R === 'Lesen') perlu_(me.owner || me.win === 'manager' || r.Email === me.email, 'Lesen');
  if (R === 'Cpd') perlu_(me.owner || r.Email === me.email, 'CPD');
  return klFailData_(r.Fail.split(',')[Number(i) || 0]);
}

/** Senarai orang aktif ikut window. */
function klOrang_(w) { const a = akses_(); return Object.keys(a).filter(e => a[e].aktif && (!w || w.indexOf(a[e].win) >= 0)).map(e => ({email: e, nama: a[e].nama, win: a[e].win})).sort((x, y) => x.nama.localeCompare(y.nama)); }
const klKabar_ = (emails, ikon, tajuk, teks) => { try { const T = hr_('Updates'); emails.forEach(e => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: ikon, Tajuk: tajuk, Teks: teks, Masa: kini_()})); } catch (e) {} };

/** Badge sidebar. Disimpan 2 minit setiap orang. */
function notiKlinik_(me) {
  const c = CacheService.getScriptCache(), k = 'nk' + hash_(me.email).slice(0, 10), g = c.get('notiK') || Utilities.getUuid().slice(0, 8); c.put('notiK', g, 21600); let z = c.get(k + g);
  if (z) return JSON.parse(z); const o = {kesB: 0, lesenB: 0, gantiB: 0, undiB: 0, cutiDr: 0, gerakB: 0, balikB: 0};
  try {
    if (me.dr) { const b = (rows_('KesBaca').find(r => r.Email === me.email) || {}).Masa || ''; o.kesB = rows_('Kes').filter(r => r.Email !== me.email && r.Dibuat > b).length + rows_('KesKomen').filter(r => r.Email !== me.email && r.Masa > b).length; }
    const ini = klIni_(), h = klSet_().AMARAN_HARI; o.lesenB = rows_('Lesen').filter(r => r.Aktif !== 'Tidak' && r.Tamat && klHari_(ini, r.Tamat) <= lsIngat_(r) && (me.owner || me.win === 'manager' && r.Jenis === 'Klinik' || r.Email === me.email)).length;
    o.gantiB = rows_('DrCuti').filter(r => r.Ganti === me.email && r.Status === 'Menunggu pengganti').length;
    if (me.owner) o.cutiDr = rows_('DrCuti').filter(r => r.Status === 'Menunggu owner').length;
    if (me.owner || me.win === 'manager') o.gerakB = rows_('Gerak').filter(r => r.Status === 'Menunggu').length + rows_('TukarRD').filter(r => r.Status === 'Menunggu').length;
    o.balikB = gkLewat_(me.email).length;
    const U = {}; rows_('Undi').filter(r => r.Email === me.email).forEach(r => { U[r.PollID] = 1; }); const H = {}; rows_('Hadir2').filter(r => r.Email === me.email).forEach(r => { H[r.MeetingID] = 1; });
    o.undiB = rows_('Poll').filter(p => p.Status === 'Buka' && p.Tamat >= ini && !U[p.ID] && klUntuk_(p, me)).length + rows_('Meeting').filter(m => m.Status === 'Akan datang' && m.Tarikh >= ini && !H[m.ID] && !me.owner).length;
  } catch (e) {}
  c.put(k + g, JSON.stringify(o), 120); return o;
}
const klUntuk_ = (p, me) => p.Untuk === 'Semua' ? !me.owner : p.Untuk === 'Dr' ? me.win === 'dr' : klStaf_(me);

/** Setting klinik (owner). */
function klinikSetting_(me) { perlu_(me.owner, 'Setting'); const s = klSet_(); return {set: Object.keys(KL_SET).map(k => ({k: k, v: s[k], n: KL_SET[k][1], t: typeof KL_SET[k][0]}))}; }
function saveKlinikSet_(me, o) {
  perlu_(me.owner, 'Setting');
  kunci_(() => { const R = rows_('KlinikSet'); Object.keys(o || {}).filter(k => k in KL_SET).forEach(k => { const nom = typeof KL_SET[k][0] === 'number', v = nom ? num_(o[k]) : klTeks_(o[k], 400); if (nom && (String(o[k]).trim() === '' || v < 0)) throw new Error('Isi nombor: ' + KL_SET[k][1]); const r = R.find(x => x.Kunci === k); if (r) set_('KlinikSet', r._r, {Nilai: v}); else add_('KlinikSet', {Kunci: k, Nilai: v, Nota: KL_SET[k][1]}); }); klS_ = null; });
  klBasi_(); return klinikSetting_(me);
}

// PROSmile PUSAT — 20. Perbincangan kes Dr: post kes (gambar X-ray, link Shining 3D), komen, perpustakaan bernombor.
const kesBentuk_ = (r, K) => ({id: r.ID, no: num_(r.No), t: r.Tajuk, j: r.Jenis, b: r.Bahagian, teks: r.Teks, link: r.Link, f: r.Fail ? r.Fail.split(',').length : 0, e: r.Email, n: r.Nama, w: r.Dibuat, st: r.Status || 'Terbuka', kemas: r.Kemas || r.Dibuat, k: K ? K.filter(x => x.KesID === r.ID).length : 0});
function kesSenarai_(me, cari) {
  perlu_(me.dr, 'Kes'); const K = rows_('KesKomen'), b = (rows_('KesBaca').find(r => r.Email === me.email) || {}).Masa || '', q = String(cari || '').toLowerCase().trim();
  let L = rows_('Kes').map(r => Object.assign(kesBentuk_(r, K), {baru: r.Email !== me.email && (r.Dibuat > b || K.some(x => x.KesID === r.ID && x.Email !== me.email && x.Masa > b))}));
  if (q) L = L.filter(x => ('#' + x.no + ' ' + x.t + ' ' + x.j + ' ' + x.teks + ' ' + x.n).toLowerCase().indexOf(q) >= 0);
  return {list: L.sort((a, c) => c.kemas.localeCompare(a.kemas)), jenis: klSet_().jenis, saya: me.email};
}
function kesBuka_(me, id) {
  perlu_(me.dr, 'Kes'); const r = rows_('Kes').find(x => x.ID === id || x.No === String(id)); if (!r) throw new Error('Kes tak dijumpai');
  kesBaca_(me);
  return Object.assign(kesBentuk_(r), {komen: rows_('KesKomen').filter(x => x.KesID === r.ID).map(x => ({id: x.ID, e: x.Email, n: x.Nama, teks: x.Teks, f: x.Fail ? 1 : 0, w: x.Masa})), boleh: r.Email === me.email || me.owner, owner: me.owner, saya: me.email});
}
function kesBaca_(me) { kunci_(() => { const r = rows_('KesBaca').find(x => x.Email === me.email); if (r) set_('KesBaca', r._r, {Masa: klSaat_()}); else add_('KesBaca', {Email: me.email, Masa: klSaat_()}); }); CacheService.getScriptCache().remove('notiK'); }
/** o = {tajuk, jenis, bahagian, teks, link, foto: [dataURL]} */
function kesSimpan_(me, o) {
  perlu_(me.dr, 'Kes'); const t = klTeks_(o.tajuk, 100), link = klTeks_(o.link, 300); if (!t) throw new Error('Isi tajuk kes'); if (link && !/^https:\/\//.test(link)) throw new Error('Link mesti bermula dengan https://');
  if (/\b\d{6}-?\d{2}-?\d{4}\b/.test(o.teks + ' ' + t)) throw new Error('Jangan tulis no. IC pesakit');
  const F = (o.foto || []).slice(0, 6), id = id_('K'), fail = F.map((u, i) => klSimpan_(u, 'Kes', id + '-' + (i + 1)));
  let no = 0; kunci_(() => { no = rows_('Kes').reduce((a, r) => Math.max(a, num_(r.No)), 0) + 1; add_('Kes', {ID: id, No: no, Tajuk: t, Jenis: klTeks_(o.jenis, 40) || 'Lain-lain', Bahagian: klTeks_(o.bahagian, 40), Teks: klTeks_(o.teks, 3000), Link: link, Fail: fail.join(','), Email: me.email, Nama: me.nama, Dibuat: klSaat_(), Status: 'Terbuka', Kemas: klSaat_()}); });
  klKabar_(klOrang_(['dr', 'owner']).map(x => x.email).filter(e => e !== me.email), '•', 'Kes baru #' + no, me.nama + ': ' + t); klBasi_();
  return kesBuka_(me, id);
}
function kesKomen_(me, id, teks, foto) {
  perlu_(me.dr, 'Kes'); teks = klTeks_(teks, 2000); if (!teks && !foto) throw new Error('Tulis komen dulu'); const r = rows_('Kes').find(x => x.ID === id); if (!r) throw new Error('Kes tak dijumpai');
  const kid = id_('C'), fail = foto ? klSimpan_(foto, 'Kes', id + '-' + kid) : '';
  kunci_(() => { add_('KesKomen', {ID: kid, KesID: id, Email: me.email, Nama: me.nama, Teks: teks, Fail: fail, Masa: klSaat_()}); set_('Kes', r._r, {Kemas: klSaat_()}); });
  const L = [r.Email].concat(rows_('KesKomen').filter(x => x.KesID === id).map(x => x.Email)).filter((e, i, a) => e !== me.email && a.indexOf(e) === i);
  klKabar_(L, '•', 'Komen baru: kes #' + r.No, me.nama + ': ' + teks.slice(0, 80)); klBasi_(); return kesBuka_(me, id);
}
function kesStatus_(me, id, st) {
  perlu_(me.dr, 'Kes'); kunci_(() => { const r = rows_('Kes').find(x => x.ID === id); if (!r) throw new Error('Kes tak dijumpai'); if (r.Email !== me.email && !me.owner) throw new Error('Hanya Dr yang post atau owner'); set_('Kes', r._r, {Status: st === 'Selesai' ? 'Selesai' : 'Terbuka', Kemas: klSaat_()}); });
  return kesBuka_(me, id);
}
function kesKomenPadam_(me, kid) {
  perlu_(me.dr, 'Kes'); let k = ''; kunci_(() => { const r = rows_('KesKomen').find(x => x.ID === kid); if (!r) return; if (r.Email !== me.email && !me.owner) throw new Error('Komen orang lain'); k = r.KesID; tab_('KesKomen').deleteRow(r._r); });
  return kesBuka_(me, k);
}

// PROSmile PUSAT — 21. Lesen klinik (owner + manager) dan APC Dr. CPD Dr.
/** V47: setiap lesen / APC ada hari peringatan sendiri (Dr pilih 30/60/90/180). Kosong = setting klinik AMARAN_HARI. */
const lsIngat_ = r => num_(r.Ingat) || klSet_().AMARAN_HARI;
function lsHdr_() { try { const s = tab_('Lesen'), h = s.getRange(1, 1, 1, Math.max(12, s.getLastColumn())).getValues()[0]; if (!h[11]) s.getRange(1, 12, 1, 1).setValues([['Ingat']]); } catch (e) {} }
const lsBentuk_ = (r, ini, h) => { h = lsIngat_(r); const b = r.Tamat ? klHari_(ini, r.Tamat) : null; return {ingat: h, id: r.ID, j: r.Jenis, n: r.Nama, e: r.Email, ruj: r.Rujukan, mula: r.Mula, tamat: r.Tamat, f: !!r.Fail, o: r.Oleh, w: r.Masa, baki: b, merah: b !== null && b <= h, luput: b !== null && b < 0}; };
function lesenSenarai_(me) {
  const bos = me.owner || me.win === 'manager'; perlu_(bos || me.win === 'dr', 'Lesen'); const ini = klIni_(), h = klSet_().AMARAN_HARI;
  const L = rows_('Lesen').filter(r => r.Aktif !== 'Tidak'), dr = klOrang_(['dr', 'owner']).filter(x => x.win === 'dr' || x.email === me.email || me.owner);
  const apc = (me.owner || me.win === 'manager' ? dr : dr.filter(x => x.email === me.email)).map(x => { const r = L.filter(z => z.Jenis === 'APC' && z.Email === x.email).sort((a, b) => b.Tamat.localeCompare(a.Tamat))[0]; return {email: x.email, nama: x.nama, apc: r ? lsBentuk_(r, ini, h) : null}; });
  return {ini: ini, amaran: h, bos: bos, owner: me.owner, saya: me.email, klinik: bos ? L.filter(r => r.Jenis === 'Klinik').map(r => lsBentuk_(r, ini, h)).sort((a, b) => String(a.tamat || '9').localeCompare(String(b.tamat || '9'))) : [], apc: apc};
}
/** o = {id, jenis: 'Klinik'|'APC', nama, rujukan, mula, tamat, foto, email} */
function lesenSimpan_(me, o) {
  const bos = me.owner || me.win === 'manager', apc = o.jenis === 'APC'; perlu_(apc ? me.dr || bos : bos, 'Lesen');
  const email = apc ? (me.owner && o.email ? kecil_(o.email) : me.email) : '', nama = apc ? 'APC ' + (akses_()[email] || {nama: email}).nama : klTeks_(o.nama, 80); if (!nama) throw new Error('Isi nama lesen');
  const tamat = klTkh_(o.tamat), mula = o.mula ? klTkh_(o.mula) : ''; if (mula && mula > tamat) throw new Error('Tarikh tamat sebelum tarikh mula');
  const fail = o.foto ? klSimpan_(o.foto, 'Lesen & APC', nama + ' ' + tamat) : '';
  kunci_(() => { lsHdr_();
    const r = o.id && rows_('Lesen').find(x => x.ID === o.id), d = {Nama: nama, Rujukan: klTeks_(o.rujukan, 60), Mula: mula, Tamat: tamat, Ingat: [30, 60, 90, 180].indexOf(num_(o.ingat)) >= 0 ? num_(o.ingat) : '', Oleh: me.nama, Masa: kini_()}; if (fail) d.Fail = fail;
    if (r) { if (r.Jenis === 'APC' && r.Email !== me.email && !me.owner) throw new Error('APC orang lain'); set_('Lesen', r._r, d); }
    else { if (apc && !fail) throw new Error('Upload salinan APC'); add_('Lesen', Object.assign({ID: id_('L'), Jenis: apc ? 'APC' : 'Klinik', Email: email, Aktif: 'Ya'}, d)); }
  });
  klBasi_(); return lesenSenarai_(me);
}
function lesenPadam_(me, id) { perlu_(me.owner || me.win === 'manager', 'Lesen'); kunci_(() => { const r = rows_('Lesen').find(x => x.ID === id); if (r) set_('Lesen', r._r, {Aktif: 'Tidak'}); }); klBasi_(); return lesenSenarai_(me); }

// ---------- CPD ----------
function cpdSenarai_(me, th, email) {
  perlu_(me.dr, 'CPD'); th = /^\d{4}$/.test(th) ? th : klIni_().slice(0, 4); const s = klSet_(), C = rows_('Cpd').filter(r => r.Tarikh.slice(0, 4) === th);
  const dr = me.owner ? klOrang_(['dr', 'owner']) : [{email: me.email, nama: me.nama}], e = me.owner && email ? email : me.email;
  return {th: th, sasaran: s.CPD_TARGET, owner: me.owner, saya: e, ringkas: dr.map(x => ({email: x.email, nama: x.nama, mata: r2_(C.filter(r => r.Email === x.email).reduce((a, r) => a + num_(r.Mata), 0))})),
    list: C.filter(r => r.Email === e).sort((a, b) => b.Tarikh.localeCompare(a.Tarikh)).map(r => ({id: r.ID, d: r.Tarikh, t: r.Tajuk, p: r.Penganjur, m: num_(r.Mata), f: !!r.Fail}))};
}
function cpdSimpan_(me, o) {
  perlu_(me.dr, 'CPD'); const t = klTeks_(o.tajuk, 120), m = num_(o.mata), d = klTkh_(o.tarikh); if (!t) throw new Error('Isi tajuk kursus'); if (!(m > 0) || m > 100) throw new Error('Isi mata CPD'); if (d > klIni_()) throw new Error('Tarikh belum sampai');
  const id = id_('P'), fail = o.foto ? klSimpan_(o.foto, 'CPD', me.nama + ' ' + d + ' ' + t) : '';
  kunci_(() => add_('Cpd', {ID: id, Email: me.email, Nama: me.nama, Tarikh: d, Tajuk: t, Penganjur: klTeks_(o.penganjur, 80), Mata: m, Fail: fail, Masa: kini_()}));
  return cpdSenarai_(me, d.slice(0, 4));
}
function cpdPadam_(me, id) { perlu_(me.dr, 'CPD'); let th = ''; kunci_(() => { const r = rows_('Cpd').find(x => x.ID === id); if (!r) return; if (r.Email !== me.email && !me.owner) throw new Error('CPD orang lain'); th = r.Tarikh.slice(0, 4); tab_('Cpd').deleteRow(r._r); }); return cpdSenarai_(me, th); }

// PROSmile PUSAT — 22. Cuti Dr: Dr mohon (2 minggu awal), pilih pengganti, pengganti setuju, owner lulus.
// V41: cuti lulus tanpa pengganti → Sesi kosong, Dr lain boleh cover (51_DrCover.gs).
// Status: Menunggu pengganti → Menunggu owner → Lulus / Tolak. Atau Ditolak pengganti / Batal.
const dcBentuk_ = r => ({id: r.ID, e: r.Email, n: r.Nama, mula: r.Mula, tamat: r.Tamat, sesi: r.Sesi, g: r.Ganti, gn: r.GantiNama, st: r.Status, sebab: r.Sebab, nota: r.Nota, w: r.Dibuat});
function drCuti_(me) {
  perlu_(me.dr, 'Cuti Dr'); const ini = klIni_(), s = klSet_(), R = rows_('DrCuti').filter(r => r.Tamat >= kalHari_(ini, -60));
  return {ini: ini, min: kalHari_(ini, s.CUTI_DR_HARI), awal: s.CUTI_DR_HARI, sesi: s.sesi, owner: me.owner, saya: me.email, dr: klOrang_(['dr', 'owner']).filter(x => x.email !== me.email),
    saya2: R.filter(r => r.Email === me.email).map(dcBentuk_).reverse(), minta: R.filter(r => r.Ganti === me.email && r.Status === 'Menunggu pengganti').map(dcBentuk_),
    semua: me.owner ? R.map(dcBentuk_).reverse() : R.filter(r => r.Status === 'Lulus' && r.Tamat >= ini).map(dcBentuk_),
    kosong: drKosong_(me), cover: R.filter(r => r.Ganti === me.email && r.Status === 'Lulus' && r.Tamat >= ini).map(dcBentuk_)};   // 51_DrCover
}
/** o = {mula, tamat, sesi, ganti (email), sebab} */
function drCutiMohon_(me, o) {
  perlu_(me.dr, 'Cuti Dr'); const s = klSet_(), m = klTkh_(o.mula), t = klTkh_(o.tamat || o.mula), ini = klIni_(), g = kecil_(o.ganti || ''), a = akses_();
  if (t < m) throw new Error('Tarikh tamat sebelum mula'); if (klHari_(ini, m) < s.CUTI_DR_HARI && !me.owner) throw new Error('Mohon sekurang-kurangnya ' + s.CUTI_DR_HARI + ' hari lebih awal. Untuk kecemasan, hubungi owner.');
  if (g && (!a[g] || ['dr', 'owner'].indexOf(a[g].win) < 0 || g === me.email)) throw new Error('Pilih Dr pengganti');   // tanpa pengganti: terus kepada owner, surgery Dr tu kosong
  if (rows_('DrCuti').some(r => r.Email === me.email && ['Batal', 'Tolak', 'Ditolak pengganti'].indexOf(r.Status) < 0 && r.Mula <= t && m <= r.Tamat)) throw new Error('Dah ada permohonan untuk tarikh ni');
  const id = id_('D'); kunci_(() => add_('DrCuti', {ID: id, Email: me.email, Nama: me.nama, Mula: m, Tamat: t, Sesi: klTeks_(o.sesi, 30), Ganti: g, GantiNama: g ? a[g].nama : '', Status: g ? 'Menunggu pengganti' : 'Menunggu owner', Sebab: klTeks_(o.sebab, 200), Dibuat: kini_()}));
  if (g) klKabar_([g], '•', 'Diminta ganti sesi', me.nama + ' minta anda ganti ' + hariKe_(m, t) + (o.sesi ? ' (' + o.sesi + ')' : '') + '. Jawab dalam Cuti Dr.');
  else klKabar_(klOrang_(['owner']).map(x => x.email), '•', 'Cuti Dr perlu kelulusan', me.nama + ', ' + hariKe_(m, t) + ', tiada pengganti');
  klBasi_(); return drCuti_(me);
}
function drCutiJawab_(me, id, ok, nota) {
  perlu_(me.dr, 'Cuti Dr'); let r;
  kunci_(() => { r = rows_('DrCuti').find(x => x.ID === id); if (!r || r.Ganti !== me.email) throw new Error('Permohonan tak dijumpai'); if (r.Status !== 'Menunggu pengganti') throw new Error('Dah dijawab'); set_('DrCuti', r._r, {Status: ok ? 'Menunggu owner' : 'Ditolak pengganti', Nota: klTeks_(nota, 200)}); });
  klKabar_([r.Email], ok ? '✓' : '!', ok ? 'Pengganti setuju' : 'Pengganti tak dapat', me.nama + (ok ? ' setuju ganti. Menunggu kelulusan owner.' : ' tak dapat ganti. Pilih Dr lain.') + (nota ? ' Nota: ' + nota : ''));
  if (ok) klKabar_(klOrang_(['owner']).map(x => x.email), '•', 'Cuti Dr perlu kelulusan', r.Nama + ', ' + hariKe_(r.Mula, r.Tamat) + ', diganti ' + me.nama);
  klBasi_(); return drCuti_(me);
}
function drCutiPutus_(me, id, ok, nota) {
  perlu_(me.owner, 'Cuti Dr'); let r;
  kunci_(() => { r = rows_('DrCuti').find(x => x.ID === id); if (!r) throw new Error('Permohonan tak dijumpai'); if (r.Status !== 'Menunggu owner') return; set_('DrCuti', r._r, {Status: ok ? 'Lulus' : 'Tolak', Putus: kini_(), Nota: [r.Nota, nota].filter(Boolean).join(' · ').slice(0, 300)}); });
  if (r.Status === 'Menunggu owner') { klKabar_([r.Email, r.Ganti].filter(Boolean), ok ? '✓' : '!', 'Cuti Dr ' + (ok ? 'diluluskan' : 'ditolak'), r.Nama + ', ' + hariKe_(r.Mula, r.Tamat) + (ok ? (r.GantiNama ? ', diganti ' + r.GantiNama : ', tanpa pengganti') : '') + (nota ? '. Nota: ' + nota : '')); kalBasi_(); }
  if (ok && r.Status === 'Menunggu owner' && !r.Ganti) { try { gerakDrKosong_(r); } catch (e) {} drCoverKabar_(r); }   // 51_DrCover: Dr lain boleh tekan Saya cover
  try { rsBasi_(); } catch (e) {}
  klBasi_(); return me.owner ? drCuti_(me) : true;
}
function drCutiBatal_(me, id) {
  perlu_(me.dr, 'Cuti Dr'); let r;
  kunci_(() => { r = rows_('DrCuti').find(x => x.ID === id); if (!r || r.Email !== me.email && !me.owner) throw new Error('Permohonan tak dijumpai'); if (['Batal', 'Tolak'].indexOf(r.Status) >= 0) return; if (r.Mula <= klIni_() && !me.owner) throw new Error('Cuti dah bermula. Hubungi owner.'); set_('DrCuti', r._r, {Status: 'Batal'}); });
  if (r.Status !== 'Menunggu pengganti') klKabar_([r.Ganti], '•', 'Cuti Dr dibatalkan', r.Nama + ', ' + hariKe_(r.Mula, r.Tamat) + '. Anda tak perlu ganti.');
  kalBasi_(); klBasi_(); return drCuti_(me);
}

// PROSmile PUSAT — 23. Meeting (owner tulis minit, semua sahkan hadir), poll, dan staf terbaik bulanan.
function meeting_(me) {
  const ini = klIni_(), H = rows_('Hadir2'), org = klOrang_(['staf', 'manager', 'dr']);
  const M = rows_('Meeting').sort((a, b) => b.Tarikh.localeCompare(a.Tarikh)).slice(0, 40).map(m => { const h = H.filter(x => x.MeetingID === m.ID); return {id: m.ID, d: m.Tarikh, w: m.Masa, t: m.Tajuk, ag: m.Agenda, minit: m.Minit, st: m.Status, hadir: h.map(x => x.Nama), saya: h.some(x => x.Email === me.email), n: h.length}; });
  return {ini: ini, owner: me.owner, org: me.owner ? org.length : 0, list: M, poll: pollSenarai_(me)};
}
/** o = {id, tarikh, masa, tajuk, agenda, minit, siap} */
function meetingSimpan_(me, o) {
  perlu_(me.owner, 'Meeting'); const t = klTeks_(o.tajuk, 100), d = klTkh_(o.tarikh); if (!t) throw new Error('Isi tajuk meeting'); let baru = false, siap = false;
  kunci_(() => {
    const r = o.id && rows_('Meeting').find(x => x.ID === o.id), x = {Tarikh: d, Masa: klTeks_(o.masa, 10), Tajuk: t, Agenda: klTeks_(o.agenda, 2000), Minit: klTeks_(o.minit, 8000), Status: o.siap ? 'Selesai' : 'Akan datang'};
    if (r) { siap = o.siap && r.Status !== 'Selesai'; set_('Meeting', r._r, x); } else { baru = true; siap = !!o.siap; add_('Meeting', Object.assign({ID: id_('M'), Oleh: me.nama, Dibuat: kini_()}, x)); }
  });
  const E = klOrang_(['staf', 'manager', 'dr']).map(x => x.email);
  if (baru && !o.siap) klKabar_(E, '•', 'Meeting: ' + t, hariKe_(d, d) + (o.masa ? ', ' + o.masa : '') + '. Tekan Saya hadir dalam Meeting.');
  if (siap) klKabar_(E, '•', 'Minit meeting: ' + t, String(o.minit || '').slice(0, 300));
  klBasi_(); return meeting_(me);
}
function meetingHadir_(me, id) {
  kunci_(() => { const m = rows_('Meeting').find(x => x.ID === id); if (!m) throw new Error('Meeting tak dijumpai'); if (!rows_('Hadir2').some(x => x.MeetingID === id && x.Email === me.email)) add_('Hadir2', {MeetingID: id, Email: me.email, Nama: me.nama, Masa: kini_()}); });
  klBasi_(); return meeting_(me);
}
function meetingPadam_(me, id) { perlu_(me.owner, 'Meeting'); kunci_(() => { rows_('Hadir2').filter(x => x.MeetingID === id).reverse().forEach(x => tab_('Hadir2').deleteRow(x._r)); const r = rows_('Meeting').find(x => x.ID === id); if (r) tab_('Meeting').deleteRow(r._r); }); klBasi_(); return meeting_(me); }

// ---------- Poll dan staf terbaik ----------
// Jenis Poll: pilihan bebas. Jenis Terbaik: pilihan = staf aktif, tak boleh undi diri sendiri. Siapa undi apa: owner sahaja nampak untuk Terbaik? Tidak: semua undi rahsia, owner nampak jumlah sahaja.
function pollSenarai_(me) {
  const ini = klIni_(), U = rows_('Undi');
  return rows_('Poll').reverse().slice(0, 30).filter(p => me.owner || klUntuk_(p, me)).map(p => {
    const u = U.filter(x => x.PollID === p.ID), buka = p.Status === 'Buka' && p.Tamat >= ini, pil = p.Pilihan.split('|'), kira = pil.map(x => ({p: x, n: u.filter(y => y.Pilihan === x).length})), saya = u.find(x => x.Email === me.email);
    const nampak = me.owner || !buka;
    return {id: p.ID, j: p.Jenis, t: p.Tajuk, pil: pil, tamat: p.Tamat, untuk: p.Untuk, buka: buka, n: u.length, saya: saya ? saya.Pilihan : '', kira: nampak ? kira.sort((a, b) => b.n - a.n) : null, sebab: me.owner ? u.filter(x => x.Sebab).map(x => ({p: x.Pilihan, s: x.Sebab})) : []};
  });
}
/** o = {jenis: 'Poll'|'Terbaik', tajuk, pilihan: [..], tamat, untuk: 'Staf'|'Dr'|'Semua'} */
function pollBuat_(me, o) {
  perlu_(me.owner, 'Poll'); const tb = o.jenis === 'Terbaik', tm = klTkh_(o.tamat); if (tm < klIni_()) throw new Error('Tarikh tutup dah lepas');
  let pil = tb ? klOrang_(['staf', 'manager']).map(x => x.nama) : (o.pilihan || []).map(x => klTeks_(x, 60).replace(/\|/g, '/')).filter(Boolean); pil = pil.filter((x, i) => pil.indexOf(x) === i);
  if (pil.length < 2) throw new Error('Sekurang-kurangnya 2 pilihan'); const t = tb ? 'Staf terbaik ' + blnNama2_(o.bulan || klIni_().slice(0, 7)) : klTeks_(o.tajuk, 120); if (!t) throw new Error('Isi soalan');
  const untuk = tb ? 'Staf' : ['Staf', 'Dr', 'Semua'].indexOf(o.untuk) >= 0 ? o.untuk : 'Semua';
  kunci_(() => add_('Poll', {ID: id_('V'), Jenis: tb ? 'Terbaik' : 'Poll', Tajuk: t, Pilihan: pil.join('|'), Tamat: tm, Untuk: untuk, Status: 'Buka', Oleh: me.nama, Dibuat: kini_()}));
  klKabar_(klOrang_(untuk === 'Dr' ? ['dr'] : untuk === 'Staf' ? ['staf', 'manager'] : ['staf', 'manager', 'dr']).map(x => x.email), '•', tb ? 'Undi staf terbaik' : 'Poll baru', t + '. Tutup ' + hariKe_(tm, tm) + '.');
  klBasi_(); return meeting_(me);
}
const blnNama2_ = b => ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'][Number(b.slice(5, 7)) - 1] + ' ' + b.slice(0, 4);
function pollUndi_(me, id, pilihan, sebab) {
  kunci_(() => {
    const p = rows_('Poll').find(x => x.ID === id); if (!p || p.Status !== 'Buka' || p.Tamat < klIni_()) throw new Error('Poll dah tutup'); if (!klUntuk_(p, me)) throw new Error('Poll ni bukan untuk anda');
    if (p.Pilihan.split('|').indexOf(pilihan) < 0) throw new Error('Pilih satu'); if (p.Jenis === 'Terbaik' && pilihan === me.nama) throw new Error('Tak boleh undi diri sendiri');
    const r = rows_('Undi').find(x => x.PollID === id && x.Email === me.email), d = {Pilihan: pilihan, Sebab: klTeks_(sebab, 200), Masa: kini_()};
    if (r) set_('Undi', r._r, d); else add_('Undi', Object.assign({PollID: id, Email: me.email}, d));
  });
  klBasi_(); return meeting_(me);
}
function pollTutup_(me, id) {
  perlu_(me.owner, 'Poll'); let p; kunci_(() => { p = rows_('Poll').find(x => x.ID === id); if (p) set_('Poll', p._r, {Status: 'Tutup'}); });
  if (p && p.Jenis === 'Terbaik') { const u = rows_('Undi').filter(x => x.PollID === id), k = {}; u.forEach(x => { k[x.Pilihan] = (k[x.Pilihan] || 0) + 1; }); const top = Object.keys(k).sort((a, b) => k[b] - k[a])[0]; if (top) klKabar_(klOrang_(['staf', 'manager', 'dr', 'owner']).map(x => x.email), '★', p.Tajuk, 'Tahniah ' + top + '!'); }
  klBasi_(); return meeting_(me);
}

// PROSmile PUSAT — 24. Kerosakan, kelulusan cuti, scorecard Dr, laporan bulanan, director fee.

// ---------- Kerosakan (owner + manager) ----------
function rosak_(me) {
  perlu_(me.owner || me.win === 'manager', 'Kerosakan'); const ini = klIni_();
  const L = hr_('Rosak').d.filter(r => r.Perkara).map(r => ({id: String(r.ID), d: tkh_(r.Tarikh), n: String(r.Nama || ''), t: String(r.Perkara), tahap: String(r.Tahap || ''), st: String(r.Status || 'Baru'), nota: String(r['Catatan Dr'] || ''), g: !!String(r.Gambar || '').match(/[-\w]{20,}/)}));
  return {ini: ini, buka: L.filter(x => x.st !== 'Selesai').sort((a, b) => a.d.localeCompare(b.d)), siap: L.filter(x => x.st === 'Selesai').sort((a, b) => b.d.localeCompare(a.d)).slice(0, 40)};
}
function rosakStatus_(me, id, st, nota) {
  perlu_(me.owner || me.win === 'manager', 'Kerosakan'); if (['Dalam tindakan', 'Selesai'].indexOf(st) < 0) throw new Error('Status tak betul'); nota = klTeks_(nota, 200);
  kunci_(() => { const T = hr_('Rosak'), r = T.d.find(z => String(z.ID) === id); if (!r) throw new Error('Laporan tak dijumpai'); if (r.Status === st) return; hrSet_(T, r._r, Object.assign({Status: st}, nota ? {'Catatan Dr': nota} : {})); hrKabar_(kecil_(r.Email), st === 'Selesai' ? '✓' : '•', 'Laporan rosak: ' + st, r.Perkara + (nota ? ' · ' + nota : '')); });
  return rosak_(me);
}
function rosakGambar_(me, id) {
  perlu_(me.owner || me.win === 'manager', 'Kerosakan'); const r = hr_('Rosak').d.find(z => String(z.ID) === id), f = r && String(r.Gambar || '').match(/[-\w]{20,}/); if (!f) throw new Error('Tiada gambar'); return klFailData_(f[0]);
}

// ---------- Kelulusan cuti (owner): staf + Dr dalam satu tempat ----------
function kelulusan_(me) {
  perlu_(me.owner, 'Kelulusan cuti'); const ini = klIni_(), had = kalHari_(ini, -60);
  const C = hr_('Cuti').d.filter(r => r.ID && (r.Status === 'Menunggu' || tkh_(r.Tamat) >= had)).map(r => ({id: 'cuti|' + r.ID, n: String(r.Nama), j: String(r.Jenis), mula: tkh_(r.Mula), tamat: tkh_(r.Tamat), hari: num_(r.Hari), st: String(r.Status), d: String(r.Butiran || ''), bukti: !!r.Bukti, w: tkh_(r.Dimohon)}));
  const T = hr_('Tukar').d.filter(r => r.ID && (r.Status === 'Menunggu Dr' || tkh_(r['Off dari']) >= had)).map(r => ({id: 'tukar|' + r.ID, n: r['Nama dari'] + ' ⇄ ' + r['Nama dengan'], j: 'Tukar off', mula: tkh_(r['Off dari']), tamat: tkh_(r['Off dengan']), st: r.Status === 'Menunggu Dr' ? 'Menunggu' : String(r.Status), d: ''}));
  const D = rows_('DrCuti').filter(r => r.Status === 'Menunggu owner' || r.Tamat >= had).map(r => ({id: 'drcuti|' + r.ID, n: r.Nama, j: 'Cuti Dr' + (r.Sesi ? ' (' + r.Sesi + ')' : ''), mula: r.Mula, tamat: r.Tamat, st: r.Status === 'Menunggu owner' ? 'Menunggu' : r.Status, d: 'Ganti: ' + (r.GantiNama || '-') + (r.Sebab ? ' · ' + r.Sebab : '')}));
  const L = C.concat(T, D), m = L.filter(x => x.st === 'Menunggu');
  return {ini: ini, tunggu: m.sort((a, b) => a.mula.localeCompare(b.mula)), depan: L.filter(x => /lulus/i.test(x.st) && x.tamat >= ini).sort((a, b) => a.mula.localeCompare(b.mula)), lepas: L.filter(x => x.st !== 'Menunggu' && !(/lulus/i.test(x.st) && x.tamat >= ini)).sort((a, b) => b.mula.localeCompare(a.mula)).slice(0, 40)};
}

// ---------- Scorecard Dr ----------
const drNama_ = email => { const a = akses_()[email] || {}; return (a.mod && a.mod.bayaran && a.mod.bayaran.doktor) || a.nama || ''; };
function skor_(me, b, email) {
  perlu_(me.dr, 'Scorecard'); const ini = klIni_(); b = semakBln_(b || ini.slice(0, 7)); const e = me.owner && email ? kecil_(email) : me.email, nama = drNama_(e), s = klSet_(), out = {bulan: b, email: e, nama: nama, owner: me.owner, gagal: []};
  if (me.owner) out.dr = klOrang_(['dr', 'owner']).map(x => ({email: x.email, nama: x.nama}));
  const sebulan = m => { const H = jadual_('bayaran', 'Harian').filter(r => String(r.Doktor) === nama && tkh_(r.Tarikh).slice(0, 7) === m); return {hari: H.length, pesakit: H.reduce((a, r) => a + num_(r['Bil Pesakit']), 0), sales: r2_(H.reduce((a, r) => a + num_(r['Sales (RM)']), 0)), net: r2_(H.reduce((a, r) => a + num_(r['Net (RM)']), 0)), bayar: r2_(H.reduce((a, r) => a + num_(r['Dibayar (RM)']), 0)), komisen: H.filter(r => /komisen/i.test(String(r.Cara))).length, H: H}; };
  try { const x = sebulan(b), y = sebulan(blnTambah_(b, -1)), w = [0, 0, 0, 0, 0, 0, 0]; x.H.forEach(r => { const d = tkh_(r.Tarikh).split('-').map(Number); w[new Date(Date.UTC(d[0], d[1] - 1, d[2])).getUTCDay()] += num_(r['Sales (RM)']); }); delete x.H; delete y.H; out.gaji = x; out.lalu = y; out.hari = w.map(r2_); } catch (er) { out.gagal.push('Gaji Dr'); }
  try { const Q = jadual_('quotation', 'Quotes').filter(r => kecil_(r['Doktor Email']) === e && tkh_(r.Tarikh).slice(0, 7) === b && ['Draf', 'Versi lama'].indexOf(String(r.Status)) < 0), ok = Q.filter(r => /setuju|sebahagian/i.test(r.Status)).length, tak = Q.filter(r => /tak teruskan|tamat/i.test(r.Status)).length; out.quote = {n: Q.length, ok: ok, tak: tak, tunggu: Q.length - ok - tak, kadar: ok + tak ? Math.round(ok / (ok + tak) * 100) : null}; } catch (er) { out.gagal.push('Quotation'); }
  const C = rows_('Cpd').filter(r => r.Email === e && r.Tarikh.slice(0, 4) === b.slice(0, 4)); out.cpd = {mata: r2_(C.reduce((a, r) => a + num_(r.Mata), 0)), sasaran: s.CPD_TARGET};
  const A = rows_('Lesen').filter(r => r.Jenis === 'APC' && r.Email === e && r.Aktif !== 'Tidak').sort((x, y) => y.Tamat.localeCompare(x.Tamat))[0]; out.apc = A ? {tamat: A.Tamat, baki: klHari_(ini, A.Tamat)} : null;
  out.kes = {post: rows_('Kes').filter(r => r.Email === e && r.Dibuat.slice(0, 7) === b).length, komen: rows_('KesKomen').filter(r => r.Email === e && r.Masa.slice(0, 7) === b).length};
  out.cuti = rows_('DrCuti').filter(r => r.Email === e && r.Status === 'Lulus' && r.Mula.slice(0, 7) === b).length; out.ganti = rows_('DrCuti').filter(r => r.Ganti === e && r.Status === 'Lulus' && r.Mula.slice(0, 7) === b).length;
  return out;
}

// ---------- Laporan bulanan (owner) ----------
function laporan_(me, b) {
  perlu_(me.owner, 'Laporan'); const ini = klIni_(); b = semakBln_(b || ini.slice(0, 7)); const o = {bulan: b, gagal: []}, cuba = (n, f) => { try { f(); } catch (e) { o.gagal.push(n); } }, dlm = d => tkh_(d).slice(0, 7) === b;
  cuba('Gaji Dr', () => { const H = jadual_('bayaran', 'Harian').filter(r => dlm(r.Tarikh)), D = {}; H.forEach(r => { const k = String(r.Doktor), x = D[k] = D[k] || {n: k, hari: 0, pesakit: 0, sales: 0, bayar: 0}; x.hari++; x.pesakit += num_(r['Bil Pesakit']); x.sales = r2_(x.sales + num_(r['Sales (RM)'])); x.bayar = r2_(x.bayar + num_(r['Dibayar (RM)'])); }); o.dr = Object.keys(D).map(k => D[k]).sort((a, c) => c.sales - a.sales); o.sales = r2_(o.dr.reduce((a, x) => a + x.sales, 0)); o.pesakit = o.dr.reduce((a, x) => a + x.pesakit, 0); o.hariBuka = Object.keys(H.reduce((a, r) => (a[tkh_(r.Tarikh)] = 1, a), {})).length; });
  cuba('Ledger', () => { if (!ldId_()) return; const L = ledgerBulan_(me, b); o.ledger = {masuk: L.jm, keluar: L.jk, kat: L.kat.slice(0, 6), panel: L.panel.rm, belum: L.buat.belum.length}; });
  cuba('Gaji staf', () => { const S = rows_('Slip').filter(r => r.Bulan === b); o.gajiStaf = {n: S.length, net: r2_(S.reduce((a, r) => a + num_(r.Net), 0)), caruman: r2_(S.reduce((a, r) => a + num_(r.Caruman), 0)), status: (rows_('GajiBulan').find(r => r.Bulan === b) || {}).Status || 'Belum'}; });
  cuba('Kehadiran', () => { const H = hr_('Hadir').d.filter(r => dlm(r.Tarikh)), C = hr_('Cuti').d.filter(r => /lulus/i.test(r.Status) && dlm(r.Mula)), S = {}; H.forEach(r => { const k = String(r.Nama), x = S[k] = S[k] || {n: k, hadir: 0, lewat: 0, minit: 0, cuti: 0, mc: 0}; x.hadir++; if (num_(r['Lewat minit']) > 0) { x.lewat++; x.minit += num_(r['Lewat minit']); } }); C.forEach(r => { const k = String(r.Nama), x = S[k] = S[k] || {n: k, hadir: 0, lewat: 0, minit: 0, cuti: 0, mc: 0}; if (r.Jenis === 'MC') x.mc += num_(r.Hari); else x.cuti += num_(r.Hari); }); o.staf = Object.keys(S).map(k => S[k]).sort((a, c) => a.n.localeCompare(c.n)); o.rosak = hr_('Rosak').d.filter(r => r.Perkara && dlm(r.Tarikh)).length; });
  cuba('CS', () => { const bil = tab => { const v = buku_(MODUL.cs.id).getSheetByName(tab); if (!v || v.getLastRow() < 2) return 0; const d = v.getDataRange().getValues(), h = d.shift().map(x => String(x).toLowerCase()), i = h.findIndex(x => /^(created|tarikh|date|masa|timestamp|dibuat)/.test(x)); return i < 0 ? d.length : d.filter(r => tkh_(r[i]).slice(0, 7) === b).length; }; o.cs = {leads: bil('Leads'), fta: bil('FTA')}; });
  cuba('Quotation', () => { const Q = jadual_('quotation', 'Quotes').filter(r => dlm(r.Tarikh) && ['Draf', 'Versi lama'].indexOf(String(r.Status)) < 0); o.quote = {n: Q.length, ok: Q.filter(r => /setuju|sebahagian/i.test(r.Status)).length, tak: Q.filter(r => /tak teruskan|tamat/i.test(r.Status)).length}; });
  cuba('Stock', () => { const C = jadual_('stock', 'Checkouts').filter(r => r.ID && dlm(r.Tarikh)); o.stock = {checkout: C.length, rm: r2_(C.reduce((a, r) => a + num_(r.Jumlah), 0))}; });
  o.klinik = {kes: rows_('Kes').filter(r => r.Dibuat.slice(0, 7) === b).length, meeting: rows_('Meeting').filter(r => r.Tarikh.slice(0, 7) === b).length};
  return o;
}

// ---------- Director fee (owner): apa yang owner patut dapat ikut kiraan Gaji Dr, berbanding fee tetap ----------
function directorFee_(me, th) {
  perlu_(me.owner, 'Director fee'); const s = klSet_(), ini = klIni_(); th = /^\d{4}$/.test(th) ? th : ini.slice(0, 4); const nama = s.DR_OWNER, H = jadual_('bayaran', 'Harian').filter(r => String(r.Doktor) === nama && tkh_(r.Tarikh).slice(0, 4) === th), L = [];
  for (let m = 1; m <= 12; m++) { const b = th + '-' + ('0' + m).slice(-2); if (b > ini.slice(0, 7)) break; const x = H.filter(r => tkh_(r.Tarikh).slice(0, 7) === b), dapat = r2_(x.reduce((a, r) => a + num_(r['Dibayar (RM)']), 0)); if (x.length) L.push({b: b, hari: x.length, sales: r2_(x.reduce((a, r) => a + num_(r['Sales (RM)']), 0)), dapat: dapat, fee: s.DIR_FEE, lebih: r2_(dapat - s.DIR_FEE)}); }   // bulan tanpa data tak dikira
  return {th: th, nama: nama, fee: s.DIR_FEE, list: L, jumlah: r2_(L.reduce((a, x) => a + x.lebih, 0))};
}

// PROSmile PUSAT — 25. Roster v2: siapa bertugas, cukup orang ke, ikut jam.
// Data roster kekal dalam Sheet Staf HR: Mingguan (corak) dan Agihan (tarikh khas), supaya roster HR dan clock in ikut sama.
// Kolum baru "Masa" (contoh 9.45-6.45) ditambah oleh setup. Tempat kerja disimpan dalam kolum Duty: Counter, S1, S2, S3, Lab, Manager.
// Pergerakan (kerja luar, lunch awal, balik awal) dan Tukar RD disimpan dalam Pusat.

/* ---------- masa ---------- */
/** "9.45" → 585 minit. Jam 1-7 tanpa am/pm dikira petang. "14:00" pun boleh. */
function rsMin_(s, petang) {
  const m = String(s || '').trim().toLowerCase().match(/^(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm|pagi|petang|malam)?$/); if (!m) return null;
  let h = Number(m[1]), n = Number(m[2] || 0); if (h > 23 || n > 59) return null;
  if (/pm|petang|malam/.test(m[3] || '') && h < 12) h += 12; else if (!m[3] && h >= 1 && h <= 7) h += 12; else if (!m[3] && petang && h < 12 && h * 60 + n < petang) h += 12;
  return h * 60 + n;
}
/** "9.45-6.45" → [585, 1125]. */
function rsJulat_(s) {
  const p = String(s || '').split(/\s*[-–]\s*|\s+hingga\s+|\s+to\s+/i); if (p.length !== 2) return null;
  const a = rsMin_(p[0]); if (a === null) return null; let b = rsMin_(p[1], a); if (b === null) return null; if (b <= a) b += 12 * 60; return b > 24 * 60 ? null : [a, b];
}
const rsJam_ = m => { const h = Math.floor(m / 60), n = m % 60, h12 = h > 12 ? h - 12 : h; return h12 + '.' + (n < 10 ? '0' : '') + n; };
const rsTeksMasa_ = j => j ? rsJam_(j[0]) + '–' + rsJam_(j[1]) : '';
const rsHariNama_ = d => { const q = d.split('-').map(Number); return HARI_[new Date(Date.UTC(q[0], q[1] - 1, q[2])).getUTCDay()]; };

/* ---------- tempat ---------- */
function rsSurg_() { return String(klSet_().SURGERY).split(',').map(x => x.trim().toUpperCase()).filter(Boolean); }
/** Duty / Seksyen / window → C, S1.., S, L, M. */
function rsTempat_(duty, win, bahagian) {
  const s = String(duty || '').trim(), u = s.toUpperCase().replace(/\s+/g, '');
  if (/^S\d$/.test(u)) return u; const m = u.match(/^SURGERY(\d)$/); if (m) return 'S' + m[1];
  if (u === 'WFH') return 'W';   // kerja dari rumah (Manager / owner sahaja)
  if (/KAUNTER|COUNTER/.test(u)) return 'C'; if (/LAB/.test(u)) return 'L'; if (/SURGERY|BEDAH/.test(u)) return 'S';
  if (win === 'manager') return 'M'; if (win === 'dr') return 'S';
  const b = String(bahagian || '').toUpperCase(); return /KAUNTER|COUNTER/.test(b) ? 'C' : /LAB/.test(b) ? 'L' : /SURGERY/.test(b) ? 'S' : 'C';
}
const RS_NAMA = {C: 'Counter', L: 'Lab', M: 'Manager', S: 'Surgery', W: 'WFH'};
const rsNamaTempat_ = t => RS_NAMA[t] || (t.charAt(0) === 'S' ? 'Surgery ' + t.slice(1) : t);

/* ---------- data asas (dibaca sekali setiap panggilan) ---------- */
/** ikutOwner = true: owner sentiasa disenaraikan (untuk Susun roster / Ubah jadual), supaya owner yang juga Dr boleh set jadual sendiri. */
function rsCtx_(ikutOwner) {
  const a = akses_(), s = klSet_(), mg = hr_('Mingguan'), ag = hr_('Agihan');
  const dlmRoster = e => mg.d.some(r => kecil_(r.Email) === e) || ag.d.some(r => kecil_(r.Email) === e);   // owner masuk roster kalau dia ada jadual sendiri (owner yang juga Dr)
  const org = Object.keys(a).filter(e => a[e].aktif && (['staf', 'manager', 'dr'].indexOf(a[e].win) >= 0 || a[e].win === 'owner' && (ikutOwner || dlmRoster(e)))).map(e => ({e: e, n: a[e].nama, win: a[e].win === 'owner' ? 'dr' : a[e].win, bhg: a[e].bahagian}));
  const ev = hr_('Kalendar').d.map(r => ({d: tkh_(r.Tarikh), j: String(r.Jenis || 'Event'), t: String(r.Tajuk || '')})).filter(x => x.d);
  const asal = rsJulat_(s.MASA_ASAL) || [585, 1125], ptg = rsMin_(s.PETANG_MULA) || 840;
  return {a: a, s: s, org: org, mg: mg.d, ag: ag.d, ev: ev, cuti: hr_('Cuti').d.filter(r => /lulus/i.test(r.Status)), drc: rows_('DrCuti').filter(r => r.Status === 'Lulus'),
    gerak: rows_('Gerak').filter(r => r.Status === 'Lulus'), asal: asal, ptg: ptg, surg: rsSurg_(), labTutup: String(s.LAB_TUTUP).split(',').map(x => x.trim()).filter(Boolean)};
}
/** Susunan satu orang pada satu tarikh: Agihan tarikh tu → Mingguan hari tu. */
function rsBaris_(C, e, d) {
  const ag = C.ag.find(r => tkh_(r.Tarikh) === d && kecil_(r.Email) === e); if (ag) return ag;
  const h = rsHariNama_(d); return C.mg.find(r => r.Hari === h && kecil_(r.Email) === e) || null;
}
const rsAdaAgihan_ = (C, d) => C.ag.some(r => tkh_(r.Tarikh) === d);

/** Satu hari: siapa, di mana, masa, pergerakan, kiraan. */
function rsHari_(C, d, buang) {
  const hari = rsHariNama_(d), E = C.ev.filter(x => x.d === d), tutup = E.some(x => /^Klinik tutup/.test(x.j)), ph = E.some(x => /^Cuti umum/.test(x.j)), sh = E.some(x => /^Cuti sekolah/.test(x.j));
  const agHari = rsAdaAgihan_(C, d), org = [];
  C.org.forEach(p => {
    if (buang && buang === p.e) return;
    const o = {e: p.e, n: p.n, win: p.win, st: 'RD', jenis: '', t: '', masa: null, asal: '', gerak: []};
    const dc = p.win === 'dr' && C.drc.find(r => r.Email === p.e && r.Mula <= d && d <= r.Tamat);
    const cu = C.cuti.find(r => kecil_(r.Email) === p.e && tkh_(r.Mula) <= d && d <= tkh_(r.Tamat));
    const r = rsBaris_(C, p.e, d), ikutCorak = r && C.mg.indexOf(r) >= 0;
    o.asal = rsTempat_((C.mg.find(z => z.Hari === hari && kecil_(z.Email) === p.e) || {}).Duty, p.win, p.bhg);
    if (r) { o.t = rsTempat_(r.Duty, p.win, p.bhg); o.masa = rsJulat_(r.Masa) || C.asal; }
    if (tutup) { o.st = 'Tutup'; }
    else if (dc) { o.st = 'Cuti'; o.jenis = 'Cuti Dr'; if (dc.GantiNama) org.push({e: dc.Ganti, n: dc.GantiNama, win: 'dr', st: 'Kerja', jenis: 'Ganti ' + p.n, t: o.t, masa: o.masa, asal: o.t, gerak: []}); }
    else if (cu) { o.st = 'Cuti'; o.jenis = String(cu.Jenis || 'Cuti'); }
    else if (r && r.Status === 'Kerja' && !(ph && ikutCorak && !agHari)) o.st = 'Kerja';
    o.gerak = C.gerak.filter(g => g.Email === p.e && g.Tarikh === d).map(g => ({id: g.ID, j: g.Jenis, j2: [rsMin_(g.Dari), rsMin_(g.Hingga, rsMin_(g.Dari))], sebab: g.Sebab, tin: g.TanpaIn === 'Ya', tout: g.TanpaOut === 'Ya'}));
    org.push(o);
  });
  return Object.assign({d: d, hari: hari, tutup: tutup, ph: ph, sh: sh, ev: E.filter(x => !/^(Klinik tutup|Cuti umum|Cuti sekolah)/.test(x.j)).map(x => x.t || x.j), phNama: E.filter(x => /^Cuti umum/.test(x.j)).map(x => x.t).join(', '), org: org}, rsKira_(C, d, org, tutup));
}
/** Ada di klinik pada minit m? */
function rsAda_(o, m) {
  if (o.st !== 'Kerja' || !o.masa || m < o.masa[0] || m >= o.masa[1]) return false;
  return !o.gerak.some(g => g.j2[0] !== null && g.j2[1] !== null && m >= g.j2[0] && m < g.j2[1]);
}
/** Kiraan cukup orang. Slot 15 minit dari 7 pagi hingga 11 malam. */
function rsKira_(C, d, org, tutup) {
  const out = {st: {C: 'g', S: 'g', L: 'g'}, amaran: [], surg: [], kira: {}};
  if (tutup) { out.st = {C: 'x', S: 'x', L: 'x'}; return out; }
  const dr = org.filter(o => o.win === 'dr' && o.st === 'Kerja'), staf = org.filter(o => o.win !== 'dr'), slot = [];
  for (let m = 420; m < 1380; m += 15) slot.push(m);
  const buka = slot.filter(m => dr.some(o => rsAda_(o, m)) || staf.some(o => rsAda_(o, m)));
  const julat = l => { if (!l.length) return ''; const g = []; let a = l[0], b = l[0]; l.slice(1).forEach(m => { if (m === b + 15) b = m; else { g.push([a, b + 15]); a = b = m; } }); g.push([a, b + 15]); return g.map(rsTeksMasa_).join(', '); };
  // Counter: ikut minimum pagi / petang sepanjang klinik buka (ikut masa Dr, kalau tiada Dr ikut staf)
  const bukaDr = slot.filter(m => dr.some(o => rsAda_(o, m))), jam = bukaDr.length ? bukaDr : buka, s = C.s;
  const cKos = [], cKur = [];
  jam.forEach(m => { const n = staf.filter(o => o.t === 'C' && rsAda_(o, m)).length, min = m < C.ptg ? s.MIN_COUNTER_PAGI : s.MIN_COUNTER_PETANG; if (n === 0 && min > 0) cKos.push(m); else if (n < min) cKur.push(m); });
  if (cKos.length) { out.st.C = 'r'; out.amaran.push('Counter kosong ' + julat(cKos)); } else if (cKur.length) { out.st.C = 'a'; out.amaran.push('Counter kurang orang ' + julat(cKur)); }
  out.kira.C = {pagi: Math.max(0, ...jam.filter(m => m < C.ptg).map(m => staf.filter(o => o.t === 'C' && rsAda_(o, m)).length)), petang: Math.max(0, ...jam.filter(m => m >= C.ptg).map(m => staf.filter(o => o.t === 'C' && rsAda_(o, m)).length))};
  // Surgery: setiap Dr yang ada perlu seorang staf dalam surgery yang sama
  // Duty lama "Surgery" (tanpa nombor): Dr ambil surgery yang belum ada Dr, staf ambil surgery yang ada Dr tapi belum ada staf
  dr.filter(o => C.surg.indexOf(o.t) < 0).forEach(o => { const k = C.surg.find(z => !dr.some(x => x !== o && x.t === z)); if (k) { o.t = k; o.auto = 1; } });
  staf.filter(o => o.st === 'Kerja' && o.t === 'S').forEach(o => { const k = C.surg.find(z => dr.some(x => x.t === z) && !staf.some(x => x !== o && x.t === z && x.st === 'Kerja')) || C.surg.find(z => dr.some(x => x.t === z)); if (k) { o.t = k; o.auto = 1; } });
  let sR = 0, sA = 0; const sx = {};
  C.surg.forEach(k => { sx[k] = {k: k, dr: dr.filter(o => o.t === k), staf: staf.filter(o => o.t === k && o.st === 'Kerja')}; });
  dr.filter(o => C.surg.indexOf(o.t) < 0).forEach(o => { const k = o.t && o.t !== 'S' ? o.t : 'S?'; (sx[k] = sx[k] || {k: k, dr: [], staf: []}).dr.push(o); });
  Object.keys(sx).forEach(k => {
    const x = sx[k], perlu = slot.filter(m => x.dr.some(o => rsAda_(o, m))), tiada = perlu.filter(m => !x.staf.some(o => rsAda_(o, m)));
    const kosongDr = org.filter(o => o.win === 'dr' && o.st === 'Cuti' && o.t === k);
    if (!x.dr.length && !kosongDr.length && !x.staf.length) return;
    let st = 'g'; if (perlu.length && tiada.length === perlu.length) { st = 'r'; sR++; } else if (tiada.length) { st = 'a'; sA++; }
    if (tiada.length) out.amaran.push(k + ' tiada staf ' + julat(tiada));
    out.surg.push({k: k, st: st, masa: perlu.length ? julat(perlu) : '', dr: x.dr.map(o => o.n + rsGerakTeks_(o)), staf: x.staf.map(o => o.n + rsGerakTeks_(o)), tiadaDr: !x.dr.length, nota: kosongDr.map(o => o.n + ' ' + o.jenis.toLowerCase()).join(', ')});
  });
  out.st.S = sR ? 'r' : sA ? 'a' : 'g';
  out.kira.S = {dr: dr.length, staf: staf.filter(o => o.st === 'Kerja' && o.t && o.t.charAt(0) === 'S').length};
  // Lab: minimum sehari, kecuali hari lab tutup
  const lab = staf.filter(o => o.t === 'L' && o.st === 'Kerja' && o.masa && slot.some(m => rsAda_(o, m))).length;
  if (C.labTutup.indexOf(rsHariNama_(d)) >= 0) out.st.L = 'x';
  else if (lab === 0 && s.MIN_LAB > 0) { out.st.L = 'r'; out.amaran.push('Lab tiada staf'); } else if (lab < s.MIN_LAB) { out.st.L = 'a'; out.amaran.push('Lab kurang orang'); }
  out.kira.L = {n: lab, min: s.MIN_LAB, tutup: out.st.L === 'x'};
  return out;
}
const rsGerakTeks_ = o => o.gerak.length ? ' (' + o.gerak.map(g => g.j.toLowerCase() + ' ' + rsJam_(g.j2[0]) + '–' + rsJam_(g.j2[1])).join(', ') + ')' : '';

/* ---------- API: bulan, hari, semak cuti, ringkasan ---------- */
function rosterBulan_(me, ym) {
  const ini = klIni_(); ym = /^\d{4}-\d{2}$/.test(ym) ? ym : ini.slice(0, 7);
  if (PropertiesService.getScriptProperties().getProperty('kalPH') !== '2027') try { kalPH_(); } catch (e) {}
  if (PropertiesService.getScriptProperties().getProperty('kalSH26') !== '1') try { kalSH26_(); } catch (e) {}   // cuti sekolah Dis 2026   // isi cuti umum 2027 sekali, tak perlu run setup semula
  const c = CacheService.getScriptCache(), G = rsG_(), k = 'rsb' + ym + G; let z = c.get(k);
  if (!z) {
    const C = rsCtx_(), p = ym.split('-').map(Number), dow = (new Date(Date.UTC(p[0], p[1] - 1, 1)).getUTCDay() + 6) % 7, mula = kalHari_(ym + '-01', -dow), H = [], D = {}, GM = rows_('Gerak');
    for (let i = 0; i < 42; i++) {
      const d = kalHari_(mula, i), x = rsHari_(C, d); H.push({d: d, st: x.st, ph: x.ph, sh: x.sh, tutup: x.tutup, ev: x.ev.length > 0, am: x.amaran.length, m: mgMalam_(C, x), fl: mgFlag_(C, x).length});   // m = buka malam, fl = bil. tak cukup orang (30_Minggu.gs)
      D['rsh' + d + G] = JSON.stringify({x: x, gm: GM.filter(g => g.Tarikh === d && g.Status !== 'Batal' && g.Status !== 'Ditolak'), surg: C.surg});   // butiran hari disimpan sekali: tekan tarikh jadi segera
    }
    z = JSON.stringify({ym: ym, mula: mula, hari: H}); c.put(k, z, RS_TTL); try { c.putAll(D, RS_TTL); } catch (e) {}
  }
  const tb = rsTerbitIsnin_(), o = Object.assign(JSON.parse(z), {ini: ini, boleh: me.owner || me.win === 'manager', terbitHingga: tb ? kalHari_(tb, 6) : ''});
  if (o.boleh) mgStatusBulan_(o);   // V33.6: status hari (belum / simpan / terbit) + butang terbit setiap minggu (30_Minggu.gs)
  if (o.boleh) { const ini4 = kalHari_(ini, 120); o.depan = hr_('Kalendar').d.map(r => ({d: tkh_(r.Tarikh), j: String(r.Jenis || 'Event'), t: String(r.Tajuk || '')})).filter(x => x.d >= ini && x.d <= ini4).sort((a, b) => a.d.localeCompare(b.d)); }
  return o;
}
function rosterHari_(me, d) {
  d = klTkh_(d); const boleh = me.owner || me.win === 'manager', c = CacheService.getScriptCache(), k = 'rsh' + d + rsG_(); let z = c.get(k);
  if (z) z = JSON.parse(z); else { const C = rsCtx_(); z = {x: rsHari_(C, d), gm: rows_('Gerak').filter(g => g.Tarikh === d && g.Status !== 'Batal' && g.Status !== 'Ditolak'), surg: C.surg}; try { c.put(k, JSON.stringify(z), RS_TTL); } catch (e) {} }
  const x = z.x, C = {surg: z.surg};
  const sem = o => ({e: boleh ? o.e : '', n: o.n, win: o.win, st: o.st, jenis: o.jenis, t: o.t, tn: o.t ? rsNamaTempat_(o.t) : '', masa: rsTeksMasa_(o.masa), cover: o.st === 'Kerja' && o.asal && o.asal !== 'S' && !o.auto && o.t !== o.asal && o.win !== 'dr' ? 'cover dari ' + rsNamaTempat_(o.asal) : '', saya: o.e === me.email,
    gerak: o.gerak.map(g => ({j: g.j, masa: rsJam_(g.j2[0]) + '–' + rsJam_(g.j2[1]), sebab: boleh || o.e === me.email ? g.sebab : ''}))});
  const gm = z.gm.filter(g => boleh || g.Email === me.email || g.Status === 'Lulus');
  const tb = rsTerbitIsnin_();
  return {d: d, draf: !tb || d > kalHari_(tb, 6), hari: x.hari, ph: x.ph, phNama: x.phNama, sh: x.sh, tutup: x.tutup, ev: x.ev, st: x.st, amaran: x.amaran, kira: x.kira, surg: x.surg, boleh: boleh,
    org: x.org.map(sem), gerak: gm.map(g => ({id: g.ID, n: g.Nama, j: g.Jenis, masa: g.Dari + '–' + g.Hingga, sebab: boleh || g.Email === me.email ? g.Sebab : '', st: g.Status, tin: g.TanpaIn === 'Ya', tout: g.TanpaOut === 'Ya'})),
    tempat: ['C'].concat(C.surg, ['L', 'M']).map(t => ({k: t, n: rsNamaTempat_(t)}))};
}
/** Staf mohon cuti: kesan kalau orang ni tiada. Pulang setiap hari dalam julat + strip 7 hari. */
function semakCuti_(me, mula, tamat, email) {
  mula = klTkh_(mula); tamat = klTkh_(tamat || mula); if (tamat < mula) tamat = mula; if (klHari_(mula, tamat) > 31) tamat = kalHari_(mula, 31);
  const e = email && (me.owner || me.win === 'manager') ? kecil_(email) : me.email, C = rsCtx_(), hari = [];
  for (let d = mula; d <= tamat; d = kalHari_(d, 1)) {
    const a = rsHari_(C, d), b = rsHari_(C, d, e), o = a.org.find(z => z.e === e);
    if (!o || o.st !== 'Kerja') continue;
    const baru = b.amaran.filter(x => a.amaran.indexOf(x) < 0);
    hari.push({d: d, t: rsNamaTempat_(o.t), st: rsTeruk_(baru), amaran: baru, kira: b.kira, dr: a.kira.S.dr});
  }
  const strip = []; for (let i = 0; i < 7; i++) { const d = kalHari_(mula, i - 3), b = rsHari_(C, d, e), a = rsHari_(C, d), o = a.org.find(z => z.e === e); strip.push({d: d, hari: b.hari.slice(0, 3), st: b.tutup ? 'x' : !o || o.st !== 'Kerja' ? 'o' : rsTeruk_(b.amaran.filter(x => a.amaran.indexOf(x) < 0))}); }
  // V34: bilangan staf lain yang dah mohon / dapat cuti tarikh sama (termasuk yang menunggu lulus). Nama tak didedahkan.
  const lain = hr_('Cuti').d.filter(z => kecil_(z.Email) !== e && ['Menunggu', 'Lulus', 'Diluluskan'].indexOf(String(z.Status)) >= 0 && tkh_(z.Mula) <= tamat && (tkh_(z.Tamat) || tkh_(z.Mula)) >= mula).length;
  return {hari: hari, strip: strip, lain: lain, buruk: hari.some(h => h.st === 'r') ? 'r' : hari.some(h => h.st === 'a') ? 'a' : 'g'};
}
/** Tahap amaran baru: kosong / tiada = merah, kurang = kuning. */
const rsTeruk_ = l => l.some(x => /kosong|tiada/i.test(x)) ? 'r' : l.some(x => /kurang/i.test(x)) ? 'a' : 'g';
function rosterRingkas_(me) {
  const d = klIni_(), C = rsCtx_(), x = rsHari_(C, d);
  return {d: d, tutup: x.tutup, ph: x.ph, st: x.st, kira: x.kira, amaran: x.amaran.slice(0, 3), gerak: (me.owner || me.win === 'manager') ? rows_('Gerak').filter(g => g.Tarikh === d && g.Status === 'Lulus').length : 0};
}

/* ---------- tulis roster (owner / manager) ---------- */
const rsBoleh_ = me => perlu_(me.owner || me.win === 'manager', 'Susun roster');
// Cache roster 15 minit. Setiap perubahan dalam Pusat tukar versi (rsG) supaya semua orang nampak terus.
// Perubahan terus dalam Sheet HR (cth. Susun tugas harian) nampak selepas paling lama 15 minit.
const RS_TTL = 900;
const rsG_ = () => PropertiesService.getScriptProperties().getProperty('rsG') || '0';
/** Dipanggil app lepas Susun tugas harian (tulis terus ke HR). */
function rosterSegar_(me) { rsBasi_(); return true; }
const rsBasi_ = () => { PropertiesService.getScriptProperties().setProperty('rsG', Utilities.getUuid().slice(0, 6)); try { kalBasi_(); } catch (e) {} };
/** Tambah kolum Masa dalam Mingguan dan Agihan (sekali sahaja). */
function rsSetup_() {
  ['Mingguan', 'Agihan'].forEach(t => ['Masa', 'Tugas', 'Luar', 'TugasSiap', 'TugasFoto', 'TugasOK'].forEach(k => { const T = hr_(t); if (T.s && T.h.length && T.h.indexOf(k) < 0) T.s.getRange(1, T.h.length + 1).setValue(k); }));   // Tugas = tugas harian (V33.5)
}
/** Tulis satu tarikh penuh dalam Agihan (semua orang), lepas ubah ikut fn(plan). Sama cara macam tukar off day. */
function rsTulisTarikh_(C, d, fn) {
  const T = hr_('Agihan'), ada = T.d.filter(z => tkh_(z.Tarikh) === d), plan = {};
  C.org.forEach(p => { const r = rsBaris_(C, p.e, d) || {}; plan[p.e] = {Tarikh: d, Email: p.e, Nama: p.n, Status: r.Status || 'RD', Duty: r.Duty || '', Seksyen: r.Seksyen || '', Rehat: r.Rehat || '', Masa: r.Masa || '', Tugas: r.Tugas || '', Luar: r.Luar || '', TugasSiap: r.TugasSiap || '', TugasFoto: r.TugasFoto || '', TugasOK: r.TugasOK || '', Oleh: 'Roster'}; });
  fn(plan);
  ada.slice().reverse().forEach(z => T.s.deleteRow(z._r)); const T2 = hr_('Agihan'); Object.keys(plan).forEach(e => hrTambah_(T2, plan[e]));
  C.ag = hr_('Agihan').d;
}
/** Ubah satu orang. skop 'hari' = tarikh tu sahaja; 'minggu' = setiap hari yang sama mulai tarikh tu. */
function rosterUbah_(me, o) {
  rsBoleh_(me); o = o || {}; const d = klTkh_(o.tarikh), e = kecil_(o.email), C = rsCtx_(true), p = C.org.find(z => z.e === e); if (!p) throw new Error('Staf tak dijumpai');
  const st = o.status === 'RD' ? 'RD' : 'Kerja', t = String(o.tempat || ''), masa = String(o.masa || '').trim();
  if (masa && !rsJulat_(masa)) throw new Error('Masa tak betul. Contoh: 9.45-6.45');
  if (st === 'Kerja' && t && ['C', 'L', 'M'].concat(C.surg).indexOf(t) < 0) throw new Error('Tempat tak betul');
  const duty = t ? (t.charAt(0) === 'S' ? t : rsNamaTempat_(t)) : '', set = r => { r.Status = st; if (t) r.Duty = duty; r.Masa = masa === rsTeksMasa_(C.asal).replace('–', '-') ? '' : masa; r.Oleh = me.nama; };
  kunci_(() => {
    if (o.skop === 'minggu') {
      const hari = rsHariNama_(d), ini = klIni_();
      // Minggu sebelum tarikh mula kekal ikut corak lama: simpan dulu dalam Agihan
      for (let x = kalHari_(ini, (7 + HARI_.indexOf(hari) - HARI_.indexOf(rsHariNama_(ini))) % 7); x < d; x = kalHari_(x, 7)) if (!C.ag.some(z => tkh_(z.Tarikh) === x)) rsTulisTarikh_(C, x, () => {});
      const T = hr_('Mingguan'), r = T.d.find(z => z.Hari === hari && kecil_(z.Email) === e);
      if (r) { const n = {Status: r.Status, Duty: r.Duty, Masa: r.Masa}; set(n); hrSet_(T, r._r, n); }
      else { const n = {Hari: hari, Email: e, Nama: p.n, Status: 'RD', Duty: '', Seksyen: '', Rehat: '', Masa: ''}; set(n); hrTambah_(T, n); }
      C.mg = hr_('Mingguan').d;
      // Tarikh mula dan selepasnya yang dah ada Agihan: ubah juga orang ni
      C.ag.filter(z => tkh_(z.Tarikh) >= d && rsHariNama_(tkh_(z.Tarikh)) === hari && kecil_(z.Email) === e).forEach(z => { const n = {Status: z.Status, Duty: z.Duty, Masa: z.Masa}; set(n); hrSet_(hr_('Agihan'), z._r, n); });
    } else rsTulisTarikh_(C, d, plan => { set(plan[e]); });
  });
  rsBasi_(); return rosterHari_(me, d);
}
/** Corak mingguan untuk skrin Susun roster. */
function rosterCorak_(me, C0) {
  rsBoleh_(me); const C = C0 || rsCtx_(true), H = HARI_.slice(1).concat(['Ahad']);
  const baris = C.org.map(p => {
    const hari = H.map(h => { const r = C.mg.find(z => z.Hari === h && kecil_(z.Email) === p.e); return r && r.Status === 'Kerja' ? {k: 1, t: rsTempat_(r.Duty, p.win, p.bhg), masa: r.Masa || ''} : {k: 0}; });
    const asal = (hari.find(x => x.k) || {}).t || rsTempat_('', p.win, p.bhg), m = (hari.find(x => x.k && x.masa) || {}).masa;
    return {e: p.e, n: p.n, win: p.win, asal: asal, masa: m || String(C.s.MASA_ASAL), hari: hari};
  });
  return {hari: H, baris: baris, surg: C.surg, set: {MASA_ASAL: C.s.MASA_ASAL, PETANG_MULA: C.s.PETANG_MULA, MIN_COUNTER_PAGI: C.s.MIN_COUNTER_PAGI, MIN_COUNTER_PETANG: C.s.MIN_COUNTER_PETANG, MIN_LAB: C.s.MIN_LAB, LAB_TUTUP: C.s.LAB_TUTUP, SURGERY: C.s.SURGERY}};
}
/** Simpan satu kotak corak: hari, kerja/RD, tempat, masa. Berkuat kuasa minggu depan dan seterusnya (minggu ni kekal). */
function rosterCorakSimpan_(me, o) {
  rsBoleh_(me); o = o || {}; const H = HARI_.slice(1).concat(['Ahad']), hari = H.indexOf(o.hari) >= 0 ? o.hari : null; if (!hari) throw new Error('Hari tak betul');
  const ini = klIni_(), beza = (7 + HARI_.indexOf(hari) - HARI_.indexOf(rsHariNama_(ini))) % 7, mula = o.mula ? klTkh_(o.mula) : kalHari_(ini, beza);
  return rosterUbah_(me, {email: o.email, tarikh: mula, status: o.kerja ? 'Kerja' : 'RD', tempat: o.tempat, masa: o.masa, skop: 'minggu'}) && rosterCorak_(me);
}
/** Simpan seminggu penuh untuk satu orang sekali gus. o = {email, hari: [{hari, kerja, tempat, masa} × 7]}.
 *  Berkuat kuasa mulai hari tu yang akan datang (termasuk hari ni). Tarikh yang dah diubah satu hari (Agihan) ikut sekali. */
function rosterCorakMinggu_(me, o) {
  rsBoleh_(me); o = o || {}; const e = kecil_(o.email), C = rsCtx_(true), p = C.org.find(z => z.e === e); if (!p) throw new Error('Staf tak dijumpai');
  const H = HARI_.slice(1).concat(['Ahad']), L = (o.hari || []).filter(x => x && H.indexOf(x.hari) >= 0), ini = klIni_(), asal = rsTeksMasa_(C.asal).replace('–', '-');
  if (!L.length) throw new Error('Tiada hari untuk disimpan');
  L.forEach(x => {
    x.st = x.kerja ? 'Kerja' : 'RD'; x.t = String(x.tempat || ''); x.m = String(x.masa || '').trim();
    if (x.m && !rsJulat_(x.m)) throw new Error(x.hari + ': masa tak betul. Contoh: 9.45-6.45');
    if (x.st === 'Kerja' && x.t && ['C', 'L', 'M'].concat(C.surg).indexOf(x.t) < 0) throw new Error(x.hari + ': tempat tak betul');
    x.duty = x.t ? (x.t.charAt(0) === 'S' ? x.t : rsNamaTempat_(x.t)) : ''; x.mula = kalHari_(ini, (7 + HARI_.indexOf(x.hari) - HARI_.indexOf(rsHariNama_(ini))) % 7);
  });
  const set = (r, x) => { r.Status = x.st; if (x.duty) r.Duty = x.duty; r.Masa = x.m === asal ? '' : x.m; r.Oleh = me.nama; };
  kunci_(() => {
    const T = hr_('Mingguan'), A = hr_('Agihan');
    L.forEach(x => {
      const r = T.d.find(z => z.Hari === x.hari && kecil_(z.Email) === e);
      if (r) { const n = {Status: r.Status, Duty: r.Duty, Masa: r.Masa}; set(n, x); delete n.Oleh; if (n.Status !== r.Status || n.Duty !== r.Duty || String(n.Masa) !== String(r.Masa || '')) hrSet_(T, r._r, n); }
      else { const n = {Hari: x.hari, Email: e, Nama: p.n, Status: 'RD', Duty: '', Seksyen: '', Rehat: '', Masa: ''}; set(n, x); delete n.Oleh; hrTambah_(T, n); }
      A.d.filter(z => tkh_(z.Tarikh) >= x.mula && rsHariNama_(tkh_(z.Tarikh)) === x.hari && kecil_(z.Email) === e).forEach(z => { const n = {Status: z.Status, Duty: z.Duty, Masa: z.Masa}; set(n, x); hrSet_(A, z._r, n); });
    });
  });
  rsBasi_(); C.mg = hr_('Mingguan').d; return rosterCorak_(me, C);
}
function rosterSetting_(me, o) { perlu_(me.owner || me.win === 'manager', 'Setting roster'); const k = ['MASA_ASAL', 'PETANG_MULA', 'MIN_COUNTER_PAGI', 'MIN_COUNTER_PETANG', 'MIN_LAB', 'LAB_TUTUP', 'SURGERY'], x = {}; k.forEach(z => { if (o && z in o) x[z] = o[z]; });
  if (x.MASA_ASAL !== undefined && !rsJulat_(x.MASA_ASAL)) throw new Error('Masa kerja asal tak betul. Contoh: 9.45-6.45');
  saveKlinikSet_(Object.assign({}, me, {owner: true}), x); klS_ = null; rsBasi_(); return rosterCorak_(me); }

// PROSmile PUSAT — 26. Pergerakan staf & Dr (kerja luar, keluar sekejap, lunch awal, datang lewat, balik awal) dan Tukar RD.
// Staf / Dr mohon → owner atau Manager lulus. Owner / Manager rekod untuk orang lain → terus lulus.
const GK_TAB = 'Gerak', TRD_TAB = 'TukarRD';
const gkJenis_ = () => String(klSet_().GERAK_JENIS).split(',').map(x => x.trim()).filter(Boolean);
const gkLulus_ = me => me.owner || me.win === 'manager';
const gkBentuk_ = r => ({id: r.ID, e: r.Email, n: r.Nama, d: r.Tarikh, dari: r.Dari, hingga: r.Hingga, j: r.Jenis, sebab: r.Sebab, tin: r.TanpaIn === 'Ya', tout: r.TanpaOut === 'Ya', st: r.Status, oleh: r.Oleh, balik: r.Balik, gaji: r.Gaji});

function gerak_(me) {
  const ini = klIni_(), boleh = gkLulus_(me), R = rows_(GK_TAB).filter(r => r.Tarikh >= kalHari_(ini, -30));
  return {ini: ini, jenis: gkJenis_(), boleh: boleh, saya: me.email, orang: boleh ? klOrang_(['staf', 'manager', 'dr']) : [],
    list: R.filter(r => boleh || r.Email === me.email).map(gkBentuk_).sort((a, b) => (b.d + b.dari).localeCompare(a.d + a.dari)),
    tunggu: boleh ? R.filter(r => r.Status === 'Menunggu').length : 0};
}
/** Kesan pada kiraan roster kalau orang ni keluar pada masa tu. */
function gerakSemak_(me, o) {
  const d = klTkh_(o.tarikh), e = o.email && gkLulus_(me) ? kecil_(o.email) : me.email, C = rsCtx_(), a = rsHari_(C, d);
  const p = a.org.find(z => z.e === e); if (!p || p.st !== 'Kerja') return {amaran: [], kerja: false};
  const j = [rsMin_(o.dari), null]; j[1] = rsMin_(o.hingga, j[0]); if (j[0] === null || j[1] === null) return {amaran: [], kerja: true};
  C.gerak = C.gerak.concat([{Email: e, Tarikh: d, Jenis: 'semak', Dari: o.dari, Hingga: o.hingga, ID: 'x'}]); const b = rsHari_(C, d);
  return {kerja: true, amaran: b.amaran.filter(x => a.amaran.indexOf(x) < 0)};
}
function gerakMohon_(me, o) {
  o = o || {}; const d = klTkh_(o.tarikh), J = gkJenis_(), jenis = J.indexOf(o.jenis) >= 0 ? o.jenis : null; if (!jenis) throw new Error('Pilih jenis');
  const a = rsMin_(o.dari), b = rsMin_(o.hingga, a); if (a === null || b === null || b <= a) throw new Error('Masa tak betul. Contoh: 10.00 hingga 3.00');
  const lain = o.email && kecil_(o.email) !== me.email; if (lain && !gkLulus_(me)) throw new Error('Tiada akses');
  const e = lain ? kecil_(o.email) : me.email, ak = akses_(); if (!ak[e]) throw new Error('Orang tak dijumpai');
  if (rows_(GK_TAB).some(r => r.Email === e && r.Tarikh === d && ['Menunggu', 'Lulus'].indexOf(r.Status) >= 0 && rsMin_(r.Dari) < b && a < rsMin_(r.Hingga, rsMin_(r.Dari)))) throw new Error('Dah ada pergerakan pada masa ni');
  const terus = gkLulus_(me), tg = String(klSet_().GERAK_TANPA_GAJI).split(',').map(x => x.trim()).indexOf(jenis) >= 0, id = id_('G');
  kunci_(() => add_(GK_TAB, {ID: id, Email: e, Nama: ak[e].nama, Tarikh: d, Dari: rsJam_(a), Hingga: rsJam_(b), Jenis: jenis, Sebab: klTeks_(o.sebab, 200), TanpaIn: o.tin ? 'Ya' : '', TanpaOut: o.tout ? 'Ya' : '', Status: terus ? 'Lulus' : 'Menunggu', Oleh: me.nama, Dibuat: kini_(), Putus: terus ? kini_() : '', Balik: '', Gaji: tg ? 'Tanpa gaji' : ''}));
  if (terus) { if (lain) klKabar_([e], '•', 'Pergerakan direkod', jenis + ' ' + hariKe_(d, d) + ', ' + rsJam_(a) + ' hingga ' + rsJam_(b) + '.'); }
  else klKabar_(klOrang_(['owner', 'manager']).map(x => x.email), '•', 'Pergerakan perlu kelulusan', ak[e].nama + ': ' + jenis.toLowerCase() + ' ' + hariKe_(d, d) + ', ' + rsJam_(a) + ' hingga ' + rsJam_(b) + '.');
  rsBasi_(); klBasi_(); return gerak_(me);
}
function gerakPutus_(me, id, ok, nota) {
  perlu_(gkLulus_(me), 'Pergerakan'); let r;
  kunci_(() => { r = rows_(GK_TAB).find(x => x.ID === id); if (!r) throw new Error('Rekod tak dijumpai'); if (r.Status !== 'Menunggu') return; set_(GK_TAB, r._r, {Status: ok ? 'Lulus' : 'Ditolak', Putus: kini_(), Oleh: me.nama}); });
  if (r.Status === 'Menunggu') klKabar_([r.Email], ok ? '✓' : '!', r.Jenis + ' ' + (ok ? 'diluluskan' : 'ditolak'), hariKe_(r.Tarikh, r.Tarikh) + ', ' + r.Dari + ' hingga ' + r.Hingga + '.' + (nota ? ' Nota: ' + klTeks_(nota, 200) : ''));
  rsBasi_(); klBasi_(); return gerak_(me);
}
function gerakBatal_(me, id) {
  let r; kunci_(() => { r = rows_(GK_TAB).find(x => x.ID === id); if (!r || r.Email !== me.email && !gkLulus_(me)) throw new Error('Rekod tak dijumpai'); if (['Menunggu', 'Lulus'].indexOf(r.Status) < 0) return; set_(GK_TAB, r._r, {Status: 'Batal'}); });
  rsBasi_(); klBasi_(); return gerak_(me);
}
/** "Saya dah balik" selepas kerja luar / keluar sekejap. */
function gerakBalik_(me, id) {
  kunci_(() => { const r = rows_(GK_TAB).find(x => x.ID === id); if (!r || r.Email !== me.email && !gkLulus_(me)) throw new Error('Rekod tak dijumpai'); if (!r.Balik) set_(GK_TAB, r._r, {Balik: kini_()}); });
  klBasi_(); return gerak_(me);
}
/** Pergerakan yang dah tamat tapi belum tanda balik (untuk peringatan). */
function gkLewat_(email) {
  const ini = klIni_(), skrg = rsMin_(kini_().slice(11, 16));
  return rows_(GK_TAB).filter(r => r.Status === 'Lulus' && !r.Balik && r.TanpaOut !== 'Ya' && /Kerja luar|Keluar sekejap|Lunch/i.test(r.Jenis) && (r.Tarikh < ini || r.Tarikh === ini && rsMin_(r.Hingga, rsMin_(r.Dari)) <= skrg) && r.Tarikh >= kalHari_(ini, -2) && (!email || r.Email === email));
}

/* ---------- Tukar RD (staf mohon, owner / Manager lulus) ---------- */
function tukarRD_(me) {
  const ini = klIni_(), boleh = gkLulus_(me), R = rows_(TRD_TAB).filter(r => r.Ke >= kalHari_(ini, -30) || r.Dari >= kalHari_(ini, -30));
  return {ini: ini, boleh: boleh, list: R.filter(r => boleh || r.Email === me.email).map(r => ({id: r.ID, n: r.Nama, dari: r.Dari, ke: r.Ke, skop: r.Skop, sebab: r.Sebab, st: r.Status})).reverse()};
}
/** dari = tarikh RD asal (nak kerja), ke = tarikh baru nak RD. skop 'minggu' = sekali sahaja, 'tetap' = setiap minggu mulai tarikh tu. */
function tukarRDMohon_(me, o) {
  o = o || {}; const dari = klTkh_(o.dari), ke = klTkh_(o.ke), C = rsCtx_(), a = rsHari_(C, dari).org.find(z => z.e === me.email), b = rsHari_(C, ke).org.find(z => z.e === me.email);
  if (!a || a.st === 'Kerja') throw new Error(hariKe_(dari, dari) + ' bukan RD anda'); if (!b || b.st !== 'Kerja') throw new Error(hariKe_(ke, ke) + ' anda tak bekerja'); if (Math.abs(klHari_(dari, ke)) > 6) throw new Error('Tukar dalam minggu yang sama sahaja');
  const s = semakCuti_(me, ke, ke), id = id_('R');
  kunci_(() => add_(TRD_TAB, {ID: id, Email: me.email, Nama: me.nama, Dari: dari, Ke: ke, Skop: o.skop === 'tetap' ? 'tetap' : 'minggu', Sebab: klTeks_(o.sebab, 200), Status: 'Menunggu', Dibuat: kini_(), Putus: '', Oleh: ''}));
  klKabar_(klOrang_(['owner', 'manager']).map(x => x.email), '•', 'Tukar RD perlu kelulusan', me.nama + ': RD ' + hariKe_(dari, dari) + ' → ' + hariKe_(ke, ke) + (o.skop === 'tetap' ? ', setiap minggu' : ', minggu ni sahaja') + (s.buruk === 'r' ? '. Hari baru tak cukup orang.' : ''));
  klBasi_(); return Object.assign(tukarRD_(me), {semak: s});
}
function tukarRDPutus_(me, id, ok, nota) {
  perlu_(gkLulus_(me), 'Tukar RD'); let r;
  kunci_(() => { r = rows_(TRD_TAB).find(x => x.ID === id); if (!r) throw new Error('Rekod tak dijumpai'); if (r.Status !== 'Menunggu') return; set_(TRD_TAB, r._r, {Status: ok ? 'Lulus' : 'Ditolak', Putus: kini_(), Oleh: me.nama}); });
  if (r.Status !== 'Menunggu') return tukarRD_(me);
  if (ok) {
    const C = rsCtx_(), b = rsHari_(C, r.Ke).org.find(z => z.e === r.Email) || {}, masa = b.masa ? rsTeksMasa_(b.masa).replace('–', '-') : '', bos = Object.assign({}, me, {owner: true});
    const sk = r.Skop === 'tetap' ? 'minggu' : 'hari';
    rosterUbah_(bos, {email: r.Email, tarikh: r.Dari, status: 'Kerja', tempat: b.t || '', masa: masa, skop: sk});
    rosterUbah_(bos, {email: r.Email, tarikh: r.Ke, status: 'RD', skop: sk});
  }
  klKabar_([r.Email], ok ? '✓' : '!', 'Tukar RD ' + (ok ? 'diluluskan' : 'ditolak'), 'RD ' + hariKe_(r.Dari, r.Dari) + ' → ' + hariKe_(r.Ke, r.Ke) + '.' + (nota ? ' Nota: ' + klTeks_(nota, 200) : ''));
  rsBasi_(); klBasi_(); return tukarRD_(me);
}

/* ---------- Kelulusan Manager (Pending owner pun guna ni) ---------- */
function gkPending_() {
  const L = [];
  rows_(GK_TAB).filter(r => r.Status === 'Menunggu').forEach(r => L.push({id: 'gerak|' + r.ID, k: 'gerak', sek: 'Staf', jenis: 'Pergerakan', t: r.Nama + ' · ' + r.Jenis + ' ' + r.Dari + '–' + r.Hingga, d: [r.Sebab, r.TanpaIn === 'Ya' ? 'tanpa clock in' : '', r.TanpaOut === 'Ya' ? 'tanpa clock out' : ''].filter(Boolean).join(' · '), w: r.Tarikh}));
  rows_(TRD_TAB).filter(r => r.Status === 'Menunggu').forEach(r => L.push({id: 'tukarrd|' + r.ID, k: 'tukarrd', sek: 'Staf', jenis: 'Tukar RD', t: r.Nama + ' · RD ' + r.Dari + ' → ' + r.Ke, d: (r.Skop === 'tetap' ? 'Setiap minggu' : 'Minggu ni sahaja') + (r.Sebab ? ' · ' + r.Sebab : ''), w: r.Dari}));
  gkLewat_().forEach(r => L.push({id: 'gbalik|' + r.ID, k: 'gbalik', sek: 'Staf', jenis: 'Belum balik', t: r.Nama + ' · ' + r.Jenis.toLowerCase() + ' tamat ' + r.Hingga, d: 'Belum tanda balik ke klinik', w: r.Tarikh}));
  try { rsTerbitPending_().forEach(x => L.push(x)); } catch (e) {}
  // Hari merah dalam 7 hari akan datang
  try { const C = rsCtx_(), ini = klIni_(); for (let i = 0; i < 7; i++) { const d = kalHari_(ini, i), x = rsHari_(C, d); if (!x.tutup && x.org.some(o => o.st === 'Kerja') && ['C', 'S', 'L'].some(k => x.st[k] === 'r')) L.push({id: 'rsmerah|' + d, k: 'rsmerah', sek: 'Staf', jenis: 'Tak cukup orang', t: hariKe_(d, d) + ': ' + x.amaran.slice(0, 2).join(', '), d: 'Buka Roster › Kalendar untuk ubah', w: d}); } } catch (e) {}
  return L;
}
function kelulusanRoster_(me) { perlu_(gkLulus_(me), 'Kelulusan'); return {list: gkPending_()}; }

/* ---------- Updates automatik ---------- */
/** Cuti Dr lulus tanpa pengganti: staf surgery Dr tu dapat Updates. */
function gerakDrKosong_(r) {
  const C = rsCtx_(), d = r.Mula, x = rsHari_(C, d), dr = x.org.find(o => o.e === r.Email), k = dr && dr.t; if (!k) return;
  const staf = C.org.filter(p => p.win !== 'dr' && C.mg.some(z => kecil_(z.Email) === p.e && rsTempat_(z.Duty, p.win, p.bhg) === k)).map(p => p.e);
  klKabar_(staf.length ? staf : C.org.filter(p => p.win === 'staf').map(p => p.e), '•', r.Nama + ' bercuti', hariKe_(r.Mula, r.Tamat) + '. ' + k + ' tiada Dr pada tarikh ni. Peluang AL anda diluluskan tinggi.');
}
/** Trigger Ahad petang: roster minggu depan untuk setiap orang. */
function rosterMingguan() {
  return;   // V33.1c: diganti Terbit roster (28_Terbit.gs). Trigger lama dibiarkan, tak buat apa-apa.
  if (!/^ya$/i.test(String(klSet_().ROSTER_AHAD).trim())) return;
  const C = rsCtx_(), ini = klIni_(), isn = kalHari_(ini, (8 - new Date(Date.parse(ini + 'T00:00:00Z')).getUTCDay()) % 7 || 7), H = []; for (let i = 0; i < 7; i++) H.push(rsHari_(C, kalHari_(isn, i)));
  const T = hr_('Updates');
  C.org.forEach(p => {
    const k = H.map(x => { const o = x.org.find(z => z.e === p.e) || {}; return x.hari.slice(0, 3) + ' ' + (o.st === 'Kerja' ? (o.t ? o.t + ' ' : '') + rsTeksMasa_(o.masa) : o.st === 'Cuti' ? o.jenis : x.tutup ? 'tutup' : 'RD'); });
    hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: p.e, Ikon: '📅', Tajuk: 'Roster minggu depan (' + hariKe_(isn, kalHari_(isn, 6)) + ')', Teks: k.join('\n'), Masa: kini_()});
  });
}
function rsTrigger_() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'rosterMingguan')) return;
  ScriptApp.newTrigger('rosterMingguan').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(17).create();
}
/** MC lulus atas hari AL yang dah lulus: AL hari tu dipulangkan. */
function mcPulangAL_(mc) {
  const e = kecil_(mc.Email), m1 = tkh_(mc.Mula), m2 = tkh_(mc.Tamat), T = hr_('Cuti');
  T.d.filter(r => kecil_(r.Email) === e && /lulus/i.test(r.Status) && /^AL|Annual|Tahunan/i.test(String(r.Jenis)) && tkh_(r.Mula) <= m2 && m1 <= tkh_(r.Tamat)).forEach(r => {
    const a = tkh_(r.Mula), b = tkh_(r.Tamat), sama = Math.max(0, klHari_(a < m1 ? m1 : a, b > m2 ? m2 : b) + 1), hari = Math.max(0, num_(r.Hari) - sama);
    if (m1 <= a && b <= m2) hrSet_(T, r._r, {Status: 'Dipulangkan (MC)', 'Catatan Dr': 'AL dipulangkan: MC ' + m1 + (m2 !== m1 ? ' hingga ' + m2 : '')});
    else if (a < m1 && b > m2) { hrSet_(T, r._r, {Tamat: kalHari_(m1, -1), Hari: Math.max(0, klHari_(a, kalHari_(m1, -1)) + 1)}); hrTambah_(T, Object.assign({}, r, {ID: id_('C'), Mula: kalHari_(m2, 1), Hari: klHari_(kalHari_(m2, 1), b) + 1, 'Catatan Dr': 'Pecahan AL selepas MC'})); }
    else if (a < m1) hrSet_(T, r._r, {Tamat: kalHari_(m1, -1), Hari: hari}); else hrSet_(T, r._r, {Mula: kalHari_(m2, 1), Hari: hari});
    hrKabar_(e, '✓', 'AL dipulangkan', 'Anda MC ' + hariKe_(m1, m2) + '. AL pada hari tu dipulangkan.');
  });
}

// PROSmile PUSAT — 27. Master Reset (owner sahaja).
// Padam data latihan (19 hingga 31 Dis) sebelum guna sebenar. Data induk kekal: butiran staf, surat, setting, kalendar, lesen, stok, CS, quotation.
// Hanya row bertarikh dari tarikh MULA hingga tarikh HINGGA dipadam (V40). Rekod lama kekal, dan rekod masa depan juga kekal
// (contoh roster Januari yang Ruby dah publish, cuti Januari yang dah dilulus). Tab yang ada tarikh peristiwa guna tarikh tu (RST_KOL).
// Salinan backup semua Sheet terlibat dibuat dalam folder Claude › Backup dulu.
const RST_TARIKH = ['Dibuat', 'Dimohon', 'Tarikh', 'Masa', 'Mula', 'Bulan'];
const RST_KOL = {Agihan: 'Tarikh', Cuti: 'Mula', DrCuti: 'Mula', Gerak: 'Tarikh', Meeting: 'Tarikh', Hadir: 'Tarikh'};   // tarikh peristiwa, bukan tarikh dibuat
const RST_ = () => [
  {k: 'hadir', nama: 'Clock in, cuti, tukar off', nota: 'Rekod hadir, permohonan cuti dan MC, tukar off, agihan harian', tick: true, t: [['staf', 'Hadir'], ['staf', 'Cuti'], ['staf', 'Tukar'], ['staf', 'Agihan']]},
  {k: 'gerak', nama: 'Pergerakan, Tukar RD, cuti Dr', nota: 'Kerja luar, keluar sekejap, Tukar RD, permohonan cuti Dr', tick: true, t: [['pusat', 'Gerak'], ['pusat', 'TukarRD'], ['pusat', 'DrCuti']]},
  {k: 'gaji', nama: 'Gaji staf', nota: 'Bulan gaji, ubahan, slip, permohonan advance. Kadar gaji staf kekal.', tick: true, t: [['pusat', 'GajiBulan'], ['pusat', 'GajiUbah'], ['pusat', 'Slip'], ['pusat', 'Mohon']]},
  {k: 'gajidr', nama: 'Gaji Dr', nota: 'Rekod harian Dr dan payslip Dr. Senarai Dr kekal.', tick: true, t: [['bayaran', 'Harian'], ['bayaran', 'Payslip']]},
  {k: 'ledger', nama: 'Ledger', nota: 'Tutup hari, bayaran, bukti, CDM, panel, duit keluar, resit, statement. Akaun, mode dan bil tetap kekal.', tick: true, t: [['ledger', 'Hari'], ['ledger', 'Bayaran'], ['ledger', 'Bukti'], ['ledger', 'Cdm'], ['ledger', 'PanelBayar'], ['ledger', 'Rekod'], ['ledger', 'Claim'], ['ledger', 'Resit'], ['ledger', 'Statement']]},
  {k: 'meeting', nama: 'Meeting, poll, kes Dr', nota: 'Meeting, kehadiran meeting, poll, undi, perbincangan kes', tick: true, t: [['pusat', 'Meeting'], ['pusat', 'Hadir2'], ['pusat', 'Poll'], ['pusat', 'Undi'], ['pusat', 'Kes'], ['pusat', 'KesKomen']]},
  {k: 'arahan', nama: 'Arahan Dr ke CS', nota: 'Arahan dan log arahan. Senarai pesakit kekal.', tick: true, t: [['pusat', 'Arahan'], ['pusat', 'Log']]},
  {k: 'kabar', nama: 'Updates, kerosakan, to-do', nota: 'Notifikasi Updates, aduan kerosakan, to-do owner', tick: true, t: [['staf', 'Updates'], ['staf', 'Rosak'], ['staf', 'Todo']]},
  {k: 'v36', nama: 'Arahan staf, probation, log aktiviti, letak jawatan', nota: 'Arahan owner ke staf, penilaian probation latihan, log aktiviti. Surat staf dan T&C kekal.', tick: true, t: [['pusat', 'ArahanStaf'], ['pusat', 'Probation'], ['pusat', 'LogAktiviti'], ['pusat', 'LetakJawatan']]},
  {k: 'eotm', nama: 'Undi Employee of the Month', nota: 'Undi latihan bulan Disember. Bonus EOTM bulan tu tak dikira.', tick: true, t: [], prop: 'eotm_'},
  {k: 'resit', nama: 'Resit (dump resit)', nota: 'Resit yang disimpan. Untick kalau dah simpan resit sebenar.', tick: false, t: [['pusat', 'Resit']]},
  {k: 'ortho', nama: 'Ortho (braces, aligner)', nota: 'Rekod pesakit ortho dan lawatan. Untick kalau dah masuk data sebenar.', tick: false, t: [['ortho', 'Ortho'], ['ortho', 'OrthoLog']]},
  {k: 'stok', nama: 'Checkout Shopee (stok)', nota: 'Termasuk "Kedai Test". Untick kalau ada checkout sebenar.', tick: false, t: [['stock', 'Checkouts']]},
  {k: 'sales', nama: 'Sales Kumodent (Gaji Dr)', nota: 'CSV yang diupload. Untick kalau data sebenar.', tick: false, t: [['bayaran', 'Sales']]}
];
function rstSheet_(m, tab) {
  const id = m === 'pusat' ? PropertiesService.getScriptProperties().getProperty('SHEET') : m === 'ledger' ? ldId_() : MODUL[m].id;
  if (!id) return null; const s = buku_(id).getSheetByName(tab); return s ? {id: id, s: s} : null;
}
const rstTkh_ = v => v instanceof Date ? tkh_(v) : String(v || '').slice(0, 10);
/** Row (nombor row Sheet, 1 = header) yang akan dipadam: tarikh dalam [mula, hingga]. kekal = row lepas hingga (masa depan). */
function rstRow_(s, mula, hingga, tab) {
  const z = {R: [], kekal: 0}; if (s.getLastRow() < 2) return z;
  const v = s.getDataRange().getValues(), h = v[0].map(x => String(x).trim()), k0 = RST_KOL[tab] ? h.indexOf(RST_KOL[tab]) : -1, c = k0 >= 0 ? k0 : RST_TARIKH.map(n => h.indexOf(n)).find(i => i >= 0);
  hingga = hingga || '9999-12-31';
  for (let i = 1; i < v.length; i++) {
    if (v[i].every(x => x === '')) continue;
    if (c === undefined) { z.R.push(i + 1); continue; }
    const d = rstTkh_(v[i][c]); if (!d) continue;
    const lepas = d.length === 7 ? d > hingga.slice(0, 7) : d > hingga, dalam = d.length === 7 ? d >= mula.slice(0, 7) : d >= mula;
    if (dalam && !lepas) z.R.push(i + 1); else if (lepas) z.kekal++;
  }
  return z;
}
function rstProp_(g, mula, hingga) { if (!g.prop) return []; const P = PropertiesService.getScriptProperties().getKeys(); return P.filter(k => k.indexOf(g.prop) === 0 && k.slice(g.prop.length) >= mula.slice(0, 7) && k.slice(g.prop.length) <= hingga.slice(0, 7)); }
/** Pratonton: setiap kumpulan + pecahan setiap tab (dipadam / kekal kerana masa depan). Tiada apa dipadam. */
function masterReset_(me, mula, hingga) {
  perlu_(me.owner, 'Master Reset'); mula = klTkh_(mula || '2026-12-19'); hingga = klTkh_(hingga || klIni_());
  return {mula, hingga, kumpulan: RST_().map(g => {
    const tab = g.t.map(x => { try { const z = rstSheet_(x[0], x[1]); if (!z) return {tab: x[1], bil: 0, kekal: 0, tiada: true}; const r = rstRow_(z.s, mula, hingga, x[1]); return {tab: x[1], bil: r.R.length, kekal: r.kekal}; } catch (e) { return {tab: x[1], bil: 0, kekal: 0, ralat: String(e.message || e)}; } });
    if (g.prop) tab.push({tab: 'Undi (' + rstProp_(g, mula, hingga).join(', ').replace(/eotm_/g, '') + ')', bil: rstProp_(g, mula, hingga).length, kekal: 0});
    return {k: g.k, nama: g.nama, nota: g.nota, tick: g.tick, bil: tab.reduce((n, x) => n + x.bil, 0), kekal: tab.reduce((n, x) => n + x.kekal, 0), tab};
  })};
}
function masterResetJalan_(me, o) {
  perlu_(me.owner, 'Master Reset'); o = o || {};
  if (String(o.taip || '').trim() !== 'RESET') throw new Error('Taip RESET dengan huruf besar untuk sahkan');
  const mula = klTkh_(o.mula || '2026-12-19'), hingga = klTkh_(o.hingga || klIni_()), pilih = RST_().filter(g => (o.pilih || []).indexOf(g.k) >= 0); if (!pilih.length) throw new Error('Tick sekurang-kurangnya satu');
  const S = []; pilih.forEach(g => g.t.forEach(x => { const z = rstSheet_(x[0], x[1]); if (z) S.push(Object.assign(z, {g: g.k, tab: x[1]})); }));
  // 1. Backup setiap Sheet terlibat (sekali sahaja setiap fail)
  const f = folder_('Backup'), cap = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HHmm'), dah = {};
  S.forEach(z => { if (dah[z.id]) return; const x = DriveApp.getFileById(z.id); x.makeCopy('Backup sebelum reset ' + cap + ' - ' + x.getName(), f); dah[z.id] = 1; });
  // 2. Padam row dari bawah ke atas
  const hasil = {};
  kunci_(() => S.forEach(z => {
    const R = rstRow_(z.s, mula, hingga, z.tab).R.sort((a, b) => b - a); let i = 0;
    while (i < R.length) { let j = i; while (j + 1 < R.length && R[j + 1] === R[j] - 1) j++; z.s.deleteRows(R[j], R[i] - R[j] + 1); i = j + 1; }
    hasil[z.g] = (hasil[z.g] || 0) + R.length;
  }));
  pilih.filter(g => g.prop).forEach(g => { const K = rstProp_(g, mula, hingga); K.forEach(k => PropertiesService.getScriptProperties().deleteProperty(k)); hasil[g.k] = K.length; });
  SpreadsheetApp.flush();
  try { kalBasi_(); rsBasi_(); klBasi_(); } catch (e) {}
  add_('LogAkses', {Masa: kini_(), Oleh: me.email, Siapa: '-', Perubahan: 'Master Reset ' + mula + ' hingga ' + hingga + ': ' + Object.keys(hasil).map(k => k + ' ' + hasil[k]).join(', ')});
  return {ok: true, hasil: hasil, backup: f.getUrl(), mula: mula, hingga: hingga};
}

// PROSmile PUSAT — 28. Terbit roster mingguan (owner / Manager).
// Roster disusun 3 minggu ke depan. Minggu ikut nombor ISO (1 hingga 52/53).
// Mulai Jumaat, Pending tunjuk peringatan "Setup roster Minggu N". Bila tekan Terbit, semua orang dapat Updates jadual minggu tu.
// Staf nampak roster sampai minggu terakhir yang diterbitkan. Selepas tu tanda DRAF (boleh berubah).
const RST_PROP = 'rsTerbit';   // Isnin minggu terakhir yang diterbitkan
/** Minggu ISO untuk tarikh d (yyyy-mm-dd): {n, y, isnin, ahad}. */
function rsMg_(d) {
  const t = new Date(Date.parse(klTkh_(d) + 'T00:00:00Z')), dow = (t.getUTCDay() + 6) % 7, isn = new Date(t.getTime() - dow * 864e5), kh = new Date(isn.getTime() + 3 * 864e5);
  const y = kh.getUTCFullYear(), j1 = new Date(Date.UTC(y, 0, 4)), w1 = new Date(j1.getTime() - ((j1.getUTCDay() + 6) % 7) * 864e5);
  const iso = isn.toISOString().slice(0, 10);
  return {n: Math.round((isn - w1) / 6048e5) + 1, y: y, isnin: iso, ahad: kalHari_(iso, 6)};
}
const rsTerbitIsnin_ = () => PropertiesService.getScriptProperties().getProperty(RST_PROP) || '';
const rsPk_ = d => Number(d.slice(8)) + '/' + Number(d.slice(5, 7));
/** Status 5 minggu: minggu ni hingga minggu ke-4. sasaran = minggu ke-3 dari minggu ni. */
function rosterTerbitInfo_(me) {
  const ini = klIni_(), m0 = rsMg_(ini), t = rsTerbitIsnin_(), L = [];
  for (let i = 0; i <= 4; i++) { const m = rsMg_(kalHari_(m0.isnin, i * 7)); L.push({n: m.n, y: m.y, isnin: m.isnin, ahad: m.ahad, label: 'Minggu ' + m.n + ' · ' + rsPk_(m.isnin) + '–' + rsPk_(m.ahad), terbit: !!t && m.isnin <= t}); }
  const sasaran = L[3];
  return {ini: ini, minggu: m0.n, terbit: t, terbitHingga: t ? kalHari_(t, 6) : '', sasaran: sasaran.isnin, list: L, boleh: me.owner || me.win === 'manager'};
}
/** Terbit roster sampai minggu isnin (termasuk semua minggu sebelumnya yang belum terbit). Semua orang dapat Updates. */
function rosterTerbit_(me, isnin) {
  perlu_(me.owner || me.win === 'manager', 'Terbit roster');
  const m = rsMg_(isnin), ini = klIni_(), had = kalHari_(rsMg_(ini).isnin, 35);
  if (m.isnin > had) throw new Error('Boleh terbit sampai 5 minggu ke depan sahaja');
  const lama = rsTerbitIsnin_(), mula = lama && lama >= rsMg_(ini).isnin ? kalHari_(lama, 7) : rsMg_(ini).isnin;
  if (lama && m.isnin <= lama) return rosterTerbitInfo_(me);   // dah terbit
  PropertiesService.getScriptProperties().setProperty(RST_PROP, m.isnin);
  const C = rsCtx_(), T = hr_('Updates'), W = [];
  for (let w = mula; w <= m.isnin; w = kalHari_(w, 7)) W.push(w);
  W.forEach(w => {
    const H = []; for (let i = 0; i < 7; i++) H.push(rsHari_(C, kalHari_(w, i)));
    const g = rsMg_(w), tj = 'Roster Minggu ' + g.n + ' · ' + rsPk_(w) + '–' + rsPk_(g.ahad) + '/' + g.ahad.slice(0, 4);
    C.org.forEach(p => {
      const k = H.map(x => { const o = x.org.find(z => z.e === p.e) || {}; return x.hari.slice(0, 3) + ' ' + rsPk_(x.d) + ': ' + (o.st === 'Kerja' ? (o.t ? rsNamaTempat_(o.t) + ' ' : '') + rsTeksMasa_(o.masa) : o.st === 'Cuti' ? o.jenis || 'Cuti' : x.tutup ? 'Klinik tutup' : 'RD'); });
      hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: p.e, Ikon: '📅', Tajuk: tj, Teks: k.join('\n') + '\nTekan untuk buka Roster.', Masa: kini_()});
    });
  });
  try { add_('LogAkses', {Masa: kini_(), Oleh: me.email, Siapa: '-', Perubahan: 'Terbit roster sampai Minggu ' + m.n + ' (' + m.isnin + ')'}); } catch (e) {}
  rsBasi_(); klBasi_();
  return rosterTerbitInfo_(me);
}
/** Item Pending: mulai Jumaat, kalau minggu ke-3 belum terbit. Merah kalau minggu depan pun belum terbit. */
function rsTerbitPending_() {
  const ini = klIni_(), dow = new Date(Date.parse(ini + 'T00:00:00Z')).getUTCDay(), I = rosterTerbitInfo_({owner: true}), t = I.terbit;
  const lewat = I.list[1], sas = I.list[3];
  if (!t || t < lewat.isnin) return [{id: 'rsterbit|' + lewat.isnin, k: 'rsterbit', sek: 'Staf', jenis: 'Roster lewat', t: 'Roster ' + lewat.label + ' belum diterbitkan', d: 'Semak dalam Kalendar klinik, kemudian tekan Lulus untuk terbit dan hantar kepada semua', w: ini}];
  if ([5, 6, 0].indexOf(dow) >= 0 && t < sas.isnin) return [{id: 'rsterbit|' + sas.isnin, k: 'rsterbit', sek: 'Staf', jenis: 'Setup roster', t: 'Setup roster ' + sas.label, d: 'Susun dalam Susun roster / Kalendar klinik. Tekan Lulus untuk terbit dan hantar kepada semua.', w: ini}];
  return [];
}

// PROSmile PUSAT — 29. Log kelajuan app.
// App rekod berapa lama setiap panggilan server (modul, fungsi, saat) dan hantar ke sini. Owner tengok dalam Setting › Kelajuan app.
// Simpan 14 hari sahaja.
const LJ_TAB = 'Laju', LJ_H = ['Masa', 'Email', 'Modul', 'Fungsi', 'Ms', 'Ok', 'Peranti'];
function ljSheet_() { const b = buku_(PropertiesService.getScriptProperties().getProperty('SHEET')); let s = b.getSheetByName(LJ_TAB); if (!s) { s = b.insertSheet(LJ_TAB); s.getRange(1, 1, 1, LJ_H.length).setValues([LJ_H]); s.setFrozenRows(1); } return s; }
function lajuSimpan_(me, L) {
  if (!Array.isArray(L) || !L.length) return true;
  const R = L.slice(-300).filter(x => Array.isArray(x) && x.length >= 6).map(x => [String(x[0]).slice(0, 19).replace('T', ' '), me.email, String(x[1]).slice(0, 20), String(x[2]).slice(0, 40), Math.max(0, Math.min(600000, Number(x[3]) || 0)), x[4] ? 1 : 0, String(x[5] || '').slice(0, 10)]);
  if (!R.length) return true;
  kunci_(() => { const s = ljSheet_(); s.getRange(s.getLastRow() + 1, 1, R.length, LJ_H.length).setValues(R);
    // buang data lebih 14 hari (sekali sekala)
    if (Math.random() < 0.05 && s.getLastRow() > 2) { const v = s.getRange(2, 1, s.getLastRow() - 1, 1).getValues(), had = Utilities.formatDate(new Date(Date.now() - 14 * 864e5), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); let n = 0; while (n < v.length && String(v[n][0]).slice(0, 10) < had) n++; if (n) s.deleteRows(2, n); }
  });
  return true;
}
/** Ringkasan untuk owner: setiap modul + fungsi, ikut peranti. hari = berapa hari ke belakang (default 3). */
function lajuRingkas_(me, hari) {
  perlu_(me.owner, 'Kelajuan app'); hari = Math.min(14, Math.max(1, Number(hari) || 3));
  const s = ljSheet_(), n = s.getLastRow() - 1; if (n < 1) return {hari: hari, list: [], jumlah: 0};
  const v = s.getRange(2, 1, n, LJ_H.length).getValues(), had = Utilities.formatDate(new Date(Date.now() - hari * 864e5), 'Asia/Kuala_Lumpur', "yyyy-MM-dd'T'HH:mm"), G = {};
  v.forEach(r => { if (String(r[0]).replace(' ', 'T') < had) return; const k = r[2] + '|' + r[3]; const g = G[k] || (G[k] = {modul: r[2], fungsi: r[3], ms: [], gagal: 0, peranti: {}}); g.ms.push(Number(r[4])); if (!r[5]) g.gagal++; g.peranti[r[6]] = (g.peranti[r[6]] || 0) + 1; });
  const list = Object.keys(G).map(k => { const g = G[k], m = g.ms.sort((a, b) => a - b), q = p => m[Math.floor(p * (m.length - 1))];
    return {modul: g.modul, fungsi: g.fungsi, bil: m.length, biasa: q(0.5), lambat: q(0.9), max: m[m.length - 1], gagal: g.gagal, peranti: g.peranti}; }).sort((a, b) => b.lambat * b.bil - a.lambat * a.bil);
  return {hari: hari, list: list, jumlah: list.reduce((t, x) => t + x.bil, 0)};
}

/**
 * PROSmile Pusat · 30_Minggu.gs (V33.5)
 * Roster minggu (Isnin–Ahad) ikut tarikh sebenar, untuk Kalendar klinik → tekan tarikh.
 * Setiap hari: S1 / S2 / S3 (Dr + assistant), Counter, Lab, Tak kerja (RD / MC / AL / EL ...), flag tak cukup orang.
 * Owner / Manager: semua minggu + boleh ubah satu hari sekali gus (rosterUbahHari).
 * Staf / Dr: minggu yang dah diterbit sahaja, tengok sahaja.
 * Bergantung pada 25_Roster.gs (rsCtx_, rsHari_, rsTulisTarikh_, rsBasi_) dan 28_Terbit.gs (rsMg_, rsTerbitIsnin_).
 */

/**
 * Tugas harian: setiap set = 1 Responsibility + 1 Cleaning (satu staf dapat satu set sehari).
 * Turutan = priority (set 1 paling penting). untuk: 'Klinik' (assistant + counter) atau 'Lab' (staf lab).
 * Hari tu ada N staf dalam kumpulan → set 1 hingga N mesti ada orang. Set selebihnya tak dibuat hari tu.
 * Disimpan dalam ScriptProperty tugasHarian (JSON [{r, c, u}]). Owner: Setting → Calendar → Tugas harian. Manager: Calendar → Setting tugas harian.
 */
const MG_TUGAS_ASAL = [{r: 'Shutter + Waiting area 1', c: 'Toilet B14 + Pantry', u: 'Klinik'}, {r: 'Waiting area 2 + Surau', c: 'Toilet bawah', u: 'Klinik'}, {r: 'Xray + Refreshment corner', c: 'Cermin pintu + Kaki 5', u: 'Klinik'}];
const mgBersih_ = x => ({r: String(x.r || '').trim(), c: String(x.c || '').trim(), u: x.u === 'Lab' ? 'Lab' : 'Klinik'});
function mgTugas_() {
  const s = String(PropertiesService.getScriptProperties().getProperty('tugasHarian') || '').trim(); if (!s) return MG_TUGAS_ASAL;
  try { const L = JSON.parse(s); if (Array.isArray(L)) return L.map(mgBersih_).filter(x => x.r || x.c); } catch (e) {}
  return MG_TUGAS_ASAL;
}
const mgTugasTeks_ = x => (x.r || '-') + ' | ' + (x.c || '-');   // bentuk yang disimpan dalam Agihan.Tugas
/** Simpan senarai tugas harian (turutan = priority). L = [{r, c, u}] */
function tugasHarianSimpan_(me, L) {
  rsBoleh_(me); if (!Array.isArray(L)) throw new Error('Senarai tak betul');
  const B = L.map(mgBersih_).filter(x => x.r || x.c);
  if (!B.length) throw new Error('Perlu sekurang-kurangnya satu set tugas');
  PropertiesService.getScriptProperties().setProperty('tugasHarian', JSON.stringify(B)); rsBasi_(); return B;
}
/** Kumpulan tugas seseorang hari tu: 'Lab' kalau di Lab, 'Klinik' kalau assistant surgery / counter, '' kalau lain (Dr, Manager, WFH). */
function mgKump_(C, o) { if (o.st !== 'Kerja' || o.win === 'dr') return ''; return o.t === 'L' ? 'Lab' : (o.t === 'C' || C.surg.indexOf(o.t) >= 0) ? 'Klinik' : ''; }

/**
 * Ambil alih tugas bila staf MC / EL / cuti selepas roster disusun (trigger setiap jam: hari ni dan esok).
 * Set priority tinggi yang dipegang staf tak bekerja → diberi kepada staf yang pegang set paling rendah (atau tiada set).
 * Staf yang tugas bertukar dapat Updates. Staf lain tak berubah.
 */
function mgSemakTugas() {
  const ini = klIni_(); [ini, kalHari_(ini, 1)].forEach(d => { try { mgSemakHari_(d); } catch (e) {} });
  rpCuba_();   // 40_RingkasanPagi: sekali sehari sekitar 7 pagi
}
function mgSemakHari_(d) {
  const C = rsCtx_(true), x = rsHari_(C, d); if (x.tutup) return 0;
  const P = mgTugas_(), tukar = {};
  const pegang = {}; x.org.forEach(o => { const r = rsBaris_(C, o.e, d) || {}; pegang[o.e] = String(r.Tugas || ''); });
  ['Klinik', 'Lab'].forEach(u => {
    const S = P.filter(p => p.u === u).map(mgTugasTeks_), kerja = x.org.filter(o => mgKump_(C, o) === u);
    if (!S.length || !kerja.length) return;
    const wajib = S.slice(0, kerja.length), ada = kerja.map(o => pegang[o.e]);
    const cuti = x.org.filter(o => o.st !== 'Kerja').map(o => pegang[o.e]);   // set yang dipegang staf tak bekerja
    const hilang = wajib.filter(t => ada.indexOf(t) < 0 && cuti.indexOf(t) >= 0); if (!hilang.length) return;   // hanya bila ada staf cuti yang pegang set
    // penderma: pegang set bukan wajib (paling rendah dulu), kemudian yang tiada set
    const pd = kerja.filter(o => wajib.indexOf(pegang[o.e]) < 0).sort((a, b) => S.indexOf(pegang[b.e]) - S.indexOf(pegang[a.e]));
    hilang.forEach((t, i) => { const o = pd[i]; if (o) { tukar[o.e] = {lama: pegang[o.e], baru: t}; pegang[o.e] = t; } });
  });
  const E = Object.keys(tukar); if (!E.length) return 0;
  kunci_(() => rsTulisTarikh_(C, d, plan => E.forEach(e => { if (plan[e]) { plan[e].Tugas = tukar[e].baru; plan[e].Oleh = 'Auto (staf cuti)'; } })));
  const T = hr_('Updates');
  E.forEach(e => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: '🧹', Tajuk: 'Tugas harian bertukar · ' + rsPk_(d), Teks: 'Ada staf cuti hari ni. Tugas anda: ' + tukar[e].baru.replace(' | ', ' · ') + (tukar[e].lama ? '\n(Sebelum ni: ' + tukar[e].lama.replace(' | ', ' · ') + ')' : ''), Masa: kini_()}));
  rsBasi_(); return E.length;
}
/** Pasang trigger setiap jam sekali sahaja. */
function mgTrigger_() {
  const P = PropertiesService.getScriptProperties(); if (P.getProperty('mgTrig') === '1') return;
  try { if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'mgSemakTugas')) ScriptApp.newTrigger('mgSemakTugas').timeBased().everyHours(1).create(); P.setProperty('mgTrig', '1'); } catch (e) {}
}

/** Isnin bagi minggu tarikh d. */
function mgIsnin_(d) { const p = d.split('-').map(Number), dow = (new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay() + 6) % 7; return kalHari_(d, -dow); }

/** Hari ni buka malam? Ada sesiapa bekerja melepasi masa tamat asal (contoh 6.45). */
function mgMalam_(C, x) { const tamat = (C.asal || [0, 1125])[1]; return !x.tutup && x.org.some(o => o.st === 'Kerja' && o.masa && o.masa[1] > tamat); }

/** Senarai perkara yang tak cukup orang hari tu. */
function mgFlag_(C, x) {
  if (x.tutup) return [];
  const F = [], kerja = o => o.st === 'Kerja' && o.masa;
  C.surg.forEach(s => {
    const dr = x.org.filter(o => kerja(o) && o.win === 'dr' && o.t === s), st = x.org.filter(o => kerja(o) && o.win !== 'dr' && o.t === s);
    if (dr.length && !st.length) F.push(s + ' ada Dr, tiada assistant');
    else if (!dr.length && st.length) F.push(s + ' ada assistant, tiada Dr');
  });
  const buka = x.org.some(o => kerja(o) && o.win === 'dr');
  if (buka && !x.org.some(o => kerja(o) && o.win !== 'dr' && o.t === 'C')) F.push('Counter tiada orang');
  if (x.st && x.st.L === 'r') F.push('Lab tiada staf');
  return F;
}

/** Roster satu minggu. tarikh = mana-mana hari dalam minggu tu. */
function rosterMinggu_(me, tarikh) {
  if (me.owner || me.win === 'manager') { mgTrigger_(); tgIngatTrig_(); }   // 47_TugasIngat
  const boleh = me.owner || me.win === 'manager', ini = klIni_(), mula = mgIsnin_(klTkh_(tarikh || ini));
  const ck = CacheService.getScriptCache(), key = 'rsm' + mula + (boleh ? 'b' : 's') + rsG_();   // cache 15 minit, dibuang bila roster berubah (rsBasi_)
  const ada = ck.get(key); if (ada) { const z = JSON.parse(ada); z.ini = ini; return z; }
  const z = mgBina_(boleh, ini, mula); try { ck.put(key, JSON.stringify(z), RS_TTL); } catch (e) {} return z;
}
function mgBina_(boleh, ini, mula) {
  const tb = rsTerbitIsnin_(), hingga = tb ? kalHari_(tb, 6) : '';
  const C = rsCtx_(boleh), asal = C.asal || [585, 1125], H = [];
  for (let i = 0; i < 7; i++) {
    const d = kalHari_(mula, i), terbit = !!hingga && d <= hingga;
    if (!boleh && !terbit) { H.push({d: d, hari: rsHariNama_(d), draf: true}); continue; }
    const x = rsHari_(C, d), org = x.org.filter(o => o.st !== 'Tutup');
    const luar = o => String((rsBaris_(C, o.e, d) || {}).Luar || '');   // kerja luar: 'Taska ABC 10.00-12.00'
    const ringkas = o => ({e: boleh ? o.e : '', n: o.n, win: o.win, luar: luar(o), masa: o.masa ? rsTeksMasa_(o.masa) : '', ot: o.t === 'C' && !!o.masa && o.masa[0] <= asal[0] && o.masa[1] > asal[1]});
    const slot = {};
    C.surg.concat(['C', 'L', 'M', 'W']).forEach(t => slot[t] = org.filter(o => o.st === 'Kerja' && o.t === t).sort((a, b) => (a.win === 'dr' ? 0 : 1) - (b.win === 'dr' ? 0 : 1) || (a.masa ? a.masa[0] : 0) - (b.masa ? b.masa[0] : 0)).map(ringkas));
    const off = org.filter(o => o.st !== 'Kerja' && o.win !== 'dr').map(o => ({n: o.n, win: o.win, sebab: o.st === 'Cuti' ? (o.jenis || 'Cuti') : 'RD'}));
    H.push({d: d, hari: x.hari, tutup: x.tutup, ph: x.ph, sh: x.sh, phNama: x.phNama, ev: x.ev, malam: mgMalam_(C, x), terbit: terbit, slot: slot, off: off,
      flag: boleh ? mgFlag_(C, x) : [], periksa: (tgPemeriksa_(C, x) || {}).n || '',
      org: boleh ? org.map(o => { const r = rsBaris_(C, o.e, d) || {}; return {e: o.e, n: o.n, win: o.win, st: o.st, jenis: o.jenis, t: o.t, masa: o.masa ? rsTeksMasa_(o.masa).replace('–', '-') : '', tugas: String(r.Tugas || ''), rehat: String(r.Rehat || ''), luar: String(r.Luar || ''), boss: !!(C.a[o.e] && C.a[o.e].win === 'owner')}; }) : []});
  }
  return {mula: mula, minggu: rsMg_(mula).n, ini: ini, boleh: boleh, terbitHingga: hingga, surg: C.surg, asal: rsTeksMasa_(asal).replace('–', '-'), tugas: boleh ? mgTugas_().map(x => ({t: mgTugasTeks_(x), u: x.u})) : [], periksa: boleh ? tgPeriksaSenarai_() : [], hari: H};
}

/**
 * Ubah satu hari sekali gus (menu Ubah dalam roster minggu).
 * o = {tarikh, orang: [{email, kerja: true/false, tempat: 'S1'|'C'|'L'|'M'|'W' (WFH)..., masa: '10.00-18.40', tugas: 'Xray + Refreshment corner | Cermin pintu + Kaki 5', rehat: '1.00pm'}]}
 * Hanya orang dalam senarai yang berubah. Corak asal tak berubah.
 */
function rosterUbahHari_(me, o) {
  rsBoleh_(me); o = o || {}; const d = klTkh_(o.tarikh), L = Array.isArray(o.orang) ? o.orang : [];
  if (!L.length) { mgStSet_([d], 'S'); rsBasi_(); return rosterMinggu_(me, d); }   // tiada perubahan: tanda hari ni dah disemak
  const C = rsCtx_(true), sah = ['C', 'L', 'M', 'W'].concat(C.surg), asalTeks = rsTeksMasa_(C.asal).replace('–', '-');
  L.forEach(z => {
    if (!C.org.some(p => p.e === kecil_(z.email))) throw new Error('Staf tak dijumpai: ' + z.email);
    if (z.kerja && sah.indexOf(String(z.tempat || '')) < 0) throw new Error('Tempat tak betul untuk ' + z.email);
    if (z.kerja && z.masa && !rsJulat_(z.masa)) throw new Error('Masa tak betul: ' + z.masa + '. Contoh: 10.00-6.30');
    if (z.kerja && z.tempat === 'W') { const w = (C.a[kecil_(z.email)] || {}).win; if (w !== 'manager' && w !== 'owner') throw new Error('WFH hanya untuk Manager dan owner'); }
  });
  rsSetup_();   // pastikan column Tugas ada
  kunci_(() => rsTulisTarikh_(C, d, plan => L.forEach(z => {
    const r = plan[kecil_(z.email)]; if (!r) return;
    const t = String(z.tempat || ''), m = String(z.masa || '').trim();
    r.Status = z.kerja ? 'Kerja' : 'RD';
    if (z.kerja) { r.Duty = t.charAt(0) === 'S' ? t : rsNamaTempat_(t); r.Masa = m === asalTeks ? '' : m; }
    if (z.tugas !== undefined || !z.kerja) r.Tugas = z.kerja ? String(Array.isArray(z.tugas) ? z.tugas.join(', ') : z.tugas || '') : '';
    if (z.rehat !== undefined) r.Rehat = z.kerja ? String(z.rehat || '') : '';
    if (z.luar !== undefined || !z.kerja) r.Luar = z.kerja ? String(z.luar || '').slice(0, 80) : '';   // kerja luar sebelum masuk klinik (Masa = lepas balik, jadi tak dikira lewat)
    r.Oleh = me.nama;
  })));
  mgStSet_([d], 'S');   // ✓ hijau: hari ni dah disimpan (kalau dah terbit, minggu ni perlu terbit semula)
  rsBasi_(); return rosterMinggu_(me, d);
}

/* ---------- V33.6 Status hari & terbit ikut minggu ----------
 * Setiap tarikh: '' = belum disemak (✓ kelabu), 'S' = dah simpan (✓ hijau), 'T' = dah terbit (✓✓ hijau).
 * Disimpan dalam ScriptProperty rsHariSt (JSON {tarikh: 'S'|'T'}), 120 hari ke belakang dibuang.
 * Tarikh sebelum ciri ni wujud dan dalam julat yang dah diterbit dikira 'T'.
 * Butang minggu boleh ditekan bila semua hari buka dalam minggu tu dah 'S' / 'T'.
 */
const MG_ST = 'rsHariSt';
function mgSt_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(MG_ST) || '{}'); } catch (e) { return {}; } }
function mgStSet_(L, v) {
  const P = PropertiesService.getScriptProperties(), m = mgSt_(), had = kalHari_(klIni_(), -120);
  L.forEach(d => m[d] = v); Object.keys(m).forEach(d => { if (d < had) delete m[d]; });
  P.setProperty(MG_ST, JSON.stringify(m));
}
function mgStHari_(m, d, hingga) { return m[d] || (hingga && d <= hingga ? 'T' : ''); }

/** Tambah status hari (sv) dan senarai minggu (mg) pada output rosterBulan. */
function mgStatusBulan_(o) {
  const m = mgSt_(), h = o.terbitHingga, ini = o.ini, julat = kalHari_(rsMg_(ini).isnin, 20);   // minggu ni + 2 minggu depan = 3 minggu
  o.hari.forEach(x => x.sv = x.tutup ? '' : mgStHari_(m, x.d, h));
  o.mg = [];
  for (let i = 0; i < 6; i++) {
    const H = o.hari.slice(i * 7, i * 7 + 7), isn = H[0].d, buka = H.filter(x => !x.tutup), bk = buka.filter(x => x.d >= ini);
    const siap = bk.every(x => x.sv), terbit = buka.length > 0 && buka.every(x => x.sv === 'T'), ubah = !terbit && h && isn <= h && siap;
    o.mg.push({isnin: isn, n: rsMg_(isn).n, siap: siap, terbit: terbit, ubah: !!ubah, belum: bk.filter(x => !x.sv).length,
      segera: !terbit && !siap && H[6].d >= ini && isn <= julat, lalu: H[6].d < ini});
  }
}

/** Terbit satu minggu. Semua hari buka mesti dah disimpan. Minggu yang dah terbit tapi ada hari diubah → hantar semula Updates minggu tu. */
function rosterTerbitMinggu_(me, isnin) {
  rsBoleh_(me); const w = rsMg_(isnin).isnin, ini = klIni_(), m = mgSt_(), lama = rsTerbitIsnin_(), hingga = lama ? kalHari_(lama, 6) : '';
  const C = rsCtx_(), H = []; for (let i = 0; i < 7; i++) H.push(rsHari_(C, kalHari_(w, i)));
  const D = H.filter(x => !x.tutup).map(x => x.d), kurang = D.filter(d => d >= ini && !mgStHari_(m, d, hingga));   // hari dah lepas tak perlu disemak
  if (kurang.length) throw new Error('Belum siap: ' + kurang.map(rsPk_).join(', ') + '. Tekan tarikh, semak, kemudian Simpan.');
  if (lama && w <= lama) {   // dah terbit: hantar semula minggu ni sahaja
    const T = hr_('Updates'), g = rsMg_(w), tj = 'Roster DIKEMAS KINI Minggu ' + g.n + ' · ' + rsPk_(w) + '–' + rsPk_(g.ahad) + '/' + g.ahad.slice(0, 4);
    C.org.forEach(p => {
      const k = H.map(x => { const o = x.org.find(z => z.e === p.e) || {}; return x.hari.slice(0, 3) + ' ' + rsPk_(x.d) + ': ' + (o.st === 'Kerja' ? (o.t ? rsNamaTempat_(o.t) + ' ' : '') + (o.masa ? rsTeksMasa_(o.masa) : '') : o.st === 'Cuti' ? o.jenis || 'Cuti' : x.tutup ? 'Tutup' : 'RD'); });
      hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: p.e, Ikon: '📅', Tajuk: tj, Teks: k.join('\n') + '\nTekan untuk buka Roster.', Masa: kini_()});
    });
    try { add_('LogAkses', {Masa: kini_(), Oleh: me.email, Siapa: '-', Perubahan: 'Publish semula roster Minggu ' + g.n + ' (' + w + ')'}); } catch (e) {}
  } else {
    // minggu sebelum yang belum terbit mesti siap juga (terbit berturutan)
    const mula = lama && lama >= rsMg_(ini).isnin ? kalHari_(lama, 7) : rsMg_(ini).isnin;
    for (let a = mula; a < w; a = kalHari_(a, 7)) {
      const L = []; for (let i = 0; i < 7; i++) L.push(kalHari_(a, i));
      const k2 = L.filter(d => d >= ini && !rsHari_(C, d).tutup && !mgStHari_(m, d, hingga));
      if (k2.length) throw new Error('Minggu ' + rsMg_(a).n + ' belum siap (' + k2.map(rsPk_).join(', ') + '). Publish minggu tu dulu.');
    }
    rosterTerbit_(me, w);
    const S = []; for (let a = mula; a <= w; a = kalHari_(a, 7)) for (let i = 0; i < 7; i++) S.push(kalHari_(a, i));
    mgStSet_(S, 'T');
  }
  mgStSet_(D, 'T'); rsBasi_(); klBasi_();
  return rosterBulan_(me, w.slice(0, 7));
}

/**
 * PROSmile Pusat · 31_Awam.gs (V33.7)
 * Jadual Dr untuk website (awam, tanpa login). Hanya minggu yang dah Publish.
 * Didedahkan: tarikh, buka / tutup, buka malam, nama Dr dan masa. TIDAK didedahkan: staf, cuti, MC, email.
 * Website panggil: <URL Pusat>?jadual=1  → JSON {kemaskini, hari: [{d, hari, tutup, ph, malam, dr: [{n, masa}]}]}
 * Cache 15 minit, dibuang bila roster berubah (rsBasi_).
 */
function jadualAwam_() {
  const c = CacheService.getScriptCache(), k = 'awam' + rsG_(), ada = c.get(k); if (ada) return ada;
  const tb = rsTerbitIsnin_(), ini = klIni_(), hingga = tb ? kalHari_(tb, 6) : '', C = rsCtx_(true), H = [];
  for (let i = 0; i < 21; i++) {
    const d = kalHari_(ini, i); if (!hingga || d > hingga) break;
    const x = rsHari_(C, d), dr = x.org.filter(o => o.win === 'dr' && o.st === 'Kerja' && o.masa && o.t !== 'W');
    H.push({d: d, hari: x.hari, tutup: !!x.tutup, ph: x.phNama || (x.ph ? 'Cuti umum' : ''), malam: mgMalam_(C, x),
      dr: x.tutup ? [] : dr.sort((a, b) => a.masa[0] - b.masa[0]).map(o => ({n: o.n, masa: rsTeksMasa_(o.masa), m: o.masa}))});   // m = [minit mula, minit tamat]
  }
  const z = JSON.stringify({kemaskini: kini_(), hari: H}); try { c.put(k, z, RS_TTL); } catch (e) {} return z;
}

/**
 * PROSmile Pusat · 32_Utama.gs (V34 · Fasa 2)
 * Kad di Utama staf (phone):
 *   Kiri  "My off day"  : hari tak bekerja 3 minggu ke depan (RD, cuti umum / tutup, MC, AL, EL...) + AL yang belum lulus (butang Ingatkan owner).
 *   Kanan "Baki saya"   : medical claim (dari Gaji). Baki AL / MC dikira di HR (getCuti) dan disambung di phone.
 * Cache 15 minit setiap orang, dibuang bila roster berubah (rsBasi_).
 */
function utamaSaya_(me) {
  const ck = CacheService.getScriptCache(), key = 'uts' + hash_(me.email).slice(0, 16) + rsG_(), ada = ck.get(key);
  const z = ada ? JSON.parse(ada) : utamaBina_(me);
  if (!ada) try { ck.put(key, JSON.stringify(z), RS_TTL); } catch (e) {}
  // AL menunggu lulus sentiasa segar (tak dicache)
  const ini = klIni_();
  z.tunggu = hr_('Cuti').d.filter(r => kecil_(r.Email) === me.email && r.Status === 'Menunggu' && tkh_(r.Tamat || r.Mula) >= ini)
    .map(r => ({id: String(r.ID), jenis: String(r.Jenis || 'Cuti'), dari: tkh_(r.Mula), hingga: tkh_(r.Tamat) || tkh_(r.Mula), hari: num_(r.Hari)}));
  try { if (me.win === 'staf' || me.win === 'manager') { const s = gajiSet_(); z.claim = {had: s.CLAIM_SETAHUN, baki: Math.max(0, r2_(s.CLAIM_SETAHUN - claimGuna_(me.email)))}; } } catch (e) {}
  // Lewat bulan ni (segar): berapa hari lewat dah guna, had LEWAT_MAX (Setting gaji)
  try { if (me.win === 'staf' || me.win === 'manager') { const s = gajiSet_(), b = ini.slice(0, 7), H = hr_('Hadir').d.filter(r => kecil_(r.Email) === me.email && tkh_(r.Tarikh).slice(0, 7) === b && Number(r['Lewat minit'] || 0) > 0);
    z.lewat = {guna: H.length, had: s.LEWAT_MAX, tolak: H.filter(r => /tolak/i.test(r.Keputusan)).length}; } } catch (e) {}
  return z;
}
function utamaBina_(me) {
  const ini = klIni_(), C = rsCtx_(true), tb = rsTerbitIsnin_(), hingga = tb ? kalHari_(tb, 6) : '', off = [];
  for (let i = 0; i < 21; i++) {
    const d = kalHari_(ini, i), x = rsHari_(C, d), o = x.org.find(p => p.e === me.email);
    let sebab = '';
    if (x.tutup) sebab = x.phNama || (x.ph ? 'Cuti umum' : 'Klinik tutup');
    else if (o && o.st === 'Cuti') sebab = o.jenis || 'Cuti';
    else if (o && o.st !== 'Kerja') sebab = x.ph ? (x.phNama || 'Cuti umum') : 'RD';
    if (sebab) off.push({d: d, hari: x.hari, sebab: sebab, draf: !hingga || d > hingga});
  }
  return {ini: ini, off: off};
}
/** Staf tekan "Ingatkan owner" untuk AL yang belum lulus. Sekali sehari setiap permohonan. */
function cutiIngat_(me, id) {
  const r = hr_('Cuti').d.find(x => String(x.ID) === String(id) && kecil_(x.Email) === me.email && x.Status === 'Menunggu');
  if (!r) throw new Error('Permohonan tak dijumpai atau dah diputuskan');
  const ck = CacheService.getScriptCache(), k = 'ingat' + id + klIni_(); if (ck.get(k)) throw new Error('Dah diingatkan hari ni. Cuba esok.');
  const C = rsCtx_(true), T = hr_('Updates'), tk = rsPk_(tkh_(r.Mula)) + (tkh_(r.Tamat) && tkh_(r.Tamat) !== tkh_(r.Mula) ? '–' + rsPk_(tkh_(r.Tamat)) : '');
  Object.keys(C.a).filter(e => C.a[e].win === 'owner').forEach(e => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: '⏰', Tajuk: 'Peringatan: cuti ' + r.Nama + ' menunggu lulus', Teks: r.Jenis + ' ' + tk + '. Buka Pending untuk Lulus atau Tolak.', Masa: kini_()}));
  ck.put(k, '1', 21600); return {ok: true};
}

/**
 * PROSmile Pusat · 33_Tugas.gs (V34 · Fasa 2)
 * Tugas harian di Utama staf: staf tekan Siap (boleh tambah gambar). Pemeriksa hari tu tekan OK. Tiada kelulusan owner.
 * Pemeriksa = orang pertama dalam senarai (Setting tugas harian → Pemeriksa) yang bekerja di klinik hari tu (bukan RD / cuti / WFH).
 * Disimpan dalam Agihan (HR): TugasSiap (masa), TugasFoto (id gambar Drive), TugasOK ("Nama · masa").
 */
function tgPeriksaSenarai_() { try { const L = JSON.parse(PropertiesService.getScriptProperties().getProperty('tugasPeriksa') || '[]'); return Array.isArray(L) ? L.map(kecil_).filter(Boolean) : []; } catch (e) { return []; } }
/** Pemeriksa hari tu: {e, n} atau null. */
function tgPemeriksa_(C, x) {
  const L = tgPeriksaSenarai_().length ? tgPeriksaSenarai_() : Object.keys(C.a).filter(e => C.a[e].win === 'manager');
  for (const e of L) { const o = x.org.find(p => p.e === e); if (o && o.st === 'Kerja' && o.t !== 'W') return {e: o.e, n: o.n}; }
  return null;
}
/** Tulis medan tugas untuk seorang pada tarikh d (buat baris Agihan dulu kalau belum ada). */
function tgTulis_(C, e, d, o) {
  kunci_(() => {
    let T = hr_('Agihan'), r = T.d.find(z => tkh_(z.Tarikh) === d && kecil_(z.Email) === e);
    if (!r) { rsTulisTarikh_(C, d, () => {}); T = hr_('Agihan'); r = T.d.find(z => tkh_(z.Tarikh) === d && kecil_(z.Email) === e); }
    if (!r) throw new Error('Roster hari ni belum ada'); hrSet_(T, r._r, o);
  });
  rsBasi_();
}
/** Kad tugas di Utama: tugas saya + (kalau saya pemeriksa) senarai semua. */
function tugasHari_(me) {
  rsSetup_();
  const d = klIni_(), C = rsCtx_(true), x = rsHari_(C, d), pm = tgPemeriksa_(C, x), baris = e => rsBaris_(C, e, d) || {};
  const sy = baris(me.email), out = {d: d, pemeriksa: pm ? pm.n : '', saya: sy.Tugas ? {tugas: String(sy.Tugas), siap: String(sy.TugasSiap || ''), foto: !!sy.TugasFoto, ok: String(sy.TugasOK || '')} : null};
  if (pm && pm.e === me.email || me.owner) out.semak = x.org.filter(o => o.st === 'Kerja').map(o => { const r = baris(o.e); return r.Tugas ? {e: o.e, n: o.n, tugas: String(r.Tugas), siap: String(r.TugasSiap || ''), foto: !!r.TugasFoto, ok: String(r.TugasOK || '')} : null; }).filter(Boolean);
  return out;
}
function tugasSiap_(me, o) {
  o = o || {}; const d = klIni_(), C = rsCtx_(true), r = rsBaris_(C, me.email, d) || {};
  if (!r.Tugas) throw new Error('Tiada tugas harian untuk anda hari ni');
  const f = o.foto ? simpanGambar_(o.foto, 'Tugas harian', me.nama + ' ' + d) : '';
  tgTulis_(C, me.email, d, {TugasSiap: kini_(), TugasFoto: f || r.TugasFoto || '', TugasOK: ''});
  return tugasHari_(me);
}
function tugasOK_(me, email) {
  const d = klIni_(), C = rsCtx_(true), x = rsHari_(C, d), pm = tgPemeriksa_(C, x);
  if (!me.owner && !(pm && pm.e === me.email)) throw new Error('Hanya pemeriksa hari ni boleh tanda OK');
  tgTulis_(C, kecil_(email), d, {TugasOK: me.nama + ' · ' + kini_().slice(11, 16)});
  return tugasHari_(me);
}
function tugasGambar_(me, email) {
  const d = klIni_(), C = rsCtx_(true), x = rsHari_(C, d), pm = tgPemeriksa_(C, x), e = kecil_(email);
  if (!me.owner && e !== me.email && !(pm && pm.e === me.email)) throw new Error('Tiada akses');
  const id = (rsBaris_(C, e, d) || {}).TugasFoto; if (!id) throw new Error('Tiada gambar');
  const b = DriveApp.getFileById(id).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
/** Senarai pemeriksa ikut turutan (email). Owner / Manager. */
function tugasPeriksaSimpan_(me, L) {
  rsBoleh_(me); if (!Array.isArray(L)) throw new Error('Senarai tak betul');
  PropertiesService.getScriptProperties().setProperty('tugasPeriksa', JSON.stringify(L.map(kecil_).filter(Boolean).slice(0, 10))); rsBasi_(); return tgPeriksaSenarai_();
}

/**
 * PROSmile Pusat · 34_CutiRisiko.gs (V34 · Fasa 2)
 * Untuk kad cuti dalam Pending: kalau cuti ni diluluskan, siapa kerja dan tahap risiko operasi.
 *   hijau  = Selamat: semua surgery yang ada Dr masih ada assistant, counter masih ada orang lebih.
 *   kuning = Ketat: masih cukup, tapi tiada orang lebih (contoh counter tinggal 1).
 *   merah  = Kacau operasi: ada surgery ber-Dr tanpa assistant, atau counter kosong.
 * Juga: siapa lagi mohon / dah dapat cuti tarikh sama, ikut turutan siapa mohon dulu.
 */
function cutiRisiko_(C, email, dari, hingga) {
  const tahap = ['hijau', 'kuning', 'merah'], cuti = hr_('Cuti').d, out = {warna: 'hijau', hari: [], lain: []};
  let paling = 0;
  for (let d = dari; d <= (hingga || dari); d = kalHari_(d, 1)) {
    const x = rsHari_(C, d); if (x.tutup) continue;
    const kerja = x.org.filter(o => o.st === 'Kerja' && o.e !== email && o.t !== 'W'), dia = x.org.find(o => o.e === email);
    let t = 0;
    C.surg.forEach(s => { const dr = kerja.filter(o => o.win === 'dr' && o.t === s).length, st = kerja.filter(o => o.win !== 'dr' && o.t === s).length; if (dr && !st) t = 2; else if (dr && st === 1 && dia && dia.t === s) t = Math.max(t, 1); });
    const kt = kerja.filter(o => o.win !== 'dr' && o.t === 'C').length; if (!kt && kerja.some(o => o.win === 'dr')) t = 2; else if (kt === 1 && dia && dia.t === 'C') t = Math.max(t, 1);
    paling = Math.max(paling, t);
    out.hari.push({d: d, warna: tahap[t], kerja: kerja.map(o => o.n + ' (' + (o.win === 'dr' ? 'Dr ' : '') + (o.t || '-') + ')')});
  }
  out.warna = tahap[paling];
  cuti.filter(r => kecil_(r.Email) !== email && ['Menunggu', 'Lulus', 'Diluluskan'].indexOf(String(r.Status)) >= 0 && tkh_(r.Mula) <= (hingga || dari) && (tkh_(r.Tamat) || tkh_(r.Mula)) >= dari)
    .sort((a, b) => String(tkh_(a.Dimohon) || '').localeCompare(String(tkh_(b.Dimohon) || '')))
    .forEach(r => out.lain.push({n: String(r.Nama), jenis: String(r.Jenis), status: String(r.Status), dimohon: tkh_(r.Dimohon)}));
  return out;
}

/**
 * PROSmile Pusat · 35_EOTM.gs (V34 · Fasa 2) · Employee of the Month
 * - Setiap minggu (buka hari Jumaat), staf dan Dr undi seorang staf yang paling perform. Tak boleh undi diri sendiri. Dr tak jadi calon.
 * - Selagi belum undi minggu ni, ia keluar di Utama (kad Undi). Staf off pun boleh undi guna phone.
 * - Staf nampak markah sendiri sahaja. Owner dedah dan umumkan hujung bulan (semua dapat Updates nama pemenang, tanpa markah).
 * - Seri: kurang lewat menang, kemudian kurang EL. Masih seri = 2 pemenang.
 * - Bonus = Setting gaji → EOTM_BONUS, masuk gaji bulan tu sendiri (8_GajiBulan.gs).
 * Data: ScriptProperty eotm_YYYY-MM = {u: {isnin: {pengundi: calon}}, umum: [email], bonus}.
 */
function eoK_(b) { return 'eotm_' + b; }
function eoBaca_(b) { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(eoK_(b)) || '{}'); } catch (e) { return {}; } }
function eoTulis_(b, z) { PropertiesService.getScriptProperties().setProperty(eoK_(b), JSON.stringify(z)); }
/** Minggu undian: Jumaat hingga Khamis depan. Undi dikira untuk bulan hari Jumaat tu. */
function eoMinggu_() {
  const ini = klIni_(), p = ini.split('-').map(Number), dow = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(), jum = kalHari_(ini, -((dow + 2) % 7));
  return {jumaat: jum, bulan: jum.slice(0, 7)};
}
function eoCalon_(C) { return Object.keys(C.a).filter(e => C.a[e].aktif !== false && (C.a[e].win === 'staf' || C.a[e].win === 'manager')).map(e => ({e: e, n: (C.org.find(o => o.e === e) || {}).n || C.a[e].nama || e})); }
function eotmSaya_(me) {
  const w = eoMinggu_(), z = eoBaca_(w.bulan), u = (z.u || {})[w.jumaat] || {}, C = rsCtx_(true), id = hash_(me.email).slice(0, 12);
  const skor = Object.keys(z.u || {}).reduce((a, k) => a + Object.keys(z.u[k]).filter(v => z.u[k][v] === me.email).length, 0);
  return {jumaat: w.jumaat, bulan: w.bulan, dahUndi: !!u[id], calon: eoCalon_(C).filter(c => c.e !== me.email), skor: me.win === 'staf' || me.win === 'manager' ? skor : null, umum: (z.umum || []).map(e => (eoCalon_(C).find(c => c.e === e) || {}).n || e)};
}
function eotmUndi_(me, email) {
  email = kecil_(email); if (email === me.email) throw new Error('Tak boleh undi diri sendiri');
  const C = rsCtx_(true); if (!eoCalon_(C).some(c => c.e === email)) throw new Error('Calon tak sah');
  let out; kunci_(() => { const w = eoMinggu_(), z = eoBaca_(w.bulan); z.u = z.u || {}; z.u[w.jumaat] = z.u[w.jumaat] || {}; z.u[w.jumaat][hash_(me.email).slice(0, 12)] = email; eoTulis_(w.bulan, z); });
  out = eotmSaya_(me); return out;
}
/** Owner: markah bulan (disembunyi sampai owner minta), dengan pemecah seri. */
function eotmOwner_(me, bulan) {
  perlu_(me.owner, 'Employee of the Month'); const b = bulan || klIni_().slice(0, 7), z = eoBaca_(b), C = rsCtx_(true), S = {};
  Object.keys(z.u || {}).forEach(k => Object.keys(z.u[k]).forEach(v => { const e = z.u[k][v]; S[e] = (S[e] || 0) + 1; }));
  const lewat = {}, el = {};
  try { hr_('Hadir').d.filter(r => tkh_(r.Tarikh).slice(0, 7) === b && num_(r['Lewat (min)'] || r.Lewat) > 0).forEach(r => { const e = kecil_(r.Email); lewat[e] = (lewat[e] || 0) + 1; }); } catch (e) {}
  try { hr_('Cuti').d.filter(r => String(r.Jenis) === 'EL' && /Lulus/.test(String(r.Status)) && tkh_(r.Mula).slice(0, 7) === b).forEach(r => { const e = kecil_(r.Email); el[e] = (el[e] || 0) + num_(r.Hari || 1); }); } catch (e) {}
  const L = eoCalon_(C).map(c => ({e: c.e, n: c.n, undi: S[c.e] || 0, lewat: lewat[c.e] || 0, el: el[c.e] || 0})).sort((a, b) => b.undi - a.undi || a.lewat - b.lewat || a.el - b.el);
  const top = L[0] && L[0].undi ? L.filter(x => x.undi === L[0].undi && x.lewat === L[0].lewat && x.el === L[0].el) : [];
  return {bulan: b, senarai: L, pemenang: top.map(x => x.e), umum: z.umum || [], bonus: gajiSet_().EOTM_BONUS, minggu: Object.keys(z.u || {}).length};
}
function eotmUmum_(me, bulan) {
  const o = eotmOwner_(me, bulan); if (!o.pemenang.length) throw new Error('Belum ada undian bulan ni');
  if (o.umum.length) throw new Error('Bulan ni dah diumumkan');
  const z = eoBaca_(o.bulan); z.umum = o.pemenang; z.bonus = o.bonus; eoTulis_(o.bulan, z);
  const nama = o.senarai.filter(x => o.pemenang.indexOf(x.e) >= 0).map(x => x.n).join(' dan '), C = rsCtx_(true), T = hr_('Updates');
  C.org.forEach(p => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: p.e, Ikon: '🏆', Tajuk: 'Employee of the Month ' + blnNama2_(o.bulan), Teks: 'Tahniah ' + nama + '! Terima kasih semua yang mengundi.', Masa: kini_()}));
  return eotmOwner_(me, o.bulan);
}
/** Bonus EOTM untuk gaji (8_GajiBulan.gs). Dibahagi sama rata kalau 2 pemenang. */
function eotmBonus_(bulan, email) { const z = eoBaca_(bulan), w = z.umum || []; return w.indexOf(email) >= 0 ? r2_(num_(z.bonus) / w.length) : 0; }

/**
 * PROSmile Pusat · 36_PartTimer.gs (V34) · Dr / staf part-timer tanpa app (locum, probation)
 * Owner isi nama sahaja. Sistem bagi email dalaman (pt-xxxx@part.prosmile), jadi tiada login dan tiada app.
 * Nama tu terus keluar dalam Calendar (pilihan Dr / staf) dan jadual website.
 */
function tambahPartTimer_(me, o) {
  perlu_(me.owner, 'Employee'); o = o || {};
  const nama = String(o.nama || '').trim(); if (!nama) throw new Error('Isi nama');
  const win = o.win === 'staf' ? 'staf' : 'dr', email = 'pt-' + Utilities.getUuid().slice(0, 8) + '@part.prosmile';
  saveEmployee_(me, [{baru: true, email: email, nama: win === 'dr' && !/^dr\b/i.test(nama) ? 'Dr ' + nama : nama, win: win, bahagian: '', status: 'Part-time', aktif: true, mod: {}}]);
  rsBasi_(); return {email: email};
}

/**
 * PROSmile Pusat · 37_Resit.gs (V35) · Simpan resit owner
 * Owner ambil gambar / upload fail resit (gambar atau PDF) terus bila dapat, lepas tu resit fizikal boleh dibuang.
 * Pilih jenis: Petty cash / Claim / Medical / Lain. Amaun dan nota pilihan.
 * Manager nampak senarai, proses bila sesuai (claim, ledger), dan tanda "Dah proses". Bukan bayaran automatik.
 * Fail disimpan dalam folder Drive Claude › Resit (private, owner sahaja). Tab Resit dibuat sendiri kali pertama.
 */
const RESIT_JENIS = ['Petty cash', 'Claim', 'Medical', 'Lain'];
function resitTab_() {
  TAB.Resit = ['ID', 'Masa', 'Oleh', 'Email', 'Jenis', 'Amaun', 'Tarikh', 'Nota', 'Fail', 'Format', 'Status', 'Proses', 'MasaProses'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  if (!b.getSheetByName('Resit')) { const s = b.insertSheet('Resit'); s.getRange(1, 1, 1, TAB.Resit.length).setValues([TAB.Resit]).setFontWeight('bold'); s.setFrozenRows(1); }
}
const resitBoleh_ = me => me.owner || me.win === 'manager';
function resitFolder_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('resitFolder');
  if (id) try { return DriveApp.getFolderById(id); } catch (e) {}
  const f = folder_('Resit'); P.setProperty('resitFolder', f.getId()); return f;   // dalam folder Claude sahaja
}
function resitSenarai_(me) {
  if (!resitBoleh_(me)) throw new Error('Owner dan Manager sahaja'); resitTab_();
  return {jenis: RESIT_JENIS, list: rows_('Resit').reverse().slice(0, 300).map(r => ({id: r.ID, masa: r.Masa, oleh: r.Oleh, jenis: r.Jenis, amaun: num_(r.Amaun), tarikh: r.Tarikh, nota: r.Nota, format: r.Format, status: r.Status || 'Baru', proses: r.Proses}))};
}
/** o = {fail: dataURL (gambar / PDF), jenis, amaun, tarikh, nota} */
function resitHantar_(me, o) {
  if (!resitBoleh_(me)) throw new Error('Owner dan Manager sahaja'); resitTab_(); o = o || {};
  const m = String(o.fail || '').match(/^data:([\w\/+.-]+);base64,(.+)$/); if (!m) throw new Error('Pilih gambar atau fail resit');
  if (!/^image\/|application\/pdf/.test(m[1])) throw new Error('Hanya gambar atau PDF');
  if (m[2].length > 14e6) throw new Error('Fail terlalu besar (maksimum lebih kurang 10MB)');
  const jenis = RESIT_JENIS.indexOf(o.jenis) >= 0 ? o.jenis : 'Lain', id = id_('RS'), ext = m[1] === 'application/pdf' ? 'pdf' : 'jpg';
  const f = resitFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], id + ' ' + jenis + '.' + ext));
  kunci_(() => add_('Resit', {ID: id, Masa: kini_(), Oleh: me.nama, Email: me.email, Jenis: jenis, Amaun: num_(o.amaun) || '', Tarikh: o.tarikh ? tkh_(o.tarikh) : klIni_(), Nota: klTeks_(o.nota || ''), Fail: f.getId(), Format: ext, Status: 'Baru'}));
  return resitSenarai_(me);
}
function resitLihat_(me, id) {
  if (!resitBoleh_(me)) throw new Error('Owner dan Manager sahaja'); resitTab_();
  const r = rows_('Resit').find(x => x.ID === id); if (!r) throw new Error('Resit tak dijumpai');
  const b = DriveApp.getFileById(r.Fail).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
/** Manager / owner tanda dah proses (atau buka semula). */
function resitProses_(me, id, siap) {
  if (!resitBoleh_(me)) throw new Error('Owner dan Manager sahaja'); resitTab_();
  kunci_(() => { const r = rows_('Resit').find(x => x.ID === id); if (!r) throw new Error('Resit tak dijumpai'); set_('Resit', r._r, siap ? {Status: 'Dah proses', Proses: me.nama, MasaProses: kini_()} : {Status: 'Baru', Proses: '', MasaProses: ''}); });
  return resitSenarai_(me);
}
function resitBuang_(me, id) {
  perlu_(me.owner, 'Resit'); resitTab_();
  kunci_(() => { const r = rows_('Resit').find(x => x.ID === id); if (!r) throw new Error('Resit tak dijumpai'); try { DriveApp.getFileById(r.Fail).setTrashed(true); } catch (e) {} tab_('Resit').deleteRow(r._r); });
  return resitSenarai_(me);
}

/**
 * PROSmile Pusat · 38_ArahanStaf.gs (V36) · Arahan owner / Manager → staf (satu hala)
 * Owner / Manager hantar arahan kepada staf tertentu atau semua staf. Staf dapat Updates.
 * Di Utama staf: kad Arahan. Staf tekan Siap (boleh tambah gambar dan nota). Tiada balasan / chat.
 * Penghantar nampak status setiap orang (Baru / Siap) di page Arahan staf.
 * Tab ArahanStaf dibuat sendiri kali pertama. Satu row setiap penerima.
 */
function asTab_() {
  TAB.ArahanStaf = ['ID', 'Kump', 'Masa', 'Oleh', 'Untuk', 'Nama', 'Teks', 'Akhir', 'Status', 'MasaSiap', 'Nota', 'Foto'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  if (!b.getSheetByName('ArahanStaf')) { const s = b.insertSheet('ArahanStaf'); s.getRange(1, 1, 1, TAB.ArahanStaf.length).setValues([TAB.ArahanStaf]).setFontWeight('bold'); s.setFrozenRows(1); }
}
const asBoleh_ = me => me.owner || me.win === 'manager';
const asPk_ = d => { d = String(d || '').slice(0, 10); return d ? Number(d.slice(8)) + '/' + Number(d.slice(5, 7)) : ''; };
/** Penghantar: senarai staf + arahan 60 hari kebelakang, dikumpul ikut arahan. */
function arahanStafSenarai_(me) {
  if (!asBoleh_(me)) throw new Error('Owner dan Manager sahaja'); asTab_();
  const C = rsCtx_(true), had = kalHari_(klIni_(), -60), G = {};
  rows_('ArahanStaf').filter(r => String(r.Masa).slice(0, 10) >= had).forEach(r => {
    const g = G[r.Kump] = G[r.Kump] || {kump: r.Kump, masa: r.Masa, oleh: r.Oleh, teks: r.Teks, akhir: r.Akhir, orang: []};
    g.orang.push({id: r.ID, n: r.Nama, status: r.Status || 'Baru', siap: r.MasaSiap, nota: r.Nota, foto: !!r.Foto});
  });
  return {staf: C.org.filter(o => o.win !== 'dr').map(o => ({e: o.e, n: o.n})), list: Object.values(G).sort((a, b) => String(b.masa).localeCompare(String(a.masa)))};
}
/** o = {untuk: ['email', ...] atau ['semua'], teks, akhir: 'YYYY-MM-DD' (pilihan)} */
function arahanStafHantar_(me, o) {
  if (!asBoleh_(me)) throw new Error('Owner dan Manager sahaja'); asTab_(); o = o || {};
  const teks = String(o.teks || '').trim().slice(0, 600); if (!teks) throw new Error('Tulis arahan dulu');
  const C = rsCtx_(true), staf = C.org.filter(o2 => o2.win !== 'dr' && o2.e !== me.email);
  const L = (o.untuk || []).indexOf('semua') >= 0 ? staf : staf.filter(p => (o.untuk || []).map(kecil_).indexOf(p.e) >= 0);
  if (!L.length) throw new Error('Pilih sekurang-kurangnya seorang staf');
  const kump = id_('AK'), masa = kini_(), akhir = o.akhir ? tkh_(o.akhir) : '', T = hr_('Updates');
  kunci_(() => L.forEach(p => add_('ArahanStaf', {ID: id_('AS'), Kump: kump, Masa: masa, Oleh: me.nama, Untuk: p.e, Nama: p.n, Teks: teks, Akhir: akhir, Status: 'Baru'})));
  L.forEach(p => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: p.e, Ikon: '📌', Tajuk: 'Arahan dari ' + me.nama, Teks: teks + (akhir ? '\nSebelum ' + asPk_(akhir) : '') + '\nBuka Utama dan tekan Siap bila dah buat.', Masa: masa}));
  return arahanStafSenarai_(me);
}
/** Staf: arahan untuk saya (yang Baru + Siap 7 hari kebelakang). */
function arahanSaya_(me) {
  asTab_(); const had = kalHari_(klIni_(), -7);
  return rows_('ArahanStaf').filter(r => kecil_(r.Untuk) === me.email && (r.Status !== 'Siap' || String(r.MasaSiap).slice(0, 10) >= had))
    .reverse().map(r => ({id: r.ID, masa: r.Masa, oleh: r.Oleh, teks: r.Teks, akhir: r.Akhir, status: r.Status || 'Baru', siap: r.MasaSiap, nota: r.Nota}));
}
/** Staf tekan Siap. o = {id, nota, foto: dataURL (pilihan)} */
function arahanSiap_(me, o) {
  asTab_(); o = o || {};
  const r = rows_('ArahanStaf').find(x => x.ID === o.id && kecil_(x.Untuk) === me.email); if (!r) throw new Error('Arahan tak dijumpai');
  const f = o.foto ? simpanGambar_(o.foto, 'Arahan staf', me.nama + ' ' + klIni_()) : '';
  kunci_(() => set_('ArahanStaf', r._r, {Status: 'Siap', MasaSiap: kini_(), Nota: klTeks_(o.nota || '', 300), Foto: f || r.Foto || ''}));
  return arahanSaya_(me);
}
function arahanGambar_(me, id) {
  asTab_(); const r = rows_('ArahanStaf').find(x => x.ID === id); if (!r || !r.Foto) throw new Error('Tiada gambar');
  if (!asBoleh_(me) && kecil_(r.Untuk) !== me.email) throw new Error('Tiada akses');
  const b = DriveApp.getFileById(r.Foto).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
function arahanStafBuang_(me, kump) {
  if (!asBoleh_(me)) throw new Error('Owner dan Manager sahaja'); asTab_();
  kunci_(() => { const s = tab_('ArahanStaf'); rows_('ArahanStaf').filter(r => r.Kump === kump).map(r => r._r).sort((a, b) => b - a).forEach(n => s.deleteRow(n)); });
  return arahanStafSenarai_(me);
}

/**
 * PROSmile Pusat · 39_LogAktiviti.gs (V36) · Log aktiviti (siapa ubah apa, bila)
 * Setiap fungsi yang MENULIS (simpan, lulus, hantar, buang…) direkod automatik oleh doPost (2_Api).
 * Fungsi bacaan (senarai, lihat, get…) tak direkod. Gambar / fail (dataURL) dibuang dari ringkasan.
 * Owner sahaja boleh lihat (page Log aktiviti). Simpan 4000 baris terkini, yang lama dibuang automatik.
 * Ini rekod sahaja. Untuk batalkan sesuatu, guna butang dalam modul tu sendiri (contoh Buka semula, Batal).
 */
const AKT_BACA = /^(get|list|senarai|lihat|cari|semak)|Senarai$|Lihat$|Saya$|Gambar$|Status$|^(drBulan|drHari|drSetting|kalendar|rosterBulan|rosterMinggu|laporan|skor|kelulusan|tugasHari|aktiviti|directorFee|pending|ping|kehadiran|logPesakit|gajiBulan|payslipPdf|ledgerHari|ledgerCsv|ledgerBulan|ledgerRecon|ledgerFail|klinikFail|klinikSetting|ledgerSetting|gajiSetting|kesBuka|rosterHari|rosterRingkas|lajuRingkas|rosterSetting|rosterTerbitInfo|rosterCorak|gerak|tukarRD|kelulusanRoster|drCuti|meeting|rosak|ledgerPanel|ledgerBil|ledgerRekod|ledgerResit|transfer|suratDraf|suratPratonton|suratSet|tncOwner|probTugas|probOwner|ringkasanSaya|failStaf|letakSaya|logAkses|logAksesSaya|chat|chatBaca|mkAmbil|eotmOwner|banyak|utamaSaya|rosterMinggu|listEmployee|listArahan|listMohon|gajiSaya|listPesakit|logPesakit)$/i;
const AKT_MAKS = 4000;
function aktTab_() {
  TAB.LogAktiviti = ['Masa', 'Oleh', 'Email', 'Aksi', 'Ringkas'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  let s = b.getSheetByName('LogAktiviti');
  if (!s) { s = b.insertSheet('LogAktiviti'); s.getRange(1, 1, 1, 5).setValues([TAB.LogAktiviti]).setFontWeight('bold'); s.setFrozenRows(1); }
  return s;
}
function aktRingkas_(a) {
  const buang = v => typeof v === 'string' ? (v.slice(0, 5) === 'data:' ? '[fail]' : v.length > 80 ? v.slice(0, 80) + '…' : v)
    : Array.isArray(v) ? v.slice(0, 8).map(buang) : v && typeof v === 'object' ? Object.keys(v).slice(0, 12).reduce((o, k) => (o[k] = /token|kata|pass|secret/i.test(k) ? '***' : buang(v[k]), o), {}) : v;
  try { return JSON.stringify(buang(a || [])).slice(0, 400); } catch (e) { return ''; }
}
/** Dipanggil oleh doPost selepas fungsi berjaya. Tak pernah throw. */
function aktLog_(me, aksi, args) {
  try {
    if (!me || AKT_BACA.test(aksi) || /^chat/.test(aksi)) return;   // chat tak masuk log aktiviti (terlalu banyak)
    const s = aktTab_(); s.appendRow([kini_(), me.nama || '', me.email || '', aksi, aktRingkas_(args)]);
    const n = s.getLastRow(); if (n > AKT_MAKS + 300) s.deleteRows(2, n - 1 - AKT_MAKS);
  } catch (e) {}
}
/** Owner: o = {cari, oleh, hari} → 300 rekod terkini yang sepadan. */
function aktiviti_(me, o) {
  if (!me.owner) throw new Error('Owner sahaja'); o = o || {}; aktTab_();
  const had = o.hari ? kalHari_(klIni_(), -Number(o.hari)) : '', c = String(o.cari || '').toLowerCase();
  const L = rows_('LogAktiviti').filter(r => (!had || String(r.Masa).slice(0, 10) >= had) && (!o.oleh || r.Email === o.oleh) &&
    (!c || (r.Aksi + ' ' + r.Ringkas + ' ' + r.Oleh).toLowerCase().indexOf(c) >= 0)).slice(-300).reverse();
  const orang = {}; rows_('LogAktiviti').forEach(r => { if (r.Email) orang[r.Email] = r.Oleh; });
  return {list: L.map(r => ({w: String(r.Masa).slice(0, 16), o: r.Oleh, a: r.Aksi, r: r.Ringkas})), orang: Object.keys(orang).map(e => ({e, n: orang[e]}))};
}

/**
 * PROSmile Pusat · 40_RingkasanPagi.gs (V36) · Ringkasan pagi untuk owner
 * Setiap pagi sekitar 7 pagi, owner dapat satu Updates: siapa kerja hari ni, siapa cuti / off,
 * jumlah Pending ikut jenis, resit baru, arahan staf belum siap.
 * Jalan dari trigger setiap jam yang sedia ada (mgSemakTugas, 30_Minggu). Sekali sehari sahaja.
 * Tutup / buka: Setting → Operation (kunci RINGKAS_PAGI). Jam boleh ubah (RINGKAS_JAM, default 7).
 */
function rpCuba_() {
  rmCuba_();   // 53_RingkasanMinggu: Isnin sahaja
  try {
    const P = PropertiesService.getScriptProperties(), k = kini_(), hari = k.slice(0, 10), jam = Number(k.slice(11, 13));
    const s = klSet_(); if (/^t/i.test(String(s.RINGKAS_PAGI))) return 0;
    if (jam < Number(s.RINGKAS_JAM || 7) || P.getProperty('rpHari') === hari) return 0;
    P.setProperty('rpHari', hari); return ringkasanPagi_();
  } catch (e) { return 0; }
}
function rpTeks_(me) {
  const ini = klIni_(), C = rsCtx_(true), x = rsHari_(C, ini), L = [];
  if (x.tutup) L.push('🔒 Klinik tutup hari ni' + (x.phNama ? ' · ' + x.phNama : '') + '.');
  else {
    const kerja = x.org.filter(o => o.st === 'Kerja'), dr = kerja.filter(o => o.win === 'dr' || o.win === 'owner').map(o => o.n), st = kerja.filter(o => o.win !== 'dr' && o.win !== 'owner').map(o => o.n);
    const off = x.org.filter(o => o.st !== 'Kerja' && o.win !== 'dr' && o.win !== 'owner').map(o => o.n + (o.st === 'Cuti' ? ' (' + (o.jenis || 'Cuti') + ')' : ''));
    L.push('👩‍⚕️ Dr: ' + (dr.join(', ') || 'tiada'));
    L.push('🧑‍🤝‍🧑 Staf kerja: ' + (st.join(', ') || 'tiada'));
    if (off.length) L.push('🏠 Off / cuti: ' + off.join(', '));
    if (x.phNama) L.push('🎌 ' + x.phNama);
  }
  try {
    const p = pending_(me).list, g = {}; p.forEach(o => { g[o.jenis] = (g[o.jenis] || 0) + 1; });
    L.push('📋 Pending staf / roster: ' + (p.length ? p.length + ' (' + Object.keys(g).map(j => j + ' ' + g[j]).join(', ') + ')' : 'kosong 👍'));
  } catch (e) {}
  try { resitTab_(); const n = rows_('Resit').filter(r => r.Status === 'Baru').length; if (n) L.push('🧾 Resit belum proses: ' + n); } catch (e) {}
  try { asTab_(); const n = rows_('ArahanStaf').filter(r => r.Status !== 'Siap').length; if (n) L.push('📌 Arahan staf belum siap: ' + n); } catch (e) {}
  try { const o = orRingkas_(); if (o) L.push('🦷 Ortho: ' + o); } catch (e) {}   // Ortho.gs (jambatan ke Apps Script Ortho)
  return L.join('\n');
}
/** Hantar kepada semua owner aktif. Boleh juga dipanggil manual dari editor untuk uji. */
function ringkasanPagi_() {
  const A = akses_(), T = hr_('Updates'), hari = klIni_(); let n = 0;
  Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => {
    const me = {email: e, nama: A[e].nama, win: 'owner', owner: true, dr: true, cs: true};
    hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: '☀️', Tajuk: 'Ringkasan pagi · ' + rsPk_(hari), Teks: rpTeks_(me), Masa: kini_()}); n++;
  });
  return n;
}
/** Owner: tengok ringkasan sekarang (butang dalam Utama owner). */
function ringkasanSaya_(me) { perlu_(me.owner, 'Ringkasan'); return rpTeks_(me); }

/**
 * PROSmile Pusat · 41_Surat.gs (V36) · Surat staf + Terma & Syarat (T&C)
 * Owner (laptop): pilih staf + jenis surat → isi auto (nama penuh, jawatan, gaji…) → ubah teks kalau perlu → Pratonton → Keluarkan (PDF).
 * Staf (phone): "Surat saya" → buka PDF → tekan "Saya terima / faham". PDF dijana semula dengan cop akuan digital.
 * T&C: owner tulis / ubah (setiap simpan = versi baru). Staf mesti baca dan tekan Terima di Utama. Owner nampak siapa dah terima.
 * Kepala surat (nama syarikat, alamat, logo / letterhead, penandatangan) dan teks template boleh ubah di page Surat & T&C → Setting.
 * Fail PDF dalam Drive Claude › Surat staf (private, owner sahaja). Teks template ialah DRAF: semak dengan HR / peguam sebelum guna sebenar.
 */
const SURAT_KEPALA = {syarikat: 'Bobbydentalworks Sdn Bhd', daftar: '1405890-W', klinik: 'Klinik Pergigian PROSmile Kuantan', alamat: '', tel: '', emel: '', penandatangan: 'Dr Muhamad Asyraf bin Berhanuddin', jawatanTT: 'Pengarah', logo: ''};
// Template surat: 45_SuratTemplate.gs (SURAT_LIB). Senarai jenis = suratJenis_().
const suratJenis_ = () => Object.keys(suratLib_().L);
const SURAT_TNC_ASAL = 'TERMA & SYARAT PEKERJA PROSMILE KUANTAN (DRAF)\n\n1. Kehadiran\nWaktu masuk 9.45 pagi. Clock in guna QR di laptop kaunter.\nLewat dibenarkan maksimum 2 kali sebulan, setiap satu tidak lebih 15 minit, dengan sebab dan bukti dalam app.\nLebih daripada itu, atau sebab tidak diterima, elaun kedatangan bulan tersebut gugur.\n\n2. Cuti\nCuti tahunan (AL) mesti dimohon sekurang-kurangnya 2 minggu awal. Jika kurang, dikira cuti kecemasan (EL).\nAL dan EL berkongsi kuota. EL direkod dan diambil kira dalam penilaian.\nSemua cuti tertakluk kepada kelulusan dan keperluan operasi klinik.\nCuti tanpa gaji maksimum 30 hari setahun.\n\n3. Cuti sakit (MC)\nMC mesti dimuat naik dalam app pada hari yang sama.\nMC dari klinik luar Kuantan tidak diterima: dikira EL jika masih ada AL, atau cuti tanpa gaji jika AL habis.\nBaki MC tidak dibayar.\n\n4. Tuntutan perubatan\nHad RM300 setahun. Baki yang tidak digunakan dibayar mengikut peraturan klinik.\n\n5. Off day dan roster\nOff day mengikut roster yang diterbitkan. Tukar off day mesti dipersetujui kedua-dua staf dan diluluskan.\n\n6. Komunikasi\nSemua arahan, laporan dan permohonan dibuat melalui app PROSmile.\n\n7. Kerahsiaan\nMaklumat pesakit, gaji dan dokumen bertanda Private & Confidential tidak boleh dikongsi dengan sesiapa, termasuk staf lain.\nScreenshot maklumat tersebut adalah dilarang.\n\n8. Berhenti kerja\nNotis berhenti 30 hari.\n\n9. Tatatertib\nKesalahan boleh membawa kepada amaran pertama, amaran terakhir, surat tunjuk sebab dan tindakan lanjut mengikut undang-undang.';
function suratTab_() {
  TAB.Surat = ['ID', 'Masa', 'Oleh', 'Email', 'Nama', 'Jenis', 'Tajuk', 'Isi', 'Fail', 'PerluAkui', 'Status', 'MasaAkui'];
  TAB.TnC = ['Masa', 'Email', 'Nama', 'Versi'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  ['Surat', 'TnC'].forEach(n => { if (!b.getSheetByName(n)) { const s = b.insertSheet(n); s.getRange(1, 1, 1, TAB[n].length).setValues([TAB[n]]).setFontWeight('bold'); s.setFrozenRows(1); } });
}
function suratCfg_() {
  const S = suratLib_(), t = {}, g = {}, c = {}; Object.keys(S.L).forEach(j => { t[j] = [S.L[j][1], S.L[j][2]]; g[j] = S.L[j][0]; if (S.L[j][3]) c[j] = 1; });
  return {kepala: Object.assign({}, SURAT_KEPALA, S.z.kepala || {}), t, g, c, z: S.z};
}
const suratRM_ = v => Number(v || 0).toFixed(2);
const suratTkh_ = d => { d = String(d || '').slice(0, 10); if (!d) return ''; const B = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']; return Number(d.slice(8)) + ' ' + B[Number(d.slice(5, 7)) - 1] + ' ' + d.slice(0, 4); };
const suratEsc_ = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
/** Maklumat staf untuk isi auto. */
function suratStaf_(email) {
  const r = hr_('Staf').d.find(x => kecil_(x.Email) === email); if (!r) throw new Error('Staf tak dijumpai');
  const k = kadar_(blnIni_())[email] || {}, a = akses_()[email] || {};
  const JW = {Kaunter: 'Pembantu Kaunter', Surgery: 'Pembantu Klinik Pergigian', Lab: 'Juruteknik Makmal Pergigian'};
  return {email, nama: String(r.Nama || ''), namaPenuh: String(k.NamaPenuh || r.Nama || ''), jawatan: a.win === 'manager' ? 'Pengurus Klinik' : JW[r.Bahagian] || 'Pembantu Klinik',
    bahagian: String(r.Bahagian || ''), tarikhMula: suratTkh_(tkh_(r['Tarikh mula'])), gaji: suratRM_(k.Basic), elaun: suratRM_(k.ElaunTetap), jumlahTetap: suratRM_(Number(k.Basic || 0) + Number(k.ElaunTetap || 0)),
    status: /tetap/i.test(r.Status) ? 'Pekerja tetap' : /prob/i.test(r.Status) ? 'Dalam tempoh percubaan' : String(r.Status || '')};
}
const suratIsi_ = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v[k] != null && v[k] !== '' ? v[k] : m);
/** Owner: draf surat (isi auto). o = {email, jenis, medan: {kunci: nilai}} — medan = kotak isian dalam app (tarikh ditukar ke "1 Januari 2027"). */
function suratDraf_(me, o) {
  perlu_(me.owner, 'Surat'); o = o || {}; const C = suratCfg_(), t = C.t[o.jenis]; if (!t) throw new Error('Jenis surat tak sah');
  const M = Object.assign({perkara: o.perkara, butiran: o.butiran, tarikhAkhir: o.tarikhAkhir}, o.medan || {}), v = Object.assign(suratStaf_(kecil_(o.email)), {tarikh: suratTkh_(klIni_()), bulanProb: klSet_().PROB_BULAN || 6, syarikat: C.kepala.syarikat, klinik: C.kepala.klinik || C.kepala.syarikat});
  Object.keys(M).forEach(k => { const x = M[k]; if (x == null || x === '') return; v[k] = /^tarikh/.test(k) && /^\d{4}-\d{2}-\d{2}$/.test(String(x)) ? suratTkh_(x) : /^(gaji|elaun|jumlah)/.test(k) && !isNaN(Number(x)) ? suratRM_(x) : String(x).slice(0, 2000); });
  return {v, tajuk: suratIsi_(t[0], v), isi: suratIsi_(t[1], v)};
}
function suratHtml_(o, akui) {
  const K = suratCfg_().kepala, P = String(o.isi || '').split(/\n\s*\n/).map(p => '<p>' + suratEsc_(p).replace(/\n/g, '<br>') + '</p>').join('');
  const logo = K.logo ? (() => { try { const b = DriveApp.getFileById(K.logo).getBlob(); return '<img src="data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()) + '" style="max-height:70px;max-width:100%">'; } catch (e) { return ''; } })() : '';
  return '<html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;font-size:11.5pt;color:#111;margin:36px 48px;line-height:1.5}.kp{border-bottom:2px solid #b8932f;padding-bottom:8px;margin-bottom:18px;display:flex;gap:14px;align-items:center}.kp b{font-size:15pt}.kp small{display:block;color:#444;font-size:9.5pt}h2{font-size:12.5pt;text-decoration:underline;margin:18px 0 10px}.ak{margin-top:26px;border:1px solid #999;padding:10px;font-size:10pt}.rh{font-size:10pt;color:#555}</style></head><body>' +
    '<div class="kp">' + logo + '<div>' + (K.klinik ? '<b>' + suratEsc_(K.klinik) + '</b><small>' + suratEsc_(K.syarikat) + '</small>' : '<b>' + suratEsc_(K.syarikat) + '</b>') + (K.daftar ? ' <span class="rh">(' + suratEsc_(K.daftar) + ')</span>' : '') + '<small>' + suratEsc_(K.alamat).replace(/\n/g, '<br>') + '</small><small>' + [K.tel && 'Tel: ' + suratEsc_(K.tel), K.emel && suratEsc_(K.emel)].filter(Boolean).join(' · ') + '</small></div></div>' +
    '<div class="rh">Rujukan: ' + suratEsc_(o.id || 'DRAF') + '<br>Tarikh: ' + suratEsc_(o.tarikh || suratTkh_(klIni_())) + '</div><p><b>' + suratEsc_(o.namaPenuh) + '</b><br>' + suratEsc_(o.jawatan) + '<br>' + suratEsc_(K.syarikat) + '</p>' +
    '<p>Tuan / Puan,</p><h2>' + suratEsc_(o.tajuk) + '</h2>' + P + '<p style="margin-top:28px">Yang benar,</p><p style="margin-top:34px"><b>' + suratEsc_(K.penandatangan) + '</b><br>' + suratEsc_(K.jawatanTT) + '<br>' + suratEsc_(K.syarikat) + '</p>' +
    (o.perluAkui ? '<div class="ak">' + (akui ? 'Diakui secara digital dalam app PROSmile oleh <b>' + suratEsc_(o.namaPenuh) + '</b> pada ' + suratEsc_(akui) + '.' : 'Akuan penerima: saya mengaku telah menerima dan memahami surat ini. (Diakui dalam app PROSmile.)') + '</div>' : '') + '</body></html>';
}
function suratPdf_(o, akui) {
  const b = HtmlService.createHtmlOutput(suratHtml_(o, akui)).getBlob().getAs('application/pdf');
  const nama = (o.id || 'DRAF') + ' ' + o.jenis + ' ' + o.nama + '.pdf'; try { b.setName(nama); } catch (e) {}
  return folder_('Surat staf').createFile(b).getId();
}
/** Owner: pratonton HTML (tak simpan). o = {email, jenis, tajuk, isi, jawatan, namaPenuh} */
function suratPratonton_(me, o) { perlu_(me.owner, 'Surat'); const v = suratStaf_(kecil_(o.email)); return suratHtml_(Object.assign(v, o, {perluAkui: o.jenis !== 'Surat am' || !!o.perluAkui})); }
/** Owner: keluarkan surat. Staf dapat Updates. */
function suratKeluar_(me, o) {
  perlu_(me.owner, 'Surat'); suratTab_(); o = o || {}; if (suratJenis_().indexOf(o.jenis) < 0) throw new Error('Jenis surat tak sah');
  if (!String(o.tajuk || '').trim() || !String(o.isi || '').trim()) throw new Error('Tajuk dan isi surat kosong');
  if (/\{\w+\}/.test(o.tajuk + o.isi)) throw new Error('Masih ada ruang {…} belum diisi: ' + (o.tajuk + o.isi).match(/\{\w+\}/)[0]);
  const v = suratStaf_(kecil_(o.email)), id = 'SR' + klIni_().replace(/-/g, '').slice(2) + '-' + Utilities.getUuid().slice(0, 4).toUpperCase();
  const x = Object.assign(v, {jawatan: o.jawatan || v.jawatan, namaPenuh: o.namaPenuh || v.namaPenuh}, {id, jenis: o.jenis, tajuk: o.tajuk, isi: o.isi, tarikh: suratTkh_(klIni_()), perluAkui: o.jenis !== 'Surat am' || !!o.perluAkui});
  const f = suratPdf_(x);
  kunci_(() => add_('Surat', {ID: id, Masa: kini_(), Oleh: me.nama, Email: v.email, Nama: v.nama, Jenis: o.jenis, Tajuk: o.tajuk, Isi: JSON.stringify({isi: o.isi, jawatan: x.jawatan, namaPenuh: x.namaPenuh}), Fail: f, PerluAkui: x.perluAkui ? 'Ya' : 'Tidak', Status: 'Dikeluarkan'}));
  hrTambah_(hr_('Updates'), {ID: Utilities.getUuid().slice(0, 8), Untuk: v.email, Ikon: '📄', Tajuk: 'Surat baru: ' + o.jenis, Teks: 'Buka Surat saya untuk baca.' + (x.perluAkui ? ' Tekan "Saya terima / faham" selepas baca.' : ''), Masa: kini_()});
  return suratSenarai_(me);
}
const suratBaris_ = r => ({id: r.ID, masa: String(r.Masa).slice(0, 16), email: r.Email, nama: r.Nama, jenis: r.Jenis, tajuk: r.Tajuk, akui: r.PerluAkui === 'Ya', status: r.Status, masaAkui: r.MasaAkui});
function suratSenarai_(me) { perlu_(me.owner, 'Surat'); suratTab_(); const C = suratCfg_(); return {jenis: suratJenis_(), kump: SURAT_KUMP, g: C.g, t: C.t, staf: hr_('Staf').d.filter(r => /ya/i.test(r.Aktif) && /staf|manager/i.test(r.Peranan)).map(r => ({e: kecil_(r.Email), n: r.Nama, st: r.Status})), list: rows_('Surat').reverse().map(suratBaris_)}; }
function suratSaya_(me) { suratTab_(); return rows_('Surat').filter(r => kecil_(r.Email) === me.email).reverse().map(suratBaris_); }
function suratLihat_(me, id) {
  suratTab_(); const r = rows_('Surat').find(x => x.ID === id); if (!r) throw new Error('Surat tak dijumpai');
  if (!me.owner && kecil_(r.Email) !== me.email) throw new Error('Tiada akses');
  const b = DriveApp.getFileById(r.Fail).getBlob(); return 'data:application/pdf;base64,' + Utilities.base64Encode(b.getBytes());
}
/** Staf: terima / faham. PDF dijana semula dengan cop akuan. */
function suratAkui_(me, id) {
  suratTab_(); const r = rows_('Surat').find(x => x.ID === id && kecil_(x.Email) === me.email); if (!r) throw new Error('Surat tak dijumpai');
  if (r.Status === 'Diakui') return suratSaya_(me);
  let j = {}; try { j = JSON.parse(r.Isi); } catch (e) { j = {isi: r.Isi}; }
  const v = suratStaf_(me.email), masa = kini_(), x = Object.assign(v, {jawatan: j.jawatan || v.jawatan, namaPenuh: j.namaPenuh || v.namaPenuh, id: r.ID, jenis: r.Jenis, tajuk: r.Tajuk, isi: j.isi, tarikh: suratTkh_(String(r.Masa).slice(0, 10)), perluAkui: true});
  const f = suratPdf_(x, suratTkh_(masa.slice(0, 10)) + ' ' + masa.slice(11));
  try { DriveApp.getFileById(r.Fail).setTrashed(true); } catch (e) {}
  kunci_(() => set_('Surat', r._r, {Status: 'Diakui', MasaAkui: masa, Fail: f}));
  A_kabarOwner_('📄 ' + me.nama + ' terima surat', r.Jenis + ' (' + r.ID + ')');
  return suratSaya_(me);
}
function A_kabarOwner_(tajuk, teks) {
  try { const A = akses_(), T = hr_('Updates'); Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: '📄', Tajuk: tajuk, Teks: teks, Masa: kini_()})); } catch (e) {}
}
function suratBuang_(me, id) {
  perlu_(me.owner, 'Surat'); suratTab_(); const r = rows_('Surat').find(x => x.ID === id); if (!r) throw new Error('Surat tak dijumpai');
  try { DriveApp.getFileById(r.Fail).setTrashed(true); } catch (e) {}
  kunci_(() => tab_('Surat').deleteRow(r._r)); return suratSenarai_(me);
}
/** Setting: kepala surat + template. */
function suratSet_(me) { perlu_(me.owner, 'Surat'); const C = suratCfg_(); return {kepala: C.kepala, t: C.t, g: C.g, c: C.c, jenis: suratJenis_(), kump: SURAT_KUMP, ada: !!C.kepala.logo}; }
/** o = {kepala, logo, buangLogo, t: {jenis: [tajuk, isi]}, baru: {nama, tajuk, isi}, buang: nama-template-sendiri, asal: nama-template-asal} */
function suratSetSimpan_(me, o) {
  perlu_(me.owner, 'Surat'); o = o || {}; const C = suratCfg_(), z = C.z, K = Object.assign({}, C.kepala), T = Object.assign({}, z.t || {}), X = Object.assign({}, z.c || {});
  ['syarikat', 'klinik', 'alamat', 'tel', 'emel', 'daftar', 'penandatangan', 'jawatanTT'].forEach(k => { if (o.kepala && k in o.kepala) K[k] = String(o.kepala[k] || '').slice(0, 300); });
  if (o.logo) { const m = String(o.logo).match(/^data:(image\/(?:jpeg|png));base64,(.+)$/); if (!m) throw new Error('Logo mesti JPG / PNG'); K.logo = folder_('Surat staf').createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'kepala-surat')).getId(); }
  if (o.buangLogo) K.logo = '';
  Object.keys(o.t || {}).forEach(j => { const x = o.t[j]; if (!x || !x[0] || !x[1]) return; const v = [String(x[0]).slice(0, 200), String(x[1]).slice(0, 6000)];
    if (SURAT_LIB[j]) { if (v[0] === SURAT_LIB[j][1] && v[1] === SURAT_LIB[j][2]) delete T[j]; else T[j] = v; } else if (X[j]) X[j] = v; });
  if (o.asal && T[o.asal]) delete T[o.asal];
  if (o.baru) { const n = String(o.baru.nama || '').trim().slice(0, 60); if (!n) throw new Error('Isi nama template'); if (SURAT_LIB[n] || X[n]) throw new Error('Nama template dah ada');
    X[n] = [String(o.baru.tajuk || n.toUpperCase()).slice(0, 200), String(o.baru.isi || '{butiran}').slice(0, 6000)]; }
  if (o.buang) delete X[o.buang];
  PropertiesService.getScriptProperties().setProperty('suratSet', JSON.stringify({kepala: K, t: T, c: X})); return suratSet_(me);
}
/* ---------- Terma & Syarat ---------- */
function tncCfg_() { let z = null; try { z = JSON.parse(PropertiesService.getScriptProperties().getProperty('tnc') || 'null'); } catch (e) {} return z || {versi: 0, tarikh: '', teks: SURAT_TNC_ASAL}; }
function tncTerimaMap_() { suratTab_(); const m = {}; rows_('TnC').forEach(r => { const e = kecil_(r.Email); if (!m[e] || Number(r.Versi) > m[e].v) m[e] = {v: Number(r.Versi), w: String(r.Masa).slice(0, 16)}; }); return m; }
/** Staf: T&C semasa + sudah terima versi ni? (versi 0 = belum diterbitkan owner → tiada paksaan) */
function tncSaya_(me) { if (me.win !== 'staf' && me.win !== 'manager') return {versi: 0, diterima: true, teks: ''}; const T = tncCfg_(), m = tncTerimaMap_()[me.email]; return {versi: T.versi, tarikh: T.tarikh, teks: T.versi ? T.teks : '', diterima: !T.versi || !!(m && m.v >= T.versi), masa: m ? m.w : ''}; }
function tncTerima_(me, versi) {
  const T = tncCfg_(); if (!T.versi || Number(versi) !== T.versi) throw new Error('T&C dah dikemas kini. Muat semula dan baca versi terbaru.');
  suratTab_(); kunci_(() => add_('TnC', {Masa: kini_(), Email: me.email, Nama: me.nama, Versi: T.versi})); return tncSaya_(me);
}
/** Owner: teks + status setiap staf. */
function tncOwner_(me) {
  perlu_(me.owner, 'T&C'); const T = tncCfg_(), m = tncTerimaMap_();
  return {versi: T.versi, tarikh: T.tarikh, teks: T.teks, staf: Object.keys(akses_()).map(e => ({e, a: akses_()[e]})).filter(x => x.a.aktif && (x.a.win === 'staf' || x.a.win === 'manager')).map(x => ({n: x.a.nama, win: x.a.win, ok: !!(m[x.e] && m[x.e].v >= T.versi), w: m[x.e] ? m[x.e].w + ' (v' + m[x.e].v + ')' : ''}))};
}
/** Owner: terbit versi baru. Semua staf (bukan Dr) dapat Updates dan mesti terima semula. */
function tncSimpan_(me, teks) {
  perlu_(me.owner, 'T&C'); teks = String(teks || '').trim(); if (teks.length < 20) throw new Error('Teks T&C terlalu pendek');
  const T = tncCfg_(), baru = {versi: T.versi + 1, tarikh: klIni_(), teks: teks.slice(0, 20000)};
  PropertiesService.getScriptProperties().setProperty('tnc', JSON.stringify(baru));
  try { const A = akses_(), H = hr_('Updates'); Object.keys(A).filter(e => A[e].aktif && (A[e].win === 'staf' || A[e].win === 'manager')).forEach(e => hrTambah_(H, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: '📜', Tajuk: 'Terma & Syarat versi ' + baru.versi, Teks: 'Sila baca dan tekan Terima di Utama.', Masa: kini_()})); } catch (e) {}
  return tncOwner_(me);
}

/**
 * PROSmile Pusat · 42_Probation.gs (V36) · Penilaian staf probation
 * Setiap bulan, staf TETAP (dan Manager) dapat kad di Utama: nilai setiap staf Probation (markah 1–5 ikut kriteria + komen pilihan).
 * Staf probation nampak % sahaja (bulan ni dan keseluruhan) — TAK nampak siapa menilai atau markah setiap orang.
 * Owner nampak semua: purata ikut bulan, markah dan komen setiap penilai, tarikh tamat probation, cadangan (≥ PROB_LULUS %).
 * Owner tekan "Sahkan jawatan": Status jadi Tetap dan draf surat Pengesahan jawatan dibuka (41_Surat).
 * Setting → Operation: PROB_KRITERIA, PROB_BULAN, PROB_LULUS. Peraturan ni draf — owner boleh ubah bila-bila.
 */
function probTab_() {
  TAB.Probation = ['ID', 'Bulan', 'Penilai', 'NamaPenilai', 'Email', 'Nama', 'Markah', 'Peratus', 'Komen', 'Masa'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  if (!b.getSheetByName('Probation')) { const s = b.insertSheet('Probation'); s.getRange(1, 1, 1, TAB.Probation.length).setValues([TAB.Probation]).setFontWeight('bold'); s.setFrozenRows(1); }
}
const probKrit_ = () => String(klSet_().PROB_KRITERIA || '').split(',').map(x => x.trim()).filter(Boolean);
function probOrang_() {
  return hr_('Staf').d.filter(r => /ya/i.test(r.Aktif) && /staf|manager/i.test(String(r.Peranan))).map(r => ({e: kecil_(r.Email), n: String(r.Nama), st: String(r.Status || ''), mula: tkh_(r['Tarikh mula']), _r: r._r}));
}
const probTamat_ = mula => { if (!mula) return ''; const d = new Date(mula + 'T12:00:00+08:00'); d.setMonth(d.getMonth() + Number(klSet_().PROB_BULAN || 6)); return Utilities.formatDate(d, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); };
/** Penilai: senarai staf probation belum dinilai bulan ni. */
function probTugas_(me) {
  probTab_(); const O = probOrang_(), saya = O.find(o => o.e === me.email);
  if (!saya || saya.st === 'Probation') return {list: [], kriteria: []};
  const b = blnIni_(), dah = {}; rows_('Probation').filter(r => r.Bulan === b && kecil_(r.Penilai) === me.email).forEach(r => { dah[kecil_(r.Email)] = 1; });
  return {bulan: b, kriteria: probKrit_(), list: O.filter(o => o.st === 'Probation' && o.e !== me.email && !dah[o.e]).map(o => ({e: o.e, n: o.n}))};
}
/** o = {email, markah: [1..5 ikut kriteria], komen} */
function probNilai_(me, o) {
  probTab_(); o = o || {}; const O = probOrang_(), saya = O.find(x => x.e === me.email), dia = O.find(x => x.e === kecil_(o.email));
  if (!saya || saya.st === 'Probation') throw new Error('Hanya staf tetap boleh menilai');
  if (!dia || dia.st !== 'Probation' || dia.e === me.email) throw new Error('Staf ni bukan probation');
  const K = probKrit_(), M = (o.markah || []).map(Number); if (M.length !== K.length || M.some(x => !(x >= 1 && x <= 5))) throw new Error('Beri markah 1 hingga 5 untuk setiap kriteria');
  const pct = Math.round(M.reduce((a, b) => a + b, 0) / (K.length * 5) * 100), b = blnIni_();
  const ada = rows_('Probation').find(r => r.Bulan === b && kecil_(r.Penilai) === me.email && kecil_(r.Email) === dia.e);
  const row = {Bulan: b, Penilai: me.email, NamaPenilai: me.nama, Email: dia.e, Nama: dia.n, Markah: JSON.stringify({k: K, m: M}), Peratus: pct, Komen: String(o.komen || '').slice(0, 500), Masa: kini_()};
  kunci_(() => ada ? set_('Probation', ada._r, row) : add_('Probation', Object.assign({ID: id_('PB')}, row)));
  return probTugas_(me);
}
/** Staf probation: % sahaja. */
function probSaya_(me) {
  probTab_(); const saya = probOrang_().find(o => o.e === me.email); if (!saya || saya.st !== 'Probation') return null;
  const R = rows_('Probation').filter(r => kecil_(r.Email) === me.email), B = {};
  R.forEach(r => { (B[r.Bulan] = B[r.Bulan] || []).push(Number(r.Peratus)); });
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null, b = blnIni_();
  return {bulanIni: avg(B[b] || []), semua: avg(R.map(r => Number(r.Peratus))), bulan: Object.keys(B).sort().map(k => ({b: k, p: avg(B[k])})), tamat: probTamat_(saya.mula)};
}
/** Owner: semua butiran. */
function probOwner_(me) {
  perlu_(me.owner, 'Probation'); probTab_(); const R = rows_('Probation'), lulus = Number(klSet_().PROB_LULUS || 70);
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
  return {kriteria: probKrit_(), lulus, list: probOrang_().filter(o => o.st === 'Probation').map(o => {
    const M = R.filter(r => kecil_(r.Email) === o.e), B = {}; M.forEach(r => { (B[r.Bulan] = B[r.Bulan] || []).push(r); });
    const semua = avg(M.map(r => Number(r.Peratus)));
    return {e: o.e, n: o.n, mula: o.mula, tamat: probTamat_(o.mula), semua, cadang: semua != null && semua >= lulus,
      bulan: Object.keys(B).sort().reverse().map(k => ({b: k, p: avg(B[k].map(r => Number(r.Peratus))), d: B[k].map(r => { let j = {}; try { j = JSON.parse(r.Markah); } catch (e) {} return {n: r.NamaPenilai, p: Number(r.Peratus), m: j.m || [], k: j.k || [], komen: r.Komen}; })}))};
  })};
}
/** Owner: sahkan jawatan → Status Tetap. Surat pengesahan dikeluarkan dari page Surat (draf dibuka di app). */
function probSahkan_(me, email) {
  perlu_(me.owner, 'Probation'); const o = probOrang_().find(x => x.e === kecil_(email)); if (!o || o.st !== 'Probation') throw new Error('Staf ni bukan probation');
  const T = hr_('Staf'); kunci_(() => hrSet_(T, o._r, {Status: 'Tetap'}));
  try { CacheService.getScriptCache().remove('akses'); } catch (e) {}
  hrTambah_(hr_('Updates'), {ID: Utilities.getUuid().slice(0, 8), Untuk: o.e, Ikon: '🎉', Tajuk: 'Tahniah! Jawatan disahkan', Teks: 'Anda kini pekerja tetap PROSmile. Surat pengesahan akan dihantar dalam Surat saya.', Masa: kini_()});
  return probOwner_(me);
}

/**
 * PROSmile Pusat · 43_Ortho.gs (V38) · JAMBATAN ke Apps Script Ortho (modul berasingan)
 * Ortho kini ada Apps Script + Sheet sendiri ("PROSmile Ortho" dalam Drive Claude › Ortho). Fail ni cuma:
 *   - cari Sheet Ortho (untuk Employee → akses Ortho, dan Master Reset)
 *   - Pending owner: Braces yang dicadang terminate (Terminate / Kekal aktif)
 *   - satu baris Ortho dalam Ringkasan pagi
 * Peraturan hari dibaca dari tab Setting dalam Sheet Ortho (ubah di app: Ortho → Setting).
 */
function orId_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('ORTHO_SHEET'); if (id) return id;
  try {
    const a = DriveApp.getFolderById(FOLDER_CLAUDE).getFoldersByName('Ortho'); if (!a.hasNext()) return '';
    const f = a.next().getFilesByName('PROSmile Ortho'); if (!f.hasNext()) return '';
    const x = f.next().getId(); P.setProperty('ORTHO_SHEET', x); return x;
  } catch (e) { return ''; }
}
function orRows_(n) {
  const id = orId_(); if (!id) return null; const s = buku_(id).getSheetByName(n); if (!s) return null;
  const v = s.getDataRange().getValues(), h = v.shift().map(String);
  return v.map((r, i) => { const o = {_r: i + 2}; h.forEach((k, j) => { o[k] = r[j] instanceof Date ? tkh_(r[j]) : String(r[j] === null ? '' : r[j]); }); return o; });
}
function orSet_() {
  const o = {REVIEW_HARI: 30, TAMAT_HARI: 90, TR_MAX: 3, KUTIP_HARI: 90, BATCH_HARI: 70}; (orRows_('Setting') || []).forEach(r => { if (r.Kunci in o) o[r.Kunci] = Number(r.Nilai) || o[r.Kunci]; });
  return {review: o.REVIEW_HARI, tamat: o.TAMAT_HARI, tr: o.TR_MAX, kutip: o.KUTIP_HARI, batch: o.BATCH_HARI};
}
const orHari_ = (a, b) => a && b ? Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5) : null;
/** Sama dengan kira_ dalam Apps Script Ortho (Ortho.gs). Ubah kedua-dua kalau peraturan berubah. */
function orKira_(r, S, ini) {
  const akhir = tkh_(r.Akhir) || tkh_(r.Mula), z = {fu: false, terminate: false, batch: false, sebab: ''};
  if (r.Status !== 'Aktif') return z;
  if (r.Jenis === 'Braces') {
    const due = akhir ? kalHari_(akhir, S.review) : '', lama = orHari_(akhir, ini), tg = tkh_(r.Tangguh) && tkh_(r.Tangguh) >= ini; z.fu = !!due && due <= ini;
    if (!tg && Number(r.TR || 0) >= S.tr) { z.terminate = true; z.sebab = Number(r.TR) + 'x tiada respon'; }
    else if (!tg && lama != null && lama > S.tamat) { z.terminate = true; z.sebab = 'Lawatan terakhir ' + lama + ' hari lalu'; }
  } else {
    const kutip = tkh_(r.Kutip) || tkh_(r.Mula), bt = tkh_(r.Batch) || tkh_(r.Mula), lama = orHari_(kutip, ini);
    z.fu = lama != null && lama > S.kutip; z.batch = !!bt && kalHari_(bt, S.batch) <= ini && Number(r.SetDiberi || 0) < Number(r.SetJumlah || 0);
  }
  return z;
}
function orSemua_() { const L = orRows_('Ortho'); if (!L) return []; const S = orSet_(), ini = klIni_(); return L.filter(r => r.Status === 'Aktif').map(r => ({r, z: orKira_(r, S, ini)})); }
/** Pending owner (11_Pending). */
function orPending_() {
  const ini = klIni_();
  return orSemua_().filter(x => x.r.Jenis === 'Braces' && x.z.terminate).map(x => ({id: 'ortho|' + x.r.ID, k: 'ortho', sek: 'Klinik', jenis: 'Ortho', t: x.r.Nama + ' · cadang terminate braces', d: x.z.sebab + '. Kekal aktif = tangguh 30 hari.', w: ini}));
}
/** ok = Terminate; tolak = Kekal aktif (tangguh 30 hari, kiraan tiada respon kosong). Tulis terus ke Sheet Ortho + OrthoLog. */
function orPutus_(me, id, ok, nota) {
  const L = orRows_('Ortho'); if (!L) throw new Error('Sheet Ortho tak dijumpai'); const r = L.find(x => x.ID === id); if (!r || r.Status !== 'Aktif') return;
  const b = buku_(orId_()), s = b.getSheetByName('Ortho'), h = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String), tulis = (k, v) => { const c = h.indexOf(k); if (c >= 0) s.getRange(r._r, c + 1).setNumberFormat('@').setValue(String(v)); };
  kunci_(() => {
    if (ok) tulis('Status', 'Terminate'); else { tulis('TR', 0); tulis('Tangguh', kalHari_(klIni_(), 30)); }
    const g = b.getSheetByName('OrthoLog'); g.appendRow([id_('OL'), r.ID, kini_(), klIni_(), 'Status', ok ? 'Terminate' : 'Kekal aktif (tangguh 30 hari)', nota || '', me.email, me.nama]);
  });
}
/** Satu baris untuk Ringkasan pagi (40_RingkasanPagi). */
function orRingkas_() {
  const A = orSemua_(), f = A.filter(x => x.z.fu).length, t = A.filter(x => x.z.terminate).length, b = A.filter(x => x.z.batch).length;
  return [f && f + ' perlu follow up', t && t + ' cadang terminate', b && b + ' batch aligner due'].filter(Boolean).join(', ');
}

/**
 * PROSmile Pusat · 44_Banyak.gs (V37) · Laju: beberapa bacaan dalam SATU panggilan server
 * App hantar senarai [[fungsi, args], ...] → satu doPost sahaja (jimat 1–3 saat setiap panggilan yang digabung).
 * Hanya fungsi BACAAN dibenarkan (ikut AKT_BACA dalam 39_LogAktiviti). Fungsi menulis ditolak.
 * Setiap hasil berdiri sendiri: satu gagal tak jejaskan yang lain.
 */
function banyak_(me, L) {
  if (!Array.isArray(L) || L.length > 15) throw new Error('Senarai tak sah');
  // Semua bacaan sahaja → Sheet yang sama dibaca sekali je dalam panggilan ni (memo), bukan berulang setiap fungsi.
  const h0 = hr_, r0 = rows_, c0 = rsCtx_, M = {};
  hr_ = t => M['h' + t] || (M['h' + t] = h0(t)); rows_ = n => M['r' + n] || (M['r' + n] = r0(n)); rsCtx_ = o => M['c' + !!o] || (M['c' + !!o] = c0(o));
  try { return banyak1_(me, L); } finally { hr_ = h0; rows_ = r0; rsCtx_ = c0; }
}
/** V44: panggilan BACAAN biasa (bukan banyak) juga guna memo: Sheet yang sama dibaca sekali je dalam satu panggilan.
 *  Contoh: Pending dulu baca Gerak 3 kali, Cuti 2 kali; sekarang sekali. */
function bacaMemo_(fn) {
  const h0 = hr_, r0 = rows_, c0 = rsCtx_, M = {};
  hr_ = t => M['h' + t] || (M['h' + t] = h0(t)); rows_ = n => M['r' + n] || (M['r' + n] = r0(n)); rsCtx_ = o => M['c' + !!o] || (M['c' + !!o] = c0(o));
  try { return fn(); } finally { hr_ = h0; rows_ = r0; rsCtx_ = c0; }
}
function banyak1_(me, L) {
  return L.map(x => {
    const a = String(x && x[0] || ''), fn = API[a];
    if (!fn || a === 'banyak' || !AKT_BACA.test(a)) return {ok: false, error: 'Tak dibenarkan: ' + a};
    try { const d = fn.apply(null, [me].concat(x[1] || [])); return {ok: true, data: d === undefined ? null : d}; }
    catch (e) { return {ok: false, error: String(e && e.message || e)}; }
  });
}

/**
 * PROSmile Pusat · 45_SuratTemplate.gs (V39) · Perpustakaan template surat staf (DRAF — semak dengan HR sebelum guna sebenar)
 * Setiap template: [kumpulan, tajuk, isi]. Baris kosong dalam isi = perenggan baru.
 * Ruang {auto} diisi sendiri dari data staf: {nama} {namaPenuh} {jawatan} {bahagian} {status} {tarikhMula} {tarikh} {gaji} {elaun} {jumlahTetap} {bulanProb} {syarikat} {klinik}
 * Ruang lain (contoh {gajiBaru}, {tarikhKuatkuasa}) jadi kotak isian dalam app. Nama bermula "tarikh" = kotak tarikh; bermula "gaji"/"elaun"/"jumlah" = RM.
 * Owner boleh ubah teks, atau tambah template sendiri, di app: Employee → Surat & T&C → Setting.
 */
const SURAT_KUMP = ['Masuk kerja', 'Gaji & jawatan', 'Pengesahan untuk staf', 'Disiplin', 'Keluar', 'Lain-lain'];
const SURAT_LIB = {
  'Tawaran kerja': ['Masuk kerja', 'SURAT TAWARAN PEKERJAAN', 'Dengan sukacitanya kami menawarkan jawatan {jawatan} di {klinik} kepada tuan / puan, berkuat kuasa {tarikhMula}.\n\nGaji pokok ialah RM{gaji} sebulan. Elaun tetap RM{elaun} sebulan. Elaun kedatangan tertakluk kepada peraturan kehadiran.\n\nTempoh percubaan ialah {bulanProb} bulan dari tarikh mula. Waktu kerja mengikut roster yang diterbitkan dalam app PROSmile.\n\nNotis berhenti kerja ialah 30 hari.\n\nTawaran ini tertakluk kepada Terma & Syarat (T&C) klinik yang boleh dibaca dalam app PROSmile.\n\nSila tekan "Saya terima" dalam app untuk menerima tawaran ini.'],
  'Pengesahan jawatan': ['Masuk kerja', 'PENGESAHAN DALAM JAWATAN', 'Sukacita dimaklumkan bahawa tuan / puan telah berjaya menamatkan tempoh percubaan.\n\nTuan / puan disahkan dalam jawatan {jawatan} sebagai pekerja tetap berkuat kuasa {tarikhKuatkuasa}.\n\nSemua terma lain dalam surat tawaran dan Terma & Syarat klinik kekal.\n\nTerima kasih atas komitmen tuan / puan. Semoga terus cemerlang bersama PROSmile.'],
  'Lanjutan tempoh percubaan': ['Masuk kerja', 'LANJUTAN TEMPOH PERCUBAAN', 'Tempoh percubaan tuan / puan yang bermula {tarikhMula} telah dinilai.\n\nPihak pengurusan memutuskan untuk melanjutkan tempoh percubaan selama {bulanLanjutan} bulan, hingga {tarikhTamatBaru}.\n\nPerkara yang perlu diperbaiki dalam tempoh ini:\n{perkaraDiperbaiki}\n\nPenilaian semula akan dibuat sebelum tarikh tersebut. Semua terma lain kekal.'],
  'Penamatan dalam tempoh percubaan': ['Masuk kerja', 'PENAMATAN PERKHIDMATAN DALAM TEMPOH PERCUBAAN', 'Dimaklumkan bahawa perkhidmatan tuan / puan dalam tempoh percubaan akan ditamatkan.\n\nHari terakhir bekerja: {tarikhAkhirKerja}.\n\nSebab: {sebab}\n\nGaji akan dibayar hingga hari terakhir bekerja. Sila pulangkan semua harta klinik sebelum hari tersebut.\n\nTerima kasih atas sumbangan tuan / puan.'],
  'Kenaikan gaji': ['Gaji & jawatan', 'KENAIKAN GAJI', 'Sukacita dimaklumkan bahawa gaji pokok tuan / puan dinaikkan daripada RM{gaji} kepada RM{gajiBaru} sebulan, berkuat kuasa {tarikhKuatkuasa}.\n\nKenaikan ini sebagai penghargaan atas prestasi dan komitmen tuan / puan.\n\nSemua terma lain kekal.'],
  'Perubahan elaun': ['Gaji & jawatan', 'PERUBAHAN ELAUN', 'Dimaklumkan bahawa {namaElaun} tuan / puan ialah RM{elaunBaru} sebulan, berkuat kuasa {tarikhKuatkuasa}.\n\nSemua terma lain kekal.'],
  'Pertukaran / kenaikan jawatan': ['Gaji & jawatan', 'PERTUKARAN JAWATAN', 'Dimaklumkan bahawa jawatan tuan / puan ditukar daripada {jawatan} kepada {jawatanBaru}, berkuat kuasa {tarikhKuatkuasa}.\n\nTugas utama:\n{tugasUtama}\n\nGaji pokok selepas pertukaran: RM{gajiBaru} sebulan.\n\nSemua terma lain kekal.'],
  'Surat penghargaan': ['Gaji & jawatan', 'SURAT PENGHARGAAN', 'Pihak pengurusan ingin merakamkan penghargaan kepada tuan / puan atas:\n{sebabPenghargaan}\n\nTerima kasih. Teruskan usaha yang cemerlang.'],
  'Pengesahan majikan (bank / pinjaman)': ['Pengesahan untuk staf', 'PENGESAHAN JAWATAN DAN PENDAPATAN', 'Dengan ini disahkan bahawa {namaPenuh} (No. K/P: {noKP}) bekerja dengan {syarikat} sejak {tarikhMula} sebagai {jawatan}. Status: {status}.\n\nButiran pendapatan bulanan:\nGaji pokok: RM{gaji}\nElaun tetap: RM{elaun}\nJumlah pendapatan tetap: RM{jumlahTetap}\n\nSurat ini dikeluarkan atas permintaan pekerja untuk tujuan {tujuan}.'],
  'Pengesahan perkhidmatan (pengalaman kerja)': ['Pengesahan untuk staf', 'SURAT PENGESAHAN PERKHIDMATAN', 'Dengan ini disahkan bahawa {namaPenuh} telah berkhidmat dengan {syarikat} dari {tarikhMula} hingga {tarikhAkhirKerja} sebagai {jawatan}.\n\nTugas utama:\n{tugasUtama}\n\nKami mendoakan kejayaan beliau.'],
  'Amaran pertama': ['Disiplin', 'SURAT AMARAN PERTAMA', 'Perkara: {perkara}\n\n{butiran}\n\nPerbuatan ini bertentangan dengan Terma & Syarat klinik.\n\nTuan / puan diberi amaran pertama dan diminta memperbaiki perkara ini dengan segera.\n\nKesalahan yang sama atau kesalahan lain selepas ini boleh membawa kepada amaran terakhir atau tindakan tatatertib yang lebih berat.'],
  'Amaran terakhir': ['Disiplin', 'SURAT AMARAN TERAKHIR', 'Perkara: {perkara}\n\n{butiran}\n\nTuan / puan telah diberi amaran sebelum ini.\n\nIni ialah amaran terakhir. Kesalahan seterusnya boleh membawa kepada penamatan perkhidmatan mengikut undang-undang.'],
  'Tunjuk sebab': ['Disiplin', 'SURAT TUNJUK SEBAB', 'Perkara: {perkara}\n\n{butiran}\n\nTuan / puan dikehendaki memberi penjelasan bertulis kenapa tindakan tatatertib tidak patut diambil.\n\nPenjelasan hendaklah dihantar kepada pihak pengurusan sebelum {tarikhAkhir}.\n\nJika tiada penjelasan diterima, keputusan akan dibuat berdasarkan maklumat yang ada.'],
  'Notis siasatan dalaman': ['Disiplin', 'NOTIS SIASATAN DALAMAN', 'Merujuk surat tunjuk sebab dan penjelasan tuan / puan, pihak pengurusan memutuskan untuk mengadakan siasatan dalaman (domestic inquiry).\n\nPertuduhan:\n{pertuduhan}\n\nTarikh: {tarikhSiasatan}\nMasa: {masaSiasatan}\nTempat: {tempat}\n\nTuan / puan boleh membawa seorang rakan sekerja sebagai wakil, dan saksi atau dokumen untuk menyokong penjelasan.\n\nJika tuan / puan tidak hadir tanpa sebab munasabah, siasatan akan diteruskan tanpa kehadiran tuan / puan.'],
  'Penggantungan kerja (semasa siasatan)': ['Disiplin', 'PENGGANTUNGAN KERJA SEMENTARA', 'Sementara siasatan dalaman dijalankan, tuan / puan digantung kerja mulai {tarikhMulaGantung} hingga {tarikhTamatGantung}.\n\nDalam tempoh ini tuan / puan dibayar separuh gaji dan tidak dibenarkan berada di klinik kecuali dipanggil.\n\nJika siasatan mendapati tuan / puan tidak bersalah, baki gaji tempoh penggantungan akan dibayar.'],
  'Penamatan perkhidmatan': ['Disiplin', 'PENAMATAN PERKHIDMATAN', 'Merujuk siasatan dalaman bertarikh {tarikhSiasatan}, tuan / puan didapati bersalah atas pertuduhan berikut:\n{pertuduhan}\n\nOleh itu, perkhidmatan tuan / puan ditamatkan berkuat kuasa {tarikhAkhirKerja}.\n\nSila pulangkan semua harta klinik sebelum tarikh tersebut. Gaji dan baki hak akan dibayar mengikut undang-undang.'],
  'Penerimaan peletakan jawatan': ['Keluar', 'PENERIMAAN PELETAKAN JAWATAN', 'Pihak pengurusan menerima surat peletakan jawatan tuan / puan bertarikh {tarikhSuratLetak}.\n\nHari terakhir bekerja: {tarikhAkhirKerja}.\n\nSebelum hari terakhir, sila:\n- serahkan tugas kepada {serahKepada}\n- pulangkan semua harta klinik\n\nBaki cuti dan tuntutan perubatan akan dikira dalam gaji terakhir.\n\nTerima kasih atas khidmat tuan / puan di {klinik}.'],
  'Surat am': ['Lain-lain', '{perkara}', '{butiran}']
};
/** Template sendiri owner (Setting): {nama: [kumpulan, tajuk, isi]} dalam suratSet.c */
function suratLib_() {
  let z = {}; try { z = JSON.parse(PropertiesService.getScriptProperties().getProperty('suratSet') || '{}'); } catch (e) {}
  const L = {}; Object.keys(SURAT_LIB).forEach(j => { const x = z.t && z.t[j]; L[j] = [SURAT_LIB[j][0], x && x[0] || SURAT_LIB[j][1], x && x[1] || SURAT_LIB[j][2], 0]; });
  Object.keys(z.c || {}).forEach(j => { const x = z.c[j]; L[j] = ['Lain-lain', x[0], x[1], 1]; });
  return {L, z};
}

/**
 * PROSmile Pusat · 46_GajiAudit.gs (V40) · Tambahan hasil audit gaji staf (sebelum gaji Januari sebenar)
 * 1. MC luar Kuantan (Pending owner → butang "Luar Kuantan"): MC ditukar jadi EL kalau baki AL cukup, kalau tak jadi Unpaid (potong gaji).
 *    Baki AL dikira ikut tempoh khidmat (Tarikh mula): AL_TIER dalam Setting gaji, default "8,12,16" (bawah 2 tahun, 2 hingga 5, 5 tahun ke atas).
 * 2. Kerja hari cuti umum (PH) / hari rehat (RD): dikesan dari clock in. Bayaran ikut Akta Kerja (kadar harian = basic ÷ OT_HARI):
 *    PH: KADAR_PH × kadar harian (default 2). RD: lebih separuh jam shift = 1 hari, separuh ke bawah = ½ hari.
 *    CADANGAN sahaja (tak masuk gaji sendiri, sebab roster yang tak lengkap boleh tersilap kira): keluar dalam Gaji Staf di bawah nama staf.
 *    Owner semak, kemudian masukkan guna Tambahan (nota contoh "Kerja PH 1/5"). Faris: RL tak boleh ganti bayaran ni.
 * Semua kadar boleh ubah: Gaji Staf → Setting gaji (AL_TIER, KADAR_PH, KADAR_RD_PENUH, KADAR_RD_SEPARUH).
 */
GAJI_SET.AL_TIER = ['8,12,16', 'AL setahun ikut tempoh khidmat: bawah 2 tahun, 2 hingga 5 tahun, 5 tahun ke atas'];
GAJI_SET.KADAR_PH = [2, 'Kerja hari cuti umum: darab kadar harian (basic ÷ OT_HARI)'];
GAJI_SET.KADAR_RD_PENUH = [1, 'Kerja hari rehat lebih separuh shift: darab kadar harian'];
GAJI_SET.KADAR_RD_SEPARUH = [0.5, 'Kerja hari rehat separuh shift ke bawah: darab kadar harian'];
/** Baki AL tahun semasa: kuota ikut tier − AL + EL yang dah lulus tahun ni. */
function alBaki_(email) {
  const s = gajiSet_(), st = hr_('Staf').d.find(r => kecil_(r.Email) === email) || {}, mula = tkh_(st['Tarikh mula']), ini = klIni_();
  const T = String(s.AL_TIER || '8,12,16').split(',').map(Number), tahun = mula ? (Date.parse(ini) - Date.parse(mula)) / (365.25 * 864e5) : 0;
  const kuota = tahun >= 5 ? T[2] || T[T.length - 1] : tahun >= 2 ? T[1] || T[0] : T[0] || 8;
  const guna = hr_('Cuti').d.filter(r => kecil_(r.Email) === email && /lulus/i.test(r.Status) && /^(AL|EL|Annual)/i.test(String(r.Jenis)) && tkh_(r.Mula).slice(0, 4) === ini.slice(0, 4)).reduce((n, r) => n + num_(r.Hari), 0);
  return {kuota, guna, baki: Math.max(0, kuota - guna)};
}
/** Pending: MC luar Kuantan. r = row Cuti (MC, Menunggu). Pecah jadi EL (setakat baki AL) + Unpaid (selebihnya). */
function mcLuar_(me, r, nota) {
  const T = hr_('Cuti'), e = kecil_(r.Email), hari = Math.max(1, num_(r.Hari) || klHari_(tkh_(r.Mula), tkh_(r.Tamat) || tkh_(r.Mula)) + 1), b = alBaki_(e).baki;
  const el = Math.min(b, hari), up = hari - el, n = 'MC luar Kuantan' + (nota ? ' · ' + nota : '');
  if (el > 0) hrSet_(T, r._r, {Jenis: 'EL', Status: 'Lulus', Hari: el, Tamat: kalHari_(tkh_(r.Mula), el - 1), 'Catatan Dr': n});
  if (up > 0) {
    const m2 = el > 0 ? kalHari_(tkh_(r.Mula), el) : tkh_(r.Mula);
    if (el > 0) hrTambah_(T, Object.assign({}, r, {ID: id_('C'), Jenis: 'Unpaid', Mula: m2, Tamat: tkh_(r.Tamat) || m2, Hari: up, Status: 'Lulus', 'Catatan Dr': n}));
    else hrSet_(T, r._r, {Jenis: 'Unpaid', Status: 'Lulus', 'Catatan Dr': n});
  }
  hrKabar_(e, '!', 'MC luar Kuantan tidak diterima', 'MC ' + hariKe_(r.Mula, r.Tamat) + ': ' + (el ? el + ' hari dikira EL' : '') + (el && up ? ', ' : '') + (up ? up + ' hari cuti tanpa gaji (AL dah habis)' : '') + '.' + (nota ? ' Nota Dr: ' + nota : ''));
  try { rsBasi_(); } catch (x) {}
  return {el, up};
}
/** Kerja hari PH / RD dalam bulan b: {email: {ph: [tarikh], rd: [{d, jam}], rm, nota}} — dari Hadir + kalendar + roster. */
function kerjaKhas_(b, s) {
  const o = {}, C = rsCtx_(true), K = kadar_(b), jamOf = r => { const m = String(r.Masuk || '').match(/(\d{1,2}):(\d{2})/), k = String(r.Keluar || '').match(/(\d{1,2}):(\d{2})/); return m && k ? Math.max(0, (k[1] * 60 + +k[2] - m[1] * 60 - m[2]) / 60) : 0; };
  const hari = {};
  jadual_('staf', 'Hadir').forEach(r => {
    const d = tkh_(r.Tarikh), e = kecil_(r.Email); if (d.slice(0, 7) !== b || !r.Masuk) return;
    let x = hari[d]; if (!x) { try { x = hari[d] = rsHari_(C, d); } catch (er) { return; } }
    const z = o[e] = o[e] || {ph: [], rd: [], rm: 0, nota: []}, ph = !!x.ph;
    const p = (x.org || []).find(q => q.e === e), rd = !!p && (p.st === 'RD' || p.st === 'Tutup');
    const basic = num_((K[e] || {}).Basic), harian = basic / s.OT_HARI, jam = jamOf(r), shift = String((bacaStaf_().find(q => q.email === e) || {}).shift).toUpperCase() === 'B' ? s.JAM_B : s.JAM_A;
    if (ph) { z.ph.push(d); z.rm += harian * s.KADAR_PH; z.nota.push(d.slice(8) + '/' + d.slice(5, 7) + ' PH'); }
    else if (rd && jam > 0) { const k = jam > shift / 2 ? s.KADAR_RD_PENUH : s.KADAR_RD_SEPARUH; z.rd.push({d, jam: r2_(jam)}); z.rm += harian * k; z.nota.push(d.slice(8) + '/' + d.slice(5, 7) + ' RD ' + r2_(jam) + 'j'); }
  });
  Object.keys(o).forEach(e => { o[e].rm = r2_(o[e].rm); if (!o[e].ph.length && !o[e].rd.length) delete o[e]; });
  return o;
}

/**
 * PROSmile Pusat · 47_TugasIngat.gs (V40) · Peringatan tugas harian
 * Pagi (default 9.50): staf yang ada tugas hari ni tapi belum tekan Siap dapat Updates "Tugas belum siap".
 * Lepas tu (default 10.15): pemeriksa hari tu dapat senarai siapa belum siap. Owner tak diganggu.
 * Dua trigger harian dibuat sendiri (bila owner / Manager buka app). Masa boleh ubah di Setting → Operation (TUGAS_INGAT, TUGAS_PERIKSA).
 * Trigger Google jalan dalam ±15 minit dari masa yang ditetapkan.
 * Fungsi tgIngatStaf dan tgIngatPeriksa tanpa _ supaya trigger boleh panggil.
 */
function tgIngatTrig_() {
  const P = PropertiesService.getScriptProperties(), s = klSet_(), v = String(s.TUGAS_INGAT || '0950') + '|' + String(s.TUGAS_PERIKSA || '1015'); if (P.getProperty('tgIngatTrig') === v) return;
  try {
    ScriptApp.getProjectTriggers().filter(t => /^tgIngat(Staf|Periksa)$/.test(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
    const mk = (fn, hhmm) => { const x = String(hhmm).replace(/\D/g, '').padStart(4, '0'); ScriptApp.newTrigger(fn).timeBased().everyDays(1).atHour(Number(x.slice(0, 2))).nearMinute(Number(x.slice(2))).inTimezone('Asia/Kuala_Lumpur').create(); };
    mk('tgIngatStaf', s.TUGAS_INGAT || '0950'); mk('tgIngatPeriksa', s.TUGAS_PERIKSA || '1015'); P.setProperty('tgIngatTrig', v);
  } catch (e) {}
}
/** Siapa ada tugas hari ni dan belum Siap: [{e, n, tugas}] + pemeriksa. */
function tgBelum_(d) {
  const C = rsCtx_(true), x = rsHari_(C, d); if (x.tutup) return {L: [], pm: null};
  const L = x.org.filter(o => o.st === 'Kerja' && o.win !== 'dr').map(o => ({o, r: rsBaris_(C, o.e, d) || {}})).filter(z => z.r.Tugas && !z.r.TugasSiap).map(z => ({e: z.o.e, n: z.o.n, tugas: String(z.r.Tugas)}));
  return {L, pm: tgPemeriksa_(C, x)};
}
function tgIngatStaf() {
  const d = klIni_(), P = PropertiesService.getScriptProperties(); if (P.getProperty('tgIngatS') === d) return 0; P.setProperty('tgIngatS', d);
  const z = tgBelum_(d), T = hr_('Updates');
  z.L.forEach(p => hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: p.e, Ikon: '🧹', Tajuk: 'Tugas harian belum siap', Teks: p.tugas + '\nBuka Utama dan tekan Siap sebaik siap.', Masa: kini_()}));
  return z.L.length;
}
function tgIngatPeriksa() {
  const d = klIni_(), P = PropertiesService.getScriptProperties(); if (P.getProperty('tgIngatP') === d) return 0; P.setProperty('tgIngatP', d);
  const z = tgBelum_(d); if (!z.pm || !z.L.length) return 0;
  hrTambah_(hr_('Updates'), {ID: Utilities.getUuid().slice(0, 8), Untuk: z.pm.e, Ikon: '🔍', Tajuk: z.L.length + ' tugas harian belum siap', Teks: z.L.map(p => p.n + ': ' + p.tugas).join('\n') + '\nSemak di Utama (kad Pemeriksa).', Masa: kini_()});
  return z.L.length;
}

/**
 * PROSmile Pusat · 48_FailStaf.gs (V40) · Fail staf digital
 * Staf (phone, Saya → Fail saya): profil, tempoh khidmat, kontak kecemasan (staf isi sendiri), aset klinik yang dipegang,
 *   sejarah perkhidmatan (mula kerja, surat, perubahan kadar gaji, probation, letak jawatan).
 * Owner / Manager (Employee → pilih staf → 📁 Fail): sama, + tambah / tanda pulang aset. Owner buka fail staf lain direkod dalam LogAkses (PDPA).
 */
function fsTab_() {
  TAB.FailStaf = ['Email', 'Telefon', 'Alamat', 'KecemasanNama', 'KecemasanHubungan', 'KecemasanTel', 'Kemas'];
  TAB.Aset = ['ID', 'Email', 'Nama', 'Item', 'NoSiri', 'Diberi', 'Dipulangkan', 'Nota', 'Oleh'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  ['FailStaf', 'Aset'].forEach(n => { if (!b.getSheetByName(n)) { const s = b.insertSheet(n); s.getRange(1, 1, 1, TAB[n].length).setValues([TAB[n]]).setFontWeight('bold'); s.setFrozenRows(1); } });
}
const fsBoleh_ = me => me.owner || me.win === 'manager';
function fsTempoh_(mula) {
  if (!mula) return ''; const a = new Date(mula + 'T12:00:00Z'), b = new Date(klIni_() + 'T12:00:00Z'); let bl = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth(); if (b.getUTCDate() < a.getUTCDate()) bl--;
  bl = Math.max(0, bl); return (bl >= 12 ? Math.floor(bl / 12) + ' tahun ' : '') + (bl % 12) + ' bulan';
}
/** Fail seorang staf. email kosong = diri sendiri. */
function failStaf_(me, email) {
  fsTab_(); const e = kecil_(email || me.email); if (e !== me.email && !fsBoleh_(me)) throw new Error('Tiada akses');
  const st = hr_('Staf').d.find(r => kecil_(r.Email) === e); if (!st) throw new Error('Staf tak dijumpai');
  if (e !== me.email) try { add_('LogAkses', {Masa: kini_(), Oleh: me.nama, Siapa: st.Nama, Perubahan: 'Buka fail staf'}); } catch (x) {}
  const mula = tkh_(st['Tarikh mula']), k = rows_('FailStaf').find(r => kecil_(r.Email) === e) || {}, H = [];
  if (mula) H.push({d: mula, t: 'Mula bekerja', x: String(st.Bahagian || '')});
  try { rows_('GajiStaf').filter(r => kecil_(r.Email) === e).forEach(r => H.push({d: String(r.Mula).length === 7 ? r.Mula + '-01' : String(r.Mula), t: 'Kadar gaji', x: 'Basic RM' + num_(r.Basic).toFixed(2) + (num_(r.ElaunTetap) ? ', elaun tetap RM' + num_(r.ElaunTetap).toFixed(2) : '')})); } catch (x) {}
  try { suratTab_(); rows_('Surat').filter(r => kecil_(r.Email) === e).forEach(r => H.push({d: String(r.Masa).slice(0, 10), t: 'Surat: ' + r.Jenis, x: r.Status + (r.MasaAkui ? ' ' + String(r.MasaAkui).slice(0, 10) : ''), surat: r.ID})); } catch (x) {}
  try { ljTab_(); rows_('LetakJawatan').filter(r => kecil_(r.Email) === e).forEach(r => H.push({d: String(r.Dimohon).slice(0, 10), t: 'Letak jawatan', x: r.Status + ' · hari akhir ' + tkh_(r.HariAkhir)})); } catch (x) {}
  H.sort((a, b) => String(b.d).localeCompare(String(a.d)));
  return {email: e, nama: String(st.Nama), bahagian: String(st.Bahagian || ''), status: String(st.Status || ''), mula, tempoh: fsTempoh_(mula), boleh: fsBoleh_(me), saya: e === me.email,
    kontak: {telefon: k.Telefon || '', alamat: k.Alamat || '', kNama: k.KecemasanNama || '', kHub: k.KecemasanHubungan || '', kTel: k.KecemasanTel || '', kemas: k.Kemas || ''},
    aset: rows_('Aset').filter(r => kecil_(r.Email) === e).map(r => ({id: r.ID, item: r.Item, siri: r.NoSiri, diberi: tkh_(r.Diberi), pulang: tkh_(r.Dipulangkan), nota: r.Nota})), sejarah: H};
}
/** Staf kemas kini kontak sendiri. */
function failSimpan_(me, o) {
  fsTab_(); o = o || {}; const e = me.email, r = rows_('FailStaf').find(x => kecil_(x.Email) === e);
  const v = {Email: e, Telefon: tel_(o.telefon), Alamat: String(o.alamat || '').slice(0, 300), KecemasanNama: String(o.kNama || '').slice(0, 80), KecemasanHubungan: String(o.kHub || '').slice(0, 40), KecemasanTel: tel_(o.kTel), Kemas: kini_()};
  if (!v.KecemasanNama || !v.KecemasanTel) throw new Error('Isi nama dan telefon kontak kecemasan');
  kunci_(() => r ? set_('FailStaf', r._r, v) : add_('FailStaf', v)); return failStaf_(me, e);
}
/** Owner / Manager: aset. o = {email, item, siri, diberi, nota} */
function asetTambah_(me, o) {
  perlu_(fsBoleh_(me), 'Aset'); fsTab_(); o = o || {}; const e = kecil_(o.email), st = hr_('Staf').d.find(r => kecil_(r.Email) === e); if (!st) throw new Error('Staf tak dijumpai');
  if (!String(o.item || '').trim()) throw new Error('Isi nama item');
  kunci_(() => add_('Aset', {ID: id_('AS'), Email: e, Nama: st.Nama, Item: String(o.item).slice(0, 80), NoSiri: String(o.siri || '').slice(0, 60), Diberi: tkh_(o.diberi) || klIni_(), Dipulangkan: '', Nota: String(o.nota || '').slice(0, 200), Oleh: me.nama}));
  return failStaf_(me, e);
}
function asetPulang_(me, id, buang) {
  perlu_(fsBoleh_(me), 'Aset'); fsTab_(); const r = rows_('Aset').find(x => x.ID === id); if (!r) throw new Error('Aset tak dijumpai');
  kunci_(() => buang ? tab_('Aset').deleteRow(r._r) : set_('Aset', r._r, {Dipulangkan: r.Dipulangkan ? '' : klIni_()})); return failStaf_(me, r.Email);
}

/**
 * PROSmile Pusat · 49_LetakJawatan.gs (V40) · Letak jawatan dalam app
 * Staf (phone, Saya → Letak jawatan): skrin 1 tunjuk apa yang akan hilang (tahap AL seterusnya, baki claim pro-rata, EOTM).
 *   Butang utama "Minta jumpa Dr dulu" (owner dapat Updates + Pending). Butang teruskan sengaja kecil.
 *   Skrin 2: hari akhir (sekurang-kurangnya NOTIS_HARI dari hari ni), sebab (pilihan), senarai aset yang perlu dipulangkan, sahkan.
 * Owner (Pending): "Bincang dulu" (tolak dengan nota) atau "Terima" → surat Penerimaan peletakan jawatan dikeluarkan sendiri (41_Surat),
 *   staf terima dan akui dalam Surat saya. Staf boleh batal selagi belum diterima.
 * Setting → Operation: NOTIS_HARI (default 30).
 */
function ljTab_() {
  TAB.LetakJawatan = ['ID', 'Email', 'Nama', 'Dimohon', 'HariAkhir', 'Sebab', 'Status', 'Nota', 'Putus', 'Surat'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  if (!b.getSheetByName('LetakJawatan')) { const s = b.insertSheet('LetakJawatan'); s.getRange(1, 1, 1, TAB.LetakJawatan.length).setValues([TAB.LetakJawatan]).setFontWeight('bold'); s.setFrozenRows(1); }
}
const ljNotis_ = () => Number(klSet_().NOTIS_HARI || 30);
/** Skrin staf: maklumat + permohonan semasa. */
function letakSaya_(me) {
  ljTab_(); fsTab_(); const s = gajiSet_(), bln = Number(klIni_().slice(5, 7)), guna = claimGuna_(me.email);
  const pro = r2_(Math.max(0, s.CLAIM_SETAHUN * bln / 12 - guna)), r = rows_('LetakJawatan').filter(x => kecil_(x.Email) === me.email && /Menunggu|Diterima/.test(x.Status)).pop();
  return {notis: ljNotis_(), minAkhir: kalHari_(klIni_(), ljNotis_()), claim: {had: s.CLAIM_SETAHUN, guna, prorata: pro},
    aset: rows_('Aset').filter(x => kecil_(x.Email) === me.email && !x.Dipulangkan).map(x => x.Item + (x.NoSiri ? ' (' + x.NoSiri + ')' : '')),
    mohon: r ? {id: r.ID, dimohon: String(r.Dimohon).slice(0, 10), akhir: tkh_(r.HariAkhir), status: r.Status, nota: r.Nota} : null};
}
function letakJumpa_(me, nota) {
  const A = akses_(); Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => hrKabar_(e, '🗣', me.nama + ' minta jumpa', 'Pasal kerja / letak jawatan.' + (nota ? ' ' + String(nota).slice(0, 200) : '') + ' Sila hubungi dia.'));
  try { const T = hr_('Todo'); Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => hrTambah_(T, {ID: id_('T'), Email: e, Tugasan: '[Staf] Jumpa ' + me.nama + ' (pasal kerja)', 'Tarikh akhir': klIni_(), Dibuat: kini_()})); } catch (e) {}
  return true;
}
/** o = {akhir: 'YYYY-MM-DD', sebab, faham: true} */
function letakHantar_(me, o) {
  ljTab_(); o = o || {}; if (me.win !== 'staf' && me.win !== 'manager') throw new Error('Untuk staf sahaja');
  if (!o.faham) throw new Error('Tick "Saya faham" dulu'); const akhir = tkh_(o.akhir), min = kalHari_(klIni_(), ljNotis_());
  if (!akhir || akhir < min) throw new Error('Hari akhir sekurang-kurangnya ' + min + ' (notis ' + ljNotis_() + ' hari)');
  if (rows_('LetakJawatan').some(x => kecil_(x.Email) === me.email && /Menunggu|Diterima/.test(x.Status))) throw new Error('Permohonan dah ada');
  kunci_(() => add_('LetakJawatan', {ID: id_('LJ'), Email: me.email, Nama: me.nama, Dimohon: kini_(), HariAkhir: akhir, Sebab: String(o.sebab || '').slice(0, 300), Status: 'Menunggu'}));
  const A = akses_(); Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => hrKabar_(e, '📝', me.nama + ' hantar letak jawatan', 'Hari akhir dicadang ' + akhir + '. Buka Pending.'));
  return letakSaya_(me);
}
function letakBatal_(me) {
  ljTab_(); const r = rows_('LetakJawatan').filter(x => kecil_(x.Email) === me.email && x.Status === 'Menunggu').pop(); if (!r) throw new Error('Tiada permohonan menunggu');
  kunci_(() => set_('LetakJawatan', r._r, {Status: 'Dibatalkan', Putus: kini_()}));
  const A = akses_(); Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => hrKabar_(e, '✓', me.nama + ' batal letak jawatan', 'Permohonan dibatalkan oleh staf.'));
  return letakSaya_(me);
}
/** Pending owner (11_Pending). */
function ljPending_() { ljTab_(); return rows_('LetakJawatan').filter(r => r.Status === 'Menunggu').map(r => ({id: 'letak|' + r.ID, k: 'letak', sek: 'Staf', jenis: 'Letak jawatan', t: r.Nama + ' · letak jawatan', d: 'Hari akhir ' + tkh_(r.HariAkhir) + (r.Sebab ? '. Sebab: ' + r.Sebab : ''), w: String(r.Dimohon).slice(0, 10)})); }
function ljPutus_(me, id, ok, nota) {
  ljTab_(); const r = rows_('LetakJawatan').find(x => x.ID === id); if (!r || r.Status !== 'Menunggu') return;
  if (!ok) { kunci_(() => set_('LetakJawatan', r._r, {Status: 'Bincang dulu', Nota: nota || '', Putus: kini_()})); hrKabar_(kecil_(r.Email), '🗣', 'Letak jawatan: Dr nak bincang dulu', (nota || 'Sila jumpa Dr.')); return; }
  let sid = '';
  try {
    const jenis = 'Penerimaan peletakan jawatan', d = suratDraf_(me, {email: r.Email, jenis, medan: {tarikhSuratLetak: String(r.Dimohon).slice(0, 10), tarikhAkhirKerja: tkh_(r.HariAkhir), serahKepada: 'Pengurus Klinik'}});
    const L = suratKeluar_(me, {email: r.Email, jenis, tajuk: d.tajuk, isi: d.isi}); sid = (L.list.find(x => x.email === kecil_(r.Email) && x.jenis === jenis) || {}).id || '';
  } catch (e) { nota = (nota ? nota + ' · ' : '') + 'Surat tak dapat dijana: ' + e.message; }
  kunci_(() => set_('LetakJawatan', r._r, {Status: 'Diterima', Nota: nota || '', Putus: kini_(), Surat: sid}));
  hrKabar_(kecil_(r.Email), '📄', 'Letak jawatan diterima', 'Hari akhir ' + tkh_(r.HariAkhir) + '. Surat penerimaan ada dalam Surat saya.');
}

/**
 * PROSmile Pusat · 50_LogAkses.gs (V41) · Log akses PDPA (fail staf)
 * Rekod setiap kali seseorang BUKA data peribadi staf LAIN: fail staf, surat staf, payslip, gambar MC / bukti, resit claim.
 * Perubahan akses (Employee) memang dah direkod dalam tab LogAkses. Owner tengok semua di: Log aktiviti → pill "Akses fail staf".
 * Staf boleh nampak siapa buka fail DIA SENDIRI (Fail saya → "Siapa buka fail saya").
 */
function pdpaLog_(me, aksi, args) {
  try {
    const g = args || [], A = akses_(), nama = e => (A[kecil_(e)] || {}).nama || e, catat = (siapa, apa) => { if (siapa && kecil_(siapa) !== me.email) add_('LogAkses', {Masa: kini_(), Oleh: me.nama, Siapa: nama(siapa), Perubahan: apa}); };
    if (aksi === 'payslipPdf' && g[1]) catat(g[1], 'Buka payslip ' + g[0]);
    else if (aksi === 'suratLihat') { suratTab_(); const r = rows_('Surat').find(x => x.ID === g[0]); if (r) catat(r.Email, 'Buka surat ' + r.Jenis); }
    else if (aksi === 'pendingGambar') { const p = String(g[0] || '').split('|'); if (p[0] === 'cuti') { const r = hr_('Cuti').d.find(x => String(x.ID) === p[1]); if (r) catat(r.Email, 'Buka gambar ' + r.Jenis); } else if (p[0] === 'lewat' && p[2]) catat(p[2], 'Buka bukti lewat ' + p[1]); }
    else if (aksi === 'gambar' && g[0] !== 'bukti') { const r = rows_('Mohon').find(x => x.ID === g[1]); if (r) catat(r.Email, 'Buka resit ' + r.Jenis); }
  } catch (e) {}
}
/** Owner: log akses. o = {hari, cari} */
function logAkses_(me, o) {
  perlu_(me.owner, 'Log akses'); o = o || {}; const had = o.hari ? kalHari_(klIni_(), -Number(o.hari)) : '', c = String(o.cari || '').toLowerCase();
  return rows_('LogAkses').filter(r => (!had || String(r.Masa).slice(0, 10) >= had) && (!c || (r.Oleh + ' ' + r.Siapa + ' ' + r.Perubahan).toLowerCase().indexOf(c) >= 0)).slice(-400).reverse().map(r => ({w: String(r.Masa).slice(0, 16), o: r.Oleh, s: r.Siapa, t: r.Perubahan}));
}
/** Staf: siapa buka fail saya (90 hari). */
function logAksesSaya_(me) {
  const st = hr_('Staf').d.find(r => kecil_(r.Email) === me.email) || {}, n = [String(st.Nama || ''), me.nama].filter(Boolean), had = kalHari_(klIni_(), -90);
  return rows_('LogAkses').filter(r => n.indexOf(String(r.Siapa)) >= 0 && String(r.Masa).slice(0, 10) >= had && /^Buka/.test(r.Perubahan)).slice(-100).reverse().map(r => ({w: String(r.Masa).slice(0, 16), o: r.Oleh, t: r.Perubahan}));
}

/**
 * PROSmile Pusat · 51_DrCover.gs (V41) · Cover sesi Dr
 * Cuti Dr yang DILULUS TANPA pengganti jadi "Sesi kosong".
 * Semua Dr lain dapat Updates dan boleh tekan "Saya cover". Siapa tekan dulu, dia dapat (kunci).
 * Owner boleh terus tetapkan Dr cover, atau lepaskan cover.
 * Bila ada cover: Kalendar dan roster terus tunjuk "Ganti <Dr>" (guna column Ganti / GantiNama yang sedia ada). Laporan bulanan kira sebagai ganti.
 */
function drKosong_(me) {
  const ini = klIni_();
  return rows_('DrCuti').filter(r => r.Status === 'Lulus' && !r.Ganti && r.Tamat >= ini && r.Email !== me.email).map(dcBentuk_).sort((a, b) => a.mula < b.mula ? -1 : 1);
}
function drCoverKabar_(r) {
  try { klKabar_(klOrang_(['dr', 'owner']).map(x => x.email).filter(e => e !== r.Email), '•', 'Sesi Dr kosong', r.Nama + ' cuti ' + hariKe_(r.Mula, r.Tamat) + (r.Sesi ? ' (' + r.Sesi + ')' : '') + '. Boleh cover? Buka Cuti Dr → Sesi kosong → Saya cover.'); } catch (e) {}
}
/** Dr tekan Saya cover. Owner boleh beri email Dr lain untuk tetapkan. */
function drCover_(me, id, email) {
  perlu_(me.dr || me.owner, 'Cover Dr'); const A = akses_(); let r, g = me.email;
  if (email) { perlu_(me.owner, 'Tetapkan cover'); g = kecil_(email); }
  if (!A[g] || ['dr', 'owner'].indexOf(A[g].win) < 0) throw new Error('Pilih Dr');
  kunci_(() => {
    r = rows_('DrCuti').find(x => x.ID === id); if (!r || r.Status !== 'Lulus') throw new Error('Sesi tak dijumpai');
    if (r.Ganti) throw new Error('Dah ada Dr cover: ' + r.GantiNama); if (r.Email === g) throw new Error('Dr ni yang bercuti');
    if (r.Tamat < klIni_()) throw new Error('Tarikh dah lepas');
    set_('DrCuti', r._r, {Ganti: g, GantiNama: A[g].nama, Nota: [r.Nota, 'Cover ' + A[g].nama + (email ? ' (owner)' : '') + ' ' + kini_().slice(0, 10)].filter(Boolean).join(' · ').slice(0, 300)});
  });
  klKabar_([r.Email, email ? g : ''].concat(klOrang_(['owner']).map(x => x.email)).filter((e, i, a) => e && e !== me.email && a.indexOf(e) === i), '✓', 'Sesi Dr dicover', A[g].nama + ' cover ' + r.Nama + ', ' + hariKe_(r.Mula, r.Tamat) + (r.Sesi ? ' (' + r.Sesi + ')' : ''));
  try { rsBasi_(); } catch (e) {} try { kalBasi_(); } catch (e) {} klBasi_(); return drCuti_(me);
}
/** Lepaskan cover (Dr cover sendiri, sebelum tarikh; atau owner). Sesi jadi kosong semula dan Dr lain dimaklumkan. */
function drCoverLepas_(me, id) {
  perlu_(me.dr || me.owner, 'Cover Dr'); let r, lama;
  kunci_(() => {
    r = rows_('DrCuti').find(x => x.ID === id); if (!r || r.Status !== 'Lulus' || !r.Ganti) throw new Error('Tiada cover');
    if (!me.owner && (r.Ganti !== me.email || r.Mula <= klIni_())) throw new Error('Hanya Dr cover boleh lepaskan, sebelum tarikh. Hubungi owner.');
    lama = r.GantiNama; set_('DrCuti', r._r, {Ganti: '', GantiNama: '', Nota: [r.Nota, 'Lepas cover ' + lama + ' ' + kini_().slice(0, 10)].filter(Boolean).join(' · ').slice(0, 300)});
  });
  klKabar_([r.Email].concat(klOrang_(['owner']).map(x => x.email)).filter(e => e !== me.email), '!', 'Cover Dr dilepaskan', lama + ' tak dapat cover ' + r.Nama + ', ' + hariKe_(r.Mula, r.Tamat) + '. Sesi kosong semula.');
  r.Ganti = ''; drCoverKabar_(r);
  try { rsBasi_(); } catch (e) {} try { kalBasi_(); } catch (e) {} klBasi_(); return drCuti_(me);
}

/**
 * PROSmile Pusat · 52_Chat.gs (V43) · Chat Dr ↔ Staf / CS
 * Dua bilik: 'staf' (semua staf, Dr, manager, owner) dan 'cs' (CS, Dr, manager, owner).
 * Mesej biasa = update (tiada tindakan). Dr / manager / owner boleh tanda mesej sebagai To-do → staf tekan Siap.
 * Laju: app ambil mesej BARU sahaja (lepas masa terakhir), baca hanya 800 row terakhir, dan noti guna simpanan versi.
 * Arahan ke CS (patient) dan Arahan staf yang lama tak berubah; Chat tunjuk bilangan yang belum siap dan pautan ke sana.
 */
const CHAT_HAD = 800;
function chatTab_() {
  TAB.Chat = ['ID', 'Masa', 'Bilik', 'Email', 'Nama', 'Teks', 'Todo', 'Siap', 'SiapOleh', 'Kemas', 'Ref', 'Foto'];
  TAB.ChatBaca = ['Email', 'Bilik', 'Masa'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  ['Chat', 'ChatBaca'].forEach(n => { if (!b.getSheetByName(n)) { const s = b.insertSheet(n); s.getRange(1, 1, 1, TAB[n].length).setValues([TAB[n]]).setFontWeight('bold'); s.setFrozenRows(1); } });
}
const chatBilik_ = me => ['staf'].concat(me.cs || me.dr || me.owner || me.win === 'manager' ? ['cs'] : []);
const chatKetua_ = me => !!(me.dr || me.owner || me.win === 'manager');
const chatMasa_ = () => { const d = new Date(); return Utilities.formatDate(d, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HH:mm:ss').replace(' ', 'T') + '.' + ('00' + d.getMilliseconds()).slice(-3); };
/** Baca row terakhir sahaja (laju walaupun tab dah panjang). */
function chatRows_() {
  chatTab_(); const s = tab_('Chat'), n = s.getLastRow(); if (n < 2) return [];
  const mula = Math.max(2, n - CHAT_HAD + 1), v = s.getRange(mula, 1, n - mula + 1, TAB.Chat.length).getValues();
  return v.map((r, i) => { const o = {_r: mula + i}; TAB.Chat.forEach((k, j) => o[k] = String(r[j] === null ? '' : r[j])); return o; });
}
const chatBentuk_ = r => ({id: r.ID, w: r.Masa, b: r.Bilik, e: r.Email, n: r.Nama, t: r.Teks, todo: r.Todo === 'Ya', siap: r.Siap, so: r.SiapOleh, k: r.Kemas, ref: r.Ref, foto: !!r.Foto});
const chatVer_ = () => { const c = CacheService.getScriptCache(); let v = c.get('chatV'); if (!v) { v = Utilities.getUuid().slice(0, 8); c.put('chatV', v, 21600); } return v; };
const chatBasi_ = () => CacheService.getScriptCache().put('chatV', Utilities.getUuid().slice(0, 8), 21600);
/**
 * Ambil chat. o = {lepas: masa Kemas terakhir yang app ada (kosong = muat awal)}.
 * Pulang: mesej baru / berubah, to-do terbuka, masa baca setiap bilik, ringkasan Arahan lama yang belum siap.
 */
function chat_(me, o) {
  o = o || {}; const B = chatBilik_(me), R = chatRows_().filter(r => B.indexOf(r.Bilik) >= 0), lepas = String(o.lepas || '');
  const L = lepas ? R.filter(r => (r.Kemas || r.Masa) > lepas) : R.slice(-300);
  const baca = {}; rows_('ChatBaca').filter(r => r.Email === me.email).forEach(r => { baca[r.Bilik] = r.Masa; });
  const out = {bilik: B, ketua: chatKetua_(me), mesej: L.map(chatBentuk_), baca: baca, kini: chatMasa_()};
  if (!lepas) {   // muat awal sahaja: pautan ke Arahan lama yang belum siap
    try { out.lama = {cs: rows_('Arahan').filter(a => ['Baru', 'Diambil', 'Cancel'].indexOf(a.Status) >= 0 && (me.cs || me.owner || me.win === 'manager' || a.DrEmail === me.email)).length}; } catch (e) { out.lama = {cs: 0}; }
    out.lama.staf = 0; try { if (asBoleh_(me)) arahanStafSenarai_(me).list.forEach(g => g.orang.forEach(x => { if (x.status !== 'Siap') out.lama.staf++; })); } catch (e) {}
  }
  return out;
}
/** Hantar. o = {bilik, teks, todo, cid}. cid = id sementara dari phone (untuk tukar ⏱ → ✓). */
function chatHantar_(me, o) {
  o = o || {}; const b = o.bilik === 'cs' ? 'cs' : 'staf'; if (chatBilik_(me).indexOf(b) < 0) throw new Error('Tiada akses bilik ini');
  const t = String(o.teks || '').trim().slice(0, 1000); if (!t && !o.foto) throw new Error('Tulis mesej dulu');
  const foto = o.foto ? simpanGambar_(o.foto, 'Chat', me.nama + ' ' + klIni_()) : '';   // gambar masuk folder Claude › Chat
  const todo = !!o.todo && chatKetua_(me), m = chatMasa_(), id = 'C' + Utilities.getUuid().slice(0, 8);
  const r = {ID: id, Masa: m, Bilik: b, Email: me.email, Nama: me.nama, Teks: t, Todo: todo ? 'Ya' : '', Siap: '', SiapOleh: '', Kemas: m, Ref: String(o.ref || ''), Foto: foto};
  chatTab_(); add_('Chat', r); chatBasi_(); chatBacaSet_(me, b, m);
  return Object.assign(chatBentuk_(r), {cid: o.cid || ''});
}
/** Gambar dalam chat (orang dalam bilik tu sahaja). */
function chatGambar_(me, id) {
  const r = chatRows_().find(x => x.ID === id); if (!r || !r.Foto) throw new Error('Tiada gambar'); if (chatBilik_(me).indexOf(r.Bilik) < 0) throw new Error('Tiada akses');
  const b = DriveApp.getFileById(r.Foto).getBlob(); return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
/** Tanda / batal Siap untuk to-do. Penghantar, ketua, atau orang dalam bilik tu. */
function chatSiap_(me, id) {
  let r; kunci_(() => {
    r = chatRows_().find(x => x.ID === id); if (!r || r.Todo !== 'Ya') throw new Error('To-do tak dijumpai');
    if (chatBilik_(me).indexOf(r.Bilik) < 0) throw new Error('Tiada akses');
    const m = chatMasa_(); r.Siap = r.Siap ? '' : m.slice(0, 16).replace('T', ' '); r.SiapOleh = r.Siap ? me.nama : ''; r.Kemas = m;
    set_('Chat', r._r, {Siap: r.Siap, SiapOleh: r.SiapOleh, Kemas: m});
  });
  chatBasi_(); return chatBentuk_(r);
}
/** Padam mesej sendiri dalam 15 minit (owner bila-bila). Teks diganti, row kekal supaya phone lain tahu. */
function chatPadam_(me, id) {
  let r; kunci_(() => {
    r = chatRows_().find(x => x.ID === id); if (!r) throw new Error('Mesej tak dijumpai');
    const umur = (Date.now() - new Date(r.Masa.slice(0, 19) + '+08:00').getTime()) / 6e4;
    if (!me.owner && (r.Email !== me.email || umur > 15)) throw new Error('Hanya boleh padam mesej sendiri dalam 15 minit');
    const m = chatMasa_(); r.Teks = '(mesej dipadam)'; r.Todo = ''; r.Kemas = m; set_('Chat', r._r, {Teks: r.Teks, Todo: '', Kemas: m});
  });
  chatBasi_(); return chatBentuk_(r);
}
function chatBacaSet_(me, b, m) {
  const R = rows_('ChatBaca'), r = R.find(x => x.Email === me.email && x.Bilik === b);
  if (r) { if (r.Masa < m) set_('ChatBaca', r._r, {Masa: m}); } else add_('ChatBaca', {Email: me.email, Bilik: b, Masa: m});
}
/** App tandakan bilik dah dibaca (bila bilik dibuka). */
function chatBaca_(me, b) { chatTab_(); if (chatBilik_(me).indexOf(b) < 0) return true; chatBacaSet_(me, b, chatMasa_()); chatBasi_(); return true; }
/** Untuk ping (setiap 30 saat): {chatT: to-do terbuka, chatB: mesej belum baca}. Simpan ikut versi supaya ringan. */
function notiChat_(me) {
  try {
    const c = CacheService.getScriptCache(), k = 'ch' + hash_(me.email).slice(0, 10) + chatVer_(), z = c.get(k); if (z) return JSON.parse(z);
    const B = chatBilik_(me), R = chatRows_().filter(r => B.indexOf(r.Bilik) >= 0), baca = {}; rows_('ChatBaca').filter(r => r.Email === me.email).forEach(r => { baca[r.Bilik] = r.Masa; });
    const ketua = chatKetua_(me), T = R.filter(r => r.Todo === 'Ya' && !r.Siap && (ketua ? r.Email === me.email || me.owner : true));
    const o = {chatT: T.length, chatB: R.filter(r => r.Email !== me.email && r.Masa > (baca[r.Bilik] || '')).length};
    c.put(k, JSON.stringify(o), 600); return o;
  } catch (e) { return {chatT: 0, chatB: 0}; }
}
/** Cari dalam chat (semua mesej, bukan 800 terakhir sahaja). q = kata kunci. Pulang 60 padanan terbaru. */
function chatCari_(me, q) {
  q = String(q || '').trim().toLowerCase(); if (q.length < 2) throw new Error('Taip sekurang-kurangnya 2 huruf');
  chatTab_(); const B = chatBilik_(me);
  return rows_('Chat').filter(r => B.indexOf(r.Bilik) >= 0 && r.Teks !== '(mesej dipadam)' && (r.Teks + ' ' + r.Nama).toLowerCase().indexOf(q) >= 0).slice(-60).reverse().map(chatBentuk_);
}

/**
 * PROSmile Pusat · 53_RingkasanMinggu.gs (V44) · Ringkasan mingguan untuk owner
 * Setiap Isnin (lepas pukul 8 pagi), owner dapat satu Updates tentang MINGGU LEPAS (Isnin–Ahad):
 * kehadiran & lewat ikut staf, cuti / MC, to-do Chat yang tertunggak, Pending, resit, arahan staf belum siap.
 * Jalan dari trigger setiap jam yang sedia ada (mgSemakTugas → rpCuba_). Sekali seminggu sahaja.
 * Tutup / buka: Setting → Operation (RINGKAS_MINGGU). Jam: RINGKAS_MINGGU_JAM (default 8).
 * Owner juga boleh tengok bila-bila di Utama owner → "Ringkasan minggu lepas".
 */
function rmCuba_() {
  try {
    const P = PropertiesService.getScriptProperties(), k = kini_(), hari = k.slice(0, 10), jam = Number(k.slice(11, 13)), s = klSet_();
    if (/^t/i.test(String(s.RINGKAS_MINGGU))) return 0;
    if (mgIsnin_(hari) !== hari || jam < Number(s.RINGKAS_MINGGU_JAM || 8) || P.getProperty('rmMinggu') === hari) return 0;
    P.setProperty('rmMinggu', hari); return ringkasanMinggu_();
  } catch (e) { return 0; }
}
const rmMinit_ = n => n >= 60 ? Math.floor(n / 60) + 'j ' + (n % 60) + 'm' : n + 'm';
/** Teks ringkasan untuk minggu yang bermula `isnin` (default: minggu lepas). */
function rmTeks_(me, isnin) {
  const mula = isnin || kalHari_(mgIsnin_(klIni_()), -7), tamat = kalHari_(mula, 6), L = [], dlm = d => d >= mula && d <= tamat;
  L.push('📅 ' + rsPk_(mula) + ' – ' + rsPk_(tamat));
  // Kehadiran & lewat
  try {
    const H = hr_('Hadir').d.filter(r => dlm(tkh_(r.Tarikh))), O = {};
    H.forEach(r => { const n = String(r.Nama || r.Email), o = O[n] = O[n] || {hari: 0, lewat: 0, minit: 0}; o.hari++; const m = Number(r['Lewat minit'] || 0); if (m > 0) { o.lewat++; o.minit += m; } });
    const lw = Object.keys(O).filter(n => O[n].lewat).sort((a, b) => O[b].minit - O[a].minit);
    L.push('🕘 Clock in: ' + H.length + ' kali, ' + Object.keys(O).length + ' staf');
    L.push(lw.length ? '⏰ Lewat: ' + lw.map(n => n + ' ' + O[n].lewat + 'x (' + rmMinit_(O[n].minit) + ')').join(', ') : '⏰ Lewat: tiada 👍');
  } catch (e) {}
  // Cuti / MC yang lulus dalam minggu tu
  try {
    const C = hr_('Cuti').d.filter(r => r.Status === 'Lulus' && tkh_(r.Mula) <= tamat && tkh_(r.Tamat || r.Mula) >= mula), J = {};
    C.forEach(r => { (J[r.Jenis] = J[r.Jenis] || []).push(String(r.Nama || r.Email).split(' ')[0]); });
    L.push(C.length ? '🏖️ Cuti / MC: ' + Object.keys(J).map(j => j + ' ' + J[j].length + ' (' + J[j].join(', ') + ')').join(' · ') : '🏖️ Cuti / MC: tiada');
  } catch (e) {}
  // Chat: to-do belum siap lebih 2 hari
  try {
    const had = kalHari_(klIni_(), -2), T = chatRows_().filter(r => r.Todo === 'Ya' && !r.Siap && r.Masa.slice(0, 10) <= had);
    if (T.length) L.push('💬 To-do Chat tertunggak (>2 hari): ' + T.length + ' · ' + T.slice(0, 3).map(r => '"' + r.Teks.slice(0, 40) + '"').join(', '));
    else L.push('💬 To-do Chat: tiada yang tertunggak 👍');
    const M = chatRows_().filter(r => dlm(r.Masa.slice(0, 10))).length; if (M) L.push('💬 Mesej Chat minggu tu: ' + M);
  } catch (e) {}
  try { const p = pending_(me).list; L.push('📋 Pending sekarang: ' + (p.length || 'kosong 👍')); } catch (e) {}
  try { resitTab_(); const R = rows_('Resit'), b = R.filter(r => dlm(String(r.Masa || r.Tarikh || '').slice(0, 10))).length, n = R.filter(r => r.Status === 'Baru').length; if (b || n) L.push('🧾 Resit: ' + b + ' baru minggu tu' + (n ? ', ' + n + ' belum proses' : '')); } catch (e) {}
  try { asTab_(); const n = rows_('ArahanStaf').filter(r => r.Status !== 'Siap').length; if (n) L.push('📌 Arahan staf belum siap: ' + n); } catch (e) {}
  return L.join('\n');
}
function ringkasanMinggu_() {
  const A = akses_(), T = hr_('Updates'); let n = 0;
  Object.keys(A).filter(e => A[e].aktif && A[e].win === 'owner').forEach(e => {
    const me = {email: e, nama: A[e].nama, win: 'owner', owner: true, dr: true, cs: true};
    hrTambah_(T, {ID: Utilities.getUuid().slice(0, 8), Untuk: e, Ikon: '📊', Tajuk: 'Ringkasan minggu lepas', Teks: rmTeks_(me), Masa: kini_()}); n++;
  });
  return n;
}
/** Owner: tengok ringkasan minggu lepas sekarang. */
function ringkasanMingguSaya_(me, isnin) { perlu_(me.owner, 'Ringkasan'); return rmTeks_(me, isnin || ''); }

/**
 * PROSmile Pusat · 54_MkPlanner.gs (V45) · Tetapan tambahan Marketing Planner
 * Server Marketing tak terima kunci baru ("Tetapan tak dikenali"), jadi tetapan Planner yang baru disimpan di sini:
 *   PostStat  = {idPost: 'jadual'}          → peringkat Scheduled
 *   NotisCuti = {'2027-01-01': 'tutup'}     → keputusan notis cuti umum
 *   CutiUmum  = [['2027-01-01','Tahun Baru'], …]  → senarai cuti (owner boleh ubah)
 *   Import    = 'v1'                          → import sekali dari Metricool dah dibuat
 * Siapa boleh: owner, manager, dan staf yang ada akses Marketing.
 */
const MK_KUNCI = ['PostStat', 'NotisCuti', 'CutiUmum', 'Import'];
function mkTab_() {
  TAB.MkTetap = ['Kunci', 'Nilai', 'Masa'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  if (!b.getSheetByName('MkTetap')) { const s = b.insertSheet('MkTetap'); s.getRange(1, 1, 1, 3).setValues([TAB.MkTetap]).setFontWeight('bold'); s.setFrozenRows(1); }
}
const mkBoleh_ = me => { if (me.owner || me.win === 'manager') return true; const a = akses_()[me.email] || {}; return !!(a.mod && a.mod.marketing && a.mod.marketing.on && a.mod.marketing.role === 'Marketing'); };
function mkAmbil_(me) { perlu_(mkBoleh_(me), 'Marketing'); mkTab_(); const o = {}; rows_('MkTetap').forEach(r => { o[r.Kunci] = String(r.Nilai); }); return o; }
function mkSimpan_(me, k, v) {
  perlu_(mkBoleh_(me), 'Marketing'); if (MK_KUNCI.indexOf(k) < 0) throw new Error('Kunci tak dikenali');
  if (k === 'CutiUmum') perlu_(me.owner, 'Tarikh cuti');
  v = String(v || '').slice(0, 40000); mkTab_();
  kunci_(() => { const r = rows_('MkTetap').find(x => x.Kunci === k); if (r) set_('MkTetap', r._r, {Nilai: v, Masa: kini_()}); else add_('MkTetap', {Kunci: k, Nilai: v, Masa: kini_()}); });
  return mkAmbil_(me);
}

/**
 * PROSmile Pusat · 55_DrSet.gs (V46) · Setting Gaji Dr
 * Semua angka di sini boleh diubah owner dalam app: Accounting › Gaji Dr › ⚙ Setting.
 *   peta   = {'NAMA SALES PERSON KUMODENT': 'email Dr'}   → padankan Dr dari CSV
 *   rate   = {'email Dr': 30}                              → % commission
 *   basic  = 35                                            → RM sejam (Basic ikut jam kerja)
 *   fee    = {'Debit Card': 0.5, 'Credit Card': 1.1, …}    → % caj cara bayar
 *   panel  = {'PM CARE': [10, 0], 'ASP': [0, 8], …}        → [RM setiap pesakit, %]
 *   wallet = [['RV BRACES', 250, 100]]                     → SKU + harga → tolak RM (cash wallet braces)
 *   jenis  = ['Lab BDL', 'Lab luar', 'Ubat', 'Produk', 'X-ray', 'Esthetic', 'Lain-lain']   → pilihan deduction manual
 */
const DR_ASAL = {
  peta: {}, rate: {}, basic: 35,
  fee: {'Debit Card': 0.5, 'Credit Card': 1.1, 'ATOME': 6.48},
  panel: {'PM CARE': [10, 0], 'COMPUMED': [5, 0], 'EBEN PANEL': [1.5, 0], 'EMAS PANEL': [2, 0], 'MI CARE': [0, 0], 'ASP PANEL': [0, 8], 'HEALTHMETRICS': [0, 10], 'AIA PANEL': [0, 5], 'MEDNEFITS': [0, 15]},
  wallet: [['RV BRACES', 250, 100]],
  jenis: ['Lab BDL', 'Lab luar', 'Ubat', 'Produk', 'X-ray', 'Esthetic', 'Lain-lain', 'Tambahan (+)']
};
function drTab_() {
  if (TAB.DrJual) return;
  TAB.DrSet = ['Kunci', 'Nilai', 'Masa'];
  TAB.DrJual = ['ID', 'Tarikh', 'SO', 'Dr', 'Pesakit', 'Mode', 'Bayar', 'Produk', 'Item', 'Masa'];
  TAB.DrTolak = ['ID', 'SO', 'Tarikh', 'Dr', 'Jenis', 'Perkara', 'RM', 'Oleh', 'Masa'];
  TAB.DrHari = ['Kunci', 'Dr', 'Tarikh', 'Status', 'Jam', 'Hantar', 'Jawab', 'Dispute', 'Sebab', 'Putus', 'Oleh', 'Masa'];
  const b = buku_(idPusat_ = idPusat_ || PropertiesService.getScriptProperties().getProperty('SHEET'));
  ['DrSet', 'DrJual', 'DrTolak', 'DrHari'].forEach(n => { if (!b.getSheetByName(n)) { const s = b.insertSheet(n); s.getRange(1, 1, 1, TAB[n].length).setValues([TAB[n]]).setFontWeight('bold'); s.setFrozenRows(1); } });
}
let drS_ = null;
function drSet_() {
  if (drS_) return drS_; drTab_(); const o = JSON.parse(JSON.stringify(DR_ASAL));
  rows_('DrSet').forEach(r => { try { o[r.Kunci] = JSON.parse(String(r.Nilai)); } catch (e) {} });
  return drS_ = o;
}
const drUrus_ = me => me.owner || me.win === 'manager';
const drEmailOf_ = sp => drSet_().peta[String(sp || '').trim().toUpperCase()] || '';
function drSetting_(me) {
  perlu_(drUrus_(me), 'Gaji Dr'); const s = drSet_(), A = akses_();
  const dr = Object.keys(A).filter(e => A[e].win === 'dr' || A[e].win === 'owner').map(e => ({email: e, nama: A[e].nama}));
  return {set: s, dr: dr, boleh: !!me.owner};
}
function drSetSimpan_(me, k, v) {
  perlu_(me.owner, 'Setting Gaji Dr'); if (!(k in DR_ASAL)) throw new Error('Kunci tak dikenali');
  if (typeof v === 'string') v = JSON.parse(v);
  if (k === 'peta') { const o = {}; Object.keys(v || {}).forEach(x => { if (v[x]) o[String(x).trim().toUpperCase()] = String(v[x]).trim().toLowerCase(); }); v = o; }
  const t = JSON.stringify(v).slice(0, 40000); drTab_();
  kunci_(() => { const r = rows_('DrSet').find(x => x.Kunci === k); if (r) set_('DrSet', r._r, {Nilai: t, Masa: kini_()}); else add_('DrSet', {Kunci: k, Nilai: t, Masa: kini_()}); });
  drS_ = null; return drSetting_(me);
}

/**
 * PROSmile Pusat · 56_DrJual.gs (V46) · Upload CSV Kumodent → kira gaji Dr harian
 * Browser baca 2 CSV (Payment Detailed + Service Sales), buang IC & telefon, hantar baris ringkas:
 *   {t: tarikh, so: 'SO/1/…', sp: Sales Person, n: pesakit, m: mode, rm: dibayar, pr: produk, it: [[sku, servis, gross]]}
 * Kiraan (sama macam Excel daily sales):
 *   Nett payment = bayar − caj cara bayar (kad / Atome) − caj panel
 *   Nett sales   = nett payment − produk − cash wallet − deduction manual (lab, ubat…) + tambahan
 *   Commission   = nett sales × rate Dr;  Earning = mana lebih tinggi: commission atau basic (jam × RM)
 */
function drUpload_(me, L) {
  perlu_(drUrus_(me), 'Gaji Dr'); drTab_();
  if (!Array.isArray(L) || !L.length) throw new Error('Tiada bayaran dalam fail');
  const T = {}, ini = kini_().slice(0, 10), tiada = {};
  L.forEach(x => { const t = String(x.t || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Error('Tarikh tak betul'); if (t > ini) throw new Error('Ada tarikh yang belum sampai: ' + t); T[t] = 1; if (!drEmailOf_(x.sp)) tiada[String(x.sp).trim().toUpperCase()] = 1; });
  const hari = Object.keys(T).sort(); if (hari.length > 31) throw new Error('Fail ni lebih 31 hari. Export sebulan atau kurang.');
  let baru = 0;
  kunci_(() => {
    const H = rows_('DrHari'), kunci = hari.filter(t => H.some(h => h.Tarikh === t && /Approved|Closed/.test(h.Status)));
    if (kunci.length) throw new Error('Hari ' + kunci.join(', ') + ' dah Approved / Closed. Owner kena buka semula dulu.');
    const lama = rows_('DrJual').filter(r => T[r.Tarikh]); buang_rows_('DrJual', lama);
    L.forEach(x => { const sp = String(x.sp || '').trim().toUpperCase(); add_('DrJual', {ID: String(x.so) + '|' + x.t, Tarikh: x.t, SO: String(x.so || '').slice(0, 30), Dr: drEmailOf_(sp) || ('?' + sp), Pesakit: String(x.n || '').slice(0, 80), Mode: String(x.m || '').slice(0, 40), Bayar: r2_(num_(x.rm)), Produk: r2_(num_(x.pr)), Item: JSON.stringify((x.it || []).slice(0, 30).map(i => [String(i[0]).slice(0, 30), String(i[1]).slice(0, 60), r2_(num_(i[2]))])), Masa: kini_()}); baru++; });
    hari.forEach(t => { const dr = {}; L.filter(x => x.t === t).forEach(x => { dr[drEmailOf_(x.sp) || ('?' + String(x.sp).trim().toUpperCase())] = 1; });
      Object.keys(dr).forEach(d => { if (!H.some(h => h.Kunci === d + '|' + t)) add_('DrHari', {Kunci: d + '|' + t, Dr: d, Tarikh: t, Status: 'Calculating', Masa: kini_()}); }); });
  });
  return {baru: baru, hari: hari, tiada: Object.keys(tiada)};
}
function buang_rows_(n, L) { const s = tab_(n); L.map(x => x._r).sort((a, b) => b - a).forEach(r => s.deleteRow(r)); }

/** Kira satu baris bayaran → {so, n, it, m, rm, tolak: [[perkara, rm, jenis]], nett} */
function drKiraSO_(r, M) {
  const s = drSet_(), rm = num_(r.Bayaran !== undefined ? r.Bayaran : r.Bayar), m = String(r.Mode), tolak = [];
  const fee = Object.keys(s.fee).find(k => k.toUpperCase() === m.toUpperCase()); if (fee && s.fee[fee]) tolak.push(['Caj ' + fee + ' ' + s.fee[fee] + '%', -r2_(rm * s.fee[fee] / 100), 'bayar']);
  const pn = Object.keys(s.panel).find(k => k.toUpperCase() === m.toUpperCase()); if (pn) { const p = s.panel[pn]; const v = num_(p[0]) + rm * num_(p[1]) / 100; if (v) tolak.push(['Panel ' + pn, -r2_(v), 'bayar']); }
  let it = []; try { it = JSON.parse(r.Item || '[]'); } catch (e) {}
  it.forEach(i => { const w = s.wallet.find(x => String(x[0]).toUpperCase() === String(i[0]).toUpperCase() && num_(x[1]) === num_(i[2])); if (w) tolak.push(['Braces cash wallet', -num_(w[2]), 'bahan']); });
  if (num_(r.Produk)) tolak.push(['Produk', -num_(r.Produk), 'bahan']);
  (M || []).forEach(x => { const v = num_(x.RM); tolak.push([x.Jenis + (x.Perkara ? ': ' + x.Perkara : ''), /Tambahan/.test(x.Jenis) ? Math.abs(v) : -Math.abs(v), 'manual', x.ID]); });
  const nett = r2_(rm + tolak.reduce((a, x) => a + x[1], 0));
  return {so: r.SO, n: r.Pesakit, it: it.map(i => i[1].replace(/^\d+\.\s*/, '')).join(' + '), m: m, rm: rm, tolak: tolak, nett: nett};
}
/** Satu hari satu Dr: senarai pesakit + staging */
function drKiraHari_(dr, t) {
  const s = drSet_(), J = rows_('DrJual').filter(r => r.Dr === dr && r.Tarikh === t), M = rows_('DrTolak').filter(r => r.Dr === dr && r.Tarikh === t);
  const P = J.map(r => drKiraSO_(r, M.filter(x => x.SO === r.SO)));
  const jum = k => r2_(P.reduce((a, p) => a + p.tolak.filter(x => k(x)).reduce((b, x) => b + x[1], 0), 0));
  const sale = r2_(P.reduce((a, p) => a + p.rm, 0)), caj = jum(x => x[2] === 'bayar'), tolak = jum(x => x[2] !== 'bayar' && x[1] < 0), tambah = jum(x => x[2] !== 'bayar' && x[1] > 0);
  const h = rows_('DrHari').find(x => x.Kunci === dr + '|' + t) || {}, rate = num_(s.rate[dr]) || 0, jam = num_(h.Jam);
  const ns = r2_(sale + caj + tolak + tambah), kom = Math.round(Number((ns * rate).toFixed(6))) / 100, basic = r2_(jam * num_(s.basic));
  return {dr: dr, t: t, P: P, status: h.Status || 'Calculating', hantar: h.Hantar || '', dispute: h.Dispute ? String(h.Dispute).split(',') : [], sebab: h.Sebab || '', putus: h.Putus || '',
    K: {sale: sale, caj: caj, nettPay: r2_(sale + caj), tolak: tolak, tambah: tambah, ns: ns, rate: rate, kom: kom, jam: jam, basic: basic, earn: Math.max(kom, basic)}};
}

/**
 * PROSmile Pusat · 57_DrSemak.gs (V46) · Semak, hantar, approve / dispute gaji Dr
 * Aliran: Calculating (Ruby upload + isi deduction) → Hantar (Dr dapat noti, 48 jam) → Approved | Dispute → Closed (owner putus)
 * Dr tick setiap pesakit: yang tak ditick = dispute (sebab wajib). Lepas 48 jam tanpa jawapan → auto Approved.
 */
const DR_JAM_AUTO = 48;
function drAuto_() {   // auto-approve yang lepas 48 jam
  const now = Date.now();
  rows_('DrHari').filter(h => h.Status === 'Hantar' && h.Hantar && now - Date.parse(String(h.Hantar).replace(' ', 'T') + ':00+08:00') > DR_JAM_AUTO * 36e5)
    .forEach(h => set_('DrHari', h._r, {Status: 'Approved', Jawab: kini_(), Sebab: 'Auto · 48 jam tiada jawapan', Masa: kini_()}));
}
const drBolehLihat_ = (me, dr) => drUrus_(me) || me.email === dr;
function drBulan_(me, dr, bln) {
  drTab_(); if (!dr) dr = drUrus_(me) ? (rows_('DrHari').map(h => h.Dr).filter(e => !/^\?/.test(e)).sort()[0] || me.email) : me.email; perlu_(drBolehLihat_(me, dr), 'Gaji Dr');
  bln = /^\d{4}-\d{2}$/.test(String(bln)) ? bln : kini_().slice(0, 7); kunci_(drAuto_);
  const H = rows_('DrHari').filter(h => h.Dr === dr && String(h.Tarikh).slice(0, 7) === bln && (drUrus_(me) || h.Status !== 'Calculating'));
  const D = H.map(h => { const k = drKiraHari_(dr, h.Tarikh); return {t: h.Tarikh, status: h.Status, sale: k.K.sale, tolak: r2_(k.K.sale - k.K.ns), earn: k.K.earn, n: k.P.length}; }).sort((a, b) => b.t < a.t ? -1 : 1);
  const s = drSet_(), A = akses_(), senarai = drUrus_(me) ? Array.from(new Set(rows_('DrHari').map(h => h.Dr))).map(e => ({email: e, nama: /^\?/.test(e) ? '⚠ ' + e.slice(1) + ' (belum padan)' : (A[e] || {}).nama || e})) : [];
  return {dr: dr, nama: (A[dr] || {}).nama || dr, bln: bln, D: D, jum: {sale: r2_(D.reduce((a, x) => a + x.sale, 0)), tolak: r2_(D.reduce((a, x) => a + x.tolak, 0)), earn: r2_(D.reduce((a, x) => a + x.earn, 0))},
    drs: senarai, urus: drUrus_(me), owner: !!me.owner, jenis: s.jenis, tiadaPeta: Array.from(new Set(rows_('DrJual').filter(r => /^\?/.test(r.Dr)).map(r => r.Dr.slice(1))))};
}
function drHari_(me, dr, t) { drTab_(); perlu_(drBolehLihat_(me, dr), 'Gaji Dr'); const k = drKiraHari_(dr, t); if (!drUrus_(me) && k.status === 'Calculating') throw new Error('Hari ni belum dihantar oleh Ruby'); k.urus = drUrus_(me); k.jenis = drSet_().jenis; return k; }
const drH_ = (dr, t) => { const h = rows_('DrHari').find(x => x.Kunci === dr + '|' + t); if (!h) throw new Error('Hari tak dijumpai'); return h; };
function drTolakTambah_(me, dr, t, so, jenis, perkara, rm) {
  perlu_(drUrus_(me), 'Gaji Dr'); drTab_(); if (drSet_().jenis.indexOf(jenis) < 0) throw new Error('Pilih jenis'); const v = r2_(Math.abs(num_(rm))); if (!v) throw new Error('Masukkan amaun');
  kunci_(() => { const h = drH_(dr, t); if (!/Calculating|Dispute/.test(h.Status)) throw new Error('Hari ni dah ' + h.Status + '. Buka semula dulu.');
    add_('DrTolak', {ID: 'T' + Date.now(), SO: so, Tarikh: t, Dr: dr, Jenis: jenis, Perkara: String(perkara || '').slice(0, 80), RM: v, Oleh: me.nama, Masa: kini_()}); });
  return drHari_(me, dr, t);
}
function drTolakBuang_(me, dr, t, id) { perlu_(drUrus_(me), 'Gaji Dr'); kunci_(() => { const h = drH_(dr, t); if (!/Calculating|Dispute/.test(h.Status)) throw new Error('Hari ni dah ' + h.Status); const r = rows_('DrTolak').find(x => x.ID === id); if (r) buang_rows_('DrTolak', [r]); }); return drHari_(me, dr, t); }
function drJam_(me, dr, t, jam) { perlu_(drUrus_(me), 'Gaji Dr'); kunci_(() => { const h = drH_(dr, t); if (h.Status !== 'Calculating') throw new Error('Hari ni dah ' + h.Status); set_('DrHari', h._r, {Jam: r2_(Math.max(0, Math.min(16, num_(jam))))}); }); return drHari_(me, dr, t); }
function drHantar_(me, dr, t) {
  perlu_(drUrus_(me), 'Gaji Dr'); if (/^\?/.test(dr)) throw new Error('Dr ni belum dipadankan. Pergi ⚙ Setting › Padankan Dr dulu.');
  kunci_(() => { const h = drH_(dr, t); if (h.Status !== 'Calculating') throw new Error('Hari ni dah ' + h.Status); set_('DrHari', h._r, {Status: 'Hantar', Hantar: kini_(), Oleh: me.nama, Masa: kini_()}); });
  klKabar_([dr], '💰', 'Gaji harian untuk semakan', 'Sila semak ' + t + ' dalam Gaji saya dalam masa 48 jam. Tick pesakit yang betul.');
  return drHari_(me, dr, t);
}
function drJawab_(me, t, dispute, sebab) {
  const dr = me.email; drTab_(); dispute = (dispute || []).map(String).slice(0, 50);
  if (dispute.length && String(sebab || '').trim().length < 3) throw new Error('Tulis sebab dispute');
  kunci_(() => { drAuto_(); const h = drH_(dr, t); if (h.Status !== 'Hantar') throw new Error('Hari ni dah ' + h.Status);
    set_('DrHari', h._r, {Status: dispute.length ? 'Dispute' : 'Approved', Jawab: kini_(), Dispute: dispute.join(','), Sebab: String(sebab || '').slice(0, 300), Masa: kini_()}); });
  if (dispute.length) klKabar_(klOrang_(['owner', 'manager']).map(x => x.email), '⚠️', 'Dispute gaji Dr', me.nama + ' dispute ' + dispute.length + ' pesakit pada ' + t + ': ' + String(sebab).slice(0, 80));
  return drHari_(me, dr, t);
}
function drPutus_(me, dr, t, nota) {   // owner: selesai dispute (lepas betulkan deduction) → Closed
  perlu_(me.owner, 'Putus dispute'); kunci_(() => { const h = drH_(dr, t); if (!/Dispute|Approved/.test(h.Status)) throw new Error('Hari ni ' + h.Status); set_('DrHari', h._r, {Status: 'Closed', Putus: String(nota || 'OK').slice(0, 200) + ' · ' + me.nama, Masa: kini_()}); });
  klKabar_([dr], '✅', 'Gaji ' + t + ' selesai', String(nota || 'Owner dah sahkan.'));
  return drHari_(me, dr, t);
}
function drBuka_(me, dr, t) { perlu_(me.owner, 'Buka semula'); kunci_(() => { const h = drH_(dr, t); set_('DrHari', h._r, {Status: 'Calculating', Hantar: '', Jawab: '', Dispute: '', Sebab: '', Putus: '', Masa: kini_()}); }); return drHari_(me, dr, t); }

;return {doPost: doPost, setup: setup, binaPesakit: typeof binaPesakit === 'function' ? binaPesakit : () => 0};
};
const KTX = ['console', 'SpreadsheetApp', 'PropertiesService', 'CacheService', 'LockService', 'HtmlService', 'Utilities', 'UrlFetchApp', 'ScriptApp', 'DriveApp', 'ContentService'];
function jalan() { const c = ctxOf(); return KOD_PUSAT.apply(null, KTX.map(k => c[k])); }   // setiap panggilan = satu "execution" baru (macam Apps Script)
function pusat(body) {
  const r = JSON.parse(jalan().doPost({postData: {contents: JSON.stringify(body)}}).s);
  return r;
}
/* ---------- Data olok-olok ---------- */
const PERSONA = {owner: 'bos@x.com', manager: 'ruby@x.com', dr: 'yasrin@x.com', staf: 'ayu@x.com'};
function binaData(me) {
  const today = todayS(), dt = s => new Date(s + 'T00:00:00+08:00'), my = s => s.split('-').reverse().join('/');
  const kel = n => new Date(Date.now() + 288e5 - n * 864e5).toISOString().slice(0, 10);
  const D={
'LATIH_HR':{Staf:[['Email','Nama','Panggilan','Peranan','Bahagian','Shift','PIC','Lab','Tarikh mula','Status','Aktif'],['pc@x.com','PC','PC','PC','','','','','','','Ya'],['bos@x.com','Dr Asyraf','Dr','Owner','','','','Ya','','','Ya'],['ayu@x.com','Aina','Aina','Staf','Kaunter','A','','','','Probation','Ya'],['wani@x.com','Bella','Bella','Staf','Kaunter','A','Ya','','','Tetap','Ya'],['ruby@x.com','Mira','Mira','Staf','','','','','','Tetap','Ya'],['isma@x.com','Citra','Citra','Staf','Surgery','','','','','Tetap','Ya'],['sara@x.com','Dina','Dina','Staf','Lab','','','','','Tetap','Ya']],
 Config:[['Kunci','Nilai','Nota'],['SHIFT_A_KELUAR','18:45',''],['SHIFT_B_KELUAR','18:45','']],
 Hadir:[['Tarikh','Email','Nama','Masuk','Keluar','Lewat minit','Sebab','Bukti','Keputusan','Catatan Dr'],[dt(today),'ayu@x.com','Aina','09:41','',0,'','','',''],[today,'isma@x.com','Citra','10:07','',22,'','','','']],Cuti:[['ID','Email','Nama','Jenis','Mula','Tamat','Hari','Butiran','Bukti','Dimohon','Status','Catatan Dr'],['1','sara@x.com','Dina','AL',kel(1),kel(-1),2,'','','','Lulus','']],
 Updates:[['ID','Untuk','Ikon','Tajuk','Teks','Masa']],Kalendar:[['Tarikh','Jenis','Tajuk'],['2026-12-25','Cuti umum','Krismas'],['2027-01-01','Cuti umum','Tahun Baru']],Agihan:[['Tarikh','Email','Nama','Status','Duty','Seksyen','Rehat','Oleh'],[today,'wani@x.com','Bella','RD','','','',''],[today,'isma@x.com','Citra','Kerja','Sx1','A','','']],Mingguan:[['Hari','Email','Nama','Status','Duty','Seksyen','Rehat']]},
'LATIH_1':{Staff:[['email','name','role','active'],['bos@x.com','Dr Asyraf','Owner',true],['ayu@x.com','Aina','CS Staff','TRUE'],['wani@x.com','Bella','CS Staff',true]],FTA:[['id','name','phone','membership','apptOrig','interest'],['FT-1','AHMAD BIN ALI','0123456789','M1042',kel(20),'12. DENTURE x 1']],Config:[['key','value'],['closures','[{"date":"2026-12-25","label":"Krismas"}]']],Reminder:[['bref','date','name','phone','service','kStatus'],['B1',dt(kel(-1)),'(BB) M12 - SITI AMINAH BINTI HASSAN (A1-02)',198887777,'3. SCALING x 1','Confirmed']]},
'LATIH_2':{Staff:[['Email','Nama','Role','Aktif','Lokasi','TambahRak'],['bos@x.com','Dr Asyraf','Owner',true,'All',true],['ayu@x.com','Aina','Staff',true,'Kaunter',false],['isma@x.com','Citra','Staff',true,'Surgery',true]],Perms:[['Key','Nama','Staff'],['view','Lihat Inventory',true],['use','Guna (tolak stok)',true],['checkout','Checkout & bayaran',false]],Checkouts:[['ID','Tarikh','Kedai','BilKedai','Jumlah','Cara','Akaun','Sumber','Screenshot','Oleh','Statement','RefundRM','RefundStatus','RefundTarikh'],['C1',dt(kel(3)),'BJPlas, Pissardo Gallery',2,361.94,'Expenses','8065','','https://drive.google.com/x','Dr Asyraf','Belum reconcile','','',''],['C2',kel(2)+' 10:00','Medlus',1,88,'Claim','','Duit sendiri','https://drive.google.com/y','Dr Asyraf','','','','']]},
'LATIH_4':{Akses:[['Email','Peranan','Doktor','Aktif'],['bos@x.com','OWNER','',true]],Payslip:[['Bulan','Doktor','Nama penuh','Hari','Basic (RM)','Komisen (RM)','Pelarasan (RM)','Jumlah (RM)','PDF (Drive ID)','Ditutup oleh','Masa'],['11/2026','Dr Hana','X',3,0,0,0,1322,'','bos',dt(kel(1))],['11/2026','Dr Asyraf','X',3,0,0,0,5000,'','bos',dt(kel(1))]],Doktor:[['Nama penuh (Kumodent)','Nama paparan'],['NUR YASRIN BINTI CONTOH','Dr Hana'],['SYAZWAN CONTOH','Dr Syazwan']],Sales:[['Tarikh','Pesakit','Membership #','Rawatan','Doktor (Kumodent)'],[my(kel(7)),'AHMAD BIN ALI','M1042','12. DENTURE x 1','NUR YASRIN BINTI CONTOH'],[dt(kel(2)),'AHMAD FAIZAL BIN ROSLI','M0877','3. SCALING x 1','SYAZWAN CONTOH'],[my(kel(2)),'LIM WEI JIE','M1011','40. CROWN x 1','NUR YASRIN BINTI CONTOH']]},
'LATIH_3':{Staff:[['Email','Nama','Role','Aktif'],['bos@x.com','Dr Asyraf','Owner',true],['ayu@x.com','Aina','Marketing',true],['wani@x.com','Bella','Kaunter',true]]},
'LATIH_5':{Akses:[['Email','Peranan','Aktif'],['bos@x.com','OWNER',true],...Array.from({length:30},()=>['','',false])]},
PUSAT:{Sheet1:[]}};
  return D;
}
const tab = (ss, n) => ss.getSheetByName(n), obj = s => { const h = s.d[0] || []; return s.d.slice(1).map((r, i) => { const o = {_r: i + 2}; h.forEach((k, j) => o[k] = r[j] === undefined ? '' : r[j]); return o; }); };
const tambah = (s, o) => { if (!s.d.length) s.d.push(Object.keys(o)); const h = s.d[0]; Object.keys(o).forEach(k => { if (h.indexOf(k) < 0) h.push(k); }); s.d.push(h.map(k => k in o ? o[k] : '')); };
const ubah = (s, r, o) => { const h = s.d[0]; Object.keys(o).forEach(k => { let j = h.indexOf(k); if (j < 0) { h.push(k); j = h.length - 1; } s.d[r - 1][j] = o[k]; }); };
const HR = () => ST.B['LATIH_HR'];
const hrTab = (n, h) => tab(HR(), n) || (() => { const s = HR().insertSheet(n); s.d.push(h); return s; })();
const tk = v => v instanceof Date ? new Date(v.getTime() + 288e5).toISOString().slice(0, 10) : String(v || '').slice(0, 10);

function mula(me) {
  const w = ['owner', 'manager', 'dr', 'staf'].indexOf(me.win) >= 0 ? me.win : 'staf', email = PERSONA[w];
  const nama = String(me.nama || 'Saya').slice(0, 40);
  ST = {persona: email, me: {nama: nama, win: w, bahagian: me.bahagian || 'Kaunter', peranan: w === 'owner' ? 'Owner' : w === 'dr' ? 'Dr' : 'Staf'}, sid: '', sids: {}, extra: {tugas: [], dibaca: ''}, props: {}, cache: {}, fl: {}, B: {}};
  const D = binaData(me); Object.keys(D).forEach(k => ST.B[k] = new SS(k, D[k]));
  { const hd = tab(HR(), 'Hadir'); hd.d = hd.d.filter((r, i) => !i || r[1] !== email); }   // persona belum clock in: boleh berlatih
  // nama sebenar pengguna pada persona dia
  const st = tab(HR(), 'Staf'); st.d.forEach((r, i) => { if (i && r[0] === email) { r[1] = nama; r[2] = nama.replace(/^Dr\.? /, '').split(' ')[0]; if (w === 'staf') { r[4] = ST.me.bahagian; r[9] = 'Tetap'; } } });
  try { jalan().setup(); } catch (er) { if (!/Ada masalah dengan Sheet/.test(er.message)) throw er; try { jalan().binaPesakit(); } catch (e2) {} }   // Sheet modul lain (Quotation dll) tiada dalam latihan
  const L = e => { const r = pusat({action: 'login', idToken: e}); if (!r.ok) throw new Error('login latihan: ' + r.error); return r.data.sid; }, bos = L('bos@x.com');
  const Z = () => ({on: false, role: ''}), dr = (e, nm) => ({email: e, nama: nm, win: 'dr', bahagian: '', status: '', aktif: true, baru: true, mod: {cs: Z(), stock: Z(), marketing: Z(), cogs: Z(), bayaran: {on: true, role: 'DOKTOR', doktor: nm}}});
  const E0 = pusat({action: 'listEmployee', args: [], sid: bos}).data.emp, ru = E0.find(x => x.email === 'ruby@x.com'); ru.win = 'manager';
  pusat({action: 'saveEmployee', args: [[dr('yasrin@x.com', w === 'dr' ? nama : 'Dr Hana'), dr('syida@x.com', 'Dr Irfan'), ru]], sid: bos});
  // roster mingguan
  const M = tab(HR(), 'Mingguan'), H = M.d[0], row = o => H.map(h => o[h] === undefined ? '' : o[h]);
  const set = (e, nm, duty, masa, rd) => HARI.forEach(h => M.d.push(row({Hari: h, Email: e, Nama: nm, Status: rd.indexOf(h) >= 0 ? 'RD' : 'Kerja', Duty: duty, Masa: masa})));
  const nm = e => (st.d.find(r => r[0] === e) || [])[1] || e;
  set('ayu@x.com', nm('ayu@x.com'), 'Counter', '', ['Ahad']); set('wani@x.com', nm('wani@x.com'), 'Counter', '12.00-9.00', ['Isnin']); set('isma@x.com', nm('isma@x.com'), 'S1', '', ['Ahad']);
  set('sara@x.com', nm('sara@x.com'), 'Lab', '', ['Ahad', 'Jumaat']); set('ruby@x.com', nm('ruby@x.com'), 'Manager', '', ['Ahad', 'Sabtu']);
  set('yasrin@x.com', w === 'dr' ? nama : 'Dr Hana', 'S1', '9.45-6.45', ['Ahad']); set('syida@x.com', 'Dr Irfan', 'S2', '2.00-9.00', ['Ahad']);
  // contoh permohonan menunggu (untuk manager / owner berlatih lulus)
  const C = tab(HR(), 'Cuti'); tambah(C, {ID: 'L1', Email: 'wani@x.com', Nama: nm('wani@x.com'), Jenis: 'AL', Mula: kelD(-9), Tamat: kelD(-9), Hari: 1, Butiran: 'Kenduri', Bukti: '', Dimohon: todayS(), Status: 'Menunggu', 'Catatan Dr': ''});
  tambah(tab(HR(), 'Hadir'), {Tarikh: todayS(), Email: 'wani@x.com', Nama: nm('wani@x.com'), Masuk: '10:12', Keluar: '', 'Lewat minit': 27, Sebab: 'Jalan sesak', Bukti: '', Keputusan: 'Menunggu', 'Catatan Dr': ''});
  hrTab('Rosak', ['ID', 'Tarikh', 'Email', 'Nama', 'Perkara', 'Tahap', 'Gambar', 'Status', 'Nota']);
  tambah(tab(HR(), 'Rosak'), {ID: 'R1', Tarikh: todayS(), Email: 'isma@x.com', Nama: nm('isma@x.com'), Perkara: 'Lampu surgery 2 berkelip', Tahap: 'Sederhana', Gambar: '', Status: 'Baru', Nota: ''});
  hrTab('Todo', ['ID', 'Email', 'Tugasan', 'Dari', 'Tarikh akhir', 'Siap', 'Dibuat']); hrTab('Serah', ['ID', 'Tarikh', 'Email', 'Nama', 'Bahagian', 'Nota', 'Oleh', 'Selesai']);
  tambah(tab(HR(), 'Updates'), {ID: 'U0', Untuk: email, Ikon: '•', Tajuk: 'Selamat datang ke Mode latihan', Teks: 'Semua yang anda tekan di sini tak masuk sistem sebenar. Cuba apa sahaja.', Masa: todayS() + ' ' + hhmm()});
  ST.extra.tugas = w === 'staf' ? [{jenis: 'RESPONSIBILITY', tugasan: 'Buka shutter + pantry', siap: ''}, {jenis: 'CLEANING', tugasan: 'Waiting area', siap: ''}, {jenis: 'CLEANING', tugasan: 'Lap kaunter + mesin kad', siap: ''}] : [];
  try { const d = new Date(todayS() + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); pusat({action: 'rosterTerbit', args: [d.toISOString().slice(0, 10)], sid: bos}); } catch (e) {}   // minggu ni dah terbit; minggu depan draf (manager boleh berlatih terbit)
  ST.sid = L(email); ST.sids = {bos: bos};
  simpan(); return ST;
}
const kelD = n => new Date(Date.now() + 288e5 - n * 864e5).toISOString().slice(0, 10);

/* ---------- Modul "staf" (server HR) olok-olok ---------- */
function staf(a, x) {
  const e = ST.persona, me = ST.me, T = todayS(), Hd = tab(HR(), 'Hadir'), Cu = tab(HR(), 'Cuti');
  const hadir = () => obj(Hd).find(r => tk(r.Tarikh) === T && r.Email === e);
  const updates = () => obj(tab(HR(), 'Updates')).filter(r => r.Untuk === e || r.Untuk === 'Semua');
  const todo = () => obj(hrTab('Todo', [])).filter(r => r.Email === e).reverse().map(r => ({id: String(r.ID), t: String(r.Tugasan), dari: String(r.Dari || 'Saya'), due: tk(r['Tarikh akhir']), siap: !!r.Siap}));
  const cuti = () => {
    const L = obj(Cu).filter(r => r.Email === e), n = j => L.filter(r => r.Status === 'Lulus' && r.Jenis === j).reduce((s, r) => s + Number(r.Hari || 0), 0);
    const J = {AL: 'Annual', Unpaid: 'Unpaid', Ihsan: 'Ihsan', MC: 'MC', EL: 'EL'};
    return {today: T, q: {al: 12, mc: 14, start: '', tierNext: ''}, used: {al: n('AL'), el: n('EL'), mc: n('MC'), unpaid: n('Unpaid'), pend: L.filter(r => r.Status === 'Menunggu').length},
      list: L.reverse().map(r => ({id: String(r.ID), j: J[r.Jenis] || r.Jenis, mula: tk(r.Mula), tamat: tk(r.Tamat), hari: Number(r.Hari || 1), st: String(r.Status), b: String(r.Butiran || ''), nota: String(r['Catatan Dr'] || '')})),
      ihsan: ['Ibu bapa, pasangan atau anak', 'Adik-beradik, datuk atau nenek'], rl: []};
  };
  const hari = (m, t) => Math.max(1, Math.round((Date.parse(t) - Date.parse(m)) / 864e5) + 1);
  switch (a) {
    case 'getHome': {
      const h = hadir(), U = updates(), td = todo();
      return {date: T, hari: HARI[new Date(T + 'T00:00:00Z').getUTCDay()], me: {nama: me.nama, peranan: me.peranan, bahagian: me.bahagian, pic: false, lab: false},
        hadir: h ? {masuk: String(h.Masuk), lewat: Number(h['Lewat minit'] || 0), keluar: String(h.Keluar || ''), keputusan: String(h.Keputusan || '')} : null,
        tasks: ST.extra.tugas, duty: {status: 'Kerja', duty: me.bahagian || 'Kaunter', seksyen: 'A', rehat: '1.00pm'}, todo: {open: td.filter(z => !z.siap).length, dr: 0},
        serah: obj(hrTab('Serah', [])).filter(r => !r.Oleh).length, unread: U.filter(r => String(r.Masa) > ST.extra.dibaca).length, deadline: '10:00'};
    }
    case 'clockScan': {
      const h = hadir(), t = hhmm();
      if (!h) { const [hh, mm] = t.split(':').map(Number), late = Math.max(0, hh * 60 + mm - (9 * 60 + 45)); tambah(Hd, {Tarikh: T, Email: e, Nama: me.nama, Masuk: t, Keluar: '', 'Lewat minit': late, Sebab: '', Bukti: '', Keputusan: '', 'Catatan Dr': ''}); return {kind: 'in', time: t, late: late}; }
      if (!x[1]) return {kind: 'confirmOut', masuk: String(h.Masuk), keluar: String(h.Keluar || '')};
      ubah(Hd, h._r, {Keluar: t}); return {kind: 'out', time: t};
    }
    case 'submitLate': { const h = hadir(); if (h) ubah(Hd, h._r, {Sebab: String(x[0] || '') + (x[1] ? ' · ' + x[1] : ''), Keputusan: 'Menunggu'}); return true; }
    case 'tickTask': { const t = ST.extra.tugas.find(z => z.jenis === x[0] && !z.siap) || ST.extra.tugas.find(z => z.jenis === x[0]); if (t) t.siap = t.siap ? '' : hhmm(); return ST.extra.tugas; }
    case 'listTodo': return todo();
    case 'addTodo': tambah(tab(HR(), 'Todo'), {ID: 'T' + Date.now(), Email: e, Tugasan: String(x[0]).slice(0, 200), Dari: 'Saya', 'Tarikh akhir': x[1] || '', Siap: '', Dibuat: T + ' ' + hhmm()}); return todo();
    case 'toggleTodo': { const r = obj(tab(HR(), 'Todo')).find(z => String(z.ID) === String(x[0])); if (r) ubah(tab(HR(), 'Todo'), r._r, {Siap: r.Siap ? '' : T}); return todo(); }
    case 'listUpdates': { const U = updates().reverse().map(r => ({ikon: String(r.Ikon || '•'), t: String(r.Tajuk), d: String(r.Teks || ''), w: String(r.Masa), baru: String(r.Masa) > ST.extra.dibaca})); ST.extra.dibaca = T + ' ' + hhmm() + ':99'; return U; }
    case 'getCuti': return cuti();
    case 'mohonCuti': { const J = {Annual: 'AL', Unpaid: 'Unpaid', Ihsan: 'Ihsan'}; tambah(Cu, {ID: 'C' + Date.now(), Email: e, Nama: me.nama, Jenis: J[x[0]] || x[0], Mula: x[1], Tamat: x[2] || x[1], Hari: hari(x[1], x[2] || x[1]), Butiran: x[3] || '', Bukti: '', Dimohon: T, Status: 'Menunggu', 'Catatan Dr': ''}); return cuti(); }
    case 'hantarMC': tambah(Cu, {ID: 'C' + Date.now(), Email: e, Nama: me.nama, Jenis: 'MC', Mula: x[0], Tamat: x[1] || x[0], Hari: hari(x[0], x[1] || x[0]), Butiran: '', Bukti: '', Dimohon: T, Status: 'Menunggu', 'Catatan Dr': ''}); return cuti();
    case 'batalCuti': { const r = obj(Cu).find(z => String(z.ID) === String(x[0]) && z.Email === e); if (r) ubah(Cu, r._r, {Status: 'Batal'}); return cuti(); }
    case 'claimRL': return cuti();
    case 'listRosak': return obj(hrTab('Rosak', [])).filter(r => r.Email === e).reverse().map(r => ({t: String(r.Perkara), tarikh: tk(r.Tarikh), nota: String(r.Nota || ''), status: String(r.Status || 'Baru')}));
    case 'addRosak': tambah(tab(HR(), 'Rosak'), {ID: 'R' + Date.now(), Tarikh: T, Email: e, Nama: me.nama, Perkara: String(x[0]).slice(0, 300), Tahap: x[1] || '', Gambar: '', Status: 'Baru', Nota: ''}); return staf('listRosak', []);
    case 'listSerah': return {bahagian: me.bahagian || 'Kaunter', list: obj(hrTab('Serah', [])).reverse().map(r => ({id: String(r.ID), nota: String(r.Nota), dari: String(r.Nama), tarikh: tk(r.Tarikh), oleh: String(r.Oleh || '')}))};
    case 'addSerah': tambah(tab(HR(), 'Serah'), {ID: 'S' + Date.now(), Tarikh: T, Email: e, Nama: me.nama, Bahagian: me.bahagian, Nota: String(x[0]).slice(0, 300), Oleh: '', Selesai: ''}); return staf('listSerah', []);
    case 'doneSerah': { const s = tab(HR(), 'Serah'), r = obj(s).find(z => String(z.ID) === String(x[0])); if (r) ubah(s, r._r, {Oleh: r.Oleh ? '' : me.nama, Selesai: r.Oleh ? '' : T}); return staf('listSerah', []); }
    case 'getRoster': {
      const mon = new Date(T + 'T00:00:00Z'); mon.setUTCDate(mon.getUTCDate() - ((mon.getUTCDay() + 6) % 7));
      const Mg = obj(tab(HR(), 'Mingguan')), days = [];
      for (let i = 0; i < 7; i++) { const d = new Date(mon.getTime() + i * 864e5).toISOString().slice(0, 10), h = HARI[new Date(d + 'T00:00:00Z').getUTCDay()], R = Mg.filter(r => r.Hari === h);
        days.push({date: d, hari: h, kerja: R.filter(r => r.Status === 'Kerja').map(r => ({n: String(r.Nama), d: String(r.Duty), me: r.Email === e})), off: R.filter(r => r.Status !== 'Kerja').map(r => String(r.Nama)), ph: '', myOff: R.some(r => r.Email === e && r.Status !== 'Kerja')}); }
      return {mon: mon.toISOString().slice(0, 10), today: T, days: days, swaps: [], rl: 0};
    }
    case 'tukarOptions': return [];
    case 'mintaTukar': case 'balasTukar': return [];
    case 'getPlan': return {date: x[0] || T, rows: [], seksyen: [], staf: []};
    case 'savePlan': return {date: x[0] || T, rows: x[1] || [], seksyen: [], staf: []};
    case 'saveSeksyen': return x[0] || [];
    default: return [];
  }
}
/* ---------- Simulasi: rakan / manager bertindak ---------- */
function simulasiLulus() {
  const e = ST.persona, Cu = tab(HR(), 'Cuti'); let n = 0;
  obj(Cu).filter(r => r.Email === e && r.Status === 'Menunggu').forEach(r => { ubah(Cu, r._r, {Status: 'Lulus', 'Catatan Dr': 'Diluluskan (latihan)'}); n++; tambah(tab(HR(), 'Updates'), {ID: 'U' + Date.now() + n, Untuk: e, Ikon: '✓', Tajuk: (r.Jenis === 'MC' ? 'MC' : 'Cuti') + ' diluluskan', Teks: tk(r.Mula) + ' (latihan)', Masa: todayS() + ' ' + hhmm()}); });
  const Hd = tab(HR(), 'Hadir'); obj(Hd).filter(r => r.Email === e && r.Keputusan === 'Menunggu').forEach(r => { ubah(Hd, r._r, {Keputusan: 'Diterima'}); n++; });
  simpan(); return n;
}
/* ---------- API awam ---------- */
const TAK = {cs: 'CS Portal', stock: 'Stock', bayaran: 'Bayaran Dr', marketing: 'Marketing', cogs: 'COGS', quotation: 'Quotation', ortho: 'Ortho'};
G.LATIH = {
  aktif: () => { try { return localStorage.getItem('psLatih') === '1'; } catch (e) { return false; } },
  ada: () => !!muat(),
  me: () => (muat() || {}).me,
  mula(me) { mula(me); localStorage.setItem('psLatih', '1'); },
  keluar() { ST = null; localStorage.removeItem(KUNCI); localStorage.removeItem('psLatih'); },
  semula() { const m = (muat() || {}).me; if (m) this.mula(m); },
  simulasiLulus: () => (muat(), simulasiLulus()),
  call(mod, body) {
    if (!muat()) throw new Error('Mode latihan belum dimulakan');
    if (TAK[mod]) throw new Error(TAK[mod] + ' tak ada dalam mode latihan. Keluar latihan untuk guna.');
    if (body.action === 'lajuSimpan') return true;
    let out;
    if (mod === 'staf') out = {ok: true, data: staf(body.action, body.args || [])};
    else if (body.action === 'login') out = {ok: true, data: {sid: ST.sid}};
    else out = pusat(Object.assign({}, body, {sid: ST.sid}));
    simpan();
    if (!out.ok) throw new Error(out.error || 'Ralat');
    return JSON.parse(JSON.stringify(out.data, function (k, v) { const x = this[k]; return x instanceof Date ? x.toISOString() : v; }));
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
