// PROSmile Marketing · google.js (V146) · Prestasi › Google: report SEO bulanan dari agency
// Upload PDF → app baca nombor sendiri (dalam browser) → sahkan → simpan → analisis automatik.
// Simpan di Pusat dalam rekod 'NotisCuti', bawah kunci _seo: {'2026-12': {...}} (V146: rekod 'Ads' tak diterima server yang ada sekarang; NotisCuti diterima sejak v45).
const GO = {b: '', y: 0, o: '', kw: -1, p: null, semak: null, sibuk: ''};
const GO_EN = {jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12};
const goN = s => Number(String(s).replace(/[,%\s]/g, ''));
const goSemua = () => Object.assign({}, plJ('Ads', {})._seo, plJ('NotisCuti', {})._seo);
/** Simpan semua bulan. Salinan lama dalam 'Ads' dibuang hanya bila yang baru dah sah masuk server. */
async function goSet(S) {
  Object.keys(S).sort().reverse().slice(18).forEach(k => { S[k] = Object.assign({}, S[k], {pg: S[k].pg.filter(p => /not-found|404/.test(p[0]))}); });   // jimat ruang: bulan lama simpan nombor sahaja
  const A = plJ('Ads', {}), ada = !!A._seo; if (ada) { delete A._seo; PL.O.Ads = JSON.stringify(A); }
  await plSet('NotisCuti', Object.assign(plJ('NotisCuti', {}), {_seo: S}));
  if (!ada) return;
  if (goTunda()) { A._seo = S; PL.O.Ads = JSON.stringify(A); plTunda('Ads', PL.O.Ads); return; }
  if (Object.keys(A).length) return plSet('Ads', A);
  const L = plLokal(); ['_tunda', '_asas'].forEach(z => { if (L[z]) delete L[z].Ads; }); delete L.Ads; psTulis(PS_K.tetap, L); delete PL.O.Ads; if (PL.asas) delete PL.asas.Ads;
}
/** Report yang tersangkut dalam 'Ads' (V142–V145): pindah sendiri, sekali. */
function goPindah() { if (GO.pindah || !PL.pusat || !plJ('Ads', {})._seo || !goEd()) return; GO.pindah = 1; setTimeout(() => goSet(goSemua()).then(draw), 0); }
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
  const S = goSemua(); L.forEach(x => { S[x.R.bulan] = x.R; });
  GO.b = L.map(x => x.R.bulan).sort().pop(); GO.y = 0; await goSet(S); goLupa(); GO.sibuk = ''; draw();
  toast(goTunda() ? 'Disimpan dalam peranti ni dulu' : tiada ? 'Nombor disimpan. Salinan PDF tak dapat masuk Drive' : L.length + ' report disimpan');
}
const goTunda = () => !!((plLokal()._tunda || {}).NotisCuti);
async function goBuang(b) { if (!confirm('Buang report ' + bulanNama(b) + ' dari app?')) return; const S = goSemua(); delete S[b]; GO.b = ''; await goSet(S); }
function goSalin(b) { const t = 'Salam, saya dah tengok report SEO ' + bulanNama(b) + '. Ada beberapa soalan:\n\n' + goAnalisis(goSemua()[b]).T.map((x, i) => (i + 1) + '. ' + x).join('\n') + '\n\nTerima kasih.';
  navigator.clipboard.writeText(t).then(() => toast('Disalin. Paste dalam WhatsApp agency'), () => toast('Tak dapat salin', true)); }

