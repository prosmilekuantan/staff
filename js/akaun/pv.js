// Accounting › Expenses › Payment voucher (V131): bayaran keluar tanpa invois (Gaji Dr, Locum, Komisen, Lain-lain).
// Gaji Dr: pilih Dr + tempoh (1–15 / 16–akhir / sebulan), untick hari yang tak dimasukkan, Jana PV. Owner semak jumlah = Maybank. Ruby tekan Dah bayar (+ resit).
const PV = {f: {bln: '', jenis: '', st: '', q: ''}, d: null, drs: null, baru: false, j: 'Gaji Dr', dr: '', tp: 'a', draf: null, pil: {}, resit: {}};
const pvRM = v => 'RM ' + Number(v || 0).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const pvHujung = b => { const y = +b.slice(0, 4), m = +b.slice(5, 7); return b + '-' + String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0'); };
function pvTempoh() { const b = PV.f.bln || new Date().toISOString().slice(0, 7); return PV.tp === 'a' ? [b + '-01', b + '-15'] : PV.tp === 'b' ? [b + '-16', pvHujung(b)] : [b + '-01', pvHujung(b)]; }
AV.pv = async () => {
  if (!PV.f.bln) PV.f.bln = new Date().toISOString().slice(0, 7);
  PV.d = await api('pvSenarai', PV.f); if (!PV.drs) PV.drs = await api('pvDrSenarai').catch(() => []); pvLukis();
};
function pvLukis() {
  const d = PV.d, L = d.list;
  const fil = '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><input class="in" type="month" id="pvB" value="' + PV.f.bln + '" style="width:170px">' +
    '<select class="in" id="pvJ" style="width:150px"><option value="">Semua jenis</option>' + d.jenis.map(j => '<option' + (PV.f.jenis === j ? ' selected' : '') + '>' + j + '</option>').join('') + '</select>' +
    '<select class="in" id="pvS" style="width:150px"><option value="">Semua status</option><option' + (PV.f.st === 'Belum bayar' ? ' selected' : '') + '>Belum bayar</option><option' + (PV.f.st === 'Dah bayar' ? ' selected' : '') + '>Dah bayar</option></select>' +
    '<input class="in" id="pvQ" placeholder="Cari no PV / nama" value="' + esc(PV.f.q) + '" style="flex:1;min-width:160px"><button class="btn gold" id="pvBaruB">+ PV baru</button></div>';
  const ring = '<section class="card"><div class="akk"><span>Jumlah PV</span><b>' + pvRM(d.jum) + '</b></div><div class="akk"><span>Belum bayar</span><b style="color:#b45309">' + pvRM(d.belum) + '</b></div><div class="akk"><span>Bilangan</span><b>' + L.length + '</b></div></section>';
  const jad = '<section class="card" style="overflow-x:auto"><div class="bbj"><table><thead><tr><th>No PV</th><th>Tarikh</th><th>Jenis</th><th>Penerima</th><th>Tempoh</th><th class="r">Jumlah</th><th>Status</th><th></th></tr></thead><tbody>' +
    (L.length ? L.map(x => '<tr><td><b>' + esc(x.no) + '</b></td><td>' + esc(x.t) + '</td><td>' + esc(x.jenis) + '</td><td>' + esc(x.nama) + (x.nota ? '<div class="small">' + esc(x.nota) + '</div>' : '') + '</td>' +
      '<td>' + (x.mula ? esc(x.mula.slice(8) + '/' + x.mula.slice(5, 7) + '–' + x.akhir.slice(8) + '/' + x.akhir.slice(5, 7)) + '<div class="small">' + x.hari.length + ' hari</div>' : '-') + '</td><td class="r"><b>' + pvRM(x.rm) + '</b></td>' +
      '<td>' + (x.st === 'Dah bayar' ? '<span class="chip ok">✓ ' + esc(x.bayar) + '</span>' + (x.resit ? ' <a target="_blank" href="' + esc(x.resit) + '">resit</a>' : '') : '<span class="chip" style="background:#fef3c7;color:#92400e">Belum bayar</span>') + '</td>' +
      '<td>' + (x.st === 'Dah bayar' ? '' : '<label class="btn sm ghost" style="cursor:pointer">📎 Resit<input type="file" accept="image/*,application/pdf" hidden data-rs="' + esc(x.no) + '"></label> <button class="btn sm gold" data-by="' + esc(x.no) + '">Dah bayar</button> <button class="btn sm ghost" data-bu="' + esc(x.no) + '">Buang</button>' + (PV.resit[x.no] ? '<div class="small">✓ resit dipilih</div>' : '')) + '</td></tr>').join('')
      : '<tr><td colspan="8" class="small">Tiada PV untuk tapisan ni.</td></tr>') + '</tbody></table></div></section>';
  page('<div class="view gj ds">' + akKp('Payment voucher', 'Bayaran keluar tanpa invois: gaji Dr, locum, komisen, lain-lain. Jumlah PV = jumlah dibayar dalam Maybank.') + fil + (PV.baru ? pvBorang() : '') + ring + jad + pvKitarUI() + '</div>');
  $('pvB').onchange = e => { PV.f.bln = e.target.value; PV.draf = null; AV.pv(); }; $('pvJ').onchange = e => { PV.f.jenis = e.target.value; AV.pv(); }; $('pvS').onchange = e => { PV.f.st = e.target.value; AV.pv(); };
  $('pvQ').onchange = e => { PV.f.q = e.target.value.trim(); AV.pv(); }; $('pvBaruB').onclick = () => { PV.baru = !PV.baru; pvLukis(); };
  document.querySelectorAll('[data-by]').forEach(b => b.onclick = async () => { const no = b.dataset.by; if (!confirm('Tanda ' + no + ' dah dibayar dalam Maybank?')) return; PV.d = await api('pvBayar', no, PV.resit[no] || '', ''); delete PV.resit[no]; toast(no + ' dah bayar · masuk Ledger'); AV.pv(); });
  document.querySelectorAll('[data-bu]').forEach(b => b.onclick = async () => { if (!confirm('Buang ' + b.dataset.bu + '?')) return; await api('pvBuang', b.dataset.bu); AV.pv(); });
  document.querySelectorAll('[data-rs]').forEach(i => i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { PV.resit[i.dataset.rs] = r.result; pvLukis(); }; r.readAsDataURL(f); });
  document.querySelectorAll('[data-kt]').forEach(s => s.onchange = async () => { PV.drs = await api('pvKitarSimpan', s.dataset.kt, s.value); toast('Kitar bayaran disimpan'); });
  pvPasang();
}
function pvBorang() {
  const drs = PV.drs || [], dr = drs.find(x => x.e === PV.dr), tp = pvTempoh();
  let h = '<section class="card" style="border:2px solid #d4af37"><h3>PV baru</h3><div class="row" style="gap:8px;flex-wrap:wrap">' + ['Gaji Dr', 'Locum', 'Komisen', 'Lain-lain'].map(j => '<button class="pill' + (PV.j === j ? ' on' : '') + '" data-pj="' + j + '">' + j + '</button>').join('') + '</div>';
  if (PV.j === 'Gaji Dr') {
    h += '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><select class="in" id="pvDr" style="width:240px"><option value="">Pilih Dr…</option>' + drs.map(x => '<option value="' + esc(x.e) + '"' + (PV.dr === x.e ? ' selected' : '') + '>' + esc(x.nama) + ' · ' + (x.kitar === '2x' ? '2x sebulan' : 'bulanan') + '</option>').join('') + '</select>' +
      [['a', '1–15'], ['b', '16–akhir'], ['c', 'Sebulan']].map(z => '<button class="pill' + (PV.tp === z[0] ? ' on' : '') + '" data-tp="' + z[0] + '">' + z[1] + '</button>').join('') + '<span class="small">' + tp[0] + ' hingga ' + tp[1] + '</span></div>';
    if (dr && !PV.draf) h += '<div class="small" style="margin-top:8px">Memuatkan hari kerja…</div>';
    if (PV.draf) {
      const H = PV.draf.hari, jum = H.filter(x => PV.pil[x.t]).reduce((a, x) => a + x.earn, 0);
      h += '<div class="bbj" style="margin-top:10px"><table><thead><tr><th></th><th>Tarikh</th><th>Status semakan Dr</th><th class="r">Sales</th><th class="r">Earning</th></tr></thead><tbody>' +
        (H.length ? H.map(x => '<tr' + (x.pv ? ' style="opacity:.5"' : '') + '><td>' + (x.pv ? '' : '<input type="checkbox" data-pl="' + x.t + '"' + (PV.pil[x.t] ? ' checked' : '') + '>') + '</td><td>' + esc(x.t) + '</td><td>' + esc(x.pv ? 'dah dalam ' + x.pv : x.status) + '</td><td class="r">' + pvRM(x.sale) + '</td><td class="r"><b>' + pvRM(x.earn) + '</b></td></tr>').join('') : '<tr><td colspan="5" class="small">Tiada hari kerja dalam tempoh ni.</td></tr>') +
        '<tr class="t"><td colspan="4">Jumlah PV</td><td class="r">' + pvRM(jum) + '</td></tr></tbody></table></div>';
    }
  } else {
    h += '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><input class="in" id="pvNm" placeholder="Nama penerima" style="flex:1;min-width:200px"><input class="in" id="pvRm" type="number" step="0.01" placeholder="Jumlah RM" style="width:150px"></div>';
  }
  return h + '<input class="in" id="pvNt" placeholder="Nota (pilihan)" style="margin-top:8px"><div class="row" style="gap:8px;margin-top:10px"><button class="btn gold" id="pvJana">Jana PV</button><button class="btn ghost" id="pvBatal">Batal</button></div></section>';
}
function pvPasang() {
  document.querySelectorAll('[data-pj]').forEach(b => b.onclick = () => { PV.j = b.dataset.pj; pvLukis(); });
  document.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { PV.tp = b.dataset.tp; PV.draf = null; pvDraf(); });
  if ($('pvDr')) $('pvDr').onchange = e => { PV.dr = e.target.value; const x = (PV.drs || []).find(z => z.e === PV.dr); if (x) PV.tp = x.kitar === '2x' ? (new Date().getDate() > 15 ? 'b' : 'a') : 'c'; PV.draf = null; pvDraf(); };
  document.querySelectorAll('[data-pl]').forEach(c => c.onchange = () => { PV.pil[c.dataset.pl] = c.checked; pvLukis(); });
  if ($('pvBatal')) $('pvBatal').onclick = () => { PV.baru = false; PV.draf = null; pvLukis(); };
  if ($('pvJana')) $('pvJana').onclick = async () => {
    const tp = pvTempoh(), o = {jenis: PV.j, nota: $('pvNt').value};
    if (PV.j === 'Gaji Dr') Object.assign(o, {e: PV.dr, mula: tp[0], akhir: tp[1], hari: Object.keys(PV.pil).filter(t => PV.pil[t])}); else Object.assign(o, {nama: $('pvNm').value, rm: $('pvRm').value});
    PV.d = await api('pvSimpan', o); PV.baru = false; PV.draf = null; PV.pil = {}; toast('PV dijana · semak jumlah, bayar dalam Maybank'); AV.pv();
  };
}
async function pvDraf() {
  pvLukis(); if (!PV.dr) return; const tp = pvTempoh(); PV.draf = await api('pvDrDraf', PV.dr, tp[0], tp[1]); PV.pil = {}; PV.draf.hari.forEach(x => { if (!x.pv) PV.pil[x.t] = true; }); pvLukis();
}
function pvKitarUI() {
  const drs = PV.drs || []; if (!drs.length) return '';
  return '<details class="card"><summary><b>⚙ Kitar bayaran Dr</b> <span class="small">(bulanan atau 2x sebulan: 1–15, 16–akhir)</span></summary><div class="bbj"><table>' + drs.map(x => '<tr><td>' + esc(x.nama) + '</td><td><select class="in" data-kt="' + esc(x.e) + '"><option value="bulan"' + (x.kitar !== '2x' ? ' selected' : '') + '>Bulanan</option><option value="2x"' + (x.kitar === '2x' ? ' selected' : '') + '>2x sebulan</option></select></td></tr>').join('') + '</table></div></details>';
}
