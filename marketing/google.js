// PROSmile Marketing · google.js (V145) · Prestasi › Google: report SEO bulanan dari agency
// Upload PDF → app baca nombor sendiri (dalam browser) → sahkan → simpan → analisis automatik.
// Simpan dalam rekod 'Ads' di Pusat, bawah kunci _seo: {'2026-12': {...}}. Tiada perubahan server.
const GO = {b: '', y: 0, semak: null, sibuk: ''};
const GO_EN = {jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12};
const goN = s => Number(String(s).replace(/[,%\s]/g, ''));
const goSemua = () => plJ('Ads', {})._seo || {};
const goEd = () => B.me.role === 'Owner' || B.me.role === 'Marketing';
const goF = n => Number(n || 0).toLocaleString('en-MY');
const goPct = (a, b) => b ? Math.round(a / b * 100) : 0;

// ---------- Baca PDF ----------
async function goItem(f) {
  const lib = await import(PS.root + 'sop/pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = PS.root + 'sop/pdfjs/pdf.worker.min.mjs';
  const doc = await lib.getDocument({data: new Uint8Array(await f.arrayBuffer())}).promise, P = [];
  for (let n = 1; n <= doc.numPages; n++) P.push((await (await doc.getPage(n)).getTextContent()).items.filter(i => i.str.trim()).map(i => ({x: i.transform[4], y: i.transform[5], s: i.str.trim()})));
  return P;
}
/** Item setiap page (x, y, teks) → rekod bulan. Baling ralat kalau bukan report SEO. */
function goBaca(P) {
  const semua = P.flat(), teks = semua.map(i => i.s).join(' ');
  const m = teks.match(/([A-Z][a-z]{2}) (\d{1,2}), (\d{4})\s*-\s*([A-Z][a-z]{2}) (\d{1,2}), (\d{4})/);
  if (!m || !/ORGANIC/i.test(teks)) throw new Error(/campaign|avg\.? ?cpc|\bcost\b|ad group/i.test(teks) ? 'Ini nampak macam report Google Ads (berbayar). App baru kenal report SEO. Hantar satu contoh pada Claude dulu.' : 'Bukan report SEO bulanan agency. Semak fail yang dipilih.');
  const iso = (b, h, t) => t + '-' + String(GO_EN[b.toLowerCase()]).padStart(2, '0') + '-' + String(h).padStart(2, '0');
  const R = {dari: iso(m[1], m[2], m[3]), hingga: iso(m[4], m[5], m[6]), k: {}, pg: [], ev: [], kw: []}, no = /^-?[\d,]+(\.\d+)?%?$/;
  R.bulan = R.hingga.slice(0, 7);
  P.forEach(I => {
    const bawah = (a, dx, dy, uji) => I.filter(i => i !== a && Math.abs(i.x - a.x) <= dx && a.y - i.y > 4 && a.y - i.y <= dy && uji(i.s)).sort((p, q) => q.y - p.y)[0];
    const kad = (nama, kunci) => { if (R.k[kunci]) return;
      I.filter(i => i.s === nama).sort((p, q) => q.y - p.y).some(a => { const v = bawah(a, 4, 30, s => no.test(s)); if (!v) return false;
        const d = bawah(v, 14, 22, s => /^-?[\d.,]+%$/.test(s)); R.k[kunci] = [goN(v.s), d ? goN(d.s) : null]; return true; }); };
    [['Sessions', 'ses'], ['Views', 'view'], ['New users', 'baru'], ['Engagement rate', 'eng'], ['Key events', 'key']].forEach(z => kad(z[0], z[1]));
    I.filter(i => /^\d+\.$/.test(i.s)).sort((p, q) => q.y - p.y).forEach(a => {
      const B1 = I.filter(i => i !== a && Math.abs(i.y - a.y) < 3 && i.x > a.x).sort((p, q) => p.x - q.x), t = B1[0]; if (!t) return;
      const had = B1.findIndex((i, n) => n && /^\d+\.$/.test(i.s)), L = had > 0 ? B1.slice(0, had) : B1;
      const smb = I.find(i => Math.abs(i.x - t.x) < 2 && t.y - i.y > 3 && t.y - i.y < 13 && !/^\//.test(i.s) && !no.test(i.s));
      if (t.s[0] === '/') { const v = L.slice(1).map(i => i.s).filter(s => no.test(s)).map(goN); if (v.length >= 3) R.pg.push([t.s + (smb ? smb.s : ''), v[0], v[1], v[2]]); }
      else { const v = L[L.length - 1]; if (L.length >= 3 && no.test(v.s)) R.ev.push([t.s + (smb ? ' ' + smb.s : ''), L[1].s, goN(v.s)]); }
    });
    const h = I.find(i => /^KEYWORDS?$/i.test(i.s)); if (!h) return;
    I.filter(i => Math.abs(i.x - h.x) < 3 && i.y < h.y - 4).sort((p, q) => q.y - p.y).forEach(a => {
      const v = I.filter(i => i !== a && Math.abs(i.y - a.y) < 3 && i.x > a.x && /^\d+$/.test(i.s)).sort((p, q) => p.x - q.x).map(i => goN(i.s));
      if (v.length >= 2) R.kw.push([a.s, v[0], v[v.length - 1]]); });
  });
  if (!R.k.ses || !R.kw.length) throw new Error('Nombor tak dapat dibaca. Format report mungkin dah berubah.');
  return R;
}

// ---------- Kira ----------
const goLead = R => { const j = re => R.ev.filter(e => re.test(e[0])).reduce((a, e) => a + e[2], 0);
  const wa = j(/whatsapp/i), book = j(/book|appointment|tempah/i), tek = j(/conversion linker/i), jum = R.ev.reduce((a, e) => a + e[2], 0); return {wa: wa, book: book, tek: tek, lain: jum - wa - book - tek, betul: jum - tek, jum: jum}; };
const goSbm = b => { const S = goSemua(), k = Object.keys(S).filter(x => x < b).sort().pop(); return k ? S[k] : null; };
const goTopik = [['Braces', /brace|pendakap/i], ['Rawatan akar', /akar/i], ['Whitening', /putih|whiten/i], ['Aligner', /aligner/i]];
/** Peraturan analisis. [warna, tajuk, huraian] + soalan untuk agency. */
function goAnalisis(R) {
  const O = [], T = [], L = goLead(R), P = goSbm(R.bulan), s = R.k.ses;
  const p1 = R.kw.filter(k => k[2] <= 10), dekat = R.kw.filter(k => k[2] > 10 && k[2] <= 30), luar = R.kw.filter(k => k[2] >= 100);
  if (s[1] !== null) O.push([s[1] >= 0 ? 'ok' : 'no', 'Pelawat dari Google ' + (s[1] >= 0 ? 'naik ' : 'turun ') + Math.abs(s[1]) + '%', goF(s[0]) + ' sesi, lebih kurang ' + goF(Math.round(s[0] / (1 + s[1] / 100))) + ' dalam 30 hari sebelumnya.' + (s[0] < 1000 ? ' Jumlah masih kecil, jadi beberapa hari yang luar biasa pun boleh ubah peratus ni.' : '')]);
  if (L.tek) { O.push(['w', goPct(L.tek, L.jum) + '% "key events" bukan lead', goF(L.tek) + ' daripada ' + goF(L.jum) + ' ialah "Conversion Linker", iaitu tag teknikal yang jalan sendiri. Yang boleh dikira: ' + L.wa + ' klik WhatsApp dan ' + L.book + ' klik tempahan.']);
    T.push('Kenapa "Conversion Linker" dikira sebagai key event? Boleh keluarkan supaya key event tunjuk klik WhatsApp dan tempahan sahaja?'); }
  if (L.betul && s[0] && L.betul / s[0] > .3) { O.push(['w', 'Jumlah klik nampak terlalu tinggi', L.betul + ' klik WhatsApp dan tempahan daripada ' + s[0] + ' sesi. Mungkin orang sama tekan banyak kali, atau tag kira dua kali. Banding dengan lead sebenar dalam CS.']);
    T.push('Klik WhatsApp tu dikira setiap klik atau setiap orang? Boleh bagi jumlah orang (users) juga?'); }
  O.push([p1.length ? 'ok' : 'no', p1.length + ' daripada ' + R.kw.length + ' keyword di page 1 Google', p1.length ? p1.map(k => k[0] + ' (#' + k[2] + ')').join(', ') + '.' : 'Belum ada yang masuk 10 teratas.']);
  if (dekat.length) O.push(['w', dekat.length + ' keyword di page 2–3', dekat.map(k => k[0] + ' (#' + k[2] + ')').join(', ') + '. Ini paling dekat untuk ditolak ke page 1.']);
  goTopik.forEach(t => { const K = R.kw.filter(k => t[1].test(k[0])), z = K.filter(k => k[2] >= 100);
    if (K.length >= 2 && z.length === K.length) { O.push(['no', t[0] + ': semua ' + K.length + ' keyword belum ada ranking', 'Semua tunjuk 100, iaitu nampaknya di luar 100 teratas.']); T.push('Semua ' + K.length + ' keyword ' + t[0].toLowerCase() + ' masih 100. Apa plan dan bila dijangka naik?'); } });
  if (!R.kw.some(k => /aligner/i.test(k[0]))) { O.push(['w', 'Tiada keyword aligner dipantau', 'Report ni tak jejak langsung carian aligner.']); T.push('Boleh tambah keyword clear aligner Kuantan dalam senarai yang dipantau?'); }
  const r404 = R.pg.find(p => /not-found|404/.test(p[0])); if (r404) { O.push(['no', r404[1] + ' sesi kena "page not found"', r404[3] + ' orang jumpa page yang dah tiada. Link lama tu perlu dihalakan ke page baru.']); T.push('Boleh bagi senarai URL yang jadi "page not found" supaya kami boleh redirect?'); }
  if (P) { const naik = R.kw.filter(k => { const q = P.kw.find(z => z[0] === k[0]); return q && k[2] < q[2]; }), jatuh = R.kw.filter(k => { const q = P.kw.find(z => z[0] === k[0]); return q && k[2] > q[2]; });
    O.push([naik.length >= jatuh.length ? 'ok' : 'no', 'Berbanding ' + bulanNama(P.bulan) + ': ' + naik.length + ' naik, ' + jatuh.length + ' jatuh', jatuh.length ? 'Jatuh: ' + jatuh.map(k => k[0] + ' (#' + P.kw.find(z => z[0] === k[0])[2] + ' → #' + k[2] + ')').join(', ') + '.' : 'Tiada keyword yang jatuh.']); }
  return {O: O, T: T, p1: p1.length, luar: luar.length};
}

// ---------- Upload ----------
function goPilih() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,.pdf'; i.multiple = true; i.onchange = () => { if (i.files.length) goMasuk([...i.files]); }; i.click(); }
async function goMasuk(F) {
  GO.sibuk = 'Membaca PDF…'; GO.semak = null; draw(); const L = [];
  for (const f of F) { try { L.push({f: f, R: goBaca(await goItem(f))}); } catch (e) { L.push({f: f, err: /^(Ini|Bukan|Nombor)/.test(e.message) ? e.message : 'PDF tak dapat dibuka.'}); } }
  GO.sibuk = ''; GO.semak = L; draw();
}
/** Datang dari Share (email → PROSmile Marketing): ambil PDF yang service worker simpan, terus ke skrin semak. */
async function goKongsi() {
  if (!B || !('caches' in window) || !(await caches.has('kongsi-seo'))) return;
  if (!goEd()) return void caches.delete('kongsi-seo');
  const c = await caches.open('kongsi-seo'), F = []; for (const k of await c.keys()) { const r = await c.match(k); F.push(new File([await r.blob()], decodeURIComponent(r.headers.get('x-nama') || 'report.pdf'), {type: 'application/pdf'})); }
  if (!F.length) return void caches.delete('kongsi-seo');
  SUB.prestasi = 'google'; await tab('prestasi'); await goMasuk(F);
}
const goLupa = () => { if ('caches' in window) caches.delete('kongsi-seo'); };
const _goStart = start; start = async function () { await _goStart(); try { await goKongsi(); } catch (e) { toast('PDF yang dikongsi tak dapat dibuka. Cuba Share sekali lagi', true); } };
function goBatal() { GO.semak = null; goLupa(); draw(); }
/** Pilihan bulan (app dah pilih ikut tarikh report, boleh tukar). */
function goBulan(R) { const L = [R.bulan]; for (let i = 1; i >= -14; i--) { const m = plBulan(B.today.slice(0, 7), i); if (L.indexOf(m) < 0) L.push(m); } return L.sort().reverse(); }
async function goSimpan() {
  const L = GO.semak.filter(x => x.R); GO.semak = null; GO.sibuk = 'Menyimpan…'; draw(); let tiada = 0;
  for (const x of L) { try { const o = await nkHantar('SEO-' + x.R.bulan, x.f, () => 0, Promise.resolve()), a = (o || {})['SEO-' + x.R.bulan] || [], z = a[a.length - 1]; if (z && z.u) x.R.u = z.u; else tiada++; } catch (e) { tiada++; } }
  const A = plJ('Ads', {}); A._seo = Object.assign({}, A._seo); L.forEach(x => { A._seo[x.R.bulan] = x.R; });
  GO.b = L.map(x => x.R.bulan).sort().pop(); GO.y = 0; await plSet('Ads', A); goLupa(); GO.sibuk = ''; draw();
  toast(goTunda() ? 'Disimpan dalam peranti ni dulu' : tiada ? 'Nombor disimpan. Salinan PDF tak dapat masuk Drive' : L.length + ' report disimpan');
}
const goTunda = () => !!((plLokal()._tunda || {}).Ads);
async function goBuang(b) { if (!confirm('Buang report ' + bulanNama(b) + ' dari app?')) return; const A = plJ('Ads', {}); A._seo = Object.assign({}, A._seo); delete A._seo[b]; GO.b = ''; await plSet('Ads', A); }
function goSalin(b) { const t = 'Salam, saya dah tengok report SEO ' + bulanNama(b) + '. Ada beberapa soalan:\n\n' + goAnalisis(goSemua()[b]).T.map((x, i) => (i + 1) + '. ' + x).join('\n') + '\n\nTerima kasih.';
  navigator.clipboard.writeText(t).then(() => toast('Disalin. Paste dalam WhatsApp agency'), () => toast('Tak dapat salin', true)); }

// ---------- Skrin ----------
V['prestasi.google'] = function () {
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  const S = goSemua(), K = Object.keys(S).sort(), b = S[GO.b] ? GO.b : K[K.length - 1], y = GO.y || Number((b || B.today).slice(0, 4)), kini = B.today.slice(0, 7);
  const semak = GO.semak && '<div class="card goS"><h3>Semak sebelum simpan</h3>' + GO.semak.map((x, i) => x.R ? '<div class="goR"><label>Report untuk bulan<select class="in" onchange="GO.semak[' + i + '].R.bulan=this.value;draw()">' + goBulan(x.R).map(m => '<option value="' + m + '"' + (m === x.R.bulan ? ' selected' : '') + '>' + bulanNama(m) + '</option>').join('') + '</select></label><small>' + tkhP(x.R.dari) + ' – ' + tkhP(x.R.hingga) + ' · ' + goF(x.R.k.ses[0]) + ' sesi · ' + x.R.kw.length + ' keyword' + (S[x.R.bulan] ? ' · <i>ganti report sedia ada</i>' : '') + '</small></div>' : '<div class="goR no"><b>✕ ' + esc(x.f.name) + '</b><small>' + esc(x.err) + '</small></div>').join('') +
    '<div class="acts"><button class="btn ghost" onclick="goBatal()">Batal</button>' + (GO.semak.some(x => x.R) ? '<button class="btn gold" onclick="goSimpan()">Simpan</button>' : '') + '</div></div>';
  return (typeof plAmaran === 'function' ? plAmaran() : '') +
    '<div class="card"><h3>Report Google (SEO)</h3>' + (goEd() ? '<button class="btn gold" onclick="goPilih()"' + (GO.sibuk ? ' disabled' : '') + '>' + (GO.sibuk || '⬆ Upload PDF dari agency') + '</button>' : '') +
    '<div class="goY"><button class="pill" aria-label="Tahun sebelum" onclick="GO.y=' + (y - 1) + ';draw()">‹</button><b>' + y + '</b><button class="pill" aria-label="Tahun depan" onclick="GO.y=' + (y + 1) + ';draw()">›</button></div>' +
    '<div class="goM">' + BS.map((n, i) => { const k = y + '-' + String(i + 1).padStart(2, '0'), ada = !!S[k]; return '<button class="' + (ada ? 'ada' : '') + (k === b ? ' on' : '') + '"' + (ada ? ' onclick="GO.b=\'' + k + '\';draw()"' : ' disabled') + '><b>' + n + '</b><small>' + (ada ? '✓' : k > kini ? '' : 'Belum') + '</small></button>'; }).join('') + '</div>' +
    (goTunda() ? PL.hantar > 0 ? '<div class="small" role="status"><b>Menyimpan ke server…</b> Salinan dah ada dalam phone.</div>' : '<div class="small" style="color:#b42318">Belum sampai ke server. Ada dalam peranti ni sahaja, app akan cuba sendiri.</div>' : '') + '</div>' + (semak || '') + (b ? goPapar(S[b]) : GO.semak ? '' : '<div class="empty">Belum ada report. Upload PDF bulanan dari agency, app akan baca dan analisis sendiri.</div>');
};
function goPapar(R) {
  const L = goLead(R), A = goAnalisis(R), P = goSbm(R.bulan), S = goSemua(), B3 = Object.keys(S).filter(k => k <= R.bulan).sort().slice(-3);
  const d = v => v === null || v === undefined ? '' : '<em class="' + (v >= 0 ? 'goU' : 'goD') + '">' + (v >= 0 ? '▲ ' : '▼ ') + Math.abs(v) + '%</em>';
  const kotak = [['Sesi dari Google', goF(R.k.ses[0]), d(R.k.ses[1])], ['Orang baru', goF((R.k.baru || [0])[0]), d((R.k.baru || [])[1])], ['Klik WhatsApp', goF(L.wa), ''], ['Klik tempahan', goF(L.book), '']];
  const pos = n => n >= 100 ? '100+' : '#' + n, kls = n => n <= 10 ? 'a' : n <= 30 ? 'b' : 'c';
  return '<div class="card"><h3>' + bulanNama(R.bulan) + '<span class="small">' + tkhP(R.dari) + ' – ' + tkhP(R.hingga) + '</span></h3><div class="mga">' + kotak.map(k => '<div><small>' + k[0] + '</small><b>' + k[1] + '</b> ' + k[2] + '</div>').join('') + '</div><div class="small">▲▼ berbanding 30 hari sebelumnya, ikut report agency.</div></div>' +
    '<div class="card"><h3>Analisis</h3>' + A.O.map(o => '<div class="goA ' + o[0] + '"><b>' + esc(o[1]) + '</b><span>' + esc(o[2]) + '</span></div>').join('') + '</div>' +
    (A.T.length ? '<div class="card"><h3>Soalan untuk agency</h3><ol class="goT">' + A.T.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol><button class="btn dark" onclick="goSalin(\'' + R.bulan + '\')">Salin untuk WhatsApp</button></div>' : '') +
    '<div class="card"><h3>Ranking keyword</h3><table class="t goK"><tr><th>Keyword</th><th>' + (P ? pendek(P.bulan) : 'Asal') + '</th><th>' + pendek(R.bulan) + '</th></tr>' + R.kw.slice().sort((a, b) => a[2] - b[2]).map(k => { const q = P && P.kw.find(z => z[0] === k[0]), l = P ? (q ? q[2] : null) : k[1]; return '<tr><td>' + esc(k[0]) + '</td><td>' + (l === null ? '–' : pos(l)) + '</td><td><i class="' + kls(k[2]) + '">' + pos(k[2]) + '</i></td></tr>'; }).join('') + '</table><div class="small">Nombor kecil lagi bagus. #1–10 = page 1 Google.' + (P ? '' : ' "Asal" = benchmark agency.') + '</div></div>' +
    (B3.length > 1 ? '<div class="card"><h3>Trend</h3>' + goTrend(B3.map(k => S[k])) + '</div>' : '') +
    '<div class="card"><h3>Page paling banyak dibuka</h3><table class="t"><tr><th>Page</th><th>Sesi</th><th>Views</th></tr>' + R.pg.map(p => '<tr><td style="word-break:break-word">' + (p[0] === '/' ? 'Homepage' : esc(p[0])) + '</td><td>' + goF(p[1]) + '</td><td>' + goF(p[2]) + '</td></tr>').join('') + '</table></div>' +
    '<div class="goB">' + (R.u ? '<a class="lnk2" href="' + esc(R.u) + '" target="_blank" rel="noopener">Buka PDF asal</a>' : '<span></span>') + (goEd() ? '<button class="lnk" onclick="goBuang(\'' + R.bulan + '\')">Buang report ni</button>' : '') + '</div>';
}
function goTrend(X) {
  const isi = f => { const v = X.map(f); while (v.length < 3) v.unshift(null); return v; }, lb = X.map(x => pendek(x.bulan)); while (lb.length < 3) lb.unshift('');
  return line([{n: 'Sesi', v: isi(x => x.k.ses[0])}, {n: 'Klik WhatsApp + tempahan', v: isi(x => goLead(x).wa + goLead(x).book)}, {n: 'Keyword page 1', v: isi(x => x.kw.filter(k => k[2] <= 10).length)}], lb);
}
document.head.insertAdjacentHTML('beforeend', '<style>.goY{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:4px}.goM{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.goM button{border:1.5px dashed #d4d4d8;background:#fafafa;border-radius:12px;min-height:52px;padding:4px 0;font-family:inherit;color:#6b6b6b}.goM b{display:block;font-size:13px}.goM small{font-size:10.5px;font-weight:700}' +
  '.goM .ada{border:1.5px solid #d4af37;background:#fff8e1;color:#111;cursor:pointer}.goM .ada small{color:#166534;font-size:14px;font-weight:900}.goM .on{background:#111;color:#d4af37;border-color:#111}.goM .on small{color:#d4af37}' +
  '.goS{border:2px solid #d4af37}.goR label{font-size:12.5px;font-weight:800;color:#555}.goR select{font-size:16px;font-weight:800;margin:4px 0}.goR small{display:block;color:#555;font-size:12.5px}.goR i{font-style:normal;color:#b45309;font-weight:800}.goR.no b,.goR.no small{color:#b42318;overflow-wrap:anywhere}.mga em{font-style:normal;font-size:12px;font-weight:800}.mga .goU{color:#166534}.mga .goD{color:#b42318}' +
  '.goA{padding:9px 0 9px 20px;border-bottom:1px solid #f0f0f0;position:relative}.goA:last-child{border-bottom:0}.goA:before{content:"";position:absolute;left:2px;top:15px;width:9px;height:9px;border-radius:9px;background:#d99a00}.goA.ok:before{background:#16a34a}.goA.no:before{background:#dc2626}.goA b{display:block;font-size:14.5px}.goA span{font-size:13px;color:#444;line-height:1.45}' +
  '.goT{margin:0;padding-left:20px;font-size:13.5px;line-height:1.5}.goT li{margin-bottom:6px}.goK i{font-style:normal;font-weight:900;border-radius:7px;padding:2px 7px;background:#f1f1f1;color:#666;white-space:nowrap}.goK i.a{background:#dcfce7;color:#166534}.goK i.b{background:#fff1d6;color:#7a4b00}.goB{display:flex;justify-content:space-between;align-items:center;min-height:44px;padding:0 4px}</style>');
