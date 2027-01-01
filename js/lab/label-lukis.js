// Label dan job ticket: design asal, isi dari kes, lukis dan print. Dikongsi Pusat Lab › Labels dan Print station.
// Design = {w, h, e: [{t: 'teks'|'garis'|'kotak'|'qr', x, y, w, h, s: saiz font, b: tebal, a: l|c|r, k: bingkai, m: baris, v: isi, c: ayat bawah QR, p: putus-putus}]} dalam mm.
const LBL = {d: null, draf: {}, lama: {}, jenis: 'zip', kat: 'aln', pil: 'print', sel: -1, contoh: 0, lokal: false, set: {}};
LBL.N = {zip: ['Ziplock label', 'One for each set'], box: ['Box label', 'One for each batch'], fix: ['Fixed prostho label', 'One for each case'], den: ['Denture label', 'One for each case'], ort: ['Retainer label', 'One for each case'], oth: ['Others label', 'Night guard, 3D model, replacement tray'], tix: ['Job ticket', 'Receipt paper. Prints by itself at the Print station']};
/** Kategori utama → design dalamnya. */
LBL.KAT = [['aln', 'Aligner', ['zip', 'box']], ['fix', 'Fixed prostho', ['fix']], ['den', 'Denture and removable', ['den']], ['ort', 'Retainer', ['ort']], ['oth', 'Others', ['oth']], ['tix', 'Job ticket', ['tix']]];
LBL.katKes = k => k.aligner ? 'aln' : k.dept === 'Others' || /^Replace tray/.test(k.sum || '') ? 'oth' : k.dept === 'Fixed' ? 'fix' : k.dept === 'Ortho' ? 'ort' : 'den';
LBL.ASAL = {
  zip: {w: 80, h: 60, e: [
    {t: 'teks', x: 3, y: 3, w: 40, s: 2.1, b: 1, a: 'l', m: 1, v: 'BOBBY DENTAL LAB'}, {t: 'teks', x: 47, y: 3, w: 30, s: 2.1, b: 1, a: 'r', m: 1, v: 'CLEAR ALIGNER'}, {t: 'garis', x: 3, y: 6.3, w: 74},
    {t: 'kotak', x: 3, y: 8.5, w: 30, h: 13}, {t: 'teks', x: 4.5, y: 15.5, w: 7, s: 2.6, b: 1, a: 'l', m: 1, v: 'SET'}, {t: 'teks', x: 11, y: 9.5, w: 12.5, s: 9.5, b: 1, a: 'c', m: 1, v: '{set}'}, {t: 'teks', x: 23.5, y: 15, w: 8.5, s: 3.5, b: 1, a: 'l', m: 1, v: '/{total}'},
    {t: 'teks', x: 34.5, y: 8.5, w: 17, s: 3, b: 1, a: 'c', k: 1, m: 1, v: '{upper}'}, {t: 'teks', x: 34.5, y: 15.8, w: 17, s: 3, b: 1, a: 'c', k: 1, m: 1, v: '{lower}'},
    {t: 'teks', x: 3, y: 23.5, w: 48.5, s: 4.4, b: 1, a: 'l', m: 2, v: '{patient}'}, {t: 'teks', x: 3, y: 34, w: 48.5, s: 2.9, b: 0, a: 'l', m: 1, v: '{dr}'}, {t: 'teks', x: 3, y: 37.8, w: 48.5, s: 2.9, b: 0, a: 'l', m: 1, v: '{clinic}'}, {t: 'teks', x: 3, y: 42.3, w: 27, s: 2.8, b: 1, a: 'c', k: 1, m: 1, v: '{type}'},
    {t: 'garis', x: 3, y: 49.5, w: 48.5}, {t: 'teks', x: 3, y: 50.5, w: 48.5, s: 2.4, b: 1, a: 'l', m: 2, v: 'Pakai 22 jam sehari\nTukar set ikut arahan doktor'},
    {t: 'qr', x: 54, y: 17, w: 23, v: 'https://dentalcentrekuantan.com/servis-kami-2/clear-aligner/', c: 'Scan untuk mula pakai & info lanjut'}]},
  box: {w: 70, h: 100, e: [
    {t: 'teks', x: 3, y: 3, w: 34, s: 2.1, b: 1, a: 'l', m: 1, v: 'BOBBY DENTAL LAB'}, {t: 'teks', x: 41, y: 3, w: 26, s: 2.1, b: 1, a: 'r', m: 1, v: 'CLEAR ALIGNER'}, {t: 'garis', x: 3, y: 6.2, w: 64},
    {t: 'teks', x: 3, y: 7.5, w: 30, s: 1.9, b: 1, a: 'l', m: 1, v: 'CONTENTS'}, {t: 'teks', x: 3, y: 10, w: 43, s: 3, b: 1, a: 'l', m: 3, v: '{contents}'}, {t: 'teks', x: 3, y: 21.5, w: 43, s: 2.2, b: 1, a: 'l', k: 1, m: 3, v: 'Check contents within 3 days.\nIssues? WhatsApp lab: 011-2051 0944\nRequest next batch at Set 8.'},
    {t: 'qr', x: 49, y: 8, w: 18, v: '', c: 'Scan for more info'},
    {t: 'garis', x: 0, y: 33.5, w: 70, p: 1}, {t: 'teks', x: 13, y: 34.3, w: 44, s: 2.3, b: 1, a: 'c', m: 1, v: 'PLEASE TEAR HERE'},
    {t: 'teks', x: 3, y: 41.5, w: 40, s: 2.3, b: 1, a: 'l', m: 1, v: 'PATIENT'}, {t: 'teks', x: 3, y: 44.5, w: 64, s: 8, b: 1, a: 'l', m: 2, v: '{patient}'}, {t: 'teks', x: 3, y: 64, w: 64, s: 4.6, b: 0, a: 'l', m: 1, v: '{dr}'}, {t: 'teks', x: 3, y: 70, w: 64, s: 4.6, b: 0, a: 'l', m: 1, v: '{clinic}'},
    {t: 'kotak', x: 3, y: 78, w: 26, h: 15}, {t: 'teks', x: 4.5, y: 79.3, w: 20, s: 2.2, b: 1, a: 'l', m: 1, v: 'BATCH'}, {t: 'teks', x: 4, y: 82, w: 24, s: 8.5, b: 1, a: 'c', m: 1, v: '{batch}/{batches}'},
    {t: 'teks', x: 32, y: 78, w: 35, s: 4.2, b: 1, a: 'c', k: 1, m: 1, v: '{upperRange}'}, {t: 'teks', x: 32, y: 86.4, w: 35, s: 4.2, b: 1, a: 'c', k: 1, m: 1, v: '{lowerRange}'}]}
};
LBL.asalKes = n => ({w: 80, h: 60, e: [
  {t: 'teks', x: 3, y: 3, w: 40, s: 2.1, b: 1, a: 'l', m: 1, v: 'BOBBY DENTAL LAB'}, {t: 'teks', x: 43, y: 3, w: 34, s: 2.1, b: 1, a: 'r', m: 1, v: n}, {t: 'garis', x: 3, y: 6.3, w: 74},
  {t: 'teks', x: 3, y: 8, w: 74, s: 5.4, b: 1, a: 'l', m: 2, v: '{patient}'}, {t: 'teks', x: 3, y: 21.5, w: 46, s: 3.2, b: 0, a: 'l', m: 1, v: '{dr}'}, {t: 'teks', x: 3, y: 25.7, w: 46, s: 3.2, b: 0, a: 'l', m: 1, v: '{clinic}'}, {t: 'teks', x: 51, y: 22.5, w: 26, s: 3.4, b: 1, a: 'c', k: 1, m: 1, v: '{urgent}'},
  {t: 'garis', x: 3, y: 31, w: 74}, {t: 'teks', x: 3, y: 32.5, w: 74, s: 3.3, b: 1, a: 'l', m: 4, v: '{work}'}, {t: 'teks', x: 3, y: 50.5, w: 38, s: 3.6, b: 1, a: 'l', m: 1, v: 'Due {due}'}, {t: 'teks', x: 44, y: 48.8, w: 33, s: 5.4, b: 1, a: 'c', k: 1, m: 1, v: '{case}'}]});
