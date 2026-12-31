// Kaunter · Denture: kutip hari ni, senarai pesakit, dan perhatian (Ruby / owner). Server: Pusat Lab Denture.gs
const KT = {d: null, tab: 'kutip', isi: {}, buka: '', cari: '', tambah: {}, ralat: {}};
const ktR = v => 'RM' + (Number(v) || 0).toLocaleString('en-MY', {minimumFractionDigits: Number(v) % 1 ? 2 : 0, maximumFractionDigits: 2});
const ktT = t => { const m = String(t || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'][m[2] - 1] : 'tarikh belum set'; };
const ktS = s => String(s || '').split(' · ')[0], $k = s => document.querySelector(s);
KT.say = m => { const t = $k('#ktT'); t.textContent = m; clearTimeout(KT._t); KT._t = setTimeout(() => { t.textContent = ''; }, 3600); };

KT.mula = async function () {
  if (labPcKaunter()) return KT.gagal('Akaun PC kaunter hanya papar QR. Login dengan akaun sendiri untuk buka Denture.');
  if (labLatihOn()) { const w = new URLSearchParams(location.search).get('as'); LabInv.watak = ['cs', 'ruby', 'owner'].indexOf(w) >= 0 ? w : 'cs'; }
  await KT.muat(); setInterval(() => { if (!document.hidden) KT.muat(true); }, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) KT.muat(true); });
  window.addEventListener('storage', e => { if (labLatihOn() && e.key === 'psPusatLabDB') KT.muat(true); });   // page ujian: Dr dan kaunter sebelah menyebelah
};
KT.muat = async function (senyap) { try { KT.terima(await labApi('dentMuat')); } catch (e) { if (!senyap) KT.gagal(/Fungsi tiada/.test(e.message) ? 'Denture belum aktif. Server Pusat Lab perlu dikemas kini dulu (owner).' : e.message); } };
KT.terima = d => { KT.d = d; KT.lukis(); };
KT.gagal = m => { $k('#kt').innerHTML = '<div class="kt-c" style="max-width:460px;margin:60px auto"><b>Denture</b><p>' + labE(m) + '</p><button class="kt-b" onclick="labLoginSemula()">Log masuk semula</button></div>'; };
/** Hantar ke server. Butang dikunci supaya tak tertekan dua kali. */
KT.buat = async function (b, kunci, kata, ...a) { b.disabled = true; const lama = b.textContent; b.textContent = 'Menyimpan…'; delete KT.ralat[kunci]; try { const d = await labApi(...a); delete KT.isi[kunci]; delete KT.tambah[kunci]; KT.terima(d); KT.say(kata); return true; } catch (e) { b.disabled = false; b.textContent = lama; KT.ralat[kunci] = e.message; KT.lukis(); return false; } };

KT.tunggu = () => KT.d.plan.reduce((L, p) => L.concat(p.visit.map((v, i) => ({p, v, no: i + 1})).filter(x => x.v.st === 'hantar')), []);
KT.kurang = () => KT.d.plan.reduce((L, p) => L.concat(p.bayar.filter(b => !b.batal && b.rm < b.min).map(b => ({p, b, v: p.visit.find(v => v.id === b.v) || {}}))), []).filter(x => Date.now() - Date.parse(x.b.t.slice(0, 10)) < 60 * 864e5).sort((a, b) => b.b.t.localeCompare(a.b.t));
KT.minta = () => KT.tunggu().filter(x => x.v.minta && !x.v.minta.jwb);

