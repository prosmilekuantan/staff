// PROSmile Marketing · simpan.js (V136) · Simpanan Planner yang selamat
// Masalah lama: bila Pusat lambat jawab, app guna simpanan phone yang kosong tanpa beritahu. Post yang dah Scheduled jatuh balik ke "Tunggu hasil",
// dan simpanan kosong tu boleh menimpa rekod sebenar. Sekarang:
//   1. Cuba Pusat 3 kali. Gagal juga: guna salinan terakhir yang betul + tunjuk amaran + cuba semula sendiri.
//   2. Setiap simpan digabung dengan rekod terkini di Pusat (bukan timpa), jadi phone dan laptop boleh dibuka serentak.
const PS_K = {snap: 'psMkSnap', tetap: 'psMkTetap'};
const psBaca = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
const psTulis = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} };
const plLokal = () => psBaca(PS_K.tetap);
const plObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const plUrai = s => { try { return s == null ? undefined : JSON.parse(s); } catch (e) { return undefined; } };

/** Gabung 3 hala. asas = rekod masa kita mula, kita = yang kita ubah, sana = rekod terkini di Pusat. */
function plGabung(asas, kita, sana) {
  const sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (sana === undefined) return kita;
  if (sama(kita, asas)) return sana;
  if (sama(sana, asas) || !plObj(kita) || !plObj(sana)) return kita;
  const o = {}, A = plObj(asas) ? asas : {};
  new Set(Object.keys(sana).concat(Object.keys(kita))).forEach(k => {
    const ada = k in kita, adaS = k in sana, adaA = k in A;
    let v;
    if (!ada) v = adaA ? undefined : sana[k];                                // kita padam, atau orang lain baru tambah
    else if (!adaS) v = adaA && sama(kita[k], A[k]) ? undefined : kita[k];   // orang lain padam, atau kita baru tambah
    else v = plGabung(A[k], kita[k], sana[k]);
    if (v !== undefined) o[k] = v;
  });
  return o;
}
function plGabungTeks(asas, kita, sana) {
  const k = plUrai(kita), s = plUrai(sana); if (!plObj(k) || !plObj(s)) return kita;
  return JSON.stringify(plGabung(plUrai(asas), k, s));
}
/** Pusat potong teks lebih 40,000 huruf (rekod jadi rosak). Buang skrip content yang dah siap dulu. */
function plMuatkan(k, s) {
  if (s.length <= 39000) return s;
  if (k === 'Shoot') { const o = plUrai(s) || {}; Object.keys(o).forEach(i => { if (o[i] && o[i].st === 'siap') delete o[i].skrip; }); s = JSON.stringify(o); }
  if (s.length > 39000) throw new Error('Rekod Planner terlalu besar untuk disimpan');
  return s;
}
const plTidur = ms => new Promise(r => setTimeout(r, ms));
async function plAmbil() {
  for (let i = 0; ; i++) {
    try { const O = await psApi('pusat', 'mkAmbil', []); if (!plObj(O)) throw new Error('Jawapan Pusat tak lengkap'); return O; }
    catch (e) { if (i >= 2) throw e; await plTidur(1200 * (i + 1)); }
  }
}
const plAsasSet = (k, s) => { PL.asas = PL.asas || {}; PL.asas[k] = s; psTulis(PS_K.snap, PL.asas); };
function plTunda(k, s) {   // simpan dalam phone dulu, bersama rekod asal supaya boleh digabung nanti
  const L = plLokal(); L._asas = L._asas || {}; L._tunda = L._tunda || {};
  if (!L._tunda[k]) L._asas[k] = (PL.asas || {})[k];
  L[k] = s; L._tunda[k] = 1; psTulis(PS_K.tetap, L);
}
function plTundaBuang(k) { const L = plLokal(); if (L._tunda) delete L._tunda[k]; if (L._asas) delete L._asas[k]; psTulis(PS_K.tetap, L); }

