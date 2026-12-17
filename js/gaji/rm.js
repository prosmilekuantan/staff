// Gaji: alat kongsi (Gaji Staf untuk owner, Transfer untuk Manager, Gaji saya untuk staf).
const rm = v => (v < 0 ? '− ' : '') + 'RM ' + Math.abs(Number(v) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const BLP = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const blnNama = b => BLP[Number(b.slice(5, 7)) - 1] + ' ' + b.slice(0, 4);
const blnGeser = (b, n) => { const p = b.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 7); };
const tkhP = s => s ? Number(s.slice(8, 10)) + ' ' + BLP[Number(s.slice(5, 7)) - 1].slice(0, 3) + ' ' + s.slice(0, 4) : '';
/** Jadual pendapatan / potongan satu payslip. */
function slipHtml(k, klinik) {
  const j = (t, l, jum, n) => '<div class="sl"><h4>' + t + '</h4>' + l.map(x => '<div><span>' + esc(x[0]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</span><b>' + rm(x[1]) + '</b></div>').join('') + '<div class="j"><span>' + n + '</span><b>' + rm(jum) + '</b></div></div>';
  return j('Pendapatan', k.masuk, k.jm, 'Jumlah pendapatan') + j('Potongan', k.keluar, k.jk, 'Jumlah potongan') + '<div class="net"><span>Gaji bersih</span><b>' + rm(k.net) + '</b></div>' + (klinik ? '<div class="kln">' + j('Klinik bayar tambahan (bukan potong staf)', k.klinik, k.jc, 'Jumlah caruman klinik') + '</div>' : '');
}
const slipPdf = async (bulan, email) => slipSimpan(await api('payslipPdf', bulan, email || ''));
function slipSimpan(f) {
  const bin = atob(f.b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], {type: 'application/pdf'})); a.download = f.nama; document.body.appendChild(a); a.click(); a.remove();
}
/** Pilih gambar → kecilkan → dataURL (jimat data dan masa). */
function pilihGambar(input, cb) {
  input.onchange = () => {
    const f = input.files[0]; if (!f) return; const img = new Image();
    img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); cb(c.toDataURL('image/jpeg', 0.75)); };
    img.onerror = () => toast('Pilih fail gambar', true); img.src = URL.createObjectURL(f);
  };
}
const chipM = s => '<span class="cs ' + ({Menunggu: 'y', Lulus: 'g', 'Dah transfer': 'g', Ditolak: ''}[s] || '') + '">' + s + '</span>';
