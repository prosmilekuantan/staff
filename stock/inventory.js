// ===== Inventory — cari, tickbox, stok, alert restock, request =====
function sugQty(it) { const m = Number(it.Min) || 0, s = Number(it.Stok) || 0; return Math.max(1, m * 2 - s); }

function stokView() {
  S.isel = S.isel || {}; S.q = S.q || '';
  const q = S.q.trim().toLowerCase();
  const lowN = itemsLoc().filter(isLow).length;
  let list = itemsLoc().filter(it => !q || String(it.Nama).toLowerCase().indexOf(q) >= 0 || String(it.Kategori).toLowerCase().indexOf(q) >= 0 || String(it.Rak || '').toLowerCase() === q);
  if (S.lowOnly) list = list.filter(isLow);
  const own = S.me.role === 'Owner', tiada = i => !sellersOf(i.ID).length, tn = own ? itemsLoc().filter(tiada).length : 0;   // column Seller: owner sahaja
  if (own && S.noSel) list = list.filter(i => tiada(i) || S.idd === i.ID);
  Object.keys(S.isel).forEach(k => { if (!S.data.items.some(i => i.ID === k)) delete S.isel[k]; });
  const selIds = Object.keys(S.isel).filter(k => S.isel[k]);

  let h = '<div class="bar"><input id="invQ" value="' + esc(S.q) + '" oninput="invSearch(this)" placeholder="🔍 Cari nama item, kategori atau kod rak…" style="flex:1 1 260px;padding:10px 12px;border:1px solid #D1D5DB;border-radius:8px">' +
    '<button class="chip ' + (S.lowOnly ? 'on' : '') + '" style="' + (S.lowOnly ? '' : 'border-color:#FCA5A5;color:#991B1B') + '" onclick="S.lowOnly=!S.lowOnly;render()">⚠️ Perlu restock (' + lowN + ')</button>' +
    (own ? '<button class="chip ' + (S.noSel ? 'on' : '') + '" onclick="S.noSel=!S.noSel;S.idd=null;S.sform=null;render()">Belum ada seller (' + tn + ')</button>' : '') +
    (bolehSeller() && can('request') ? '<button class="btn" onclick="mintaLain()">+ Minta barang lain</button>' : '') + '</div>' + luputKad();   // V70
  h += '<div class="bar">' + sortBar(true) + '<span class="small muted" style="margin-left:auto">Tekan nombor stok untuk taip jumlah sebenar · ⚠️ = stok sama atau bawah Min</span></div>';
  if (selIds.length) h += selPanel(selIds);

  const cols = 'grid-template-columns:36px minmax(200px,2fr) 116px 150px 44px ' + (own ? 'minmax(190px,1.3fr) ' : '') + '200px';
  const all = list.length && list.every(it => S.isel[it.ID]);
  h += '<div class="card tbl scroll"><div class="hd" style="' + cols + '"><input type="checkbox" aria-label="Pilih semua" ' + (all ? 'checked' : '') + ' onchange="invSelAll(this.checked)" style="width:20px;height:20px"><div>ITEM</div><div>KATEGORI</div><div>STOK</div><div>MIN</div>' + (own ? '<div>SELLER</div>' : '') + '<div>STATUS</div></div>';
  S._invList = list;
  sorted(list, x => x.ID).forEach(it => {
    if (S.ieditId === it.ID) { h += invEditRow(it); return; }
    const low = isLow(it), b = buyOf(it.ID);
    let status;
    if (b && b.Status === 'Pending') status = '<span class="badge b-g">Dalam Buying List · ' + (b.Qty === '' ? '?' : esc(b.Qty)) + u(it) + '</span>';
    else if (b && b.Status === 'Dibayar') status = '<span class="badge b-y">🚚 Menunggu barang · ' + esc(b.Qty) + u(it) + '</span>';
    else if (b && b.Status === 'Diterima' && !low) status = '<span class="badge b-b">✓ Diterima bulan ni</span>';
    else if (low) status = '<span class="badge b-r">⚠️ Perlu restock</span>';
    else status = '<span class="small muted">—</span>';
    h += '<div class="rw ' + (S.isel[it.ID] ? 'sel' : '') + '" style="' + cols + (low ? ';background:' + (S.isel[it.ID] ? '#fff9df' : '#FFFBFA') : '') + '">' +
      '<input type="checkbox" aria-label="Pilih" ' + (S.isel[it.ID] ? 'checked' : '') + ' onchange="S.isel[\'' + it.ID + '\']=this.checked;render()" style="width:20px;height:20px">' +
      '<span class="nm">' + thumb(it) + '<b>' + rakChip(it) + (low ? '<span title="Perlu restock">⚠️ </span>' : '') + esc(it.Nama) + (it.Unit ? ' <span class="small muted">(' + esc(it.Unit) + ')</span>' : '') + '</b></span>' + catChip(it.Kategori) +
      '<div class="qty">' + (can('use') ? '<button class="sq minus" onclick="act(\'stockMove\',\'' + it.ID + '\',-1)" aria-label="Guna">−</button>' : '') +
      (can('restock') ? '<button class="link ' + (low ? 'red' : '') + '" style="min-width:34px;text-align:center;font-size:15px;text-decoration:underline dotted" onclick="askStock(\'' + it.ID + '\')">' + esc(it.Stok) + '</button>' : '<b class="' + (low ? 'red' : '') + '">' + esc(it.Stok) + '</b>') +
      (can('restock') ? '<button class="sq plus" onclick="act(\'stockMove\',\'' + it.ID + '\',1)" aria-label="Restock">+</button>' : '') + '</div>' +
      '<span class="muted">' + (it.Min === '' ? '—' : esc(it.Min)) + '</span>' + (own ? invSeller(it) : '') + '<div>' + status + tinggalHari(it) + '</div></div>' + (own ? invSellerBuka(it) : '');
  });
  if (!list.length) h += '<div class="pad muted">Tiada item padan.</div>';
  h += '</div>';
  if (can('addItem')) {
    h += '<div class="card pad row-wrap"><b style="flex-basis:100%">Tambah item baru</b>' +
      '<label class="f" style="flex:2 1 220px">Nama item<input id="saName" placeholder="cth. Glove nitrile size S"></label>' +
      '<label class="f" style="flex:1 1 150px">Kategori' + catSelect('saCat', S.data.categories[0]) + '</label>' +
      '<label class="f" style="width:110px">Unit<input id="saUnit" list="units" placeholder="kotak"></label>' +
      '<label class="f" style="width:100px">Stok sekarang<input id="saStok" inputmode="numeric" placeholder="0"></label>' +
      '<label class="f" style="width:90px">Min stok<input id="saMin" inputmode="numeric" placeholder="cth. 5"></label>' +
      '<label class="f" style="width:110px">Rak' + rakSelect('saRak', locBaru(), '') + '</label>' + photoField('sa') +
      '<button class="btn" onclick="act(\'addItemStaff\',{Nama:val(\'saName\'),Kategori:val(\'saCat\'),Unit:val(\'saUnit\'),Stok:val(\'saStok\'),Min:val(\'saMin\'),Lokasi:locBaru(),Rak:val(\'saRak\'),Foto:S.photo.sa}).then(()=>{delete S.photo.sa;render();toast(\'Item ditambah ✓\')})">+ Tambah</button></div>';
  }
  return h;
}

