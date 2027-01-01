// ===== Setting — item, kategori, seller, akses staff =====
function renderSetting() {
  const pil = '<div class="bar">' + [['item', 'Item'], ['seller', 'Seller & supplier']].map(x => '<button class="chip ' + ((S.ssub || 'item') === x[0] ? 'on' : '') + '" onclick="S.ssub=\'' + x[0] + '\';S.editId=null;render()">' + x[1] + '</button>').join('') + '</div>';
  if (S.ssub === 'seller') return pil + sellerView();
  const ed = S.editId && S.data.items.find(i => i.ID === S.editId); if (!ed) S.editId = null;
  const cols = 'grid-template-columns:minmax(180px,1fr) 116px 40px ' + '170px' + ' 40px';
  let h = pil + '<div class="cols setc"><div class="main card tbl scroll"><div class="pad" style="font-weight:700;font-size:16px;border-bottom:1px solid #E5E7EB">Item, Kategori &amp; Seller</div>' +
    '<div class="hd" style="' + cols + '"><div>ITEM</div><div>KATEGORI</div><div>MIN</div><div>SELLER (★ = FAVOURITE)</div><div></div></div>';
  sorted(itemsLoc(), x => x.ID).forEach(it => {
    const l = susunSeller(sellersOf(it.ID)), f = favOf(it.ID);
    h += '<div class="rw ' + (ed === it ? 'sel' : '') + '" style="' + cols + '"><span class="nm">' + thumb(it) + '<b>' + rakChip(it) + esc(it.Nama) + (it.Unit ? ' <span class="small muted">(' + esc(it.Unit) + ')</span>' : '') + '</b></span>' + catChip(it.Kategori) + '<span class="muted">' + (it.Min === '' ? '—' : esc(it.Min)) + '</span>' +
      '<span class="small ' + (l.length ? '' : 'red') + '">' + (l.length ? (f.Fav === true ? '★ ' : '') + esc(f.Nama) + (habis(f) ? ' <span class="red">(sold out)</span>' : '') + (hargaOf(f) ? ' · ' + rm(hargaOf(f)) : '') + (l.length > 1 ? ' <span class="muted">+' + (l.length - 1) + ' lagi</span>' : '') : 'Belum ada seller') + '</span>' +
      '<button class="sq" aria-label="Edit ' + esc(it.Nama) + '" onclick="bukaEdit(\'' + it.ID + '\')">✎</button></div>';
  });
  h += '<div class="pad row-wrap" style="background:#F9FAFB"><label class="f" style="flex:2 1 220px">Item baru<input id="niName" placeholder="Nama item"></label>' +
    '<label class="f" style="flex:1 1 160px">Kategori' + catSelect('niCat', S.data.categories[0]) + '</label>' +
    '<label class="f" style="width:110px">Unit<input id="niUnit" list="units" placeholder="kotak"></label>' +
    '<label class="f" style="width:110px">Rak' + rakSelect('niRak', locBaru(), '') + '</label>' + photoField('ni') +
    '<button class="btn" onclick="act(\'saveItem\',{Nama:val(\'niName\'),Kategori:val(\'niCat\'),Unit:val(\'niUnit\'),Min:\'\',Lokasi:locBaru(),Rak:val(\'niRak\'),Foto:S.photo.ni}).then(()=>{delete S.photo.ni;render()})">+ Tambah item</button></div></div>';

  if (ed) return h + editPanel(ed) + '</div>';   // edit item: panel ganti kad di kanan
  h += '<div class="side"><div class="card pad" style="display:flex;flex-direction:column;gap:12px"><b style="font-size:16px">Kategori</b><div class="bar">' +
    S.data.categories.map(catChip).join('') + '</div><div class="row-wrap"><label class="f" style="flex:1">Kategori baru<input id="ncName" placeholder="cth. Infection control"></label>' +
    '<button class="btn" onclick="act(\'addCategory\',val(\'ncName\'))">Tambah</button></div></div>';
  if (S.me.role === 'Owner' && APP_CONFIG.API.pusat) h += '<div class="card pad"><b style="font-size:16px">Akses staf</b><div class="small muted" style="margin:6px 0 10px">Siapa boleh buka modul ni dan boleh buat apa: semua di satu tempat.</div><a class="btn" style="text-decoration:none;display:inline-flex;align-items:center" href="employee.html">Buka Employee</a></div>' + rakCard() + sopCard();
  else if (S.me.role === 'Owner') {
    h += '<div class="card pad" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:16px">Akses Staff</b><span class="small muted">Owner ada akses penuh. Abang tentukan apa staff boleh buat.</span>';
    [['view', 'Lihat Inventory'], ['use', '− Guna (tolak stok)'], ['restock', '+ Restock (tambah stok)'], ['request', 'Request item'], ['addItem', 'Tambah & edit item (tanpa seller/link)'], ['receive', 'Terima barang (stok naik automatik)'], ['viewBuy', 'Lihat Buying List (tanpa harga)'], ['editItem', 'Edit item, kategori & seller'], ['checkout', 'Checkout & bayaran']]
      .forEach(p => { const on = S.perms[p[0]] === true; h += '<div class="bar" style="border-top:1px solid #F3F4F6;padding-top:10px"><span style="flex:1">' + p[1] + '</span><button class="toggle ' + (on ? 'on' : '') + '" onclick="togglePerm(\'' + p[0] + '\',' + !on + ')">' + (on ? 'ON' : 'OFF') + '</button></div>'; });
    h += '</div><div class="card pad"><b style="font-size:16px">Cara Bayaran</b><div class="small muted" style="margin-top:6px">Expenses: <b>8065</b> (klinik) · <b>0244</b> (lab)<br>Claim: <b>Duit sendiri</b> · <b>SPayLater</b></div></div>';
    h += rakCard() + sopCard();
  }
  return h + '</div></div>';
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
