// PROSmile: Calendar (V33.5) · owner dan Manager. Satu menu untuk kalendar, roster dan tugas harian.
// Atas: kalendar bulan. Kotak biru gelap = buka malam, putih = buka siang, hitam = tutup.
//   Lampu isyarat: merah = belum simpan, kuning = dah simpan, hijau = published. Titik merah = tak cukup orang. PH / SH dari kalendar klinik.
// Tekan tarikh → roster minggu tu keluar di bawah (page sama). Tekan tarikh di header table → menu Ubah hari tu (minggu.js).
// Laju: minggu dipilih + 3 minggu ke depan dimuat awal (LAJU cache), jadi tekan tarikh terus keluar.
// Data: Pusat 25_Roster.gs (rosterBulan), 30_Minggu.gs (rosterMinggu, rosterUbahHari), 28_Terbit.gs (rosterTerbit).
let KC = null;   // data bulan (rosterBulan)
const KC_BLN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const kcYm = (ym, n) => { const p = ym.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 7); };

V.calendar = {tab: 'roster', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Calendar') + '<div class="view"><div class="card">Log keluar dan log masuk semula untuk buka Calendar.</div></div>');
  const d = location.hash.slice(1).split('/')[1] || mgSel || HOME.date, ym = d.slice(0, 7);
  page(bar('Calendar', 'Roster dan tugas harian') + '<div class="view kal kc"><div id="kcBox"><div class="card muted">Memuat kalendar…</div></div><div id="mgBox"></div></div>');
  const [b, w] = await Promise.all([KC && KC.ym === ym ? KC : psApi('pusat', 'rosterBulan', [ym]), MG && d >= MG.mula && d <= klTb(MG.mula, 6) ? MG : psApi('pusat', 'rosterMinggu', [d])]);
  KC = b; MG = w; mgSel = d; mgEd = null;
  if (!KC.boleh) return go('kalendar');
  kcDraw(); mgDraw(); kcPanas();
}};
{ const s0 = LAJU.segar; LAJU.segar = (m, a, d) => { if (m === 'pusat' && a === 'rosterBulan' && location.hash.slice(1).split('/')[0] === 'calendar' && KC && d.ym === KC.ym) { KC = d; kcDraw(); } else if (s0) s0(m, a, d); }; }

/** Muat awal minggu dipilih + 3 minggu depan, dan bulan sebelah, supaya tekan tarikh terus keluar. */
function kcPanas() {
  setTimeout(() => { [1, 2, 3].forEach(n => LAJU.ambil('pusat', 'rosterMinggu', [klTb(MG.mula, 7 * n)]).catch(() => {})); [-1, 1].forEach(n => LAJU.ambil('pusat', 'rosterBulan', [kcYm(KC.ym, n)]).catch(() => {})); }, 400);
}

