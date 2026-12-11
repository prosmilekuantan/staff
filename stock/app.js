// ===== App — state, panggil server, navigasi =====
const S = { me: null, perms: {}, data: null, loc: 'Surgery', tab: 'inv', sub: 'list', sort: 'cat', sel: null,
  picked: {}, pay: {}, prices: {}, isel: {}, bsel: {}, rsel: {}, q: '', lowOnly: false, editId: null, ieditId: null };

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
function locSelect(id, cur) { return '<select id="' + id + '">' + myLocs().map(l => '<option ' + (l === cur ? 'selected' : '') + '>' + l + '</option>').join('') + '</select>'; }
function itemsLoc() { return S.data.items.filter(i => locOf(i) === S.loc); }
function item(id) { return S.data.items.find(i => i.ID === id) || { Nama: '(item dipadam)', Kategori: '', Unit: '', Lokasi: S.loc }; }
function buyLoc() { return S.data.buy.filter(b => locOf(item(b.ItemID)) === S.loc); }
function sellersOf(id) { return S.data.sellers.filter(s => s.ItemID === id); }
function favOf(id) { const l = sellersOf(id); return l.find(s => s.Fav === true) || l[0]; }
function buyOf(id) {
  const l = S.data.buy.filter(b => b.ItemID === id);
  return l.find(b => b.Status === 'Pending') || l.find(b => b.Status === 'Dibayar') || l.find(b => b.Status === 'Diterima');
}
function u(it) { return it && it.Unit ? ' ' + esc(it.Unit) : ''; }
function isLow(it) { return it.Min !== '' && Number(it.Stok) <= Number(it.Min); }
function priceTag(s) { return s && Number(s.LastPrice) > 0 ? 'RM ' + Number(s.LastPrice).toFixed(2) + '/unit (' + esc(String(s.LastPriceDate).slice(5, 10).split('-').reverse().join('/')) + ')' : ''; }
function sugMin(id) { const m = S.data.usage[id]; return m ? Math.max(1, Math.ceil(m / 2)) : null; }
function sorted(list, getItem) {
  const key = { item: x => item(getItem(x)).Nama.toLowerCase(),
    cat: x => item(getItem(x)).Kategori + '|' + item(getItem(x)).Nama.toLowerCase(),
    seller: x => { const f = favOf(getItem(x)); return (f ? f.Nama : '~') + '|' + item(getItem(x)).Nama.toLowerCase(); } }[S.sort];
  return list.slice().sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}
function sortBar() {
  return '<span class="small muted"><b>Sort:</b></span>' + [['item', 'Item A–Z'], ['cat', 'Kategori'], ['seller', 'Seller']]
    .map(o => '<button class="chip ' + (S.sort === o[0] ? 'on' : '') + '" onclick="S.sort=\'' + o[0] + '\';render()">' + o[1] + '</button>').join('');
}
function go(tab, sub, low) { S.tab = tab; if (sub) S.sub = sub; if (low !== undefined) S.lowOnly = low; render(); }

// ---- ringkasan untuk owner ----
function renderSummary() {
  if (S.me.role !== 'Owner') return '';
  const pend = buyLoc().filter(b => b.Status === 'Pending');
  const fresh = pend.filter(b => String(b.Tarikh).slice(0, 10) === S.data.today && String(b.Oleh).indexOf('List staff') < 0).length;
  const low = itemsLoc().filter(i => isLow(i) && !(buyOf(i.ID) && buyOf(i.ID).Status !== 'Diterima')).length;
  const wait = buyLoc().filter(b => b.Status === 'Dibayar').length;
  const noSel = pend.filter(b => !favOf(b.ItemID)).length;
  const card = (n, label, js, col) => '<button class="card pad" style="flex:1 1 180px;text-align:left;border-left:0;' + (n ? '' : 'opacity:.6') + '" onclick="' + js + '">' +
    '<div style="font-size:24px;font-weight:700;color:' + col + '">' + n + '</div><div class="small muted"><b>' + label + '</b></div></button>';
  return '<div class="bar" style="gap:12px">' + card(fresh, 'Request baru hari ni', "go('buy','list')", '#111111') +
    card(low, '⚠️ Perlu restock (belum request)', "go('inv',null,true)", '#B91C1C') +
    card(wait, '🚚 Dah bayar, menunggu barang', "go('buy','rcv')", '#92400E') +
    card(noSel, 'Belum ada seller', "go('set')", '#991B1B') + '</div>';
}

function render() {
  if (myLocs().indexOf(S.loc) < 0) S.loc = myLocs()[0];
  document.getElementById('locPills').innerHTML = myLocs()
    .map(l => '<button class="' + (S.loc === l ? 'pill-on' : 'muted-w') + '" style="border:0;' + (S.loc === l ? '' : 'background:transparent') + '" onclick="S.loc=\'' + l + '\';S.isel={};S.bsel={};S.rsel={};S.picked={};render()">' + l + '</button>').join('');
  const t = [];
  if (can('view')) t.push(['inv', 'Inventory']);
  if (can('viewBuy') || can('checkout') || can('receive')) t.push(['buy', 'Buying List · ' + buyLoc().filter(b => b.Status === 'Pending').length]);
  if (can('editItem')) t.push(['set', 'Setting']);
  if (!t.some(x => x[0] === S.tab)) S.tab = t[0] ? t[0][0] : 'inv';
  document.getElementById('tabs').innerHTML = t.map(x => '<button class="' + (S.tab === x[0] ? 'on' : '') + '" onclick="S.tab=\'' + x[0] + '\';render()">' + x[1] + '</button>').join('');
  document.getElementById('summary').innerHTML = renderSummary();
  document.getElementById('who').textContent = 'Stock ' + S.loc + ' · ' + S.me.nama;
  const v = document.getElementById('view'), sub = document.getElementById('subtitle');
  if (S.tab === 'inv') { sub.textContent = itemsLoc().length + ' item dalam inventory ' + S.loc; v.innerHTML = renderInventory(); }
  if (S.tab === 'buy') { sub.textContent = 'Buying List ' + S.loc + ' · ' + S.data.month; v.innerHTML = renderBuying(); }
  if (S.tab === 'set') { sub.textContent = S.me.role === 'Owner' ? 'Owner: akses penuh' : 'Edit item'; v.innerHTML = renderSetting(); }
}
