// Accounting: Pending terima · Laporan tahunan · Analisa (laptop · owner & Ruby). Ikut mockup Admin 28 Dis.
const BLN3 = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];

// ---------- Pending terima ----------
const PD = {d: null, f: 'Semua'};
AV.pending = async () => { PD.d = await api('pendingSenarai'); pdLukis(); };
function pdLukis() {
  const d = PD.d, L = d.belum.filter(x => PD.f === 'Semua' || x.jenis === PD.f), jum = d.belum.reduce((a, x) => a + x.rm, 0);
  const pil = ['Semua'].concat(d.jenis).map(j => '<button class="pill dk' + (PD.f === j ? ' on' : '') + '" data-pf="' + esc(j) + '">' + esc(j) + ' · ' + d.belum.filter(x => j === 'Semua' || x.jenis === j).length + '</button>').join('');
  const warna = h => h > 21 ? 'r' : h > 7 ? 'y' : '';
  page('<div class="view gj ds">' + akKp('Pending terima', 'Duit kita, orang hold: panel belum bayar, cash belum bank-in, refund supplier, baki staf. Kejar sampai masuk.', '<div class="row" style="gap:6px"><select class="in" id="pdSo" style="width:220px"><option value="">Pilih siapa…</option>' + [...new Set(d.belum.map(x => x.dari))].sort().map(n => '<option>' + esc(n) + '</option>').join('') + '</select><button class="btn sm dark" id="pdSoB">📄 Statement of outstanding</button></div>') +
    '<div class="ds-kad"><div class="kw"><small>BELUM TERIMA</small><b>' + akRM(jum) + '</b><span>' + d.belum.length + ' item</span></div><div class="kr"><small>LEBIH 3 MINGGU</small><b>' + d.belum.filter(x => x.h > 21).length + '</b><span>kena kejar</span></div></div>' +
    '<section class="card ds-s ds-add"><h2>+ Tambah manual</h2><div class="ds-fr"><input class="in" id="pdDari" placeholder="Dari siapa (cth: PM Care, Supplier X)"><select class="in" id="pdJ">' + d.jenis.map(j => '<option>' + esc(j) + '</option>').join('') + '</select><input class="in" id="pdRm" placeholder="RM" inputmode="decimal"><input class="in" id="pdU" placeholder="Untuk (pilihan)"><input class="in" id="pdN" placeholder="Nota"><button class="btn gold sm" id="pdT">Tambah</button></div></section>' +
    '<div class="pills">' + pil + '</div><section class="card ds-s"><div class="ds-g ds-pd ds-h"><span>Tarikh</span><span>Dari siapa</span><span>Jenis</span><span>Untuk</span><span class="r">Jumlah</span><span>Berapa hari</span><span>Nota</span><span></span></div>' +
    (L.map(x => '<div class="ds-g ds-pd"><span>' + akHari(x.d) + '</span><b>' + esc(x.dari) + '</b><span class="akst">' + esc(x.jenis) + '</span><span>' + esc(x.untuk) + '</span><b class="r">' + akRM(x.rm) + '</b><span class="akst ' + warna(x.h) + '">' + x.h + ' hari</span><span class="small">' + esc(x.nota) + '</span><span class="ds-ak"><button class="btn sm gold" data-tr="' + esc(x.id) + '">Dah terima</button><a data-bg="' + esc(x.id) + '">buang</a></span></div>').join('') || '<div class="empty">✓ Tiada duit yang orang hold.</div>') + '</section>' +
    (d.dah.length ? '<details class="card"><summary><b>Dah terima (' + d.dah.length + ')</b></summary>' + d.dah.map(x => '<div class="ds-g ds-pd"><span>' + akHari(x.d) + '</span><b>' + esc(x.dari) + '</b><span class="akst g">' + esc(x.jenis) + '</span><span>' + esc(x.untuk) + '</span><b class="r">' + akRM(x.rm) + '</b><span>terima ' + akHari(x.terima) + '</span><span></span><span class="ds-ak"><a data-tr="' + esc(x.id) + '">batal</a></span></div>').join('') + '</details>' : '') +
    '<div class="small">Dari Daily sale › Reconcile (butang → Pending terima) atau tambah manual. Merah = lebih 3 minggu.</div></div>');
  const ulang = async p => { try { PD.d = await p; pdLukis(); } catch (e) { toast(e.message, true); } };
  akOn('[data-pf]', b => { PD.f = b.dataset.pf; pdLukis(); });
  $('pdSoB').onclick = () => { const n = $('pdSo').value; if (!n) return toast('Pilih siapa dulu (panel / syarikat)', true); pdStatement(n, d.belum.filter(x => x.dari === n), d.ini); };
  akOn('[data-tr]', b => ulang(api('pendingTerima', b.dataset.tr, '')));
  akOn('[data-bg]', b => { if (confirm('Buang rekod ni?')) ulang(api('pendingBuang', b.dataset.bg)); });
  $('pdT').onclick = () => ulang(api('pendingTambah', {dari: $('pdDari').value, jenis: $('pdJ').value, rm: $('pdRm').value, untuk: $('pdU').value, nota: $('pdN').value}));
}

