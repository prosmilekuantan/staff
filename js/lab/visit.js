// Lab › Dr · Denture visit plan. Buka sendiri lepas submit kes denture, atau dari kad "Denture" di atas Submit / Status.
// Server: Pusat Lab Denture.gs (dentMuat …). Server lama tiada fungsi ni → DV.d kekal null dan semua ni tersembunyi.
const DV = {d: null, app: null, ke: null, p: null, buka: '', t: 0, st: ''};
const dvSvc = s => String(s || '').split(' · ')[0], dvHari = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10), dvN = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const dvR = v => 'RM' + (Number(v) || 0).toLocaleString('en-MY', {maximumFractionDigits: 2}), dvWajib = v => v && v.stage === 'Issue';
DV.boleh = () => LAB.win === 'dr' && !!(LAB.me && LAB.me.dr && !LAB.me.luar) && LabInv.ada();
DV.muat = async function (app) { DV.app = app || DV.app; if (!DV.boleh()) return; try { DV.d = await labApi('dentMuat'); } catch (e) { DV.d = null; } if (DV.app) DV.app.setState({});
  const p = DV.p && !DV.kotor && !document.querySelector('.lbL') && DV.d && DV.d.plan.find(x => x.id === DV.p.id); if (p && !/INPUT|SELECT/.test((document.activeElement || {}).tagName)) { DV.p = JSON.parse(JSON.stringify(p)); DV.lukis(); }
};
/** Segar sendiri: balik ke app, atau (page ujian) kaunter baru simpan bayaran. */
window.addEventListener('storage', e => { if (DV.app && labLatihOn() && e.key === 'psPusatLabDB') DV.muat(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && DV.app && !labLatihOn()) DV.muat(); });

/* ---------- kad dalam Submit / Status ---------- */
DV.kad = function (v) {
  const d = DV.d; if (!d || !DV.boleh()) return Object.assign(v, {dentOn: false});
  const P = d.plan.filter(p => p.saya && p.st === 'aktif'), T = {}; d.tiada.forEach(k => { const n = dvN(k.p) + k.i; (T[n] = T[n] || []).push(k); });
  const hari = [], h = dvHari(); P.forEach(p => p.visit.forEach((x, i) => { if (x.st === 'hantar' || (x.st === 'plan' && x.t && x.t <= h)) hari.push({n: p.p, d: 'Visit ' + (i + 1) + ' · ' + x.stage, tag: x.st === 'hantar' ? 'At counter' : x.t < h ? 'Since ' + labTk(x.t) : 'Today', bg: x.st === 'hantar' ? '#e0e7ff' : '#fff7e0', fg: x.st === 'hantar' ? '#3730a3' : '#7a3d0a', go: () => DV.papar(p.id, x.id)}); }));
  Object.assign(v, {dentOn: (v.isHantar || v.isStatus) && !!(hari.length || P.length || d.tiada.length), dentHari: hari, dentTiadaHari: !hari.length, dentSemua: 'All plans · ' + P.length, goDentSemua: DV.senarai,
    dentBelum: Object.keys(T).map(n => ({n: T[n][0].p, d: T[n].map(k => dvSvc(k.sum)).join(' + ') + ' · visit plan not filled', go: () => DV.baru(T[n][0].kod), tak: () => DV.takPerlu(T[n])}))});
};
DV.takPerlu = async function (K) { if (!await labTanya('No visit plan for ' + K[0].p + '?', 'Use this for a denture that does not need a plan. The lab will invoice it the normal way.', [], 'No plan needed')) return; try { for (const k of K) DV.d = await labApi('dentTakPerlu', k.kod); DV.app.setState({}); } catch (e) { DV.app.say(e.message); } };