Object.assign(LBL.ASAL, {fix: LBL.asalKes('FIXED PROSTHO'), den: LBL.asalKes('DENTURE / REMOVABLE'), ort: LBL.asalKes('RETAINER'), oth: LBL.asalKes('{dept}'), tix: {w: 80, h: 114, e: [
  {t: 'teks', x: 4, y: 3, w: 72, s: 9, b: 1, a: 'c', m: 1, v: '{case}'}, {t: 'teks', x: 4, y: 14, w: 72, s: 4.4, b: 1, a: 'c', k: 1, m: 1, v: '{urgent}'}, {t: 'teks', x: 4, y: 21.5, w: 72, s: 4.2, b: 1, a: 'l', m: 2, v: '{patient} · {ic}'}, {t: 'teks', x: 4, y: 32, w: 72, s: 3.6, b: 0, a: 'l', m: 1, v: '{dr} · {clinic}'},
  {t: 'teks', x: 4, y: 37.3, w: 72, s: 3.8, b: 1, a: 'l', m: 1, v: '{dept}'}, {t: 'teks', x: 4, y: 42, w: 72, s: 3.6, b: 0, a: 'l', m: 3, v: '{work}'}, {t: 'teks', x: 4, y: 55, w: 72, s: 3.6, b: 0, a: 'l', m: 1, v: '{sets}'}, {t: 'teks', x: 4, y: 59.8, w: 72, s: 4, b: 1, a: 'l', m: 1, v: 'Due: {due}'}, {t: 'teks', x: 4, y: 65, w: 72, s: 3.6, b: 0, a: 'l', m: 1, v: 'Team: {team}'},
  {t: 'qr', x: 23, y: 71, w: 34, v: '{case}', c: ''}, {t: 'garis', x: 4, y: 107, w: 72, p: 1}, {t: 'teks', x: 4, y: 108.3, w: 72, s: 2.9, b: 0, a: 'c', m: 1, v: 'Printed {printed} · BDL'}]}});
