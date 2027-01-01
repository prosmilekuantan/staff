// Lab · model 3D untuk Fixed dan Removable: technician tanda kalau print, baru dicaj. Server: Model.gs (Pusat BDL).
const MDL = {
  harga: (k, s) => Number(k.dept === 'Removable' ? s.mdlPenuh : s.mdlSeparuh),
  /** Boleh ditanda? Belum paste Model.gs, dah ada invois, atau borang lama (RM20 dah termasuk) = tak keluar. */
  boleh: (k, s) => !!s && s.mdlPenuh !== undefined && ['Fixed', 'Removable'].indexOf(k.dept) >= 0 && !k.inv && !(k.sub === 'cloud' && k.f && k.f.dept && !k.f.mdl) && (Number(k.rm) > 0 || !!k.redo),
  pilih: (k, s) => [[0, 'No model'], [1, '1 jaw · RM' + MDL.harga(k, s)], [2, '2 jaws · RM' + MDL.harga(k, s) * 2]],
  kata: k => !k.model ? 'Not marked yet' : k.model.n ? k.model.teks + ' · RM' + k.model.rm : 'No model printed',
  simpan: (k, n) => labApi('kesModel', k.kod, n),
  /** Soalan satu kali. Pulang data baru dari server, atau null kalau batal. */
  tanya: (k, s, sebab) => new Promise((ok, gagal) => {
    let jwb = null; const d = labLapis('<h2>3D model printed?</h2><p>' + labE(k.kod + ' · ' + k.p) + '<br>' + labE(sebab || (k.dept === 'Removable' ? 'Full arch, charged per jaw.' : 'Half arch, charged per jaw.')) + '</p><div style="display:grid;gap:8px" class="lbB">' + MDL.pilih(k, s).map(x => '<button style="min-height:50px" data-mn="' + x[0] + '"' + ((k.model || {}).n === x[0] ? ' class="g"' : '') + '>' + x[1] + '</button>').join('') + '</div><div class="lbR"></div><div class="lbB"><button data-x>Cancel</button></div>', () => ok(jwb));
    d.querySelector('[data-x]').onclick = d.tutup; d.querySelectorAll('[data-mn]').forEach(b => b.onclick = async () => { d.querySelectorAll('button').forEach(x => x.disabled = true); try { jwb = await MDL.simpan(k, +b.dataset.mn); d.tutup(); } catch (e) { d.querySelector('.lbR').textContent = e.message; d.querySelectorAll('button').forEach(x => x.disabled = false); } });
  })
};
