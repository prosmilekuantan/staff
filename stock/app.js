// ===== App — state, panggil server, navigasi =====
const S = { me: null, perms: {}, data: null, loc: 'Surgery', tab: 'inv', sub: 'list', sort: 'cat', sel: null,
  picked: {}, pay: {}, prices: {}, isel: {}, bsel: {}, rsel: {}, q: '', lowOnly: false, editId: null, ieditId: null,
  photo: {}, rakEdit: null, sform: null, matiBuka: false };

function api(fn) {
  const args = [].slice.call(arguments, 1);
  busy(true);
  return new Promise((ok, no) => {
    google.script.run
      .withSuccessHandler(r => { busy(false); ok(r); })
      .withFailureHandler(e => { busy(false); toast(e.message || e, true); no(e); })[fn].apply(null, args);
  });
}
function act(fn) { const a = [].slice.call(arguments); return api.apply(null, a).then(d => { S.data = d; render(); }); }
function busy(on) { document.getElementById('busy').classList.toggle('hide', !on); }
function toast(msg, err) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'toast' + (err ? ' err' : '');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.add('hide'), 3500);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function can(k) { return S.me.role === 'Owner' || S.perms[k] === true; }
const CAT = { 'Disposable': '#E0F2FE;#075985', 'Bur': '#F3E8FF;#6B21A8', 'Endo': '#FEF3C7;#92400E', 'Ortho': '#DCFCE7;#166534', 'Ortho wire': '#DCFCE7;#166534', 'Restorative': '#FCE7F3;#9D174D', 'Polishing': '#FCE7F3;#9D174D', 'Instrument': '#E5E7EB;#1F2937', 'Produk jualan': '#FFEDD5;#9A3412' };
function catChip(c) { const p = (CAT[c] || '#F3F4F6;#374151').split(';'); return '<span class="cat" style="background:' + p[0] + ';color:' + p[1] + '">' + esc(c) + '</span>'; }

// ---- helper data (ikut seksyen Surgery / Kaunter / Lab) ----
function locOf(it) { return it.Lokasi || 'Surgery'; }
function myLocs() { return (S.me.lokasi && S.me.lokasi.length) ? S.me.lokasi : ['Surgery']; }
// V70: Owner nampak semua lokasi sekali (klinik + lab), sebab beli sekali jalan. Staf kekal ikut lokasi sendiri.
function pillLocs() { return S.me.role === 'Owner' && myLocs().length > 1 ? ['Semua'].concat(myLocs()) : myLocs(); }
const dlmLoc = it => S.loc === 'Semua' || locOf(it) === S.loc;
const locBaru = () => S.loc === 'Semua' ? myLocs()[0] : S.loc;   // item baru masa 'Semua': lokasi pertama (boleh tukar dalam edit item)
function locSelect(id, cur) { if (cur === 'Semua') cur = myLocs()[0]; return '<select id="' + id + '">' + myLocs().map(l => '<option ' + (l === cur ? 'selected' : '') + '>' + l + '</option>').join('') + '</select>'; }
function itemsLoc() { return S.data.items.filter(dlmLoc); }
function item(id) { const x = S.data.items.find(i => i.ID === id), z = x ? null : S.data.buy.find(b => b.ItemID === id && b.NamaLain); return x || (z && { ID: id, Nama: z.NamaLain, Kategori: z.Jenis === 'Aset' ? 'Aset' : 'Bukan stok', KatLain: z.KatLain || '', Unit: '', Lokasi: S.loc === 'Semua' ? '' : S.loc }) || { Nama: '(item dipadam)', Kategori: '', Unit: '', Lokasi: S.loc }; }
function buyLoc() { return S.data.buy.filter(b => dlmLoc(item(b.ItemID))); }
function sellersOf(id) { return S.data.sellers.filter(s => s.ItemID === id && s.Mati !== true); }   // seller 'tak boleh beli' tak keluar di mana-mana
function favOf(id) { const a = sellersOf(id), g = a.filter(s => !habis(s)), l = g.length ? g : a; return l.find(s => s.Fav === true) || (g.length ? susunSeller(g)[0] : a[0]); }   // favourite habis stok: terus guna seller seterusnya
function buyOf(id) {
  const l = S.data.buy.filter(b => b.ItemID === id);
  return l.find(b => b.Status === 'Pending') || l.find(b => b.Status === 'Dibayar') || l.find(b => b.Status === 'Diterima');
}
function u(it) { return it && it.Unit ? ' ' + esc(it.Unit) : ''; }
function isLow(it) { return it.Min !== '' && Number(it.Stok) <= Number(it.Min); }
function priceTag(s) { return s && Number(s.LastPrice) > 0 ? 'RM ' + Number(s.LastPrice).toFixed(2) + '/unit' + (s.LastPriceDate ? ' (' + esc(String(s.LastPriceDate).slice(5, 10).split('-').reverse().join('/')) + ')' : '') : ''; }
function sugMin(id) { const m = S.data.usage[id]; return m ? Math.max(1, Math.ceil(m / 2)) : null; }
function sorted(list, getItem) {
  const pad = r => String(r).toUpperCase().replace(/\d+/g, n => n.padStart(4, '0'));
  const key = { item: x => item(getItem(x)).Nama.toLowerCase(),
    rak: x => { const it = item(getItem(x)); return (it.Rak ? '0' + pad(it.Rak) : '1') + '|' + it.Nama.toLowerCase(); },
    cat: x => item(getItem(x)).Kategori + '|' + item(getItem(x)).Nama.toLowerCase(),
    seller: x => { const f = x.ItemID ? sellerOf(x) : favOf(getItem(x)); return (f ? f.Nama : '~') + '|' + item(getItem(x)).Nama.toLowerCase(); } }[S.sort];
  return list.slice().sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}
