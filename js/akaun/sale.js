// Admin › Daily sale (laptop · owner & Ruby). Ikut mockup Admin 28 Dis.
// 1 Upload (Service Sales + Payment Detailed + bank statement) → 2 Reconcile ikut cara bayar → 3 Kiraan Dr → Publish ke Dr (48 jam).
// IC & telefon pesakit dibuang dalam browser (akBacaFail). Statement: nombor akaun ditutup (tutupNo) sebelum dihantar.
const SL = {t: '', d: null, tab: 'kerja', fail: {}, failNama: {}, modal: null, buka: {}};
const SL_WARNA = ['#0f766e', '#7c3aed', '#c2410c', '#1d4ed8', '#a16207', '#be185d'];
const SL_KUMP = {'Cash': /CASH ?DEP|CDM|DEPOSIT MESIN|CASH/i, 'Kad debit': /DEBIT|MEPS|MYDEBIT/i, 'Kad kredit': /MERCHANT|CARD|VISA|MASTER|SETTLE|CC /i, 'QR / DuitNow': /DUITNOW|QR|INSTANT|IBG|FPX|TRANSFER|TRF/i};
AV.sale = async () => { SL.d = await api('saleHari', SL.t); SL.t = SL.d.t; slLukis(); };

const SL_JW = {approved: ['✓ Approved', 'ok'], publish: ['Menunggu Dr', 'on'], upload: ['Belum publish', 'on'], tutup: ['Tutup', 'kl'], belum: ['Belum upload', 'r'], akan: ['', ''], pra: ['', '']};
const slJalur = d => '<div class="ds-jl">' + (d.jalur || []).map(x => '<button data-jt="' + x.t + '" class="' + (SL_JW[x.st] || ['', ''])[1] + (x.t === d.t ? ' sel' : '') + '"><b>' + akHari(x.t) + '</b><small>' + (x.t === d.ini ? 'Hari ni' : (SL_JW[x.st] || [''])[0] || '—') + '</small></button>').join('') + '<a class="btn sm ghost" href="#kalendar">📅 Kalendar</a></div>';
// V142: paparan minggu Isnin–Ahad + timeline stage + Tutup minggu (macam roster)
const SL_ST = [['belum', '🔴', 'Belum upload', 'Upload 3 fail (Service Sales, Payment Detailed, statement)'], ['upload', '🟡', 'Belum publish', 'Reconcile, semak deduction, kemudian Publish ke Dr'], ['publish', '🔵', 'Tunggu approve', 'Tunggu Dr approve (auto approve lepas 48 jam)'], ['approved', '🟢', 'Selesai', '']];
const slMinggu = d => {
  const m = d.minggu; if (!m) return slJalur(d);
  const st = x => x.st === 'tutup' ? ['tutup', '⚪', 'Klinik tutup'] : x.st === 'akan' || x.st === 'pra' ? ['akan', '', x.t === d.ini ? 'Hari ni' : '—'] : SL_ST.find(s => s[0] === x.st) || ['belum', '🔴', 'Belum upload'];
  const kira = {}; m.hari.forEach(x => { const k = st(x)[0]; kira[k] = (kira[k] || 0) + 1; });
  const next = m.hari.find(x => ['belum', 'upload', 'publish'].indexOf(x.st) >= 0), ns = next && SL_ST.find(s => s[0] === next.st);
  const tl = SL_ST.map((s, i) => '<div class="sm-st' + (kira[s[0]] ? ' on' : '') + '"><span class="sm-n">' + (kira[s[0]] || 0) + '</span><b>' + s[1] + ' ' + s[2] + '</b><small>' + (s[3] || 'Dr dah approve semua') + '</small></div><i class="sm-ar">›</i>').join('') +
    '<div class="sm-st sm-end' + (m.tutup ? ' on' : '') + '"><span class="sm-n">' + (m.tutup ? '🔒' : m.boleh ? '✓' : '—') + '</span><b>🔒 Tutup minggu</b><small>' + (m.tutup ? 'Ditutup' + (m.oleh ? ' oleh ' + esc(m.oleh.split('@')[0]) : '') : m.boleh ? 'Semua dah settle, boleh tutup' : 'Bila 7 hari 🟢 / ⚪') + '</small></div>';
  return '<div class="sm-w"><div class="sm-hd"><button class="btn sm" data-wk="-7">‹ Minggu lepas</button><b>Minggu ' + slHari(m.isnin) + ' – ' + slHari(slTkh(m.isnin, 6)) + (m.tutup ? ' · 🔒 Ditutup' : '') + '</b><button class="btn sm" data-wk="7"' + (slTkh(m.isnin, 7) > d.ini ? ' disabled' : '') + '>Minggu depan ›</button><a class="btn sm ghost" href="#kalendar">📅 Kalendar</a></div>' +
    '<div class="ds-jl">' + m.hari.map(x => { const s = st(x); return '<button data-jt="' + x.t + '" class="sm-' + s[0] + (x.t === d.t ? ' sel' : '') + '"><b>' + akHari(x.t) + '</b><small>' + (s[1] ? s[1] + ' ' : '') + s[2] + '</small></button>'; }).join('') + '</div>' +
    '<div class="sm-tl">' + tl + '</div>' +
    '<div class="sm-nx">' + (m.tutup ? '🔒 Minggu ni dah ditutup. Semua hari terkunci.' + (d.owner ? ' <a id="smBuka">Buka semula (owner)</a>' : '') : next ? '<b>Seterusnya:</b> ' + slHari(next.t) + ' · ' + ns[3] + (next.t !== d.t ? ' <a data-jt="' + next.t + '">Buka hari ni ›</a>' : '') : m.boleh ? '<b>Semua hari dah settle.</b> <button class="btn sm gold" id="smTutup">🔒 Tutup minggu</button>' : 'Minggu ni belum habis.') + '</div></div>';
};
const slHari = t => akHari(t) + '/' + t.slice(2, 4);
const slTkh = (t, n) => new Date(Date.parse(t + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
/** Baris statement Masuk → kumpulan cara bayar (Ruby boleh tukar; disimpan dalam Remark '#id'). */
function slPadan(d) {
  const P = {}; d.stmt.forEach(s => { const k = d.remark['#' + s.id]; if (k !== undefined) { P[s.id] = k; return; } if (s.arah !== 'Masuk') { P[s.id] = ''; return; }
    const m = d.mods.find(x => x.m !== 'Panel / lain' && SL_KUMP[x.m] && SL_KUMP[x.m].test(s.t)); P[s.id] = m ? m.m : ''; });
  return P;
}
function slLukis() {
  const d = SL.d, P = slPadan(d), jual = d.drs.length > 0, jt = (d.jalur || []).find(x => x.t === d.t) || {}, tutup = d.status === 'Tutup' || jt.st === 'tutup', depan = d.t >= d.ini, f = SL.fail;
  const pub = d.drs.filter(x => x.status !== 'Calculating').length, nTunggu = d.pub.filter(x => x.status === 'Hantar' || x.status === 'Dispute').length;
  // Reconcile
  const R = d.mods.map(m => { const fee = m.fee, patut = Math.round((m.rm - fee) * 100) / 100, bank = Math.round(d.stmt.filter(s => P[s.id] === m.m).reduce((a, s) => a + s.rm, 0) * 100) / 100, beza = Math.round((bank - patut) * 100) / 100, rk = d.remark[m.m] || '', pd = d.pending[m.m];
    return {m: m, fee: fee, patut: patut, bank: bank, beza: beza, rk: rk, pd: pd, ok: Math.abs(beza) < 0.005 || !!rk || !!pd}; });
  const siapR = R.length && R.every(x => x.ok);
  const lk = [['Upload', (f.bayar || jual ? 1 : 0) + (f.servis || jual ? 1 : 0) + (d.stmt.length ? 1 : 0) + '/3 fail', jual && d.stmt.length > 0], ['Reconcile', jual ? (siapR ? 'tally' : 'ada beza') : '—', jual && siapR], ['Kiraan Dr', pub + '/' + d.drs.length + ' dipublish', jual && pub === d.drs.length], ['Ledger', d.drs.filter(x => /Approved|Closed/.test(x.status)).length + '/' + d.drs.length + ' approved', jual && d.drs.every(x => /Approved|Closed/.test(x.status))]];
  const cur = tutup ? -1 : lk.findIndex(x => !x[2]);
  const langkah = '<div class="ds-lk">' + lk.map((l, i) => '<div class="' + (i === cur ? 'on' : '') + '"><span class="' + (l[2] ? 'ok' : '') + '">' + (l[2] ? '✓' : i + 1) + '</span><b>' + l[0] + '</b><small>' + l[1] + '</small></div>').join('') + '</div>';
  const kepala = '<div class="ds-kp"><div><h1 class="h1">Daily sale</h1><div class="sb">Kerja sehari selepas: jualan semalam disemak dengan bank statement hari ni.</div></div><div class="ds-tkh"><button class="btn sm" id="slP">‹</button><b>' + slHari(d.t) + '</b><button class="btn sm" id="slN"' + (d.t >= slTkh(d.ini, 31) ? ' disabled' : '') + '>›</button></div></div>' + slMinggu(d) +
    '<div class="pills"><button class="pill dk' + (SL.tab === 'kerja' ? ' on' : '') + '" data-tab="kerja">Kira & semak</button><button class="pill dk' + (SL.tab === 'pub' ? ' on' : '') + '" data-tab="pub">Published · ' + nTunggu + ' belum approve</button></div>';
  if (SL.tab === 'pub') return slPub(kepala);
  // 1 Upload
  const kad = (id, ikon, n, ds, ada, hasil, acc, multi) => '<label class="ds-up' + (ada ? ' ada' : '') + '"><div class="row"><b>' + ikon + ' ' + n + '</b><span class="akst ' + (ada ? 'g' : '') + '">' + (ada ? 'Uploaded' : 'Belum') + '</span></div><small>' + ds + '</small>' + (hasil ? '<div class="ds-hs">✓ ' + hasil + '</div>' : '') + '<span class="btn ' + (ada ? 'ghost' : 'gold') + ' sm">' + (ada ? 'Tukar fail' : '📤 Pilih fail') + '</span><input type="file" id="' + id + '" accept="' + acc + '"' + (multi ? ' multiple' : '') + ' hidden></label>';
  const nPes = d.drs.reduce((a, x) => a + x.P.length, 0);
  const U = '<section class="card ds-s"><div class="row"><h2 style="flex:1">1 · Upload 3 fail untuk ' + slHari(d.t) + '</h2>' + (jual ? '' : '<button class="btn sm ghost" id="slTt">' + (tutup ? '↩ Ada jualan' : 'Tandakan: tiada jualan / tutup') + '</button>') + (jual && PS.win() === 'owner' ? '<button class="btn sm ghost" id="slRs" style="color:#b42318">🗑 Reset hari ni</button>' : '') + '</div>' +
    (tutup ? '<div class="ds-tutup"><b>Tiada jualan ' + slHari(d.t) + '</b> · klinik tutup. Tak perlu upload.</div>' : depan ? '<div class="ds-tutup">' + slHari(d.t) + ' belum sampai. Upload dibuat esok selepas tarikh ni. Kalau klinik tutup hari ni, tekan <b>Tandakan: tiada jualan / tutup</b>.</div>' :
    '<div class="small">CSV dibaca dalam browser. IC dan telefon pesakit dibuang sebelum dihantar. Pilih 2 fail Kumodent sekali gus.</div><div class="ds-ups">' +
    kad('slS', '🧾', 'Service Sales (Kumodent)', 'Servis & produk ikut Salesperson.', f.servis || jual, f.servis ? Object.keys(f.servis).length + ' SO dibaca' : jual ? nPes + ' pesakit · ' + d.drs.length + ' Dr' : '', '.csv,text/csv', true) +
    kad('slB', '💳', 'Payment Detailed (Kumodent)', 'Duit masuk ikut cara bayar.', f.bayar || jual, f.bayar ? f.bayar.length + ' bayaran dibaca' : jual ? d.mods.reduce((a, m) => a + m.n, 0) + ' bayaran' : '', '.csv,text/csv', true) +
    kad('slT', '🏦', 'Bank statement ' + slHari(slTkh(d.t, 1)), 'Statement Maybank (CSV atau PDF). Hari sale + esoknya.', d.stmt.length > 0, d.stmt.length ? d.stmt.length + ' transaksi' : '', '.csv,.pdf,text/csv,application/pdf') + '</div>' +
    (f.bayar ? '<div class="row" style="justify-content:flex-end"><button class="btn gold" id="slK">' + (jual ? '↻ Kira semula' : 'Kira & reconcile') + '</button></div>' : '')) + '</section>';
  if (!jual) return page('<div class="view gj ds">' + kepala + langkah + U + '</div>' + (SL.modal ? slModal() : '')), slPasang(P);
  // 2 Reconcile
  const RC = '<section class="card ds-s"><h2>2 · Reconcile dengan bank statement</h2><div class="small">Beza mesti 0, ada remark, atau dihantar ke Pending terima (cash bank-in esok, panel belum bayar).</div>' +
    '<div class="ds-g ds-rc ds-h"><span>Cara bayar</span><span class="r">Sales</span><span class="r">Fee jangkaan</span><span class="r">Patut masuk</span><span class="r">Dalam statement</span><span class="r">Beza</span><span>Remark / tindakan</span><span>Status</span></div>' +
    R.map(x => '<div class="ds-g ds-rc"><b>' + esc(x.m.m) + '<small>' + esc(x.m.mode.join(', ')) + ' · ' + x.m.n + '</small></b><span class="r">' + akRM(x.m.rm) + '</span><span class="r neg">' + (x.fee ? '− ' + akRM(x.fee) : '—') + '</span><span class="r">' + akRM(x.patut) + '</span><span class="r">' + akRM(x.bank) + '</span><b class="r ' + (Math.abs(x.beza) < 0.005 ? '' : 'neg') + '">' + x.beza.toFixed(2) + '</b>' +
      '<span class="ds-rk"><input class="in" data-rk="' + esc(x.m.m) + '" value="' + esc(x.rk) + '" placeholder="Remark (cth: fee rounding)">' + (x.pd ? '<button class="btn sm ok" data-pdb="' + esc(x.m.m) + '">✓ Pending ' + akRM(x.pd) + '</button>' : Math.abs(x.beza) >= 0.005 && x.beza < 0 ? '<button class="btn sm dark" data-pd="' + esc(x.m.m) + '" data-rm="' + (-x.beza) + '">→ Pending terima</button>' : '') + '</span>' +
      '<span>' + (x.ok ? '<span class="akst g">✓ OK</span>' : '<span class="akst r">Perlu tindakan</span>') + '</span></div>').join('') +
    '<div class="ds-g ds-rc ds-j"><b>Jumlah</b><b class="r">' + akRM(R.reduce((a, x) => a + x.m.rm, 0)) + '</b><b class="r">− ' + akRM(R.reduce((a, x) => a + x.fee, 0)) + '</b><b class="r">' + akRM(R.reduce((a, x) => a + x.patut, 0)) + '</b><b class="r">' + akRM(R.reduce((a, x) => a + x.bank, 0)) + '</b><b class="r">' + R.reduce((a, x) => a + x.beza, 0).toFixed(2) + '</b><span>' + (siapR ? '✓ Semua tally atau ada remark' : 'Isi remark untuk beza yang tinggal') + '</span><span></span></div>' +
    (d.stmt.length ? '<details class="ds-st"><summary>Baris statement (' + d.stmt.length + ') · tukar padanan kalau salah</summary>' + d.stmt.map(s => '<div class="ds-g ds-sb"><span>' + akHari(s.d) + '</span><span>' + esc(s.t) + '</span><b class="r ' + (s.arah === 'Masuk' ? 'pos' : 'neg') + '">' + (s.arah === 'Masuk' ? '+ ' : '− ') + akRM(s.rm) + '</b><select class="in" data-sp="' + esc(s.id) + '"><option value="">Bukan jualan (2b)</option>' + d.mods.filter(m => m.m !== 'Panel / lain').map(m => '<option' + (P[s.id] === m.m ? ' selected' : '') + '>' + esc(m.m) + '</option>').join('') + '</select></div>').join('') + '</details>' : '<div class="awas">Statement belum di-upload. Kolum "Dalam statement" masih 0.</div>') + '</section>';
  const lain = d.stmt.filter(s => !P[s.id]);
  const B2 = lain.length ? '<section class="card ds-s"><h2>2b · Transaksi bank lain (tiada dalam Kumodent)</h2><div class="small">Rental, gaji, Shopee, supplier… Pilih kategori dan Send to ledger akan masuk dengan modul Expenses (langkah seterusnya). Sekarang senarai untuk semakan.</div>' +
    lain.map(s => '<div class="ds-g ds-sb"><span class="akst ' + (s.arah === 'Masuk' ? 'g' : 'r') + '">' + s.arah + '</span><span>' + esc(s.t) + '</span><b class="r">' + (s.arah === 'Masuk' ? '+ ' : '− ') + akRM(s.rm) + '</b><span class="small">' + akHari(s.d) + '</span></div>').join('') + '</section>' : '';
  // 3 Kiraan Dr
  const DR = '<section class="card ds-s"><div class="row"><h2 style="flex:1">3 · Kiraan gaji ikut Dr</h2>' + (d.drs.some(x => x.status === 'Calculating' && !x.asing) ? '<button class="btn gold" id="slPubAll">Publish semua ke Dr</button>' : '') + '</div>' + d.drs.map((x, i) => slDr(x, (d.warna || {})[x.dr] || SL_WARNA[i % SL_WARNA.length])).join('') + '</section>';
  page('<div class="view gj ds">' + kepala + langkah + U + RC + B2 + DR + '</div>' + (SL.modal ? slModal() : '')); slPasang(P);
}
function slDr(x, w) {
  const byr = p => -p.tolak.filter(z => z[2] === 'bayar').reduce((a, z) => a + z[1], 0), ubah = (x.status === 'Calculating' || x.status === 'Dispute') && !x.asing, K = x.K;
  const tl = z => z[2] === 'lab' ? (ubah ? '<a class="ds-lab" data-lab="' + esc(String(z[0]).replace('🧪 Lab belum diisi: ', '')) + '" data-cd="' + esc(z[3] || '') + '" data-dr="' + esc(x.dr) + '">🧪 Isi lab</a>' : '<span class="neg">🧪 lab belum diisi</span>') : '<span class="' + (z[1] > 0 ? 'pos' : 'neg') + '">' + esc(z[0]) + ' ' + (z[1] > 0 ? '+' : '−') + Math.abs(z[1]).toFixed(2) + (z[2] === 'manual' && ubah ? ' <a data-tb="' + esc(z[3]) + '" data-tx="' + esc(z[0]) + '" data-dr="' + esc(x.dr) + '" title="Buang">✕</a>' : '') + '</span>';
  const rows = x.P.map(p => {
    const I = p.its && p.its.length ? p.its : [{n: p.it || '—', rm: p.rm}], lain = p.tolak.filter(z => z[2] !== 'bayar' && (z[4] === undefined || z[4] === null)), n = Math.max(I.length, 1);
    const sv = I.map(i => '<div class="ds-ln"><span>' + esc(i.n) + '</span><small>' + akRM(i.rm) + '</small></div>').join('');
    // V140: deduction dipecah 3 column sendiri: Lab | Procedure | Product (satu row ikut satu servis)
    const kol3 = z => z[2] === 'lab' || /^Lab/i.test(z[0]) ? 0 : /^(Produk|Product)/i.test(z[0]) ? 2 : 1;
    const sel3 = L => '<div class="ds-d3">' + [0, 1, 2].map(k => { const Z = L.filter(z => kol3(z) === k); return '<div>' + (Z.length ? Z.map(z => tl([String(z[0]).replace(/^Material: /, '')].concat(z.slice(1)))).join(' ') : '<span class="muted">—</span>') + '</div>'; }).join('') + '</div>';
    const dd = I.map((i, ix) => sel3(p.tolak.filter(z => z[4] === ix))).join('') + (lain.length ? sel3(lain) : '') +
      (ubah ? (SL.buka[x.dr + '|' + p.so] ? '<div class="ds-fm" data-so="' + esc(p.so) + '" data-dr="' + esc(x.dr) + '"><select class="in" data-j>' + SL.d.jenis.map(j => '<option' + (SL.lab && SL.lab.so === p.so && j === 'Lab BDL' ? ' selected' : '') + '>' + esc(j) + '</option>').join('') + '</select><input class="in" data-p placeholder="perkara" value="' + esc(SL.lab && SL.lab.so === p.so ? SL.lab.p : '') + '"><input class="in" data-rm placeholder="RM" inputmode="decimal" value="' + esc(SL.lab && SL.lab.so === p.so ? SL.lab.rm : '') + '"><button class="btn sm gold" data-tambah>Tambah</button></div>' : '<a class="ds-tm" data-tm="' + esc(p.so) + '" data-dr="' + esc(x.dr) + '">+ deduction</a>') : '');
    return '<div class="ds-g ds-dr' + (x.dispute.indexOf(p.so) >= 0 ? ' dis' : '') + '"><b>' + esc(p.n) + '</b><div>' + sv + '</div><b class="r">' + akRM(p.rm) + '</b><span>' + esc(p.m) + '</span><span class="r neg">' + (byr(p) ? '− ' + akRM(byr(p)) : '—') + '</span><span class="r">' + akRM(p.rm - byr(p)) + '</span><div class="ds-td">' + dd + '</div><b class="r">' + akRM(p.nett) + '</b></div>';
  }).join('');
  const st = {Calculating: ['Belum publish', 'y'], Hantar: ['Menunggu Dr', 'y'], Approved: ['Approved', 'g'], Dispute: ['Dispute', 'r'], Closed: ['Closed', 'g']}[x.status] || [x.status, ''];
  const sesi = x.status === 'Calculating' && !x.asing ? '<span class="ds-ss">' + ['pagi', 'malam'].map(z => '<button data-ses="' + z + '" data-dr="' + esc(x.dr) + '"' + (K.sesi === z ? ' class="on"' : '') + '>' + (z === 'pagi' ? 'Sesi pagi' : 'Sesi malam') + '</button>').join('') + '</span>' : '<span class="ds-ss1">Sesi ' + esc(K.sesi || 'pagi') + '</span>';
  const tier = K.flat ? '<span class="ds-tr2 on">Rate tetap ' + K.rate + '%</span>' : (K.tier || []).map(t => '<span class="ds-tr2' + (K.rate === Number(t[1]) ? ' on' : '') + '">≥ RM' + Number(t[0]).toLocaleString() + ' → ' + t[1] + '%</span>').join('') + (K.rate ? '' : '<span class="ds-tr2 on">Bawah tier → basic</span>');
  return '<div class="ds-box" style="border-color:' + w + '"><div class="ds-bh" style="background:' + w + '"><b>' + esc(x.nama) + '</b><span>' + x.P.length + ' pesakit</span><span class="akst ' + st[1] + '">' + st[0] + '</span>' + sesi + '<span style="flex:1"></span>' +
    (x.asing ? '<a class="btn sm" href="#setting">⚠ Pilih akaun di Setting</a>' : x.status === 'Calculating' ? '<button class="btn sm gold" data-pub="' + esc(x.dr) + '">Publish</button>' : '') + '</div>' +
    (x.asing ? '<div class="awas">Salesperson "' + esc(x.nama) + '" belum dipadankan dengan akaun Dr. Owner padankan di Setting › Padankan Dr, kemudian Kira semula.</div>' : '') +
    '<div class="ds-g ds-dr ds-h"><span>Pesakit</span><span>Servis</span><span class="r">Sales</span><span>Cara bayar</span><span class="r">Deduction<br>(Cara Bayar)</span><span class="r">Net payment</span><div class="ds-d3 ds-d3h"><span>Lab</span><span>Procedure</span><span>Product</span></div><span class="r">Net sales</span></div>' + rows +
    '<div class="ds-g ds-dr ds-j"><b>Jumlah</b><span></span><b class="r">' + akRM(K.sale) + '</b><span></span><b class="r">− ' + akRM(-K.caj) + '</b><b class="r">' + akRM(K.nettPay) + '</b><b class="neg">' + akRM(K.tolak + K.tambah) + '</b><b class="r">' + akRM(K.ns) + '</b></div>' +
    '<div class="ds-earn"><div class="ds-tiers">' + tier + '</div><div><small>Commission ' + K.rate + '%</small><b' + (K.kom >= K.basic && K.kom ? ' class="on"' : '') + '>' + akRM(K.kom) + '</b></div><div><small>Basic ' + K.jam + ' jam × ' + (K.basicRm || 0) + '</small><b' + (K.basic > K.kom ? ' class="on"' : '') + '>' + akRM(K.basic) + '</b>' + (x.status === 'Calculating' && !x.asing ? '<span class="ds-jam"><input class="in" data-jam="' + esc(x.dr) + '" value="' + K.jam + '" inputmode="decimal"><button class="btn sm" data-jams="' + esc(x.dr) + '">Simpan jam</button></span>' : '') + '</div><div class="g"><small>Earning (mana lebih tinggi)</small><b>' + akRM(K.earn) + '</b></div>' +
    (x.status === 'Dispute' ? '<div class="awas">Dispute: ' + esc(x.sebab) + '. Betulkan deduction, kemudian owner putuskan di Gaji Dr.</div>' : x.hantar ? '<div class="small">Dipublish ' + esc(x.hantar) + '. Auto Approved lepas 48 jam.</div>' : '') + '</div></div>';
}
function slPub(kepala) {
  const d = SL.d, st = {Hantar: ['Dr approve', 1], Dispute: ['Dispute', 1], Approved: ['Ledger', 2], Closed: ['Ledger', 2]};
  const L = d.pub.map(x => { const s = st[x.status] || ['', 0], dis = x.status === 'Dispute';
    const flow = ['Publish', 'Dr approve', 'Ledger'].map((n, i) => '<span class="ds-fl ' + (i < s[1] ? 'ok' : i === s[1] ? (dis ? 'r' : 'on') : '') + '">' + (i < s[1] ? '✓ ' : i === s[1] ? '● ' : '○ ') + (i === 1 && dis ? 'Dispute' : n) + '</span>').join('<i>›</i>');
    return '<div class="ds-g ds-pb"><b>' + akHari(x.t) + '</b><span>' + esc(x.nama) + '</span><b class="r">' + akRM(x.earn) + '</b><span>' + flow + '</span><small>' + (x.hantar ? 'dipublish ' + esc(x.hantar) : '') + (dis ? ' · ' + esc(x.sebab) : '') + '</small></div>'; }).join('');
  page('<div class="view gj ds">' + kepala + '<section class="card ds-s"><h2>Published · 14 hari lepas</h2><div class="small">Dr dapat notifikasi masa publish. Tak jawab dalam 48 jam = auto Approved. Dispute diputuskan owner di Gaji Dr.</div>' + (L || '<div class="empty">Belum ada yang dipublish.</div>') + '</section></div>');
  akOn('[data-tab]', b => { SL.tab = b.dataset.tab; slLukis(); });
}
function slModal() {
  const m = SL.modal, n = m.sp.filter(x => x.on).length;
  return '<div class="ktk" id="slM"><div class="ktk-i" role="dialog" aria-modal="true"><h2>Betul ke ' + n + ' Dr bekerja pada ' + m.hari.map(slHari).join(', ') + '?</h2><div class="small">Ikut Salesperson dalam CSV. Buang tick kalau nama tu bukan Dr (contoh tersalah key).</div>' +
    m.sp.map((x, i) => '<label class="ckk ds-ck"><input type="checkbox" data-mi="' + i + '"' + (x.on ? ' checked' : '') + '><span><b>' + esc(x.n) + '</b> · ' + x.c + ' pesakit</span></label>').join('') +
    '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn ghost" id="slMx">Batal</button><button class="btn gold" id="slMy"' + (n ? '' : ' disabled') + '>Ya, ' + n + ' Dr · teruskan</button></div></div></div>';
}
function slPasang(P) {
  const tutupKini = SL.d.status === 'Tutup'; const d = SL.d, ulang = async p => { try { SL.d = await p; slLukis(); } catch (e) { toast(e.message, true); } };
  akOn('[data-tab]', b => { SL.tab = b.dataset.tab; slLukis(); });
  akOn('[data-jt]', b => { SL.t = b.dataset.jt; SL.fail = {}; AV.sale(); });
  akOn('[data-wk]', b => { SL.t = slTkh(d.minggu ? d.minggu.isnin : d.t, Number(b.dataset.wk)); if (SL.t > d.ini) SL.t = d.ini; SL.fail = {}; AV.sale(); });
  if ($('smTutup')) $('smTutup').onclick = async () => { if (!confirm('Tutup minggu ' + slHari(d.minggu.isnin) + '?\n\nSemua hari dalam minggu ni akan terkunci (tak boleh upload, ubah deduction atau reset). Owner boleh buka semula.')) return; try { await api('saleTutupMinggu', d.t); toast('🔒 Minggu ditutup'); AV.sale(); } catch (e) { toast(e.message, true); } };
  if ($('smBuka')) $('smBuka').onclick = async () => { if (!confirm('Buka semula minggu ni?')) return; try { await api('saleBukaMinggu', d.t); toast('Minggu dibuka semula'); AV.sale(); } catch (e) { toast(e.message, true); } };
  $('slP').onclick = () => { SL.t = slTkh(d.t, -1); SL.fail = {}; AV.sale(); }; $('slN').onclick = () => { SL.t = slTkh(d.t, 1); SL.fail = {}; AV.sale(); };
  if ($('slTt')) $('slTt').onclick = () => ulang(api('saleTutup', d.t, !tutupKini));
  if ($('slRs')) $('slRs').onclick = async () => { if (!confirm('Reset ' + slHari(d.t) + '?\n\nSemua jualan CSV, deduction, status semakan Dr, reconcile dan pending dari hari ni akan dibuang. Lepas tu boleh upload semula.\n\nGuna untuk latihan atau tersilap upload sahaja.')) return; const r = await api('saleReset', d.t); toast('Hari ni direset · ' + r.n + ' baris dibuang'); AV.sale(); };
  const kum = async e => { try { for (const fl of e.target.files) { const r = akBacaFail(await fl.text()); SL.fail[r.jenis] = r.baris; } if (!SL.fail.bayar) toast('Pilih Payment Detailed juga'); } catch (er) { toast(er.message, true); } slLukis(); };
  if ($('slS')) $('slS').onchange = kum; if ($('slB')) $('slB').onchange = kum;
  if ($('slT')) $('slT').onchange = async e => { const fl = e.target.files[0]; if (!fl) return; try { const rows = /\.pdf$/i.test(fl.name) || fl.type === 'application/pdf' ? bacaStatement(await pdfBaris(fl), d.ini) : bacaStatementCsv(await fl.text(), d.ini); if (!rows.length) throw new Error('Tiada transaksi dijumpai dalam statement'); ulang(api('saleStatement', d.a, rows.map(r => ({d: r.d, t: r.t, arah: r.arah, rm: r.rm, b: r.b})), d.t)); } catch (er) { toast(er.message, true); } };
  if ($('slK')) $('slK').onclick = () => { const L = SL.fail.bayar, hari = Array.from(new Set(L.map(x => x.t))).sort(), sp = {}; L.forEach(x => { const k = String(x.sp || '').trim() || '(tiada nama)'; sp[k] = (sp[k] || 0) + 1; });
    SL.modal = {hari: hari, sp: Object.keys(sp).sort().map(k => ({n: k, c: sp[k], on: true}))}; slLukis(); };
  if ($('slM')) {
    document.querySelectorAll('[data-mi]').forEach(c => c.onchange = () => { SL.modal.sp[c.dataset.mi].on = c.checked; slLukis(); });
    $('slMx').onclick = () => { SL.modal = null; slLukis(); };
    $('slMy').onclick = async () => { const ok = {}; SL.modal.sp.forEach(x => { if (x.on) ok[x.n] = 1; }); const L = akGabung(SL.fail.bayar.filter(x => ok[String(x.sp || '').trim() || '(tiada nama)']), SL.fail.servis), hari = SL.modal.hari; SL.modal = null;
      try { const r = await api('drUpload', L); SL.fail = {}; if (r.bbBaru) setTimeout(() => toast(r.bbBaru + ' patient braces BB baru · sahkan pakej di Gaji › Braces patient (BB)'), 2500); if (r.padan && r.padan.length) toast('Nama Dr baru dikesan: ' + r.padan.map(x => x[0] + ' → ' + x[1]).join(', ') + '. Dah masuk senarai Dr di Setting.'); if (r.tiada && r.tiada.length) toast('Nama Dr baru dikesan: ' + r.tiada.join(', ') + '. Pilih akaun app di Setting › Senarai Dr.', true); else if (!(r.padan && r.padan.length)) toast(r.baru + ' bayaran dikira'); SL.t = hari.indexOf(d.t) >= 0 ? d.t : hari[hari.length - 1]; AV.sale(); } catch (e) { toast(e.message, true); slLukis(); } };
  }
  document.querySelectorAll('[data-rk]').forEach(x => x.onchange = () => ulang(api('saleRemark', d.t, x.dataset.rk, x.value)));
  akOn('[data-pd]', b => ulang(api('salePending', d.t, b.dataset.pd, Number(b.dataset.rm))));
  akOn('[data-pdb]', b => { if (confirm('Batalkan Pending terima untuk ' + b.dataset.pdb + '?')) ulang(api('salePending', d.t, b.dataset.pdb, 0)); });
  document.querySelectorAll('[data-sp]').forEach(x => x.onchange = () => ulang(api('saleRemark', d.t, '#' + x.dataset.sp, x.value || '-')));
  const lbTinggal = L => { const n = d.drs.filter(x => L.indexOf(x.dr) >= 0).reduce((a, x) => a + x.P.reduce((s, p) => s + p.tolak.filter(z => z[2] === 'lab').length, 0), 0); return n ? 'AWAS: ' + n + ' servis lab belum ada invois / deduction (butang merah Isi lab).\n\n' : ''; };
  akOn('[data-pub]', b => { if (confirm(lbTinggal([b.dataset.pub]) + 'Publish kiraan ' + slHari(d.t) + ' ke Dr? Dr ada 48 jam untuk approve.')) ulang(api('salePublish', d.t, [b.dataset.pub])); });
  if ($('slPubAll')) $('slPubAll').onclick = () => { const L = d.drs.filter(x => x.status === 'Calculating' && !x.asing).map(x => x.dr); if (confirm(lbTinggal(L) + 'Publish ' + L.length + ' Dr untuk ' + slHari(d.t) + '?')) ulang(api('salePublish', d.t, L)); };
  akOn('[data-jams]', b => { const v = document.querySelector('[data-jam="' + b.dataset.jams + '"]').value; ulang(api('drJam', b.dataset.jams, d.t, v).then(() => api('saleHari', d.t))); });
  akOn('[data-tb]', b => ulang(api('drTolakBuang', b.dataset.dr, d.t, b.dataset.tb).then(() => LB.lepas(b.dataset.tx)).then(() => api('saleHari', d.t))));
  akOn('[data-ses]', b => ulang(api('saleRemark', d.t, 'sesi|' + b.dataset.dr, b.dataset.ses)));
  akOn('[data-tm]', b => { SL.buka[b.dataset.dr + '|' + b.dataset.tm] = true; slLukis(); });
  akOn('[data-lab]', b => { const so = b.closest('.ds-g') && b.closest('.ds-g').querySelector('[data-tm]'), dr = b.dataset.dr, k = Object.keys(SL.buka); const soId = (b.closest('.ds-g').querySelector('[data-tm],[data-so]') || {}).dataset; const S = soId && (soId.tm || soId.so); if (!S) return;
    const manual = () => { SL.buka[dr + '|' + S] = 1; SL.lab = {so: S, p: 'Lab: ' + b.dataset.lab, rm: b.dataset.cd}; slLukis(); }; if (!lbAda()) return manual();
    const D = d.drs.find(x => x.dr === dr), ps = D.P.find(p => p.so === S);
    LB.pilih({dr: dr, drNama: D.nama, so: S, p: ps.n, kerja: b.dataset.lab, cd: b.dataset.cd, t: d.t, manual: manual}, () => ulang(api('saleHari', d.t))).then(r => { if (r === 'manual') manual(); }); });
  akOn('[data-tambah]', b => { SL.lab = null; const w = b.closest('[data-so]'); delete SL.buka[w.dataset.dr + '|' + w.dataset.so]; ulang(api('drTolakTambah', w.dataset.dr, d.t, w.dataset.so, w.querySelector('[data-j]').value, w.querySelector('[data-p]').value, w.querySelector('[data-rm]').value).then(() => api('saleHari', d.t))); });
}