async function plMuat() {
  if (PL.sedang) return; PL.sedang = 1; clearTimeout(PL.ulang);
  const ss = Sess.get(), adaSesi = !!(ss && ss.sids && ss.sids.pusat);
  try {
    if (!adaSesi) throw new Error('Tiada sesi Pusat');   // jangan lompat ke Utama, guna salinan phone
    const O = await plAmbil(), L = plLokal(), T = L._tunda || {}, hantar = [];
    const O0 = PL.O || {}, A0 = PL.asas || {}; PL.asas = Object.assign({}, O); psTulis(PS_K.snap, PL.asas);
    Object.keys(O0).forEach(k => { if (O0[k] !== A0[k]) { O[k] = plGabungTeks(A0[k], O0[k], O[k]); hantar.push(k); } });   // perubahan yang belum sempat dihantar
    Object.keys(L).forEach(k => { if (k[0] === '_' || typeof L[k] !== 'string') return;
      if (T[k]) { O[k] = plGabungTeks((L._asas || {})[k], L[k], O[k]); hantar.push(k); } else if (!(k in O)) { O[k] = L[k]; hantar.push(k); } });
    PL.O = O; PL.pusat = true;
    for (const k of new Set(hantar)) await plHantar(k);   // yang tertunda dalam phone
  } catch (e) {
    const L = plLokal(), T = L._tunda || {}; PL.asas = psBaca(PS_K.snap); PL.O = Object.assign({}, PL.asas); PL.pusat = false;
    Object.keys(L).forEach(k => { if (k[0] !== '_' && (T[k] || !(k in PL.O))) PL.O[k] = L[k]; });
    if (adaSesi) PL.ulang = setTimeout(plMuat, 15000);
  }
  PL.th = Object.assign({}, plMeta('th'), PL.th || {});
  PL.sedang = 0; plLukis();
  if (!PL.pusat || PL.kerja) return; PL.kerja = 1;   // kerja sekali sahaja: hanya bila rekod sebenar dah ada
  plImport(); ktBersih(); plSusun3().then(plSusun4).then(plSusun5).then(plSusun6).then(plPulih);
}
/** Jangan lukis semula masa user tengah menaip (kotak tak hilang). */
function plLukis() { if (LAJU.sibuk() && document.querySelector('.view input,.view textarea')) return void setTimeout(plLukis, 2500); draw(); }
const plJ = (k, asal) => { try { const v = JSON.parse((PL.O || {})[k] || 'null'); return v == null ? asal : v; } catch (e) { return asal; } };

let plBaris = Promise.resolve();   // simpan satu demi satu
/** Server pulangkan nilai yang sama? (isi sama walaupun susunan teks lain) */
const plSama = (R, k, g) => plObj(R) && (R[k] === g || (plUrai(g) !== undefined && JSON.stringify(plUrai(R[k])) === JSON.stringify(plUrai(g))));
/** Nota merah bila rekod k belum masuk server, dengan sebab sebenar. */
const plNota = k => !(plLokal()._tunda || {})[k] ? '' : PL.hantar > 0 ? '<div class="small" role="status"><b>Menyimpan ke server…</b> Salinan dah ada dalam phone.</div>' : '<div class="small" style="color:#b42318">Belum sampai ke server, ada dalam peranti ni sahaja. Sebab: ' + esc((PL.sebab || {})[k] || 'belum dicuba') + '</div>';
function plHantar(k) {
  const r = plBaris.then(async () => {
    for (let cuba = 0; ; cuba++) {
      const kita = PL.O[k];
      try {
        const S = await psApi('pusat', 'mkAmbil', []), g = plMuatkan(k, plGabungTeks((PL.asas || {})[k], kita, S[k]));
        if (g !== S[k]) {
          const R = await psApi('pusat', 'mkSimpan', [k, g]);
          if (!plSama(R, k, g)) { const S2 = await psApi('pusat', 'mkAmbil', []); if (!plSama(S2, k, g)) throw new Error('Server belum simpan'); }   // V145: sahkan betul-betul masuk
        }
        PL.O[k] = PL.O[k] === kita ? g : plGabungTeks(kita, PL.O[k], g);   // kalau berubah lagi masa menghantar, perubahan tu kekal
        plAsasSet(k, g); plTundaBuang(k); if (PL.O[k] !== g) plTunda(k, PL.O[k]); return true;
      } catch (e) {
        const m = String(e.message || ''); (PL.sebab = PL.sebab || {})[k] = m; if (/terlalu besar/.test(m)) toast(m, true);
        if (cuba || /Kunci tak dikenali|terlalu besar/.test(m)) { plTunda(k, PL.O[k]); return false; }
        await plTidur(1500);
      }
    }
  });
  plBaris = r.catch(() => 0); return r;
}
async function plSet(k, v) {
  PL.O[k] = typeof v === 'string' ? v : JSON.stringify(v); plTunda(k, PL.O[k]);   // V145: simpan dalam phone DULU. Kalau app reload / ditutup sebelum server siap, rekod tak hilang
  if (PL.pusat) {
    PL.hantar = (PL.hantar || 0) + 1; draw(); let ok = false;
    try { ok = await plHantar(k); } finally { PL.hantar--; }
    if (!PL.hantar) plLukis();   // buang nota "Menyimpan…"
    if (ok) return;
  } else draw();
  if (!PL.amaran++) toast('Internet lemah · disimpan dalam phone dulu, akan sync sendiri');
  clearTimeout(PL.ulang); PL.ulang = setTimeout(plMuat, 15000);
}
/** Amaran di Plan & Hasil bila belum bersambung dengan Pusat. */
const plAmaran = () => PL.pusat ? '' : '<div class="card" role="alert" style="background:#fef3c7;color:#7c2d12;font-size:13.5px"><b>Belum bersambung dengan server.</b><div>Ini salinan terakhir dalam phone, mungkin tak lengkap. App cuba sendiri setiap 15 saat.</div><button class="btn dark" onclick="plMuat()">Cuba sekarang</button></div>';

