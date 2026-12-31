// Admin › Lawatan (V143): sejarah lawatan dari Log hari ni (Owner / Manager app › Utama). Pill ikut pihak (CKAPS, SSM…), tapis tahun / bulan.
// Data: Pusat 62_LogHari.gs (logLawatan). Log tanpa "Lawatan dari" tak masuk sini, tapi tetap nampak dalam Kalendar klinik.
const LW = {z: null, p: '', y: '', b: ''};
AV2.lawatan = async function () { LW.z = await api('logLawatan'); lwLukis(); };
function lwLukis() {
  const z = LW.z, A = z.list, ada = p => A.filter(x => x.pihak === p).length;
  const P = z.pihak.filter(p => ada(p)).concat(z.pihak.filter(p => !ada(p)));
  const Y = [...new Set(A.map(x => x.d.slice(0, 4)))].sort().reverse();
  const L = A.filter(x => (!LW.p || x.pihak === LW.p) && (!LW.y || x.d.slice(0, 4) === LW.y) && (!LW.b || x.d.slice(5, 7) === LW.b));
  page('<div class="view ad">' + admKp('Lawatan', 'Sejarah lawatan (CKAPS, SSM, Bomba…) dengan arahan dan teguran. Catat dalam app Owner atau Manager › Utama › 📝 Log hari ni, isi "Lawatan dari".') +
    '<section class="card"><div class="pills" style="margin:0 0 10px">' + ['<button class="pill dk' + (!LW.p ? ' on' : '') + '" data-lp="">Semua · ' + A.length + '</button>'].concat(P.map(p => '<button class="pill dk' + (LW.p === p ? ' on' : '') + '" data-lp="' + esc(p) + '"' + (ada(p) ? '' : ' style="opacity:.45"') + '>' + esc(p) + ' · ' + ada(p) + '</button>')).join('') + '</div>' +
    '<div class="row" style="gap:8px"><select class="in" id="lwY" style="width:150px"><option value="">Semua tahun</option>' + Y.map(y => '<option' + (y === LW.y ? ' selected' : '') + '>' + y + '</option>').join('') + '</select><select class="in" id="lwB" style="width:170px"><option value="">Semua bulan</option>' + BLN.map((b, i) => { const v = String(i + 1).padStart(2, '0'); return '<option value="' + v + '"' + (v === LW.b ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select><span class="small" style="flex:1;text-align:right">' + L.length + ' lawatan</span></div>' +
    '<div class="lw-l">' + (L.length ? L.map(x => '<div class="lw-r"><div class="lw-d"><b>' + Number(x.d.slice(8, 10)) + '</b><small>' + BLN[Number(x.d.slice(5, 7)) - 1] + ' ' + x.d.slice(0, 4) + '</small></div><div style="flex:1"><span class="chip dark">' + esc(x.pihak) + '</span> <small class="muted">' + esc(x.masa) + ' · dicatat oleh ' + esc(x.oleh || '—') + '</small><div class="lw-t">' + esc(x.t) + '</div></div></div>').join('') : '<div class="muted" style="padding:12px 0">Tiada lawatan untuk tapisan ni.</div>') + '</div>' +
    '<div class="small">Teguran yang sama setiap tahun? Pilih pill pihak tu dan tengok tahun-tahun lepas sebelum mereka datang.</div></section></div>');
  admOn('[data-lp]', b => { LW.p = b.dataset.lp; lwLukis(); });
  $('lwY').onchange = e => { LW.y = e.target.value; lwLukis(); };
  $('lwB').onchange = e => { LW.b = e.target.value; lwLukis(); };
}
