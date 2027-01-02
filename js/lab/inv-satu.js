// Lab · invois: jana, lihat, PDF. SATU fungsi untuk tiga tempat (Lab staff, Pusat Lab, Daily sale Ruby).
// Server pastikan satu kes = satu invois. Kalau orang lain dah jana, invois yang sama dibuka.

/** Ada apa-apa nak diisi? PROSmile dengan harga lengkap dan tiada soalan model = terus jana. */
LabInv.tanya = (k, s) => !k.dal || !(Number(k.rm) > 0) && !k.redo || typeof MDL !== 'undefined' && MDL.boleh(k, s);
/** Jana invois. Satu borang: harga kes, model 3D, dan shipping fee. k = kes, D = {kes, shp, set} kalau dah ada dalam skrin. Kes yang dihantar sekali keluar dalam satu invois. */
LabInv.jana = async function (k, D) {
  if (k.inv) return labApi('invJana', {kod: k.kod}); D = D || (typeof PLB !== 'undefined' && PLB.d) || await labApi('labMuat');
  const s = D.set || {}, asal = D.kes.find(x => x.kod === k.kod) || k, sh = !asal.dal && (D.shp || []).find(x => x.st === 'ready' && (x.kes || []).indexOf(k.kod) >= 0), K = sh ? sh.kes.map(kod => D.kes.find(x => x.kod === kod)).filter(Boolean) : [asal];
  if (!asal.dal && !asal.aligner && !sh) throw new Error('Outside clinic: dispatch the case first, then issue the invoice');
  if (!LabInv.tanya(asal, s)) return labApi('invJana', {kod: k.kod});
  const a = await LabInv.borang(K, s, sh); if (!a) return null; const o = {kod: k.kod}; if (!asal.dal) o.kurier = a.kurier;
  for (const x of a.K) if (x.ubah) { if (x.m) await MDL.simpan(x.k, x.m, s, x.rm); else if (s.mdlV) await labApi('kesModel', x.k.kod, {r: '', rm: x.rm}); else o.rm = x.rm; }
  return labApi('invJana', o);
};
LabInv.borang = (K, s, sh) => new Promise(ok => {
  const mdl = typeof MDL !== 'undefined', luar = !K[0].dal, X = K.map(k => ({k: k, m: mdl && MDL.boleh(k, s) ? MDL.mula(k) : null, asas: mdl ? MDL.asas(k) : Number(k.rm) || 0, rm: ''})), st = {kurier: sh && /^Self pickup/.test(sh.cara || '') ? '0' : ''}; if (mdl) MDL.css(); let jwb = null;
  const d = labLapis('<h2>Issue invoice</h2><p>' + labE(K[0].dr + ' · ' + (luar ? K[0].klinik : 'PROSmile')) + (K.length > 1 ? '<br><b>' + K.length + ' cases shipped together, 1 invoice, 1 shipping fee</b>' : '') + '</p><div data-isi></div><div class="ivJ"><span>Total</span><b data-jum></b></div><div class="lbR"></div><div class="lbB"><button data-x>Cancel</button><button class="g" data-ok>Issue invoice</button></div>', () => ok(jwb)), q = z => d.querySelector(z), num = v => String(v).trim() !== '' && Number(v) >= 0;
  const kira = () => { const j = X.reduce((a, x) => a + (x.asas || Number(x.rm) || 0) + (x.m ? MDL.rm(x.m, s) : 0), 0) + (luar ? Number(st.kurier) || 0 : 0), kurang = X.some(x => x.m && !MDL.siap(x.m)) ? 'Answer: 3D model printed?' : X.some(x => !(x.asas > 0) && !x.k.redo && !(Number(x.rm) > 0)) ? 'Fill in the lab fee' : luar && !num(st.kurier) ? 'Fill in the shipping fee. Enter 0 if none' : ''; q('[data-jum]').textContent = labRM(j); q('[data-ok]').disabled = !!kurang; q('.lbR').textContent = kurang; };
  const lukis = () => {
    q('[data-isi]').innerHTML = X.map((x, i) => '<div class="ivK"><div class="ivH"><b style="white-space:normal">' + labE(x.k.kod + ' · ' + x.k.p) + '</b><b>' + (x.asas > 0 ? labRM(x.asas) : x.k.redo ? 'Redo' : '') + '</b></div><small>' + labE(x.k.dept + ' · ' + String(x.k.sum).replace(x.k.model && x.k.model.teks ? ' · ' + x.k.model.teks : '\u0000', '')) + '</small>' + (!(x.asas > 0) && !x.k.redo ? '<label>Lab fee (RM)<input data-hr="' + i + '" inputmode="decimal" placeholder="e.g. 200" value="' + labE(x.rm) + '"></label>' : '') + (x.m ? MDL.html(x.m, s, i) : '') + '</div>').join('') +
      '<div class="ivK"><b>Shipping fee</b>' + (luar ? '<small>' + labE((sh && sh.cara ? sh.cara + ' · ' : '') + 'Actual cost for this parcel. Enter 0 if none.') + '</small><label style="margin-top:6px">RM<input data-kr inputmode="decimal" placeholder="0.00" value="' + labE(st.kurier) + '"></label>' : '<small>Free for PROSmile</small>') + '</div>';
    d.querySelectorAll('[data-mq]').forEach(b => b.onclick = () => { const p = b.dataset.mq.split('|'); MDL.tekan(X[p[0]].m, p[1], p[2]); lukis(); }); d.querySelectorAll('[data-hr]').forEach(e => e.oninput = () => { X[e.dataset.hr].rm = e.value; kira(); }); const kr = q('[data-kr]'); if (kr) kr.oninput = () => { st.kurier = kr.value; kira(); }; kira();
  }; lukis();
  q('[data-x]').onclick = d.tutup; q('[data-ok]').onclick = () => { jwb = {kurier: Number(st.kurier) || 0, K: X.map(x => { const a = x.k.model, b = x.m; return {k: x.k, m: b, rm: x.asas > 0 || !(Number(x.rm) > 0) ? undefined : Number(x.rm), ubah: !!b && (!a || !!a.n !== b.ya || b.ya && (a.r !== b.r || a.penuh !== b.penuh)) || !(x.asas > 0) && Number(x.rm) > 0}; })}; d.tutup(); };
});
/** Kerja lab yang tiada kes dalam sistem. a = {p, dr, email, sum, rm} (nilai awal) */
LabInv.janaTerus = async function (a, senaraiDr) {
  a = a || {}; const F = [{k: 'p', l: 'Patient', v: a.p}, senaraiDr && senaraiDr.length ? {k: 'dr', l: 'Doctor', v: a.dr, o: senaraiDr} : {k: 'dr', l: 'Doctor', v: a.dr}, {k: 'sum', l: 'Work', v: a.sum, ph: 'e.g. Crown 36 3D printed'}, {k: 'rm', l: 'Lab fee (RM)', t: 'number', min: 0.01, v: a.rm}];
  const o = await labTanya('Invoice without a case', 'Use this only when the doctor did not submit the case in the app.', F, 'Issue invoice'); if (!o) return null;
  return labApi('invJanaTerus', Object.assign({email: a.email || ''}, o));
};
LabInv.langkah = v => v.dal ? [['Issued', labTk(v.t), 1], ['Deducted from Dr', v.tolak ? 'sale ' + labTk(v.tolak.t) : '', !!v.tolak], ['Paid 8065 → 0244', v.byr ? labTk(v.byr.t) : '', v.st === 'bayar']] : [['Issued', labTk(v.t), 1], ['Slip', v.slip ? labTk(v.slip.t) : '', !!v.slip || v.st === 'bayar'], ['Paid', v.byr ? labTk(v.byr.t) : '', v.st === 'bayar']];
LabInv.status = v => v.st === 'batal' ? ['Cancelled', '#eee', '#444'] : v.st === 'bayar' ? ['Paid', '#dcfce7', '#166534'] : v.dal ? (v.tolak ? ['Deducted, not paid', '#e0e7ff', '#3730a3'] : ['Not deducted yet', '#fff7e0', '#7a3d0a']) : v.slip ? ['Slip to verify', '#e0e7ff', '#3730a3'] : ['Unpaid', '#fff7e0', '#7a3d0a'];