function sortBar(withRak) {
  if (!withRak && S.sort === 'rak') S.sort = 'cat';
  const opt = [['item', 'Item A–Z'], ['cat', 'Kategori']];
  if (withRak) opt.push(['rak', 'Rak']);
  opt.push(['seller', 'Seller']);
  return '<span class="small muted"><b>Sort:</b></span>' + opt
    .map(o => '<button class="chip ' + (S.sort === o[0] ? 'on' : '') + '" onclick="S.sort=\'' + o[0] + '\';render()">' + o[1] + '</button>').join('');
}
// ---- gambar item (Drive, view-only) ----
function img(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }
function thumb(it) {
  return it && it.Gambar ? '<img class="th" src="' + img(it.Gambar, 160) + '" alt="" loading="lazy" onclick="event.stopPropagation();zoom(\'' + esc(it.Gambar) + '\')">' : '';
}
function zoom(id) { dlg('<img class="big" src="' + img(id, 1000) + '" alt="" onclick="closeDlg()"><button class="btn ghost" onclick="closeDlg()">Tutup</button>'); }
// Pilih gambar → kecilkan dalam browser (JPEG ~0.7, sasaran ≤ kb), kemudian siap({name, mime, data, preview})
function pickPhoto(inp, key) { kecilGambar(inp.files[0], 800, 150, o => { S.photo[key] = o; rerender(); }); }
function kecilGambar(f, sisi, kb, siap) {
  if (!f) return;
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => {
    const r = Math.min(1, sisi / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    let q = 0.7, d = c.toDataURL('image/jpeg', q);
    while (d.length * 0.75 > kb * 1024 && q > 0.35) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
    URL.revokeObjectURL(url);
    siap({ name: 'gambar.jpg', mime: 'image/jpeg', data: d.split(',')[1], preview: d });
  };
  im.onerror = () => { URL.revokeObjectURL(url); toast('Gambar tak dapat dibaca. Cuba gambar lain.', true); };
  im.src = url;
}
function photoField(key, it) {
  const p = S.photo[key], cur = p ? '<img src="' + p.preview + '" alt="">' : it && it.Gambar ? '<img src="' + img(it.Gambar, 160) + '" alt="">' : '<span>📷</span>';
  return '<label class="f photo">Gambar<span class="pbox">' + cur + '<span class="small">' + (p || (it && it.Gambar) ? 'Tukar' : 'Ambil / pilih') + '</span></span>' +
    '<input type="file" accept="image/*" onchange="pickPhoto(this,\'' + key + '\')" style="display:none"></label>';
}
// render semula tanpa hilang apa yang sedang ditaip dalam borang
function rerender() {
  const keep = {};
  document.querySelectorAll('#view input[id], #view select[id], #view textarea[id]').forEach(e => { if (e.type !== 'file') keep[e.id] = e.value; });
  render();
  Object.keys(keep).forEach(id => { const e = document.getElementById(id); if (e) e.value = keep[id]; });
}

// ---- rak ----
function raksOf(lok) { return (S.data.raks || []).filter(r => r.Lokasi === lok).sort((a, b) => sorted0(a.Kod, b.Kod)); }
function sorted0(a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true }); }
function rakSelect(id, lok, cur) {
  const l = raksOf(lok);
  return '<select id="' + id + '" onchange="newRak(this,\'' + lok + '\')"><option value="">—</option>' + l.map(r => '<option value="' + esc(r.Kod) + '" ' + (r.Kod === cur ? 'selected' : '') + '>' + esc(r.Kod) + (r.Nama ? ' · ' + esc(r.Nama) : '') + '</option>').join('') +
    (cur && !l.some(r => r.Kod === cur) ? '<option selected>' + esc(cur) + '</option>' : '') +
    (canRak() ? '<option value="__new">+ Rak baru…</option>' : '') + '</select>';
}
// Owner + staf yang dibenarkan (cth Wana) boleh tambah kod rak terus dari dropdown
function canRak() { return S.me.role === 'Owner' || S.me.rak === true; }
function newRak(sel, lok) {
  if (sel.value !== '__new') return;
  const k = (prompt('Kod rak baru untuk ' + lok + ' (cth. S3):') || '').trim().toUpperCase();
  if (!k) { sel.value = ''; return; }
  api('saveRak', { Kod: k, Nama: '', Lokasi: lok }).then(d => {
    S.data = d; rerender();
    const e = document.getElementById(sel.id); if (e) e.value = k;
    toast('Rak ' + k + ' ditambah ✓ — tekan Simpan untuk item ni');
  }).catch(() => { sel.value = ''; });
}
function rakChip(it) { return it && it.Rak ? '<span class="rak">' + esc(it.Rak) + '</span>' : ''; }

