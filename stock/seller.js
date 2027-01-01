// ===== Seller: panel edit di kanan, harga, seller tak boleh beli, pilihan bulan ni, cadangan jimat shipping (server: Seller.gs) =====
const bolehSeller = () => S.data.sv >= 1;                                   // Seller.gs dah dipasang di server?
const mati = s => s.Mati === true;
function matiOf(id) { return S.data.sellers.filter(s => s.ItemID === id && mati(s)); }
function sellerOf(b) { return (b.SellerID && sellersOf(b.ItemID).find(s => s.ID === b.SellerID)) || favOf(b.ItemID); }   // pilihan bulan ni, kalau tiada: favourite
const kunciKedai = n => String(n || '').trim().toLowerCase();
const hargaOf = s => s && Number(s.LastPrice) > 0 ? Number(s.LastPrice) : 0;
const rm = n => 'RM ' + Number(n).toFixed(2);
function susunSeller(l) { return l.slice().sort((a, b) => (b.Fav === true) - (a.Fav === true) || (hargaOf(a) || 1e9) - (hargaOf(b) || 1e9)); }

// ---------- Link Shopee: mesti link BARANG, bukan link order ----------
function semakLink(t) {
  t = String(t || '').trim(); if (!t) return { ok: true, link: '' };
  if (/shopee\.[a-z.]+\/(user|buyer|cart|checkout)\b/i.test(t)) return { err: 'Ini link ORDER, bukan link barang. Dalam page order tu, tekan gambar barang dulu, kemudian copy link page barang.' };
  if (!/^https?:\/\//i.test(t)) { if (/^[\w.-]+\.[a-z]{2,}\//i.test(t)) t = 'https://' + t; else return { err: 'Link tak lengkap. Copy penuh dari atas browser, bermula https://' }; }
  if (/^https?:\/\/(www\.)?shopee\.[a-z.]+\//i.test(t) && /(-i\.\d+\.\d+|\/product\/\d+\/\d+)/.test(t)) t = t.split(/[?#]/)[0];   // buang ekor tracking
  return { ok: true, link: t };
}

// ---------- Panel kanan (Setting › ✎) ----------
function bukaEdit(id) { S.editId = id; S.sform = null; S.matiBuka = false; delete S.photo.e; render(); const p = document.getElementById('epanel'); if (p) p.scrollTop = 0; }
function tutupEdit() { S.editId = null; S.sform = null; delete S.photo.e; render(); }
/** Buka / tutup borang seller. Isi borang lama dibuang supaya tak terbawa ke seller lain; Butiran item kekal. */
function formS(x) { document.querySelectorAll('#epanel [id^=sf]').forEach(e => e.removeAttribute('id')); S.sform = x; rerender(); const n = x && document.getElementById('sfN'); if (n && !n.value) n.focus(); }
/** Panggil server, kemudian lukis semula tanpa hilang apa yang sedang ditaip dalam Butiran item. */
function actP() { return api.apply(null, arguments).then(d => { S.data = d; rerender(); }); }

function editPanel(it) {
  const l = susunSeller(sellersOf(it.ID)), x = matiOf(it.ID), sv = bolehSeller();
  let h = '<div class="epanel card" id="epanel"><div class="ephd">' + thumb(it) + '<b>' + esc(it.Nama) + (it.Unit ? ' <span class="small muted">(' + esc(it.Unit) + ')</span>' : '') + '</b><button class="sq" aria-label="Tutup" onclick="tutupEdit()">✕</button></div>' +
    '<div class="epb"><b class="ept">Seller</b>';
  if (!sv) h += '<div class="info" style="background:#fff6da;color:#5c4500">Harga, nota dan tickbox "Tak boleh beli" keluar lepas fail <b>Seller.gs</b> dipasang di server.</div>';
  if (!l.length && S.sform !== 'baru') h += '<span class="small red">Belum ada seller' + (x.length ? ' yang boleh dibeli' : '') + '.</span>';
  l.forEach(s => { h += S.sform === s.ID ? borangSeller(it, s) : barisSeller(it, s); });
  h += S.sform === 'baru' ? borangSeller(it, null) : '<button class="btn out" onclick="formS(\'baru\')">+ Tambah seller</button>';
  if (x.length) {
    h += '<button class="link muted small" onclick="S.matiBuka=!S.matiBuka;rerender()">' + (S.matiBuka ? '▾' : '▸') + ' Tak boleh beli (' + x.length + ')</button>';
    if (S.matiBuka) x.forEach(s => { h += '<div class="srow off"><div class="sl1"><b>' + esc(s.Nama) + '</b></div>' + (s.Nota ? '<div class="small muted">' + esc(s.Nota) + '</div>' : '') + tickMati(s) + '</div>'; });
  }
  h += '</div><div class="epb"><b class="ept">Butiran item</b><div class="row-wrap"><label class="f" style="flex:1 1 100%">Nama item<input id="eName" value="' + esc(it.Nama) + '"></label>' +
    '<label class="f" style="flex:1 1 150px">Kategori' + catSelect('eCat', it.Kategori) + '</label>' +
    '<label class="f" style="flex:1 1 110px">Seksyen' + locSelect('eLok', locOf(it)) + '</label>' +
    '<label class="f" style="flex:1 1 80px">Unit<input id="eUnit" list="units" value="' + esc(it.Unit || '') + '"></label>' +
    '<label class="f" style="flex:1 1 80px">Min stok<input id="eMin" inputmode="numeric" value="' + esc(it.Min) + '"></label>' +
    '<label class="f" style="flex:1 1 90px">Rak' + rakSelect('eRak', locOf(it), it.Rak || '') + '</label>' + photoField('e', it) + minHint(it.ID, 'eMin') + '</div>' +
    '<div class="bar"><button class="btn" onclick="simpanItem(\'' + it.ID + '\')">Simpan item</button>' +
    '<button class="btn danger" style="margin-left:auto" onclick="if(confirm(\'Padam item ni?\'))act(\'deleteItem\',\'' + it.ID + '\').then(tutupEdit)">Padam item</button></div></div></div>';
  return h;
}
function simpanItem(id) {
  act('saveItem', { ID: id, Nama: val('eName'), Kategori: val('eCat'), Unit: val('eUnit'), Min: val('eMin'), Lokasi: val('eLok'), Rak: val('eRak'), Foto: S.photo.e }).then(() => { delete S.photo.e; render(); toast('Item disimpan ✓'); });
}
function barisSeller(it, s) {
  const fav = s.Fav === true;
  return '<div class="srow ' + (fav ? 'fav' : '') + '"><div class="sl1"><button class="starb" title="' + (fav ? 'Favourite' : 'Jadikan favourite') + '" aria-label="' + (fav ? 'Favourite' : 'Jadikan favourite') + '" onclick="actP(\'setFavSeller\',\'' + it.ID + '\',\'' + s.ID + '\')">' + (fav ? '★' : '☆') + '</button>' +
    '<b>' + esc(s.Nama) + '</b><span class="hrg">' + (hargaOf(s) ? rm(hargaOf(s)) + (it.Unit ? '<small>/' + esc(it.Unit) + '</small>' : '') : '<small>tiada harga</small>') + '</span></div>' +
    (s.Option || s.Nota ? '<div class="small muted">' + [s.Option ? 'Option: ' + esc(s.Option) : '', s.Nota ? esc(s.Nota) : ''].filter(String).join(' · ') + '</div>' : '') +
    '<div class="sl2">' + (bolehSeller() ? tickMati(s) : '') + '<span style="margin-left:auto"></span>' + (s.Link ? '<a target="_blank" rel="noopener" href="' + esc(s.Link) + '">Buka Shopee ↗</a>' : '<span class="red">Tiada link</span>') +
    (bolehSeller() ? '<button class="link" onclick="formS(\'' + s.ID + '\')">Edit</button>' : '<button class="link red" onclick="if(confirm(\'Buang seller ni?\'))actP(\'removeSeller\',\'' + s.ID + '\')">Buang</button>') + '</div></div>';
}
function tickMati(s) { return '<label class="tickm"><input type="checkbox" ' + (mati(s) ? 'checked' : '') + ' onchange="tandaMati(\'' + s.ID + '\',this.checked)">Tak boleh beli</label>'; }

function borangSeller(it, s) {
  const sv = bolehSeller(), n = {}; S.data.sellers.forEach(x => { if (!mati(x)) n[String(x.Nama).trim()] = 1; }); s = s || {};
  return '<div class="srow form"><label class="f">Nama kedai<input id="sfN" list="kedaiL" autocomplete="off" value="' + esc(s.Nama) + '" placeholder="cth. Dr Supplies Official Store"></label>' +
    '<datalist id="kedaiL">' + Object.keys(n).sort().map(k => '<option value="' + esc(k) + '">').join('') + '</datalist>' +
    '<label class="f">Link barang di Shopee<input id="sfL" value="' + esc(s.Link) + '" placeholder="https://shopee.com.my/...-i.123.456"></label>' +
    '<div class="row-wrap">' + (sv ? '<label class="f" style="flex:1 1 110px">Harga (RM) se' + esc(it.Unit || 'unit') + '<input id="sfH" inputmode="decimal" value="' + (hargaOf(s) ? hargaOf(s).toFixed(2) : '') + '" placeholder="cth. 13.99"></label>' : '') +
    '<label class="f" style="flex:1 1 150px">Option (tak wajib)<input id="sfO" value="' + esc(s.Option) + '" placeholder="cth. Size M, Biru"></label></div>' +
    (sv ? '<label class="f">Nota (tak wajib)<input id="sfT" value="' + esc(s.Nota) + '" placeholder="cth. Dr tak suka, nipis"></label>' : '') +
    '<div class="bar"><button class="btn" onclick="hantarSeller(\'' + it.ID + '\',\'' + (s.ID || '') + '\')">Simpan seller</button><button class="btn ghost" onclick="formS(null)">Batal</button>' +
    (s.ID ? '<button class="link red" style="margin-left:auto" onclick="if(confirm(\'Padam seller ni terus? Kalau cuma tak boleh beli, guna tickbox.\'))actP(\'removeSeller\',\'' + s.ID + '\')">Padam</button>' : '') + '</div></div>';
}
function hantarSeller(itemId, id) {
  const nama = val('sfN').trim(), L = semakLink(val('sfL')), h = val('sfH').replace(/rm/i, '').replace(/,/g, '').trim();
  if (!nama) return toast('Isi nama kedai dulu.', true);
  if (L.err) return toast(L.err, true);
  if (h && !(Number(h) > 0)) return toast('Harga mesti nombor, cth. 13.99', true);
  const p = bolehSeller() ? api('simpanSeller', { ID: id, ItemID: itemId, Nama: nama, Link: L.link, Harga: h, Option: val('sfO'), Nota: val('sfT') }) : api('addSeller', itemId, nama, L.link, val('sfO'));
  return p.then(d => { S.data = d; formS(null); toast('Seller disimpan ✓'); }).catch(() => {});
}
function tandaMati(id, on) {
  const s = S.data.sellers.find(x => x.ID === id), k = kunciKedai(s.Nama), lain = S.data.sellers.filter(x => x.ID !== id && kunciKedai(x.Nama) === k && mati(x) !== on && S.data.items.some(i => i.ID === x.ItemID));
  const buat = semua => { closeDlg(); actP('matiSeller', id, on, semua).then(() => toast(on ? s.Nama + ' tak keluar lagi dalam senarai ✓' : s.Nama + ' boleh dibeli semula ✓')).catch(() => rerender()); };
  if (!lain.length) return buat(false);
  S._mati = buat; rerender();
  dlg('<b style="font-size:16px">' + esc(s.Nama) + '</b><div>Kedai ni ada untuk ' + lain.length + ' item lain juga: <span class="muted">' + lain.slice(0, 6).map(x => esc(item(x.ItemID).Nama)).join(', ') + (lain.length > 6 ? '…' : '') + '</span></div>' +
    '<button class="btn" onclick="S._mati(true)">' + (on ? 'Tak boleh beli langsung (semua item)' : 'Boleh beli semula (semua item)') + '</button><button class="btn out" onclick="S._mati(false)">Item ni sahaja</button><button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>');
}

// ---------- Buying List: dropdown seller untuk bulan ni ----------
function pilihSeller(b) {
  const l = susunSeller(sellersOf(b.ItemID)), f = sellerOf(b);
  if (!l.length) return can('editItem') ? '<button class="selb" onclick="S.tab=\'set\';bukaEdit(\'' + b.ItemID + '\')">Belum ada seller · tambah</button>' : '<span class="red small">Belum ada seller</span>';
  return '<select class="selx" aria-label="Seller bulan ni" onchange="beliDari(\'' + b.ID + '\',this.value)">' + l.map(s => '<option value="' + esc(s.ID) + '" ' + (s === f ? 'selected' : '') + '>' + (s.Fav === true ? '★ ' : '') + esc(s.Nama) + (hargaOf(s) ? ' · ' + rm(hargaOf(s)) : '') + (s.Nota ? ' · ' + esc(s.Nota) : '') + '</option>').join('') + '</select>';
}
function beliDari(buyId, sellerId) {
  const b = S.data.buy.find(x => x.ID === buyId); S.sel = b.ItemID;
  return (bolehSeller() ? act('beliDari', [{ buyId: buyId, sellerId: sellerId }]) : act('setFavSeller', b.ItemID, sellerId)).catch(() => render());
}

// ---------- Cadangan: kedai paling sikit = shipping paling jimat ----------
/** Pulangkan {kini, baru, guna:[{b, dari, ke}], beza, kedai} . guna = item yang perlu tukar seller. */
function cadang(pend) {
  const L = pend.map(b => ({ b: b, kini: sellerOf(b), ops: susunSeller(sellersOf(b.ItemID)) })).filter(x => x.ops.length), K = {};
  L.forEach(x => { x.m = {}; x.ops.forEach(s => { const k = kunciKedai(s.Nama); if (!x.m[k]) x.m[k] = s; K[k] = 1; }); x.m[kunciKedai(x.kini.Nama)] = x.kini; });
  const kini = {}; L.forEach(x => { kini[kunciKedai(x.kini.Nama)] = 1; });
  const n0 = Object.keys(kini).length, cukup = set => L.every(x => Object.keys(x.m).some(k => set[k]));
  const agih = set => { const g = []; let beza = 0, tahu = true;
    L.forEach(x => { if (set[kunciKedai(x.kini.Nama)]) return; const ke = Object.keys(x.m).filter(k => set[k]).map(k => x.m[k]).sort((a, b) => (b.Fav === true) - (a.Fav === true) || (a.Nota ? 1 : 0) - (b.Nota ? 1 : 0) || (hargaOf(a) || 1e9) - (hargaOf(b) || 1e9))[0];
      g.push({ b: x.b, dari: x.kini, ke: ke }); if (hargaOf(ke) && hargaOf(x.kini)) beza += (hargaOf(ke) - hargaOf(x.kini)) * (Number(x.b.Qty) || 1); else tahu = false; });
    return { guna: g, beza: beza, tahu: tahu, nota: g.filter(y => y.ke.Nota).length, set: set }; };
  const ks = Object.keys(K), calon = [];
  if (ks.length <= 12) { let min = 99; for (let m = 1; m < 1 << ks.length; m++) { let c = 0; const set = {}; ks.forEach((k, i) => { if (m >> i & 1) { set[k] = 1; c++; } }); if (c > min || !cukup(set)) continue; if (c < min) { min = c; calon.length = 0; } calon.push(set); } }
  else { const set = {}; let baki = L.slice(); while (baki.length) { const k = ks.filter(z => !set[z]).sort((a, b) => baki.filter(x => x.m[b]).length - baki.filter(x => x.m[a]).length || (kini[b] || 0) - (kini[a] || 0))[0]; set[k] = 1; baki = baki.filter(x => !x.m[k]); }
    ks.forEach(k => { if (set[k]) { delete set[k]; if (!cukup(set)) set[k] = 1; } }); calon.push(set); }
  const r = calon.map(agih).sort((a, b) => a.nota - b.nota || a.guna.length - b.guna.length || a.beza - b.beza)[0];
  return r ? Object.assign(r, { kini: n0, baru: Object.keys(r.set).length, n: L.length }) : { kini: 0, baru: 0, n: 0, guna: [] };
}
function cadangKad(pend) {
  const c = S._cadang = cadang(pend); if (c.n < 2 || !bolehSeller()) return '';
  if (c.baru >= c.kini) return '<div class="tutup buka jimat"><span><b>✓ Dah paling jimat shipping:</b> ' + c.n + ' item, ' + c.kini + ' kedai.</span></div>';
  return '<div class="tutup"><span><b>Jimat shipping: boleh beli dari ' + c.baru + ' kedai sahaja</b> (sekarang ' + c.kini + ')' + c.guna.map(g => '<br>' + esc(item(g.b.ItemID).Nama) + ': ' + esc(g.dari.Nama) + (hargaOf(g.dari) ? ' ' + rm(hargaOf(g.dari)) : '') + ' → <b>' + esc(g.ke.Nama) + '</b>' + (hargaOf(g.ke) ? ' ' + rm(hargaOf(g.ke)) : '') + (g.ke.Nota ? ' <span class="red">(' + esc(g.ke.Nota) + ')</span>' : '')).join('') +
    '<br><span class="small">' + (c.tahu ? (Math.abs(c.beza) < .005 ? 'Harga barang sama.' : 'Harga barang ' + (c.beza > 0 ? 'naik ' : 'turun ') + rm(Math.abs(c.beza)) + '. Banding dengan kos shipping.') : 'Ada seller belum ada harga, jadi beza harga tak dapat dikira.') + '</span></span><button class="btn" onclick="gunaCadang()">Guna cadangan</button></div>';
}
function gunaCadang() { const c = S._cadang; act('beliDari', c.guna.map(g => ({ buyId: g.b.ID, sellerId: g.ke.ID }))).then(() => toast('Seller bulan ni ditukar ✓ Favourite tak berubah')).catch(() => {}); }
