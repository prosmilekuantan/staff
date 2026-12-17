// Gaji Staf › Setting gaji (owner): kadar setiap staf (ikut bulan mula) dan cara kira.
const ST = {d: null, buka: ''};
GV.setting = async () => { ST.d = await psApi('pusat', 'gajiSetting', []); ST.buka = ''; stLukis(); };
function stLukis() {
  const d = ST.d, kad = x => {
    const k = x.akhir, b = ST.buka === x.email;
    return '<section class="card bt"><div class="row"><span class="av">' + esc(x.nama[0]) + '</span><div style="flex:1"><h2 style="font-size:17px">' + esc(x.nama) + '</h2><small>' + (x.kini ? rm(x.kini.basic) + (x.kini.hadir ? ' · kedatangan ' + rm(x.kini.hadir) : '') + (x.kini.tetap ? ' · elaun tetap ' + rm(x.kini.tetap) : '') : k ? 'Mula ' + blnNama(k.mula) : 'Belum diisi') + '</small></div><button class="btn' + (x.kini || k ? ' ghost' : ' gold') + '" style="width:auto;padding:12px 16px" data-e="' + esc(x.email) + '">' + (b ? 'Tutup' : k ? 'Ubah' : 'Isi gaji') + '</button></div>' +
      (k && k.mula > d.ini ? '<div class="sm2"><b>Kadar baru mula ' + blnNama(k.mula) + ': ' + rm(k.basic) + '</b></div>' : '') + (b ? borang(x, k || {basic: '', hadir: '', tetap: '', kwsp: true, perkeso: true, lindung: true, pcb: '', penuh: ''}) : '') + '</section>';
  };
  const borang = (x, k) => {
    const i = (id, t, v, m) => '<label class="lb">' + t + '<input class="in" id="' + id + '" inputmode="' + (m || 'decimal') + '" value="' + esc(v || '') + '"></label>', c = (id, t, v, n) => '<label class="ckk"><input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '><span>' + t + (n ? '<small>' + n + '</small>' : '') + '</span></label>';
    return '<form id="stF" class="brg">' + i('sP', 'Nama penuh (atas payslip)', k.penuh, 'text') + i('sB', 'Gaji pokok (RM)', k.basic) + '<div class="g2">' + i('sH', 'Elaun kedatangan (RM)', k.hadir) + i('sT', 'Elaun tetap (RM)', k.tetap) + '</div>' + i('sC', 'PCB sebulan (RM), kalau ada', k.pcb) + c('sK', 'Potong KWSP', k.kwsp) + c('sS', 'Potong PERKESO dan SIP', k.perkeso) + c('sL', 'LINDUNG 24 Jam (0.75%)', k.lindung, 'Sukarela. Matikan hanya kalau staf dah isi borang pelepasan PERKESO.') +
      '<label class="lb">Berkuat kuasa mulai<input class="in" type="month" id="sM" value="' + d.ini + '"></label><small>Gaji bulan sebelum ni tak berubah.</small><button class="btn gold">Simpan</button></form>' + (x.log.length > 1 ? '<details><summary>Sejarah kadar</summary>' + x.log.map(l => '<div class="lg"><small>' + blnNama(l.mula) + '</small><span>' + rm(l.basic) + (l.hadir ? ' + ' + rm(l.hadir) : '') + (l.tetap ? ' + ' + rm(l.tetap) : '') + '</span></div>').join('') + '</details>' : '');
  };
  page('<div class="view gj" style="max-width:760px">' + kepala('Setting gaji', 'Kadar baru hanya berkuat kuasa dari bulan yang dipilih.') + d.staf.map(kad).join('') +
    '<form class="card bt" id="stK"><h2 style="font-size:17px">Kadar dan cara kira</h2>' + d.set.map(x => '<label class="kst"><span>' + esc(x.n) + '</span><input class="in" data-k="' + x.k + '" ' + (x.t === 'number' ? 'inputmode="decimal"' : '') + ' value="' + esc(x.v) + '"></label>').join('') + '<button class="btn">Simpan kadar</button></form></div>');
  pasang('[data-e]', b => { ST.buka = ST.buka === b.dataset.e ? '' : b.dataset.e; stLukis(); });
  if ($('stF')) $('stF').onsubmit = async e => { e.preventDefault(); const v = id => $(id).value.trim(), c = id => $(id).checked; try { ST.d = await api('saveGajiStaf', ST.buka, {penuh: v('sP'), basic: v('sB'), hadir: v('sH'), tetap: v('sT'), pcb: v('sC'), kwsp: c('sK'), perkeso: c('sS'), lindung: c('sL'), mula: v('sM')}); ST.buka = ''; stLukis(); toast('Disimpan'); } catch (x) {} };
  $('stK').onsubmit = async e => { e.preventDefault(); const o = {}; document.querySelectorAll('#root [data-k]').forEach(i => { const s = d.set.find(x => x.k === i.dataset.k); if (String(s.v) !== i.value) o[s.k] = i.value; }); if (!Object.keys(o).length) return toast('Tiada perubahan'); try { ST.d = await api('saveGajiSet', o); stLukis(); toast('Disimpan'); } catch (x) {} };
}
