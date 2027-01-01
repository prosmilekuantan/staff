// Lab · invois: jana, lihat, PDF. SATU fungsi untuk tiga tempat (Lab staff, Pusat Lab, Daily sale Ruby).
// Server pastikan satu kes = satu invois. Kalau orang lain dah jana, invois yang sama dibuka.

/** Jana invois untuk satu kes. k = {kod, p, sum, rm, dal}. Pulang {inv, sedia} atau null (batal). */
LabInv.jana = async function (k) {
  const o = {kod: k.kod};
  if (typeof MDL !== 'undefined') {   // Fixed / Removable: pastikan model ditanda dulu supaya tak tertinggal caj
    const pl = typeof PLB !== 'undefined' && PLB.d, s = pl ? PLB.d.set : LAB.set, p = k.sub !== undefined ? k : pl ? PLB.d.kes.find(x => x.kod === k.kod) : null;
    if (p && !p.model && !p.redo && MDL.boleh(p, s)) { const d = await MDL.tanya(p, s, 'Not marked yet. Choose before the invoice goes out.'); if (!d) return null; if (pl) PLB.terima(d); }
  }
  if (!k.dal) { const a = await labTanya('Courier cost', k.p + ' · one courier cost for the whole shipment. Enter 0 if none.', [{k: 'kurier', l: 'Courier (RM)', t: 'number', ph: '0.00'}], 'Issue invoice'); if (!a) return null; o.kurier = a.kurier; }
  for (;;) {
    try { return await labApi('invJana', o); }
    catch (e) {
      if (String(e.message).indexOf('HARGA_KOSONG') < 0) throw e;
      const a = await labTanya('Price is empty', k.kod + ' · ' + k.p + ' · ' + k.sum, [{k: 'rm', l: 'Lab fee (RM)', t: 'number', min: 0.01, ph: 'e.g. 200'}], 'Issue invoice'); if (!a) return null; o.rm = a.rm;
    }
  }
};
/** Kerja lab yang tiada kes dalam sistem. a = {p, dr, email, sum, rm} (nilai awal) */
LabInv.janaTerus = async function (a, senaraiDr) {
  a = a || {}; const F = [{k: 'p', l: 'Patient', v: a.p}, senaraiDr && senaraiDr.length ? {k: 'dr', l: 'Doctor', v: a.dr, o: senaraiDr} : {k: 'dr', l: 'Doctor', v: a.dr}, {k: 'sum', l: 'Work', v: a.sum, ph: 'e.g. Crown 36 3D printed'}, {k: 'rm', l: 'Lab fee (RM)', t: 'number', min: 0.01, v: a.rm}];
  const o = await labTanya('Invoice without a case', 'Use this only when the doctor did not submit the case in the app.', F, 'Issue invoice'); if (!o) return null;
  return labApi('invJanaTerus', Object.assign({email: a.email || ''}, o));
};
LabInv.langkah = v => v.dal ? [['Issued', labTk(v.t), 1], ['Deducted from Dr', v.tolak ? 'sale ' + labTk(v.tolak.t) : '', !!v.tolak], ['Paid 8065 → 0244', v.byr ? labTk(v.byr.t) : '', v.st === 'bayar']] : [['Issued', labTk(v.t), 1], ['Slip', v.slip ? labTk(v.slip.t) : '', !!v.slip || v.st === 'bayar'], ['Paid', v.byr ? labTk(v.byr.t) : '', v.st === 'bayar']];
LabInv.status = v => v.st === 'batal' ? ['Cancelled', '#eee', '#444'] : v.st === 'bayar' ? ['Paid', '#dcfce7', '#166534'] : v.dal ? (v.tolak ? ['Deducted, not paid', '#e0e7ff', '#3730a3'] : ['Not deducted yet', '#fff7e0', '#7a3d0a']) : v.slip ? ['Slip to verify', '#e0e7ff', '#3730a3'] : ['Unpaid', '#fff7e0', '#7a3d0a'];

