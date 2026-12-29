// Accounting › Braces (BB): rujukan kiraan braces pakej baru (tengok sahaja). Dr buka dari Gaji Dr › Braces (BB); owner & Ruby dari Setting.
function bbJadual(b) {
  b = b || {}; const n = v => Number(v || 0).toLocaleString('en-MY'), P = b.pecahan || [], jum = j => P.filter(x => x[0] === j).reduce((a, x) => a + Number(x[2] || 0), 0);
  const R = [['Screening', 'BRACES SCREENING', 'Patient bayar − OPG ' + n(b.opg) + ' − wallet ' + n(b.scWallet), '+' + n(b.scWallet)],
    ['Bonding conventional', 'BOND BRACES CONVENTIONAL', 'tetap ' + n(b.conv), 'deposit − ' + n(b.conv)], ['Bonding self-ligating', 'BOND BRACES SELF-LIGATING', 'tetap ' + n(b.sl), 'deposit − ' + n(b.sl)],
    ['Setiap review', 'REVIEW BRACES', 'tetap ' + n(b.review), 'bayaran − ' + n(b.review)], ['Debond', 'DEBOND BRACES', '+ baki wallet patient', 'dikeluarkan semua']];
  const pc = j => P.filter(x => x[0] === j).map(x => '<tr><td>' + esc(x[1]) + '</td><td class="r">' + n(x[2]) + '</td></tr>').join('') + '<tr class="t"><td>Jumlah wallet masa debond</td><td class="r">' + n(jum(j)) + '</td></tr>';
  return '<div class="bbj"><p>Pakej baru: <b>nama patient ada ' + esc(b.tanda || 'BB') + '</b> (pakej lama: N' + esc(b.tanda || 'BB') + ', dikira macam servis biasa). Caj cara bayar tak dipotong daripada item braces pakej baru.</p>' +
    '<table><thead><tr><th>Bila</th><th>Nama servis (contoh)</th><th>Sales Dr</th><th>Cash wallet</th></tr></thead><tbody>' + R.map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('') + '</tbody></table>' +
    '<div class="bb2"><div><b>Conventional</b><table>' + pc('CONVENTIONAL') + '</table></div><div><b>Self-ligating</b><table>' + pc('SELF-LIGATING') + '</table></div></div>' +
    '<p class="small">Wallet dikira ikut nama patient. Debond mesti direkod dalam Kumodent walaupun RM0. Kalau baki wallet kurang, Daily sale tunjuk ⚠ kurang.</p></div>';
}
AV.bb = async () => { const b = await api('bracesRujukan'); page('<div class="view gj ds">' + akKp('Braces pakej baru (BB)', 'Rujukan kiraan sales Dr untuk kes braces. Tengok sahaja.') + '<section class="card">' + bbJadual(b) + '</section></div>'); };
