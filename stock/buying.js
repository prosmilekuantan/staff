// ===== Buying List — senarai & seller, checkout, terima barang =====
function renderBuying() {
  const subs = [];
  if (can('checkout')) subs.push(['list', '1. Senarai & Seller'], ['co', '2. Checkout ikut Kedai']);
  else subs.push(['view', 'Senarai']);
  if (can('receive') || can('checkout')) subs.push(['rcv', (can('checkout') ? '3. ' : '') + 'Terima Barang · ' + buyLoc().filter(b => b.Status === 'Dibayar').length]);
  if (!subs.some(s => s[0] === S.sub)) S.sub = subs[0][0];
  const pend = buyLoc().filter(b => b.Status === 'Pending');
  let h = beliBar() + '<div class="bar">' + sortBar();
  if (can('checkout')) h += '<span style="margin-left:auto"></span><span class="badge b-y">' + pend.filter(b => b.Qty === '').length + ' tiada quantity</span>' +
    '<span class="badge b-r">' + pend.filter(b => !favOf(b.ItemID)).length + ' belum ada seller</span>';
  h += '</div><div class="bar">' + subs.map(s => '<button class="chip ' + (S.sub === s[0] ? 'on' : '') + '" onclick="S.sub=\'' + s[0] + '\';render()">' + esc(s[1]) + '</button>').join('') + '</div>';
  if (S.sub === 'list') return h + buyList(pend);
  if (S.sub === 'co') return h + buyCheckout(pend);
  if (S.sub === 'rcv') return h + receiveView();
  return h + renderBuyStaff();
}

// ---------- Tutup Buying List (server: TutupBeli.gs). Bulan baru buka sendiri ----------
function beliBar() {
  const k = S.data.beli, own = S.me.role === 'Owner'; if (!k) return '';
  const t = String(k.masa || ''), bila = t ? Number(t.slice(8, 10)) + '/' + Number(t.slice(5, 7)) : '';
  if (k.tutup) return '<div class="tutup"><span><b>Buying List ' + esc(k.nama) + ' dah ditutup' + (bila ? ' pada ' + bila : '') + '</b><br>' +
    (own ? 'Staf tak boleh tambah barang. Bulan depan ia buka sendiri.' : 'Barang baru boleh ditambah bulan depan. Kalau urgent, beritahu Dr dalam Chat.') + '</span>' + (own ? '<button class="btn out" onclick="tutupBeli(false)">Buka semula</button>' : '') + '</div>';
  return own ? '<div class="tutup buka"><span><b>Buying List ' + esc(k.nama) + ' masih dibuka</b><br>Staf boleh tambah barang.</span><button class="btn" onclick="tutupBeli(true)">Tutup Buying List</button></div>' : '';
}
function tutupBeli(t) {
  const n = S.data.beli.nama;
  if (!confirm(t ? 'Tutup Buying List ' + n + '?\n\nStaf tak boleh tambah barang lagi bulan ni, dan semua staf dapat noti.' : 'Buka semula Buying List ' + n + '?\n\nStaf boleh tambah barang semula dan dapat noti.')) return;
  act('beliTutup', t).then(() => toast('Buying List ' + n + (t ? ' ditutup ✓' : ' dibuka semula ✓')));
}