/* ---------- lepas submit ---------- */
DV.lepasSubmit = async function (app, kodBaru) {
  await DV.muat(app); if (!DV.d) return; const k = DV.d.tiada.find(x => kodBaru.indexOf(x.kod) >= 0); if (!k) return;
  const ke = DV.ke; DV.ke = null; const L = DV.d.plan.filter(p => p.saya && p.st === 'aktif' && (dvN(p.p) === dvN(k.p) || (p.i === k.i && LabInv.sama(p.p, k.p) >= 1)));
  const masuk = async p => { try { DV.d = await labApi('dentSimpan', {id: p.id, kes: [k.kod]}); app.setState({}); const x = (DV.d.plan.find(y => y.id === p.id) || {visit: []}).visit.find(y => y.st === 'plan'); DV.papar(p.id, x && x.id); app.say(k.kod + ' added to ' + p.p + '\'s plan'); } catch (e) { app.say(e.message); } };
  const t = ke && L.find(p => p.id === ke); if (t) return masuk(t); if (!L.length) return DV.baru(k.kod);
  const d = labLapis('<h2>' + labE(k.p) + ' already has a visit plan</h2><p>' + labE(k.kod + ' · ' + k.sum) + '. Add it to that plan so the counter sees one patient, one price.</p><div class="lbB" style="flex-direction:column">' + L.map((p, i) => '<button class="g" data-i="' + i + '" style="flex:none">Add to ' + labE(p.p) + ' · ' + dvR(p.harga) + '</button>').join('') + '<button data-n style="flex:none">Start a new plan</button><button data-x style="flex:none">Later</button></div>');
  d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { d.tutup(); masuk(L[b.dataset.i]); }); d.querySelector('[data-n]').onclick = () => { d.tutup(); DV.baru(k.kod); }; d.querySelector('[data-x]').onclick = d.tutup;
};

/* ---------- buka plan ---------- */
DV.asal = n => { const S = ['1st impression', '2nd impression', 'Try-in']; return Array.from({length: n}, (_, i) => ({id: 'n' + Date.now().toString(36) + i, t: i ? '' : dvHari(), stage: n > 1 && i === n - 1 ? 'Issue' : S[i] || 'Review', item: [], st: 'plan'})); };
/** Plan baru: semua kes denture pesakit ni yang belum ada plan dibawa masuk sekali. */
DV.baru = function (kod) { const k = DV.d.tiada.find(x => x.kod === kod); if (!k) return; const K = DV.d.tiada.filter(x => dvN(x.p) === dvN(k.p) && x.i === k.i);
  DV.p = {id: '', p: k.p, i: k.i, harga: 0, st: 'aktif', dibayar: 0, baki: 0, item: K, visit: DV.asal(2), bayar: [], kes: K.map(x => x.kod)}; DV.buka = DV.p.visit[0].id; DV.st = ''; DV.lukis(); };
DV.papar = function (id, vid) { const p = DV.d.plan.find(x => x.id === id); if (!p) return; DV.p = JSON.parse(JSON.stringify(p)); DV.st = ''; const n = p.visit.find(v => v.st !== 'bayar'); DV.buka = vid || (n ? n.id : ''); DV.lukis(); };

/** Simpan sendiri 0.8 saat lepas ubah. Jawapan server tak menulis atas apa yang sedang diisi. */
DV.ubah = function () { DV.st = 'Saving…'; DV.tanda(); DV.kotor = true; clearTimeout(DV.t); DV.t = setTimeout(DV.simpan, 800); };
DV.simpan = function () {
  clearTimeout(DV.t); return DV.q = (DV.q || Promise.resolve()).then(async () => {
    const p = DV.p; if (!p || !DV.kotor) return true; DV.kotor = false;
    try {
      const d = await labApi('dentSimpan', {id: p.id, kes: p.kes || [], harga: Number(p.harga) || 0, visit: p.visit.map(v => ({id: v.id, t: v.t, stage: v.stage, item: v.item}))});
      const baru = !p.id; DV.d = d; p.id = d.id; p.kes = []; if (!DV.kotor) { DV.st = 'Saved ✓'; DV.tanda(); } DV.app.setState({}); if (baru && DV.p === p && document.activeElement.tagName !== 'INPUT') DV.lukis(); return true;
    } catch (e) { DV.kotor = true; DV.st = 'Not saved: ' + e.message; DV.tanda(); return false; }
  });
};
DV.tanda = () => { const s = document.getElementById('dvS'); if (s) { s.textContent = DV.st; s.style.color = /^Not/.test(DV.st) ? '#fca5a5' : '#d4af37'; } };
DV.tutup = async function () { if (DV.p && DV.kotor) { if (!await DV.simpan() && !confirm('Your last change is not saved. Close anyway?')) return; } DV.kotor = false; DV.p = null; const e = document.getElementById('dv'); if (e) e.remove(); };

