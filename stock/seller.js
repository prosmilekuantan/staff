// ===== Seller: panel edit di kanan, harga, seller tak boleh beli, pilihan bulan ni, cadangan jimat shipping (server: Seller.gs) =====
const bolehSeller = () => S.data.sv >= 2;                                   // Seller.gs dah dipasang di server?
const mati = s => s.Mati === true;
const habis = s => !!s.Habis && String(s.Habis).slice(0, 7) === String(S.data.today).slice(0, 7);   // habis stok: bulan depan boleh dipilih semula sendiri
function matiOf(id) { return S.data.sellers.filter(s => s.ItemID === id && mati(s)); }
function sellerOf(b) { return b.NamaLain ? { ID: '', ItemID: b.ItemID, Nama: b.Kedai, LastPrice: b.HargaSeunit, Jenis: 'Shopee' } : (b.SellerID && sellersOf(b.ItemID).find(s => s.ID === b.SellerID && !habis(s))) || favOf(b.ItemID); }   // pilihan bulan ni, kalau tiada: favourite
const kunciKedai = n => String(n || '').trim().toLowerCase();
const hargaOf = s => s && Number(s.LastPrice) > 0 ? Number(s.LastPrice) : 0;
const rm = n => 'RM ' + Number(n).toFixed(2);
function susunSeller(l) { return l.slice().sort((a, b) => habis(a) - habis(b) || (b.Fav === true) - (a.Fav === true) || !!b.FavLama - !!a.FavLama || (hargaOf(a) || 1e9) - (hargaOf(b) || 1e9)); }

