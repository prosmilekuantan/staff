// PROSmile: Kalendar klinik › Ubah jadual staf (owner dan Manager). Macam Kumodent:
// Status (Kerja / RD / Luar klinik) · Tempat (Counter / Surgery / Lab / Manager) · Masa · "Hari ni sahaja" atau "Setiap <hari> mulai <tarikh>".
// Luar klinik = rekod Kerja luar sepanjang masa kerja (terus lulus, tanpa clock in / out).
let klU = null;
function klUbahBuka(e) {
  const o = e ? RH.org.find(z => z.e === e) : null, m = o && o.masa && o.masa.indexOf('–') > 0 ? o.masa.split('–') : ['', ''];
  klU = o ? {e: o.e, n: o.n, win: o.win, st: o.st === 'Kerja' ? (o.gerak.some(g => g.j === 'Kerja luar') ? 'Luar' : 'Kerja') : 'RD', t: o.t || '', asal: o.cover ? o.cover.replace('cover dari ', '') : o.tn, mula: m[0], tamat: m[1], skop: 'hari'} : {e: ''};
  klB = null; klMod = 'ubah'; klDraw(); klAtas();
}
function klUbahHtml() {
  const U = klU, hari = klHari(klSel);
  if (!U.e) return '<div class="card ub" id="kUb"><h3>Ubah jadual siapa?</h3><div class="small">' + esc(hari + ', ' + tarikh(klSel)) + '</div><div class="pills" style="margin-top:10px">' +
    RH.org.filter(o => o.e).map(o => '<button class="pill" data-up="' + esc(o.e) + '">' + esc(o.n) + '</button>').join('') + '</div><div class="ka" style="margin-top:12px"><button class="btn ghost" data-ux="1">Batal</button></div></div>';
  const P = (k, l, v) => '<button class="pill' + (U[k] === v ? ' on' : '') + '" data-u' + k + '="' + esc(v) + '">' + esc(l) + '</button>';
  return '<div class="card ub" id="kUb"><h3>Ubah jadual ' + esc(U.n) + '</h3><div class="small">' + esc(hari + ', ' + tarikh(klSel)) + '</div>' +
    '<div class="lb2">STATUS</div><div class="pills">' + P('st', 'Kerja', 'Kerja') + P('st', 'RD', 'RD') + P('st', 'Luar klinik', 'Luar') + '</div>' +
    (U.st === 'RD' ? '' : (U.st === 'Kerja' ? '<div class="lb2">TEMPAT</div><div class="pills">' + RH.tempat.filter(t => U.win === 'dr' ? /^S/.test(t.k) : true).map(t => P('t', t.n, t.k)).join('') + '</div>' + (U.asal ? '<div class="small">Asal ' + esc(U.n) + ': ' + esc(U.asal) + '</div>' : '') : '') +
      '<div class="lb2">MASA</div><div class="jm"><label class="lb">Mula<input class="in" id="uM" inputmode="decimal" placeholder="9.45" value="' + esc(U.mula) + '"></label><label class="lb">Tamat<input class="in" id="uT" inputmode="decimal" placeholder="6.45" value="' + esc(U.tamat) + '"></label></div>' +
      '<div class="small">' + (U.st === 'Luar' ? 'Direkod sebagai Kerja luar, tanpa clock in dan clock out.' : 'Clock out lepas masa tamat dikira OT.') + '</div>') +
    (U.st === 'Luar' ? '' : '<div class="lb2">PERUBAHAN NI UNTUK</div><div class="op"><button data-us="hari" class="' + (U.skop === 'hari' ? 'on' : '') + '"><b>Hari ni sahaja</b><small>' + esc(klPk(klSel)) + '. Jadual ' + esc(hari) + ' lain kekal.</small></button>' +
      '<button data-us="minggu" class="' + (U.skop === 'minggu' ? 'on' : '') + '"><b>Setiap ' + esc(hari) + ' mulai ' + esc(klPk(klSel)) + '</b><small>Corak mingguan ' + esc(U.n) + ' berubah.</small></button></div>') +
    '<div class="ka" style="margin-top:12px"><button class="btn ghost" data-ux="1">Batal</button><button class="btn gold" data-uv="1">Simpan</button></div></div>';
}
function klUbahPasang() {
  const el = $('kUb'); if (!el) return;
  const baca = () => { if ($('uM')) { klU.mula = $('uM').value.trim(); klU.tamat = $('uT').value.trim(); } };
  el.querySelectorAll('[data-up]').forEach(b => b.onclick = () => klUbahBuka(b.dataset.up));
  el.querySelectorAll('[data-ust]').forEach(b => b.onclick = () => { baca(); klU.st = b.dataset.ust; klDraw(); });
  el.querySelectorAll('[data-ut]').forEach(b => b.onclick = () => { baca(); klU.t = b.dataset.ut; klDraw(); });
  el.querySelectorAll('[data-us]').forEach(b => b.onclick = () => { baca(); klU.skop = b.dataset.us; klDraw(); });
  el.querySelector('[data-ux]').onclick = () => { klMod = ''; klU = null; klDraw(); };
  const sv = el.querySelector('[data-uv]'); if (!sv) return;
  sv.onclick = async () => {
    baca(); const U = klU, masa = U.mula && U.tamat ? U.mula + '-' + U.tamat : '';
    if (U.st === 'Luar' && !masa) return toast('Isi masa mula dan tamat', true);
    $('busy').classList.add('on');
    try {
      if (U.st === 'Luar') { await psApi('pusat', 'gerakMohon', [{tarikh: klSel, email: U.e, jenis: 'Kerja luar', dari: U.mula, hingga: U.tamat, sebab: 'Luar klinik', tin: true, tout: true}]); RH = await psApi('pusat', 'rosterHari', [klSel]); }
      else RH = await psApi('pusat', 'rosterUbah', [{email: U.e, tarikh: klSel, status: U.st, tempat: U.t, masa: masa, skop: U.skop}]);
      klMod = ''; klU = null; toast('Disimpan. ' + (RH.amaran.length ? 'Selepas ubah: ' + RH.amaran[0] : 'Selepas ubah: semua cukup orang.'));
      RB = KL = await psApi('pusat', 'rosterBulan', [KL.ym]); klDraw();
    } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  };
}
