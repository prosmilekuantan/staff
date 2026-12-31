// PROSmile Owner app (V53): Planner (roster + marketing, 3 minggu lepas → 3 minggu depan) dan Lagi (semua menu lain).
// Data roster: Pusat kalendar_ (sama macam Calendar). Data marketing: Marketing getPortal (Planner grid IG).
let OP = null;
const OP_HARI = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
const opTambah = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const opNama = n => { const p = String(n || '').trim().split(/\s+/); return p.slice(0, /^dr\.?$/i.test(p[0]) ? 2 : 1).join(' '); };
/** Duty → tempat ringkas: S1 / S2 / S2 malam / Counter / Lab */
function opTempat(j) {
  const s = String(j || ''), m = s.match(/s(?:urgery)?\s*(\d)/i);
  if (m) return 'S' + m[1] + (/malam|night/i.test(s) ? ' malam' : '');
  if (/count|kaunter/i.test(s)) return 'Counter';
  if (/lab/i.test(s)) return 'Lab';
  if (/surg/i.test(s)) return 'Surgery';
  return s || 'Lain';
}
const OP_SUSUN = ['S1', 'S2', 'S2 malam', 'S3', 'S3 malam', 'Surgery', 'Counter', 'Lab'];

V.planner = {tab: 'planner', async render() {
  const hari = LAJU.hari(), mula = opTambah(hari, -21), tamat = opTambah(hari, 21);
  page(bar('Planner', '3 minggu lepas · 3 minggu depan') + '<div class="view"><div class="card muted">Memuat roster…</div></div>');
  const ym = [...new Set([mula.slice(0, 7), hari.slice(0, 7), tamat.slice(0, 7)])], s = Sess.get() || {sids: {}};
  try {
    const K = await Promise.all(ym.map(m => psApi('pusat', 'kalendar', [m])));
    // V80: kolum kanan = jadual post (baca sahaja). Slot kosong = ‼ berkelip, tekan buka app Marketing.
    const M = s.sids.marketing ? await Promise.all(ym.map(m => psApi('marketing', 'getPortal', [m]).catch(() => null))) : [];
    OP = {hari: hari, mula: mula, tamat: tamat, K: K, M: M.filter(Boolean)};
  } catch (e) { return page(bar('Planner') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  opLukis();
}};

function opLukis() {
  if (location.hash.slice(1).split('/')[0] !== 'planner' || !OP) return;
  const G = {}, EV = {}, MK = {};
  OP.K.forEach(k => { Object.assign(G, k.gerak || {}); (k.ev || []).forEach(e => { (EV[e.d] = EV[e.d] || []).some(x => x.j === e.j && x.t === e.t) || EV[e.d].push(e); }); });
  OP.M.forEach(p => ((p.planner || {}).slots || []).forEach(x => { const L = MK[x.tarikh] = MK[x.tarikh] || []; if (!L.some(y => (x.id ? y.id === x.id : !y.id && y.jenis === x.jenis))) L.push(x); }));
  const mkUrl = (window.PS_DIR ? '../mkt/' : '') + 'marketing.html?app=mk#planner', jn = j => /video|edukasi/i.test(j) ? 'Video' : /kes|before|after/i.test(j) ? 'Kes' : 'Simpan';
  const rows = [], lepas = [];
  for (let d = OP.mula; d <= OP.tamat; d = opTambah(d, 1)) {
    const g = G[d] || {cuti: [], dr: [], kerja: [], off: []}, E = EV[d] || [], w = new Date(d + 'T12:00:00Z').getUTCDay();
    const ph = E.filter(e => /^Cuti umum/.test(e.j)), sh = E.some(e => /^Cuti sekolah/.test(e.j)), tutup = E.some(e => /^Klinik tutup/.test(e.j)), lain = E.filter(e => !/^(Cuti umum|Cuti sekolah|Klinik tutup)/.test(e.j));
    const P = {};
    (g.dr || []).forEach(o => { const k = opTempat(o.j); (P[k] = P[k] || {dr: [], st: []}).dr.push(opNama(o.n) + (/^Ganti/.test(o.j || '') ? ' (ganti)' : '')); });
    (g.kerja || []).forEach(o => { const k = opTempat(o.j); (P[k] = P[k] || {dr: [], st: []}).st.push(opNama(o.n)); });
    const keys = Object.keys(P).sort((a, b) => (OP_SUSUN.indexOf(a) + 1 || 99) - (OP_SUSUN.indexOf(b) + 1 || 99) || a.localeCompare(b));
    // V77: padat — satu baris surgery, satu baris Counter · Lab, satu baris lain (Manager / WFH)
    const it = k => '<span class="opi"><b>' + esc(k.replace(/^Surgery$/, 'S')) + '</b> ' + esc(P[k].dr.concat(P[k].st).join(' / ')) + '</span>', gr = f => keys.filter(f);
    const bs = [gr(k => /^S\d|^Surgery/.test(k)), gr(k => k === 'Counter' || k === 'Lab'), gr(k => !/^S\d|^Surgery/.test(k) && k !== 'Counter' && k !== 'Lab')].filter(a => a.length);
    let r = tutup || (!keys.length && (ph.length || w === 0)) ? '<i class="opx">Klinik tutup</i>' : bs.map(a => '<div class="opb">' + a.map(it).join('') + '</div>').join('');
    if ((g.cuti || []).length) r += '<div class="opc">Cuti: ' + esc(g.cuti.map(c => opNama(c.n)).join(', ')) + '</div>';
    if (lain.length) r += '<div class="ope">' + esc(lain.map(e => e.t || e.j).join(' · ')) + '</div>';
    const m = (MK[d] || []).map(x => x.id && x.tajuk ? '<div class="opm ok"><b>✓ ' + jn(x.jenis) + '</b> ' + esc(x.tajuk) + '</div>' : '<a class="opm no" href="' + mkUrl + '"><b class="opbk">‼</b> ' + jn(x.jenis) + ' · tiada content</a>').join('');
    const kini = d === OP.hari;
    (d < OP.hari ? lepas : rows).push('<div class="opr' + (kini ? ' now' : '') + (d < OP.hari ? ' past' : '') + (w === 0 ? ' ahd' : '') + '"' + (kini ? ' id="opKini"' : '') + '><div class="opd"><b>' + Number(d.slice(8)) + '</b><small>' + (d.slice(8) === '01' ? BULAN[Number(d.slice(5, 7)) - 1].slice(0, 3) : OP_HARI[w]) + '</small></div>' +
      '<div class="opro">' + (ph.length ? '<span class="opt ph">PH ' + esc(ph.map(e => e.t).join(', ')) + '</span>' : '') + (sh ? '<span class="opt sh">SH</span>' : '') + r + '</div><div class="opmk">' + m + '</div>' + (kini ? '<span class="opn">HARI NI</span>' : '') + '</div>');
  }
  page(bar('Planner', 'Roster 3 minggu depan') + '<div class="view op">' +
    '<div class="opk"><span><b class="opt ph">PH</b> cuti umum</span><span><b class="opt sh">SH</b> cuti sekolah</span><span style="color:#dc2626">━ hari ni</span><button class="btn" id="opHi">Hari ni</button></div>' +
    '<div class="card opg"><div class="oph"><span>Tarikh</span><span>Roster</span><span>Post</span></div>' + rows.reverse().join('') + '</div>' +
    '<details class="card opg"><summary class="oph" style="cursor:pointer"><span></span><span>▸ 3 minggu lepas</span><span></span></summary>' + lepas.reverse().join('') + '</details>' +
    '<div class="small">Ubah roster: Lagi › Calendar.</div>' +
    '<style>.op .opr,.op .oph{grid-template-columns:58px minmax(0,1fr) minmax(0,.8fr)!important}.op .opr{padding:5px 10px!important;min-height:0!important;align-items:baseline}.op .opmk{font-size:11.5px;line-height:1.35;padding-left:6px}.op .opm{display:block;color:#166534}.op .opm.no{color:#b91c1c;font-weight:800;text-decoration:none}.op .opbk{animation:opbk 1s steps(2,start) infinite}@keyframes opbk{to{visibility:hidden}}.op .opd{display:flex;gap:4px;align-items:baseline;white-space:nowrap}.op .opro{font-size:12.5px;line-height:1.35}.op .opb{display:flex;flex-wrap:wrap;gap:2px 10px}.op .opi{white-space:nowrap}.op .opi b{font-weight:900}.op .opd b{font-size:14px}.op .opd small{font-size:10.5px}.op .opc,.op .ope{font-size:11.5px}</style></div>');
  const ke = () => { const e = $('opKini'); if (e) e.scrollIntoView({block: 'start', behavior: 'smooth'}); };
  $('opHi').onclick = ke;   // V77: hari ni dah di atas, tak perlu auto-scroll
}

// ---------- Lagi: semua menu Window Owner yang tiada dalam 4 tab utama ----------
V.lagi = {tab: 'lagi', render() {
  const x = PS.state(), W = PS.win() === 'manager' ? 'manager' : 'owner', G = PS.menu(W, x), E = esc, dlm = W === 'manager' ? ['resit'] : ['utama', 'resit', 'laporan'];
  const tambah = [['Setting app: kunci dan noti', 'app.html', true], ['Semua app dan paparan phone (laptop)', PS.root + 'apps.html', W === 'owner'], ['Buka Admin app (laptop)', 'admin.html', !!APP_CONFIG.ADMIN], ['⚙ Settings (laptop): invois, lab', 'tetapan.html', W === 'owner']].filter(z => z[2]);
  page(bar('Lagi', 'Semua menu') + '<div class="view ol">' +
    '<div class="card">' + tambah.map(z => '<a class="olr" href="' + E(z[1]) + '"><span>' + E(z[0]) + '</span><i>›</i></a>').join('') + '</div>' +
    G.filter(g => g[1].length).map(g => { const L = g[1].filter(i => dlm.indexOf(i[0]) < 0); if (!L.length) return '';
      return '<div class="olh">' + E(g[0] || 'HARIAN') + '</div><div class="card">' + L.map(i => '<a class="olr" href="' + E(PS.url(i[3])) + '"' + (/^http/.test(i[3]) ? ' target="_blank" rel="noopener"' : '') + '><span>' + E(i[1]) + (i[5] && i[5].b ? ' <b class="olb">' + i[5].b + '</b>' : '') + '</span><i>›</i></a>').join('') + '</div>'; }).join('') +
    '<div class="card"><button class="olr" id="olV2"><span>Kembali ke layout lama (sidebar)</span><i>›</i></button></div></div>');
  $('olV2').onclick = () => { try { localStorage.setItem('psV2', '0'); } catch (e) {} location.href = 'staf.html#utama'; };
}};

(function () {
  const s = document.createElement('style');
  s.textContent = '.op .opk{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:11.5px;font-weight:800;color:#555;margin:0 2px 8px}.op .opk .btn{width:auto;flex:none;margin-left:auto;background:#dc2626;color:#fff;border-color:#dc2626;min-height:34px;padding:0 14px}' +
    '.op .opt{display:inline-block;font-size:10px;font-weight:900;border-radius:4px;padding:0 4px;margin-right:4px}.op .opt.ph{background:#fee2e2;color:#991b1b}.op .opt.sh{background:#e0e7ff;color:#3730a3}' +
    '.op .opg{padding:0;overflow:hidden}.op .oph,.op .opr{display:grid;grid-template-columns:44px minmax(0,1fr);gap:0}.op .oph{font-size:11px;font-weight:900;color:#777;padding:8px 10px;border-bottom:1px solid #eee;position:sticky;top:0;background:#fff}' +
    '.op .opr{position:relative;padding:7px 10px;border-top:1px solid #f2f2f2;font-size:11.5px;line-height:1.35}.op .opr.past{opacity:.6}.op .opr.ahd{background:#fafafa}.op .opr.now{border-top:2px solid #dc2626;background:#fff5f5;opacity:1}' +
    '.op .opd b{display:block;font-size:15px;font-weight:900}.op .opd small{font-size:10px;color:#777;font-weight:800}.op .opro{padding-right:6px}.op .opro b{font-weight:900}.op .opx{color:#777}.op .opc{color:#b45309}.op .ope{color:#3730a3}' +
    '.op .opmk{border-left:1px solid #eee;padding-left:6px;color:#333}.op .opm.ok{color:#166534}.op .opn{position:absolute;right:8px;top:-9px;background:#dc2626;color:#fff;font-size:9.5px;font-weight:900;border-radius:99px;padding:1px 7px}' +
    '.ol .olh{font-size:11px;font-weight:900;color:#777;letter-spacing:.08em;margin:12px 4px 4px}.ol .card{padding:0 14px}.ol .olr{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border:0;border-top:1px solid #f0f0f0;background:none;font-size:15px;font-weight:700;color:#111;text-decoration:none;text-align:left;cursor:pointer;padding:0}' +
    '.ol .card .olr:first-child{border-top:0}.ol .olr i{font-style:normal;color:#999}.ol .olb{background:#dc2626;color:#fff;border-radius:99px;padding:0 7px;font-size:11px}';
  document.head.appendChild(s);
})();
