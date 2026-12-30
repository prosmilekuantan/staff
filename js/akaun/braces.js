// Accounting › Braces (BB): rujukan kiraan braces pakej baru (tengok sahaja). Dr buka dari Gaji Dr › Braces (BB); owner & Ruby dari Setting.
function bbJadual(b) {
  b = b || {}; const n = v => Number(v || 0).toLocaleString('en-MY'), P = b.pecahan || [], jum = j => P.filter(x => x[0] === j).reduce((a, x) => a + Number(x[2] || 0), 0);
  const R = [['Screening', 'BRACES SCREENING', 'Patient bayar − OPG ' + n(b.opg) + ' − wallet ' + n(b.scWallet), '+' + n(b.scWallet)],
    ['Bonding conventional', 'BOND BRACES CONVENTIONAL', 'tetap ' + n(b.conv), 'deposit − ' + n(b.conv)], ['Bonding self-ligating', 'BOND BRACES SELF-LIGATING', 'tetap ' + n(b.sl), 'deposit − ' + n(b.sl)],
    ['Setiap review', 'REVIEW BRACES', 'tetap ' + n(b.review), 'bayaran − ' + n(b.review)], ['Debond', 'DEBOND BRACES', '+ baki wallet patient', 'dikeluarkan semua']];
  const pc = j => P.filter(x => x[0] === j).map(x => '<tr><td>' + esc(x[1]) + '</td><td class="r">' + n(x[2]) + '</td></tr>').join('') + '<tr class="t"><td>Jumlah wallet masa debond</td><td class="r">' + n(jum(j)) + '</td></tr>';
  return '<div class="bbj"><p>Pakej baru: <b>nama patient ada ' + esc(b.tanda || 'BB, NBB') + '</b>. Pakej lama (tiada tanda) dikira macam servis biasa. Caj cara bayar tak dipotong daripada item braces pakej baru.</p>' +
    '<table><thead><tr><th>Bila</th><th>Nama servis (contoh)</th><th>Sales Dr</th><th>Cash wallet</th></tr></thead><tbody>' + R.map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('') + '</tbody></table>' +
    '<div class="bb2"><div><b>Conventional</b><table>' + pc('CONVENTIONAL') + '</table></div><div><b>Self-ligating</b><table>' + pc('SELF-LIGATING') + '</table></div></div>' +
    '<p class="small">Wallet dikira ikut nama patient. Debond mesti direkod dalam Kumodent walaupun RM0. Kalau baki wallet kurang, Daily sale tunjuk ⚠ kurang.</p></div>';
}
const BP = {d: null, f: 'semua'};
AV.bb = async () => {
  const b = await api('bracesRujukan'); let senarai = '';
  if (akUrus()) { BP.d = await api('bracesPtSenarai'); senarai = bpLukis(); }
  page('<div class="view gj ds">' + akKp('Braces pakej baru (BB / NBB)', akUrus() ? 'Senarai patient terbina sendiri setiap kali CSV di-upload. Sahkan jenis dan pakej setiap patient baru.' : 'Rujukan kiraan sales Dr untuk kes braces. Tengok sahaja.') +
    senarai + '<section class="card"><h3>Rujukan kiraan</h3>' + bbJadual(b) + '</section></div>');
};
// V121: senarai patient BB / NBB (owner & Ruby). Patient baru dari CSV = Tunggu; pilih jenis + pakej, tekan Sahkan.
function bpLukis() {
  const D = BP.d || {list: [], pakej: []}, n = v => Number(v || 0).toLocaleString('en-MY', {minimumFractionDigits: 2}), tg = D.list.filter(x => x.st === 'Tunggu').length;
  const L = D.list.filter(x => BP.f === 'semua' || (BP.f === 'tunggu' ? x.st === 'Tunggu' : x.jenis + ' · ' + x.pakej === BP.f));
  const kump = {}; D.list.filter(x => x.st === 'Sah').forEach(x => { const k = x.jenis + ' · ' + x.pakej; kump[k] = (kump[k] || 0) + 1; });
  const pill = (k, t) => '<button class="pill' + (BP.f === k ? ' on' : '') + '" onclick="BP.f=\'' + esc(k).replace(/'/g, '') + '\';$(\'bpBox\').outerHTML=bpLukis()">' + esc(t) + '</button>';
  const sel = (id, v, A, ph) => '<select class="in" id="' + id + '"><option value="">' + ph + '</option>' + A.map(a => '<option' + (a === v ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select>';
  return '<section class="card" id="bpBox"><h3>Patient pakej baru <span class="chip">' + D.list.length + '</span>' + (tg ? ' <span class="chip" style="background:#fef3c7;color:#92400e">' + tg + ' tunggu sahkan</span>' : '') + '</h3>' +
    '<div class="pills" style="margin-bottom:8px">' + pill('semua', 'Semua') + (tg ? pill('tunggu', 'Tunggu sahkan (' + tg + ')') : '') + Object.keys(kump).sort().map(k => pill(k, k + ' (' + kump[k] + ')')).join('') + '</div>' +
    (L.length ? '<div class="bbj" style="overflow-x:auto"><table><thead><tr><th>Patient</th><th>Jenis</th><th>Pakej</th><th>Mula</th><th>Review</th><th>Baki wallet</th><th></th></tr></thead><tbody>' +
      L.map((x, i) => { const id = 'bp' + D.list.indexOf(x);
        return '<tr' + (x.st === 'Tunggu' ? ' style="background:#fffbeb"' : '') + '><td><b>' + esc(x.p) + '</b>' + (x.debond ? '<div class="small">✓ dah debond</div>' : '') + '</td>' +
          '<td>' + sel(id + 'j', x.jenis, ['Conventional', 'Self-ligating'], 'Jenis…') + '</td><td>' + sel(id + 'k', x.pakej, D.pakej, 'Pakej…') + '</td>' +
          '<td>' + esc(x.mula || '') + '</td><td class="r">' + x.review + '</td><td class="r">' + (x.debond ? '-' : n(x.wallet)) + '</td>' +
          '<td>' + (x.st === 'Tunggu' ? '<button class="btn gold" onclick="bpSah(' + D.list.indexOf(x) + ')">Sahkan</button>' : '<button class="btn ghost" onclick="bpSah(' + D.list.indexOf(x) + ')">Simpan</button><div class="small">✓ ' + esc(x.oleh || '') + '</div>') + '</td></tr>'; }).join('') +
      '</tbody></table></div>' : '<div class="small">Belum ada patient BB / NBB dalam CSV yang di-upload.</div>') + '</section>';
}
async function bpSah(i) {
  const x = BP.d.list[i], j = $('bp' + i + 'j').value, k = $('bp' + i + 'k').value; if (!j || !k) return toast('Pilih jenis dan pakej', true);
  BP.d = await api('bracesPtSah', {p: x.p, jenis: j, pakej: k}); $('bpBox').outerHTML = bpLukis(); toast('Disahkan: ' + j + ' · ' + k);
}
