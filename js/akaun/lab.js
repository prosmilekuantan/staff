// Accounting · sambungan invois lab (Pusat Lab). 1) Lab › Billing.  2) Daily sale: jana / pilih invois lab dan tolak dari Dr.
// Data sebenar sahaja: window.LAB_SAHIH dalam akaun.html menutup Practice mode.
const LB = {d: null, t: 0, ralat: ''};
const lbAda = () => !!APP_CONFIG.API.lab;
/** Senarai invois (disimpan 60 saat supaya Daily sale tak lambat). */
LB.muat = async baru => { if (!lbAda()) return null; if (!baru && LB.d && Date.now() - LB.t < 60000) return LB.d; try { LB.d = await labApi('invSenarai'); LB.t = Date.now(); LB.ralat = ''; } catch (e) { LB.ralat = e.message; } return LB.d; };

/** Lab › Billing (dan Pending terima: senarai yang sama, tab Needs action). */
function lbHalaman(n) {
  page('<div class="view gj ds"><div class="ds-kp"><div><h1 class="h1">' + esc(n) + '</h1><div class="sb">Bobby Dental Lab · akaun 0244. Rekod sama dengan Pusat Lab.</div></div><a class="btn sm gold" href="pusat-lab.html">Buka Pusat Lab</a></div><div id="lbI"></div></div>');
  LI.tab = n === 'Billing' ? LI.tab : 'merah'; LI.papar(document.getElementById('lbI'));
}

/** Invois PROSmile yang belum ditolak + kes tanpa invois, susun ikut nama pesakit paling hampir. */
LB.calon = (p, dr) => { const d = LB.d || {list: [], belum: []}, n = String(dr || '').toLowerCase();
  const L = d.list.filter(v => v.dal && v.st !== 'batal' && !v.tolak).map(v => ({v: v, p: v.baris.map(b => b.p).join(', '), s: v.baris.map(b => b.sum).join(' / '), rm: v.jum, dr: v.dr, e: v.email, no: v.no}))
    .concat(d.belum.filter(k => k.dal).map(k => ({k: k, p: k.p, s: k.sum, rm: k.rm, dr: k.dr, e: k.email, no: ''})));
  L.forEach(x => { x.m = LabInv.sama(x.p, p) * 2 + (x.e && x.e === n ? 1 : 0); }); return L.sort((a, b) => b.m - a.m); };

/** Butang 🧪 dalam Daily sale. o = {dr, drNama, so, p (pesakit), kerja, cd (cadangan RM), t (tarikh sale)}. siap() = lukis semula. */
LB.pilih = async function (o, siap) {
  $('busy').classList.add('on'); await LB.muat(true); $('busy').classList.remove('on');
  if (LB.ralat) { toast('Pusat Lab: ' + LB.ralat, true); return 'manual'; }
  const C = LB.calon(o.p, o.dr), dekat = C.filter(x => x.m >= 2), lain = C.filter(x => x.m < 2);
  const R = x => '<button class="lb-c" data-i="' + C.indexOf(x) + '"><span><b>' + esc(x.p) + '</b><small>' + esc(x.dr + ' · ' + x.s) + '</small></span><b>' + (x.rm ? 'RM ' + akRM(x.rm) : 'Tiada harga') + '</b><em class="' + (x.no ? 'ok' : '') + '">' + (x.no ? esc(x.no) + ' · Tolak' : 'Jana invois + tolak') + '</em></button>';
  const d = labLapis('<h2>Lab untuk ' + esc(o.p) + '</h2><p>' + esc(o.kerja || '') + ' · sale ' + esc(slHari(o.t)) + '. Pilih kerja lab yang dipasang hari ni. Invois dijana kalau belum ada, kemudian ditolak dari ' + esc(o.drNama) + '.</p>' + (dekat.length ? dekat.map(R).join('') : '<p><b>Tiada kes lab atas nama ni.</b> Pilih dari senarai lain, atau jana invois tanpa kes.</p>') +
    (lain.length ? '<details' + (dekat.length ? '' : ' open') + '><summary>Kes lain yang belum ditolak · ' + lain.length + '</summary>' + lain.slice(0, 40).map(R).join('') + '</details>' : '') + '<div class="lbR"></div><div class="lbB"><button data-x>Batal</button><button data-m>Isi sendiri</button><button class="g" data-b>Invois tanpa kes</button></div>');
  const jalan = async inv => {   // tanda di Pusat Lab dulu (elak dua kali), kemudian tolak dalam kiraan Dr
    await labApi('invTolak', inv.no, {t: o.t, dr: o.dr, so: o.so});
    try { await api('drTolakTambah', o.dr, o.t, o.so, 'Lab BDL', inv.no + ' · ' + inv.baris.map(b => b.sum).join(' / ').slice(0, 80), inv.jum); } catch (e) { await labApi('invTolakBatal', inv.no).catch(() => {}); throw e; }
    LB.t = 0; d.tutup(); toast(inv.no + ' ditolak · RM ' + akRM(inv.jum)); siap();
  };
  const cuba = async (b, fn) => { b.disabled = true; d.querySelector('.lbR').textContent = ''; try { const v = await fn(); if (v) await jalan(v); } catch (e) { d.querySelector('.lbR').textContent = e.message; } b.disabled = false; };
  d.querySelector('[data-x]').onclick = d.tutup; d.querySelector('[data-m]').onclick = () => { d.tutup(); if (o.manual) o.manual(); };
  d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => cuba(b, async () => { const x = C[b.dataset.i]; if ((x.m < 2 || (x.e && x.e !== String(o.dr || '').toLowerCase())) && !confirm('Semak dulu:\n\nSale: ' + o.p + ' · ' + o.drNama + '\nLab: ' + x.p + ' · ' + x.dr + '\n\nBetul ni kerja lab untuk pesakit yang sama?')) return null; if (x.v) return x.v; const r = await LabInv.jana(x.k); return r && r.inv; }));
  d.querySelector('[data-b]').onclick = e => cuba(e.target, async () => { const r = await LabInv.janaTerus({p: o.p, dr: o.drNama, email: o.dr, sum: o.kerja, rm: o.cd}); return r && r.inv; });
};
/** Deduction lab dibuang dalam Daily sale → invois dibuka semula untuk ditolak. */
LB.lepas = async teks => { const m = String(teks || '').match(/\b([A-Z]{2,5}\d{3,})\b/); if (m && lbAda()) { try { await labApi('invTolakBatal', m[1]); LB.t = 0; } catch (e) { toast('Pusat Lab: ' + e.message, true); } } };
