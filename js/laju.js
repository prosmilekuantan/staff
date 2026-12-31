// PROSmile: lajukan app. Skrin keluar terus dengan data terakhir, data baru diambil di belakang tabir dan skrin dikemas kini sendiri.
// Hanya bacaan dalam senarai BACA disimpan. COGS tak termasuk sebab ia simpan automatik (jangan simpan atas data lama).
const LAJU = {
  BACA: {staf: ['getHome', 'listTodo', 'getRoster', 'getCuti'], cs: ['getState'], stock: ['getBoot'], marketing: ['getBoot', 'getPortal'], bayaran: ['getBoot', 'getBulan', 'getRingkasanBulan', 'getPayslips'], quotation: ['getCS'], ortho: ['senarai'], pusat: ['ringanHari', 'chatRingan', 'todoSaya', 'eotmSaya', 'eotmOwner', 'arahanSaya', 'tncSaya', 'suratSaya', 'probSaya', 'probTugas', 'ringkasanSaya', 'resitSenarai', 'arahanStafSenarai', 'suratSenarai', 'tncOwner', 'probOwner', 'aktiviti', 'suratSet', 'kalendar', 'rosterBulan', 'rosterMinggu', 'utamaSaya', 'tugasHari', 'rosterHari', 'rosterRingkas', 'rosterCorak', 'rosterTerbitInfo', 'gerak', 'tukarRD', 'listEmployee', 'listArahan', 'kehadiran', 'gajiBulan', 'gajiSaya', 'transfer', 'listMohon', 'gajiSenarai', 'gajiSetting', 'pending', 'ledgerBulan', 'ledgerPanel', 'ledgerBil', 'ledgerRecon', 'ledgerResit', 'ledgerSetting']},
  KEKAL: ['staf|getHome', 'stock|getBoot'],   // tiada data pesakit: simpan walaupun app ditutup. Yang lain hilang bila tab ditutup.
  guna: {}, hangat: {}, tunggu: {}, dariCache: {}, versi: {}, segar: null, jalan: 0, asal: psApi,
  hari: () => new Date(Date.now() + 288e5).toISOString().slice(0, 10),
  kunci: (m, a, g) => 'L|' + ((Sess.get() || {}).email || '') + '|' + m + '|' + a + '|' + JSON.stringify(g || []),
  stor: k => LAJU.KEKAL.some(x => k.indexOf('|' + x + '|') > 0) ? localStorage : sessionStorage,
  baca(k) { try { const z = JSON.parse(LAJU.stor(k).getItem(k) || 'null'); return z && z.h === LAJU.hari() ? z : null; } catch (e) { return null; } },
  tulis(k, d) { try { LAJU.stor(k).setItem(k, JSON.stringify({t: Date.now(), h: LAJU.hari(), d: d})); } catch (e) {} },
  buang(mod) { [localStorage, sessionStorage].forEach(s => Object.keys(s).forEach(k => { if (k.indexOf('L|') === 0 && (!mod || k.split('|')[2] === mod)) s.removeItem(k); })); },
  /** Data yang baru sangat diambil (kurang dari `ms`) → guna semula tanpa tanya server. */
  async ambil(m, a, g, ms) {
    const k = LAJU.kunci(m, a, g), z = LAJU.baca(k); if (z && Date.now() - z.t < ms) return z.d;
    const v = LAJU.versi[m], d = await LAJU.asal(m, a, g); if (v === LAJU.versi[m]) LAJU.tulis(k, d); return d;
  },
  tanda(n) { LAJU.jalan += n; document.body && document.body.classList.toggle('ps-jalan', LAJU.jalan > 0); },
  /** User tengah menaip / popup terbuka → jangan tukar skrin dia. */
  sibuk() { const a = document.activeElement; return (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) || [...document.querySelectorAll('.modal,.dlg,.modal-back')].some(x => x.offsetParent !== null || x.getClientRects().length) || Date.now() - (LAJU.taip || 0) < 4000; },
  kemas(m, a, k, d, cuba) {
    if (!LAJU.segar) return;
    if (LAJU.sibuk()) { if ((cuba || 0) < 40) setTimeout(() => LAJU.kemas(m, a, k, d, (cuba || 0) + 1), 3000); return; }
    LAJU.hangat[k] = d; const y = window.scrollY; LAJU.segar(m, a, d); setTimeout(() => { delete LAJU.hangat[k]; window.scrollTo(0, y); }, 60);
  }
};
psApi = async function (m, a, g) {
  g = g || [];
  if ((LAJU.BACA[m] || []).indexOf(a) < 0) {   // tulis / fungsi lain: data lama modul tu dibuang
    const baca = /^(get|list|ping|qrNow|log|gambar|payslipPdf|ledgerFail|ledgerHari$|semakCuti$|gerakSemak$|kelulusanRoster$|masterReset$|resitLihat$|arahanGambar$|suratLihat$|suratDraf$|suratPratonton$|tugasGambar$|pendingGambar$)/.test(a);
    if (!baca) { LAJU.versi[m] = (LAJU.versi[m] || 0) + 1; LAJU.buang(m); }
    const r = await LAJU.asal(m, a, g); if (!baca) LAJU.buang(m); return r;
  }
  const k = LAJU.kunci(m, a, g);
  if (k in LAJU.hangat) return LAJU.hangat[k];
  if (LAJU.tunggu[k]) { const z0 = LAJU.guna[k] ? null : LAJU.baca(k); LAJU.guna[k] = 1; if (z0) { LAJU.dariCache[k] = JSON.stringify(z0.d); return z0.d; } return LAJU.tunggu[k]; }   // V37: sedang diambil dalam LAJU.banyak
  const z = LAJU.guna[k] ? null : LAJU.baca(k), v = LAJU.versi[m]; LAJU.guna[k] = 1;
  if (!z) { const d = await LAJU.asal(m, a, g); if (v === LAJU.versi[m]) LAJU.tulis(k, d); return d; }
  if (Date.now() - z.t > 5000) {
    LAJU.tanda(1);
    LAJU.asal(m, a, g).then(d => { if (v !== LAJU.versi[m]) return; const s = JSON.stringify(d); LAJU.tulis(k, d); if (s !== JSON.stringify(z.d)) LAJU.kemas(m, a, k, d); }).catch(() => {}).finally(() => LAJU.tanda(-1));
  }
  return z.d;
};
{ const c0 = Sess.clear; Sess.clear = function () { LAJU.buang(); c0.call(Sess); }; }
document.addEventListener('input', () => { LAJU.taip = Date.now(); }, true);
['https://script.google.com', 'https://script.googleusercontent.com'].forEach(u => { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = u; l.crossOrigin = 'anonymous'; document.head.appendChild(l); });

