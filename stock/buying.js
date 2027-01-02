// ===== Buying List (draf + semak seller), rekod bayaran, refund, seller cancel =====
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
  const cols = 'grid-template-columns:32px minmax(170px,1.4fr) 116px 150px minmax(230px,1.5fr) 170px 40px';
  Object.keys(S.bsel).forEach(k => { if (!pend.some(b => b.ID === k)) delete S.bsel[k]; });
  const nSel = Object.keys(S.bsel).filter(k => S.bsel[k]).length, all = pend.length && nSel === pend.length;
  let h = perluGs() + cadangKad(pend) + '<div class="card tbl scroll drf">' +
    (nSel ? '<div class="pad bar" style="background:#fff9df"><b>' + nSel + ' item dipilih</b><button class="link muted" onclick="S.bsel={};render()">Batal pilih</button><button class="btn danger" style="margin-left:auto" onclick="dropSelected()">Keluarkan ' + nSel + ' item</button></div>' : '') +
    '<div class="hd" style="' + cols + '"><input type="checkbox" aria-label="Pilih semua" ' + (all ? 'checked' : '') + ' onchange="selAll(this.checked)" style="width:20px;height:20px"><div>ITEM</div><div>KATEGORI</div><div>QUANTITY</div><div>SELLER BULAN NI</div><div>SELLER STATUS</div><div></div></div>';
  S._pend = pend;
  sorted(pend, x => x.ItemID).slice().sort((a, b) => (a.Semak === 'ada') - (b.Semak === 'ada')).forEach(b => {   // yang dah Available turun ke bawah
    const it = item(b.ItemID), q = b.Qty === '' ? null : Number(b.Qty);
    h += '<div class="rw ' + (S.dd === b.ID || S.bsel[b.ID] ? 'sel' : '') + '" style="' + cols + '">' +
      '<input type="checkbox" aria-label="Pilih" ' + (S.bsel[b.ID] ? 'checked' : '') + ' onchange="S.bsel[\'' + b.ID + '\']=this.checked;render()" style="width:20px;height:20px">' +
      '<span class="nm">' + thumb(it) + '<span><b>' + esc(it.Nama) + '</b>' + (b.Oleh ? '<br><span class="small muted">' + esc(b.Oleh) + '</span>' : '') + (b.Nota ? '<span class="note" style="display:block">' + esc(b.Nota) + '</span>' : '') + tagOf(b) + '</span></span>' + jenisChip(b, it) +
      '<div class="qty"><button class="sq" aria-label="Kurang" onclick="act(\'setBuyQty\',\'' + b.ID + '\',' + Math.max(0, (q || 1) - 1) + ')">−</button><b style="color:' + (q == null ? '#B45309' : '#111827') + '">' + (q == null ? '?' : q) + '</b><button class="sq" aria-label="Tambah" onclick="act(\'setBuyQty\',\'' + b.ID + '\',' + ((q || 0) + 1) + ')">+</button><span class="small muted">' + u(it) + '</span></div>' +
      pilihSeller(b) + '<div>' + semakSel(b) + '</div>' +
      '<button class="sq" title="Keluarkan" aria-label="Keluarkan" onclick="if(confirm(\'Keluarkan dari Buying List?\'))act(\'dropBuy\',\'' + b.ID + '\')">✕</button></div>' + ddBaris(b);
  });
  if (!pend.length) h += '<div class="pad muted">Tiada item pending bulan ni.</div>';
  return h + '</div>';
}

function selAll(on) { S.bsel = {}; if (on) S._pend.forEach(b => { S.bsel[b.ID] = true; }); render(); }
function dropSelected() {
  const ids = Object.keys(S.bsel).filter(k => S.bsel[k]);
  if (!ids.length || !confirm('Keluarkan ' + ids.length + ' item dari Buying List?\nItem kekal dalam Inventory dan boleh di-request semula.')) return;
  act('dropBuyMany', ids).then(() => { S.bsel = {}; toast(ids.length + ' item dikeluarkan ✓'); });
}

// ---------- Rekod bayaran (dalam Bought List) ----------
function togglePick(i) { const k = S._order[i]; S.picked[k] = !S.picked[k]; render(); }

function payPanel(picked) {
  const p = S.pay, ready = picked.length && p.file && Number(p.amount) > 0 && ((p.cara === 'Expenses' && p.akaun) || (p.cara === 'Claim' && p.sumber));
  const pill = (on, js, label) => '<button class="chip ' + (on ? 'on' : '') + '" onclick="' + js + ';render()">' + label + '</button>';
  let h = '<div class="card pad" style="border:2px solid #111111;display:flex;flex-direction:column;gap:12px"><div class="small muted"><b>REKOD BAYARAN</b></div>' +
    '<div style="font-weight:700;font-size:16px">' + picked.length + ' kedai dipilih</div><div class="small muted">' + (picked.length ? picked.map(esc).join(' · ') : 'Tick kedai di sebelah.') + '</div>' +
    '<label class="f">1. Screenshot Shopee "You have paid"<input type="file" accept="image/*" onchange="pickFile(this)"></label>' +
    (p.file ? '<span class="small green"><b>✓ ' + esc(p.file.name) + '</b></span>' : '') +
    '<label class="f">Jumlah dibayar (RM)<input inputmode="decimal" value="' + esc(p.amount || '') + '" oninput="S.pay.amount=this.value" onchange="setTimeout(render,250)" placeholder="cth. 150.00"></label>' +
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
  S._picked.forEach(k => S._groups[k].forEach(b => lines.push({ buyId: b.ID, shop: k, price: S.prices[b.ID] || '', asal: b.HargaSeunit || '' })));
  const p = S.pay;
  act('saveCheckout', { lines: lines, shops: S._picked, amount: p.amount, cara: p.cara, akaun: p.akaun, sumber: p.sumber, file: p.file })
    .then(() => { S.pay = {}; S.picked = {}; S.prices = {}; toast('Checkout disimpan ✓ — staf nampak dalam Receival'); });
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

// Seller cancel: item masuk semula Buying List, checkout ditanda refund belum masuk
function cancelDlg(id) {
  const b = S.data.buy.find(r => r.ID === id), it = item(b.ItemID), co = S.data.checkouts.find(c => c.ID === b.CheckoutID);
  const kedai = b.Kedai || (co && Number(co.BilKedai) === 1 ? co.Kedai : (sellerOf(b) || {}).Nama || '');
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
