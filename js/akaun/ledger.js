// Accounting › Ledger bulanan (laptop · owner & Ruby). Masuk (debit) / Keluar (credit). Setiap keluar: 🏦 statement (auto) · 💳 bukti · 🧾 invois.
// Bulan bersih = semua keluar ada statement + bukti + invois (atau ditanda Auto debit / Tiada invois). Lepas tu Tutup bulan → Excel untuk akauntan.
const LG = {bln: '', d: null};
AV.ledger = async () => { LG.d = await api('akLedger', LG.bln); LG.bln = LG.d.bln; lgLukis(); };
function lgLukis() {
  const d = LG.d, jm = d.masuk.reduce((a, x) => a + x.rm, 0), jk = d.keluar.reduce((a, x) => a + x.rm, 0), tutup = d.tutup;
  const lengkap = x => x.stmt && x.bukti && x.inv, nok = d.keluar.filter(lengkap).length;
  const chip = (on, t, auto) => '<span class="ds-ch2 ' + (on === 'tiada' ? 'x' : on ? 'ok' : 'no') + '">' + t + (auto ? ' auto' : '') + '</span>';
  const kel = x => '<div class="ds-g ds-lk2' + (lengkap(x) ? '' : ' br') + '"><span>' + akHari(x.d) + '</span><span><b>' + esc(x.t) + '</b><small>' + esc(x.kat) + (x.s ? ' · ' + esc(x.s) : '') + '</small></span><b class="r">' + akRM(x.rm) + '</b><span class="ds-cs">' +
    chip(x.stmt, '🏦 Statement') + chip(x.bukti, '💳 Bukti', x.bukti === 'auto') + chip(x.inv, '🧾 Invois') + '</span><span class="ds-ak">' +
    (tutup ? '' : (!x.bukti ? '<a data-tb="' + esc(x.k) + '" data-j="b" data-v="auto">Auto debit</a>' : x.bukti !== true ? '<a data-tb="' + esc(x.k) + '" data-j="b" data-v="">batal</a>' : '') + (!x.inv ? '<a data-tb="' + esc(x.k) + '" data-j="i" data-v="tiada">Tiada invois</a><a data-tb="' + esc(x.k) + '" data-j="i" data-v="ada">Ada invois</a>' : '')) + '</span></div>';
  const msk = x => '<div class="ds-g ds-lm"><span>' + akHari(x.d) + '</span><span><b>' + esc(x.t) + '</b><small>' + esc(x.s || x.kat) + '</small></span><b class="r pos">' + akRM(x.rm) + '</b></div>';
  const ck = [['Semua duit keluar ada statement, bukti & invois', nok === d.keluar.length], ['Bank statement bulan ni di-upload', d.stmt > 0]];
  page('<div class="view gj ds">' + akKp('Ledger bulanan · ' + akBln(d.bln), 'Semua duit masuk dari Daily sale & Pending terima, dan duit keluar dari Expenses, Gaji, petty cash.', '<div class="ds-tkh"><button class="btn sm" id="lgP">‹</button><b>' + akBln(d.bln) + '</b><button class="btn sm" id="lgN"' + (d.bln >= d.ini ? ' disabled' : '') + '>›</button></div>') +
    '<div class="row"><span class="akst ' + (tutup ? 'g' : 'y') + '">' + (tutup ? '🔒 ' + akBln(d.bln) + ' ditutup' : akBln(d.bln) + ' · terbuka') + '</span><span class="akst ' + (d.stmt ? 'g' : 'y') + '">🏦 ' + d.stmt + ' baris statement</span></div>' +
    '<div class="ds-kad"><div class="kg"><small>DUIT MASUK</small><b>' + akRM(jm) + '</b><span>' + d.masuk.length + ' rekod</span></div><div class="kr"><small>DUIT KELUAR</small><b>' + akRM(jk) + '</b><span>' + d.keluar.length + ' rekod</span></div><div class="k"><small>BERSIH</small><b>' + akRM(jm - jk) + '</b><span>masuk − keluar</span></div></div>' +
    '<div class="ds-lgg"><section class="card ds-s"><div class="row"><h2 style="flex:1">Masuk (debit)</h2><b class="pos">' + akRM(jm) + '</b></div>' + (d.masuk.map(msk).join('') || '<div class="empty">Tiada.</div>') + '</section>' +
    '<section class="card ds-s"><div class="row"><h2 style="flex:1">Keluar (credit)</h2><b class="neg">' + akRM(jk) + '</b></div><div class="ds-cl ' + (nok === d.keluar.length ? 'ok' : 'no') + '"><b>' + (nok === d.keluar.length ? '✓ Duit keluar bersih: semua ada bukti' : nok + '/' + d.keluar.length + ' row lengkap · ' + (d.keluar.length - nok) + ' belum lengkap') + '</b><small>Statement dipadan sendiri ikut jumlah (±5 hari). Bukti resit/invois dari Expenses dikira ada invois.</small></div>' +
    (d.keluar.map(kel).join('') || '<div class="empty">Tiada.</div>') + '<div class="small">Legend: hijau = ada · merah = belum · kelabu = tiada invois (contoh rental, gaji, auto debit).</div></section></div>' +
    '<section class="card ds-s"><h2>Tutup bulan ' + akBln(d.bln) + '</h2>' + ck.map(c => '<div class="ds-g ds-tb"><span>' + c[0] + '</span>' + (c[1] ? '<span class="akst g">✓ OK</span>' : '<span class="akst r">Belum</span>') + '</div>').join('') +
    '<div class="row">' + (tutup ? '<button class="btn sm dark" id="lgX">📊 Excel ledger untuk akauntan</button>' + (d.owner ? '<button class="btn sm" id="lgB">Buka semula (owner)</button>' : '') : '<button class="btn sm gold" id="lgT"' + (ck.every(c => c[1]) ? '' : ' disabled') + '>🔒 Tutup bulan</button><button class="btn sm ghost" id="lgX">📊 Excel (draf)</button>') + '</div></section></div>');
  const ulang = async p => { try { LG.d = await p; lgLukis(); } catch (e) { toast(e.message, true); } };
  $('lgP').onclick = () => { LG.bln = akGeser(d.bln, -1); AV.ledger(); }; $('lgN').onclick = () => { LG.bln = akGeser(d.bln, 1); AV.ledger(); };
  akOn('[data-tb]', b => ulang(api('akLedgerTanda', d.bln, b.dataset.tb, b.dataset.j, b.dataset.v)));
  if ($('lgT')) $('lgT').onclick = () => { if (confirm('Tutup ' + akBln(d.bln) + '? Lepas tutup, bulan dikunci.')) ulang(api('akLedgerTutup', d.bln, true)); };
  if ($('lgB')) $('lgB').onclick = () => ulang(api('akLedgerTutup', d.bln, false));
  $('lgX').onclick = () => akCsv('Ledger-' + d.bln + '.csv', [['Tarikh', 'Arah', 'Perkara', 'Kategori', 'Butiran', 'Debit (masuk)', 'Credit (keluar)', 'Statement', 'Bukti', 'Invois']]
    .concat(d.masuk.map(x => [x.d, 'Masuk', x.t, x.kat, x.s, x.rm, '', '', '', '']), d.keluar.map(x => [x.d, 'Keluar', x.t, x.kat, x.s, '', x.rm, x.stmt ? 'ada' : 'belum', x.bukti === 'auto' ? 'auto debit' : x.bukti ? 'ada' : 'belum', x.inv || 'belum'])));
}
