// PROSmile Staf: borang lewat datang — sebab + bukti (wajib). Dr semak.
const SEBAB = ['Jalan jem', 'Hal keluarga', 'Lain-lain'];
let lw = {sebab: 0, foto: ''};
V.lewat = {async render() {
  const h = HOME || await loadHome(), x = h.hadir, L = h.late;
  if (!x || !(x.lewat > 0)) { go('utama'); return; }
  lw = {sebab: 0, foto: ''};
  const over = x.lewat > L.maxMin, used = Math.min(L.used, L.max);
  page(bar('Lewat datang', 'Clock in ' + jam(x.masuk) + ' · lewat ' + x.lewat + ' minit') + '<div class="view">' +
    '<div class="card"><h3>Kelonggaran lewat ' + esc(BULAN[Number(h.date.slice(5, 7)) - 1]) + '<span class="chip ' + (L.used > L.max ? 'red' : '') + '">' + L.used + ' / ' + L.max + '</span></h3>' +
    '<div class="meter">' + Array.from({length: L.max}, (_, i) => '<i class="' + (i < used ? 'on' : '') + '"></i>').join('') + '</div>' +
    '<div class="small">Maksimum ' + L.maxMin + ' minit setiap kali. Lebih ' + L.max + ' kali sebulan = <b>elaun kedatangan hilang</b>. Lewat lebih ' + L.maxMin + ' minit: Dr putuskan sama ada sebab diterima.</div>' +
    (over ? '<div class="chip red" style="margin:0">Lewat lebih ' + L.maxMin + ' minit — Dr akan putuskan</div>' : '') + '</div>' +
    '<div class="card"><label class="lb">Sebab</label><div class="pills" id="sbb"></div>' +
    '<label class="lb" for="nota">Keterangan (pilihan)</label><input class="in" id="nota" maxlength="120" placeholder="cth. kemalangan di Jalan Gambang">' +
    '<label class="up" id="fbox" for="foto">+ Upload bukti (gambar Waze / jem / lain-lain)</label><input type="file" id="foto" accept="image/*" hidden></div>' +
    '<button class="btn" onclick="hantarLewat()">Hantar kepada Dr</button></div>');
  sebabDraw();
  pickPhoto('foto', 'fbox', u => lw.foto = u);
}};
function sebabDraw() {
  $('sbb').innerHTML = SEBAB.map((t, i) => '<button class="pill' + (lw.sebab === i ? ' on' : '') + '" onclick="lw.sebab=' + i + ';sebabDraw()">' + t + '</button>').join('');
}
async function hantarLewat() {
  if (!lw.foto) { toast('Sila upload bukti', true); return; }
  await api('submitLate', SEBAB[lw.sebab], $('nota').value.trim(), lw.foto);
  await loadHome();
  toast('Dihantar. Keputusan Dr akan keluar di Updates.');
  location.replace('#utama');
}