// ---------- Skrin ----------
V['prestasi.google'] = function () {
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  goPindah(); const S = goSemua(), K = Object.keys(S).sort(), b = S[GO.b] ? GO.b : K[K.length - 1], y = GO.y || Number((b || B.today).slice(0, 4)), kini = B.today.slice(0, 7);
  const semak = GO.semak && '<div class="card goS"><h3>Semak sebelum simpan</h3>' + GO.semak.map((x, i) => x.R ? '<div class="goR"><label>Report untuk bulan<select class="in" onchange="GO.semak[' + i + '].R.bulan=this.value;draw()">' + goBulan(x.R).map(m => '<option value="' + m + '"' + (m === x.R.bulan ? ' selected' : '') + '>' + bulanNama(m) + '</option>').join('') + '</select></label><small>' + tkhP(x.R.dari) + ' – ' + tkhP(x.R.hingga) + ' · ' + goF(x.R.k.ses[0]) + ' sesi · ' + x.R.kw.length + ' keyword' + (S[x.R.bulan] ? ' · <i>ganti report sedia ada</i>' : '') + '</small></div>' : '<div class="goR no"><b>✕ ' + esc(x.f.name) + '</b><small>' + esc(x.err) + '</small></div>').join('') +
    '<div class="acts"><button class="btn ghost" onclick="goBatal()">Batal</button>' + (GO.semak.some(x => x.R) ? '<button class="btn gold" onclick="goSimpan()">Simpan</button>' : '') + '</div></div>';
  return (typeof plAmaran === 'function' ? plAmaran() : '') +
    '<div class="card"><h3>Report Google (SEO)</h3>' + (goEd() ? '<button class="btn gold" onclick="goPilih()"' + (GO.sibuk ? ' disabled' : '') + '>' + (GO.sibuk || '⬆ Upload PDF dari agency') + '</button>' : '') +
    '<div class="goY"><button class="pill" aria-label="Tahun sebelum" onclick="GO.y=' + (y - 1) + ';draw()">‹</button><b>' + y + '</b><button class="pill" aria-label="Tahun depan" onclick="GO.y=' + (y + 1) + ';draw()">›</button></div>' +
    '<div class="goM">' + BS.map((n, i) => { const k = y + '-' + String(i + 1).padStart(2, '0'), ada = !!S[k]; return '<button class="' + (ada ? 'ada' : '') + (k === b ? ' on' : '') + '"' + (ada ? ' onclick="GO.b=\'' + k + '\';draw()"' : ' disabled') + '><b>' + n + '</b><small>' + (ada ? '✓' : k > kini ? '' : 'Belum') + '</small></button>'; }).join('') + '</div>' +
    plNota('NotisCuti') + '</div>' + (semak || '') + (b ? goPapar(S[b]) : GO.semak ? '' : '<div class="empty">Belum ada report. Upload PDF bulanan dari agency, app akan baca dan analisis sendiri.</div>');
};
// ---------- Satu senarai metrik: tekan baru keluar graf / butiran ----------
const goKw1 = R => R.kw.filter(k => k[2] <= 10).length, go404 = R => (R.pg.find(p => /not-found|404/.test(p[0])) || [0, 0])[1];
const GO_M = [   // id · nama · nilai · peratus dalam report · nota
  ['ses', 'Pelawat dari Google', R => R.k.ses[0], R => R.k.ses[1], 'Berapa kali orang masuk website dari carian Google.'],
  ['baru', 'Orang baru', R => (R.k.baru || [0])[0], R => (R.k.baru || [])[1], 'Pertama kali masuk website.'],
  ['view', 'Page dibuka', R => (R.k.view || [0])[0], R => (R.k.view || [])[1], 'Jumlah page yang dibuka semua pelawat.'],
  ['eng', 'Engagement', R => (R.k.eng || [0])[0], R => (R.k.eng || [])[1], 'Peratus pelawat yang betul-betul guna website.'],
  ['wa', 'Klik WhatsApp', R => goLead(R).wa, null, 'Kiraan klik, bukan bilangan orang.'],
  ['book', 'Klik tempahan', R => goLead(R).book, null, 'Klik butang tempah, belum tentu jadi appointment.'],
  ['kw1', 'Keyword di page 1', goKw1, null, 'Keyword yang klinik keluar dalam 10 teratas Google.'],
  ['e404', 'Page not found', go404, null, 'Lagi rendah lagi bagus.']];
