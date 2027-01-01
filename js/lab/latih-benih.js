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
  X('L1020', 'Patient N', 'Dr Lim', 'Klinik Ceria', 'Removable', 'Night guard 2.0 mm · Upper', 'prod', 120, 3, {sg: 0});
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
