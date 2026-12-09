// PROSmile Staf: serah tugas — nota untuk rakan sebahagian (cth. Kaunter shift seterusnya).
let SR = {bahagian: '', list: []};
V.serah = {async render() { SR = await api('listSerah'); srDraw(); }};
function srDraw() {
  const open = SR.list.filter(x => !x.oleh).length;
  page(bar('Serah tugas · ' + SR.bahagian, open + ' belum selesai') + '<div class="view">' +
    '<div class="card"><label class="lb" for="srN">Nota untuk rakan ' + esc(SR.bahagian) + '</label>' +
    '<textarea class="in" id="srN" rows="2" maxlength="300" placeholder="cth. Pn Aminah akan datang ambil resit pukul 4"></textarea>' +
    '<button class="btn" onclick="srAdd()">Tambah nota</button></div>' +
    (SR.list.length ? SR.list.map(x => '<button class="tick' + (x.oleh ? ' done' : '') + '" style="background:#fff;opacity:' + (x.oleh ? .6 : 1) + '" onclick="srDone(\'' + x.id + '\')"><span class="bx">' + (x.oleh ? '✓' : '') + '</span>' +
      '<span style="flex:1"><span class="v">' + esc(x.nota) + '</span><br><span class="small">' + esc(x.dari) + ' · ' + esc(x.tarikh.slice(8) + '/' + Number(x.tarikh.slice(5, 7))) +
      (x.oleh ? ' · selesai oleh ' + esc(x.oleh) : '') + '</span></span></button>').join('') : '<div class="empty">Tiada nota serah tugas.</div>') +
    '<div class="small">Tekan nota bila dah selesai. Nota selesai hilang selepas 3 hari.</div></div>');
}
async function srAdd() { const v = $('srN').value.trim(); if (!v) return; SR = await api('addSerah', v); srDraw(); srCount(); }
async function srDone(id) { SR = await api('doneSerah', id); srDraw(); srCount(); }
function srCount() { if (HOME) HOME.serah = SR.list.filter(x => !x.oleh).length; }