const goPos = n => n >= 100 ? '100+' : '#' + n;
/** Graf satu garis, semua bulan yang dah upload. terbalik = ranking (nombor kecil di atas). */
function goGraf(id, f, fmt, terbalik) {
  const S = goSemua(), K = Object.keys(S).sort(), L = []; for (let m = K[0]; m <= K[K.length - 1]; m = plBulan(m, 1)) L.push(m);
  const X = L.slice(-12), v = X.map(m => S[m] ? f(S[m]) : null), ada = v.filter(n => n !== null); if (ada.length < 2) return '<div class="small">Graf keluar bila ada 2 bulan atau lebih.</div>';
  const W = 330, H = 140, l = 22, t = 24, bw = 24, mx = terbalik ? 100 : Math.max(...ada) || 1, mn = terbalik ? 1 : 0, x = i => l + i * (W - 2 * l) / Math.max(1, X.length - 1), y = n => { const k = (Math.min(n, 100 * (terbalik ? 1 : 1e9)) - mn) / (mx - mn || 1); return t + (H - t - bw) * (terbalik ? k : 1 - k); };
  const pil = GO.p && GO.p[0] === id && S[GO.p[1]] ? GO.p[1] : K[K.length - 1], semua = X.length <= 6; let g = '<line x1="8" x2="' + (W - 8) + '" y1="' + (H - bw) + '" y2="' + (H - bw) + '" stroke="#ddd"/>';
  for (let i = 1; i < X.length; i++) if (v[i] !== null && v[i - 1] !== null) g += '<line x1="' + x(i - 1) + '" y1="' + y(v[i - 1]) + '" x2="' + x(i) + '" y2="' + y(v[i]) + '" stroke="#111" stroke-width="2" stroke-linecap="round"/>';
  X.forEach((m, i) => { g += '<text x="' + x(i) + '" y="' + (H - 7) + '" text-anchor="middle" font-size="11" fill="#555">' + pendek(m) + '</text>'; if (v[i] === null) return; const on = m === pil;
    g += '<circle cx="' + x(i) + '" cy="' + y(v[i]) + '" r="' + (on ? 6 : 4.5) + '" fill="' + (on ? '#d4af37' : '#111') + '" stroke="#fff" stroke-width="2"/>' + (semua || on ? '<text x="' + x(i) + '" y="' + (y(v[i]) - 10) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#111">' + fmt(v[i]) + '</text>' : '') +
      '<rect x="' + (x(i) - 13) + '" y="0" width="26" height="' + H + '" fill="transparent" onclick="GO.p=[\'' + id + '\',\'' + m + '\'];draw()"><title>' + bulanNama(m) + ': ' + fmt(v[i]) + '</title></rect>'; });
  return '<svg class="goG" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + X.map((m, i) => v[i] === null ? '' : pendek(m) + ' ' + fmt(v[i])).filter(Boolean).join(', ') + '">' + g + '</svg>';
}
function goBuka(id) { GO.o = GO.o === id ? '' : id; GO.kw = -1; draw(); }
function goPapar(R) {
  const P = goSbm(R.bulan), A = goAnalisis(R), W = A.O.filter(o => o[0] !== 'ok'), fm = id => n => id === 'eng' ? Math.round(n * 10) / 10 + '%' : goF(n);
  const baris = (id, nama, nilai, d, isi) => { const on = GO.o === id; return '<div class="goX' + (on ? ' on' : '') + '"><button onclick="goBuka(\'' + id + '\')" aria-expanded="' + on + '"><span>' + nama + '</span>' + d + '<b>' + nilai + '</b><i>▾</i></button>' + (on ? '<div class="goD">' + isi() + '</div>' : '') + '</div>'; };
  const beza = (id, f, pc) => { let v = pc ? pc(R) : null; if (v === null || v === undefined) { const q = P ? f(P) : 0; v = P && q ? Math.round((f(R) - q) / q * 1000) / 10 : null; } if (v === null || !v) return ''; const naik = v > 0, ok = id === 'e404' ? !naik : naik; return '<em class="' + (ok ? 'goU' : 'goN') + '">' + (naik ? '▲' : '▼') + ' ' + Math.abs(v) + '%</em>'; };
  const kwIsi = () => '<div class="small">Tekan keyword untuk tengok graf. #1–10 = page 1.</div>' + R.kw.slice().sort((a, b) => a[2] - b[2]).map((k, i) => { const q = P && P.kw.find(z => z[0] === k[0]), l = P ? q && q[2] : k[1], on = GO.kw === i, n = l ? l - k[2] : 0;
    return '<div class="goK"><button onclick="GO.kw=' + (on ? -1 : i) + ';draw()" aria-expanded="' + on + '"><span>' + esc(k[0]) + '</span>' + (n && l < 100 ? '<em class="' + (n > 0 ? 'goU' : 'goN') + '">' + (n > 0 ? '▲ ' : '▼ ') + Math.abs(n) + '</em>' : '') + '<b class="' + (k[2] <= 10 ? 'a' : k[2] <= 30 ? 'b' : '') + '">' + goPos(k[2]) + '</b></button>' + (on ? goGraf('k' + i, X => { const z = X.kw.find(w => w[0] === k[0]); return z ? z[2] : null; }, goPos, true) : '') + '</div>'; }).join('');
  return '<div class="card goC"><h3>' + bulanNama(R.bulan) + '<span class="small">' + tkhP(R.dari) + ' – ' + tkhP(R.hingga) + '</span></h3>' +
    GO_M.map(m => baris(m[0], m[1], fm(m[0])(m[2](R)) + (m[0] === 'kw1' ? '<small> / ' + R.kw.length + '</small>' : ''), beza(m[0], m[2], m[3]), () => goGraf(m[0], m[2], fm(m[0])) + '<div class="small">' + m[4] + '</div>')).join('') +
    baris('kw', 'Ranking keyword', R.kw.length, '', kwIsi) +
    baris('pg', 'Page paling dibuka', R.pg.length, '', () => R.pg.map(p => '<div class="kv"><span style="overflow-wrap:anywhere">' + (p[0] === '/' ? 'Homepage' : esc(p[0])) + '</span><b>' + goF(p[1]) + '</b></div>').join('') + '<div class="small">Nombor = berapa kali (sesi).</div>') +
    baris('tk', 'Perlu perhatian', W.length, '', () => W.map(o => '<div class="goA ' + o[0] + '">' + esc(o[1]) + '</div>').join('') + (A.T.length ? '<button class="btn dark" onclick="goSalin(\'' + R.bulan + '\')">Salin ' + A.T.length + ' soalan untuk agency</button>' : '')) + '</div>' +
    '<div class="goB">' + (R.u ? '<a class="lnk2" href="' + esc(R.u) + '" target="_blank" rel="noopener">Buka PDF asal</a>' : '<span></span>') + (goEd() ? '<button class="lnk" onclick="goBuang(\'' + R.bulan + '\')">Buang report ni</button>' : '') + '</div>';
}
document.head.insertAdjacentHTML('beforeend', '<style>.goY{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:4px}.goM{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.goM button{border:1.5px dashed #d4d4d8;background:#fafafa;border-radius:12px;min-height:52px;padding:4px 0;font-family:inherit;color:#6b6b6b}.goM b{display:block;font-size:13px}.goM small{font-size:10.5px;font-weight:700}' +
  '.goM .ada{border:1.5px solid #d4af37;background:#fff8e1;color:#111;cursor:pointer}.goM .ada small{color:#166534;font-size:14px;font-weight:900}.goM .on{background:#111;color:#d4af37;border-color:#111}.goM .on small{color:#d4af37}' +
  '.goS{border:2px solid #d4af37}.goR label{font-size:12.5px;font-weight:800;color:#555}.goR select{font-size:16px;font-weight:800;margin:4px 0}.goR small{display:block;color:#555;font-size:12.5px}.goR i{font-style:normal;color:#b45309;font-weight:800}.goR.no b,.goR.no small{color:#b42318;overflow-wrap:anywhere}' +
  '.goC{padding-bottom:4px}.goX{border-top:1px solid #eee}.goX>button,.goK>button{display:flex;align-items:center;gap:8px;width:100%;min-height:50px;border:0;background:none;padding:0;font:inherit;color:#111;text-align:left;cursor:pointer}.goX>button span,.goK>button span{flex:1;min-width:0}.goX>button span{font-size:15px;font-weight:700}.goX>button b{font-size:18px;font-weight:900}.goX b small{font-size:13px;color:#666}.goX>button i{font-style:normal;color:#777;width:14px;text-align:center;transition:transform .15s}.goX.on>button i{transform:rotate(180deg)}' +
  '.goX em,.goK em{font-style:normal;font-size:12px;font-weight:800;white-space:nowrap}.goU{color:#166534}.goN{color:#b42318}.goD{padding:0 0 14px;display:flex;flex-direction:column;gap:6px}.goG{width:100%;display:block}.goG rect{cursor:pointer}' +
  '.goK{border-bottom:1px solid #f3f3f3}.goK>button{min-height:44px;font-size:13.5px}.goK b{font-weight:900;border-radius:7px;padding:2px 7px;background:#f1f1f1;color:#666;white-space:nowrap}.goK b.a{background:#dcfce7;color:#166534}.goK b.b{background:#fff1d6;color:#7a4b00}' +
  '.goA{padding:5px 0 5px 18px;position:relative;font-size:14px}.goA:before{content:"";position:absolute;left:1px;top:11px;width:8px;height:8px;border-radius:8px;background:#d99a00}.goA.no:before{background:#dc2626}.goB{display:flex;justify-content:space-between;align-items:center;min-height:44px;padding:0 4px}</style>');