/** Papar satu invois. aksi = [{n, g, fn}] butang tambahan. */
LabInv.lihat = function (v, aksi, bank) {
  const st = LabInv.status(v), A = aksi || [];
  const d = labLapis('<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h2>' + labE(v.no) + '</h2><p style="margin:0">' + labE(labTk(v.t)) + ' · ' + labE(v.dal ? 'PROSmile Kuantan' : v.klinik) + ' · ' + labE(v.dr) + '</p></div><span style="background:' + st[1] + ';color:' + st[2] + ';border-radius:99px;padding:5px 11px;font-weight:800;font-size:12.5px;white-space:nowrap">' + st[0] + '</span></div>' +
    '<table class="lbI">' + v.baris.map(b => '<tr><td><b>' + labE(b.p) + '</b><br><small>' + labE((b.kod ? b.kod + ' · ' : '') + b.sum) + '</small></td><td>' + labRM(b.rm) + '</td></tr>').join('') + (v.kurier ? '<tr><td>Courier</td><td>' + labRM(v.kurier) + '</td></tr>' : '') + '<tr><td><b>Total</b></td><td style="font-size:17px">' + labRM(v.jum) + '</td></tr></table>' +
    '<ul class="lbG">' + LabInv.langkah(v).map(x => '<li>' + (x[2] ? '✓ <b>' : '○ ') + x[0] + (x[2] ? '</b>' : '') + (x[1] ? ' · ' + labE(x[1]) : '') + '</li>').join('') + (v.sebab ? '<li>Cancelled: ' + labE(v.sebab) + '</li>' : '') + '<li>Issued by ' + labE(v.oleh) + '</li></ul>' + (bank ? '<p style="background:#fff7e0;border-radius:12px;padding:10px 12px;white-space:pre-line"><b>Pay to</b>\n' + labE(bank) + '\nReference: <b>' + labE(v.no) + '</b></p>' : '') + '<div class="lbR"></div>' +
    '<div class="lbB"><button data-x>Close</button><button data-p>Share PDF</button>' + A.map((a, i) => '<button data-a="' + i + '" class="' + (a.g || '') + '">' + labE(a.n) + '</button>').join('') + '</div>');
  const ralat = m => { d.querySelector('.lbR').textContent = m; };
  d.querySelector('[data-x]').onclick = d.tutup; d.querySelector('[data-p]').onclick = e => { e.target.textContent = 'Preparing…'; LabInv.pdf(v).then(m => { if (m) ralat(m); }, x => ralat(x.message)).then(() => { e.target.textContent = 'Share PDF'; }); };
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { b.disabled = true; try { if (await A[b.dataset.a].fn(v) !== false) d.tutup(); } catch (x) { ralat(x.message); } b.disabled = false; });
};
LabInv.pdf = async function (v) {
  if (labLatihOn()) return 'Practice mode: the PDF is made only with real data.';
  const bin = atob(await labApi('invPdf', v.no)), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const f = new File([u], v.no + '.pdf', {type: 'application/pdf'});
  if (navigator.canShare && navigator.canShare({files: [f]})) { try { await navigator.share({files: [f], title: v.no}); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); return 'PDF downloaded';
};
/** Nama sama? (Kumodent nama penuh, app kadang nama pendek) → skor 0 hingga 3 */
const LAB_UMUM = 'bin binti bte bt al a/l a/p anak patient muhammad muhamad mohamad mohammad mohamed mohd muhd ahmad nur nurul noor siti abdul abd syed sharifah wan nik'.split(' ');   // nama biasa: tak cukup untuk kata orang yang sama
LabInv.sama = (a, b) => {
  const N = s => String(s || '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(), na = N(a), nb = N(b);
  if (!na || !nb) return 0;
  if (na === nb || (' ' + nb + ' ').indexOf(' ' + na + ' ') === 0 || (' ' + na + ' ').indexOf(' ' + nb + ' ') === 0) return na.indexOf(' ') > 0 && nb.indexOf(' ') > 0 || na === nb ? 3 : LAB_UMUM.indexOf(na.split(' ')[0]) < 0 ? 2 : 0;
  const P = s => s.split(' ').filter(x => x.length > 2 && LAB_UMUM.indexOf(x) < 0), A = P(na), B = P(nb);
  return Math.min(3, A.filter(x => B.some(y => y === x || x.length > 3 && y.indexOf(x) === 0 || y.length > 3 && x.indexOf(y) === 0)).length);
};
