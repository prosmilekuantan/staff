// Ledger: baca PDF dalam browser sendiri (bank statement, resit Shopee). Fail statement tak di-upload ke mana-mana.
async function pdfBaris(fail) {
  const lib = await import(PS.base + 'sop/pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = PS.base + 'sop/pdfjs/pdf.worker.min.mjs';
  const kerja = lib.getDocument({data: new Uint8Array(await fail.arrayBuffer())}); let cuba = 0;
  kerja.onPassword = cb => { const p = prompt(cuba++ ? 'Password salah. Cuba lagi:' : 'PDF ni ada password. Taip password statement:'); if (p === null) { kerja.destroy(); return; } cb(p); };
  const doc = await kerja.promise, L = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const t = await (await doc.getPage(n)).getTextContent(), g = [];
    t.items.filter(x => x.str.trim()).forEach(x => { const y = x.transform[5], b = g.find(z => Math.abs(z.y - y) < 3); (b || (g.push({y: y, l: []}), g[g.length - 1])).l.push({x: x.transform[4], w: x.width, s: x.str.trim()}); });
    g.sort((a, b) => b.y - a.y).forEach(b => { let h = 0, s = ''; b.l.sort((p, q) => p.x - q.x).forEach(i => { s += (s ? (i.x - h > 6 ? '  ' : i.x - h > 0.8 ? ' ' : '') : '') + i.s; h = i.x + i.w; }); L.push(s); });
  }
  return L;
}
/** Nombor panjang (akaun, kad) ditutup sebelum dihantar. */
const tutupNo = s => s.replace(/\d[\d\- ]{7,}\d/g, '…').replace(/\s+/g, ' ').trim().slice(0, 140);
const BLN_EN = {jan: 1, feb: 2, mar: 3, mac: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, ogo: 8, ogos: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dis: 12};
/** Baris teks → [{d, t, arah, rm, b, ragu}]. Faham "01/12/26  BUTIRAN  150.00+  1,234.56", dr/cr, dan tanpa tanda (ikut baki). */
function bacaStatement(L, ini) {
  const duit = '(-?[\\d,]*\\.\\d{2})\\s*([+-]|DR|CR)?', re = new RegExp('^(.*?)\\s*' + duit + '(?:\\s+' + duit + ')?\\s*$', 'i'), no = s => Number(s.replace(/,/g, '')), O = [];
  const th = (L.join(' ').match(/statement date[^\d]{0,12}\d{1,2}[\/\- ](?:\d{1,2}|[a-z]{3,4})[\/\- ](\d{4}|\d{2})/i) || [])[1]; let baki = null, akhir = null;
  const tarikh = s => {
    let m = s.match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{4}|\d{2}))?(?=\s|$)/), b; if (m) b = Number(m[2]); else { m = s.match(/^(\d{1,2})\s?([A-Za-z]{3,4})\s?(\d{4}|\d{2}(?=\s))?(?=\s|$)/); if (!m || !(b = BLN_EN[m[2].toLowerCase()])) return null; }
    if (b < 1 || b > 12 || Number(m[1]) < 1 || Number(m[1]) > 31) return null; let y = m[3] || th || ini.slice(0, 4); y = String(y).length === 2 ? '20' + y : String(y); let d = y + '-' + String(b).padStart(2, '0') + '-' + m[1].padStart(2, '0'); if (!m[3] && d > ini) d = (Number(y) - 1) + d.slice(4); return {d: d, s: s.slice(m[0].length).trim()};
  };
  L.forEach(s => {
    s = s.trim(); if (!s) return; const bk = s.match(/(beginning|opening|b\/f|brought forward|baki awal|balance b)/i) && s.match(/(-?[\d,]*\.\d{2})\s*(DR|CR|-|\+)?\s*$/i); if (bk) { baki = no(bk[1]) * (/dr|-/i.test(bk[2] || '') ? -1 : 1); akhir = null; return; }
    let t = tarikh(s); if (!t) { if (akhir && !/ending balance|closing|total|ledger balance|muka|page|statement|\d{2}:\d{2}|^[\d\s,.\-]+$/i.test(s) && akhir.x++ < 2 && s.length < 60) akhir.t += ' ' + s; else if (/ending balance|closing|total/i.test(s)) akhir = null; return; }
    const dua = tarikh(t.s); if (dua) t = {d: t.d, s: dua.s};   // tarikh nilai (value date)
    const m = t.s.match(re); if (!m) return; const v = no(m[2]), b = m[4] === undefined ? null : no(m[4]) * (/dr|-/i.test(m[5] || '') ? -1 : 1), tanda = m[3] || ''; if (!v) return;
    let arah = /cr|\+/i.test(tanda) ? 'Masuk' : /dr|-/i.test(tanda) || v < 0 ? 'Keluar' : '', ragu = false; const a = Math.abs(v);
    if (b !== null && baki !== null) { const z = Math.round((b - baki) * 100) / 100; if (!arah) { arah = z > 0 ? 'Masuk' : 'Keluar'; } ragu = Math.abs(Math.abs(z) - a) > 0.011 || (z > 0) !== (arah === 'Masuk'); } else if (!arah) { arah = /\b(cr|deposit|from|fr a\/c|masuk)\b/i.test(m[1]) ? 'Masuk' : 'Keluar'; ragu = true; }
    if (b !== null) baki = b; akhir = {d: t.d, t: m[1].trim(), arah: arah, rm: a, b: b, ragu: ragu, x: 0}; O.push(akhir);
  });
  return O.map(x => ({d: x.d, t: tutupNo(x.t), arah: x.arah, rm: x.rm, b: x.b, ragu: x.ragu}));
}
/** CSV dari Maybank2u: guna tajuk kolum kalau ada, kalau tak baca macam teks. */
function bacaStatementCsv(teks, ini) {
  const R = csvBaris(teks), hi = R.findIndex(r => r.some(x => /date|tarikh/i.test(x)) && r.some(x => /amount|debit|credit|jumlah|withdraw|deposit/i.test(x))); if (hi < 0) return bacaStatement(R.map(r => r.filter(Boolean).join('  ')), ini);
  const H = R[hi], c = re => H.findIndex(x => re.test(x)), iD = c(/date|tarikh/i), iT = c(/desc|butir|detail|particular/i), iA = c(/^(?!.*balance).*(amount|jumlah)/i), iK = c(/debit|withdraw/i), iM = c(/credit|deposit/i), iB = c(/balance|baki/i), no = s => Number(String(s || '').replace(/[, ]|RM/gi, '').replace(/^(.*)([+-])$/, '$2$1')) || 0;
  return R.slice(hi + 1).map(r => { const d = csvTkh(r[iD]), v = iK >= 0 && iM >= 0 && iK !== iM ? no(r[iM]) - Math.abs(no(r[iK])) : no(r[iA]); return {d: d, t: tutupNo(String(r[iT] || '')), arah: v < 0 || /dr/i.test(String(r[iA])) ? 'Keluar' : 'Masuk', rm: Math.abs(v), b: iB >= 0 && r[iB] ? no(r[iB]) : null, ragu: false}; }).filter(x => x.d && x.rm);
}
/** Resit Shopee (ORDER RECEIPT). */
function bacaResit(L) {
  const T = L.join('\n'), c = (re, k) => (T.match(re) || [])[k || 1], n = s => s ? Number(String(s).replace(/,/g, '')) : 0, sn = c(/Order SN:?\s*([0-9A-Z]{10,})/i), jum = n(c(/Total Paid\s*(?:\(?RM\)?)?\s*([\d,]+\.\d{2})/i)), d = csvTkh(c(/Order Paid Date:?\s*(\d{1,2}\/\d{1,2}\/\d{4})/i) || c(/(\d{1,2}\/\d{1,2}\/\d{4})/) || '');
  if (!sn || !jum || !d) throw new Error('Bukan resit Shopee'); const v = (T.match(/(?:Shopee|Shop) Voucher Applied\s*-?\s*(?:RM)?\s*-?\s*[\d,]+\.\d{2}/gi) || []).reduce((a, x) => a + n(x.match(/([\d,]+\.\d{2})/)[1]), 0);
  return {sn: sn.toUpperCase(), kedai: (L.find(x => x.trim()) || '').split(/ORDER RECEIPT/i)[0].trim(), tarikh: d, jumlah: jum, asal: Math.round((jum + v) * 100) / 100};
}