// ---- tag Buying List (seller cancel / baki) ----
function tagOf(b) {
  if (b.Tag === 'Cancel') return '<span class="tag r">Pernah cancel' + (b.TagKedai ? ' · ' + esc(b.TagKedai) : '') + '</span>';
  if (b.Tag === 'Baki') return '<span class="tag y">Baki dari order sebelum</span>';
  if (b.Tag === 'Tambahan') return '<span class="tag y">Tambah untuk voucher</span>';
  return '';
}

// ---- dialog kecil ----
function dlg(html) {
  let d = document.getElementById('dlg');
  if (!d) { d = document.createElement('div'); d.id = 'dlg'; d.className = 'dlg'; d.onclick = e => { if (e.target === d) closeDlg(); }; document.body.appendChild(d); }
  d.innerHTML = '<div class="dbox">' + html + '</div>'; d.classList.remove('hide');
}
function closeDlg() { const d = document.getElementById('dlg'); if (d) d.classList.add('hide'); }

function go(tab, sub, low) { S.tab = tab; if (sub) S.sub = sub; if (low !== undefined) S.lowOnly = low; render(); }

// ---- ringkasan untuk owner ----
function renderSummary() {
  if (S.me.role !== 'Owner') return '';
  const pend = buyLoc().filter(b => b.Status === 'Pending');
  const fresh = pend.filter(b => String(b.Tarikh).slice(0, 10) === S.data.today && String(b.Oleh).indexOf('List staff') < 0).length;
  const low = itemsLoc().filter(i => isLow(i) && !(buyOf(i.ID) && buyOf(i.ID).Status !== 'Diterima')).length;
  const wait = buyLoc().filter(b => b.Status === 'Dibayar').length;
  const noSel = pend.filter(b => !sellerOf(b)).length;
  const card = (n, label, js, col) => '<button class="card pad" style="flex:1 1 180px;text-align:left;border-left:0;' + (n ? '' : 'opacity:.6') + '" onclick="' + js + '">' +
    '<div style="font-size:24px;font-weight:700;color:' + col + '">' + n + '</div><div class="small muted"><b>' + label + '</b></div></button>';
  return '<div class="bar" style="gap:12px">' + card(fresh, 'Request baru hari ni', "go('buy','list')", '#111111') +
    card(low, '⚠️ Perlu restock (belum request)', "go('inv',null,true)", '#B91C1C') +
    card(wait, '🚚 Dah bayar, menunggu barang', "go('rcv')", '#92400E') +
    card(noSel, 'Dalam Buying List, belum ada seller', "go('buy','list')", '#991B1B') + '</div>';
}

