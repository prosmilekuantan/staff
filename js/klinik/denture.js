// Klinik › Denture (Option B, V52). Dr buka kes & tanda langkah siap · kaunter tanda "Dah kutip" · owner ubah setting.
// Setiap visit kutip sekurang-kurangnya kos lab visit tu + RM50 (Setting). Server: Pusat 58_Denture.gs
KN.denture = ['denture', ''];
let DN = null, dnPil = 'Aktif';
// V153: denture baru duduk dalam Lab (Dr: visit plan) dan denture.html (kaunter). Skrin lama ni dibuka hanya selagi server Pusat Lab belum ada fungsi baru.
KV.denture = async () => {
  const s = Sess.get(); if (APP_CONFIG.API.lab && s && s.sids.lab) try { const d = await psApi('lab', 'dentMuat', []); return location.replace(d.kutip ? 'denture.html' : PS.root + 'bdldr/lab.html'); } catch (e) {}
  DN = await api('dentSenarai'); dnLukis();
};
function dnLukis(d) {
  if (d) DN = d; const D = DN, L = D.list.filter(x => dnPil === 'Semua' || (dnPil === 'Aktif' ? x.status === 'Aktif' : x.status !== 'Aktif'));
  const bar = x => '<div class="dnb">' + D.langkah.map((n, j) => '<span class="' + (j < x.langkah ? 'on' : '') + '" title="' + esc(n) + '"></span>').join('') + '</div>';
  const kutipBelum = D.list.reduce((a, x) => a + x.kutipBelum, 0);
  page('<div class="view gj dn" style="max-width:760px">' + kKepala('Denture', 'Acuan → MMR → Try-in → Issue. Setiap visit kutip sekurang-kurangnya kos lab + ' + kRM(D.set.tambah) + '.') +
    (D.dr ? '<div class="card"><b>Kes baru</b><div class="g2" style="margin-top:8px"><label class="lb">Pesakit (nama pendek / no. fail)<input class="in" id="dnP" maxlength="40" placeholder="cth: Pak Ali · 10233"></label>' +
      '<label class="lb">Jenis<select class="in" id="dnJ">' + kPilih([''].concat(D.set.jenis), '') + '</select></label></div><label class="lb">Nota (pilihan)<input class="in" id="dnN" maxlength="200"></label>' +
      '<button class="btn gold" id="dnB" style="margin-top:8px">+ Buka kes denture</button><div class="small" style="margin-top:6px">Jangan tulis IC atau nombor telefon.</div></div>' : '') +
    (D.kaunter && kutipBelum ? '<div class="card dnk"><b>' + kutipBelum + ' visit belum dikutip</b><div class="small">Tanda "Dah kutip" bila pesakit dah bayar di kaunter.</div></div>' : '') +
    '<div class="pills">' + ['Aktif', 'Siap', 'Semua'].map(p => '<button class="pill' + (p === dnPil ? ' on' : '') + '" data-pl="' + p + '">' + p + '</button>').join('') + '</div>' +
    (L.length ? L.map(x => '<div class="card dnc"><div class="row"><div><b>' + esc(x.pesakit) + (x.jenis ? ' · ' + esc(x.jenis) : '') + '</b><div class="small">' + esc(x.dr) + ' · mula ' + esc(String(x.masa).slice(0, 10)) + '</div></div><span class="tg ' + (x.status === 'Aktif' ? 'y' : x.status === 'Siap' ? 'g' : '') + '">' + esc(x.status === 'Aktif' ? x.nama : x.status) + '</span></div>' + bar(x) +
      (x.log.length ? '<div class="dnl">' + x.log.map((v, i) => '<div><span><b>' + esc(v.l) + '</b> · ' + esc(tkh(v.t)) + '</span><span>Lab ' + kRM(v.lab) + ' · min <b>' + kRM(v.min) + '</b></span>' +
        (v.kutip ? '<span class="tg g">Dikutip ' + kRM(v.kutip) + '</span>' : D.kaunter ? '<button class="btn kc" data-kt="' + esc(x.id) + '" data-i="' + i + '" data-m="' + v.min + '">Dah kutip</button>' : '<span class="tg y">Belum kutip</span>') + '</div>').join('') + '</div>' : '') +
      (x.status === 'Aktif' && (x.saya || D.urus && D.dr) ? '<div class="row" style="margin-top:8px;gap:8px;justify-content:flex-start"><button class="btn gold" data-s="' + esc(x.id) + '" data-n="' + esc(x.nama) + '">Siap ' + esc(x.nama) + '</button><button class="lnk2" data-bt="' + esc(x.id) + '">Batal kes</button></div>' : '') +
      (x.nota ? '<div class="small" style="margin-top:6px">' + esc(x.nota) + '</div>' : '') + '</div>').join('') : '<div class="empty">Tiada kes.</div>') +
    (D.urus && D.set ? '<details class="card"><summary><b>⚙ Setting denture</b> <span class="small">(owner)</span></summary><label class="lb">Tambahan atas kos lab setiap visit (RM)<input class="in" id="dsT" inputmode="decimal" value="' + D.set.tambah + '"></label>' +
      '<div class="g2">' + D.langkah.map(n => '<label class="lb">Kos lab asal · ' + esc(n) + '<input class="in" data-ds="' + esc(n) + '" inputmode="decimal" value="' + (D.set.lab[n] || 0) + '"></label>').join('') + '</div>' +
      '<label class="lb">Jenis (asingkan dengan koma)<input class="in" id="dsJ" value="' + esc(D.set.jenis.join(', ')) + '"></label><button class="btn gold" id="dsS" style="margin-top:8px">Simpan setting</button></details>' : '') + '</div>');
  kPasang('[data-pl]', b => { dnPil = b.dataset.pl; dnLukis(); });
  if ($('dnB')) $('dnB').onclick = () => kBuat(dnLukis, 'dentBaru', {pesakit: kNilai('dnP'), jenis: $('dnJ').value, nota: kNilai('dnN')});
  kPasang('[data-s]', b => { const x = DN.list.find(z => z.id === b.dataset.s), asal = DN.set.lab[b.dataset.n] || 0;
    const v = prompt(b.dataset.n + ' siap untuk ' + (x ? x.pesakit : '') + '.\nKos lab sebenar visit ni (RM)?', asal); if (v === null) return;
    kBuat(d => { dnLukis(d); toast(b.dataset.n + ' siap. Staf kaunter dimaklumkan: kutip min ' + kRM(Number(v || 0) + Number(DN.set.tambah))); }, 'dentSiap', b.dataset.s, v); });
  kPasang('[data-kt]', b => { const v = prompt('Jumlah dikutip (RM)? Minimum ' + kRM(b.dataset.m), b.dataset.m); if (v === null) return;
    if (Number(v) < Number(b.dataset.m) && !confirm('Kurang dari minimum ' + kRM(b.dataset.m) + '. Teruskan?')) return; kBuat(dnLukis, 'dentKutip', b.dataset.kt, Number(b.dataset.i), v); });
  kPasang('[data-bt]', b => { const s = prompt('Sebab batal kes?'); if (s !== null) kBuat(dnLukis, 'dentBatal', b.dataset.bt, s); });
  if ($('dsS')) $('dsS').onclick = () => { const lab = {}; document.querySelectorAll('[data-ds]').forEach(i => lab[i.dataset.ds] = i.value);
    kBuat(d => { dnLukis(d); toast('Setting disimpan'); }, 'dentSetSimpan', {tambah: $('dsT').value, lab: lab, jenis: $('dsJ').value.split(',').map(s => s.trim()).filter(String)}); };
}
(function () {
  const s = document.createElement('style');
  s.textContent = '.dn .dnb{display:flex;gap:4px;margin:10px 0}.dn .dnb span{flex:1;height:7px;border-radius:99px;background:#eee}.dn .dnb span.on{background:#d4af37}' +
    '.dn .dnl>div{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:7px 0;border-top:1px solid #f0f0f0;font-size:13.5px}.dn .dnk{background:#fff7e0;border:1px solid #f1d58a}' +
    '.dn .tg{font-size:11.5px;font-weight:800;border-radius:99px;padding:3px 9px;background:#f2f2f2;color:#555;white-space:nowrap}.dn .tg.g{background:#dcfce7;color:#166534}.dn .tg.y{background:#fef3c7;color:#92400e}';
  document.head.appendChild(s);
})();