/** Bila skrin dah siap dan user tak buat apa, ambil data modul lain satu-satu supaya menu seterusnya keluar terus. */
LAJU.panas = async function () {
  const s = Sess.get(); if (!s) return; const w = PS.win(); if (w === 'pc') return;
  const L = [['staf', 'getHome', []], ['cs', 'getState', []], ['stock', 'getBoot', []], ['pusat', 'listArahan', [w === 'dr']], ['bayaran', 'getBoot', []], ['marketing', 'getBoot', []]];
  if (w === 'owner') L.splice(1, 0, ['pusat', 'pending', []], ['pusat', 'listEmployee', []]);
  // V47: staf & Dr hanya prefetch modul dalam menu mereka (kurang panggilan server = lebih laju)
  const LUAR = {staf: ['bayaran', 'marketing'], dr: ['cs', 'marketing', 'stock']}[w] || [];
  for (const x of L) {
    if (!s.sids[x[0]] || LUAR.indexOf(x[0]) >= 0 || (w === 'dr' && x[1] === 'listArahan') || PS.page === x[0] || (x[1] === 'listArahan' && w !== 'dr' && !s.sids.cs)) continue;
    if (document.visibilityState !== 'visible' || !Sess.get()) return;
    try { const d = await LAJU.ambil(x[0], x[1], x[2], 6e5); if (x[0] === 'bayaran' && d.bulanIni) await LAJU.ambil('bayaran', 'getBulan', [d.bulanIni, ''], 6e5); } catch (e) {}
  }
};
// Versi baru app dah sampai → segarkan sekali bila user tak tengah buat kerja.
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => {
  const t = setInterval(() => { if (!LAJU.sibuk() && !(LAJU.tahan && LAJU.tahan())) { clearInterval(t); location.reload(); } }, 2000);
});

/** V37: beberapa bacaan Pusat dalam SATU panggilan server (44_Banyak.gs). L = [[fungsi, args], ...].
 *  Skrin yang panggil psApi untuk bacaan yang sama akan tunggu hasil ni (tiada panggilan berasingan).
 *  Kalau ada data lama dalam cache: skrin keluar terus dengan data lama, kemudian dikemas kini bila hasil sampai. */
LAJU.banyak = function (m, L) {
  const s = Sess.get(); if (!s || !s.sids[m]) return Promise.resolve();
  L = L.filter(x => (LAJU.BACA[m] || []).indexOf(x[0]) >= 0 && !LAJU.tunggu[LAJU.kunci(m, x[0], x[1] || [])]);
  if (L.length < 2) return Promise.resolve();
  const v = LAJU.versi[m], K = L.map(x => LAJU.kunci(m, x[0], x[1] || [])), res = {}, rej = {};
  K.forEach(k => { LAJU.tunggu[k] = new Promise((a, b) => { res[k] = a; rej[k] = b; }); LAJU.tunggu[k].catch(() => {}); });
  LAJU.tanda(1);
  return LAJU.asal(m, 'banyak', [L.map(x => [x[0], x[1] || []])]).then(R => {
    K.forEach((k, i) => {
      const r = R[i] || {ok: false, error: 'Tiada jawapan'};
      if (!r.ok) { rej[k](new Error(r.error)); return; }
      if (v === LAJU.versi[m]) LAJU.tulis(k, r.data);
      res[k](r.data);
      if (k in LAJU.dariCache && LAJU.dariCache[k] !== JSON.stringify(r.data)) LAJU.kemas(m, L[i][0], k, r.data);
      delete LAJU.dariCache[k];
    });
  }).catch(() => K.forEach((k, i) => LAJU.asal(m, L[i][0], L[i][1] || []).then(d => { if (v === LAJU.versi[m]) LAJU.tulis(k, d); res[k](d); }, rej[k]))).finally(() => { K.forEach(k => delete LAJU.tunggu[k]); LAJU.tanda(-1); });
};
