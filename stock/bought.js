// ===== Bought List: apa yang betul-betul dibeli, bayaran, dan perbandingan minta / beli / sampai =====
const qb = b => b.QtyBeli === undefined || b.QtyBeli === '' ? b.Qty : b.QtyBeli;   // quantity dibeli; asal = quantity diminta
function renderBuying() {
  const pend = buyLoc().filter(b => b.Status === 'Pending').sort((a, b) => (a.Semak === 'ada') - (b.Semak === 'ada'));
  return beliBar() + '<div class="bar">' + sortBar() + '</div>' + (can('checkout') ? buyList(pend) : renderBuyStaff());
}
function boughtView() {
  const pend = buyLoc().filter(b => b.Status === 'Pending' && b.Semak === 'ada'), G = {};
  pend.forEach(b => { const k = sellerOf(b).Nama; (G[k] = G[k] || []).push(b); });
  const order = Object.keys(G).sort(); Object.keys(S.picked).forEach(k => { if (!G[k]) delete S.picked[k]; });
  S._order = order; S._groups = G; S._picked = order.filter(k => S.picked[k]);
  if (!bolehSeller()) return perluGs() + rekodBeli() + paidList();
  let h = kurangKad() + '<div class="bar"><b style="font-size:16px">Sedang dibeli</b><button class="btn out sm" style="margin-left:auto" onclick="barangLuar()">+ Barang luar Buying List</button></div><div class="cols"><div class="main grid-cards">';
  order.forEach((k, idx) => {
    const on = !!S.picked[k], sup = isSup(sellerOf(G[k][0]));
    h += '<div class="card pad shop ' + (on ? 'picked' : '') + '"><div class="bar">' + (sup ? '' : '<button class="tick ' + (on ? 'on' : '') + '" aria-label="Pilih ' + esc(k) + '" onclick="togglePick(' + idx + ')">' + (on ? '✓' : '') + '</button>') + '<b style="flex:1;font-size:16px">' + esc(k) + '</b><span class="badge" style="background:#F3F4F6">' + G[k].length + ' item</span></div>';
    G[k].forEach(b => { const it = item(b.ItemID), f = sellerOf(b), q = Number(qb(b)) || 0, luar = b.Tag === 'Tambahan';
      h += '<div class="bl"><div class="b1"><b>' + esc(it.Nama) + '</b>' + (b.Jenis === 'Aset' ? '<span class="tag a">Aset</span>' : '') + (luar ? '<span class="tag y">Luar Buying List</span>' : '<span class="small ' + (q === Number(b.Qty) ? 'muted' : 'amb') + '">Minta ' + esc(b.Qty) + '</span>') + '<button class="link muted" style="margin-left:auto" aria-label="Keluarkan ' + esc(it.Nama) + '" onclick="act(' + (luar ? '\'dropBuy\',\'' + b.ID + '\'' : '\'semakBeli\',\'' + b.ID + '\',\'\'') + ')">✕</button></div>' + (f.Option ? '<div class="small muted">' + esc(f.Option) + '</div>' : '') +
        '<div class="b2"><span class="qty"><button class="sq" aria-label="Kurang" onclick="act(\'setQtyBeli\',\'' + b.ID + '\',' + Math.max(1, q - 1) + ')">−</button><b>' + q + '</b><button class="sq" aria-label="Tambah" onclick="act(\'setQtyBeli\',\'' + b.ID + '\',' + (q + 1) + ')">+</button><span class="small muted">' + u(it) + '</span></span><label class="small muted">RM <input inputmode="decimal" aria-label="Harga seunit" placeholder="' + (hargaOf(f) ? hargaOf(f).toFixed(2) : '0.00') + '" value="' + esc(S.prices[b.ID] || '') + '" oninput="S.prices[\'' + b.ID + '\']=this.value;segarKedai(' + idx + ')"></label></div></div>'; });
    h += (sup ? supplierKad(idx) : voucherKad(idx)) + '</div>';
  });
  if (!order.length) h += '<div class="card pad muted">Belum ada. Dalam Buying List, tekan <b>Available</b> pada barang yang nak dibeli.</div>';
  return h + '</div><div class="side">' + payPanel(S._picked) + '</div></div>' + rekodBeli() + paidList();
}
/** Kronologi: minta → beli → sampai. */
function rekodBeli() {
  const L = buyLoc().filter(b => b.Status === 'Dibayar' || b.Status === 'Diterima'), cols = 'grid-template-columns:minmax(150px,1.5fr) minmax(130px,1.2fr) 64px 64px 64px 170px';
  let h = '<div class="card tbl scroll"><div class="pad" style="font-weight:700;font-size:16px">Dah dibeli bulan ni</div><div class="hd" style="' + cols + '"><div>ITEM</div><div>KEDAI</div><div>MINTA</div><div>BELI</div><div>SAMPAI</div><div>STATUS</div></div>';
  L.forEach(b => { const d = b.Status === 'Diterima', k = d ? Number(b.Qty) - Number(b.DiterimaQty) : 0; h += '<div class="rw" style="' + cols + '"><b>' + esc(item(b.ItemID).Nama) + '</b><span class="small">' + esc(b.Kedai) + '</span><span>' + (b.Tag === 'Tambahan' ? '—' : esc(b.QtyMinta || b.Qty)) + '</span><span>' + esc(b.Qty) + '</span><span>' + (d ? esc(b.DiterimaQty) : '—') + '</span>' + (d ? k > 0 ? '<span class="badge b-r">Kurang ' + k + (b.BakiTindakan ? ' · ' + esc(b.BakiTindakan) : '') + '</span>' : '<span class="badge b-g">✓ Cukup</span>' : '<span><span class="badge b-y">🚚 Menunggu</span>' + (S.me.role === 'Owner' ? ' <button class="link small red" style="padding:0" onclick="cancelDlg(\'' + b.ID + '\')">Seller cancel?</button>' : '') + '</span>') + '</div>'; });
  return h + (L.length ? '' : '<div class="pad muted">Belum ada.</div>') + '</div>';
}
/** Sampai kurang: staf lapor sahaja, owner yang putuskan. */
function kurangKad() {
  const L = buyLoc().filter(b => b.Status === 'Diterima' && Number(b.DiterimaQty) < Number(b.Qty) && !b.BakiTindakan); if (!L.length || S.me.role !== 'Owner') return '';
  return '<div class="card pad kur"><b class="red">Sampai kurang: perlu keputusan bang</b>' + L.map(b => { const t = (v, l) => '<button class="btn out sm" onclick="act(\'putusKurang\',\'' + b.ID + '\',\'' + v + '\')">' + l + '</button>'; return '<div class="bar"><span style="flex:1 1 240px"><b>' + esc(item(b.ItemID).Nama) + '</b> · ' + esc(b.Kedai) + '<br><span class="small muted">Beli ' + esc(b.Qty) + ', sampai ' + esc(b.DiterimaQty) + ' · dilapor ' + esc(b.DiterimaOleh) + '</span></span>' + fotoKecil(b) + t('Tunggu', 'Seller hantar lagi') + t('Beli semula', 'Beli semula') + t('Refund', 'Minta refund') + '<button class="link small muted" onclick="act(\'putusKurang\',\'' + b.ID + '\',\'Selesai\')">Selesai</button>' + '</div>'; }).join('') + '</div>';
}
function barangLuar() {
  const n = {}; S.data.sellers.forEach(s => { if (!mati(s)) n[s.Nama] = 1; });
  dlg('<b style="font-size:17px">Barang luar Buying List</b><label class="f">Kedai<input id="blK" list="blKL" autocomplete="off" placeholder="Pilih atau taip kedai"></label><datalist id="blKL">' + Object.keys(n).sort().map(k => '<option value="' + esc(k) + '">').join('') + '</datalist><label class="f">Nama barang<input id="blN" list="blNL" autocomplete="off" placeholder="Pilih dari Inventory atau taip baru"></label><datalist id="blNL">' + S.data.items.map(i => '<option value="' + esc(i.Nama) + '">').join('') + '</datalist><div class="row-wrap"><label class="f" style="flex:1">RM seunit<input id="blH" inputmode="decimal"></label><label class="f" style="flex:1">Quantity<input id="blQ" inputmode="numeric" value="1"></label></div>' + jenisPilih('bl') + '<button class="btn" onclick="simpanLuar()">Masukkan dalam Bought List</button><button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>');
}
function simpanLuar() { const k = val('blK').trim(), n = val('blN').trim(), q = Number(val('blQ')); if (!k || !n) return toast('Isi kedai dan nama barang.', true); if (!(q > 0)) return toast('Isi quantity.', true); const J = jenisDari('bl'), h = Number(val('blH')) || ''; closeDlg(); act('tambahVoucher', k, [{ nama: n, harga: h, qty: q, lain: J.jenis !== 'Stok', jenis: J.jenis, kat: J.kat }]).then(() => toast(n + ' masuk Bought List ✓')); }