function selPanel(ids) {
  let h = '<div class="card pad" style="border:2px solid #111111;display:flex;flex-direction:column;gap:10px"><div class="bar"><b>' + ids.length + ' item dipilih</b>' +
    '<button class="link muted" style="margin-left:auto" onclick="S.isel={};render()">Batal pilih</button></div>';
  if (can('request')) {
    h += '<div class="small muted"><b>Masukkan ke Buying List — semak quantity</b></div>';
    ids.forEach(id => {
      const it = item(id), b = buyOf(id);
      h += '<div class="bar" style="border-top:1px solid #F3F4F6;padding-top:8px"><span style="flex:1 1 200px">' + (isLow(it) ? '⚠️ ' : '') + esc(it.Nama) + ' <span class="small muted">· stok ' + esc(it.Stok) + u(it) + (it.Min !== '' ? ' / min ' + esc(it.Min) : '') + '</span></span>' +
        (b && b.Status === 'Pending' ? '<span class="badge b-g">Dah dalam Buying List</span>' : b && b.Status === 'Dibayar' ? '<span class="badge b-y">🚚 Dah bayar, menunggu barang</span>' :
          '<label class="f" style="flex-direction:row;align-items:center;gap:6px">Beli<input id="rq_' + id + '" inputmode="numeric" value="' + sugQty(it) + '" style="width:80px">' + u(it) + '</label>') + '</div>';
    });
  }
  h += '<div class="bar" style="border-top:1px solid #E5E7EB;padding-top:10px">' +
    (can('request') ? (S.data.beli && S.data.beli.tutup && S.me.role !== 'Owner' ? '<span class="tutup" style="margin:0"><span><b>Buying List ' + esc(S.data.beli.nama) + ' dah ditutup.</b> Kalau urgent, beritahu Dr dalam Chat.</span></span>' : '<button class="btn" onclick="requestSelected()">Masukkan ke Buying List</button>') : '') +
    (ids.length === 1 && (can('addItem') || can('editItem')) ? '<button class="btn ghost" onclick="S.ieditId=\'' + ids[0] + '\';render()">✎ Edit item</button>' : '') +
    (can('editItem') ? '<button class="btn danger" style="margin-left:auto" onclick="deleteSelected()">Padam ' + ids.length + ' item</button>' : '') + '</div></div>';
  return h;
}

