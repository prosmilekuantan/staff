// Pending (owner): kumpul semua yang tunggu keputusan + to-do, setiap satu ada tarikh. Skrin: js/staf/pending.js
// Server Pusat bagi cuti, MC, lewat, tukar off, rosak, advance, claim, OT dan to-do. Modul lain (CS, Stock, Gaji Dr, Live) dibaca dari data modul tu.
const PD = {srv: null, mod: {}, ralat: '', gagal: [], hari: ''};
const pdTkh = v => { const s = String(v || ''), a = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return a ? a[3] + '-' + a[2].padStart(2, '0') + '-' + a[1].padStart(2, '0') : (s.match(/^\d{4}-\d{2}-\d{2}/) || [''])[0]; };
/** Banyak rekod satu modul pada hari yang sama = satu baris: "3 request barang". */
function pdKumpul(k, sek, jenis, l, tkh, t, href) {
  const g = {}; l.forEach(x => { const d = pdTkh(tkh(x)) || LAJU.hari(); g[d] = (g[d] || 0) + 1; });
  PD.mod[k + sek] = Object.keys(g).map(d => ({id: k + sek + d, sek: sek, jenis: jenis, t: g[d] + ' ' + t, d: '', w: d, n: g[d], href: href}));
}
async function pdMuat(lukis) {
  const s = Sess.get().sids, gagal = [], hid = () => { PD.gagal = gagal; pdKira(); lukis(); };
  const ask = (m, nama, fn) => s[m] ? fn((a, ...g) => LAJU.ambil(m, a, g, 60000)).then(hid).catch(() => { gagal.push(nama); hid(); }) : 0;
  const a = (async () => { if (!s.pusat) { PD.ralat = 'Log keluar dan login semula sekali.'; return; } try { PD.srv = await psApi('pusat', 'pending', []); PD.ralat = ''; } catch (e) { PD.ralat = /Fungsi tiada/.test(e.message) ? 'Server Pusat belum dikemas kini. Paste fail Apps Script baru dan deploy New version.' : e.message; } })().then(hid);
  await Promise.all([a,
    ask('cs', 'CS', async f => { const d = await f('getState'), l = d.leads.concat(d.fta || []); PS.setRole('cs', d.me.role);
      pdKumpul('queue', 'Klinik', 'CS', l.filter(x => x.status === 'Engaging' && x.queue), x => x.updatedAt || x.updOn || x.next, 'lead tunggu keputusan', 'cs.html#queue');
      pdKumpul('fta', 'Klinik', 'CS', (d.fta || []).filter(x => x.status === 'Semak'), x => x.apptOrig, 'No Show belum disemak', 'cs.html#fta'); }),
    ask('stock', 'Stock', async f => { const b = await f('getBoot'), B = (b.data.buy || []).filter(x => x.Status === 'Pending'), lab = x => /lab/i.test(x.Lokasi || ((b.data.items || []).find(i => i.ID === x.ItemID) || {}).Lokasi || ''); PS.setStock(b);
      pdKumpul('stock', 'Lab', 'Stock', B.filter(lab), x => x.Tarikh, 'barang untuk dibeli', 'staf.html#beli'); pdKumpul('stock', 'Klinik', 'Stock', B.filter(x => !lab(x)), x => x.Tarikh, 'barang untuk dibeli', 'staf.html#beli'); }),
    ask('bayaran', 'Gaji Dr', async f => { const b = await f('getBoot'), m = await f('getBulan', b.bulanIni, ''); pdKumpul('dispute', 'Gaji', 'Gaji Dr', m.hari.filter(x => x.status === 'DISPUTE'), x => x.tarikh, 'dispute gaji Dr', 'bayaran.html#semak'); }),
    ask('marketing', 'Live & review', async f => { const b = await f('getBoot'), q = b.semak || {live: [], review: []}; PS.setRole('marketing', b.me.role); pdKumpul('live', 'Staf', 'Claim', q.live.concat(q.review), x => x.Mula || x.Tarikh || x.Dibuat, 'live / review tunggu disahkan', 'marketing.html#semak'); })]);
}
/** Semua item sekarang, tolak yang dah ditekan (masih dalam giliran simpan). */
function pdSemua() {
  const G = {}; GILIR.baca().filter(o => o.a === 'pendingPutus').forEach(o => { G[o.g[0]] = o.g; });
  const l = (PD.srv ? PD.srv.list : []).map(x => Object.assign({n: 1}, x)).filter(x => { const g = G[x.id]; if (g && x.k === 'rosak' && !g[1]) { x.urus = true; return true; } return !g; });
  const n = PS.noti || {}, h = LAJU.hari();
  if (n.baru) l.push({id: 'arahan', sek: 'Klinik', jenis: 'Arahan Dr', t: n.baru + ' arahan Dr belum diambil CS', d: n.first ? n.first.nama + ' · ' + n.first.dr : '', w: h, n: n.baru, href: 'arahan.html#masuk'});
  if (n.trfOn && n.trf) l.push({id: 'trf', sek: 'Gaji', jenis: 'Transfer', t: 'Transfer gaji staf', d: '', w: h, n: n.trf, href: 'gaji.html#transfer'});
  if (false && n.ldT) l.push({id: 'ledger', sek: 'Klinik', jenis: 'Ledger', t: n.ldT + ' perkara dalam Ledger', d: 'Hari belum ditutup, bil atau panel lewat', w: h, n: n.ldT, href: 'ledger.html#bulan'});
  return Object.keys(PD.mod).reduce((a, k) => a.concat(PD.mod[k]), l);
}
/** [{w, n, l}] ikut tarikh, paling lama di atas. */
// V74: To-do ada tempat sendiri. To-do yang lepas tarikh (tak siap) masuk Pending juga.
const pdLayak = (x, sek) => sek === 'todo' ? x.k === 'todo' : (!sek || x.sek === sek) && !(x.k === 'todo' && x.w >= LAJU.hari());
function pdTarikh(sek) { const g = {}; pdSemua().filter(x => pdLayak(x, sek)).forEach(x => { (g[x.w] = g[x.w] || []).push(x); }); return Object.keys(g).sort().map(w => ({w: w, l: g[w], n: g[w].reduce((a, x) => a + x.n, 0)})); }
const pdBil = (sek, nanti) => pdSemua().filter(x => pdLayak(x, sek) && (nanti || x.w <= LAJU.hari())).reduce((a, x) => a + x.n, 0);
function pdKira() { const n = String(pdBil()); if (localStorage.getItem('psPend') !== n) { localStorage.setItem('psPend', n); PS.draw(); } }
const PD_HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
function pdNama(w) {
  const d = Math.round((Date.parse(LAJU.hari()) - Date.parse(w)) / 864e5), p = w.split('-').map(Number), t = p[2] + ' ' + BULAN[p[1] - 1] + (w.slice(0, 4) === LAJU.hari().slice(0, 4) ? '' : ' ' + p[0]);
  return [d === 0 ? 'Hari ni' : d === 1 ? 'Semalam' : d === -1 ? 'Esok' : PD_HARI[new Date(w + 'T00:00:00Z').getUTCDay()] + ', ' + t, d === 0 || Math.abs(d) === 1 ? PD_HARI[new Date(w + 'T00:00:00Z').getUTCDay()] + ', ' + t : d > 0 ? d + ' hari lepas' : 'Lagi ' + -d + ' hari'];
}