/** Kerja dalam invois: nombor kes dan jabatan, kemudian kerja, kemudian model 3D. Satu baris satu perkara, sama macam PDF (Fail.gs). */
LabInv.baris = s => { const P = String(s).split(' · ').filter(x => x && !/^No (photos|custom)$/.test(x)), M = P.filter(x => /^3D model /.test(x)), K = P.filter(x => !/^3D model /.test(x)), n = K.findIndex(x => ['Fixed', 'Removable', 'Ortho', 'Others'].indexOf(x) >= 0) + 1 || (/^L\d/.test(K[0]) ? 1 : 0); return [K.slice(0, n).join(' · '), K.slice(n).join(', ')].concat(M).filter(Boolean); };
/** Papar satu invois. aksi = [{n, g, fn}] butang tambahan. */
LabInv.lihat = function (v, aksi, bank) {
  const st = LabInv.status(v), A = aksi || [];
  const d = labLapis('<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h2>' + labE(v.no) + '</h2><p style="margin:0">' + labE(labTk(v.t)) + ' · ' + labE(v.dal ? 'PROSmile Kuantan' : v.klinik) + ' · ' + labE(v.dr) + '</p></div><span style="background:' + st[1] + ';color:' + st[2] + ';border-radius:99px;padding:5px 11px;font-weight:800;font-size:12.5px;white-space:nowrap">' + st[0] + '</span></div>' +
    '<table class="lbI">' + v.baris.map(b => '<tr><td><b>' + labE(b.p) + '</b>' + LabInv.baris((b.kod ? b.kod + ' · ' : '') + b.sum).map(x => '<br><small>' + labE(x) + '</small>').join('') + '</td><td>' + labRM(b.rm) + '</td></tr>').join('') + (v.kurier ? '<tr><td>Shipping</td><td>' + labRM(v.kurier) + '</td></tr>' : '') + '<tr><td><b>Total</b></td><td style="font-size:17px">' + labRM(v.jum) + '</td></tr></table>' +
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
