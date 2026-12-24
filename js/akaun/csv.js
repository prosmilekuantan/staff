// Gaji Dr: baca 2 report Kumodent dalam browser. IC & telefon dibuang di sini, tak pernah dihantar ke server.
//   1. Payment Detailed  → cara bayar, Sales Person (Dr), amaun, produk
//   2. Service Sales     → item rawatan (SKU) setiap SO (untuk cash wallet braces & paparan procedure)
function akBaris(t) {
  const R = []; let r = [], s = '', q = false; t = t.replace(/^\ufeff/, '');
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else q = false; } else s += c; } else if (c === '"') q = true; else if (c === ',') { r.push(s.trim()); s = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(s.trim()); R.push(r); r = []; s = ''; } else s += c; }
  if (s || r.length) { r.push(s.trim()); R.push(r); } return R;
}
const akTkh = s => { const a = String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return a ? a[3] + '-' + a[2].padStart(2, '0') + '-' + a[1].padStart(2, '0') : ''; };
const akNum = s => Number(String(s || '').replace(/[, ]|RM/gi, '')) || 0;
/** → {jenis: 'bayar'|'servis', baris} */
function akBacaFail(teks) {
  const R = akBaris(teks), hi = R.findIndex(r => r.indexOf('Payment Mode') >= 0 && r.indexOf('Paid') >= 0 && r.indexOf('SO #') >= 0);
  if (hi >= 0) { const H = R[hi], c = n => H.indexOf(n), L = [];
    for (let i = hi + 1; i < R.length; i++) { const r = R[i], t = akTkh(r[c('Date')]); if (!t || !akNum(r[c('Paid')])) continue;
      L.push({t: t, so: r[c('SO #')], sp: r[c('Sales Person')], n: r[c('Customer')], m: r[c('Payment Mode')], rm: akNum(r[c('Paid')]), pr: akNum(r[c('Product')])}); }
    return {jenis: 'bayar', baris: L}; }
  const hs = R.findIndex(r => r.indexOf('Sales #') >= 0 && r.indexOf('SKU') >= 0 && r.indexOf('Gross') >= 0);
  if (hs >= 0) { const H = R[hs], c = n => H.indexOf(n), O = {};
    for (let i = hs + 1; i < R.length; i++) { const r = R[i]; if (!akTkh(r[c('Date')])) continue; const so = r[c('Sales #')]; (O[so] = O[so] || []).push([r[c('SKU')], r[c('Services')], akNum(r[c('Gross')])]); }
    return {jenis: 'servis', baris: O}; }
  throw new Error('Fail ni bukan Payment Detailed atau Service Sales dari Kumodent.');
}
/** Gabung: setiap bayaran dapat senarai item dari Service Sales (padan ikut SO #) */
function akGabung(bayar, servis) { return bayar.map(x => Object.assign({}, x, {it: (servis && servis[x.so]) || []})); }