// ---------- Post 3 minggu lepas hingga 6 minggu depan, tak kira bulan mana yang tengah dibuka di Prestasi ----------
const plTetingkap = () => { const A = []; let m = tambahHr(B.today, -21).slice(0, 7); const h = tambahHr(B.today, 42).slice(0, 7); while (m <= h) { A.push(m); m = plBulan(m, 1); } return A; };
const plIngatPT = () => { PL.bl = PL.bl || {}; if (PT && PT.planner) PL.bl[PT.bulan] = PT.planner.slots || []; };
async function plNext() {
  plIngatPT(); const W = plTetingkap(), key = W.join() + '|' + PT.bulan; if (PL.nxB === key) return; PL.nxB = key;
  let gagal = 0;
  await Promise.all(W.filter(m => m !== PT.bulan).map(m => psApi('marketing', 'getPortal', [m]).then(r => { PL.bl[r.bulan] = r.planner.slots || []; }).catch(() => { gagal = 1; })));
  if (!gagal) PL.nxG = 0; else if ((PL.nxG = (PL.nxG || 0) + 1) <= 3) setTimeout(() => { PL.nxB = ''; plLukis(); }, 6000);
  draw();
}
const semuaSlot = () => {
  plIngatPT(); const seen = {};
  return plTetingkap().reduce((a, m) => a.concat(PL.bl[m] || []), []).filter(s => { const k = s.id || s.tarikh + '|' + s.jenis; if (seen[k]) return false; seen[k] = 1; return true; });
};

// ---------- V136: pulihkan status yang hilang (disahkan dalam Metricool 30 Dis) · sekali sahaja, owner ----------
const PULIH = {   // id post dalam Sheet "PROSmile Marketing" → jenis · dah dijadual
  S5010c702: ['sim', 1], S7779eae2: ['kes', 1], Sbd07907d: ['kes', 1], Sb902da3b: ['vid', 1], Se505c1a5: ['sim', 1],
  S69063813: ['kes'], S47726519: ['sim'], Sd1740f77: ['sim'], Seff3af35: ['sim'], S2aff4c05: ['sim', 1], Seb745382: ['vid', 1], S1d491842: ['vid', 1]};
async function plPulih() {
  if (B.me.role !== 'Owner' || !PL.pusat || plMeta('pulih') === 'v136') return;
  const M = plJ('PostStat', {}), S = semuaSlot(); M._kol = Object.assign({}, M._kol); M._th = Object.assign({}, M._th); M._mb = Object.assign({}, M._mb);
  Object.keys(PULIH).forEach(id => { const s = S.find(x => x.id === id); if (!s) return; const [kol, jad] = PULIH[id];
    if (!M._kol[id]) M._kol[id] = kol; if (jad) { M[id] = 'jadual'; delete M._mb[id]; }
    const z = SUSUN2.find(q => q.th && plNorm(s.tajuk).indexOf(q.c) >= 0); if (z && !M._th[id]) M._th[id] = z.th; });
  M._pulih = 'v136'; await plSet('PostStat', M); PL.th = Object.assign({}, M._th, PL.th); draw();
}

// ---------- V145: versi baru app jangan reload masa tengah menyimpan, upload atau membaca ----------
['touchstart', 'scroll', 'mousemove', 'keydown'].forEach(e => document.addEventListener(e, () => { PL.sentuh = Date.now(); }, {passive: true, capture: true}));
LAJU.tahan = () => PL.hantar > 0 || (typeof NK !== 'undefined' && (NK.jalan || NK.L.length > 0)) || (typeof GO !== 'undefined' && !!(GO.sibuk || GO.semak)) || (!document.hidden && Date.now() - (PL.sentuh || PL.buka) < 3e5);
PL.buka = Date.now();