// ---------- Laporan tahunan ----------
const TH = {th: '', d: null, cukai: 15};
AV.tahun = async () => { TH.d = await api('akTahun', TH.th); TH.th = TH.d.th; thLukis(); };
function thLukis() {
  const d = TH.d, A = d.bulan.filter(x => x.ada), jm = A.reduce((a, x) => a + x.masuk, 0), jk = A.reduce((a, x) => a + x.jumKeluar, 0), u = jm - jk;
  const kad = '<div class="ds-kad"><div class="kg"><small>MASUK ' + d.th + '</small><b>' + akRM(jm) + '</b><span>' + A.length + ' bulan ada data</span></div><div class="kr"><small>KELUAR ' + d.th + '</small><b>' + akRM(jk) + '</b></div><div class="k"><small>UNTUNG BERSIH</small><b>' + akRM(u) + '</b><span>sebelum cukai</span></div><div><small>ANGGARAN CUKAI ' + TH.cukai + '%</small><b>' + akRM(Math.max(0, u * TH.cukai / 100)) + '</b><span>' + d.cukai.map(c => '<a data-ck="' + c + '"' + (c === TH.cukai ? ' class="on"' : '') + '>' + c + '%</a>').join(' ') + '</span></div></div>';
  const rows = d.bulan.map((x, i) => x.ada ? '<div class="ds-g ds-th"><b>' + BLN3[i] + ' ' + d.th + '</b><span>' + (x.nJual + x.nRekod) + ' rekod</span><b class="r pos">' + akRM(x.masuk) + '</b><b class="r neg">' + akRM(x.jumKeluar) + '</b><b class="r ' + (x.untung >= 0 ? 'pos' : 'neg') + '">' + akRM(x.untung) + '</b><span class="akst ' + (x.st === 'Lepas' ? 'g' : 'y') + '">' + (x.st === 'Lepas' ? 'Bulan lepas' : 'Berjalan') + '</span><button class="btn sm dark" data-ek="' + i + '">📊 Excel bulan ni</button></div>'
    : '<div class="ds-g ds-th kl"><span>' + BLN3[i] + ' ' + d.th + '</span><span>—</span><span></span><span></span><span></span><span></span><span></span></div>').join('');
  page('<div class="view gj ds">' + akKp('Laporan tahunan · ' + d.th, 'Arkib setiap bulan: masuk, keluar, untung bersih. Jualan dari Daily sale, keluar dari Ledger.', '<div class="ds-tkh"><button class="btn sm" id="thP">‹</button><b>' + d.th + '</b><button class="btn sm" id="thN">›</button></div>') + kad +
    '<section class="card ds-s"><div class="row"><h2 style="flex:1">Arkib ' + d.th + '</h2><button class="btn sm dark" id="thX">📊 Pakej tahunan (Excel)</button></div><div class="ds-g ds-th ds-h"><span>Bulan</span><span>Rekod</span><span class="r">Masuk</span><span class="r">Keluar</span><span class="r">Untung bersih</span><span>Status</span><span></span></div>' + rows +
    '<div class="ds-g ds-th ds-j"><b>Jumlah</b><span></span><b class="r">' + akRM(jm) + '</b><b class="r">' + akRM(jk) + '</b><b class="r">' + akRM(u) + '</b><span></span><span></span></div>' + (d.ledger ? '' : '<div class="awas">Sheet Ledger belum disambung: duit keluar belum dikira.</div>') + '<div class="small">Anggaran sahaja. Akauntan muktamadkan. Bulan sebelum guna sistem kosong.</div></section></div>');
  $('thP').onclick = () => { TH.th = String(Number(d.th) - 1); AV.tahun(); }; $('thN').onclick = () => { TH.th = String(Number(d.th) + 1); AV.tahun(); };
  akOn('[data-ck]', b => { TH.cukai = Number(b.dataset.ck); thLukis(); });
  const baris = (L) => [['Bulan', 'Jualan', 'Masuk lain', 'Jumlah masuk'].concat(d.kat, ['Jumlah keluar', 'Untung bersih'])].concat(L.map(x => [x.b, x.jualan, x.masukLain, x.masuk].concat(d.kat.map(k => x.keluar[k] || 0), [x.jumKeluar, x.untung])));
  akOn('[data-ek]', b => { const x = d.bulan[Number(b.dataset.ek)]; akCsv('Laporan-' + x.b + '.csv', baris([x])); });
  $('thX').onclick = () => akCsv('Laporan-tahunan-' + d.th + '.csv', baris(d.bulan.filter(x => x.ada)));
}
function akCsv(nama, rows) {
  const s = v => { v = String(v === undefined || v === null ? '' : v); if (/^[=+@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(s).join(',')).join('\r\n')], {type: 'text/csv'})); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
}