// ---------- 1. Senarai & Seller ----------
function buyList(pend) {
  const cols = 'grid-template-columns:36px minmax(200px,2fr) 130px 150px minmax(160px,1.3fr) 40px';
  if (!S.sel || !pend.some(b => b.ItemID === S.sel)) S.sel = pend[0] ? pend[0].ItemID : null;
  Object.keys(S.bsel).forEach(k => { if (!pend.some(b => b.ID === k)) delete S.bsel[k]; });
  const nSel = Object.keys(S.bsel).filter(k => S.bsel[k]).length, all = pend.length && nSel === pend.length;
  let h = '<div class="cols"><div class="main card tbl scroll">' +
    (nSel ? '<div class="pad bar" style="border:2px solid #111111;border-radius:12px 12px 0 0;background:#fff9df"><b>' + nSel + ' item dipilih</b>' +
      '<button class="link muted" onclick="S.bsel={};render()">Batal pilih</button>' +
      '<button class="btn danger" style="margin-left:auto" onclick="dropSelected()">Keluarkan ' + nSel + ' item</button></div>' : '') +
    '<div class="hd" style="' + cols + '"><input type="checkbox" aria-label="Pilih semua" ' + (all ? 'checked' : '') + ' onchange="selAll(this.checked)" style="width:20px;height:20px"><div>ITEM</div><div>KATEGORI</div><div>QUANTITY BELI</div><div>SELLER DIPILIH</div><div></div></div>';
  S._pend = pend;
  sorted(pend, x => x.ItemID).forEach(b => {
    const it = item(b.ItemID), f = favOf(b.ItemID), q = b.Qty === '' ? null : Number(b.Qty);
    h += '<div class="rw ' + (S.sel === b.ItemID || S.bsel[b.ID] ? 'sel' : '') + '" style="' + cols + '">' +
      '<input type="checkbox" aria-label="Pilih" ' + (S.bsel[b.ID] ? 'checked' : '') + ' onchange="S.bsel[\'' + b.ID + '\']=this.checked;render()" style="width:20px;height:20px">' +
      '<span class="nm">' + thumb(it) + '<button class="link" onclick="S.sel=\'' + b.ItemID + '\';render()">' + esc(it.Nama) + (b.Nota ? '<span class="note">' + esc(b.Nota) + '</span>' : '') + tagOf(b) + '</button></span>' +
      catChip(it.Kategori) +
      '<div class="qty"><button class="sq" onclick="act(\'setBuyQty\',\'' + b.ID + '\',' + Math.max(0, (q || 1) - 1) + ')">−</button>' +
      '<b style="color:' + (q == null ? '#B45309' : '#111827') + '">' + (q == null ? '?' : q) + '</b>' +
      '<button class="sq" onclick="act(\'setBuyQty\',\'' + b.ID + '\',' + ((q || 0) + 1) + ')">+</button><span class="small muted">' + u(it) + '</span></div>' +
      '<button class="seller" style="padding:8px 10px;' + (f ? '' : 'color:#991B1B;border-color:#FCA5A5;background:#FEF2F2') + '" onclick="S.sel=\'' + b.ItemID + '\';render()">' + (f ? '★ ' + esc(f.Nama) : 'Belum ada seller') + '</button>' +
      '<button class="sq" title="Keluarkan" onclick="if(confirm(\'Keluarkan dari Buying List?\'))act(\'dropBuy\',\'' + b.ID + '\')">✕</button></div>';
  });
  if (!pend.length) h += '<div class="pad muted">Tiada item pending bulan ni.</div>';
  h += '</div><div class="side card pad">';
  if (S.sel) {
    const it = item(S.sel), l = sellersOf(S.sel), b = buyOf(S.sel);
    h += '<div class="small muted"><b>PILIH SELLER UNTUK BULAN NI</b></div><div style="font-size:18px;font-weight:700">' + esc(it.Nama) + '</div>' +
      '<div class="muted">' + esc(it.Kategori) + ' · Quantity: <b>' + (b && b.Qty !== '' ? esc(b.Qty) : '?') + u(it) + '</b></div>';
    if (!l.length) h += '<div class="badge b-r" style="border-radius:8px">Belum ada seller. Tambah di Setting.</div>';
    l.forEach(s => {
      h += '<button class="seller ' + (s.Fav === true ? 'fav' : '') + '" onclick="act(\'setFavSeller\',\'' + S.sel + '\',\'' + s.ID + '\')">' +
        '<span class="star">' + (s.Fav === true ? '★' : '☆') + '</span><span style="flex:1"><b>' + esc(s.Nama) + '</b><br><span class="small muted">' + (s.Fav === true ? 'Favourite' : 'Tekan untuk jadikan favourite') +
        (priceTag(s) ? ' · ' + priceTag(s) : '') + (s.Option ? ' · <b>Option: ' + esc(s.Option) + '</b>' : '') + (s.Link ? ' · <a href="' + esc(s.Link) + '" target="_blank" onclick="event.stopPropagation()">Link</a>' : '') + '</span></span></button>';
    });
    if (can('editItem')) h += '<button class="link" style="color:#111111" onclick="S.tab=\'set\';S.editId=\'' + S.sel + '\';render()">Urus seller di Setting →</button>';
  }
  return h + '</div></div>';
}

function selAll(on) { S.bsel = {}; if (on) S._pend.forEach(b => { S.bsel[b.ID] = true; }); render(); }
function dropSelected() {
  const ids = Object.keys(S.bsel).filter(k => S.bsel[k]);
  if (!ids.length || !confirm('Keluarkan ' + ids.length + ' item dari Buying List?\nItem kekal dalam Inventory dan boleh di-request semula.')) return;
  act('dropBuyMany', ids).then(() => { S.bsel = {}; toast(ids.length + ' item dikeluarkan ✓'); });
}

