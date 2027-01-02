// ===== Receival: apa yang betul-betul sampai. Tick + gambar + hantar → baru stok naik =====
const tambahHari = (t, n) => { const d = new Date(Date.parse(String(t).slice(0, 10)) + n * 864e5); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
const fotoUrl = (f, n) => /^data:/.test(f) ? f : img(f, n);
const fotoKecil = b => b.Foto ? '<button class="thb" aria-label="Lihat gambar" onclick="zoomFoto(\'' + b.ID + '\')"><img alt="" src="' + fotoUrl(b.Foto, 160) + '"></button>' : '';
function zoomFoto(id) { const b = S.data.buy.concat(S.data.aset || []).find(x => x.ID === id); dlg('<img class="big" alt="" src="' + fotoUrl(b.Foto, 1000) + '" onclick="closeDlg()"><button class="btn ghost" onclick="closeDlg()">Tutup</button>'); }
function receiveView() {
  const wait = buyLoc().filter(b => b.Status === 'Dibayar'), done = buyLoc().filter(b => b.Status === 'Diterima'), G = {}; S.rc = S.rc || {}; S.rf = S.rf || {};
  wait.forEach(b => { const k = (b.CheckoutID || 'order') + '|' + b.Kedai; (G[k] = G[k] || []).push(b); }); S._rk = Object.keys(G); S._rg = G;
  let h = '<div class="info">Buka parcel, tick barang yang sampai, betulkan quantity kalau kurang, ambil satu gambar, kemudian hantar. Stok naik lepas hantar.</div><div class="grid-cards">';
  S._rk.forEach((k, i) => { const L = G[k], n = L.filter(b => S.rc[b.ID]).length, f = S.rf[k], sedia = n && (f || !bolehSeller());
    h += '<div class="card pad shop"><div class="bar"><b style="flex:1;font-size:16px">' + esc(L[0].Kedai) + '</b><span class="badge" style="background:#F3F4F6">' + n + '/' + L.length + ' tick</span></div>';
    L.forEach(b => { const it = item(b.ItemID), on = !!S.rc[b.ID], v = S.rq && S.rq[b.ID] !== undefined ? S.rq[b.ID] : b.Qty, kur = Number(v) < Number(b.Qty);
      h += '<div class="rcl ' + (on ? 'on' : '') + '"><button class="tick ' + (on ? 'on' : '') + '" aria-label="Sampai: ' + esc(it.Nama) + '" onclick="S.rc[\'' + b.ID + '\']=' + !on + ';render()">' + (on ? '✓' : '') + '</button>' + thumb(it) + '<span style="flex:1"><b>' + esc(it.Nama) + '</b><br><span class="small muted">Dibeli ' + esc(b.Qty) + u(it) + '</span></span><label class="small ' + (kur ? 'red' : 'muted') + '">Sampai <input inputmode="numeric" aria-label="Quantity sampai" value="' + esc(v) + '" onchange="S.rq=S.rq||{};S.rq[\'' + b.ID + '\']=this.value;S.rc[\'' + b.ID + '\']=true;render()"></label>' + extraTerima(b, it) + '</div>'; });
    h += '<div class="bar">' + (f ? '<img alt="Gambar barang" src="' + f.preview + '" style="width:64px;height:64px;object-fit:cover;border-radius:8px">' : '') + '<label class="btn out cb" style="flex:1;cursor:pointer">📷 ' + (f ? 'Tukar gambar' : 'Ambil gambar barang') + '<input type="file" accept="image/*" capture="environment" style="display:none" onchange="fotoTerima(this,' + i + ')"></label></div>' +
      '<button class="btn" ' + (sedia ? '' : 'disabled') + ' onclick="hantarTerima(' + i + ')">' + (sedia ? 'Hantar (' + n + ' item)' : !n ? 'Tick barang yang sampai' : 'Ambil gambar dulu') + '</button></div>'; });
  if (!S._rk.length) h += '<div class="card pad muted">Tiada barang yang sedang ditunggu.</div>';
  h += '</div>';
  if (done.length) h += '<div class="card pad" style="display:flex;flex-direction:column;gap:8px"><b style="font-size:16px">Dah sampai bulan ni</b>' + done.map(b => { const k = Number(b.Qty) - Number(b.DiterimaQty), it = item(b.ItemID), tunggu = k > 0 && !b.BakiTindakan; return '<div class="line" style="align-items:center">' + fotoKecil(b) + '<span style="flex:1"><b>' + esc(it.Nama) + '</b> · ' + esc(b.DiterimaQty) + u(it) + '<br><span class="small muted">' + esc(b.DiterimaOleh) + ', ' + tambahHari(b.DiterimaTarikh, 0) + (b.Foto ? tunggu ? ' · gambar disimpan sampai selesai' : b.Jenis === 'Aset' ? ' · masuk Daftar Aset, gambar kekal' : ' · gambar padam sendiri ' + tambahHari(b.DiterimaTarikh, 7) : '') + '</span></span>' + (k > 0 ? '<span class="badge b-r">Kurang ' + k + (b.BakiTindakan ? ' · ' + esc(b.BakiTindakan) : ' · tunggu Dr') + '</span>' : '<span class="badge b-g">✓ Cukup</span>') + '</div>'; }).join('') + '</div>';
  return h;
}
function fotoTerima(inp, i) { const k = S._rk[i]; kecilGambar(inp.files[0], 1100, 220, o => { S.rf[k] = o; render(); }); }
function hantarTerima(i) {
  const k = S._rk[i], L = S._rg[k].filter(b => S.rc[b.ID]).map(b => ({ id: b.ID, qty: Number(S.rq && S.rq[b.ID] !== undefined ? S.rq[b.ID] : b.Qty), letak: (S.rl || {})[b.ID] || '', luput: (S.re || {})[b.ID] || '' }));
  const tl = L.find(x => { const b = S.data.buy.find(r => r.ID === x.id), it = item(b.ItemID); return x.qty > 0 && (b.Jenis === 'Aset' ? !x.letak.trim() : it.Luput && !x.luput); });
  if (tl) { const b = S.data.buy.find(r => r.ID === tl.id); return toast(item(b.ItemID).Nama + ': isi ' + (b.Jenis === 'Aset' ? 'letak di mana.' : 'tarikh luput.'), true); } if (L.some(x => !(x.qty >= 0))) return toast('Quantity mesti nombor.', true);
  const kur = L.filter(x => x.qty < Number(S.data.buy.find(b => b.ID === x.id).Qty)).length;
  const f = S.rf[k] ? { name: S.rf[k].name, mime: S.rf[k].mime, data: S.rf[k].data } : null;
  (bolehSeller() ? act('terimaFoto', L, f) : act('receiveMany', L)).then(() => { L.forEach(x => { delete S.rc[x.id]; }); delete S.rf[k]; render(); toast('Stok dah naik ✓' + (kur ? ' Kurang dilapor kepada Dr.' : '')); });
}