// ---------- Analisa ----------
const AN2 = {th: '', d: null, mod: 'suku', met1: 'untung', mets: ['jualan', 'belanja', 'untung'], per: ['Q1', 'Q2'], gaya: 'sebelah'};
const AN_WR = ['#111', '#d4af37', '#0f766e', '#7c3aed'];
AV.analisa = async () => { AN2.d = await api('akTahun', AN2.th); AN2.th = AN2.d.th; anLukis(); };
function anLukis() {
  const d = AN2.d, A = AN2, suku = A.mod === 'suku', Q = {Q1: [0, 1, 2], Q2: [3, 4, 5], Q3: [6, 7, 8], Q4: [9, 10, 11]};
  const NM = {jualan: 'Jualan (revenue)', belanja: 'Expenses (semua)', untung: 'Untung bersih'}; d.kat.forEach(k => { NM['k:' + k] = 'Expenses › ' + k; });
  const KEY = ['jualan', 'belanja', 'untung'].concat(d.kat.map(k => 'k:' + k));
  if (KEY.indexOf(A.met1) < 0) A.met1 = 'untung'; A.mets = A.mets.filter(k => KEY.indexOf(k) >= 0); if (!A.mets.length) A.mets = ['jualan'];
  const val = (k, m) => { const x = d.bulan[m]; return k === 'jualan' ? x.masuk : k === 'belanja' ? x.jumKeluar : k === 'untung' ? x.untung : (x.keluar[k.slice(2)] || 0); };
  const S = suku ? A.per.map((q, i) => ({n: q + ' ' + d.th, c: AN_WR[i], v: Q[q].map(m => val(A.met1, m))})) : A.mets.map((k, i) => ({n: NM[k], c: AN_WR[i], v: BLN3.map((b, m) => val(k, m))}));
  const G = suku ? [0, 1, 2].map(j => ({n: 'Bulan ' + (j + 1), s: A.per.map(q => BLN3[Q[q][j]]).join(' · ')})) : BLN3.map(b => ({n: b, s: ''}));
  const mx = Math.max(1, ...S.map(x => Math.max(...x.v.map(Math.abs)))), k1 = n => Math.abs(n) >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(Math.round(n));
  const tot = S.map(x => x.v.reduce((a, b) => a + b, 0)), pct = (a, b) => b ? (a - b) / Math.abs(b) * 100 : 0, baik = (k, dz) => (k === 'jualan' || k === 'untung') ? dz >= 0 : dz <= 0;
  const chip = (on, n, at, c) => '<button class="ds-cp' + (on ? ' on' : '') + '"' + (on && c ? ' style="background:' + c + ';border-color:' + c + ';color:#fff"' : '') + ' ' + at + '>' + esc(n) + '</button>';
  const ctl = '<section class="card ds-s ds-ctl"><div><b>TEMPOH</b>' + chip(suku, 'Ikut suku (quarter)', 'data-mod="suku"') + chip(!suku, 'Ikut bulan', 'data-mod="bulan"') + '<span style="flex:1"></span>' + chip(A.gaya === 'sebelah', '▮▮ Sebelah-menyebelah', 'data-gy="sebelah"') + chip(A.gaya === 'tindih', '▮ Superimpose', 'data-gy="tindih"') + '<button class="btn sm" id="anP">‹</button><b>' + d.th + '</b><button class="btn sm" id="anN">›</button></div>' +
    (suku ? '<div><b>BANDING</b>' + ['Q1', 'Q2', 'Q3', 'Q4'].map(q => chip(A.per.indexOf(q) >= 0, q + ' · ' + BLN3[Q[q][0]] + '–' + BLN3[Q[q][2]], 'data-q="' + q + '"', AN_WR[A.per.indexOf(q)])).join('') + '<small>pilih 1–4 suku</small></div>' : '') +
    '<div><b>METRIK</b><span class="ds-cw">' + KEY.map(k => chip(suku ? A.met1 === k : A.mets.indexOf(k) >= 0, NM[k], 'data-mt="' + esc(k) + '"', suku ? '#111' : AN_WR[A.mets.indexOf(k)])).join('') + '</span></div></section>';
  const kad = '<div class="ds-kad">' + S.map((x, i) => { const dz = i && suku ? pct(tot[i], tot[0]) : 0, ban = i && suku; return '<div style="border-top:5px solid ' + x.c + '"><small>' + esc(x.n.toUpperCase()) + '</small><b>' + akRM(tot[i]) + '</b><span class="' + (ban ? (baik(A.met1, dz) ? 'pos' : 'neg') : '') + '">' + (ban ? (dz >= 0 ? '▲ ' : '▼ ') + Math.abs(dz).toFixed(1) + '% vs ' + esc(S[0].n) : suku ? 'jumlah 3 bulan' : 'jumlah 12 bulan') + '</span></div>'; }).join('') + '</div>';
  const graf = '<section class="card ds-s"><div class="row"><h2 style="flex:1">' + esc(suku ? NM[A.met1] + ' · ' + A.per.join(' vs ') : A.mets.map(k => NM[k]).join(' · ')) + '</h2>' + S.map(x => '<span class="ds-lg"><i style="background:' + x.c + '"></i>' + esc(x.n) + '</span>').join('') + '</div>' +
    '<div class="ds-ch">' + G.map((g, j) => '<div>' + S.map((x, i) => { const v = x.v[j]; return '<span style="height:' + Math.max(1, Math.round(Math.abs(v) / mx * 100)) + '%;background:' + (v < 0 ? '#dc2626' : x.c) + ';width:' + (suku ? 30 : 14) + 'px' + (A.gaya === 'tindih' && i ? ';margin-left:' + (suku ? -22 : -10) + 'px;opacity:.55' : '') + '"><em>' + k1(v) + '</em></span>'; }).join('') + '</div>').join('') + '</div>' +
    '<div class="ds-cx">' + G.map(g => '<div><b>' + g.n + '</b><small>' + g.s + '</small></div>').join('') + '</div></section>';
  let tbl;
  if (suku) { const RK = ['jualan'].concat(d.kat.map(k => 'k:' + k), ['belanja', 'untung']), cols = '1.6fr ' + A.per.map(() => '130px').join(' ') + (A.per.length > 1 ? ' 120px' : '');
    tbl = '<div class="ds-g ds-h" style="grid-template-columns:' + cols + '"><span>Perkara</span>' + A.per.map(q => '<span class="r">' + q + '</span>').join('') + (A.per.length > 1 ? '<span class="r">Beza ' + A.per[A.per.length - 1] + ' vs ' + A.per[0] + '</span>' : '') + '</div>' +
      RK.map(k => { const vs = A.per.map(q => Q[q].reduce((a, m) => a + val(k, m), 0)), dz = pct(vs[vs.length - 1], vs[0]), tb = !/^k:/.test(k);
        return '<div class="ds-g ds-tr' + (k === A.met1 ? ' on' : '') + '" data-mt="' + esc(k) + '" style="grid-template-columns:' + cols + '"><span' + (tb ? ' style="font-weight:900"' : ' style="padding-left:14px"') + '>' + esc(tb ? NM[k] : k.slice(2)) + '</span>' + vs.map(v => '<span class="r' + (v < 0 ? ' neg' : '') + '">' + akRM(v) + '</span>').join('') + (A.per.length > 1 ? '<b class="r ' + (Math.abs(dz) < 0.05 ? '' : baik(k, dz) ? 'pos' : 'neg') + '">' + (dz >= 0 ? '▲ ' : '▼ ') + Math.abs(dz).toFixed(1) + '%</b>' : '') + '</div>'; }).join('');
  } else { const cols = '90px ' + A.mets.map(() => '1fr').join(' '); tbl = '<div class="ds-g ds-h" style="grid-template-columns:' + cols + '"><span>Bulan</span>' + A.mets.map(k => '<span class="r">' + esc(NM[k]) + '</span>').join('') + '</div>' + BLN3.map((b, m) => '<div class="ds-g" style="grid-template-columns:' + cols + '"><b>' + b + '</b>' + A.mets.map(k => '<span class="r' + (val(k, m) < 0 ? ' neg' : '') + '">' + akRM(val(k, m)) + '</span>').join('') + '</div>').join(''); }
  page('<div class="view gj ds">' + akKp('Analisa', 'Pilih metrik, pilih tempoh, banding. Angka dari Daily sale dan Ledger.') + ctl + kad + graf + '<section class="card ds-s"><h2>Pecahan <small class="muted">hijau = baik, merah = perlu tengok</small></h2>' + tbl + '</section></div>');
  akOn('[data-mod]', b => { A.mod = b.dataset.mod; anLukis(); }); akOn('[data-gy]', b => { A.gaya = b.dataset.gy; anLukis(); });
  akOn('[data-q]', b => { const q = b.dataset.q, i = A.per.indexOf(q); if (i >= 0) { if (A.per.length > 1) A.per.splice(i, 1); } else A.per = A.per.concat([q]).sort(); anLukis(); });
  akOn('[data-mt]', b => { const k = b.dataset.mt; if (suku) A.met1 = k; else { const i = A.mets.indexOf(k); if (i >= 0) { if (A.mets.length > 1) A.mets.splice(i, 1); } else if (A.mets.length >= 4) return toast('Maksimum 4 metrik'); else A.mets.push(k); } anLukis(); });
  $('anP').onclick = () => { A.th = String(Number(d.th) - 1); AV.analisa(); }; $('anN').onclick = () => { A.th = String(Number(d.th) + 1); AV.analisa(); };
}