// ---------- 2. Checkout ikut Kedai ----------
function buyCheckout(pend) {
  const groups = {}, order = [];
  pend.forEach(b => { const f = favOf(b.ItemID), k = f ? f.Nama : '__none'; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(b); });
  order.sort((a, b) => a === '__none' ? 1 : b === '__none' ? -1 : a < b ? -1 : 1);
  Object.keys(S.picked).forEach(k => { if (!groups[k]) delete S.picked[k]; });
  const picked = order.filter(k => S.picked[k]);
  S._order = order; S._groups = groups; S._picked = picked;
  let h = '<div class="info">Tick kedai yang dibayar sekali gus → isi harga seunit (pilihan) → upload screenshot "You have paid" → jumlah → akaun → Simpan.</div><div class="cols"><div class="main grid-cards">';
  order.forEach((k, idx) => {
    const none = k === '__none', on = !!S.picked[k];
    h += '<div class="card pad shop ' + (on ? 'picked' : '') + '" style="' + (none ? 'border-color:#FCA5A5' : '') + '"><div class="bar">' +
      (none ? '' : '<button class="tick ' + (on ? 'on' : '') + '" onclick="togglePick(' + idx + ')">' + (on ? '✓' : '') + '</button>') +
      '<b style="flex:1;font-size:16px">' + (none ? 'Belum ada seller' : esc(k)) + '</b><span class="badge" style="background:#F3F4F6">' + groups[k].length + ' item</span></div>';
    groups[k].forEach(b => {
      const it = item(b.ItemID), f = favOf(b.ItemID);
      h += '<div class="line" style="align-items:center"><span style="flex:1">' + esc(it.Nama) + ' <b>× ' + (b.Qty === '' ? '?' : esc(b.Qty)) + u(it) + '</b>' + tagOf(b) +
        (f && (f.Option || f.Link) ? '<br><span class="opt">' + (f.Option ? 'Option: <b>' + esc(f.Option) + '</b>' : '') + (f.Link ? (f.Option ? ' · ' : '') + '<a target="_blank" href="' + esc(f.Link) + '">Link item</a>' : '') + '</span>' : '') +
        (f && priceTag(f) ? '<br><span class="small muted">Lepas: ' + priceTag(f) + '</span>' : '') + '</span>' +
        (none ? '' : '<input inputmode="decimal" placeholder="RM/unit" aria-label="Harga seunit" value="' + esc(S.prices[b.ID] || '') + '" oninput="S.prices[\'' + b.ID + '\']=this.value" style="width:84px;padding:6px;border:1px solid #D1D5DB;border-radius:6px">') + '</div>';
    });
    if (none) h += '<span class="small red">Tambah seller di Setting dulu.</span>';
    else { const f = favOf(groups[k][0].ItemID); h += f && f.Link ? '<a class="btn out" style="display:flex;align-items:center;justify-content:center;text-decoration:none" target="_blank" href="' + esc(f.Link) + '">Buka kedai di Shopee</a>' : ''; }
    h += '</div>';
  });
  if (!order.length) h += '<div class="card pad muted">Semua item bulan ni dah dibayar.</div>';
  return h + '</div><div class="side">' + payPanel(picked) + paidList() + '</div></div>';
}

function togglePick(i) { const k = S._order[i]; S.picked[k] = !S.picked[k]; render(); }