function kcDraw() {
  const box = $('kcBox'); if (!box || !KC) return;
  const p = KC.ym.split('-').map(Number), mgA = MG ? MG.mula : '', mgB = MG ? klTb(MG.mula, 6) : '';
  const hari = h => {
    const d = h.d, luar = d.slice(0, 7) !== KC.ym;
    const tag = h.ph ? '<i class="ph">PH</i>' : h.sh ? '<i class="sh">SH</i>' : h.ev ? '<i class="ev">⚑</i>' : '';
    const tick = h.tutup ? '' : h.sv === 'T' ? '<i class="tl g" title="Published"></i>' : h.sv === 'S' ? '<i class="tl y" title="Dah simpan"></i>' : '<i class="tl r" title="Belum simpan"></i>';
    const cls = 'kcd' + (luar ? ' lr' : '') + (h.tutup ? ' tt' : h.m ? ' mlm' : '') + (d >= mgA && d <= mgB ? ' wk' : '') + (d === mgSel ? ' on' : '') + (d === KC.ini ? ' ini' : '');
    return '<button class="' + cls + '" data-kc="' + d + '"><b>' + Number(d.slice(8)) + '</b>' + tick + tag + (h.tutup ? '<small>Tutup</small>' : '') + (h.fl && !h.tutup && d >= KC.ini ? '<s></s>' : '') + '</button>';
  };
  const butang = w => {
    if (!w) return '<span></span>';
    if (w.terbit) return '<button class="kcw ok" disabled title="Minggu ' + w.n + ' dah publish"><b><i class="tl g"></i></b><small>Published</small></button>';
    if (w.lalu) return '<span class="kcw lalu"></span>';
    if (w.siap) return '<button class="kcw go" data-kw="' + w.isnin + '" data-kn="' + w.n + '"><b>' + (w.ubah ? '↻' : '➤') + '</b><small>' + (w.ubah ? 'Publish semula' : 'Publish') + '</small></button>';
    return '<button class="kcw' + (w.segera ? ' seg' : '') + '" disabled title="' + w.belum + ' hari belum disimpan">' + (w.segera ? '<b>!</b>' : '<b>' + w.belum + '</b>') + '<small>' + (w.segera ? w.belum + ' hari lagi' : 'belum') + '</small></button>';
  };
  let rows = '';
  for (let i = 0; i < 6; i++) { const H = KC.hari.slice(i * 7, i * 7 + 7); if (!H.length) break; rows += H.map(hari).join('') + butang((KC.mg || [])[i]); }
  box.innerHTML = '<div class="card kcc"><div class="kcn"><button data-kcm="-1" aria-label="Bulan sebelum">‹</button><b>' + KC_BLN[p[1] - 1] + ' ' + p[0] + '</b><button data-kcm="1" aria-label="Bulan depan">›</button></div>' +
    '<div class="kcg">' + MG_HARI.map(x => '<span>' + x + '</span>').join('') + '<span>Minggu</span>' + rows + '</div>' +
    '<div class="kcl"><span><i class="mlm"></i>Buka malam</span><span><i></i>Buka siang</span><span><i class="tt"></i>Tutup</span><span><i class="tl r"></i> Belum simpan</span><span><i class="tl y"></i> Dah simpan</span><span><i class="tl g"></i> Published</span><span><s></s> Tak cukup orang</span><span><b class="seg0">!</b> Minggu ni perlu disiapkan segera</span><span><i class="ph0">PH</i> cuti umum <i class="sh0">SH</i> cuti sekolah</span></div>' +
    '<div class="small" style="margin-top:6px">Tekan setiap tarikh, semak, tekan Simpan. Bila semua hari dalam minggu tu lampu hijau, butang Publish di kanan boleh ditekan.</div></div>';
  box.querySelectorAll('[data-kc]').forEach(b => b.onclick = () => kcTekan(b.dataset.kc));
  box.querySelectorAll('[data-kw]').forEach(b => b.onclick = async () => {
    if (!confirm('Publish roster Minggu ' + b.dataset.kn + '? Semua staf dan Dr dapat Updates jadual minggu tu.')) return;
    $('busy').classList.add('on');
    try { KC = await psApi('pusat', 'rosterTerbitMinggu', [b.dataset.kw]); toast('Minggu ' + b.dataset.kn + ' dah publish. Semua orang dapat Updates.'); kcDraw(); psApi('pusat', 'rosterMinggu', [mgSel]).then(r => { MG = r; mgDraw(); }).catch(() => {}); }
    catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
  box.querySelectorAll('[data-kcm]').forEach(b => b.onclick = async () => { const ym = kcYm(KC.ym, Number(b.dataset.kcm)); box.querySelector('.kcn b').textContent = 'Memuat…'; KC = await psApi('pusat', 'rosterBulan', [ym]); kcDraw(); kcPanas(); });
}
/** Tarikh yang dah terbit: tanya dulu sebelum buka untuk ubah. */
function kcBolehUbah(d) {
  const h = KC && KC.hari.find(x => x.d === d);
  return !h || h.sv !== 'T' || d < KC.ini || confirm('Roster ' + klHari(d) + ' ' + Number(d.slice(8)) + '/' + Number(d.slice(5, 7)) + ' dah publish.\nPasti nak ubah roster tarikh ni? Tarikh lain tak terjejas.');
}

/** Tekan tarikh: minggu sama → terus tukar hari dipilih. Minggu lain → muat minggu tu (biasanya dah ada dalam cache). */
async function kcTekan(d) {
  if (!kcBolehUbah(d)) return;
  history.replaceState(null, '', '#calendar/' + d);
  if (MG && d >= MG.mula && d <= klTb(MG.mula, 6)) { mgSel = d; mgEd = null; kcDraw(); mgDraw(); return kcSkrol(); }
  mgSel = d; kcDraw(); const bx = $('mgBox'); if (bx) bx.innerHTML = '<div class="card muted">Memuat roster…</div>';
  try { MG = await psApi('pusat', 'rosterMinggu', [d]); } catch (e) { return toast(e.message, true); }
  mgEd = null; kcDraw(); mgDraw(); kcSkrol(); kcPanas();
}
function kcSkrol() { const e = $('mgBox'); if (e && window.innerWidth < 900) e.scrollIntoView({behavior: 'smooth', block: 'start'}); }

/** Tukar minggu dari butang ‹ › dalam roster minggu. */
async function kcMinggu(n) {
  const d = klTb(MG.mula, 7 * n); await kcTekan(d);
  if (d.slice(0, 7) !== KC.ym && KC.hari.every(h => h.d !== d)) { KC = await psApi('pusat', 'rosterBulan', [d.slice(0, 7)]); kcDraw(); }
}

/* ---------- Setting tugas harian (owner / Manager) ----------
 * Setiap set = 1 Responsibility + 1 Cleaning. Seorang staf dapat satu set sehari (pilih dalam menu Ubah).
 * Disimpan di Pusat: Setting klinik → TUGAS_HARIAN (30_Minggu.gs tugasHarianSimpan).
 */
let TS = null, TSO = [], TSP = [];   // TSO = senarai orang, TSP = pemeriksa ikut turutan (email)
V.tugasset = {tab: 'roster', async render() {
  page(bar('Setting tugas harian', 'Owner dan Manager') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  const w = await psApi('pusat', 'rosterMinggu', [HOME.date]);
  if (!w.boleh) return page(bar('Setting tugas harian') + '<div class="view"><div class="card">Owner dan Manager sahaja.</div></div>');
  TSO = (w.hari[0] && w.hari[0].org || []).filter(o => o.win !== 'dr' || o.boss); TSP = (w.periksa || []).slice();
  TS = (w.tugas || []).map(x => { const s = typeof x === 'string' ? x : x.t, p = s.split(' | '); return {r: p[0] === '-' ? '' : p[0] || '', c: p[1] === '-' ? '' : p[1] || '', u: x.u || 'Klinik'}; }); tsDraw();
}};
function tsDraw() {
  page(bar('Setting tugas harian', 'Owner dan Manager') + '<div class="view kc"><div class="card"><div class="small" style="margin-bottom:10px">Setiap set = 1 Responsibility + 1 Cleaning. Seorang staf dapat satu set sehari.<br>Turutan = <b>priority</b>. Set 1 paling penting. Guna ↑ ↓ untuk susun.<br>Hari tu ada N staf → set 1 hingga N mesti ada orang. Set selebihnya tak dibuat hari tu.<br>Kalau staf MC / EL, set dia diambil alih oleh staf yang pegang set paling rendah. Staf tu dapat Updates.<br><b>Klinik</b> = assistant + counter. <b>Lab</b> = staf lab sahaja.</div>' +
    TS.map((x, i) => '<div class="tsr"><div class="tsh"><b>Set ' + (i + 1) + (i === 0 ? ' · paling penting' : '') + '</b><span><button class="btn ghost sm" data-tu="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Naik">↑</button><button class="btn ghost sm" data-td="' + i + '"' + (i < TS.length - 1 ? '' : ' disabled') + ' aria-label="Turun">↓</button></span></div><label>Untuk<select data-tk="' + i + '"><option' + (x.u !== 'Lab' ? ' selected' : '') + '>Klinik</option><option' + (x.u === 'Lab' ? ' selected' : '') + '>Lab</option></select></label><label>Responsibility<input data-tr="' + i + '" value="' + esc(x.r) + '" placeholder="contoh: Xray + Refreshment corner"></label><label>Cleaning<input data-tc="' + i + '" value="' + esc(x.c) + '" placeholder="contoh: Cermin pintu + Kaki 5"></label><button class="btn ghost sm" data-tx="' + i + '">Buang set</button></div>').join('') +
    '<button class="btn ghost" data-ta="1">+ Tambah set</button>' +
    '<h3 style="margin:18px 0 4px">Pemeriksa ikut turutan</h3><div class="small" style="margin-bottom:6px">Hari tu, app pilih orang pertama dalam senarai yang bekerja di klinik (bukan RD / cuti / WFH). Pemeriksa semak tugas staf dan tekan OK di Utama.<br>Kosong = Manager.</div>' +
    [0, 1, 2].map(i => '<label class="lb">Pemeriksa ' + (i + 1) + '<select class="in" data-tp="' + i + '"><option value="">–</option>' + TSO.map(o => '<option value="' + esc(o.e) + '"' + (TSP[i] === o.e ? ' selected' : '') + '>' + esc(o.n) + '</option>').join('') + '</select></label>').join('') +
    '<div style="height:8px"></div><div class="ka" style="margin-top:12px"><button class="btn ghost" onclick="history.back()">‹ Kembali</button><button class="btn gold" data-tv="1">Simpan</button></div></div></div>');
  const all = s => document.querySelectorAll('.view ' + s);
  all('[data-tr]').forEach(e => e.oninput = () => TS[Number(e.dataset.tr)].r = e.value);
  all('[data-tc]').forEach(e => e.oninput = () => TS[Number(e.dataset.tc)].c = e.value);
  all('[data-tk]').forEach(e => e.onchange = () => TS[Number(e.dataset.tk)].u = e.value);
  all('[data-tu]').forEach(b => b.onclick = () => { const i = Number(b.dataset.tu); [TS[i - 1], TS[i]] = [TS[i], TS[i - 1]]; tsDraw(); });
  all('[data-td]').forEach(b => b.onclick = () => { const i = Number(b.dataset.td); [TS[i + 1], TS[i]] = [TS[i], TS[i + 1]]; tsDraw(); });
  all('[data-tx]').forEach(b => b.onclick = () => { TS.splice(Number(b.dataset.tx), 1); tsDraw(); });
  all('[data-ta]').forEach(b => b.onclick = () => { TS.push({r: '', c: '', u: 'Klinik'}); tsDraw(); });
  all('[data-tp]').forEach(e => e.onchange = () => { TSP[Number(e.dataset.tp)] = e.value; });
  all('[data-tv]').forEach(b => b.onclick = async () => {
    $('busy').classList.add('on');
    try { TSP = await psApi('pusat', 'tugasPeriksaSimpan', [[0, 1, 2].map(i => TSP[i] || '').filter(Boolean)]); TS = await psApi('pusat', 'tugasHarianSimpan', [TS]); MG = null; toast('Tugas harian disimpan'); tsDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}
