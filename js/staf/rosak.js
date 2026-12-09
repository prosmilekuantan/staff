// PROSmile Staf: lapor kerosakan / catatan (dari tugas hari ni atau bila-bila masa).
const TAHAP = [['Boleh tunggu', '#e7f6ee'], ['Segera', '#fff1d6'], ['Bahaya · stop guna', '#fdecea']];
let rk = {tahap: 0, foto: ''}, RK = [];
V.rosak = {async render() { rk = {tahap: 0, foto: ''}; RK = await api('listRosak'); rkDraw(); }};
function rkDraw() {
  const st = s => s === 'Selesai' ? 'ok' : s === 'Dalam tindakan' ? '' : 'dark';
  page(bar('Lapor kerosakan / catatan', 'Dari tugas hari ni atau bila-bila masa') + '<div class="view">' +
    '<div class="card"><label class="lb" for="rkT">Apa yang rosak?</label><textarea class="in" id="rkT" rows="3" maxlength="300" placeholder="cth. paip sinki surgery 2 bocor"></textarea>' +
    '<label class="lb">Tahap</label><div class="pills" id="rkL"></div>' +
    '<label class="up" id="rkBox" for="rkF">+ Gambar (pilihan)</label><input type="file" id="rkF" accept="image/*" hidden>' +
    '<button class="btn" onclick="rkSend()">Hantar kepada Dr</button></div>' +
    '<div class="small" style="font-weight:700;margin-top:6px">LAPORAN SAYA</div>' +
    (RK.length ? RK.map(x => '<div class="item"><span style="flex:1"><b>' + esc(x.t) + '</b><span class="small">Dilapor ' + esc(x.tarikh) + (x.nota ? ' · ' + esc(x.nota) : '') + '</span></span>' +
      '<span class="chip ' + st(x.status) + '">' + esc(x.status) + '</span></div>').join('') : '<div class="empty">Belum ada laporan.</div>') + '</div>');
  rkLv();
  pickPhoto('rkF', 'rkBox', u => rk.foto = u);
}
function rkLv() {
  $('rkL').innerHTML = TAHAP.map((x, i) => '<button class="pill' + (rk.tahap === i ? ' on' : '') + '" style="' + (rk.tahap === i ? 'background:' + x[1] : '') + '" onclick="rk.tahap=' + i + ';rkLv()">' + x[0] + '</button>').join('');
}
async function rkSend() {
  const t = $('rkT').value.trim();
  if (!t) { toast('Tulis apa yang rosak', true); return; }
  RK = await api('addRosak', t, TAHAP[rk.tahap][0], rk.foto);
  rk = {tahap: 0, foto: ''};
  toast('Dihantar kepada Dr'); rkDraw();
}
