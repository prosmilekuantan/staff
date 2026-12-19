// Klinik › Setting › Master Reset (owner sahaja). Padam data latihan sebelum mula guna sebenar.
// Data induk kekal: butiran staf, surat, setting, kalendar, lesen, stok, CS, quotation, corak roster.
// Hanya row bertarikh pada atau selepas tarikh mula dipadam. Backup semua Sheet terlibat dibuat dulu (folder Claude › Backup).
let RS0 = null, rsPilih = null;
KV.reset = async () => { RS0 = await api('masterReset', '2026-12-19'); rsPilih = RS0.kumpulan.filter(g => g.tick).map(g => g.k); rsLukis(); };
function rsLukis(hasil) {
  const jum = RS0.kumpulan.filter(g => rsPilih.indexOf(g.k) >= 0).reduce((n, g) => n + g.bil, 0);
  page('<div class="view gj ld rst" style="max-width:760px">' + kKepala('Master Reset', 'Padam data latihan. Owner sahaja.') +
    (hasil ? '<section class="card bt" style="border:2px solid #1f8a4c"><h2 style="font-size:17px">Reset selesai</h2><div class="muted">' + Object.keys(hasil.hasil).map(k => esc((RS0.kumpulan.find(g => g.k === k) || {}).nama + ': ' + hasil.hasil[k] + ' row')).join('<br>') + '</div><a class="btn" target="_blank" rel="noopener" href="' + esc(hasil.backup) + '">Buka folder backup</a></section>' : '') +
    '<section class="card bt"><h2 style="font-size:17px">1. Tarikh mula data latihan</h2><div class="muted">Row bertarikh sebelum ni kekal (cuti lama, gaji lama).</div><input class="in" type="date" id="rsM" value="' + esc(RS0.mula) + '"></section>' +
    '<section class="card bt"><h2 style="font-size:17px">2. Pilih apa nak dipadam</h2>' + RS0.kumpulan.map(g => '<label><input type="checkbox" data-rk="' + g.k + '"' + (rsPilih.indexOf(g.k) >= 0 ? ' checked' : '') + '><span><b>' + esc(g.nama) + '</b><small>' + esc(g.nota) + '</small></span><em>' + g.bil + '</em></label>').join('') +
    '<div class="muted" style="margin-top:8px">Kekal: butiran staf, surat staf, setting, kalendar klinik, lesen & APC, stok, CS, quotation, corak roster, kadar gaji.</div></section>' +
    '<section class="card bt"><h2 style="font-size:17px">3. Sahkan</h2><div class="muted">' + jum + ' row akan dipadam. Salinan backup setiap Sheet dibuat dulu dalam folder Claude › Backup.</div><label class="lb">Taip RESET (huruf besar)<input class="in" id="rsT" autocomplete="off"></label><button class="btn mrh" id="rsG" style="background:#b42318;color:#fff">Padam data latihan</button></section></div>');
  $('rsM').onchange = async e => { RS0 = await api('masterReset', e.target.value); rsLukis(); };
  document.querySelectorAll('[data-rk]').forEach(c => c.onchange = () => { rsPilih = [...document.querySelectorAll('[data-rk]:checked')].map(x => x.dataset.rk); rsLukis(); });
  $('rsG').onclick = async () => {
    if ($('rsT').value.trim() !== 'RESET') return toast('Taip RESET dengan huruf besar', true);
    if (!confirm('Padam ' + jum + ' row data latihan? Backup dibuat dulu.')) return;
    $('busy') && $('busy').classList.add('on');
    try { const r = await api('masterResetJalan', {mula: $('rsM').value, pilih: rsPilih, taip: 'RESET'}); RS0 = await api('masterReset', $('rsM').value); rsLukis(r); toast('Reset selesai'); }
    catch (e) { toast(e.message, true); } finally { $('busy') && $('busy').classList.remove('on'); }
  };
}
