// V74: Owner › Pending › buying list → ringkasan sahaja (tiada edit kuantiti / seller).
// Staf request; owner beli (boleh lebih / kurang); staf tanda Terima barang. Rekod bayaran penuh masih di Stock › Buying List.
V.beli = {tab: 'pending', async render() {
  page(bar('Buying list', 'Ringkasan untuk owner') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  const s = Sess.get() || {sids: {}}; if (!s.sids.stock) return page(bar('Buying list') + '<div class="view"><div class="card">Tiada akses Stock dalam sesi ni.</div></div>');
  let b; try { b = await LAJU.ambil('stock', 'getBoot', [], 0); } catch (e) { return page(bar('Buying list') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  const I = {}; ((b.data || {}).items || []).forEach(i => { I[i.ID] = i; });
  const B = ((b.data || {}).buy || []), tk = v => { const x = String(v || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(x) ? Number(x.slice(8)) + '/' + Number(x.slice(5, 7)) : ''; };
  const row = x => { const it = I[x.ItemID] || {Nama: '(item dipadam)', Unit: '', Lokasi: ''};
    return '<div class="blr"><div><b>' + esc(it.Nama) + '</b><small>' + esc([it.Lokasi || 'Surgery', String(x.Oleh || '').replace(/^List staff:?\s*/, ''), tk(x.Tarikh)].filter(Boolean).join(' · ')) + (x.Nota ? '<br>' + esc(x.Nota) : '') + '</small></div><span>' + (x.Qty === '' || x.Qty == null ? '?' : esc(x.Qty)) + ' ' + esc(it.Unit || '') + '</span></div>'; };
  const P = B.filter(x => x.Status === 'Pending'), D = B.filter(x => x.Status === 'Dibayar');
  const kump = L => { const g = {}; L.forEach(x => { const k = (I[x.ItemID] || {}).Lokasi || 'Surgery'; (g[k] = g[k] || []).push(x); }); return Object.keys(g).sort().map(k => '<div class="blk">' + esc(k) + ' · ' + g[k].length + '</div>' + g[k].map(row).join('')).join(''); };
  page(bar('Buying list', P.length + ' menunggu dibeli') + '<div class="view">' +
    '<div class="card"><b>🛒 Menunggu dibeli (' + P.length + ')</b><div class="small" style="margin:4px 0 6px">Kuantiti ialah cadangan staf. Bang boleh beli lebih atau kurang. Staf tanda bila barang sampai.</div>' + (P.length ? kump(P) : '<div class="muted">Tiada request.</div>') + '</div>' +
    '<div class="card"><b>🚚 Dah beli, menunggu barang (' + D.length + ')</b>' + (D.length ? kump(D) : '<div class="muted" style="margin-top:6px">Tiada.</div>') + '</div>' +
    '<a class="btn" href="stock.html#buy">Rekod bayaran (checkout) ›</a>' +
    '<style>.blr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid #f2f2f2}.blr small{display:block;color:#777;font-size:12px;margin-top:2px}.blr span{font-weight:800;white-space:nowrap}.blk{margin-top:10px;font-size:11.5px;font-weight:900;color:#92400e;letter-spacing:.04em;text-transform:uppercase}</style></div>');
}};