function invEditRow(it) {
  return '<div class="edit"><div class="row-wrap"><label class="f" style="flex:2 1 220px">Nama item<input id="ieName" value="' + esc(it.Nama) + '"></label>' +
    '<label class="f" style="flex:1 1 160px">Kategori' + catSelect('ieCat', it.Kategori) + '</label>' +
    '<label class="f" style="width:110px">Unit<input id="ieUnit" list="units" value="' + esc(it.Unit || '') + '"></label>' +
    (myLocs().length > 1 ? '<label class="f" style="width:120px">Seksyen' + locSelect('ieLok', locOf(it)) + '</label>' : '') +
    '<label class="f" style="width:100px">Min stok<input id="ieMin" inputmode="numeric" value="' + esc(it.Min) + '"></label>' +
    '<label class="f" style="width:110px">Rak' + rakSelect('ieRak', locOf(it), it.Rak || '') + '</label>' + photoField('ie', it) +
    minHint(it.ID, 'ieMin') +
    '<button class="btn" onclick="act(\'saveItem\',{ID:\'' + it.ID + '\',Nama:val(\'ieName\'),Kategori:val(\'ieCat\'),Unit:val(\'ieUnit\'),Min:val(\'ieMin\'),Lokasi:val(\'ieLok\')||S.loc,Rak:val(\'ieRak\'),Foto:S.photo.ie}).then(()=>{S.ieditId=null;S.isel={};delete S.photo.ie;render();toast(\'Disimpan ✓\')})">Simpan</button>' +
    '<button class="btn ghost" onclick="S.ieditId=null;delete S.photo.ie;render()">Batal</button></div></div>';
}

// cadangan Min dari purata guna sebulan
function minHint(id, inputId) {
  const m = S.data.usage[id], s = sugMin(id);
  if (!m) return '<span class="small muted" style="flex-basis:100%">Cadangan Min keluar selepas 2 minggu rekod − Guna.</span>';
  return '<span class="small" style="flex-basis:100%;color:#111111">Purata guna ~' + m + '/bulan → cadang Min <b>' + s + '</b> ' +
    '<button class="link" style="color:#111111;text-decoration:underline" onclick="document.getElementById(\'' + inputId + '\').value=' + s + '">Guna cadangan</button></span>';
}

function invSearch(el) {
  S.q = el.value; const pos = el.selectionStart; render();
  const n = document.getElementById('invQ'); n.focus(); n.setSelectionRange(pos, pos);
}
function invSelAll(on) { S._invList.forEach(it => { S.isel[it.ID] = on; }); render(); }

function requestSelected() {
  const list = Object.keys(S.isel).filter(k => S.isel[k]).map(id => { const e = document.getElementById('rq_' + id); return e ? { id: id, qty: Number(e.value) } : null; }).filter(x => x && x.qty > 0);
  if (!list.length) { toast('Tiada item baru untuk dimasukkan', true); return; }
  act('requestMany', list).then(() => { S.isel = {}; render(); toast(list.length + ' item masuk Buying List ✓'); });
}

function deleteSelected() {
  const ids = Object.keys(S.isel).filter(k => S.isel[k]);
  if (!confirm('Padam ' + ids.length + ' item dari Inventory?\nItem yang dalam Buying List bulan ni pun akan dikeluarkan.')) return;
  act('deleteItems', ids).then(() => { S.isel = {}; render(); toast(ids.length + ' item dipadam ✓'); });
}

function askStock(id) {
  const it = item(id);
  const n = prompt('Stok sebenar ' + it.Nama + ' sekarang?', it.Stok);
  if (n === null || n === '' || isNaN(Number(n))) return;
  act('setStock', id, Number(n));
}
