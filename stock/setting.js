// ===== Setting — item, kategori, seller, akses staff =====
function renderSetting() {
  const cols = 'grid-template-columns:minmax(200px,1.6fr) 140px 50px minmax(200px,2fr) 48px';
  let h = '<div class="cols"><div class="main card tbl scroll"><div class="pad" style="font-weight:700;font-size:16px;border-bottom:1px solid #E5E7EB">Item, Kategori &amp; Seller</div>' +
    '<div class="hd" style="' + cols + '"><div>ITEM</div><div>KATEGORI</div><div>MIN</div><div>SELLER (★ = FAVOURITE)</div><div>EDIT</div></div>';
  sorted(itemsLoc(), x => x.ID).forEach(it => {
    if (S.editId === it.ID) { h += editRow(it); return; }
    const l = sellersOf(it.ID);
    h += '<div class="rw" style="' + cols + '"><span class="nm">' + thumb(it) + '<b>' + rakChip(it) + esc(it.Nama) + (it.Unit ? ' <span class="small muted">(' + esc(it.Unit) + ')</span>' : '') + '</b></span>' + catChip(it.Kategori) + '<span class="muted">' + (it.Min === '' ? '—' : esc(it.Min)) + '</span>' +
      '<span class="small ' + (l.length ? '' : 'red') + '">' + (l.length ? l.map(s => (s.Fav === true ? '★ ' : '') + esc(s.Nama) + (Number(s.LastPrice) > 0 ? ' (RM ' + Number(s.LastPrice).toFixed(2) + ')' : '') + (s.Option ? ' [' + esc(s.Option) + ']' : '')).join(' · ') : 'Belum ada seller') + '</span>' +
      '<button class="sq" aria-label="Edit" onclick="S.editId=\'' + it.ID + '\';render()">✎</button></div>';
  });
  h += '<div class="pad row-wrap" style="background:#F9FAFB"><label class="f" style="flex:2 1 220px">Item baru<input id="niName" placeholder="Nama item"></label>' +
    '<label class="f" style="flex:1 1 160px">Kategori' + catSelect('niCat', S.data.categories[0]) + '</label>' +
    '<label class="f" style="width:110px">Unit<input id="niUnit" list="units" placeholder="kotak"></label>' +
    '<label class="f" style="width:110px">Rak' + rakSelect('niRak', locBaru(), '') + '</label>' + photoField('ni') +
    '<button class="btn" onclick="act(\'saveItem\',{Nama:val(\'niName\'),Kategori:val(\'niCat\'),Unit:val(\'niUnit\'),Min:\'\',Lokasi:locBaru(),Rak:val(\'niRak\'),Foto:S.photo.ni}).then(()=>{delete S.photo.ni;render()})">+ Tambah item</button></div></div>';

  h += '<div class="side"><div class="card pad" style="display:flex;flex-direction:column;gap:12px"><b style="font-size:16px">Kategori</b><div class="bar">' +
    S.data.categories.map(catChip).join('') + '</div><div class="row-wrap"><label class="f" style="flex:1">Kategori baru<input id="ncName" placeholder="cth. Infection control"></label>' +
    '<button class="btn" onclick="act(\'addCategory\',val(\'ncName\'))">Tambah</button></div></div>';
  if (S.me.role === 'Owner' && APP_CONFIG.API.pusat) h += '<div class="card pad"><b style="font-size:16px">Akses staf</b><div class="small muted" style="margin:6px 0 10px">Siapa boleh buka modul ni dan boleh buat apa: semua di satu tempat.</div><a class="btn" style="text-decoration:none;display:inline-block" href="employee.html">Buka Employee</a></div>' + rakCard() + sopCard();
  else if (S.me.role === 'Owner') {
    h += '<div class="card pad" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:16px">Akses Staff</b><span class="small muted">Owner ada akses penuh. Abang tentukan apa staff boleh buat.</span>';
    [['view', 'Lihat Inventory'], ['use', '− Guna (tolak stok)'], ['restock', '+ Restock (tambah stok)'], ['request', 'Request item'], ['addItem', 'Tambah & edit item (tanpa seller/link)'], ['receive', 'Terima barang (stok naik automatik)'], ['viewBuy', 'Lihat Buying List (tanpa harga)'], ['editItem', 'Edit item, kategori & seller'], ['checkout', 'Checkout & bayaran']]
      .forEach(p => { const on = S.perms[p[0]] === true; h += '<div class="bar" style="border-top:1px solid #F3F4F6;padding-top:10px"><span style="flex:1">' + p[1] + '</span><button class="toggle ' + (on ? 'on' : '') + '" onclick="togglePerm(\'' + p[0] + '\',' + !on + ')">' + (on ? 'ON' : 'OFF') + '</button></div>'; });
    h += '</div><div class="card pad"><b style="font-size:16px">Cara Bayaran</b><div class="small muted" style="margin-top:6px">Expenses: <b>8065</b> (klinik) · <b>0244</b> (lab)<br>Claim: <b>Duit sendiri</b> · <b>SPayLater</b></div></div>';
    h += rakCard() + sopCard();
  }
  return h + '</div></div>';
}

