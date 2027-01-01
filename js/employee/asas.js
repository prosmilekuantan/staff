// Employee (Owner sahaja): satu suis untuk semua modul. Ubah dulu → semak → Simpan. Server tulis terus ke tab akses setiap modul.
const EM = {asal: {}, emp: {}, susun: [], meta: null, buka: '', mod: '', tab: 'A', tapis: 'Semua', q: '', baru: 0};
const MD = [
  {k: 'cs', n: 'CS Portal', s: 'Leads, No Show, reminder, arahan Dr', r: {'CS Staff': ['Staf CS', ['Daily Dashboard, Leads, FTA, Reminder', 'Ambil & rekod arahan Dr, Log patient']], 'Manager': ['Manager', ['Semua yang staf CS boleh buat', 'Queue manager: tutup / teruskan lead', 'Settings: template, source, rawatan']]}},
  {k: 'stock', n: 'Stock', s: 'Inventori & pembelian'},
  {k: 'bayaran', n: 'Gaji Dr', s: 'CSV, semakan, payslip', r: {'KAUNTER': ['Kaunter', ['Upload CSV Kumodent', 'Betulkan sesi & lab fee']], 'MANAGER': ['Manager', ['Semua yang kaunter boleh buat', 'Selesaikan dispute Dr']], 'DOKTOR': ['Doktor', ['Semak, approve atau dispute gaji sendiri', 'Statement & payslip sendiri']]}},
  {k: 'marketing', n: 'Marketing', s: 'Live & review, prestasi, planner', r: {'Kaunter': ['Lapor sahaja', ['Lapor live dan claim Google review']], 'Marketing': ['Marketing', ['Lapor live dan claim Google review', 'Prestasi, Planner, Archive']], 'Manager': ['Manager', ['Sahkan claim live & review', 'Tengok prestasi']]}},
  {k: 'cogs', n: 'COGS', s: 'Kos, margin, harga', r: {'MANAGER': ['Manager', ['Tengok kos & margin (gaji staf tersembunyi)', 'Cadang harga bahan, tunggu owner lulus']]}},
  {k: 'quotation', n: 'Quotation', s: 'Sebut harga pesakit', r: {'Staf': ['Staf CS', ['CS › Quotation: hantar kepada pesakit, follow up, rekod jawapan']], 'Doktor': ['Doktor', ['Buat sebut harga dan PDF', 'Tengok senarai semua sebut harga']]}},
  {k: 'ortho', n: 'Ortho', s: 'Braces & aligner', r: {'Doktor': ['Doktor', ['Daftar pesakit braces / aligner', 'Rekod lawatan, ubah butiran, tanda selesai']], 'CS': ['CS', ['Tengok senarai, WhatsApp pesakit', 'Rekod follow up: Respon / Tiada respon']], 'Manager': ['Manager', ['Semua yang CS boleh buat', 'Terminate pesakit']]}},
  {k: 'ledger', n: 'Ledger', s: 'Tutup Hari, panel, bil', r: {'Kaunter': ['Kaunter', ['Tutup Hari: report Kumodent, bukti QR, resit CDM', 'Upload advice bila panel bayar']], 'Manager': ['Manager', ['Semua yang kaunter boleh buat', 'Bil dan duit keluar, buka semula Tutup Hari', 'Tak nampak untung, gaji atau bank statement']]}}
];
const WIN = {owner: ['Owner', 'o'], manager: ['Manager', 'm'], dr: ['Dr', 'd'], staf: ['Staf', 's'], pc: ['Laptop kaunter', 's']};
const klon = x => JSON.parse(JSON.stringify(x));
const kunci = e => e.win === 'owner' || e.win === 'pc';
const modOf = k => MD.find(m => m.k === k);

