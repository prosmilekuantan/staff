// ===== Setting — item, kategori, seller, akses staff =====
function renderSetting() {
  const cols = 'grid-template-columns:minmax(200px,1.6fr) 140px 50px minmax(200px,2fr) 48px';
  let h = '<div class="cols"><div class="main card tbl scroll"><div class="pad" style="font-weight:700;font-size:16px;border-bottom:1px solid #E5E7EB">Item, Kategori &amp; Seller</div>' +
    '<div class="hd" style="' + cols + '"><div>ITEM</div><div>KATEGORI</div><div>MIN</div><div>SELLER (★ = FAVOURITE)</div><div>EDIT</div></div>';
  sorted(itemsLoc(), x => x.ID).forEach(it => {
    if (S.editId === it.ID) { h += editRow(it); return; }
    const l = sellersOf(it.ID);
    h += '<div class="rw" style="' + cols + '"><b>' + esc(it.Nama) + (it.Unit ? ' <span class="small muted">(' + esc(it.Unit) + ')</span>' : '') + '</b>' + catChip(it.Kategori) + '<span class="muted">' + (it.Min === '' ? '—' : esc(it.Min)) + '</span>' +
      '<span class="small ' + (l.length ? '' : 'red') + '">' + (l.length ? l.map(s => (s.Fav === true ? '★ ' : '') + esc(s.Nama) + (Number(s.LastPrice) > 0 ? ' (RM ' + Number(s.LastPrice).toFixed(2) + ')' : '')).join(' · ') : 'Belum ada seller') + '</span>' +
      '<button class="sq" aria-label="Edit" onclick="S.editId=\'' + it.ID + '\';render()">✎</button></div>';
  });
  h += '<div class="pad row-wrap" style="background:#F9FAFB"><label class="f" style="flex:2 1 220px">Item baru<input id="niName" placeholder="Nama item"></label>' +
    '<label class="f" style="flex:1 1 160px">Kategori' + catSelect('niCat', S.data.categories[0]) + '</label>' +
    '<label class="f" style="width:110px">Unit<input id="niUnit" list="units" placeholder="kotak"></label>' +
    '<button class="btn" onclick="act(\'saveItem\',{Nama:val(\'niName\'),Kategori:val(\'niCat\'),Unit:val(\'niUnit\'),Min:\'\',Lokasi:S.loc})">+ Tambah item</button></div></div>';

  h += '<div class="side"><div class="card pad" style="display:flex;flex-direction:column;gap:12px"><b style="font-size:16px">Kategori</b><div class="bar">' +
    S.data.categories.map(catChip).join('') + '</div><div class="row-wrap"><label class="f" style="flex:1">Kategori baru<input id="ncName" placeholder="cth. Infection control"></label>' +
    '<button class="btn" onclick="act(\'addCategory\',val(\'ncName\'))">Tambah</button></div></div>';
  if (S.me.role === 'Owner') {
    h += '<div class="card pad" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:16px">Akses Staff</b><span class="small muted">Owner ada akses penuh. Abang tentukan apa staff boleh buat.</span>';
    [['view', 'Lihat Inventory'], ['use', '− Guna (tolak stok)'], ['restock', '+ Restock (tambah stok)'], ['request', 'Request item'], ['addItem', 'Tambah & edit item (tanpa seller/link)'], ['receive', 'Terima barang (stok naik automatik)'], ['viewBuy', 'Lihat Buying List (tanpa harga)'], ['editItem', 'Edit item, kategori & seller'], ['checkout', 'Checkout & bayaran']]
      .forEach(p => { const on = S.perms[p[0]] === true; h += '<div class="bar" style="border-top:1px solid #F3F4F6;padding-top:10px"><span style="flex:1">' + p[1] + '</span><button class="toggle ' + (on ? 'on' : '') + '" onclick="togglePerm(\'' + p[0] + '\',' + !on + ')">' + (on ? 'ON' : 'OFF') + '</button></div>'; });
    h += '</div><div class="card pad"><b style="font-size:16px">Cara Bayaran</b><div class="small muted" style="margin-top:6px">Expenses: <b>8065</b> (klinik) · <b>0244</b> (lab)<br>Claim: <b>Duit sendiri</b> · <b>SPayLater</b></div></div>';
  }
  return h + '</div></div>';
}