function editRow(it) {
  let h = '<div class="edit"><div class="row-wrap"><label class="f" style="flex:2 1 220px">Nama item<input id="eName" value="' + esc(it.Nama) + '"></label>' +
    '<label class="f" style="flex:1 1 160px">Kategori' + catSelect('eCat', it.Kategori) + '</label>' +
    '<label class="f" style="width:110px">Unit<input id="eUnit" list="units" value="' + esc(it.Unit || '') + '"></label>' +
    '<label class="f" style="width:120px">Seksyen' + locSelect('eLok', locOf(it)) + '</label>' +
    '<label class="f" style="width:90px">Min stok<input id="eMin" inputmode="numeric" value="' + esc(it.Min) + '"></label>' +
    '<label class="f" style="width:110px">Rak' + rakSelect('eRak', locOf(it), it.Rak || '') + '</label>' + photoField('e', it) + minHint(it.ID, 'eMin') + '</div>' +
    '<div class="small muted"><b>SELLER — tekan "☆ Jadikan favourite" untuk pilih kedai utama</b></div><div class="bar">';
  const sl = sellersOf(it.ID);
  if (!sl.length) h += '<span class="small red">Belum ada seller. Tambah di bawah — seller pertama auto jadi favourite.</span>';
  sl.forEach(s => {
    const fav = s.Fav === true;
    h += '<div class="seller ' + (fav ? 'fav' : '') + '" style="flex-basis:100%">' +
      (fav ? '<span class="badge" style="background:#F59E0B;color:#fff">★ Favourite</span>'
           : '<button class="btn out" style="height:36px" onclick="act(\'setFavSeller\',\'' + it.ID + '\',\'' + s.ID + '\')">☆ Jadikan favourite</button>') +
      '<span style="flex:1"><b>' + esc(s.Nama) + '</b>' + (priceTag(s) ? ' <span class="small muted">· ' + priceTag(s) + '</span>' : '') + (s.Link ? '<br><a class="small" target="_blank" href="' + esc(s.Link) + '">' + esc(s.Link).slice(0, 50) + '</a>' : '') +
      '<br><input class="optin" value="' + esc(s.Option || '') + '" placeholder="Option/Variasi (cth. Size M, Biru)" aria-label="Option/Variasi" onchange="act(\'setSellerOption\',\'' + s.ID + '\',this.value).then(()=>toast(\'Option disimpan ✓\'))"></span>' +
      '<button class="sq" aria-label="Buang seller" onclick="if(confirm(\'Buang seller ni?\'))act(\'removeSeller\',\'' + s.ID + '\')">✕</button></div>';
  });
  h += '</div><div class="row-wrap"><label class="f" style="flex:1 1 200px">Tambah seller<input id="esName" placeholder="Nama kedai Shopee"></label>' +
    '<label class="f" style="flex:1 1 200px">Link Shopee<input id="esLink" placeholder="https://shopee.com.my/..."></label>' +
    '<label class="f" style="flex:1 1 160px">Option/Variasi (tak wajib)<input id="esOpt" placeholder="cth. Size M, Biru"></label>' +
    '<button class="btn out" onclick="act(\'addSeller\',\'' + it.ID + '\',val(\'esName\'),val(\'esLink\'),val(\'esOpt\'))">+ Seller</button></div>' +
    '<div class="bar" style="border-top:1px solid #ead98b;padding-top:12px"><button class="btn" onclick="act(\'saveItem\',{ID:\'' + it.ID + '\',Nama:val(\'eName\'),Kategori:val(\'eCat\'),Unit:val(\'eUnit\'),Min:val(\'eMin\'),Lokasi:val(\'eLok\'),Rak:val(\'eRak\'),Foto:S.photo.e}).then(()=>{S.editId=null;delete S.photo.e;render()})">Simpan</button>' +
    '<button class="btn ghost" onclick="S.editId=null;delete S.photo.e;render()">Tutup</button>' +
    '<button class="btn danger" style="margin-left:auto" onclick="if(confirm(\'Padam item ni?\'))act(\'deleteItem\',\'' + it.ID + '\')">Padam item</button></div></div>';
  return h;
}

