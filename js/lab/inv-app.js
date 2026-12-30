// App Lab (phone) · invois dalam window Lab staff dan Dr. Dipanggil oleh live.js selepas data siap.
const _labBtn = (n, go, g) => ({n, go, fl: '1', bg: g ? '#d4af37' : '#fff', fg: '#111', bd: g ? '0' : '1px solid #ccc'});
async function labInvBuka(app, no) { try { const d = await labApi('invSenarai'), v = d.list.find(x => x.no === no); if (v) LabInv.lihat(v); else app.say('Invoice not found'); } catch (e) { app.say(e.message); } }
async function labInvJana(app, k) { try { const r = await LabInv.jana(k); if (!r) return; await app._muat(); app.say(r.sedia ? 'Already issued as ' + r.inv.no : r.inv.no + ' issued · ' + labRM(r.inv.jum)); } catch (e) { app.say(e.message); } }
/** Lab staff: butang pada kad Case out + senarai PROSmile dalam Billing. */
function labInvStaf(app, v) {
  const K = app.state.kes || [], cari = kod => K.find(k => k.kod === kod), btn = k => k.inv ? _labBtn('✓ ' + k.inv.no, () => labInvBuka(app, k.inv.no)) : _labBtn('Issue invoice', () => labInvJana(app, k), k.st !== 'out');
  if (app.state.tab === 'out') (v.sek || []).forEach(g => (g.k || []).forEach(c => { const k = cari(c.kod); if (k && k.dal) c.b = (c.b || []).concat([btn(k)]); if (k && k.dal && k.st === 'out') { c.info = 'Internal: into the PROSmile box. The counter gets a message. Issue the invoice here so it is not forgotten.'; } }));
  if (app.state.tab !== 'bil') return;
  const kad = k => ({kod: k.kod, p: k.p, dr: k.dr + ' · ' + k.klinik, sum: k.dept + ' · ' + k.sum, tag: k.rm ? labRM(k.rm) : 'No price', tbg: '#f0f0f0', tfg: '#111', due: k.tHantar ? 'Sent ' + labTk(k.tHantar) : 'In the lab', dbg: k.tHantar ? '#fee2e2' : '#f2f2f2', dfg: k.tHantar ? '#991b1b' : '#444', info: '', ibg: '#f7f7f7', ifg: '#444', sgOn: false, sg: [], teamOn: false, team: [], chkOn: false, chk: [], optOn: false, optT: '', opt: [], inOn: false, inV: '', inSet: () => {}, inPh: '', b: [btn(k)]});
  const B = K.filter(k => k.dal && !k.inv && (k.st === 'shipped' || k.st === 'received'));
  v.sek = [{t: 'PROSmile cases without an invoice · ' + B.length, d: 'Sent to the clinic but not billed. Ruby can only deduct after the invoice is issued.', k: B.map(kad), kosong: !B.length}].concat(v.sek || []);
}
/** Dr: status dan butang invois dalam Lab fees. */
function labInvDr(app, v) {
  const K = (app.state.kes || []).filter(k => k.rm || k.inv || (k._c && k._c.inv)), inv = k => k.inv || (k._c || {}).inv;
  v.bil = K.map(k => { const i = inv(k), tl = i && i.tolak; return {kod: k.kod, p: k.p, sum: k.sum, rm: (Number(k.rm) || 0).toFixed(2), st: !i ? 'No invoice yet' : tl ? 'Deducted ' + labTk(tl) : 'Not deducted yet', c: tl ? '#166534' : i ? '#92400e' : '#555', inv: i ? i.no : '', go: () => labInvBuka(app, i.no)}; });
  const L = K.filter(k => !(inv(k) || {}).tolak); v.bilTajuk = 'LAB FEES · NOT DEDUCTED YET'; v.bilJum = L.reduce((a, k) => a + (Number(k.rm) || 0), 0).toFixed(2);
}
