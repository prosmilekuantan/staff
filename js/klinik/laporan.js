// Klinik › Laporan bulanan (owner) dan Director fee.
const LP = {b: ''};
KV.laporan = async () => lpLukis(await api('laporan', LP.b));
function lpLukis(d) {
  LP.b = d.bulan; const ini = kHariIni(), L = d.ledger, Q = d.quote || {}, sek = (t, h) => '<section class="card bt"><h2 style="font-size:17px">' + t + '</h2>' + h + '</section>', jd = (H, R) => '<div class="tbl"><table><tr>' + H.map(x => '<th>' + x + '</th>').join('') + '</tr>' + R.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table></div>';
  page('<div class="view gj ld" style="max-width:900px">' + kKepala('Laporan bulanan', blnNama(d.bulan), '<button class="btn ghost at" id="lpP">Cetak / PDF</button>') + kBln(d.bulan, ini) + (d.gagal.length ? '<div class="awas">Data ' + esc(d.gagal.join(', ')) + ' tak dapat dibaca. Bahagian tu tiada dalam laporan.</div>' : '') +
    '<div class="sts"><div><small>Sales (Gaji Dr)</small><b>' + kRM(d.sales) + '</b></div><div><small>Pesakit</small><b>' + (d.pesakit || 0) + '</b></div><div><small>Hari klinik buka</small><b>' + (d.hariBuka || 0) + '</b></div>' + (L ? '<div><small>Duit masuk</small><b>' + kRM(L.masuk) + '</b></div><div><small>Duit keluar</small><b>' + kRM(L.keluar) + '</b></div><div class="' + (L.masuk - L.keluar < 0 ? 'neg' : '') + '"><small>Beza</small><b>' + kRM(L.masuk - L.keluar) + '</b></div>' : '') + '</div>' +
    (d.dr && d.dr.length ? sek('Doktor', jd(['Dr', 'Hari', 'Pesakit', 'Sales', 'Bayaran'], d.dr.map(x => [esc(x.n), x.hari, x.pesakit, kRM(x.sales), kRM(x.bayar)]))) : '') +
    (L && L.kat.length ? sek('Duit keluar terbesar', L.kat.map(x => '<div class="kbar"><span>' + esc(x.k) + '</span><i><em style="width:' + Math.max(2, x.rm / L.kat[0].rm * 100) + '%"></em></i><b>' + kRM(x.rm) + '</b></div>').join('') + (L.panel ? '<div class="small">Panel belum bayar: <b>' + kRM(L.panel) + '</b></div>' : '') + (L.belum ? '<div class="small">' + L.belum + ' hari belum Tutup Hari.</div>' : '')) : '') +
    sek('Pesakit & jualan', '<div class="sts"><div><small>Leads baru (CS)</small><b>' + (d.cs ? d.cs.leads : '-') + '</b></div><div><small>FTA</small><b>' + (d.cs ? d.cs.fta : '-') + '</b></div><div><small>Quotation dibuat</small><b>' + (Q.n || 0) + '</b></div><div><small>Quotation setuju</small><b>' + (Q.ok || 0) + (Q.ok + Q.tak ? ' (' + Math.round(Q.ok / (Q.ok + Q.tak) * 100) + '%)' : '') + '</b></div></div>') +
    (d.staf && d.staf.length ? sek('Staf', jd(['Staf', 'Hadir', 'Lewat', 'Minit lewat', 'Cuti', 'MC'], d.staf.map(x => [esc(x.n), x.hadir, x.lewat ? '<b class="neg2">' + x.lewat + '</b>' : 0, x.minit, x.cuti, x.mc])) + '<div class="small">Kerosakan dilapor: <b>' + (d.rosak || 0) + '</b></div>') : '') +
    '<div class="sts">' + (d.gajiStaf ? '<div><small>Gaji staf (bersih)</small><b>' + kRM(d.gajiStaf.net) + '</b><small>' + esc(d.gajiStaf.status) + '</small></div>' : '') + (d.stock ? '<div><small>Belian Shopee</small><b>' + kRM(d.stock.rm) + '</b><small>' + d.stock.checkout + ' checkout</small></div>' : '') + '<div><small>Kes dibincang</small><b>' + d.klinik.kes + '</b></div><div><small>Meeting</small><b>' + d.klinik.meeting + '</b></div></div></div>');
  kPasang('[data-bln]', b => { LP.b = blnGeser(d.bulan, Number(b.dataset.bln)); KV.laporan(); }); $('lpP').onclick = () => window.print();
}
const DF = {th: ''};
KV.dirfee = async () => dfLukis(await api('directorFee', DF.th));
function dfLukis(d) {
  DF.th = d.th;
  page('<div class="view gj ld" style="max-width:760px">' + kKepala('Director fee ' + d.th, 'Apa yang ' + esc(d.nama) + ' dapat ikut kiraan Gaji Dr, berbanding fee tetap ' + kRM(d.fee) + ' sebulan.') +
    '<div class="lb-b"><button class="btl" data-th="-1" aria-label="Tahun sebelum">‹</button><b>' + d.th + '</b><button class="btl" data-th="1" aria-label="Tahun selepas"' + (d.th >= kHariIni().slice(0, 4) ? ' disabled' : '') + '>›</button></div>' +
    '<div class="sts"><div class="' + (d.jumlah < 0 ? 'neg' : '') + '"><small>Lebihan tinggal dalam syarikat</small><b>' + kRM(d.jumlah) + '</b><small>Panduan untuk dividen hujung tahun</small></div></div>' +
    (d.list.length ? '<div class="tbl"><table><tr><th>Bulan</th><th>Hari</th><th>Sales</th><th>Kiraan Gaji Dr</th><th>Fee</th><th>Lebih / kurang</th></tr>' + d.list.map(x => '<tr><td>' + blnNama(x.b) + '</td><td>' + x.hari + '</td><td>' + kRM(x.sales) + '</td><td>' + kRM(x.dapat) + '</td><td>' + kRM(x.fee) + '</td><td class="' + (x.lebih < 0 ? 'neg2' : 'msk') + '"><b>' + kRM(x.lebih) + '</b></td></tr>').join('') + '</table></div>' : '<div class="empty">Belum ada hari ' + esc(d.nama) + ' dalam Gaji Dr tahun ni.</div>') +
    '<div class="small">Kiraan Gaji Dr datang dari hari yang dah diupload di Gaji Dr untuk ' + esc(d.nama) + '. Tukar nama atau jumlah fee di <a href="#setting"><b>Setting</b></a>.</div></div>');
  kPasang('[data-th]', b => { DF.th = String(Number(d.th) + Number(b.dataset.th)); KV.dirfee(); });
}
