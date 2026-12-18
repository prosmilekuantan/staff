// Ledger: baca report Kumodent "Payment Detailed" (CSV) dalam browser. IC dan nombor telefon tak pernah dihantar ke server.
function csvBaris(t) {
  const R = []; let r = [], s = '', q = false; t = t.replace(/^\ufeff/, '');
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else q = false; } else s += c; } else if (c === '"') q = true; else if (c === ',') { r.push(s.trim()); s = ''; } else if (c === '\n') { r.push(s.trim()); R.push(r); r = []; s = ''; } else if (c !== '\r') s += c; }
  if (s || r.length) { r.push(s.trim()); R.push(r); } return R;
}
const csvTkh = s => { const a = String(s).match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/), b = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); return a ? a[3] + '-' + a[2].padStart(2, '0') + '-' + a[1].padStart(2, '0') : b ? b[0] : ''; };
const csvJam = s => { const m = String(s).match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?/i); if (!m) return ''; let h = Number(m[1]); if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0); return String(h).padStart(2, '0') + ':' + m[2]; };
/** → {hari: {tarikh: [{w, inv, n, m, rm}]}, n, jum, total} */
function bacaKumodent(teks) {
  const R = csvBaris(teks), kecil = r => r.map(x => x.toLowerCase().replace(/\s+/g, ' ')), hi = R.findIndex(r => { const k = kecil(r); return k.indexOf('payment mode') >= 0 && k.indexOf('paid') >= 0; });
  if (hi < 0) { if (R.some(r => { const k = kecil(r); return k.indexOf('sales person') >= 0 && k.indexOf('sku') >= 0; })) throw new Error('Ni report Service Sales (untuk Gaji Dr). Export report Payment Detailed.'); throw new Error('Ni bukan report Payment Detailed. Export semula dari Kumodent sebagai CSV.'); }
  const H = kecil(R[hi]), cari = re => H.findIndex(x => re.test(x)), iP = H.indexOf('paid'), iM = H.indexOf('payment mode'), iD = Math.max(0, cari(/^(payment |paid |invoice |transaction )?date/)), iT = cari(/^(payment )?time/), iI = cari(/invoice|receipt ?(no|#|number)|^sales #/), iN = cari(/^(customer|patient|client|member)( ?name)?$|(customer|patient|client) name|^name$/);
  const hari = {}; let n = 0, jum = 0, total = null;
  for (let i = hi + 1; i < R.length; i++) {
    const r = R[i], d = csvTkh(r[iD] || ''), v = Number(String(r[iP] || '').replace(/[, ]|RM/gi, ''));
    if (!d) { if (/total/i.test(r.slice(0, 3).join(' ')) && isFinite(v) && v) total = v; continue; }
    if (!isFinite(v) || !v || !r[iM]) continue;
    const inv = (iI >= 0 && r[iI]) || r.find(x => /^[A-Z]{1,4}\/\d+\/\d+/.test(x)) || '';
    (hari[d] = hari[d] || []).push({w: csvJam(iT >= 0 ? r[iT] : r[iD]) || csvJam(r.find((x, j) => j !== iP && /^\d{1,2}:\d{2}/.test(x)) || ''), inv: inv, n: iN >= 0 ? r[iN] : '', m: r[iM], rm: Math.round(v * 100) / 100}); n++; jum += v;
  }
  if (!n) throw new Error('Report ni tiada bayaran. Semak tarikh masa export.');
  return {hari: hari, n: n, jum: Math.round(jum * 100) / 100, total: total};
}
