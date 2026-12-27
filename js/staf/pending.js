// Pending (owner): timeline ikut tarikh. Tekan tarikh → keluar butiran → putuskan di situ. Pills: Klinik / Lab / Staf / Gaji.
const PU = {sek: '', buka: null, tolak: '', nota: '', borang: false, t: '', due: '', ts: ''};
V.pending = {async render() {
  if (PS.win() !== 'owner') return go('utama');
  const p = (location.hash.split('/')[1] || ''); if (/^\d{4}-\d{2}-\d{2}$/.test(p)) PU.buka = p;
  pdLukis(); await pdMuat(() => { if (location.hash.indexOf('#pending') === 0) pdLukis(); });
}};
function pdLukis() {
  if (!PD.srv && !PD.ralat) return page('<div class="view"><h1 class="h1">Pending</h1><div class="empty">Memuatkan…</div></div>');
  const a = document.activeElement, fokus = a && a.id, ini = LAJU.hari(), lebar = innerWidth >= 900; if (lebar && PU.sek === 'todo') PU.sek = '';
  const L = pdTarikh(PU.sek), n = pdBil(), T = pdTarikh('todo'), nT = T.reduce((a, g) => a + g.n, 0);
  const tl = (X, kosong) => X.length ? '<ol class="tl">' + X.map(g => pdHari(g, ini)).join('') + '</ol>' : '<div class="empty">' + kosong + '</div>';
  const panelTodo = pdBorang() + tl(T, 'Tiada to-do. Tulis di atas dan tekan +.');
  const panelPd = (PD.ralat ? '<div class="card"><div class="muted">' + esc(PD.ralat) + '</div></div>' : '') + tl(L, 'Tiada pending' + (PU.sek ? ' untuk ' + PU.sek : '') + '.');
  page('<div class="view pd"><div><h1 class="h1">Pending</h1><div class="muted" style="font-size:14.5px;margin-top:3px">' + (n ? n + ' perkara sampai hari ni' : 'Semua dah settle') + '</div></div>' +
    '<div class="pills pd-p">' + ['', 'Klinik', 'Lab', 'Staf', 'Gaji'].concat(lebar ? [] : ['todo']).map(s => { const b = s === 'todo' ? nT : pdBil(s, true); return '<button class="pill' + (PU.sek === s ? ' on' : '') + '" data-s="' + s + '">' + (s === 'todo' ? '✓ To-do' : s || 'Semua') + (s && b ? ' ' + b : '') + '</button>'; }).join('') + '</div>' +
    (lebar ? '<div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:14px;align-items:start"><div>' + panelPd + '</div><div><h2 style="margin:0 0 8px;font-size:16px">To-do</h2>' + panelTodo + '</div></div>'
      : PU.sek === 'todo' ? panelTodo : panelPd) +
    (PD.gagal.length ? '<div class="small">Tak dapat semak: ' + esc(PD.gagal.join(', ')) + '</div>' : '') + '</div>');
  pdIkat(); if (fokus && $(fokus)) { $(fokus).focus(); const v = $(fokus).value; try { $(fokus).setSelectionRange(v.length, v.length); } catch (e) {} }
}
function pdHari(g, ini) {
  const b = PU.buka === g.w, j = [...new Set(g.l.map(x => x.jenis))].join(', '), m = pdNama(g.w);
  return '<li class="' + (g.w < ini ? 'lalu' : g.w === ini ? 'ini' : 'nanti') + (b ? ' on' : '') + '"><button class="tl-h" data-w="' + g.w + '" aria-expanded="' + b + '"><span><b>' + esc(m[0]) + '</b><small>' + esc(m[1]) + '</small>' + (b ? '' : '<small>' + esc(j) + '</small>') + '</span><em>' + g.n + '</em></button>' + (b ? '<div class="tl-b">' + g.l.map(pdKad).join('') + '</div>' : '') + '</li>';
}
const PD_BTN = {lewat: ['Tolak', 'Terima'], cuti: ['Tolak', 'Lulus'], tukar: ['Tolak', 'Lulus'], mohon: ['Tolak', 'Lulus'], drcuti: ['Tolak', 'Lulus'], ortho: ['Kekal aktif', 'Terminate'], letak: ['Bincang dulu', 'Terima']};
function pdKad(x) {
  const RK = {hijau: ['🟢 Selamat', 'Lepas cuti ni, operasi masih cukup orang.'], kuning: ['🟡 Ketat', 'Masih cukup, tapi tiada orang lebih.'], merah: ['🔴 Kacau operasi', 'Ada surgery atau counter yang tak cukup orang.']};
  const rk = x.risiko ? '<div class="pdr ' + x.risiko.warna + '"><b>' + RK[x.risiko.warna][0] + '</b><small>' + RK[x.risiko.warna][1] + '</small>' +
    (x.risiko.lain.length ? '<div class="pdl"><b>Juga mohon / dapat cuti tarikh sama (ikut siapa mohon dulu):</b>' + x.risiko.lain.map((o, i) => '<div>' + (i + 1) + '. ' + esc(o.n) + ' · ' + esc(o.jenis) + ' · ' + esc(o.status) + (o.dimohon ? ' (mohon ' + esc(dTk(o.dimohon)) + ')' : '') + '</div>').join('') + '</div>' : '') +
    '<details><summary>Siapa kerja kalau diluluskan</summary>' + x.risiko.hari.map(h => '<div class="pdh"><b>' + esc(dTk(h.d)) + '</b> ' + esc(h.kerja.join(', ')) + '</div>').join('') + '</details></div>' : '';
  if (x.k === 'rsterbit' || x.k === 'rsmerah') x = Object.assign({}, x, {href: 'staf.html#calendar', d: 'Buka Calendar, simpan setiap hari, kemudian tekan Publish di column Minggu.'});   // V33.6e: roster lewat → terus ke Calendar
  const r = x.dari ? (x.k === 'tukar' ? pdNama(x.dari)[0] + ' dan ' + pdNama(x.hingga)[0] : dTk(x.dari) + (x.hingga && x.hingga !== x.dari ? ' hingga ' + dTk(x.hingga) : '')) : '', e = esc(x.id), B = PD_BTN[x.k] || ['Tolak', 'OK'];   // jenis baru tanpa butang khas: jangan rosakkan senarai
  const btn = x.href ? '<a class="btn ghost" href="' + x.href + '">Buka</a>' : x.k === 'todo' ? '<button class="btn" data-y="' + e + '">Dah siap</button>' : x.k === 'rosak' ? (x.urus ? '' : '<button class="btn ghost" data-n="' + e + '">Tengah urus</button>') + '<button class="btn" data-y="' + e + '">Selesai</button>'
    : PU.tolak === x.id ? '' : '<button class="btn ghost" data-t="' + e + '">' + B[0] + '</button>' + (x.k === 'cuti' && x.jenis === 'MC' ? '<button class="btn ghost" data-lk="' + e + '" title="MC luar Kuantan: jadi EL, atau unpaid kalau AL habis">Luar Kuantan</button>' : '') + '<button class="btn" data-y="' + e + '">' + B[1] + '</button>';
  return '<section><div class="cps"><i>' + esc(x.jenis) + '</i>' + (x.sek && x.sek !== x.jenis ? '<i>' + x.sek + '</i>' : '') + (x.urus ? '<i class="y">Tengah diurus</i>' : '') + '</div><b>' + esc(x.t) + '</b>' + (r ? '<div class="r">' + esc(r) + '</div>' : '') + rk + (x.dimohon && x.k === 'cuti' ? '<div class="small">Dimohon ' + esc(dTk(x.dimohon)) + '</div>' : '') + (x.d ? '<div>' + esc(x.d) + '</div>' : '') + (x.bukti ? '<button class="lnk" data-b="' + e + '">Tengok gambar</button>' : '') +
    (PU.tolak === x.id ? '<input class="in" id="pdN" maxlength="200" placeholder="Sebab (pilihan, staf akan nampak)" value="' + esc(PU.nota) + '"><div class="g2"><button class="btn ghost" data-t="">Batal</button><button class="btn mrh" data-n="' + e + '">Sahkan tolak</button></div>' : btn ? '<div class="g2">' + btn + '</div>' : '') + '</section>';
}
const dTk = w => Number(w.slice(8)) + ' ' + BULAN[Number(w.slice(5, 7)) - 1].slice(0, 3);
function pdBorang() {
  const s = PU.ts || (['Klinik', 'Lab', 'Staf', 'Gaji'].indexOf(PU.sek) >= 0 ? PU.sek : 'Klinik');
  return '<form class="card pd-f" id="pdF"><div class="row"><input class="in" id="pdT" maxlength="180" placeholder="Tambah to-do" aria-label="Tambah to-do" autocomplete="off" value="' + esc(PU.t) + '" style="flex:1"><button class="btn" aria-label="Simpan to-do" style="width:48px;padding:0;color:#d4af37;font-size:22px">+</button></div>' +
    (PU.borang ? '<div class="pills">' + ['Klinik', 'Lab', 'Staf', 'Gaji'].map(k => '<button type="button" class="pill' + (s === k ? ' on' : '') + '" data-f="' + k + '">' + k + '</button>').join('') + '</div><label class="lb">Tarikh<input class="in" type="date" id="pdD" min="' + LAJU.hari() + '" value="' + (PU.due || LAJU.hari()) + '"></label>' : '') + '</form>';
}
function pdIkat() {
  const on = (q, f) => document.querySelectorAll('#root ' + q).forEach(b => b.onclick = () => f(b)), cari = id => pdSemua().find(x => x.id === id);
  on('[data-s]', b => { PU.sek = b.dataset.s; PU.ts = ''; pdLukis(); }); on('[data-w]', b => { PU.buka = PU.buka === b.dataset.w ? null : b.dataset.w; PU.tolak = ''; pdLukis(); }); on('[data-f]', b => { PU.ts = b.dataset.f; pdLukis(); });
  on('[data-t]', b => { PU.tolak = b.dataset.t; PU.nota = ''; pdLukis(); if ($('pdN')) $('pdN').focus(); }); if ($('pdN')) $('pdN').oninput = e => { PU.nota = e.target.value; };
  on('[data-y]', b => pdPutus(cari(b.dataset.y), true)); on('[data-lk]', b => { if (confirm('MC luar Kuantan: ditukar jadi EL (kalau AL ada) atau cuti tanpa gaji. Teruskan?')) pdPutus(cari(b.dataset.lk), 'luar'); }); on('[data-n]', b => pdPutus(cari(b.dataset.n), false)); on('[data-b]', b => pdGambar(b.dataset.b));
  $('pdT').onfocus = () => { if (!PU.borang) { PU.borang = true; pdLukis(); } }; $('pdT').oninput = e => { PU.t = e.target.value; }; if ($('pdD')) $('pdD').onchange = e => { PU.due = e.target.value; };
  $('pdF').onsubmit = async e => {
    e.preventDefault(); const t = PU.t.trim(), due = PU.due || LAJU.hari(), sek = PU.ts || (['Klinik', 'Lab', 'Staf', 'Gaji'].indexOf(PU.sek) >= 0 ? PU.sek : 'Klinik'); if (!t) return;
    // V74: terus nampak (tak tunggu server), simpan di belakang
    const tmp = {id: 'todo|tmp' + Date.now(), k: 'todo', sek: sek, jenis: 'To-do', t: t, d: '', w: due, n: 1};
    PD.srv = PD.srv || {list: []}; PD.srv.list = [tmp].concat(PD.srv.list || []); PU.t = ''; PU.due = ''; PU.borang = false; document.activeElement.blur(); pdKira(); pdLukis(); toast('Ditambah pada ' + pdNama(due)[0]);
    try { await psApi('staf', 'addTodo', ['[' + sek + '] ' + t, due]); LAJU.buang('pusat'); PD.srv = await psApi('pusat', 'pending', []); pdKira(); pdLukis(); }
    catch (x) { PD.srv.list = PD.srv.list.filter(z => z !== tmp); pdKira(); pdLukis(); toast('To-do tak disimpan: ' + x.message, true); }
  };
}
/** Hilang dari skrin terus; dihantar selepas 5 saat supaya sempat Undo (staf terima makluman bila dihantar). */
function pdPutus(x, ok) {
  if (!x) return; const nota = !ok && PU.tolak === x.id ? PU.nota : '', kata = x.k === 'todo' ? 'Siap' : x.k === 'rosak' ? (ok ? 'Selesai' : 'Tengah diurus') : ok === 'luar' ? 'MC luar Kuantan' : ok ? PD_BTN[x.k][1] : 'Ditolak';
  const id = GILIR.tambah('pusat', 'pendingPutus', [x.id, ok, nota], 5000); PU.tolak = ''; PU.nota = ''; pdKira(); pdLukis();
  const t = $('toast'); toast(kata + ': ' + x.t); t.innerHTML = '<span>' + esc(kata + ': ' + x.t) + '</span><button>Undo</button>'; t.classList.add('un'); clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = 'toast'; }, 4700);
  t.querySelector('button').onclick = () => { t.className = 'toast'; if (GILIR.buang(id)) { pdKira(); pdLukis(); } else toast('Dah dihantar, tak sempat Undo', true); };
}
GILIR.siap = o => { if (o.a !== 'pendingPutus') return; PS.semak(); if (o.g[1] || !/^rosak/.test(o.g[0])) { if (PD.srv) PD.srv.list = PD.srv.list.filter(x => x.id !== o.g[0]); } else if (PD.srv) PD.srv.list.forEach(x => { if (x.id === o.g[0]) x.urus = true; }); };
GILIR.gagal = (o, m) => { toast('Tak dapat disimpan: ' + m, true); if (location.hash.indexOf('#pending') === 0) { LAJU.buang('pusat'); V.pending.render(); } };
async function pdGambar(id) {
  $('busy').classList.add('on');
  try { const g = await psApi('pusat', 'pendingGambar', [id]), d = document.createElement('div'); d.className = 'lht modal'; d.innerHTML = '<img alt="Gambar bukti"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = g; d.onclick = () => d.remove(); document.body.appendChild(d); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
}
/** Kad di Utama owner: tarikh paling lama dulu. */
function pdKadUtama() {
  const L = PD.srv || PD.ralat ? pdTarikh('') : null, n = pdBil(), ini = LAJU.hari();
  return '<div class="card"><h3>Pending' + (n ? '<span class="chip">' + n + '</span>' : '') + '</h3>' + (!L ? '<div class="muted">Memuatkan…</div>' : L.length ? '<ol class="tl kecil">' + L.slice(0, 4).map(g => { const m = pdNama(g.w); return '<li class="' + (g.w < ini ? 'lalu' : g.w === ini ? 'ini' : 'nanti') + '"><a class="tl-h" href="#pending/' + g.w + '"><span><b>' + esc(m[0]) + '</b><small>' + esc([...new Set(g.l.map(x => x.jenis))].join(', ')) + '</small></span><em>' + g.n + '</em></a></li>'; }).join('') + '</ol>' : '<div class="muted" style="font-size:14.5px">' + (PD.ralat ? esc(PD.ralat) : 'Semua dah settle.') + '</div>') + '<a class="btn ghost" style="text-align:center" href="#pending">Buka semua · tambah to-do</a></div>';
}
