// PROSmile: Calendar (V33.5) · owner dan Manager. Satu menu untuk kalendar, roster dan tugas harian.
// Atas: kalendar bulan. Kotak biru gelap = buka malam, putih = buka siang, hitam = tutup.
//   ✓✓ hijau = roster tarikh tu dah terbit. ✓ kelabu = belum terbit. Titik merah = tak cukup orang. PH / SH dari kalendar klinik.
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
  if (MG.boleh) psApi('pusat', 'rosterTerbitInfo', []).then(r => { TB = r; if (!mgEd) mgDraw(); }).catch(() => {});
}};
{ const s0 = LAJU.segar; LAJU.segar = (m, a, d) => { if (m === 'pusat' && a === 'rosterBulan' && location.hash.slice(1).split('/')[0] === 'calendar' && KC && d.ym === KC.ym) { KC = d; kcDraw(); } else if (s0) s0(m, a, d); }; }

/** Muat awal minggu dipilih + 3 minggu depan, dan bulan sebelah, supaya tekan tarikh terus keluar. */
function kcPanas() {
  setTimeout(() => { [1, 2, 3].forEach(n => LAJU.ambil('pusat', 'rosterMinggu', [klTb(MG.mula, 7 * n)]).catch(() => {})); [-1, 1].forEach(n => LAJU.ambil('pusat', 'rosterBulan', [kcYm(KC.ym, n)]).catch(() => {})); }, 400);
}

function kcDraw() {
  const box = $('kcBox'); if (!box || !KC) return;
  const p = KC.ym.split('-').map(Number), mgA = MG ? MG.mula : '', mgB = MG ? klTb(MG.mula, 6) : '';
  const sel = KC.hari.map(h => {
    const d = h.d, luar = d.slice(0, 7) !== KC.ym, terbit = KC.terbitHingga && d <= KC.terbitHingga;
    const tag = h.ph ? '<i class="ph">PH</i>' : h.sh ? '<i class="sh">SH</i>' : h.ev ? '<i class="ev">⚑</i>' : '';
    const tick = h.tutup || luar ? '' : terbit ? '<em class="t2">✓✓</em>' : '<em class="t1">✓</em>';
    const cls = 'kcd' + (luar ? ' lr' : '') + (h.tutup ? ' tt' : h.m ? ' mlm' : '') + (d >= mgA && d <= mgB ? ' wk' : '') + (d === mgSel ? ' on' : '') + (d === KC.ini ? ' ini' : '');
    return '<button class="' + cls + '" data-kc="' + d + '"><b>' + Number(d.slice(8)) + '</b>' + tick + tag + (h.tutup ? '<small>Tutup</small>' : '') + (h.fl && !luar && !h.tutup && d >= KC.ini ? '<s></s>' : '') + '</button>';
  }).join('');
  box.innerHTML = '<div class="card kcc"><div class="kcn"><button data-kcm="-1" aria-label="Bulan sebelum">‹</button><b>' + KC_BLN[p[1] - 1] + ' ' + p[0] + '</b><button data-kcm="1" aria-label="Bulan depan">›</button></div>' +
    '<div class="kcg">' + MG_HARI.map(x => '<span>' + x + '</span>').join('') + sel + '</div>' +
    '<div class="kcl"><span><i class="mlm"></i>Buka malam</span><span><i></i>Buka siang</span><span><i class="tt"></i>Tutup</span><span><em class="t2">✓✓</em> Dah terbit</span><span><em class="t1">✓</em> Belum terbit</span><span><s></s> Tak cukup orang</span><span><i class="ph0">PH</i> cuti umum <i class="sh0">SH</i> cuti sekolah</span></div></div>';
  box.querySelectorAll('[data-kc]').forEach(b => b.onclick = () => kcTekan(b.dataset.kc));
  box.querySelectorAll('[data-kcm]').forEach(b => b.onclick = async () => { const ym = kcYm(KC.ym, Number(b.dataset.kcm)); box.querySelector('.kcn b').textContent = 'Memuat…'; KC = await psApi('pusat', 'rosterBulan', [ym]); kcDraw(); kcPanas(); });
}

/** Tekan tarikh: minggu sama → terus tukar hari dipilih. Minggu lain → muat minggu tu (biasanya dah ada dalam cache). */
async function kcTekan(d) {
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
let TS = null;
V.tugasset = {tab: 'roster', async render() {
  page(bar('Setting tugas harian', 'Owner dan Manager') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  const w = await psApi('pusat', 'rosterMinggu', [HOME.date]);
  if (!w.boleh) return page(bar('Setting tugas harian') + '<div class="view"><div class="card">Owner dan Manager sahaja.</div></div>');
  TS = (w.tugas || []).map(x => { const p = x.split(' | '); return {r: p[0] === '-' ? '' : p[0] || '', c: p[1] === '-' ? '' : p[1] || ''}; }); tsDraw();
}};
function tsDraw() {
  page(bar('Setting tugas harian', 'Owner dan Manager') + '<div class="view kc"><div class="card"><div class="small" style="margin-bottom:10px">Setiap set = 1 Responsibility + 1 Cleaning.<br>Seorang staf dapat satu set sehari. Pilih dalam Calendar → tekan tarikh → Ubah.<br>Set yang dah diberi kepada seorang tak keluar untuk orang lain hari tu.</div>' +
    TS.map((x, i) => '<div class="tsr"><b>Set ' + (i + 1) + '</b><label>Responsibility<input data-tr="' + i + '" value="' + esc(x.r) + '" placeholder="contoh: Xray + Refreshment corner"></label><label>Cleaning<input data-tc="' + i + '" value="' + esc(x.c) + '" placeholder="contoh: Cermin pintu + Kaki 5"></label><button class="btn ghost sm" data-tx="' + i + '">Buang set</button></div>').join('') +
    '<button class="btn ghost" data-ta="1">+ Tambah set</button><div class="ka" style="margin-top:12px"><button class="btn ghost" onclick="go(\'calendar\')">‹ Calendar</button><button class="btn gold" data-tv="1">Simpan</button></div></div></div>');
  const all = s => document.querySelectorAll('.view ' + s);
  all('[data-tr]').forEach(e => e.oninput = () => TS[Number(e.dataset.tr)].r = e.value);
  all('[data-tc]').forEach(e => e.oninput = () => TS[Number(e.dataset.tc)].c = e.value);
  all('[data-tx]').forEach(b => b.onclick = () => { TS.splice(Number(b.dataset.tx), 1); tsDraw(); });
  all('[data-ta]').forEach(b => b.onclick = () => { TS.push({r: '', c: ''}); tsDraw(); });
  all('[data-tv]').forEach(b => b.onclick = async () => {
    $('busy').classList.add('on');
    try { TS = await psApi('pusat', 'tugasHarianSimpan', [TS]); MG = null; toast('Tugas harian disimpan'); tsDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}