/** V143: Statement of outstanding untuk satu pihak (panel / syarikat). Buka tetingkap cetak → Save as PDF → hantar. */
function pdStatement(n, L, ini) {
  const tk = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '', jum = L.reduce((a, x) => a + x.rm, 0);
  const umur = [['0–30 hari', x => x.h <= 30], ['31–60 hari', x => x.h > 30 && x.h <= 60], ['61–90 hari', x => x.h > 60 && x.h <= 90], ['Lebih 90 hari', x => x.h > 90]];
  const h = '<html><head><meta charset="utf-8"><title>Statement of outstanding · ' + esc(n) + '</title><style>body{font-family:Arial,sans-serif;font-size:11pt;margin:36px 44px;color:#111}h1{font-size:16pt;margin:0}.kp{border-bottom:2px solid #b8932f;padding-bottom:8px;margin-bottom:16px}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#f3f3f3}.r{text-align:right}.tot td{font-weight:bold;background:#fafafa}small{color:#555}</style></head><body>' +
    '<div class="kp"><h1>Klinik Pergigian PROSmile Kuantan</h1><small>STATEMENT OF OUTSTANDING</small></div>' +
    '<p><b>Kepada:</b> ' + esc(n) + '<br><b>Tarikh:</b> ' + tk(ini) + '</p>' +
    '<table><tr><th>Tarikh</th><th>Butiran</th><th>Nota</th><th class="r">Hari</th><th class="r">Jumlah (RM)</th></tr>' + L.slice().sort((a, b) => a.d.localeCompare(b.d)).map(x => '<tr><td>' + tk(x.d) + '</td><td>' + esc(x.untuk || x.jenis) + '</td><td>' + esc(x.nota || '') + '</td><td class="r">' + x.h + '</td><td class="r">' + x.rm.toFixed(2) + '</td></tr>').join('') +
    '<tr class="tot"><td colspan="4">Jumlah tertunggak</td><td class="r">' + jum.toFixed(2) + '</td></tr></table>' +
    '<table><tr>' + umur.map(u => '<th>' + u[0] + '</th>').join('') + '</tr><tr>' + umur.map(u => '<td class="r">' + L.filter(u[1]).reduce((a, x) => a + x.rm, 0).toFixed(2) + '</td>').join('') + '</tr></table>' +
    '<p style="margin-top:22px">Mohon jelaskan baki di atas. Sila abaikan jika bayaran telah dibuat.</p><p style="margin-top:30px">Terima kasih.</p><script>setTimeout(()=>print(),300)<\/script></body></html>';
  const w = window.open('', '_blank'); if (!w) return toast('Benarkan pop-up untuk cetak statement', true); w.document.write(h); w.document.close();
}