function payPanel(picked) {
  const p = S.pay, ready = picked.length && p.file && Number(p.amount) > 0 && ((p.cara === 'Expenses' && p.akaun) || (p.cara === 'Claim' && p.sumber));
  const pill = (on, js, label) => '<button class="chip ' + (on ? 'on' : '') + '" onclick="' + js + ';render()">' + label + '</button>';
  let h = '<div class="card pad" style="border:2px solid #111111;display:flex;flex-direction:column;gap:12px"><div class="small muted"><b>REKOD BAYARAN</b></div>' +
    '<div style="font-weight:700;font-size:16px">' + picked.length + ' kedai dipilih</div><div class="small muted">' + (picked.length ? picked.map(esc).join(' · ') : 'Tick kedai di sebelah.') + '</div>' +
    '<label class="f">1. Screenshot Shopee "You have paid"<input type="file" accept="image/*" onchange="pickFile(this)"></label>' +
    (p.file ? '<span class="small green"><b>✓ ' + esc(p.file.name) + '</b></span>' : '') +
    '<label class="f">Jumlah dibayar (RM)<input inputmode="decimal" value="' + esc(p.amount || '') + '" oninput="S.pay.amount=this.value" onchange="render()" placeholder="cth. 150.00"></label>' +
    '<div class="small muted">2. Cara bayar</div><div class="bar">' +
    pill(p.cara === 'Expenses', "S.pay.cara='Expenses'", 'Expenses (company)') + pill(p.cara === 'Claim', "S.pay.cara='Claim'", 'Claim (duit sendiri)') + '</div>';
  if (p.cara === 'Expenses') h += '<div class="bar small muted">Akaun: ' + pill(p.akaun === '8065', "S.pay.akaun='8065'", '8065 (klinik)') + pill(p.akaun === '0244', "S.pay.akaun='0244'", '0244 (lab)') + '</div>';
  if (p.cara === 'Claim') h += '<div class="bar small muted">Bayar guna: ' + pill(p.sumber === 'Duit sendiri', "S.pay.sumber='Duit sendiri'", 'Duit sendiri') + pill(p.sumber === 'SPayLater', "S.pay.sumber='SPayLater'", 'SPayLater') + '</div>';
  return h + '<button class="btn" ' + (ready ? '' : 'disabled') + ' onclick="savePay()">' + (ready ? 'Simpan bayaran (' + picked.length + ' kedai)' : 'Pilih kedai, screenshot, jumlah & cara bayar') + '</button></div>';
}

function pickFile(inp) {
  const f = inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { S.pay.file = { name: f.name, mime: f.type, data: String(r.result).split(',')[1] }; render(); };
  r.readAsDataURL(f);
}

function savePay() {
  const lines = [];
  S._picked.forEach(k => S._groups[k].forEach(b => lines.push({ buyId: b.ID, shop: k, price: S.prices[b.ID] || '' })));
  const p = S.pay;
  act('saveCheckout', { lines: lines, shops: S._picked, amount: p.amount, cara: p.cara, akaun: p.akaun, sumber: p.sumber, file: p.file })
    .then(() => { S.pay = {}; S.picked = {}; S.prices = {}; toast('Checkout disimpan ✓ — item kini di "Terima Barang"'); });
}

function paidList() {
  let h = '<div class="card pad" style="display:flex;flex-direction:column;gap:8px"><div class="small muted"><b>CHECKOUT BULAN NI → masuk Ledger</b></div>';
  if (!S.data.checkouts.length) h += '<span class="small muted">Belum ada.</span>';
  S.data.checkouts.slice().reverse().forEach(c => {
    h += '<div style="border-top:1px solid #F3F4F6;padding-top:8px"><b class="small">' + esc(String(c.Tarikh).slice(0, 10)) + ' · ' + esc(c.BilKedai) + ' kedai · RM ' + Number(c.Jumlah).toFixed(2) + '</b><br>' +
      '<span class="small muted">' + (c.Cara === 'Expenses' ? 'Akaun ' + esc(c.Akaun) : 'Claim · ' + esc(c.Sumber)) + ' · ' + esc(c.Kedai) + '</span><br>' +
      '<span class="small" style="color:#92400E"><b>⏳ ' + esc(c.Statement) + '</b></span> · <a class="small" target="_blank" href="' + esc(c.Screenshot) + '">Bukti</a>' + refundLine(c) + '</div>';
  });
  return h + '</div>';
}

// Seller cancel → refund. Owner boleh betulkan RM dan tanda dah masuk.
function refundLine(c) {
  if (!c.RefundStatus) return '';
  const rm = c.RefundRM === '' ? 'RM ? (tiada harga)' : 'RM ' + Number(c.RefundRM).toFixed(2);
  if (c.RefundStatus === 'Dah masuk') return '<br><span class="small green"><b>↩ Refund dah masuk · ' + rm + '</b></span>';
  return '<div class="refund"><b>↩ Refund belum masuk · ' + rm + '</b>' + (S.me.role === 'Owner' ?
    '<span class="bar"><button class="link" onclick="editRefund(\'' + c.ID + '\')">Edit RM</button><button class="btn out sm" onclick="refundIn(\'' + c.ID + '\')">Tanda refund dah masuk</button></span>' : '') + '</div>';
}
function editRefund(id) {
  const c = S.data.checkouts.find(x => x.ID === id), n = prompt('Nilai refund (RM)?', c.RefundRM);
  if (n === null || (n !== '' && isNaN(Number(n)))) return;
  act('setRefund', id, { rm: n });
}
function refundIn(id) { if (confirm('Tanda refund dah masuk akaun?')) act('setRefund', id, { status: 'Dah masuk' }).then(() => toast('Refund ditanda dah masuk ✓')); }