/** Medan yang bertukar ikut kes. [kod, maksud, label mana] */
LBL.M = [['patient', 'Patient'], ['dr', 'Doctor'], ['clinic', 'Clinic'], ['case', 'Case no.'], ['type', 'Initial / Refinement', 'zip box'], ['batch', 'Batch no.', 'zip box'], ['batches', 'Total batches', 'zip box'], ['total', 'Total sets', 'zip box'], ['set', 'Set no.', 'zip'], ['upper', '✓ Upper', 'zip'], ['lower', '✓ Lower', 'zip'], ['contents', 'Contents list', 'box'], ['upperRange', 'Upper sets', 'box'], ['lowerRange', 'Lower sets', 'box'],
  ['work', 'Work', 'fix den ort oth tix'], ['due', 'Due date', 'fix den ort oth tix'], ['urgent', 'Urgent', 'fix den ort oth tix'], ['ic', 'IC last 4', 'fix den ort oth tix'], ['dept', 'Department', 'fix den ort oth tix'], ['team', 'Lab team', 'fix den ort oth tix'], ['sets', 'Aligner batch', 'tix'], ['printed', 'Print time', 'fix den ort oth tix']];
LBL.CONTOH = [['Short name', {p: 'Ahmad Firdaus', U: 20, L: 20}], ['Long name', {p: 'Nur Aisyah Sofea binti Muhammad Abdullah', U: 20, L: 20}], ['Upper only', {p: 'Ahmad Firdaus', U: 20, L: 0}]];
LBL.kesContoh = j => { const c = LBL.CONTOH[LBL.contoh][1], W = {fix: ['Fixed', 'Fabricate · Crown 11, 21, 22 · Zirconia · A2 · Lab standard design'], den: ['Removable', 'Fabricate · Acrylic partial denture · Upper 14, 15, 24 · A3 · Conventional'], ort: ['Ortho', 'Essix retainer · Upper + Lower · Ends at 7'], oth: ['Others', 'Night guard · 2.0 mm · Upper'], tix: ['Fixed', 'Fabricate · Crown 36 · Zirconia · A2']}[j]; if (W) return {kod: 'L0000', p: c.p, i: '1234', dr: 'Dr A', klinik: 'Clinic A', dept: W[0], sum: W[1], due: '8 Jan', urg: LBL.contoh !== 1, team: {D: 'Daus'}}; return {kod: 'L0000', p: c.p, dr: 'Dr A', klinik: 'Clinic A', batch: 1, setDari: 1, setHingga: 10, plan: {U: c.U, L: c.L}, aln: {n: 20, r1: 16}}; };
/** Isi medan untuk satu label. n = nombor set (ziplock). */
LBL.isi = function (k, n) {
  const p = k.plan || {}, U = Number(p.U) || 0, L = Number(p.L) || 0, a = Number(k.setDari) || 1, z = Number(k.setHingga) || a, r1 = (k.aln || {}).r1 || z, j = (x, t) => { const h = Math.min(x, z); return h < a ? '' : t + ' ' + a + (h > a ? '–' + h : ''); }, set = (LBL.batchSaiz || 10);
  const tm = k.team ? ['D', 'P', 'F'].map(r => k.team[r]).filter((x, i, A) => x && A.indexOf(x) === i).join(', ') : '';
  return {work: k.sum || '', due: k.due || '', urgent: k.urg ? 'URGENT' : '', ic: k.i ? '…' + k.i : '', dept: k.dept || (k.aligner ? 'Aligner' : ''), team: tm, sets: k.aligner ? 'Batch ' + k.batch + ' · sets ' + a + ' to ' + z : '', printed: new Date().toLocaleString('en-MY', {dateStyle: 'short', timeStyle: 'short'}), patient: k.p, dr: k.dr, clinic: k.klinik === 'PROSmile' ? 'PROSmile Kuantan' : k.klinik, type: p.ref ? 'REFINEMENT ' + (Number(p.pus) || 1) : 'INITIAL', case: k.kod, batch: k.batch || 1, batches: Math.max(Number(k.batch) || 1, Math.ceil(r1 / set)), total: Math.max(U, L), set: n || a, upper: n > U ? '~UPPER' : '✓ UPPER', lower: n > L ? '~LOWER' : '✓ LOWER', upperRange: j(U, 'UPPER'), lowerRange: j(L, 'LOWER'), contents: [j(U, 'Upper'), j(L, 'Lower')].filter(Boolean).map(x => '☐ ' + x.replace(' ', ' sets ')).concat((Number(k.batch) || 1) === 1 && !p.ref ? ['☐ Starter accessories'] : []).join('\n')};
};
/** Ganti {medan}. Kalau semua medan dalam ayat tu kosong, ayat tu tak dicetak (contoh "Team: {team}" tanpa team). */
LBL.teks = (v, D) => { const s = String(v == null ? '' : v), M = (s.match(/\{\w+\}/g) || []).map(x => x.slice(1, -1)).filter(x => D[x] !== undefined); return M.length && M.every(x => D[x] === '') ? '' : s.replace(/\{(\w+)\}/g, (q, m) => D[m] === undefined ? q : D[m]).replace(/( · )+$/, ''); };
LBL.qr = v => { const g = window.QRGen(v), n = g.length; let p = ''; g.forEach((r, y) => r.forEach((x, i) => { if (x) p += 'M' + i + ' ' + y + 'h1v1h-1z'; })); return '<svg viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" style="display:block;width:100%;height:auto"><path d="' + p + '"/></svg>'; };
LBL.tinggi = e => e.t === 'teks' ? (Number(e.m) || 1) * e.s * 1.14 + (e.k ? 1.4 : 0) : e.t === 'garis' ? .3 : e.t === 'qr' ? e.w + (e.c ? 5.4 : 0) : e.h;
/** Satu label sebagai HTML. ed = dalam editor (elemen kosong tetap nampak). */
LBL.html = function (d, D, ed) {
  const q = x => Number(x) || 0;
  return '<div class="lx" style="position:relative;overflow:hidden;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;width:' + q(d.w) + 'mm;height:' + q(d.h) + 'mm">' + d.e.map((e, i) => {
    const at = 'data-e="' + i + '" style="position:absolute;box-sizing:border-box;left:' + q(e.x) + 'mm;top:' + q(e.y) + 'mm;width:' + q(e.w) + 'mm;';
    if (e.t === 'garis') return '<div ' + at + 'border-top:' + (e.p ? '.4mm dashed' : '.3mm solid') + ' #000"></div>'; if (e.t === 'kotak') return '<div ' + at + 'height:' + q(e.h) + 'mm;border:.6mm solid #000;border-radius:1.2mm"></div>';
    if (e.t === 'qr') return !e.v && !ed ? '' : '<div ' + at + 'text-align:center;font:700 2.2mm/1.12 Arial,Helvetica,sans-serif">' + (e.v ? LBL.qr(LBL.teks(e.v, D)) : '<div style="height:' + q(e.w) + 'mm;border:.4mm dashed #b91c1c;color:#b91c1c;display:flex;align-items:center;justify-content:center">No link yet</div>') + (e.c ? '<div style="margin-top:.7mm">' + labE(e.c) + '</div>' : '') + '</div>';
    let v = LBL.teks(e.v, D), mati = v[0] === '~'; if (mati) v = v.slice(1); if (!v.trim() && !ed) return '';
    return '<div ' + at + 'height:' + LBL.tinggi(e) + 'mm;' + (e.k ? 'border:' + (mati ? '.25mm dashed' : '.45mm solid') + ' #000;border-radius:.8mm;padding:.2mm .8mm;' : '') + (mati ? 'text-decoration:line-through;opacity:.55;' : '') + 'overflow:hidden;text-align:' + ({c: 'center', r: 'right'}[e.a] || 'left') + '"><span data-f="' + q(e.s) + '" style="display:block;font-size:' + q(e.s) + 'mm;line-height:1.14;font-weight:' + (e.b ? 800 : 500) + ';white-space:' + (q(e.m) > 1 ? 'pre-line' : 'nowrap') + '">' + labE(v || ' ') + '</span></div>'; }).join('') + '</div>';
};
/** Teks yang tak muat dikecilkan sampai muat, supaya tiada yang terpotong. */
LBL.muat = akar => akar.querySelectorAll('[data-f]').forEach(s => { const b = s.parentNode, c = getComputedStyle(b), W = b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1, H = b.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) + 2; let f = Number(s.dataset.f); s.style.fontSize = f + 'mm'; while (f > 1.2 && (s.scrollWidth > W || s.offsetHeight > H)) { f *= .95; s.style.fontSize = f.toFixed(2) + 'mm'; } });
LBL.design = j => LBL.draf[j] || (LBL.d || {})[j] || LBL.ASAL[j];
LBL.prn = j => { try { return Object.assign({r: 0, x: 0, y: 0}, (JSON.parse(localStorage.getItem('plPrn') || '{}') || {})[j]); } catch (e) { return {r: 0, x: 0, y: 0}; } };
LBL.prnSet = (j, o) => { let a = {}; try { a = JSON.parse(localStorage.getItem('plPrn') || '{}') || {}; } catch (e) {} a[j] = Object.assign(LBL.prn(j), o); try { localStorage.setItem('plPrn', JSON.stringify(a)); } catch (e) {} };
/** Dokumen print: satu label satu muka, saiz kertas ikut label. */
LBL.dok = function (j, L) {
  const d = LBL.design(j), p = LBL.prn(j), W = p.r ? d.h : d.w, H = p.r ? d.w : d.h, t = document.createElement('div'); t.style.cssText = 'position:absolute;left:-9999px;top:0'; t.innerHTML = L.map(D => LBL.html(d, D)).join(''); document.body.appendChild(t); LBL.muat(t);
  const isi = Array.from(t.children).map(x => '<section><div style="position:absolute;left:0;top:0;transform-origin:0 0;transform:translate(' + Number(p.x) + 'mm,' + Number(p.y) + 'mm)' + (p.r ? ' translate(' + W + 'mm,0) rotate(90deg)' : '') + '">' + x.outerHTML + '</div></section>').join(''); t.remove();
  return '<!doctype html><html><head><meta charset="utf-8"><title>Label</title><style>@page{size:' + W + 'mm ' + H + 'mm;margin:0}html,body{margin:0}section{position:relative;width:' + W + 'mm;height:' + (H - .2) + 'mm;overflow:hidden;break-after:page}section:last-child{break-after:auto}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>' + isi + '</body></html>';
};
/** Print. Janji selesai bila dialog print ditutup, supaya tiket seterusnya tunggu giliran. */
LBL.cetak = (j, L) => new Promise(ok => {
  const o = document.getElementById('lbF'); if (o) o.remove(); const f = document.createElement('iframe'); f.id = 'lbF'; f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0'; f.srcdoc = LBL.dok(j, L);
  f.onload = () => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(ok, 800); }; document.body.appendChild(f);
});
/** Design dari server. api = fungsi yang panggil server. Server belum ada fail Label: guna simpanan PC ni. */
LBL.baca = async function (api) { const lokal = () => { try { return JSON.parse(localStorage.getItem('plLabel') || '{}') || {}; } catch (e) { return {}; } }; try { LBL.d = await api('labelMuat'); LBL.lokal = false; } catch (e) { LBL.lokal = /Fungsi tiada/.test(e.message); LBL.d = lokal(); if (!LBL.lokal) throw e; } };