/* ---------- kiraan (sama dengan server) ---------- */
DV.kos = v => v.st !== 'plan' ? v.kos : v.item.reduce((a, k) => a + ((DV.p.item.find(x => x.kod === k) || {}).rm || 0), 0);
DV.min = v => { if (v.st !== 'plan') return v.min; const b = Math.max(0, (Number(DV.p.harga) || 0) - DV.p.dibayar); return dvWajib(v) ? b : Math.min(b, DV.kos(v) + DV.d.set.tambah); };

/* ---------- paparan ---------- */
DV.rangka = function (tajuk, isi, st) {
  if (!document.getElementById('dvCss')) { const c = document.createElement('style'); c.id = 'dvCss'; c.textContent = '#dv{position:fixed;inset:0;z-index:800;background:#dcdcdc;font:14px/1.45 Inter,system-ui,sans-serif;color:#111}#dv *{box-sizing:border-box}#dv button,#dv input,#dv select{font-family:inherit;color:#111;cursor:pointer}.dv-k{max-width:560px;height:100%;margin:0 auto;background:#f4f4f4;display:flex;flex-direction:column}.dv-k>header{background:#111;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}#dv .dv-b{width:44px;height:44px;border:0;border-radius:12px;background:#2a2a2a;color:#fff;font-size:20px;flex:none}.dv-k small{display:block}.dv-k header small{font-size:11px;color:#d4af37;font-weight:800;letter-spacing:.08em}.dv-k h1{margin:0;font-size:19px;font-weight:900}.dv-k>main{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:12px}.dv-c{background:#fff;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:12px;border:2px solid #fff;flex:none}.dv-c.on{border-color:#d4af37}.dv-r{display:flex;justify-content:space-between;align-items:center;gap:10px}.dv-c b.n{font-size:16px;font-weight:900}.dv-c small{color:#555;font-size:12.5px}#dv .dv-in{min-height:44px;border:1px solid #bbb;border-radius:10px;padding:0 10px;font-size:16px;font-weight:700;background:#fff;width:100%}#dv .dv-n{width:44px;height:44px;border-radius:10px;border:1px solid #ccc;background:#fff;font-size:16px;font-weight:900}#dv .dv-n.on{background:#111;color:#fff}#dv .dv-v{border:0;background:none;padding:0;min-height:44px;text-align:left;display:flex;align-items:center;gap:10px;width:100%}.dv-o{width:30px;height:30px;border-radius:99px;background:#e5e5e5;color:#333;font-weight:900;display:flex;align-items:center;justify-content:center;flex:none}.dv-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.dv-g select,.dv-g input{font-size:14px!important;padding:0 6px!important}.dv-g label{font-size:12px;font-weight:800;color:#555;display:flex;flex-direction:column;gap:4px}#dv .dv-i{min-height:50px;border-radius:12px;border:2px solid #e2e2e2;background:#fff;padding:6px 12px;display:flex;align-items:center;gap:10px;text-align:left;width:100%}#dv .dv-i.on{border-color:#d4af37;background:#fff8e1}.dv-i>i{width:18px;font-style:normal;font-weight:900;color:#7a5b00}.dv-i>span{flex:1;min-width:0}.dv-m{background:#fff8e1;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.7}#dv .dv-d{min-height:50px;border:0;border-radius:12px;background:#111;color:#d4af37;font-size:15px;font-weight:900;width:100%}#dv .dv-u{min-height:44px;border:1px solid #ccc;border-radius:12px;background:#fff;font-weight:800;font-size:13.5px;width:100%}#dv .dv-l{border:0;background:none;color:#991b1b;font-weight:800;font-size:13px;min-height:44px}'; document.head.appendChild(c); }
  let e = document.getElementById('dv'); const y = e && e.querySelector('main') ? e.querySelector('main').scrollTop : 0; if (!e) { e = document.createElement('div'); e.id = 'dv'; document.body.appendChild(e); }
  e.innerHTML = '<div class="dv-k" role="dialog" aria-label="' + labE(tajuk) + '"><header><button class="dv-b" data-x aria-label="Back">‹</button><div style="flex:1;min-width:0"><small>BDL LAB · DR</small><h1>' + labE(tajuk) + '</h1></div><span id="dvS" role="status" style="font-size:12.5px;font-weight:800;max-width:50%;text-align:right">' + labE(st || '') + '</span></header><main>' + isi + '</main></div>';
  e.querySelector('main').scrollTop = y; e.querySelector('[data-x]').onclick = DV.tutup; return e;
};
DV.senarai = function () {
  DV.p = null; const L = DV.d.plan.filter(p => p.saya), K = p => { const j = p.visit.filter(v => v.st === 'bayar').length, n = p.visit.find(v => v.st !== 'bayar'); return '<button class="dv-c" data-p="' + p.id + '" style="text-align:left;gap:4px"><span class="dv-r"><b class="n">' + labE(p.p) + '</b><b>' + (p.st === 'aktif' ? 'Owes ' + dvR(p.baki) : p.st === 'siap' ? 'Finished' : 'Cancelled') + '</b></span><small>' + labE(j + ' of ' + p.visit.length + ' visits done' + (n && p.st === 'aktif' ? ' · next: ' + n.stage + (n.t ? ', ' + labTk(n.t) : '') : '')) + '</small></button>'; };
  const A = L.filter(p => p.st === 'aktif'), B = L.filter(p => p.st !== 'aktif'), e = DV.rangka('All visit plans', (A.map(K).join('') || '<div class="dv-c">No active plans.</div>') + (B.length ? '<b>Finished</b>' + B.map(K).join('') : ''));
  e.querySelectorAll('[data-p]').forEach(b => b.onclick = () => DV.papar(b.dataset.p));
};
DV.lukis = function () {
  const p = DV.p, h = dvHari(), S = DV.d.stage, batal = p.st === 'batal', dahHantar = p.visit.reduce((a, v, i) => v.st !== 'plan' ? i + 1 : a, 0), nama = k => { const x = p.item.find(y => y.kod === k); return x ? dvSvc(x.sum) : k; };
  const kad = (v, i) => {
    const on = DV.buka === v.id, siap = v.st !== 'plan', ini = !siap && v.t && v.t <= h, B = p.bayar.filter(b => b.v === v.id && !b.batal)[0], kos = DV.kos(v), min = DV.min(v), ada = p.item.filter(k => !k.guna && !p.visit.some(y => y !== v && y.item.indexOf(k.kod) >= 0));
    const st = {prod: 'In production', in: 'Lab has not accepted yet', qc: 'In quality check', out: 'Ready, not sent yet'}, tag = v.st === 'bayar' ? ['Paid', '#166534'] : siap ? ['At counter', '#3730a3'] : ini ? ['Today', '#7a5b00'] : ['Planned', '#555'];
    return '<section class="dv-c' + (ini ? ' on' : '') + '"><button class="dv-v" data-b="' + v.id + '" aria-expanded="' + on + '"><span class="dv-o"' + (siap ? ' style="background:#166534;color:#fff"' : ini ? ' style="background:#111;color:#fff"' : '') + '>' + (siap ? '✓' : i + 1) + '</span><span style="flex:1;min-width:0"><b style="font-size:15px;font-weight:900">' + labE(v.stage) + '</b><small>' + labE((v.t ? labTk(v.t) : 'No date yet') + ' · ' + (v.item.map(nama).join(' + ') || 'no lab work')) + '</small></span><b style="font-size:12.5px;color:' + tag[1] + '">' + tag[0] + '</b></button>' + (!on ? '' : !siap && !batal ?
      '<div class="dv-g"><label>Date<input class="dv-in" type="date" data-t="' + v.id + '" value="' + v.t + '"></label><label>Stage<select class="dv-in" data-s="' + v.id + '">' + S.map(x => '<option' + (x === v.stage ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label></div><b style="font-size:13px">Lab work used this visit</b>' +
      (ada.map(k => { const o = v.item.indexOf(k.kod) >= 0; return '<button class="dv-i' + (o ? ' on' : '') + '" data-k="' + v.id + '|' + k.kod + '" aria-pressed="' + o + '"><i>' + (o ? '✓' : '') + '</i><span><b>' + labE(k.sum) + '</b><small>' + labE(k.kod + ' · ' + (k.siap ? 'Ready since ' + labTk(k.siap) : st[k.st] || 'Ready')) + '</small></span><b>' + (k.rm ? dvR(k.rm) : 'No price') + '</b></button>'; }).join('') || '<small>No lab work left for this visit.</small>') +
      '<div class="dv-m"><div class="dv-r"><span>Lab invoice, dated ' + labE(v.t && v.t <= h ? labTk(v.t) : 'on the day you use it') + '</span><b>' + dvR(kos) + '</b></div><div class="dv-r"><span>' + (dvWajib(v) ? 'Counter collects the full balance' : 'Counter collects at least') + '</span><b>' + dvR(min) + '</b></div></div>' +
      '<button class="dv-d" data-d="' + v.id + '">Done, send to counter</button>' + (p.visit.length > 1 ? '<button class="dv-l" data-r="' + v.id + '">Remove this visit</button>' : '')
      : '<div class="dv-m" style="background:#f6f6f6"><div class="dv-r"><span>Lab used: ' + labE(v.item.map(nama).join(' + ') || 'none') + '</span><b>' + dvR(kos) + '</b></div><div class="dv-r"><span>Counter minimum</span><b>' + dvR(min) + '</b></div><div class="dv-r"><span>Paid by patient' + (B && B.sebab ? ' (' + labE(B.sebab) + ')' : '') + '</span><b' + (B && B.rm < B.min ? ' style="color:#991b1b"' : '') + '>' + (B ? dvR(B.rm) : 'Waiting') + '</b></div></div>' + (v.st === 'hantar' ? '<button class="dv-u" data-u="' + v.id + '">Undo</button>' : '')) + '</section>';
  };
  const e = DV.rangka('Visit plan', '<section class="dv-c"><div><b class="n">' + labE(p.p) + '</b><small>' + labE(p.item.map(k => k.kod + ' ' + dvSvc(k.sum)).join(' · ')) + '</small></div>' + (batal ? '<small>Cancelled: ' + labE(p.sebab) + '</small>' : '<label class="dv-r" style="font-weight:800">Patient price (RM)<input class="dv-in" id="dvH" inputmode="decimal" value="' + (Number(p.harga) || '') + '" placeholder="0" style="width:130px;text-align:right;font-size:17px;font-weight:900"></label>' + (p.dibayar ? '<div class="dv-r"><span>Paid ' + dvR(p.dibayar) + '</span><b>Owes ' + dvR(Math.max(0, p.harga - p.dibayar)) + '</b></div>' : '') +
    '<div class="dv-r"><span style="font-weight:800">How many visits?</span><span style="display:flex;gap:6px">' + [1, 2, 3, 4].map(n => '<button class="dv-n' + (p.visit.length === n ? ' on' : '') + '" data-n="' + n + '" aria-pressed="' + (p.visit.length === n) + '"' + (n < dahHantar ? ' disabled style="opacity:.35"' : '') + '>' + n + '</button>').join('') + '</span></div>') + '</section>' + p.visit.map(kad).join('') +
    (batal ? '' : '<div class="dv-g"><button class="dv-u" data-tambah>+ Add visit</button><button class="dv-u" data-lab>+ Submit lab work</button></div>' + (p.id ? (p.dibayar || p.visit.some(v => v.st === 'hantar') ? '' : '<button class="dv-l" data-batal>Cancel this plan</button>') : '<button class="dv-u" data-x2>Later</button>')), DV.st);
  const on = (s, f) => e.querySelectorAll(s).forEach(b => b.onclick = () => f(b)), V = id => p.visit.find(v => v.id === id), ub = () => { DV.ubah(); DV.lukis(); };
  on('[data-b]', b => { DV.buka = DV.buka === b.dataset.b ? '' : b.dataset.b; DV.lukis(); });
  on('[data-n]', b => { const n = Number(b.dataset.n), kini = p.visit.length; if (n === kini) return; if (n < kini) p.visit.splice(n); else while (p.visit.length < n) DV.tambah(); const a = p.visit[n - 1]; if (n > 1 && a.st === 'plan' && !p.visit.some(v => v.stage === 'Issue')) a.stage = 'Issue'; ub(); });
  on('[data-tambah]', () => { const v = DV.tambah(); DV.buka = v.id; ub(); }); on('[data-r]', b => { p.visit = p.visit.filter(v => v.id !== b.dataset.r); ub(); });
  on('[data-k]', b => { const [vid, kod] = b.dataset.k.split('|'), v = V(vid), i = v.item.indexOf(kod); if (i >= 0) v.item.splice(i, 1); else v.item.push(kod); ub(); });
  on('[data-d]', b => DV.hantar(V(b.dataset.d), b)); on('[data-u]', async b => { b.disabled = true; try { DV.d = await labApi('dentUndur', p.id, b.dataset.u); DV.app._muat(); DV.papar(p.id, b.dataset.u); } catch (x) { DV.app.say(x.message); DV.st = x.message; DV.lukis(); } });
  on('[data-x2]', DV.tutup); on('[data-lab]', DV.submitLagi); on('[data-batal]', async () => { const a = await labTanya('Cancel ' + p.p + '\'s plan?', 'Lab cases go back to "visit plan not filled".', [{k: 's', l: 'Reason', ph: 'e.g. patient changed their mind'}], 'Cancel the plan'); if (!a) return; try { DV.d = await labApi('dentBatal', p.id, a.s); DV.kotor = false; DV.app.setState({}); DV.tutup(); } catch (x) { DV.st = x.message; DV.tanda(); } });
  e.querySelectorAll('[data-t]').forEach(x => x.onchange = () => { V(x.dataset.t).t = x.value; ub(); }); e.querySelectorAll('[data-s]').forEach(x => x.onchange = () => { V(x.dataset.s).stage = x.value; ub(); });
  const H = e.querySelector('#dvH'); if (H) { H.oninput = () => { H.value = H.value.replace(/[^\d.]/g, ''); p.harga = Number(H.value) || 0; DV.ubah(); }; H.onchange = () => setTimeout(() => { if (DV.p) DV.lukis(); }, 0); }
};
/** Visit baru masuk sebelum Issue (kalau Issue belum dibuat). */
DV.tambah = function () { const L = DV.p.visit, z = L[L.length - 1], guna = L.map(v => v.stage), v = {id: 'n' + Date.now().toString(36) + L.length + Math.random().toString(36).slice(2, 5), t: '', stage: DV.d.stage.filter(s => s !== 'Issue' && s !== 'MMR').find(s => guna.indexOf(s) < 0) || 'Try-in', item: [], st: 'plan'}; if (z && z.stage === 'Issue' && z.st === 'plan') L.splice(L.length - 1, 0, v); else L.push(v); return v; };
DV.hantar = async function (v, b) {
  const p = DV.p, h = dvHari(); if (!(p.harga > 0)) { DV.st = 'Fill in the patient price first'; DV.tanda(); const H = document.getElementById('dvH'); H.focus(); H.style.border = '2px solid #b42318'; return; }
  const belum = v.item.map(k => p.item.find(x => x.kod === k)).filter(x => x && !x.siap && !/shipped|received/.test(x.st));
  if (belum.length && !await labTanya('Used already?', belum.map(x => dvSvc(x.sum)).join(' + ') + ' is not marked as sent by the lab yet. Continue only if you really used it on the patient.', [], 'Yes, I used it')) return;
  if (v.t > h && !await labTanya('Date changes to today', 'This visit was planned for ' + labTk(v.t) + '. Sending it now records it as today.', [], 'Send as today')) return;
  b.disabled = true; b.textContent = 'Sending…'; DV.kotor = true; const ur = p.visit.indexOf(v); if (!await DV.simpan()) return DV.lukis();
  try { DV.d = await labApi('dentHantar', p.id, v.id); const q = DV.d.plan.find(x => x.id === p.id), n = q.visit[ur]; DV.app._muat(); if (typeof psApi === 'function' && !labLatihOn()) psApi('pusat', 'chatHantar', [{bilik: 'cs', teks: 'Denture: ' + q.p + ' · ' + n.stage + ' siap dengan ' + q.dr + '. Kutip sekurang-kurangnya RM ' + n.min.toFixed(2) + '. Buka Denture untuk rekod.', todo: true}]).catch(() => {}); DV.papar(p.id, v.id); DV.st = 'Sent to counter ✓'; DV.tanda(); }
  catch (e) { DV.st = e.message; DV.lukis(); }
};
/** Submit kerja lab baru untuk pesakit yang sama: borang biasa, nama dah diisi, masuk plan yang sama. */
DV.submitLagi = async function () {
  const p = DV.p, a = DV.app; DV.kotor = DV.kotor || !p.id; if (!await DV.simpan()) return; const id = p.id; await DV.tutup(); DV.ke = id; const s = a.state, F = s.f;
  const dr = F.pN.trim() && F.step < 4 ? [{f: JSON.parse(JSON.stringify(F)), w: 'just now'}].concat(s.drafts.filter(d => d.f.pN !== F.pN)) : s.drafts;
  a.setState({tab: 'hantar', buka: '', drafts: dr, f: Object.assign(a.kosong(), {asal: 'prosmile', pN: p.p, pI: p.i, dept: 'Removable', step: 2, max: 2})}); a.say('Lab work for ' + p.p + '. It joins the same plan.');
};
