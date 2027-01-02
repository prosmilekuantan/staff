// Pusat Lab · Aligner › Planning: meja kerja planner di laptop. Kiri senarai kes, kanan borang → plan → simulation → STL → production.
const PLN = {
  hari: d => d ? Math.round((Date.parse(new Date(Date.now() + 288e5).toISOString().slice(0, 10)) - Date.parse(d)) / 864e5) : 0, q: Promise.resolve(), n: 0, komen: {},
  r1(k) { const n = Math.max(Number(k.plan.U) || 0, Number(k.plan.L) || 0), p = Number(PLB.d.set.alnPct); return k.aln ? k.aln.r1 : k.plan.ref || !p ? n : Math.min(n, Math.max(1, Math.floor(n * p / 100))); },
  /** Batch yang sedang disediakan: {b, dari, hingga, biji, boleh: boleh hantar sekarang} */
  bat(k) {
    const b = STL.batch(k), r1 = PLN.r1(k), lab = k.batch && b === k.batch, dari = lab ? Number(k.setDari) || 1 : (k.aln ? k.aln.dibuat : 0) + 1, hingga = lab ? Number(k.setHingga) || r1 : Math.min(r1, dari + Number(PLB.d.set.batch) - 1), j = x => Math.max(0, Math.min(Number(x) || 0, hingga) - dari + 1);
    if (b === 'dr') return {b: b, dr: true, dari: 1, hingga: r1, biji: Math.min(Number(k.plan.U) || 0, r1) + Math.min(Number(k.plan.L) || 0, r1), lab: false, ada: true, siap: k.plan.st === 'stl'};
    return {b: b, dari: dari, hingga: hingga, biji: j(k.plan.U) + j(k.plan.L), lab: lab, ada: hingga >= dari && !k.tamat};
  },
  /** Kumpulan dan label setiap kes: siapa perlu bergerak sekarang. */
  st(k) {
    const p = k.plan, M = ['#fee2e2', '#991b1b'], K = ['#fff7e0', '#7a3d0a'], B = ['#e0e7ff', '#3730a3'], S = ['#f0f0f0', '#333'];
    if (k.st === 'plan') return p.st === 'pay' ? (p.slip ? ['kau', 'Check the payment slip', M, 1] : ['tunggu', 'Waiting for the plan fee', S, 9]) : p.st === 'new' ? ['kau', p.ref ? 'Refinement, ready to plan' : 'New, ready to plan', M, 2] : p.st === 'doing' ? ['kau', p.rev ? 'Dr asked for changes' : 'Planning', p.rev ? M : K, p.rev ? 0 : 4] : p.st === 'review' ? ['tunggu', 'Dr is reviewing', B, 8] : ['kau', p.buat === 'dr' ? 'Approved. Send the STL to the Dr' : 'Approved. Upload STL, send batch 1', M, 3];
    if (p.st === 'stl') return k.tamat ? ['', '', S, 99] : ['lab', 'STL sent to the Dr', ['#dcfce7', '#166534'], 9];
    const z = PLN.bat(k); if (z.lab) return ['lab', 'Batch ' + k.batch + ' is in the lab', B, 7]; if (!z.ada) return ['', '', S, 99];
    return k.minta || (k.aln && k.aln.st === 'batch') ? ['kau', k.minta ? (k.minta.oleh || 'Dr') + ' asked for batch ' + z.b : 'Batch ' + z.b + ' is due', M, 3] : ['lab', 'Batch ' + z.b + ' not due yet', S, 8];
  },
  senarai: () => PLB.d.kes.filter(k => k.plan && (k.st === 'plan' || k.aligner || k.plan.st === 'stl')).map(k => ({k: k, s: PLN.st(k)})).filter(x => x.s[0]).sort((a, b) => a.s[3] - b.s[3] || String(a.k.plan.mula).localeCompare(String(b.k.plan.mula))),
  kes: kod => PLB.d.kes.find(k => k.kod === kod),
  /** Simpan medan tanpa lukis semula, supaya klik seterusnya tak hilang. */
  diam(kod, o) {
    const k = PLN.kes(kod); if (k.plan.st === 'new') o = Object.assign({st: 'doing'}, o); k.plan = Object.assign({}, k.plan, o); PLN.n++; const s = document.querySelector('[data-smp]'); if (s) s.textContent = 'Saving…';
    PLN.q = PLN.q.then(async () => { try { const d = await labApi('labSimpan', {kes: [PLN.kes(kod)]}); if (!--PLN.n) PLB.letak(d); const t = document.querySelector('[data-smp]'); if (t && !PLN.n) t.textContent = '✓ Saved'; } catch (e) { PLN.n--; PLB.say('Not saved: ' + e.message); } }); return PLN.q;
  },
  async tukar(kod, o, kata) { await PLN.q; const k = PLN.kes(kod); return PLB.simpan(k, {plan: Object.assign({}, k.plan, o)}, kata); },
  /** Video atau PDF lain dalam plan. */
  async lihat(k, f) { try { PLB.say('Opening ' + f.nama + '…'); const b = await (await fetch(await labApi('labFailAmbil', k.kod, f.id))).blob(), u = URL.createObjectURL(b), d = labLapis('<h2>' + labE(f.nama) + '</h2>' + (/pdf/.test(f.jenis) ? '<iframe title="PDF" style="width:100%;height:70vh;border:0"></iframe>' : '<video controls style="width:100%"></video>') + '<div class="lbB"><button data-x>Close</button></div>', () => URL.revokeObjectURL(u)); d.querySelector('.lbK').style.maxWidth = '900px'; d.querySelector('iframe,video').src = u; d.querySelector('[data-x]').onclick = d.tutup; } catch (e) { PLB.say(e.message); } }
};
/** Report IPR ArchForm → isi plan dan buka jadual visit. */
PLN.r1n = function (k, n) { return PLN.r1(Object.assign({}, k, {aln: k.aln && k.aln.n === n ? k.aln : null, plan: Object.assign({}, k.plan, {U: n, L: n})})); };
PLN.report = async function (kod, f) {
  PLB.say('Reading ' + f.name + '…'); let R; try { R = await IPR.baca(f); } catch (e) { return PLB.say(e.message); } const k = PLN.kes(kod), N = Math.max(R.U, R.L) || Math.max(Number(k.plan.U) || 0, Number(k.plan.L) || 0); if (!N) return PLB.say('The report has no number of aligners. Fill in Upper and Lower first');
  const kata = s => s.toUpperCase().split(/[^A-Z]+/).filter(x => x.length > 2 && ['BIN', 'BINTI', 'NUR', 'MUHAMMAD', 'MOHD', 'MUHAMAD', 'SITI'].indexOf(x) < 0), A = kata(R.nama), lain = A.length && !kata(k.p).some(x => A.indexOf(x) >= 0);
  const nota = [lain ? 'This report is for ' + R.nama + '. The case is ' + k.p + '. Check that it is the right file.' : '', R.ragu.length ? 'Check these contacts against the PDF: ' + R.ragu.join(', ') + '.' : '', R.att.length ? '' : 'The report shows no attachments. Type them in the plan if there are any.'].filter(Boolean).join(' ');
  PLN.bukaIpr(k, {n: PLN.r1n(k, N), N: N, m: 3, x: Number(PLB.d.set.alnAmbil) || 6, c: R.c, h: R.h}, nota, Object.assign({U: String(R.U || ''), L: String(R.L || '')}, R.att.length ? {att: R.att.join(', ')} : {}));
};
PLN.ipr = function (kod, owner) {
  const k = PLN.kes(kod), P = k.plan.iprP, N = Math.max(Number(k.plan.U) || 0, Number(k.plan.L) || 0) || P.N; if (!owner) return IPR.buka(k, {simpan: async () => { throw new Error('Only the planner or the doctor can change this'); }});
  if (N !== P.N) return PLN.bukaIpr(k, Object.assign({}, P, {n: PLN.r1n(k, N), N: N}), 'The number of aligners changed, so the visits were worked out again.', {}); PLN.bukaIpr(k, null, '', {});
};
PLN.bukaIpr = (k, baru, nota, isi) => IPR.buka(k, {planner: true, baru: baru, nota: nota, att: isi.att, U: isi.U, L: isi.L, simpan: async (P, D) => {
  await PLN.q; const z = Object.assign({}, P, {t: Date.now(), v: D.v, p: D.p}), o = Object.assign({}, isi, {iprP: z, ipr: IPR.teks(z)}); if (PLN.kes(k.kod).plan.st === 'new') o.st = 'doing'; await PLN.tukar(k.kod, o, 'IPR visits saved'); if ((PLN.kes(k.kod).plan.iprP || {}).t !== z.t) throw new Error('Not saved. Try again');
}});
PLB.V.plan = function (I) {
  const A = PLN.senarai(), N = g => A.filter(x => x.s[0] === g).length, owner = PLB.d.me.owner; PLB.pil.plan = PLB.pil.plan || 'kau'; const L = A.filter(x => x.s[0] === PLB.pil.plan), x = L.find(y => y.k.kod === PLB.pilih) || L[0];
  I.innerHTML = PLB.pills('plan', [['kau', (owner ? 'Your turn · ' : 'Planner\'s turn · ') + N('kau')], ['tunggu', 'Waiting for Dr · ' + N('tunggu')], ['lab', 'Sent · ' + N('lab')]]) +
    (x ? '<div class="pn"><div class="pl-l">' + L.map(y => '<button class="pl-i' + (y === x ? ' on' : '') + '" data-k="' + labE(y.k.kod) + '"><b>' + labE(y.k.p) + '</b><small>' + labE(y.k.kod + ' · ' + y.k.dr) + '</small><span class="li-p" style="display:inline-block;margin-top:6px;background:' + y.s[2][0] + ';color:' + y.s[2][1] + '">' + labE(y.s[1]) + '</span></button>').join('') + '</div><div class="pn-k">' + PLN.kad(x.k, owner) + '</div></div>' : '<div class="li-e"><b>Nothing here</b><br>' + ({kau: 'New aligner and refinement forms appear here.', tunggu: 'No plan is waiting for a doctor.', lab: 'No batch in production and no STL sent.'})[PLB.pil.plan] + '</div>');
  PLB.pilOn('plan'); PLB.on('[data-k]', b => { PLB.pilih = b.dataset.k; PLB.lukis(); }); if (x) PLN.pasang(x.k, owner);
};
PLN.kad = function (k, owner) {
  const p = k.plan, d = k.st === 'plan', buat = owner && d && (p.st === 'new' || p.st === 'doing'), sla = Number(PLB.d.set.sla) - PLN.hari(p.mula), sim = Object.keys(PLANV.fail(k)).length, lain = (p.fail || []).filter(f => f.jenis !== PLANV.JENIS), ro = buat ? '' : ' disabled';
  const kot = (n, t, isi) => '<section class="pl-c"><h3>' + (n ? '<i class="pn-n">' + n + '</i>' : '') + t + '</h3>' + isi + '</section>', fld = (f, l, ph, im) => '<label>' + l + '<input data-f="' + f + '" value="' + labE(p[f] || '') + '" placeholder="' + labE(ph || '') + '"' + (im ? ' inputmode="numeric"' : '') + ro + '></label>';
  let H = kot('', labE(k.kod + ' · ' + k.p), '<p>' + labE(k.dr + ' · ' + k.klinik) + (d && p.mula && ['new', 'doing'].indexOf(p.st) >= 0 ? ' · <b style="color:' + (sla < 1 ? '#991b1b' : '#333') + '">' + (sla < 0 ? -sla + ' day(s) late' : sla + ' day(s) left') + '</b>' : '') + (p.ref ? ' · Refinement of ' + labE(p.ref) : '') + '</p>' +
    (p.rev && p.st === 'doing' ? '<p class="pn-a"><b>Dr asked for changes:</b> ' + labE(p.komen) + '</p>' : '') +
    '<div class="pn-b">' + FOTO.borang(k).map(t => '<span>' + labE(t) + '</span>').join('') + '</div>' + ((p.foto || []).length ? '<div class="pl-x"><button class="pl-b" data-gb>Photos · ' + p.foto.length + '</button></div>' : ''));
  if (d && p.st === 'pay') return H + kot('', 'Plan fee RM ' + labE(p.fee), '<p>' + (p.slip ? 'The clinic uploaded a slip. Check that the money is in the bank.' : 'Planning starts after the clinic pays.') + (k.inv ? ' Invoice ' + labE(k.inv.no) + '.' : '') + '</p>' + (owner ? '<div class="pl-x">' + (k.inv ? '<button class="pl-b" data-inv>Open invoice' + (p.slip ? ' and slip' : '') + '</button>' : p.slip ? '<button class="pl-b" data-tolak>Reject slip</button>' : '') + '<button class="pl-b g" data-bayar>' + (p.slip ? 'Money is in, start planning' : 'Mark as paid') + '</button></div>' : ''));
  const z = PLN.bat(k); if (!(d && p.st !== 'approved') && (z.ada || z.lab)) H += PLN.kadStl(k, z, owner);   // plan dah lulus: STL paling atas
  const P = p.iprP, gi = typeof IPR !== 'undefined' && IPR.guna(k), N = Math.max(Number(p.U) || 0, Number(p.L) || 0);
  H += kot(buat ? 1 : '', 'Plan', (owner ? '<div class="pl-x" style="margin:0 0 6px"><label class="pl-b' + (P || !buat ? '' : ' g') + '" style="display:inline-flex;align-items:center;cursor:pointer">' + (P ? 'Upload a new IPR report' : 'Upload the IPR report (PDF)') + '<input type="file" accept="application/pdf,.pdf" data-ir hidden></label>' + (P ? '<button class="pl-b' + (buat ? '' : ' g') + '" data-iv>IPR visits</button>' : '') + '</div>' : P ? '<div class="pl-x"><button class="pl-b" data-iv>IPR visits</button></div>' : '') + (P ? '<p>' + gi.D.v.length + ' visits, ' + P.c.length + ' contacts' + (gi.dr ? ' · <b>changed by ' + labE(k.iprD.oleh) + '</b>' : '') + (N && N !== P.N ? '. <b style="color:#991b1b">The number of aligners changed. Open IPR visits and save again.</b>' : '') + '</p>' : buat ? '<p>The report fills in the aligners, IPR and attachments.</p>' : '') + '<div class="pn-f">' + fld('U', 'Upper aligners', '0', 1) + fld('L', 'Lower aligners', '0', 1) + fld('ipr', 'IPR', 'e.g. 0.2 mm 13/12 at aligner 4') + fld('att', 'Attachments', 'e.g. 13, 23, 34, 44') + '<label class="w">Note for Dr (optional)<input data-f="nota" value="' + labE(p.nota || '') + '"' + ro + '></label></div>' + (buat ? '<small data-smp style="color:#555">Saves by itself when you leave a box</small>' : ''));
  H += kot(buat ? 2 : '', 'Simulation', '<p>' + (sim ? sim + ' views saved' : 'Five screen recordings: Front, Right, Left, Upper, Lower') + '</p><div class="pl-x">' + (buat ? '<button class="pl-b' + (sim ? '' : ' g') + '" data-sim>' + (sim ? 'Change the recordings' : 'Upload the recordings') + '</button>' : '') + (sim ? '<button class="pl-b" data-pv>View</button>' : '') + '</div>' +
    lain.map((f, i) => '<div class="pn-r"><span>' + labE(f.nama) + '</span><button class="pl-b" data-lf="' + i + '">View</button></div>').join('') + (buat ? '<label class="pn-l">Or attach another video or a PDF<input type="file" accept="video/*,application/pdf" data-up hidden></label>' : ''));
  if (buat) return H + '<div class="pl-x"><button class="pl-b g pn-g" data-hd>Send to ' + labE(k.dr) + '</button></div>';
  if (d && p.st === 'review') return H + (owner ? kot('', 'Waiting for ' + labE(k.dr), '<p>Sent ' + PLN.hari(p.hantar) + ' day(s) ago. The doctor answers in BDL Dr. If they answered on WhatsApp, record it here.</p><div class="pn-f"><label class="w">What the Dr wants changed<input data-km value="' + labE(PLN.komen[k.kod] || '') + '"></label></div><div class="pl-x"><button class="pl-b" data-rev>Dr asked for changes</button><button class="pl-b g" data-lulus>Dr approved</button></div>') : '');
  return H;
};
PLN.kadStl = function (k, z, owner) {
  const luar = k.dal === false && k.st === 'plan' && owner ? '<div class="pl-x" role="group" aria-label="Who makes the aligners" style="margin:0 0 12px">' + [['', 'Lab makes the aligners'], ['dr', 'Dr makes them, send STL']].map(x => '<button class="pl-b' + ((k.plan.buat || '') === x[0] ? ' k' : '') + '" data-bt="' + x[0] + '" aria-pressed="' + ((k.plan.buat || '') === x[0]) + '">' + x[1] + '</button>').join('') + '</div>' : '';
  return STL.kad(k, z, owner, luar);
};
PLN.pasang = function (k, owner) {
  const kod = k.kod, S = s => document.querySelector('#plI ' + s), K = (s, f) => { const e = S(s); if (e) e.onclick = f; }, ini = () => PLN.kes(kod), hari = new Date(Date.now() + 288e5).toISOString().slice(0, 10), pilih = g => { PLB.pil.plan = g; PLB.pilih = kod; };
  document.querySelectorAll('#plI [data-f]').forEach(e => { e.onchange = () => PLN.diam(kod, {[e.dataset.f]: /^[UL]$/.test(e.dataset.f) ? e.value.replace(/\D/g, '') : e.value.trim()}); });
  K('[data-gb]', () => FOTO.galeri(ini())); K('[data-pv]', () => PLANV.buka(ini())); PLB.on('[data-lf]', b => PLN.lihat(k, (k.plan.fail || []).filter(f => f.jenis !== PLANV.JENIS)[+b.dataset.lf]));
  const ir = S('[data-ir]'); if (ir) ir.onchange = async () => { const f = ir.files[0]; ir.value = ''; if (f) PLN.report(kod, f); }; K('[data-iv]', () => PLN.ipr(kod, owner));
  K('[data-inv]', async () => { try { LI.d = await labApi('invSenarai'); LI.akar = document.createElement('div'); LI.bukaNo(k.inv.no); } catch (e) { PLB.say(e.message); } });
  PLB.on('[data-bt]', b => { if ((k.plan.buat || '') !== b.dataset.bt) PLN.tukar(kod, {buat: b.dataset.bt}); });
  K('[data-bayar]', async () => { if (k.inv) { try { await labApi('invBayar', k.inv.no, true); await PLB.muat(); PLB.say(k.inv.no + ' paid. Ready to plan'); } catch (e) { PLB.say(e.message); } return; } PLN.tukar(kod, {st: 'new', mula: hari, slip: true}, kod + ' is ready to plan'); }); K('[data-tolak]', () => PLN.tukar(kod, {slip: false}, 'Slip rejected'));
  K('[data-sim]', async () => { if (ini().plan.st === 'new') PLN.diam(kod, {}); await PLN.q; PLANV.sedia(ini(), {say: PLB.say, _terima: PLB.terima}); });
  const up = S('[data-up]'); if (up) up.onchange = async () => { const f = up.files[0]; if (!f) return; if (f.size > 20 * 1048576) return PLB.say('File is over 20 MB'); PLB.say('Uploading ' + f.name + '…'); try { if (ini().plan.st === 'new') PLN.diam(kod, {}); await PLN.q; PLB.terima(await labApi('labFailNaik', kod, f.name, f.type, labLatihOn() ? 'practice' : await STL.b64(f))); PLB.say('Uploaded ' + f.name); } catch (e) { PLB.say(e.message); } };
  K('[data-hd]', async () => { await PLN.q; const p = ini().plan, kr = PLANV.kurang(ini()); if (!Number(p.U) && !Number(p.L)) return PLB.say('Enter the number of aligners'); if (!(p.fail || []).length && !p.link) return PLB.say('Upload the simulation first'); if (Object.keys(PLANV.fail(ini())).length && kr.length) return PLB.say('Simulation is missing: ' + kr.join(', ')); PLN.tukar(kod, {st: 'review', hantar: hari}, 'Plan sent to ' + k.dr); });
  const km = S('[data-km]'); if (km) km.oninput = () => { PLN.komen[kod] = km.value; }; K('[data-lulus]', () => { pilih('kau'); PLN.tukar(kod, {st: 'approved'}, kod + ' approved'); });
  K('[data-rev]', () => { const c = (PLN.komen[kod] || '').trim(); if (!c) return PLB.say('Write what the Dr wants changed'); delete PLN.komen[kod]; pilih('kau'); PLN.tukar(kod, {st: 'doing', rev: (k.plan.rev || 0) + 1, komen: c}, kod + ' is back in planning'); });
  const lukis = () => { if (PLB.menu === 'plan' && !document.querySelector('.lbL') && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).type === 'file' ? '' : (document.activeElement || {}).tagName)) PLB.lukis(); };
  STL.pasang(kod, lukis);
  K('[data-hb]', async () => { const z = PLN.bat(ini()), n = ((ini().stl || {})[z.b] || []).length; if (Object.keys(STL.kerja[kod] || {}).length && !confirm('Some files did not upload. Send anyway?')) return; if (z.dr && !n) return PLB.say('Upload the STL files first'); if (!n && !confirm('No STL uploaded for batch ' + z.b + '. Send anyway?')) return; S('[data-hb]').disabled = true; try { const d = await labApi(z.dr ? 'stlHantar' : 'alnHantar', kod); PLB.terima(d); PLB.say(d.nota); } catch (e) { PLB.say(e.message); PLB.lukis(); } });
};