// ---------- 3. Terima Barang ----------
function receiveView() {
  const wait = buyLoc().filter(b => b.Status === 'Dibayar');
  const done = buyLoc().filter(b => b.Status === 'Diterima');
  Object.keys(S.rsel).forEach(k => { if (!wait.some(b => b.ID === k)) delete S.rsel[k]; });
  const nSel = Object.keys(S.rsel).filter(k => S.rsel[k]).length;
  const cols = 'grid-template-columns:36px minmax(200px,2fr) 120px 170px 200px';
  let h = '<div class="info">Bila barang sampai: semak quantity yang betul-betul sampai, tekan <b>Diterima</b>. Stok dalam Inventory naik sendiri.</div>';
  h += '<div class="card tbl scroll">' + (nSel ? '<div class="pad bar" style="border:2px solid #111111;border-radius:12px 12px 0 0;background:#fff9df"><b>' + nSel + ' item dipilih</b>' +
    '<button class="link muted" onclick="S.rsel={};render()">Batal pilih</button><button class="btn" style="margin-left:auto" onclick="receiveSelected()">Terima ' + nSel + ' item</button></div>' : '') +
    '<div class="hd" style="' + cols + '"><input type="checkbox" aria-label="Pilih semua" onchange="rcvAll(this.checked)" style="width:20px;height:20px"><div>ITEM</div><div>DIPESAN</div><div>SAMPAI (BOLEH TUKAR)</div><div></div></div>';
  S._wait = wait;
  sorted(wait, x => x.ItemID).forEach(b => {
    const it = item(b.ItemID), co = S.data.checkouts.find(c => c.ID === b.CheckoutID);
    h += '<div class="rw ' + (S.rsel[b.ID] ? 'sel' : '') + '" style="' + cols + '">' +
      '<input type="checkbox" aria-label="Pilih" ' + (S.rsel[b.ID] ? 'checked' : '') + ' onchange="S.rsel[\'' + b.ID + '\']=this.checked;render()" style="width:20px;height:20px">' +
      '<span class="nm">' + thumb(it) + '<span><b>' + esc(it.Nama) + '</b>' + (co ? '<span class="note" style="color:#4B5563">Dibayar ' + esc(String(co.Tarikh).slice(0, 10)) + ' · ' + esc(b.Kedai || co.Kedai) + '</span>' : '') + tagOf(b) + '</span></span>' +
      '<span>' + esc(b.Qty) + u(it) + '</span>' +
      '<label class="f" style="flex-direction:row;align-items:center;gap:6px"><input id="rc_' + b.ID + '" inputmode="numeric" value="' + esc(b.Qty) + '" style="width:80px">' + u(it) + '</label>' +
      '<span class="bar" style="flex-wrap:nowrap"><button class="btn out" onclick="receiveOne(\'' + b.ID + '\')">Diterima</button>' +
      (can('receive') ? '<button class="btn danger sm" onclick="cancelDlg(\'' + b.ID + '\')">Seller cancel</button>' : '') + '</span></div>';
  });
  if (!wait.length) h += '<div class="pad muted">Tiada barang yang sedang ditunggu.</div>';
  h += '</div>';
  if (done.length) {
    h += '<div class="card pad" style="display:flex;flex-direction:column;gap:6px"><div class="small muted"><b>DAH DITERIMA BULAN NI</b></div>';
    done.forEach(b => {
      const it = item(b.ItemID), short = Number(b.Qty) - Number(b.DiterimaQty);
      h += '<div class="line"><span>' + esc(it.Nama) + ' · ' + esc(b.DiterimaQty) + u(it) + ' <span class="small muted">(' + esc(String(b.DiterimaTarikh).slice(0, 10)) + ', ' + esc(b.DiterimaOleh) + ')</span></span>' +
        (short > 0 ? '<span class="badge b-r">Kurang ' + short + u(it) + (b.BakiTindakan === 'Buying List' ? ' · baki masuk Buying List' : b.BakiTindakan === 'Selesai' ? ' · selesai' : '') + '</span>' : '<span class="small green"><b>✓ Cukup</b></span>') + '</div>';
    });
    h += '</div>';
  }
  return h;
}