KT.lukis = function () {
  const d = KT.d, urus = d.me.urus, T = KT.tunggu(), M = KT.minta(), n2 = M.length + d.lama.length, L = [['kutip', 'Kutip', T.length], ['pesakit', 'Pesakit', 0]].concat(urus ? [['hati', 'Perhatian', n2]] : []); if (!L.some(x => x[0] === KT.tab)) KT.tab = 'kutip';
  const html = '<header class="kt-h">' + (labUji() ? '' : '<a href="' + (window.PS_HOME || 'staf.html') + '" aria-label="Balik">‹</a>') + '<div><small>PUSAT CS · DENTURE</small><h1>' + ({kutip: 'Kutip hari ni', pesakit: 'Semua pesakit', hati: 'Perhatian'})[KT.tab] + '</h1></div><span>' + labE(d.me.nama) + '</span></header><nav class="kt-n">' + L.map(x => '<button data-tab="' + x[0] + '"' + (KT.tab === x[0] ? ' class="on"' : '') + '>' + x[1] + (x[2] ? ' <em>' + x[2] + '</em>' : '') + '</button>').join('') + '</nav><main class="kt-m">' +
    (KT.tab === 'kutip' ? (T.map(KT.borang).join('') || '<section class="kt-c kt-0"><b>Tiada kutipan menunggu.</b><span>Nama pesakit masuk sini sendiri bila Dr tekan "Done, send to counter".</span></section>') + KT.hariNi() : KT.tab === 'pesakit' ? KT.pesakit() : KT.hati(M)) + '</main>';
  const t = document.createElement('div'), akar = $k('#kt'); t.innerHTML = html; if (akar.querySelector('main')) KT.samakan(akar, t); else akar.replaceChildren(...t.childNodes); KT.sambung();
};
/** Tukar skrin tanpa menyentuh kotak yang sedang ditaip (keyboard phone tak tertutup). */
KT.samakan = function (lama, baru) {
  const F = document.activeElement, L = Array.from(lama.childNodes), B = Array.from(baru.childNodes), sama = (a, b) => a.nodeType === b.nodeType && a.tagName === b.tagName && (!a.dataset || (a.dataset.v === b.dataset.v && a.dataset.f === b.dataset.f));
  B.forEach((b, i) => { const a = L[i]; if (!a) return lama.appendChild(b); if (a === F && sama(a, b)) return; if (a.contains(F) && F !== document.body && sama(a, b)) { Array.from(b.attributes).forEach(x => a.setAttribute(x.name, x.value)); return KT.samakan(a, b); } a.replaceWith(b); }); L.slice(B.length).forEach(a => a.remove());
};
KT.isiOf = k => KT.isi[k] = KT.isi[k] || {amt: null, cara: '', sebab: ''};
/** Semak borang: sama dengan peraturan server. */
KT.semak = function (x) {
  const {p, v} = x, s = KT.isiOf(v.id), min = v.min, a = s.amt === null ? min : Number(s.amt) || 0, iss = v.stage === 'Issue', lebih = a > p.baki, kurang = a < min, lulus = !!v.lulus, perluLulus = iss && a < p.baki && !lulus;
  return {s, a, min, iss, lebih, kurang, lulus, perluLulus, boleh: !lebih && !perluLulus && (!kurang || !!s.sebab.trim()) && (a === 0 || !!s.cara),
    mesej: lebih ? 'Lebih dari baki ' + ktR(p.baki) + '. Semak jumlah.' : perluLulus ? 'Belum cukup. Denture hanya boleh diserah kalau owner luluskan.' : kurang ? 'Kurang ' + ktR(min - a) + ' dari minimum. Owner dan Ruby akan nampak.' : 'Baki selepas ni: ' + ktR(p.baki - a) + (a > min ? ' (bayar lebih ' + ktR(a - min) + ')' : ''), merah: lebih || kurang || perluLulus};
};
KT.cara = (k, s) => '<div class="kt-3">' + KT.d.cara.map(c => '<button data-cara="' + k + '|' + c + '" aria-pressed="' + (s.cara === c) + '"' + (s.cara === c ? ' class="on"' : '') + '>' + c + '</button>').join('') + '</div>';
KT.borang = function (x) {
  const {p, v, no} = x, z = KT.semak(x), s = z.s, nm = v.item.map(k => ktS((p.item.find(i => i.kod === k) || {}).sum || k)).join(' + '), m = v.minta;
  return '<section class="kt-c on" data-v="' + v.id + '"><div><b class="n">' + labE(p.p) + '</b><small>Visit ' + no + ' · ' + labE(v.stage) + ' · ' + labE(p.dr) + '</small></div><div class="kt-x"><small>' + (z.iss ? 'BAKI PENUH SEBELUM SERAH DENTURE' : 'MINIMUM HARI NI') + '</small><strong>' + ktR(z.min) + '</strong><span>' + (z.iss ? 'Visit terakhir. Semua baki perlu dijelaskan.' : 'Lab ' + ktR(v.kos) + (nm ? ' (' + labE(nm) + ')' : '') + ' + ' + ktR(v.tambah)) + '</span></div>' +
    '<div class="kt-r"><span>Baki keseluruhan</span><b>' + ktR(p.baki) + '</b></div><label>Jumlah sebenar dibayar (RM)<input class="kt-in b" inputmode="decimal" data-f="amt|' + v.id + '" value="' + (s.amt === null ? z.min : labE(s.amt)) + '"></label>' + KT.cara(v.id, s) + '<div class="kt-s' + (z.merah ? ' m' : '') + '" data-ms>' + z.mesej + '</div>' +
    '<label data-sb' + (z.kurang || z.perluLulus ? '' : ' hidden') + '>' + (z.perluLulus ? 'Sebab belum bayar penuh' : 'Sebab kurang dari minimum') + '<input class="kt-in" data-f="sebab|' + v.id + '" value="' + labE(s.sebab) + '" placeholder="cth: bawa cash tak cukup"></label>' +
    (m && !m.jwb ? '<div class="kt-w">Menunggu owner luluskan · diminta ' + labE(m.oleh) + ': ' + labE(m.sebab) + '</div>' : m && m.jwb === 'tolak' ? '<div class="kt-w m">Owner tak luluskan. Kutip baki penuh.</div>' : v.lulus ? '<div class="kt-w h">Owner dah luluskan serah dengan baki.</div>' : '') +
    (KT.ralat[v.id] ? '<div class="kt-s m">' + labE(KT.ralat[v.id]) + '</div>' : '') + '<button class="kt-b g" data-simpan="' + v.id + '"' + (z.boleh ? '' : ' disabled') + '>' + (z.a > 0 && !s.cara && !z.merah ? 'Pilih QR, Kad atau Tunai' : 'Simpan bayaran') + '</button><button class="kt-b" data-minta="' + v.id + '"' + (z.perluLulus && !(m && !m.jwb) ? '' : ' hidden') + (s.sebab.trim() ? '' : ' disabled') + '>Minta owner luluskan</button>' + KT.rekod(p) + '</section>';
};
/** Yang dah dikutip hari ni, supaya senang padankan masa tutup hari. */
KT.hariNi = function () {
  const L = KT.d.plan.reduce((a, p) => a.concat(p.bayar.filter(b => !b.batal && b.rm && b.t.slice(0, 10) === KT.d.hari).map(b => ({p, b}))), []); if (!L.length) return ''; const J = KT.d.cara.map(c => [c, L.filter(x => x.b.cara === c).reduce((a, x) => a + x.b.rm, 0)]).filter(x => x[1]);
  return '<section class="kt-c"><div><b class="n">Dah dikutip hari ni · ' + ktR(L.reduce((a, x) => a + x.b.rm, 0)) + '</b><small>' + J.map(x => x[0] + ' ' + ktR(x[1])).join(' · ') + '</small></div><div class="kt-l">' + L.map(x => '<div class="kt-r"><span>' + labE(x.p.p) + '<small>' + labE(x.b.t.slice(11) + ' · ' + x.b.cara + ' · ' + x.b.oleh) + ' · baki ' + ktR(x.p.baki) + '</small></span><b>' + ktR(x.b.rm) + '</b></div>').join('') + '</div></section>';
};
KT.rekod = function (p) {
  if (!p.bayar.length) return ''; const N = b => { const i = p.visit.findIndex(v => v.id === b.v); return i < 0 ? 'Bayaran tambahan' : p.visit[i].stage; };
  return '<div class="kt-l"><h2>Rekod bayaran</h2>' + p.bayar.map(b => '<div class="kt-r' + (b.batal ? ' x' : '') + '"><span>' + ktT(b.t) + ' · ' + labE(N(b)) + '<small' + (b.rm < b.min && !b.batal ? ' class="m"' : '') + '>' + labE((b.batal ? 'Dibatalkan: ' + b.batal.sebab : b.cara + (b.rm < b.min ? ' · kurang ' + ktR(b.min - b.rm) + ': ' + b.sebab : '')) + ' · ' + (b.batal || b).oleh) + '</small></span><b>' + ktR(b.rm) + '</b>' + (KT.d.me.urus && !b.batal ? '<button class="kt-t" data-bb="' + p.id + '|' + b.id + '">Batal</button>' : '') + '</div>').join('') + '<div class="kt-r j"><span>Harga ' + ktR(p.harga) + ' · Baki</span><b>' + ktR(p.baki) + '</b></div></div>';
};
KT.pesakit = function () {
  const q = KT.cari.trim().toLowerCase(), A = KT.d.plan.filter(p => p.st !== 'batal' && (!q || (p.p + ' ' + p.dr).toLowerCase().indexOf(q) >= 0)).sort((a, b) => (a.st === 'aktif' ? 0 : 1) - (b.st === 'aktif' ? 0 : 1));
  return '<input class="kt-in kt-q" data-f="cari|" value="' + labE(KT.cari) + '" placeholder="Cari nama pesakit atau Dr" aria-label="Cari pesakit">' + (A.map(p => { const on = KT.buka === p.id, n = p.visit.find(v => v.st !== 'bayar'), s = KT.isiOf(p.id), t = KT.tambah[p.id];
    return '<section class="kt-c"><button class="kt-p" data-p="' + p.id + '" aria-expanded="' + on + '"><span><b class="n">' + labE(p.p) + '</b><small>' + labE(p.dr) + ' · ' + (p.st === 'siap' ? 'selesai' : n ? 'seterusnya: ' + labE(n.stage) + ', ' + (n.st === 'hantar' ? 'di kaunter' : ktT(n.t)) : 'tunggu baki') + '</small></span><b>' + (p.st === 'siap' ? 'Selesai' : 'Baki ' + ktR(p.baki)) + '</b></button>' + (!on ? '' :
      '<div class="kt-l">' + p.visit.map((v, i) => '<div class="kt-r"><span>' + (i + 1) + '. ' + labE(v.stage) + '<small>' + ktT(v.t) + '</small></span><b>' + (v.st === 'bayar' ? '✓ Dibayar' : v.st === 'hantar' ? 'Di kaunter' : 'Min ' + ktR(v.min)) + '</b></div>').join('') + '</div>' + KT.rekod(p) + (p.baki > 0 ? (t ? '<label>Bayaran tambahan (RM)<input class="kt-in b" inputmode="decimal" data-f="amt|' + p.id + '" value="' + labE(s.amt || '') + '"></label>' + KT.cara(p.id, s) + (KT.ralat[p.id] ? '<div class="kt-s m">' + labE(KT.ralat[p.id]) + '</div>' : '') + '<button class="kt-b g" data-lagi="' + p.id + '">Simpan bayaran</button>' : '<button class="kt-b" data-tambah="' + p.id + '">+ Bayaran tambahan</button>') : '')) + '</section>'; }).join('') || '<section class="kt-c kt-0"><b>Tiada pesakit.</b></section>');
};
KT.hati = function (M) {
  const d = KT.d, K = KT.kurang(), S = (t, n, L) => '<section class="kt-c"><div><b class="n">' + t + '</b><small>' + n + '</small></div>' + (L || '<div class="kt-s">Tiada.</div>') + '</section>';
  return S('Minta serah denture dengan baki · ' + M.length, 'Owner sahaja boleh luluskan', M.map(x => '<div class="kt-r"><span><b>' + labE(x.p.p) + '</b><small>' + labE(x.p.dr + ' · ' + x.v.minta.oleh + ': ' + x.v.minta.sebab) + '</small></span><b>Baki ' + ktR(x.p.baki) + '</b></div>' + (d.me.owner ? '<div class="kt-2"><button class="kt-b" data-lulus="' + x.p.id + '|' + x.v.id + '|">Tak lulus</button><button class="kt-b g" data-lulus="' + x.p.id + '|' + x.v.id + '|1">Luluskan</button></div>' : '')).join('')) +
    S('Item lab siap tapi belum digunakan · ' + d.lama.length, 'Lebih ' + d.set.lama + ' hari di klinik. Tanya Dr, atau panggil pesakit.', d.lama.map(k => '<div class="kt-r"><span><b>' + labE(k.p) + '</b><small>' + labE(k.kod + ' · ' + ktS(k.sum) + ' · ' + k.dr) + '</small></span><b class="m">' + k.hari + ' hari</b></div>').join('')) +
    S('Bayar kurang dari minimum · ' + K.length, '60 hari lepas', K.map(x => '<div class="kt-r"><span><b>' + labE(x.p.p) + '</b><small>' + labE(ktT(x.b.t) + ' · ' + (x.v.stage || '') + ' · ' + x.b.sebab + ' · ' + x.b.oleh) + '</small></span><b class="m">' + ktR(x.b.rm) + ' / ' + ktR(x.b.min) + '</b></div>').join(''));
};
KT.sambung = function () {
  const on = (s, f) => document.querySelectorAll(s).forEach(b => b.onclick = () => f(b)), cari = id => KT.tunggu().find(x => x.v.id === id);
  on('[data-tab]', b => { KT.tab = b.dataset.tab; KT.lukis(); }); on('[data-p]', b => { KT.buka = KT.buka === b.dataset.p ? '' : b.dataset.p; KT.lukis(); });
  on('[data-cara]', b => { const [k, c] = b.dataset.cara.split('|'); KT.isiOf(k).cara = c; KT.lukis(); });
  document.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { const [m, k] = i.dataset.f.split('|'); if (m === 'cari') { KT.cari = i.value; return KT.lukis(); } if (m === 'amt') i.value = i.value.replace(/[^\d.]/g, ''); KT.isiOf(k)[m] = i.value; if (cari(k)) KT.lukis(); });
  on('[data-simpan]', b => { const x = cari(b.dataset.simpan), z = KT.semak(x); if (z.boleh) KT.buat(b, x.v.id, 'Bayaran ' + ktR(z.a) + ' disimpan', 'dentBayar', x.p.id, x.v.id, {rm: z.a, cara: z.s.cara, sebab: z.s.sebab}); });
  on('[data-minta]', b => { const x = cari(b.dataset.minta); KT.buat(b, x.v.id, 'Dihantar kepada owner', 'dentMinta', x.p.id, x.v.id, KT.isiOf(x.v.id).sebab); });
  on('[data-tambah]', b => { KT.tambah[b.dataset.tambah] = 1; KT.lukis(); }); on('[data-lagi]', b => { const k = b.dataset.lagi, s = KT.isiOf(k); KT.buat(b, k, 'Bayaran ' + ktR(s.amt) + ' disimpan', 'dentBayar', k, '', {rm: Number(s.amt) || 0, cara: s.cara}); });
  on('[data-lulus]', async b => { const [p, v, y] = b.dataset.lulus.split('|'); if (!await KT.buat(b, v, y ? 'Diluluskan' : 'Tak diluluskan', 'dentLulus', p, v, !!y)) KT.say(KT.ralat[v]); });
  on('[data-bb]', async b => { const [p, id] = b.dataset.bb.split('|'), a = await labTanya('Batalkan rekod bayaran?', 'Rekod asal kekal dalam senarai. Kaunter boleh rekod semula.', [{k: 's', l: 'Sebab', ph: 'cth: salah taip jumlah'}], 'Batalkan rekod'); if (a) KT.buat(b, id, 'Rekod dibatalkan', 'dentBatalBayar', p, id, a.s).then(o => { if (!o) KT.say(KT.ralat[id]); }); });
};