// ---------- Link Shopee: mesti link BARANG, bukan link order ----------
function semakLink(t) {
  t = String(t || '').trim(); if (!t) return { ok: true, link: '' };
  if (/shopee\.[a-z.]+\/(user|buyer|cart|checkout)\b/i.test(t)) return { err: 'Ini link ORDER, bukan link barang. Dalam page order tu, tekan gambar barang dulu, kemudian copy link page barang.' };
  if (!/^https?:\/\//i.test(t)) { if (/^[\w.-]+\.[a-z]{2,}\//i.test(t)) t = 'https://' + t; else return { err: 'Link tak lengkap. Copy penuh dari atas browser, bermula https://' }; }
  if (/^https?:\/\/(www\.)?shopee\.[a-z.]+\//i.test(t) && /(-i\.\d+\.\d+|\/product\/\d+\/\d+)/.test(t)) t = t.split(/[?#]/)[0];   // buang ekor tracking
  return { ok: true, link: t };
}

function perluGs() { return bolehSeller() ? '' : '<div class="info" style="background:#fff6da;color:#5c4500">Semak stok, harga, supplier dental dan tickbox keluar lepas fail <b>Seller.gs</b> dipasang di server (sekali sahaja).</div>'; }

// ---------- Panel kanan (Setting › ✎) ----------
function bukaEdit(id) { S.editId = id; S.sform = null; S.matiBuka = false; delete S.photo.e; render(); const p = document.getElementById('epanel'); if (p) p.scrollTop = 0; }
function tutupEdit() { S.editId = null; S.sform = null; delete S.photo.e; render(); }
/** Buka / tutup borang seller. Isi borang lama dibuang supaya tak terbawa ke seller lain; Butiran item kekal. */
function formS(x) { document.querySelectorAll('#view [id^=sf]').forEach(e => e.removeAttribute('id')); S.sform = x; const z = S.data.sellers.find(q => q.ID === x); S.sj = z && z.Jenis === 'Supplier' ? 'Supplier' : 'Shopee'; rerender(); const n = x && document.getElementById('sfN'); if (n && !n.value) n.focus(); }
/** Panggil server, kemudian lukis semula tanpa hilang apa yang sedang ditaip dalam Butiran item. */
function actP() { return api.apply(null, arguments).then(d => { S.data = d; rerender(); }); }

function editPanel(it) {
  const l = susunSeller(sellersOf(it.ID)), x = matiOf(it.ID), sv = bolehSeller();
  let h = '<div class="epanel card" id="epanel"><div class="ephd">' + thumb(it) + '<b>' + esc(it.Nama) + (it.Unit ? ' <span class="small muted">(' + esc(it.Unit) + ')</span>' : '') + '</b><button class="sq" aria-label="Tutup" onclick="tutupEdit()">✕</button></div>' +
    '<div class="epb"><b class="ept">Seller</b>';
  if (!sv) h += '' + perluGs() + '';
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
    '<b>' + esc(s.Nama) + '</b><span class="hrg">' + (hargaOf(s) ? rm(hargaOf(s)) + (it.Unit ? '<small>/' + esc(it.Unit) + '</small>' : '') : '<small>tiada harga</small>') + '</span>' + (bolehSeller() ? '<button class="link small" style="text-decoration:underline" onclick="formS(\'' + s.ID + '\')">Edit</button>' : '') + '</div>' + '<div class="small muted">' + jenisTeks(s) + lastBeli(s) + '</div>' +
    (s.Option || s.Nota ? '<div class="small muted">' + [s.Option ? 'Option: ' + esc(s.Option) : '', s.Nota ? esc(s.Nota) : ''].filter(String).join(' · ') + '</div>' : '') +
    '<div class="sl2">' + (bolehSeller() ? tickHabis(s) + tickMati(s) : '') + '<span style="margin-left:auto"></span>' + pautan(s, it) +
    (bolehSeller() ? '' : '<button class="link red" onclick="if(confirm(\'Buang seller ni?\'))actP(\'removeSeller\',\'' + s.ID + '\')">Buang</button>') + '</div></div>';
}
function tickHabis(s) { return '<label class="tickm ' + (habis(s) ? 'red' : '') + '" onclick="event.stopPropagation()"><input type="checkbox" ' + (habis(s) ? 'checked' : '') + ' onchange="tandaHabis(\'' + s.ID + '\',this.checked)">Habis stok' + (habis(s) ? ' · ' + Number(s.Habis.slice(8, 10)) + '/' + Number(s.Habis.slice(5, 7)) : '') + '</label>'; }
function tandaHabis(id, on) { const s = S.data.sellers.find(x => x.ID === id); actP('habisSeller', id, on).then(() => { const f = favOf(s.ItemID); toast(on ? s.Nama + ' habis stok. ' + (habis(f) ? 'Tiada seller lain untuk item ni!' : 'Tukar ke ' + f.Nama) : s.Nama + ' ada stok semula ✓', on && habis(f)); }); }
function tickMati(s) { return '<label class="tickm"><input type="checkbox" ' + (mati(s) ? 'checked' : '') + ' onchange="tandaMati(\'' + s.ID + '\',this.checked)">Tak boleh beli</label>'; }

function borangSeller(it, s, draf) {
  const n = {}; S.data.sellers.forEach(x => { if (!mati(x)) n[String(x.Nama).trim()] = 1; }); s = s || {}; const sup = S.sj === 'Supplier', f = (id, l, v, ph, w, x) => '<label class="f" style="flex:1 1 ' + w + 'px">' + l + '<input id="' + id + '" value="' + esc(v) + '" placeholder="' + ph + '" ' + (x || '') + '></label>';
  return '<div class="srow form">' + (!bolehSeller() ? '' : '<div class="bar"><button class="chip ' + (sup ? '' : 'on') + '" onclick="S.sj=\'Shopee\';rerender()">Shopee</button><button class="chip ' + (sup ? 'on' : '') + '" onclick="S.sj=\'Supplier\';rerender()">Supplier dental</button></div>') + '<div class="row-wrap">' +
    f('sfN', sup ? 'Nama company' : 'Nama kedai', s.Nama, sup ? 'cth. ABC Dental Supply' : 'cth. Dr Supplies Official Store', 210, 'list="kedaiL" autocomplete="off" onchange="isiKenalan(this.value)"') +
    '<datalist id="kedaiL">' + Object.keys(n).sort().map(k => '<option value="' + esc(k) + '">').join('') + '</datalist>' +
    (sup ? f('sfS', 'Nama SA', s.SA, 'cth. Kak Lin', 130) + f('sfP', 'No. WhatsApp SA', s.Tel, 'cth. 012-345 6789', 150, 'inputmode="tel"') : f('sfL', 'Link barang di Shopee', s.Link, 'https://shopee.com.my/...-i.123.456', 260)) + '</div><div class="row-wrap">' +
    f('sfH', 'Harga (RM) se' + esc(it.Unit || 'unit'), hargaOf(s) ? hargaOf(s).toFixed(2) : '', 'cth. 13.99', 110, 'inputmode="decimal"') + f('sfO', sup ? 'Kod / brand (tak wajib)' : 'Option (tak wajib)', s.Option, sup ? 'cth. 3M, kod 1234' : 'cth. Size M, Biru', 150) + f('sfT', 'Nota (tak wajib)', s.Nota, sup ? 'cth. min order RM200, 30 hari' : 'cth. Dr tak suka, nipis', 170) + '</div>' +
    (s.ID ? '' : '<label class="tickm"><input type="checkbox" id="sfF" ' + (S.sfF === false ? '' : 'checked') + ' onchange="S.sfF=this.checked">Jadikan favourite</label>') +
    '<div class="bar"><button class="btn" onclick="hantarSeller(\'' + it.ID + '\',\'' + (s.ID || '') + '\',\'' + (draf || '') + '\')">Simpan seller</button><button class="btn ghost" onclick="formS(null)">Batal</button>' +
    (s.ID ? '<button class="link red" style="margin-left:auto" onclick="actP(\'removeSeller\',\'' + s.ID + '\')">Padam</button>' : '') + '</div></div>';
}
/** Company sama dah pernah didaftar → isi SA dan nombor sendiri. */
function isiKenalan(n) { const z = S.data.sellers.find(x => kunciKedai(x.Nama) === kunciKedai(n) && x.Jenis === 'Supplier'); if (!z) return; if (S.sj !== 'Supplier') { S.sj = 'Supplier'; rerender(); } const a = document.getElementById('sfS'), b = document.getElementById('sfP'); if (!a.value) a.value = z.SA || ''; if (!b.value) b.value = z.Tel || ''; }
function hantarSeller(itemId, id, draf) {
  const sup = S.sj === 'Supplier', nama = val('sfN').trim(), L = sup ? { link: '' } : semakLink(val('sfL')), h = val('sfH').replace(/rm/i, '').replace(/,/g, '').trim(), tel = val('sfP').replace(/\D/g, '');
  if (!nama) return toast(sup ? 'Isi nama company dulu.' : 'Isi nama kedai dulu.', true);
  if (L.err) return toast(L.err, true);
  if (sup && tel && tel.length < 9) return toast('No. WhatsApp tak lengkap.', true);
  if (h && !(Number(h) > 0)) return toast('Harga mesti nombor, cth. 13.99', true);
  if (!bolehSeller()) return api('addSeller', itemId, nama, L.link, val('sfO')).then(d => { S.data = d; formS(null); toast('Seller disimpan ✓'); }).catch(() => {});
  return api('simpanSeller', { ID: id, ItemID: itemId, Jenis: S.sj, Nama: nama, Link: L.link, SA: val('sfS').trim(), Tel: val('sfP').trim(), Harga: h, Option: val('sfO'), Nota: val('sfT'), Fav: !id && S.sfF !== false }).then(d => {
    S.data = d; S.sfF = true; const z = d.sellers.find(x => x.ItemID === itemId && kunciKedai(x.Nama) === kunciKedai(nama)); formS(null); toast('Seller disimpan ✓');
    if (draf && z) { S.dd = null; return act('beliDari', [{ buyId: draf, sellerId: z.ID, semak: 'ada' }]); }
  }).catch(() => {});
}

// ---------- Jenis seller, pautan, last beli ----------
const isSup = s => !!s && s.Jenis === 'Supplier';
const jenisTeks = s => isSup(s) ? 'Supplier' + (s.SA ? ' · SA ' + esc(s.SA) : '') + (s.Tel ? ' · ' + esc(s.Tel) : '') + ' · ' : '';
const hariSejak = t => t ? Math.round((Date.parse(S.data.today) - Date.parse(String(t).slice(0, 10))) / 864e5) : null;
const hariLama = () => Number(S.hariLama) || 365;
const tkh = t => Number(t.slice(8, 10)) + '/' + Number(t.slice(5, 7)) + '/' + t.slice(2, 4);
function lastBeli(s) { const h = hariSejak(s.LastBuy); return h === null ? 'Belum pernah beli' : h > hariLama() ? '<span class="red">Last beli ' + tkh(s.LastBuy) + ' · ' + h + ' hari</span>' : 'Last beli ' + tkh(s.LastBuy); }
function wa(s, baris) { let t = String(s.Tel || '').replace(/\D/g, ''); if (!t) return ''; if (t[0] === '0') t = '6' + t;
  return 'https://wa.me/' + t + '?text=' + encodeURIComponent('Salam' + (s.SA ? ' ' + s.SA : '') + ', saya dari Klinik Pergigian PROSmile Kuantan. ' + (baris.order ? 'Nak order:' : 'Barang ni ada stok? Berapa harga sekarang?') + '\n' + baris.map(x => '- ' + x).join('\n')); }
const cariShopee = it => 'https://shopee.com.my/search?keyword=' + encodeURIComponent(it.Nama);
const url = (s, it, q) => isSup(s) ? wa(s, [it.Nama + (s.Option ? ' (' + s.Option + ')' : '') + (q ? ' x ' + q + ' ' + (it.Unit || '') : '')]) : s.Link || '';
function pautan(s, it) { const a = url(s, it); return a ? '<a target="_blank" rel="noopener" href="' + esc(a) + '">' + (isSup(s) ? 'WhatsApp SA ↗' : 'Buka Shopee ↗') + '</a>' : '<span class="red">' + (isSup(s) ? 'Tiada nombor' : 'Tiada link') + '</span>'; }

function tandaMati(id, on) {
  const s = S.data.sellers.find(x => x.ID === id), k = kunciKedai(s.Nama), lain = S.data.sellers.filter(x => x.ID !== id && kunciKedai(x.Nama) === k && mati(x) !== on && S.data.items.some(i => i.ID === x.ItemID));
  const buat = semua => { closeDlg(); actP('matiSeller', id, on, semua).then(() => toast(on ? s.Nama + ' tak keluar lagi dalam senarai ✓' : s.Nama + ' boleh dibeli semula ✓')).catch(() => rerender()); };
  if (!lain.length) return buat(false);
  S._mati = buat; rerender();
  dlg('<b style="font-size:16px">' + esc(s.Nama) + '</b><div>Kedai ni ada untuk ' + lain.length + ' item lain juga: <span class="muted">' + lain.slice(0, 6).map(x => esc(item(x.ItemID).Nama)).join(', ') + (lain.length > 6 ? '…' : '') + '</span></div>' +
    '<button class="btn" onclick="S._mati(true)">' + (on ? 'Tak boleh beli langsung (semua item)' : 'Boleh beli semula (semua item)') + '</button><button class="btn out" onclick="S._mati(false)">Item ni sahaja</button><button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>');
}

// ---------- Buying List = draf: buka seller, semak stok, tukar seller ----------
function bukaDd(id) { S.dd = S.dd === id ? null : id; S.sform = null; render(); }
function pilihSeller(b) {
  const f = sellerOf(b), on = S.dd === b.ID; if (b.NamaLain) return '<span class="small">' + esc(b.Kedai) + '</span>';
  return '<button class="selb ' + (f ? 'ada' : '') + '" aria-expanded="' + on + '" onclick="bukaDd(\'' + b.ID + '\')"><span>' + (f ? (f.Fav === true ? '★ ' : '') + esc(f.Nama) + (hargaOf(f) ? ' · ' + rm(hargaOf(f)) : '') : 'Belum ada seller') + '</span><i>' + (on ? '▴' : '▾') + '</i></button>';
}
function semakSel(b) {
  const f = sellerOf(b), l = sellersOf(b.ItemID), z = l.filter(habis); if (b.NamaLain || !bolehSeller()) return '<span class="small muted">—</span>';
  if (!f) return '<span class="small muted">Daftar seller dulu</span>';
  if (habis(f)) return '<span class="badge b-r">Semua sold out</span>';
  if (b.Semak === 'ada') return '<button class="badge b-g bt" title="Tekan untuk semak semula" onclick="act(\'semakBeli\',\'' + b.ID + '\',\'\')">✓ Ada stok</button>';
  if (b.Semak === 'buka') return '<span class="ya"><button class="btn sm" onclick="act(\'semakBeli\',\'' + b.ID + '\',\'ada\')">✓ Ada</button><button class="btn danger sm" onclick="soldOut(\'' + b.ID + '\')">Sold out</button></span>';
  return '<span class="small muted">Belum semak' + (z.length ? '<br><span class="red">' + esc(z[0].Nama) + ' sold out</span>' : '') + '</span>';
}
/** Baris yang terbuka di bawah item: semua seller. Tekan seller = pilih + buka Shopee / WhatsApp. */
function ddBaris(b) {
  if (S.dd !== b.ID) return ''; const it = item(b.ItemID), l = susunSeller(sellersOf(b.ItemID)), f = sellerOf(b), semua = l.length && l.every(habis);
  let h = '<div class="ddx">' + (semua ? '<b class="red">Semua seller sold out. Cari seller baru di Shopee, kemudian daftar di bawah.</b>' : l.length ? '<span class="small muted">Tekan seller untuk pilih dan buka page barang.</span>' : '');
  l.forEach(s => { const a = url(s, it, b.Qty), dlm = '<span class="st">' + (s.Fav === true ? '★' : '☆') + '</span><span class="nmx"><b>' + esc(s.Nama) + '</b>' + (s.FavLama && s.Fav !== true ? ' <span class="tag y">Pernah favourite</span>' : '') + (habis(s) ? ' <span class="tag r">Sold out ' + tkh(s.Habis) + '</span>' : '') + '<br><span class="small muted">' + jenisTeks(s) + lastBeli(s) + (s.Option ? ' · ' + esc(s.Option) : '') + (s.Nota ? ' · <span style="color:#92400E">' + esc(s.Nota) + '</span>' : '') + '</span></span><b>' + (hargaOf(s) ? rm(hargaOf(s)) : '') + '</b><span class="go">' + (a ? (isSup(s) ? 'WhatsApp ↗' : 'Shopee ↗') : 'Tiada link') + '</span>';
    h += '<a class="ddl ' + (s === f && !habis(s) ? 'on' : '') + (habis(s) ? ' off' : '') + '" ' + (a ? 'href="' + esc(a) + '" target="_blank" rel="noopener"' : 'href="#"') + ' onclick="' + (a ? '' : 'event.preventDefault();') + 'pilihBuka(\'' + b.ID + '\',\'' + s.ID + '\')">' + dlm + '</a>'; });
  return h + (S.sform === 'baru' ? borangSeller(it, null, b.ID) : '<div class="bar" style="gap:16px"><button class="btn out sm" onclick="formS(\'baru\')">+ Daftar seller baru</button><a class="small" target="_blank" rel="noopener" href="' + esc(cariShopee(it)) + '">Cari "' + esc(it.Nama) + '" di Shopee ↗</a></div>') + '</div>';
}
function pilihBuka(buyId, sellerId) { setTimeout(() => { S.dd = null; const b = S.data.buy.find(x => x.ID === buyId); (bolehSeller() ? act('beliDari', [{ buyId: buyId, sellerId: sellerId, semak: 'buka' }]) : act('setFavSeller', b.ItemID, sellerId)).catch(() => render()); }, 60); }
/** Sold out: tanda seller, buka senarai supaya seller seterusnya boleh terus ditekan. */
function soldOut(buyId) {
  const b = S.data.buy.find(x => x.ID === buyId), s = sellerOf(b); S.dd = buyId; S.sform = null;
  act('habisSeller', s.ID, true).then(() => { const f = sellerOf(S.data.buy.find(x => x.ID === buyId)); if (habis(f)) formS('baru'); toast(habis(f) ? 'Semua seller sold out. Daftar seller baru.' : s.Nama + ' sold out. Cuba ' + f.Nama); });
}

// ---------- Setting › Seller: semua kedai dan supplier, last beli, buang yang lama ----------
function kedaiSemua() { const K = {}; S.data.sellers.forEach(s => { const k = kunciKedai(s.Nama), z = K[k] = K[k] || { k: k, Nama: s.Nama, sup: isSup(s), SA: s.SA, Tel: s.Tel, L: [], last: '', fav: 0, mati: true }; z.L.push(s); if (String(s.LastBuy || '') > z.last) z.last = s.LastBuy; if (s.Fav === true) z.fav++; if (!mati(s)) z.mati = false; }); return Object.values(K); }
function sellerView() {
  const A = kedaiSemua(), lama = z => { const h = hariSejak(z.last); return h !== null && h > hariLama(); }, F = { semua: () => true, shopee: z => !z.sup, sup: z => z.sup, lama: lama, belum: z => !z.last, mati: z => z.mati }, N = [['semua', 'Semua'], ['shopee', 'Shopee'], ['sup', 'Supplier dental'], ['lama', 'Lama tak beli'], ['belum', 'Belum pernah beli'], ['mati', 'Tak boleh beli']]; if (!bolehSeller()) return perluGs();
  S.sf = S.sf || 'semua'; S.ksel = S.ksel || {}; const l = A.filter(F[S.sf]).sort((a, b) => a.last < b.last ? -1 : a.last > b.last ? 1 : a.Nama < b.Nama ? -1 : 1), n = l.filter(z => S.ksel[z.k]).length, cols = 'grid-template-columns:32px minmax(200px,1.3fr) 130px minmax(180px,1.5fr) 190px';
  let h = '<div class="bar">' + N.map(x => '<button class="chip ' + (S.sf === x[0] ? 'on' : '') + '" onclick="S.sf=\'' + x[0] + '\';S.ksel={};render()">' + x[1] + ' (' + A.filter(F[x[0]]).length + ')</button>').join('') + '<label class="small muted" style="margin-left:auto">"Lama" = lebih <input id="hlm" inputmode="numeric" value="' + hariLama() + '" onchange="S.hariLama=this.value;render()" style="width:60px;padding:6px;border:1px solid #D1D5DB;border-radius:6px"> hari</label></div><div class="card tbl scroll">' +
    (n ? '<div class="pad bar" style="background:#fff9df"><b>' + n + ' seller dipilih</b><button class="btn danger" style="margin-left:auto" onclick="padamKedai()">Padam ' + n + ' seller</button></div>' : '') + '<div class="hd" style="' + cols + '"><div></div><div>SELLER</div><div>JENIS</div><div>ITEM</div><div>LAST BELI (PALING LAMA DULU)</div></div>';
  l.forEach(z => { const d = hariSejak(z.last); h += '<div class="rw ' + (S.ksel[z.k] ? 'sel' : '') + '" style="' + cols + '"><input type="checkbox" aria-label="Pilih ' + esc(z.Nama) + '" ' + (S.ksel[z.k] ? 'checked' : '') + ' onchange="S.ksel[\'' + esc(z.k).replace(/&#39;/g, "\\'") + '\']=this.checked;render()" style="width:20px;height:20px"><span><b>' + (z.fav ? '★ ' : '') + esc(z.Nama) + '</b>' + (z.mati ? ' <span class="tag r">Tak boleh beli</span>' : '') + (z.sup ? '<br><span class="small muted">SA ' + esc(z.SA || '—') + ' · ' + esc(z.Tel || 'tiada nombor') + '</span>' : '') + '</span><span class="small">' + (z.sup ? 'Supplier dental' : 'Shopee') + '</span><span class="small muted">' + z.L.map(s => esc(item(s.ItemID).Nama)).join(', ') + '</span><span class="small">' + (z.last ? tkh(z.last) + (lama(z) ? ' <span class="tag r">' + d + ' hari</span>' : ' <span class="muted">· ' + d + ' hari lepas</span>') : '<span class="muted">Belum pernah beli</span>') + '</span></div>'; });
  return h + (l.length ? '' : '<div class="pad muted">Tiada seller dalam senarai ni.</div>') + '</div>';
}
function padamKedai() { const L = kedaiSemua().filter(z => S.ksel[z.k]), ids = [].concat(...L.map(z => z.L.map(s => s.ID))), fav = L.filter(z => z.fav); S._pk = () => { closeDlg(); act('padamSeller', ids).then(() => { S.ksel = {}; render(); toast(L.length + ' seller dipadam ✓'); }); };
  dlg('<b style="font-size:16px">Padam ' + L.length + ' seller?</b><div>' + L.map(z => esc(z.Nama)).join(', ') + '</div><div class="small muted">Rekod belian lama dan ledger kekal.' + (fav.length ? ' <b class="red">' + fav.map(z => esc(z.Nama)).join(', ') + ' masih favourite.</b>' : '') + '</div><button class="btn danger" onclick="S._pk()">Ya, padam</button><button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>'); }

// ---------- Supplier dental dalam Checkout: order ikut WhatsApp, bayar ikut invois ----------
function supplierKad(idx) { const L = S._groups[S._order[idx]], s = sellerOf(L[0]), B = L.map(b => item(b.ItemID).Nama + (sellerOf(b).Option ? ' (' + sellerOf(b).Option + ')' : '') + ' x ' + b.Qty + ' ' + (item(b.ItemID).Unit || '')); B.order = true; const a = wa(s, B);
  return '<div class="vch"><div class="vt" id="jk_' + idx + '">' + teksKedai(idx) + '</div></div><div class="small muted">Supplier dental: bayar ikut invois. Bila invois sampai, upload di Pusat Accounting.</div>' + (a ? '<a class="btn out cb" target="_blank" rel="noopener" href="' + esc(a) + '">WhatsApp order kepada ' + esc(s.SA || 'SA') + ' ↗</a>' : '<span class="small red">Tiada nombor SA.</span>') + '<button class="btn" onclick="orderSup(' + idx + ')">Dah order</button>'; }
function orderSup(idx) { const k = S._order[idx]; act('orderSupplier', k, S._groups[k].map(b => b.ID)).then(() => toast('Order ' + k + ' direkod ✓ Tunggu di Terima Barang')); }

// ---------- Cadangan: kedai paling sikit = shipping paling jimat ----------
/** Pulangkan {kini, baru, guna:[{b, dari, ke}], beza, kedai} . guna = item yang perlu tukar seller. */
function cadang(pend) {
  const L = pend.map(b => ({ b: b, kini: sellerOf(b), ops: susunSeller(sellersOf(b.ItemID).filter(s => !habis(s))) })).filter(x => x.ops.length), K = {};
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

// ---------- Checkout: jumlah kedai, sasaran voucher, tambah barang ----------
const hargaBeli = b => Number(S.prices[b.ID]) > 0 ? Number(S.prices[b.ID]) : hargaOf(sellerOf(b));
function kiraKedai(idx) { const L = S._groups[S._order[idx]]; let t = 0, x = 0; L.forEach(b => { const h = hargaBeli(b); if (h && b.Qty !== '') t += h * Number(b.Qty); else x++; }); return { t: t, x: x }; }
function teksKedai(idx) { const k = S._order[idx], c = kiraKedai(idx), v = Number((S.sasar || {})[k]) || 0, d = v - c.t;
  return '<b>Jumlah ' + rm(c.t) + '</b>' + (c.x ? ' <span class="small muted">(' + c.x + ' item tiada harga)</span>' : '') + (v ? '<br>' + (d > 0.004 ? '<b class="red">Kurang ' + rm(d) + ' untuk voucher</b>' : '<b class="green">✓ Cukup untuk voucher</b>') : ''); }
function segarKedai(idx) { const e = document.getElementById('jk_' + idx); if (e) e.innerHTML = teksKedai(idx); }
function voucherKad(idx) { const k = S._order[idx]; S.sasar = S.sasar || {};
  return '<div class="vch"><div class="vt" id="jk_' + idx + '">' + teksKedai(idx) + '</div><label class="small muted">Target voucher RM <input inputmode="decimal" value="' + esc(S.sasar[k] || '') + '" oninput="S.sasar[S._order[' + idx + ']]=this.value;segarKedai(' + idx + ')" placeholder="cth. 200"></label></div>' + (bolehSeller() ? '<button class="btn out sm" onclick="tambahDlg(' + idx + ')">+ Tambah barang dari kedai ni</button>' : ''); }
function tambahDlg(idx) {
  const k = S._order[idx], kk = kunciKedai(k), dlm = {}; S.data.buy.forEach(b => { if (b.Status === 'Pending') dlm[b.ItemID] = 1; });
  const l = S.data.sellers.filter(s => kunciKedai(s.Nama) === kk && !mati(s) && !habis(s) && !dlm[s.ItemID]).map(s => ({ s: s, it: item(s.ItemID) })).filter(x => x.it.ID).sort((a, b) => (a.it.Stok - (a.it.Min || 0)) - (b.it.Stok - (b.it.Min || 0)));
  const ada = l.map(x => x.it.ID), lain = S.data.items.filter(i => !dlm[i.ID] && ada.indexOf(i.ID) < 0); S._tidx = idx; S._tl = l;
  const v = Number((S.sasar || {})[k]) || 0, d = v - kiraKedai(idx).t;
  dlg('<b style="font-size:17px">Tambah barang · ' + esc(k) + '</b>' + (v ? '<div id="tdK">' + teksTambah(d) + '</div>' : '') +
    '<div class="small muted"><b>BARANG STOK YANG KEDAI NI JUAL (paling hampir habis dulu)</b></div>' + (l.length ? l.map((x, i) => '<div class="tln"><span><b>' + esc(x.it.Nama) + '</b><br><span class="small ' + (isLow(x.it) ? 'red' : 'muted') + '">Stok ' + esc(x.it.Stok) + ' / min ' + esc(x.it.Min || '—') + ' · ' + (hargaOf(x.s) ? rm(hargaOf(x.s)) : 'tiada harga') + '</span></span><input id="tq_' + i + '" inputmode="numeric" placeholder="0" aria-label="Quantity ' + esc(x.it.Nama) + '" oninput="kiraTambah(' + d + ')">' + u(x.it) + '</div>').join('') : '<span class="small muted">Tiada rekod barang lain dari kedai ni.</span>') +
    '<div class="small muted" style="border-top:1px solid #E5E7EB;padding-top:10px"><b>BARANG LAIN</b></div><div class="row-wrap"><label class="f" style="flex:1 1 180px">Nama barang<input id="tbN" list="tbL" placeholder="Pilih dari Inventory atau taip baru" autocomplete="off"></label><label class="f" style="width:76px">RM seunit<input id="tbH" inputmode="decimal" oninput="kiraTambah(' + d + ')"></label><label class="f" style="width:60px">Qty<input id="tbQ" inputmode="numeric" value="1" oninput="kiraTambah(' + d + ')"></label></div><datalist id="tbL">' + lain.map(i => '<option value="' + esc(i.Nama) + '">').join('') + '</datalist><label class="tickm"><input type="checkbox" id="tbS">Bukan stok (barang lain, tak masuk Inventory)</label>' +
    '<button class="btn" onclick="hantarTambah()">Masukkan dalam checkout ni</button><button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>');
}
const teksTambah = d => d > 0.004 ? '<b class="red">Kurang ' + rm(d) + ' untuk voucher</b>' : '<b class="green">✓ Cukup untuk voucher</b>';
function kiraTambah(d) { const e = document.getElementById('tdK'); if (!e) return; S._tl.forEach((x, i) => { d -= (Number(val('tq_' + i)) || 0) * hargaOf(x.s); }); d -= (Number(val('tbH')) || 0) * (Number(val('tbQ')) || 0); e.innerHTML = teksTambah(d); }
function hantarTambah() {
  const k = S._order[S._tidx], L = S._tl.map((x, i) => ({ id: x.it.ID, qty: Number(val('tq_' + i)) || 0 })).filter(x => x.qty > 0), n = val('tbN').trim();
  if (n) { if (!(Number(val('tbQ')) > 0)) return toast('Isi quantity barang lain.', true); L.push({ lain: document.getElementById('tbS').checked, nama: n, harga: Number(val('tbH')) || '', qty: Number(val('tbQ')) }); }
  if (!L.length) return toast('Isi quantity sekurang-kurangnya satu barang.', true);
  closeDlg(); act('tambahVoucher', k, L).then(() => toast(L.length + ' barang ditambah ✓ Masuk sekali dalam Terima Barang'));
}

// ---------- Inventory: column Seller (owner sahaja). Tekan = tengok / daftar seller terus di situ ----------
function invSeller(it) {
  const l = sellersOf(it.ID), f = favOf(it.ID), on = S.idd === it.ID;
  return '<button class="selb ' + (f ? 'ada' : '') + '" aria-expanded="' + on + '" onclick="S.idd=' + (on ? 'null' : '\'' + it.ID + '\'') + ';S.sform=null;S.sj=\'Shopee\';render()' + (on || f ? '' : ';formS(\'baru\')') + '"><span>' + (f ? (f.Fav === true ? '★ ' : '') + esc(f.Nama) : '+ Daftar seller') + '</span>' + (l.length > 1 ? '<small class="muted">+' + (l.length - 1) + '</small>' : '') + '<i>' + (on ? '▴' : '▾') + '</i></button>';
}
function invSellerBuka(it) {
  if (S.idd !== it.ID) return ''; const l = susunSeller(sellersOf(it.ID)), x = matiOf(it.ID).length;
  return '<div class="ddx">' + perluGs() + l.map(s => S.sform === s.ID ? borangSeller(it, s) : barisSeller(it, s)).join('') +
    (S.sform === 'baru' ? borangSeller(it, null) : '<div class="bar" style="gap:16px"><button class="btn out sm" onclick="formS(\'baru\')">+ Daftar seller</button><a class="small" target="_blank" rel="noopener" href="' + esc(cariShopee(it)) + '">Cari "' + esc(it.Nama) + '" di Shopee ↗</a>' + (x ? '<span class="small muted">' + x + ' seller tak boleh beli: urus di Setting › ✎</span>' : '') + '</div>') + '</div>';
}
