// Accounting › Ledger bulanan (laptop · owner & Ruby). Masuk (debit) / Keluar (credit). Setiap keluar: 🏦 statement (auto) · 💳 bukti · 🧾 invois.
// Bulan bersih = semua keluar ada statement + bukti + invois (atau ditanda Auto debit / Tiada invois). Lepas tu Tutup bulan → Excel untuk akauntan.
const LG = {bln: '', d: null, tab: 'm'};
AV.ledger = async () => { LG.d = await api('akLedger', LG.bln); LG.bln = LG.d.bln; lgLukis(); };
function lgLukis() {
  // V133: jadual macam Excel. Setiap tarikh 2 row: ✓ Selesai (chip ikut sumber, kiraan + dropdown) dan ⏳ Pending. Ruby tak key in apa-apa di sini.
  const d = LG.d, P = d.pend || {masuk: [], keluar: []}, jm = d.masuk.reduce((a, x) => a + x.rm, 0), jk = d.keluar.reduce((a, x) => a + x.rm, 0), tutup = d.tutup;
  const lengkap = x => x.stmt && x.bukti && x.inv, nok = d.keluar.filter(lengkap).length, dlm = x => String(x.d).slice(0, 7) === d.bln;
  const pm = P.masuk.reduce((a, x) => a + x.rm, 0), pk = P.keluar.reduce((a, x) => a + x.rm, 0);
  const T = [...new Set(d.masuk.concat(d.keluar, P.masuk.filter(dlm), P.keluar.filter(dlm)).map(x => String(x.d).slice(0, 10)))].sort();
  const kump = (L, k) => { const G = {}; L.forEach(x => { const g = k === 'm' && x.kat === 'Jualan' ? x.t : x.kat || x.t; (G[g] = G[g] || []).push(x); }); return Object.keys(G).map(g => [g, G[g]]); };
  const ikon = x => '<span class="lg-ik">' + (x.stmt ? '🏦' : '<s>🏦</s>') + (x.bukti ? '💳' : '<s>💳</s>') + (x.inv === 'tiada' ? '' : x.inv ? '🧾' : '<s>🧾</s>') + '</span>';
  const pop = (L, k) => '<div class="lg-pop" hidden>' + L.map(x => '<div><span>' + esc(x.t) + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span><b>' + akRM(x.rm) + '</b>' + (k === 'k' && x.stmt !== undefined ? ikon(x) + (tutup ? '' : (!x.bukti ? '<a data-tb="' + esc(x.k) + '" data-j="b" data-v="auto">Auto debit</a>' : '') + (!x.inv ? '<a data-tb="' + esc(x.k) + '" data-j="i" data-v="tiada">Tiada invois</a><a data-tb="' + esc(x.k) + '" data-j="i" data-v="ada">Ada invois</a>' : '')) : '') + '</div>').join('') + '</div>';
  const chip = (g, L, k, pd) => { const tot = L.reduce((a, x) => a + x.rm, 0), br = k === 'k' && !pd && L.some(x => !lengkap(x));
    return '<span class="lg-wr"><button class="lg-ch ' + (pd ? 'pd' : k) + (br ? ' br' : '') + '" data-pop><small>' + esc(g) + '</small><b>' + akRM(tot) + '</b>' + (L.length > 1 ? '<i>' + L.length + '</i>' : '') + '</button>' + pop(L, pd ? '' : k) + '</span>'; };
  const sel = (L, k, pd) => { const G = kump(L, k); if (!G.length) return '<span class="lg-no">—</span>'; const tot = L.reduce((a, x) => a + x.rm, 0);
    return '<div class="lg-cs">' + G.map(g => chip(g[0], g[1], k, pd)).join('') + '</div><div class="lg-tot"><span>' + (pd ? 'Jumlah pending' : 'Jumlah (padan statement)') + '</span> ' + akRM(tot) + '</div>'; };
  const baris = t => { const f = L => L.filter(x => String(x.d).slice(0, 10) === t), ms = f(d.masuk), ks = f(d.keluar), mp = f(P.masuk), kp = f(P.keluar);
    return '<tr><td class="lg-dt" rowspan="2"><b>' + Number(t.slice(8, 10)) + '</b><span>' + akHari(t) + '</span></td><td class="lg-m"><span class="lg-lb">✓ SELESAI</span>' + sel(ms, 'm') + '</td><td class="lg-k"><span class="lg-lb">✓ SELESAI</span>' + sel(ks, 'k') + '</td></tr>' +
      '<tr class="lg-p"><td class="lg-m"><span class="lg-lb">⏳ PENDING</span>' + sel(mp, 'm', 1) + '</td><td class="lg-k"><span class="lg-lb">⏳ PENDING</span>' + sel(kp, 'k', 1) + '</td></tr>'; };
  const ck = [['Semua duit keluar ada statement, bukti & invois', nok === d.keluar.length], ['Bank statement bulan ni di-upload', d.stmt > 0]];
  page('<div class="view gj ds">' + akKp('Ledger bulanan · ' + akBln(d.bln), 'Ringkasan sahaja. Data datang sendiri dari Daily sale, Pending terima, Expenses, Payment voucher dan Gaji. Klik chip untuk pecahan.', '<div class="ds-tkh"><button class="btn sm" id="lgP">‹</button><b>' + akBln(d.bln) + '</b><button class="btn sm" id="lgN"' + (d.bln >= d.ini ? ' disabled' : '') + '>›</button></div>') +
    '<div class="row"><span class="akst ' + (tutup ? 'g' : 'y') + '">' + (tutup ? '🔒 ' + akBln(d.bln) + ' ditutup' : akBln(d.bln) + ' · terbuka') + '</span><span class="akst ' + (d.stmt ? 'g' : 'y') + '">🏦 ' + d.stmt + ' baris statement</span></div>' +
    '<div class="ds-kad lg-kad"><div class="kg"><small>DUIT MASUK (SELESAI)</small><b>' + akRM(jm) + '</b><span>' + d.masuk.length + ' rekod</span></div><div class="kr"><small>DUIT KELUAR (SELESAI)</small><b>' + akRM(jk) + '</b><span>' + d.keluar.length + ' rekod</span></div><div class="k"><small>BERSIH</small><b>' + akRM(jm - jk) + '</b><span>masuk − keluar</span></div>' +
    '<div class="k lg-pk" id="lgPd"><small>⏳ PENDING (SEMUA BULAN)</small><b>' + (P.masuk.length + P.keluar.length) + ' item</b><span>masuk ' + akRM(pm) + ' · keluar ' + akRM(pk) + ' · klik</span></div></div>' +
    '<div class="lg-sk"><table class="lg-tb"><thead><tr><th>Tarikh</th><th class="m">Duit masuk</th><th class="k">Duit keluar</th></tr></thead><tbody>' + (T.map(baris).join('') || '<tr><td colspan="3"><div class="empty">Tiada rekod bulan ni.</div></td></tr>') + '</tbody></table></div>' +
    '<div class="small">Chip hijau = masuk · merah = keluar · oren putus-putus = pending · garis merah = belum lengkap (🏦 statement / 💳 bukti / 🧾 invois, buka chip untuk tanda).</div>' +
    '<section class="card ds-s"><h2>Tutup bulan ' + akBln(d.bln) + '</h2><div class="small">Pending tak halang tutup bulan. Ia dibawa ke bulan depan dan kekal dalam senarai ⏳ Pending sampai ditanda.</div>' + ck.map(c => '<div class="ds-g ds-tb"><span>' + c[0] + '</span>' + (c[1] ? '<span class="akst g">✓ OK</span>' : '<span class="akst r">Belum</span>') + '</div>').join('') +
    '<div class="row">' + (tutup ? '<button class="btn sm dark" id="lgX">📊 Excel ledger untuk akauntan</button>' + (d.owner ? '<button class="btn sm" id="lgB">Buka semula (owner)</button>' : '') : '<button class="btn sm gold" id="lgT"' + (ck.every(c => c[1]) ? '' : ' disabled') + '>🔒 Tutup bulan</button><button class="btn sm ghost" id="lgX">📊 Excel (draf)</button>') + '</div></section></div>' + lgPanel(P));
  document.querySelectorAll('#root [data-pop]').forEach(b => b.onclick = () => { const p = b.nextElementSibling, on = p.hidden; document.querySelectorAll('#root .lg-pop').forEach(x => x.hidden = true); p.hidden = !on; });
  $('lgPd').onclick = () => { $('lgPn').classList.add('on'); };
  akOn('[data-tutup]', () => $('lgPn').classList.remove('on'));
  akOn('[data-pt]', b => { LG.tab = b.dataset.pt; lgLukis(); $('lgPn').classList.add('on'); });
  akOn('[data-terima]', async b => { try { await api('pendingTerima', b.dataset.terima, new Date().toISOString().slice(0, 10)); toast('✓ Ditanda diterima'); LG.buka = 1; await AV.ledger(); } catch (e) { toast(e.message, true); } });
  akOn('[data-bayar]', async b => { try { await api('resitBayar', b.dataset.bayar, new Date().toISOString().slice(0, 10), 'Transfer'); toast('✓ Ditanda dibayar'); LG.buka = 1; await AV.ledger(); } catch (e) { toast(e.message, true); } });
  if (LG.buka) { LG.buka = 0; $('lgPn').classList.add('on'); }
  const ulang = async p => { try { LG.d = await p; lgLukis(); } catch (e) { toast(e.message, true); } };
  $('lgP').onclick = () => { LG.bln = akGeser(d.bln, -1); AV.ledger(); }; $('lgN').onclick = () => { LG.bln = akGeser(d.bln, 1); AV.ledger(); };
  akOn('[data-tb]', b => ulang(api('akLedgerTanda', d.bln, b.dataset.tb, b.dataset.j, b.dataset.v)));
  if ($('lgT')) $('lgT').onclick = () => { if (confirm('Tutup ' + akBln(d.bln) + '? Lepas tutup, bulan dikunci.')) ulang(api('akLedgerTutup', d.bln, true)); };
  if ($('lgB')) $('lgB').onclick = () => ulang(api('akLedgerTutup', d.bln, false));
  $('lgX').onclick = () => akCsv('Ledger-' + d.bln + '.csv', [['Tarikh', 'Arah', 'Perkara', 'Kategori', 'Butiran', 'Debit (masuk)', 'Credit (keluar)', 'Statement', 'Bukti', 'Invois']]
    .concat(d.masuk.map(x => [x.d, 'Masuk', x.t, x.kat, x.s, x.rm, '', '', '', '']), d.keluar.map(x => [x.d, 'Keluar', x.t, x.kat, x.s, '', x.rm, x.stmt ? 'ada' : 'belum', x.bukti === 'auto' ? 'auto debit' : x.bukti ? 'ada' : 'belum', x.inv || 'belum'])));
}

function lgPanel(P) {
  const kini = Date.now(), umur = t => Math.max(0, Math.round((kini - Date.parse(t + 'T00:00:00')) / 864e5)), m = LG.tab !== 'k', L = m ? P.masuk : P.keluar;
  const it = x => { const u = umur(x.d); return '<div class="lg-it"><span><b>' + esc(x.t) + '</b><small>' + esc(x.d) + ' · ' + esc(x.s || x.kat) + ' <i class="lg-age' + (u > 30 ? ' lama' : '') + '">' + u + ' hari</i></small></span><b>' + akRM(x.rm) + '</b>' +
    (x.src === 'pd' ? '<button class="btn sm gold" data-terima="' + esc(x.id) + '">✓ Diterima</button>' : x.src === 'rs' ? '<button class="btn sm gold" data-bayar="' + esc(x.id) + '">✓ Dibayar</button>' : '<a class="btn sm" href="#pv">Buka PV (upload resit)</a>') + '</div>'; };
  return '<div class="lg-pn" id="lgPn"><div class="lg-pb"><div class="row"><h2 style="flex:1">⏳ Pending semua bulan</h2><button class="btn sm" data-tutup>✕</button></div><div class="small">Hari ni Ruby tanda bila duit betul-betul masuk / keluar akaun. Item lebih 30 hari berwarna merah.</div>' +
    '<div class="lg-tab"><button data-pt="m" class="' + (m ? 'on' : '') + '">Masuk (' + P.masuk.length + ')</button><button data-pt="k" class="' + (m ? '' : 'on') + '">Keluar (' + P.keluar.length + ')</button></div>' +
    (L.map(it).join('') || '<div class="empty">Tiada pending. 👍</div>') + '</div></div>';
}
