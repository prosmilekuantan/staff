// COGS: sambungan Kumodent (kes sebulan dari Bayaran Dr) + Stock (harga & guna sebenar).
// Padanan disimpan dalam data: T[i].km = [SKU Kumodent], M[k].st = ID item Stock, S.bln = bulan rujukan 'MM/yyyy'.
let KM = null, STK = null;
const kunciB = b => { const p = String(b).split('/'); return Number(p[1] + p[0]); };
const kmAuto = t => !!(KM && t.km && t.km.length);
const kiraKm = (t, bln) => { const b = (KM && KM.bln[bln]) || {}; return (t.km || []).reduce((a, s) => a + (b[s] || 0), 0); };
const stkHarga = m => m.st && STK && STK.harga[m.st] ? Object.assign({unit: (STK.items.find(x => x[0] === m.st) || [])[2]}, STK.harga[m.st]) : null;
const autoA = (p, x) => !!(p.bln && T[x.i] && kmAuto(T[x.i]));
function bulanAda() {
  const s = new Set(Object.keys((KM && KM.bln) || {}).concat(Object.keys((STK && STK.guna) || {})));
  return [...s].sort((a, b) => kunciB(b) - kunciB(a));
}
const NB = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const blnLabel = b => { const p = b.split('/'); return NB[p[0] - 1] + ' ' + p[1]; };

async function muatSambung() {
  try {
    const d = await psApi('cogs', 'getSambung', []);
    KM = d.km; STK = d.stk;
    if (d.ralat.length) toast(d.ralat.join(' · '), true);
    if (!S.bln || bulanAda().indexOf(S.bln) < 0) S.bln = bulanAda()[0] || '';
    all();
  } catch (e) { toast('Sambungan Kumodent / Stock gagal: ' + e.message, true); }
}

// Dipanggil setiap kali all(): isi angka auto dari sambungan
function terapSambung() {
  if (KM) {
    T.forEach(t => { if (kmAuto(t)) t.k = kiraKm(t, S.bln); });
    PR.forEach(p => { if (p.bln) p.it.forEach(x => { const t = T[x.i]; if (t && kmAuto(t)) x.a = kiraKm(t, p.bln); }); });
  }
  if (STK) {
    ACT = {};
    const g = STK.guna[S.bln] || {};
    Object.entries(M).forEach(([k, m]) => {
      const h = stkHarga(m); if (h) m.pk = h.rm;
      if (m.st) ACT[k] = +((g[m.st] || 0) * m.q).toFixed(1);
    });
  }
}

function isiBlnPromo(p) {
  const el = $('pBln'); if (!el) return;
  el.innerHTML = '<option value="">— manual —</option>' + bulanAda().map(b => `<option value="${b}">${blnLabel(b)}</option>`).join('');
  el.value = p.bln || ''; el.disabled = role !== 'owner' || !KM;
}

function renderConn() {
  const ro = role !== 'owner', bl = bulanAda();
  const kmCard = !KM ? '<div class="lock" style="margin-top:8px">Memuat / tak dapat baca sheet Bayaran Dr…</div>' :
    `<div style="margin:8px 0"><span class="tag g">Disambung</span> <span class="lock">${KM.sku.length} servis Kumodent · padanan ${T.filter(kmAuto).length}/${T.length} rawatan</span></div>` +
    T.map((t, i) => `<div class="f" style="margin:8px 0"><label>${esc(t.n)} <span>${kmAuto(t) ? t.k + ' kes ' + blnLabel(S.bln || '01/2000') : 'manual'}</span></label>` +
      `<div class="chips" style="margin:0 0 6px">${(t.km || []).map((s, j) => `<span class="tag y">${esc(s)} ${ro ? '' : `<button class="x" style="min-width:24px;min-height:24px;font-size:14px" data-kmx="${i}-${j}" aria-label="Buang ${esc(s)}">×</button>`}</span>`).join('')}</div>` +
      (ro ? '' : `<select data-kmadd="${i}"><option value="">+ padan servis Kumodent…</option>${KM.sku.filter(s => !(t.km || []).includes(s[0])).map(s => `<option value="${esc(s[0])}">${esc(s[0])} · ${esc(s[1])}</option>`).join('')}</select>`) + '</div>').join('');
  const stCard = !STK ? '<div class="lock" style="margin-top:8px">Memuat / tak dapat baca sheet Stock…</div>' :
    `<div style="margin:8px 0"><span class="tag g">Disambung</span> <span class="lock">${STK.items.length} item Stock · padanan ${Object.values(M).filter(m => m.st).length}/${Object.keys(M).length} bahan</span></div>` +
    `<p class="sub" style="margin:0 0 6px">Harga pek = harga <b>1 unit Stock</b> (seller ★ dulu). "Isi pek" dalam tab Bahan = berapa unit resipi dalam 1 unit Stock.</p>` +
    Object.entries(M).map(([k, m]) => { const h = stkHarga(m);
      return `<div class="f" style="margin:8px 0"><label>${esc(m.n)} <span>${h ? 'RM' + h.rm + ' · ' + h.tarikh : m.st ? 'belum ada harga beli' : 'manual'}</span></label>` +
        `<select data-stk="${k}" ${ro ? 'disabled' : ''}><option value="">— manual (tak sambung) —</option>${STK.items.map(x => `<option value="${esc(x[0])}" ${m.st === x[0] ? 'selected' : ''}>${esc(x[1])}${x[2] ? ' (' + esc(x[2]) + ')' : ''}</option>`).join('')}</select></div>`; }).join('');
  $('conn').innerHTML =
    `<div class="hist" style="margin:0;grid-column:1/-1"><b>Bulan rujukan</b><div class="lock">Kes sebulan (Ringkasan) dan guna stok sebenar (Bahan) ikut bulan ni.</div>
     <select id="blnRef" style="max-width:240px;margin-top:6px" ${ro ? 'disabled' : ''}>${bl.map(b => `<option value="${b}" ${b === S.bln ? 'selected' : ''}>${blnLabel(b)}</option>`).join('') || '<option>Belum ada data</option>'}</select></div>` +
    `<div class="hist" style="margin:0"><b>Kumodent (CSV)</b><div class="lock">Sumber: sheet Bayaran Dr — tab Sales<br>Guna untuk: kes sebulan + kes sebenar promo</div>${kmCard}</div>` +
    `<div class="hist" style="margin:0"><b>Stock & Inventori</b><div class="lock">Sumber: sheet PROSmile Stock — Items, Sellers, StockLog<br>Guna untuk: harga pek bahan + stok keluar sebenar</div>${stCard}</div>`;
}

function bindSambung() {
  $('conn').onchange = e => {
    const d = e.target.dataset;
    if (e.target.id === 'blnRef') S.bln = e.target.value;
    if (d.kmadd != null && e.target.value) { const t = T[+d.kmadd]; t.km = (t.km || []).concat(e.target.value); }
    if (d.stk != null) { if (e.target.value) M[d.stk].st = e.target.value; else delete M[d.stk].st; }
    all();
  };
  $('conn').onclick = e => {
    const x = e.target.dataset.kmx; if (!x) return;
    const [i, j] = x.split('-').map(Number); T[i].km.splice(j, 1); if (!T[i].km.length) delete T[i].km; all();
  };
  $('pBln').onchange = e => { PR[ps].bln = e.target.value; if (!e.target.value) delete PR[ps].bln; all(); };
}