LAJU.segar = (m, a, d) => { if (a === 'listEmployee' && !beza().length && EM.buka !== '+') emTerima(d); };
async function emMula() {
  try { emTerima(await psApi('pusat', 'listEmployee', [])); } catch (e) { page('<div class="view"><div class="empty">' + esc(e.message) + '</div></div>'); }
  window.addEventListener('hashchange', () => { const p = laluan()[0]; if (p !== EM.buka) { EM.buka = EM.emp[p] ? p : ''; EM.mod = ''; EM.tab = 'A'; emLukis(); } });
  window.addEventListener('beforeunload', e => { if (beza().length) e.preventDefault(); });
}
function emTerima(r) {
  ['quotation', 'ledger', 'ortho'].forEach(k => { if (!r.peranan[k]) { const i = MD.findIndex(m => m.k === k); if (i >= 0) MD.splice(i, 1); } });   // Apps Script Pusat belum dikemas kini
  EM.meta = r; EM.asal = {}; r.emp.filter(e => e.win !== 'pc').forEach(e => { EM.asal[e.email] = e; });
  const u = {owner: 0, manager: 1, staf: 2, dr: 3};
  EM.susun = Object.keys(EM.asal).sort((a, b) => u[EM.asal[a].win] - u[EM.asal[b].win] || EM.asal[a].nama.localeCompare(EM.asal[b].nama));
  EM.emp = klon(EM.asal); if (!EM.emp[EM.buka]) EM.buka = EM.emp[laluan()[0]] ? laluan()[0] : ''; emLukis();
}