function editRow(it) {
  let h = '<div class="edit"><div class="row-wrap"><label class="f" style="flex:2 1 220px">Nama item<input id="eName" value="' + esc(it.Nama) + '"></label>' +
    '<label class="f" style="flex:1 1 160px">Kategori' + catSelect('eCat', it.Kategori) + '</label>' +
    '<label class="f" style="width:110px">Unit<input id="eUnit" list="units" value="' + esc(it.Unit || '') + '"></label>' +
    '<label class="f" style="width:120px">Seksyen' + locSelect('eLok', locOf(it)) + '</label>' +
    '<label class="f" style="width:90px">Min stok<input id="eMin" inputmode="numeric" value="' + esc(it.Min) + '"></label>' + minHint(it.ID, 'eMin') + '</div>' +
    '<div class="small muted"><b>SELLER — tekan "☆ Jadikan favourite" untuk pilih kedai utama</b></div><div class="bar">';
  const sl = sellersOf(it.ID);
  if (!sl.length) h += '<span class="small red">Belum ada seller. Tambah di bawah — seller pertama auto jadi favourite.</span>';
  sl.forEach(s => {
    const fav = s.Fav === true;
    h += '<div class="seller ' + (fav ? 'fav' : '') + '" style="flex-basis:100%">' +
      (fav ? '<span class="badge" style="background:#F59E0B;color:#fff">★ Favourite</span>'
           : '<button class="btn out" style="height:36px" onclick="act(\'setFavSeller\',\'' + it.ID + '\',\'' + s.ID + '\')">☆ Jadikan favourite</button>') +
      '<span style="flex:1"><b>' + esc(s.Nama) + '</b>' + (priceTag(s) ? ' <span class="small muted">· ' + priceTag(s) + '</span>' : '') + (s.Link ? '<br><a class="small" target="_blank" href="' + esc(s.Link) + '">' + esc(s.Link).slice(0, 50) + '</a>' : '') + '</span>' +
      '<button class="sq" aria-label="Buang seller" onclick="if(confirm(\'Buang seller ni?\'))act(\'removeSeller\',\'' + s.ID + '\')">✕</button></div>';
  });
  h += '</div><div class="row-wrap"><label class="f" style="flex:1 1 200px">Tambah seller<input id="esName" placeholder="Nama kedai Shopee"></label>' +
    '<label class="f" style="flex:1 1 200px">Link Shopee<input id="esLink" placeholder="https://shopee.com.my/..."></label>' +
    '<button class="btn out" onclick="act(\'addSeller\',\'' + it.ID + '\',val(\'esName\'),val(\'esLink\'))">+ Seller</button></div>' +
    '<div class="bar" style="border-top:1px solid #99F6E4;padding-top:12px"><button class="btn" onclick="act(\'saveItem\',{ID:\'' + it.ID + '\',Nama:val(\'eName\'),Kategori:val(\'eCat\'),Unit:val(\'eUnit\'),Min:val(\'eMin\'),Lokasi:val(\'eLok\')}).then(()=>{S.editId=null;render()})">Simpan</button>' +
    '<button class="btn ghost" onclick="S.editId=null;render()">Tutup</button>' +
    '<button class="btn danger" style="margin-left:auto" onclick="if(confirm(\'Padam item ni?\'))act(\'deleteItem\',\'' + it.ID + '\')">Padam item</button></div></div>';
  return h;
}

function catSelect(id, cur) {
  return '<select id="' + id + '">' + S.data.categories.map(c => '<option ' + (c === cur ? 'selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>';
}
function val(id) { const e = document.getElementById(id); return e ? e.value : ''; }
function togglePerm(k, v) { api('savePerm', k, v).then(p => { S.perms = p; render(); }); }