function rcvQty(id) { const e = document.getElementById('rc_' + id); return e ? Number(e.value) : 0; }
function rcvAll(on) { S.rsel = {}; if (on) S._wait.forEach(b => { S.rsel[b.ID] = true; }); render(); }
function receiveOne(id) { receiveList([{ id: id, qty: rcvQty(id) }], 'Diterima ✓ — stok dikemas kini'); }
function receiveSelected() {
  const list = Object.keys(S.rsel).filter(k => S.rsel[k]).map(id => ({ id: id, qty: rcvQty(id) }));
  receiveList(list, list.length + ' item diterima ✓');
}
// Sampai kurang dari quantity beli → tanya dulu: baki masuk Buying List atau anggap selesai
function receiveList(list, msg) {
  const short = list.filter(x => { const b = S.data.buy.find(r => r.ID === x.id); return b && x.qty < Number(b.Qty); });
  const go = baki => { closeDlg(); list.forEach(x => { if (short.indexOf(x) >= 0) x.baki = baki; }); act('receiveMany', list).then(() => { S.rsel = {}; render(); toast(msg); }); };
  if (!short.length) return go('');
  S._recv = go;
  dlg('<b style="font-size:16px">Barang sampai kurang</b><div class="small muted">' + short.map(x => { const b = S.data.buy.find(r => r.ID === x.id), it = item(b.ItemID);
    return esc(it.Nama) + ': sampai <b>' + x.qty + '</b> dari ' + esc(b.Qty) + u(it) + ' (kurang ' + (Number(b.Qty) - x.qty) + ')'; }).join('<br>') + '</div>' +
    '<button class="btn" onclick="S._recv(\'buy\')">Masuk Buying List<br><span class="small" style="font-weight:400">Baki dibeli semula</span></button>' +
    '<button class="btn out" onclick="S._recv(\'selesai\')">Anggap selesai<br><span class="small" style="font-weight:400">Tutup, tiada tindakan</span></button>' +
    '<button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>');
}
// Seller cancel: item masuk semula 1. Senarai, checkout ditanda refund belum masuk
function cancelDlg(id) {
  const b = S.data.buy.find(r => r.ID === id), it = item(b.ItemID), co = S.data.checkouts.find(c => c.ID === b.CheckoutID);
  const kedai = b.Kedai || (co && Number(co.BilKedai) === 1 ? co.Kedai : (favOf(b.ItemID) || {}).Nama || '');
  dlg('<b style="font-size:16px">Seller cancel?</b><div class="small muted">' + esc(it.Nama) + ' × ' + esc(b.Qty) + u(it) + (kedai ? ' dari <b>' + esc(kedai) + '</b>' : '') +
    '.<br>Item akan masuk semula ke Buying List dengan quantity sama.</div>' +
    '<label class="f">Order ID Shopee (jika ada)<input id="cxOrder" placeholder="cth. 2412150ABCDE"></label>' +
    '<button class="btn danger" onclick="closeDlg();act(\'sellerCancel\',\'' + id + '\',val(\'cxOrder\')).then(()=>toast(\'Seller cancel direkod ✓ — item masuk semula Buying List\'))">Ya, seller cancel</button>' +
    '<button class="link muted" style="text-align:center" onclick="closeDlg()">Batal</button>');
}

// ---------- Staff: senarai view sahaja ----------
function renderBuyStaff() {
  const cols = 'grid-template-columns:minmax(200px,2fr) 140px 110px 170px';
  let h = '<div class="info">Item yang akan dibeli bulan ni.</div><div class="card tbl"><div class="hd" style="' + cols + '"><div>ITEM</div><div>KATEGORI</div><div>QTY</div><div>STATUS</div></div>';
  sorted(buyLoc(), x => x.ItemID).forEach(b => {
    const it = item(b.ItemID);
    const st = b.Status === 'Diterima' ? ['b-b', '✓ Dah sampai'] : b.Status === 'Dibayar' ? ['b-y', '🚚 Dah beli, menunggu'] : ['b-g', 'Menunggu dibeli'];
    h += '<div class="rw" style="' + cols + '"><span class="nm">' + thumb(it) + '<b>' + esc(it.Nama) + tagOf(b) + '</b></span>' + catChip(it.Kategori) + '<span>' + (b.Qty === '' ? '?' : esc(b.Qty)) + u(it) + '</span><span class="badge ' + st[0] + '">' + st[1] + '</span></div>';
  });
  return h + '</div>';
}