// ---------- Ubah (draf sahaja sampai Simpan) ----------
/** Peranan biasa bila satu modul dibuka, ikut window dan bahagian orang tu. */
function biasa(e, k) {
  const m = e.win === 'manager';
  if (k === 'cs') return {role: m ? 'Manager' : 'CS Staff'};
  if (k === 'bayaran') return {role: e.win === 'dr' ? 'DOKTOR' : m ? 'MANAGER' : 'KAUNTER', doktor: e.win === 'dr' ? (EM.meta.doktor.find(d => d.toLowerCase() === e.nama.toLowerCase()) || '') : ''};
  if (k === 'quotation') return {role: e.win === 'dr' ? 'Doktor' : 'Staf'};
  if (k === 'ledger') return {role: m ? 'Manager' : 'Kaunter'};
  if (k === 'marketing') return {role: m ? 'Manager' : 'Kaunter'};
  if (k === 'stock') return {role: 'Staff', lokasi: m ? EM.meta.lokasi.slice() : EM.meta.lokasi.indexOf(e.bahagian) >= 0 ? [e.bahagian] : ['Surgery'], rak: false};
  return {role: 'MANAGER'};
}
function suis(id, k) {
  const e = EM.emp[id], a = e.mod[k], o = EM.asal[id] && EM.asal[id].mod[k];
  if (a.on) a.on = false;
  else if (o && o.on) e.mod[k] = klon(o);   // buka balik: ikut setting asal
  else Object.assign(a, biasa(e, k), {on: true});
  emLukis();
}
function tukarWin(id, w) {
  const e = EM.emp[id]; if (e.win === w) return; e.win = w; e.trf = w === 'manager';
  MD.forEach(m => { if (e.mod[m.k].on && m.k !== 'stock') Object.assign(e.mod[m.k], biasa(e, m.k)); });
  if (w !== 'manager') e.mod.cogs.on = false;
  if (w === 'dr') { e.mod.marketing.on = false; if (e.mod.ledger) e.mod.ledger.on = false; e.bahagian = ''; }
  emLukis();
}
/** Senarai perubahan dalam ayat: [{id, t}] */
function beza() {
  const o = [], y = b => b ? 'ON' : 'OFF';
  Object.keys(EM.emp).forEach(id => {
    const e = EM.emp[id], a = EM.asal[id], t = x => o.push({id: id, t: e.nama + ': ' + x});
    if (!a) return t('employee baru');
    if (a.win !== e.win) t('window ' + WIN[e.win][0]);
    if (e.win === 'manager' && a.trf !== e.trf && (a.win === 'manager' || !e.trf)) t('Transfer gaji ' + y(e.trf));
    if (a.aktif !== e.aktif) t('akaun ' + (e.aktif ? 'dibuka' : 'ditutup'));
    if (a.bahagian !== e.bahagian) t('bahagian ' + (e.bahagian || 'tiada'));
    if (a.status !== e.status) t('status ' + (e.status || 'kosong'));
    MD.forEach(m => {
      const p = a.mod[m.k], q = e.mod[m.k]; if (!p.on && !q.on) return;
      if (p.on !== q.on) t(m.n + ' ' + y(q.on));
      else if (p.role !== q.role) t(m.n + ' jadi ' + ((m.r || {})[q.role] || [q.role])[0]);
      else if (m.k === 'stock' && (String(p.lokasi) !== String(q.lokasi) || p.rak !== q.rak)) t('Stock ' + q.lokasi.join(', ') + (p.rak !== q.rak ? ' · tambah rak ' + y(q.rak) : ''));
      else if (m.k === 'bayaran' && p.doktor !== q.doktor) t('Gaji Dr untuk ' + q.doktor);
    });
  });
  return o;
}
/** Akses Lab ikut Employee: hantar senarai terbaru ke server Pusat Lab di belakang (owner sahaja). Kalau gagal, Pusat Lab salin sendiri bila owner buka. */
function emKeLab() {
  const s = Sess.get(); if (!APP_CONFIG.API.lab || !s || !s.sids.lab || (s.roles || {}).lab !== 'owner' || psLatihOn()) return;
  psApi('pusat', 'listEmployee', []).then(E => psApi('lab', 'labAksesSync', [E.emp.map(p => ({email: p.email, nama: p.nama, win: p.win, lab: /lab/i.test(p.bahagian || ''), aktif: p.aktif}))])).catch(() => {});
}
async function simpan() {
  Object.keys(EM.emp).forEach(id => { const b = EM.emp[id].mod.bayaran; if (b.on && b.role === 'DOKTOR' && !b.doktor) b.on = false; });   // tiada nama dalam senarai lama: jangan halang Simpan
  const ids = beza().map(x => x.id).filter((x, i, a) => a.indexOf(x) === i), l = ids.map(id => Object.assign(klon(EM.emp[id]), {baru: !EM.asal[id]}));
  for (const e of l) { if (e.mod.stock.on && !e.mod.stock.lokasi.length) return toast(e.nama + ': pilih sekurang-kurangnya satu seksyen Stock', true); if (e.mod.bayaran.on && e.mod.bayaran.role === 'DOKTOR' && !e.mod.bayaran.doktor) { EM.buka = e.email; EM.mod = 'bayaran'; EM.tab = 'A'; emLukis(); return toast(e.nama + ': pilih nama doktor dalam Gaji saya', true); } }
  try { emTerima(await api('saveEmployee', l)); emKeLab(); toast('Disimpan. Orang tu perlu log keluar dan login semula untuk nampak modul baru.'); } catch (e) {}
}
/** Tukar email login: terus disimpan (bukan draf), sebab ia mengubah semua Sheet sekali gus. */
async function tukarEmail(lama, baru) {
  const e = EM.emp[lama];
  if (beza().length) return toast('Simpan atau batal perubahan lain dulu', true);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(baru)) return toast('Email tak betul', true);
  if (baru === lama) return toast('Email masih sama', true);
  if (EM.emp[baru]) return toast('Email ni dah dipakai oleh ' + EM.emp[baru].nama, true);
  if (!confirm('Tukar email ' + e.nama + '?\n\nLama: ' + lama + '\nBaru: ' + baru + '\n\nEmail lama terus tak boleh login.')) return;
  try {
    const r = await api('tukarEmail', lama, baru); EM.buka = baru; history.replaceState(null, '', '#' + encodeURIComponent(baru)); emTerima(r);
    toast('Email ' + e.nama + ' dah ditukar. Minta dia login guna ' + baru);
  } catch (x) {}
}
function batal() { EM.emp = klon(EM.asal); if (!EM.emp[EM.buka]) { EM.buka = ''; history.replaceState(null, '', '#'); } emLukis(); }