// ---------- Rak (owner) ----------
function rakCard() {
  let h = '<div class="card pad" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:16px">Lokasi Rak</b>' +
    '<span class="small muted">Kod rak ikut seksyen. Staf pilih rak masa tambah/edit item. Inventory boleh susun ikut Rak untuk stock-take.</span>';
  LOKASI_.forEach(lok => {
    const l = raksOf(lok);
    h += '<div style="border-top:1px solid #F3F4F6;padding-top:8px"><div class="small muted"><b>' + lok.toUpperCase() + '</b></div>';
    if (!l.length) h += '<span class="small muted">Belum ada rak.</span>';
    l.forEach(r => {
      if (S.rakEdit === r.ID) h += '<div class="row-wrap" style="margin-top:6px"><label class="f" style="width:80px">Kod<input id="rkK" value="' + esc(r.Kod) + '"></label>' +
        '<label class="f" style="flex:1 1 120px">Keterangan<input id="rkN" value="' + esc(r.Nama) + '"></label>' +
        '<button class="btn sm" onclick="act(\'saveRak\',{ID:\'' + r.ID + '\',Kod:val(\'rkK\'),Nama:val(\'rkN\'),Lokasi:\'' + lok + '\'}).then(()=>{S.rakEdit=null;render()})">Simpan</button>' +
        '<button class="link muted" onclick="S.rakEdit=null;render()">Batal</button></div>';
      else h += '<div class="bar" style="margin-top:6px"><span class="rak">' + esc(r.Kod) + '</span><span class="small" style="flex:1">' + esc(r.Nama || '') + ' <span class="muted">· ' + S.data.items.filter(i => i.Rak === r.Kod && locOf(i) === lok).length + ' item</span></span>' +
        '<button class="sq" aria-label="Edit rak" onclick="S.rakEdit=\'' + r.ID + '\';render()">✎</button><button class="sq" aria-label="Padam rak" onclick="if(confirm(\'Padam rak ' + esc(r.Kod) + '? Item dalam rak ni jadi tiada rak.\'))act(\'deleteRak\',\'' + r.ID + '\')">✕</button></div>';
    });
    h += '</div>';
  });
  return h + '<div class="row-wrap" style="border-top:1px solid #E5E7EB;padding-top:10px"><label class="f" style="width:80px">Kod<input id="rkNewK" placeholder="S3"></label>' +
    '<label class="f" style="flex:1 1 110px">Keterangan<input id="rkNewN" placeholder="cth. Kabinet atas"></label>' +
    '<label class="f" style="width:110px">Seksyen<select id="rkNewL">' + LOKASI_.map(l => '<option ' + (l === S.loc ? 'selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
    '<button class="btn" onclick="act(\'saveRak\',{Kod:val(\'rkNewK\'),Nama:val(\'rkNewN\'),Lokasi:val(\'rkNewL\')})">+ Rak</button></div>' +
    (APP_CONFIG.API.pusat ? '</div>' : '<div style="border-top:1px solid #E5E7EB;padding-top:10px"><b class="small">Staf yang boleh tambah rak</b><div class="small muted">Dia tambah kod baru dari dropdown Rak (pilihan "+ Rak baru…"), dalam seksyen dia sahaja.</div>' +
    (S.data.staff || []).map(st => '<div class="bar" style="margin-top:6px"><span style="flex:1">' + esc(st.Nama) + '</span><button class="toggle ' + (st.TambahRak ? 'on' : '') + '" onclick="act(\'setRakStaff\',\'' + esc(st.Email) + '\',' + !st.TambahRak + ')">' + (st.TambahRak ? 'ON' : 'OFF') + '</button></div>').join('') + '</div></div>');
}
const LOKASI_ = ['Surgery', 'Kaunter', 'Lab'];

// ---------- SOP / Tutorial dalam app (owner) ----------
function sopCard() {
  const l = S.data.sop || [];
  let h = '<div class="card pad" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:16px">SOP / Tutorial dalam app</b>' +
    '<span class="small muted">Tambahan pada skrin SOP staf. Link: nama fail dalam GitHub <b>staff/sop/</b> (cth. SOP-Lab.pdf) atau link penuh https://…</span>' +
    '<a class="small" target="_blank" href="https://prosmilekuantan.github.io/staff/sop/">Buka skrin SOP →</a>';
  if (!l.length) h += '<span class="small muted">Belum ada tambahan.</span>';
  l.forEach(x => {
    h += '<div class="bar" style="border-top:1px solid #F3F4F6;padding-top:8px"><span style="flex:1"><b class="small">' + esc(x.Tajuk) + '</b><br><span class="small muted">' +
      (x.Bahagian === 'SOP' ? 'SOP Klinik · ' + esc(x.Topik) : 'Panduan Pengguna Baru') + (x.Video ? ' · ▶ video' : '') + (x.PDF ? ' · PDF' : '') + '</span></span>' +
      '<button class="sq" aria-label="Padam" onclick="if(confirm(\'Buang ' + esc(x.Tajuk).replace(/&#39;/g, '') + ' dari skrin SOP?\'))act(\'deleteSop\',\'' + x.ID + '\')">✕</button></div>';
  });
  return h + '<div style="border-top:1px solid #E5E7EB;padding-top:10px;display:flex;flex-direction:column;gap:8px">' +
    '<label class="f">Bahagian<select id="spB"><option value="Panduan">Panduan Pengguna Baru</option><option value="SOP">SOP Klinik</option></select></label>' +
    '<label class="f">Topik (untuk SOP Klinik)<input id="spT" list="sopTopik" placeholder="cth. Surgery"></label><datalist id="sopTopik"><option>Operasi & Stok</option><option>Kaunter</option><option>Surgery</option><option>Lab</option><option>Peraturan Staf</option></datalist>' +
    '<label class="f">Tajuk<input id="spJ" placeholder="cth. Sterilisasi instrumen"></label>' +
    '<label class="f">Ringkasan (tak wajib)<input id="spR"></label>' +
    '<label class="f">Video (nama fail .mp4 atau link)<input id="spV" placeholder="SOP-Sterilisasi.mp4"></label>' +
    '<label class="f">PDF (nama fail .pdf atau link)<input id="spP" placeholder="SOP-Sterilisasi.pdf"></label>' +
    '<button class="btn" onclick="act(\'saveSop\',{Bahagian:val(\'spB\'),Topik:val(\'spT\'),Tajuk:val(\'spJ\'),Ringkas:val(\'spR\'),Video:val(\'spV\'),PDF:val(\'spP\')}).then(()=>toast(\'SOP ditambah ✓\'))">+ Tambah SOP</button></div></div>';
}

function catSelect(id, cur) {
  return '<select id="' + id + '">' + S.data.categories.map(c => '<option ' + (c === cur ? 'selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>';
}
function val(id) { const e = document.getElementById(id); return e ? e.value : ''; }
function togglePerm(k, v) { api('savePerm', k, v).then(p => { S.perms = p; render(); }); }
