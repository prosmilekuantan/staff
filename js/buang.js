// Buang data (owner, laptop): satu skrin untuk semua pusat. Server: Buang.gs dalam PROSmile Pusat (klinik) dan Buang.gs dalam Pusat BDL (lab).
const BG = {P: [['lab', 'Pusat Lab'], ['akaun', 'Pusat Accounting'], ['admin', 'Pusat Admin'], ['cs', 'Pusat CS'], ['stock', 'Pusat Stok'], ['mkt', 'Pusat Marketing']], pusat: '', k: '', o: {}, d: null, pilih: new Set(), tong: null, giliran: 0};
const $ = q => document.querySelector(q), E = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const bgSay = t => { const e = $('#bgT'); e.textContent = t; e.className = 'on'; clearTimeout(bgSay.h); bgSay.h = setTimeout(() => { e.className = ''; }, 4500); };
const bgApi = (fn, ...a) => psApi(BG.pusat === 'lab' ? 'lab' : 'pusat', fn, a), bgNama = p => (BG.P.find(x => x[0] === p) || ['', ''])[1];
const bgRalat = e => /Fungsi tiada|tidak dikenali|Unknown/i.test(e.message) ? 'Server belum ada fungsi ni. Paste Buang.gs dalam project ' + (BG.pusat === 'lab' ? '"Pusat BDL" (akaun bobbydentallab)' : '"PROSmile Pusat" (akaun prosmilekuantan)') + ', kemudian deploy New version.' : /akses/i.test(e.message) ? 'Page ni untuk owner sahaja.' : e.message;
/** Tanya dulu. Pulang true kalau setuju. */
const bgTanya = (tajuk, isi, butang, merah) => new Promise(ok => { const d = document.createElement('dialog'); d.innerHTML = '<h2>' + E(tajuk) + '</h2><div>' + isi + '</div><div class="a"><button class="b" data-x>Batal</button><button class="b ' + (merah ? 'm' : 'k') + '" data-y>' + E(butang) + '</button></div>'; document.body.appendChild(d); let j = false; d.querySelector('[data-x]').onclick = () => d.close(); d.querySelector('[data-y]').onclick = () => { j = true; d.close(); }; d.onclose = () => { d.remove(); ok(j); }; d.showModal(); });
function bgNav() {
  $('#bgP').innerHTML = BG.P.map(p => '<button data-p="' + p[0] + '"' + (BG.pusat === p[0] ? ' class="on" aria-pressed="true"' : '') + '>' + p[1] + '</button>').join('');
  document.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { location.hash = b.dataset.p; }; });
}
async function bgMuat(lagi) {
  const n = ++BG.giliran; if (!lagi) BG.pilih.clear(); BG.sibuk = true; bgLukis();
  try { const r = await bgApi('buangSenarai', BG.pusat, BG.k, Object.assign({}, BG.o, {lagi: lagi || 0})); if (n !== BG.giliran) return; if (lagi) r.L = BG.d.L.concat(r.L); BG.d = r; BG.k = r.k; BG.ralat = ''; } catch (e) { if (n !== BG.giliran) return; BG.d = null; BG.ralat = bgRalat(e); }
  BG.sibuk = false; bgLukis();
}
async function bgTong() { const n = ++BG.giliran; BG.k = '#tong'; BG.pilih.clear(); BG.sibuk = true; BG.tong = null; bgLukis(); try { const r = await bgApi('buangTong', BG.pusat); if (n !== BG.giliran) return; r.L = r.L.filter(x => x.p === BG.pusat); BG.tong = r; BG.ralat = ''; } catch (e) { BG.ralat = bgRalat(e); } BG.sibuk = false; bgLukis(); }
const bgRow = (id, t, b, x) => '<label class="r"><input type="checkbox" value="' + E(id) + '"' + (BG.pilih.has(id) ? ' checked' : '') + '><span><b>' + E(t) + '</b><small>' + E(b) + '</small></span>' + (x ? '<i>' + E(x) + '</i>' : '') + '</label>';
function bgLukis() {
  bgNav(); const M = $('#bgM'), T = BG.k === '#tong', d = BG.d, J = BG.J = d ? d.J : BG.J; M.className = '';
  if (BG.ralat) { M.className = 's'; M.innerHTML = '<section class="c"><h2>' + E(bgNama(BG.pusat)) + '</h2><p class="w x">' + E(BG.ralat) + '</p></section>'; return; }
  const fokus = document.activeElement && document.activeElement.id, L = T ? (BG.tong ? BG.tong.L : []) : d ? d.L : [];
  const sen = J ? '<section class="j" aria-label="Jenis rekod">' + J.map(j => '<button data-k="' + j.k + '" class="' + (BG.k === j.k ? 'on' : j.bil ? '' : 'k') + '"><span>' + E(j.n) + '</span><em>' + j.bil + '</em></button>').join('') + '<hr style="width:100%;border:0;border-top:1px solid #eee"><button data-k="#tong"' + (T ? ' class="on"' : '') + '><span>Tong sampah</span></button></section>' : '<section class="j"><div class="e">Memuatkan…</div></section>';
  const nama = T ? 'Tong sampah' : ((J || []).find(j => j.k === BG.k) || {n: ''}).n, n = BG.pilih.size;
  M.innerHTML = sen + '<section class="c"><h2>' + E(nama || 'Memuatkan…') + '</h2>' + (T ? '<p style="margin:2px 0 8px;color:#555">' + E(bgNama(BG.pusat)) + '. Selepas 30 hari, rekod dan gambarnya dibuang terus.</p>' : '<div class="g"><label class="q">Cari<input id="bgQ" type="search" placeholder="Nama, nombor, apa sahaja" value="' + E(BG.o.cari) + '"></label><label>Dari<input id="bgD" type="date" value="' + E(BG.o.dari) + '"></label><label>Hingga<input id="bgH" type="date" value="' + E(BG.o.hingga) + '"></label></div>') +
    (BG.sibuk && !L.length ? '<div class="e">Memuatkan…</div>' : !L.length ? '<div class="e">' + (T ? 'Tong sampah kosong.' : BG.o.cari || BG.o.dari || BG.o.hingga ? 'Tiada rekod yang sepadan.' : 'Tiada rekod.') + '</div>' :
      '<label class="r h"><input type="checkbox" id="bgS"' + (L.every(x => BG.pilih.has(x.id)) ? ' checked' : '') + '><span>Pilih semua ' + L.length + ' yang nampak</span></label>' + L.map(x => T ? bgRow(x.id, x.t, x.j + ' · dibuang ' + x.m + ' oleh ' + x.o + (x.n > 1 ? ' · ' + x.n + ' rekod berkait' : ''), x.baki + ' hari lagi') : bgRow(x.id, x.t, x.b, x.f ? 'Ada fail' : '')).join('') + (!T && d && d.jum > L.length ? '<div class="e"><button class="b" id="bgN">Tunjuk lagi (' + (d.jum - L.length) + ')</button></div>' : '')) + '</section>' +
    (n ? '<div class="f"><b>' + n + ' dipilih</b>' + (T ? '<button class="b" id="bgKk">Buang terus</button><button class="b k" id="bgPl">Pulihkan</button>' : '<button class="b m" id="bgB">Buang ' + n + ' rekod</button>') + '</div>' : '');
  M.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (b.dataset.k === '#tong') return bgTong(); BG.k = b.dataset.k; BG.o = {}; BG.d = BG.d && Object.assign({}, BG.d, {L: [], jum: 0}); bgMuat(); }; });
  M.querySelectorAll('.r input[value]').forEach(c => { c.onchange = () => { BG.pilih[c.checked ? 'add' : 'delete'](c.value); bgLukis(); }; });
  const S = $('#bgS'); if (S) S.onchange = () => { L.forEach(x => BG.pilih[S.checked ? 'add' : 'delete'](x.id)); bgLukis(); };
  const q = $('#bgQ'); if (q) { q.oninput = () => { BG.o.cari = q.value; clearTimeout(BG.tq); BG.tq = setTimeout(() => bgMuat(), 450); }; $('#bgD').onchange = e => { BG.o.dari = e.target.value; bgMuat(); }; $('#bgH').onchange = e => { BG.o.hingga = e.target.value; bgMuat(); }; if (fokus && $('#' + fokus)) { const f = $('#' + fokus); f.focus(); if (f.id === 'bgQ') f.setSelectionRange(f.value.length, f.value.length); } }
  const N = $('#bgN'); if (N) N.onclick = () => bgMuat(L.length); const jalan = async (fn, kata) => { document.querySelectorAll('.f button').forEach(b => { b.disabled = true; }); try { const r = await fn(); bgSay(kata(r)); } catch (e) { bgSay(bgRalat(e)); } };
  const B = $('#bgB'); if (B) B.onclick = async () => {
    const ids = [...BG.pilih], C = L.filter(x => BG.pilih.has(x.id)).slice(0, 5), duit = ['akaun', 'lab'].indexOf(BG.pusat) >= 0;
    if (!await bgTanya('Buang ' + ids.length + ' rekod?', '<p style="margin:0">' + C.map(x => E(x.t)).join('<br>') + (ids.length > 5 ? '<br>dan ' + (ids.length - 5) + ' lagi' : '') + '</p>' + (duit ? '<p class="w">Jumlah dalam laporan akan berubah ikut rekod yang dibuang.</p>' : '') + '<p style="margin:0">Masuk tong sampah. Boleh dipulihkan dalam 30 hari.</p>', 'Buang', true)) return;
    await jalan(async () => { let bil = 0, lepas = []; const had = BG.pusat === 'lab' ? 20 : 200; for (let i = 0; i < ids.length; i += had) { const r = await bgApi('buangJalan', BG.pusat, BG.k, ids.slice(i, i + had)); bil += r.bil; lepas = lepas.concat(r.lepas || []); } return {bil, lepas}; }, r => r.bil + ' rekod masuk tong sampah' + (r.lepas.length ? '. ' + r.lepas.length + ' tak dibuang: ' + r.lepas[0] : '')); bgMuat();
  };
  const P = $('#bgPl'); if (P) P.onclick = async () => { const ids = [...BG.pilih]; await jalan(() => bgApi('buangPulih', ids), r => r.bil + ' rekod dipulihkan'); bgTong(); };
  const K = $('#bgKk'); if (K) K.onclick = async () => { const ids = [...BG.pilih]; if (!await bgTanya('Buang terus ' + ids.length + ' rekod?', '<p style="margin:0">Rekod ni hilang dari sistem dan tak boleh dipulihkan dari sini. Gambar dan failnya masuk bin Google Drive.</p>', 'Buang terus', true)) return; await jalan(() => bgApi('buangKekal', ids), r => r.bil + ' rekod dibuang terus'); bgTong(); };
}
function bgMula() { const h = location.hash.slice(1), p = BG.P.some(x => x[0] === h) ? h : 'lab'; if (p === BG.pusat) return; Object.assign(BG, {pusat: p, k: '', o: {}, d: null, J: null, ralat: ''}); bgMuat(); }
window.addEventListener('hashchange', bgMula); if (Sess.get()) bgMula();