function render() {
  if (pillLocs().indexOf(S.loc) < 0) S.loc = pillLocs()[0];
  document.getElementById('locPills').innerHTML = pillLocs()
    .map(l => '<button class="' + (S.loc === l ? 'pill-on' : 'muted-w') + '" style="border:0;' + (S.loc === l ? '' : 'background:transparent') + '" onclick="S.loc=\'' + l + '\';S.isel={};S.bsel={};S.rsel={};S.picked={};render()">' + l + '</button>').join('');
  const t = [];
  if (can('view')) t.push(['inv', 'Inventory']);
  if (can('view') || can('viewBuy') || can('checkout') || can('receive')) t.push(['buy', 'Buying List · ' + buyLoc().filter(b => b.Status === 'Pending' && b.Semak !== 'ada').length]);
  if (can('checkout')) t.push(['bought', 'Bought List · ' + buyLoc().filter(b => b.Status === 'Pending' && b.Semak === 'ada').length]);
  if (can('receive') || can('checkout')) t.push(['rcv', 'Receival · ' + buyLoc().filter(b => b.Status === 'Dibayar').length]);
  if (can('editItem')) t.push(['set', 'Setting']);
  if (!t.some(x => x[0] === S.tab)) S.tab = t[0] ? t[0][0] : 'inv';
  document.getElementById('tabs').innerHTML = t.map(x => '<button class="' + (S.tab === x[0] ? 'on' : '') + '" onclick="S.tab=\'' + x[0] + '\';render()">' + x[1] + '</button>').join('');
  document.getElementById('summary').innerHTML = renderSummary();
  const bg = document.getElementById('bgL'); if (bg) bg.hidden = S.me.role !== 'Owner';
  document.getElementById('who').textContent = 'Stock ' + S.loc + ' · ' + S.me.nama;
  const v = document.getElementById('view'), sub = document.getElementById('subtitle');
  if (S.tab === 'inv') { sub.textContent = itemsLoc().length + ' item dalam inventory ' + S.loc; v.innerHTML = renderInventory(); }
  if (S.tab === 'buy') { sub.textContent = 'Buying List ' + S.loc + ' · ' + S.data.month; v.innerHTML = renderBuying(); }
  if (S.tab === 'bought') { sub.textContent = 'Apa yang betul-betul dibeli'; v.innerHTML = boughtView(); }
  if (S.tab === 'rcv') { sub.textContent = 'Apa yang betul-betul sampai'; v.innerHTML = receiveView(); }
  if (S.tab === 'set') { sub.textContent = S.me.role === 'Owner' ? 'Owner: akses penuh' : 'Edit item'; v.innerHTML = renderSetting(); }
}
