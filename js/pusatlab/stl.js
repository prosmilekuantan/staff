// Pusat Lab · STL aligner. Planner upload (dimampatkan dalam browser), staf lab download satu ZIP.
const STL = {
  langkau: {},   // kod → ayat fail yang tak diupload
  kerja: {},   // kod → {nama fail: {st: 'tunggu' | 'jalan' | 'gagal', f, m}}
  mb: n => n >= 1048576 ? (n / 1048576).toFixed(n > 1e8 ? 0 : 1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB',
  b64: b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('Cannot read the file')); r.readAsDataURL(b); }),
  /** Batch yang sedang disediakan: sama kira dengan server (Stl.gs). */
  batch: k => k.plan && k.plan.buat === 'dr' && !k.batch ? 'dr' : !k.batch ? 1 : ['shipped', 'received'].indexOf(k.st) >= 0 ? k.batch + 1 : k.batch,
  /** Fail ArchForm: ..._lower_aligner_14_of_21_hollow_vert.stl · ..._attachment_template_00_of_21 · ..._lower_retainer. {j, jenis: 'aligner'|'template'|'retainer', n, N} */
  arch(nama) { const m = String(nama).match(/_(upper|lower)_(?:(aligner|attachment_template)_(\d+)_of_(\d+)|(retainer))(?=[_.])/i); return m ? {j: m[1][0].toUpperCase(), jenis: m[5] ? 'retainer' : /template/i.test(m[2]) ? 'template' : 'aligner', n: Number(m[3]) || 0, N: Number(m[4]) || 0} : null; },
  khas: nama => { const a = STL.arch(nama); return a && a.jenis !== 'aligner' ? a : (m => m && /upper|lower/i.test(nama) ? {j: /upper/i.test(nama) ? 'U' : 'L', jenis: m[1][0].toLowerCase() === 't' ? 'template' : 'retainer'} : null)(String(nama).match(/(template|retainer)/i)); },
  /** Nama pendek untuk server (had 60 huruf). Fail ArchForm: "Lower aligner 14 of 21.stl". */
  nama(n) {
    const a = STL.arch(n), x = (n.match(/\.[a-z0-9]+$/i) || [''])[0], J = a && (a.j === 'U' ? 'Upper' : 'Lower'); if (a) return J + (a.jenis === 'aligner' ? ' aligner ' + String(a.n).padStart(2, '0') + ' of ' + a.N : a.jenis === 'template' ? ' attachment template' : ' retainer') + x.toLowerCase();
    const b = n.slice(0, n.length - x.length); return n.length <= 60 ? n : b.slice(0, 24) + '~' + b.slice(-(35 - x.length)) + x;   // hujung nama selalunya ada nombor set
  },
  /** ArchForm export semua set sekali. Ambil yang batch ni perlu sahaja. Balik {F: fail untuk upload, L: [ayat apa yang dilangkau]} */
  tapis(k, F) {
    const z = PLN.bat(k), n = Math.max(Number(k.plan.U) || 0, Number(k.plan.L) || 0), luar = [], ret = [], tem = [], ok = F.filter(f => { const h = STL.khas(f.name); if (h) { if (h.jenis === 'template' ? z.dari === 1 : z.hingga >= n) return true; (h.jenis === 'template' ? tem : ret).push(f); return false; } const s = (a => a ? {n: a.n} : STL.set(f.name, n))(STL.arch(f.name)); if (s && (s.n < z.dari || s.n > z.hingga)) { luar.push(s.n); return false; } return true; }), L = [];
    if (luar.length) L.push(luar.length + ' files outside set ' + z.dari + ' to ' + z.hingga); if (tem.length) L.push('attachment template, used in batch 1'); if (ret.length) L.push('retainer, made after the last set'); return {F: ok, L: L};
  },
  /** Teka set dan rahang daripada nama fail. U3.stl, Lower_03.stl, 3-upper.stl, "Ali set 3 L.stl". null = tak pasti, jangan teka. maks = nombor set terbesar. */
  set(nama, maks) {
    const a = STL.arch(nama); if (a && a.jenis === 'aligner') return a.n >= 1 && a.n <= maks ? {n: a.n, j: a.j} : null; if (STL.khas(nama)) return null;
    const s = ' ' + String(nama).replace(/\.[a-z0-9]+$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/(^|[^a-z])l\d{4,}/g, '$1') + ' ', U = /upper|maxill|[^a-z]u(?=[^a-z])/.test(s), L = /lower|mandib|[^a-z]l(?=[^a-z]|$)/.test(s); if (U === L) return null;
    const sah = x => { const n = Number(x); return n >= 1 && n <= maks && x.length < 4 ? n : 0; }, j = U ? '(?:upper|maxill\\w*|u)' : '(?:lower|mandib\\w*|l)', A = [new RegExp('[^a-z]' + j + '(?: jaw| arch| model)?[ _.-]*(\\d+)(?!\\d)'), /(?:set|stage|step|aligner|tray)[ _.#-]*(\d+)/, new RegExp('(?:^|\\D)(\\d+)[ _.-]*' + j + '(?![a-z])')];
    for (const r of A) { const m = s.match(r), n = m && sah(m[1]); if (n) return {n: n, j: U ? 'U' : 'L'}; }
    const N = (s.match(/\d+/g) || []); return N.length === 1 && sah(N[0]) ? {n: sah(N[0]), j: U ? 'U' : 'L'} : null;
  },
  /** {ada: {'U3': nama}, asing: [nama yang tak dikenal]} untuk satu batch. */
  peta(k, b) { const o = {ada: {}, asing: [], khas: {}}, m = Math.max(Number(k.plan.U) || 0, Number(k.plan.L) || 0); ((k.stl || {})[b] || []).forEach(f => { const s = STL.set(f.n, m); const h = STL.khas(f.n); if (s) o.ada[s.j + s.n] = f.n; else if (h) (o.khas[h.jenis] = o.khas[h.jenis] || []).push(h.j); else o.asing.push(f.n); const N = f.n.match(/^(Upper|Lower) aligner \d+ of (\d+)\./); if (N && Number(N[2]) !== Number(k.plan[N[1][0]])) o.lain = Number(N[2]); }); return o; },
  /** Tanda kecil pada butang set: U ✓ L ✓, atau rahang yang belum ada STL. Kosong kalau tiada satu pun fail bernombor. */
  tanda(k, b, n) { const P = STL.peta(k, b); if (!Object.keys(P.ada).length) return ''; return '<small class="st-t">' + ['U', 'L'].filter(j => n <= (Number(k.plan[j]) || 0)).map(j => P.ada[j + n] ? j + ' ✓' : '<u>' + j + ' no STL</u>').join(' · ') + '</small>'; },
  /** Ayat ringkas bawah senarai fail. */
  ringkas(k, b, dari, hingga) {
    const P = STL.peta(k, b), n = Object.keys(P.ada).length; if (!n && !P.asing.length && !Object.keys(P.khas).length) return ''; const K = []; for (let i = dari; i <= hingga; i++) ['U', 'L'].forEach(j => { if (i <= (Number(k.plan[j]) || 0) && !P.ada[j + i]) K.push(j + i); });
    const luar = Object.keys(P.ada).filter(x => Number(x.slice(1)) < dari || Number(x.slice(1)) > hingga), zip = P.asing.length && P.asing.every(x => /\.zip$/i.test(x));
    return zip && !n ? '<p class="st-n">A ZIP is not opened here, so its files are not matched to sets.</p>' : '<div class="st-n"><b>' + (K.length ? n + ' file' + (n === 1 ? '' : 's') + ' matched to sets' : '✓ Every set has its STL') + '</b>' + (P.lain ? '<br><span style="color:#991b1b"><b>Check the patient.</b> These files are from a plan with ' + P.lain + ' sets. This plan has U ' + (k.plan.U || 0) + ' · L ' + (k.plan.L || 0) + '.</span>' : '') + (K.length && n ? '<br>Still missing: ' + K.join(', ') : '') + (luar.length ? '<br>Not part of this batch: ' + luar.join(', ') : '') + Object.keys(P.khas).map(x => '<br>' + (x === 'template' ? 'Attachment template' : 'Retainer') + ': ' + P.khas[x].sort().reverse().map(j => j === 'U' ? 'upper ✓' : 'lower ✓').join(', ')).join('') + (P.asing.length ? '<br>' + P.asing.length + ' file' + (P.asing.length > 1 ? 's have' : ' has') + ' no jaw or set number in the name. Name them like <b>U1.stl</b>, <b>L1.stl</b>.' : '') + '</div>';
  },
  jum: L => L.reduce((a, f) => a + (Number(f.b) || 0), 0),
  sibuk: () => Object.values(STL.kerja).some(o => Object.values(o).some(x => x.st !== 'gagal')),
  siap(kod, r) { const k = PLB.d.kes.find(x => x.kod === kod); if (k) { k.stl = Object.assign({}, k.stl, {[r.b]: r.L}); if (!r.L.length) delete k.stl[r.b]; } },
  async satu(kod, f) {
    let isi = f, z = !/\.(zip|3mf)$/i.test(f.name) && typeof CompressionStream !== 'undefined';
    if (labLatihOn()) return labApi('stlNaik', kod, {n: STL.nama(f.name), b: f.size}, 'practice');   // practice: nama fail sahaja
    if (z) isi = await new Response(f.stream().pipeThrough(new CompressionStream('gzip'))).blob();
    if (isi.size > 26 * 1048576) throw new Error('Too large, ' + STL.mb(isi.size)); return labApi('stlNaik', kod, {n: STL.nama(f.name), b: f.size, z: z}, await STL.b64(isi));
  },
  /** Upload banyak fail, 3 serentak. lukis() dipanggil setiap kali ada perubahan. */
  async naik(kod, F, lukis) {
    const O = STL.kerja[kod] = STL.kerja[kod] || {}, elok = F.filter(f => /\.(stl|zip|3mf|obj|ply)$/i.test(f.name)); if (elok.length < F.length) PLB.say((F.length - elok.length) + ' file skipped. STL, 3MF, OBJ, PLY or ZIP only');
    const k = PLB.d.kes.find(x => x.kod === kod), T = STL.tapis(k, elok); elok.splice(0, elok.length, ...T.F); STL.langkau[kod] = T.L; if (!elok.length) { if (!Object.keys(O).length) delete STL.kerja[kod]; lukis(); return; }
    elok.forEach(f => { O[STL.nama(f.name)] = {st: 'tunggu', f: f}; }); lukis(); const Q = elok.slice();
    await Promise.all([0, 1, 2].map(async () => { let f; while ((f = Q.shift())) { const n = STL.nama(f.name); O[n] = {st: 'jalan', f: f}; lukis(); try { STL.siap(kod, await STL.satu(kod, f)); delete O[n]; } catch (e) { O[n] = {st: 'gagal', f: f, m: /Fungsi tiada/.test(e.message) ? 'Server update needed: paste Stl.gs in Pusat BDL' : e.message}; } lukis(); } }));
    if (!Object.keys(O).length) delete STL.kerja[kod]; if (elok.length) PLB.say(STL.kerja[kod] ? 'Some files failed. Try again' : elok.length + ' file' + (elok.length > 1 ? 's' : '') + ' uploaded');
  },
  crc(d) { const T = STL._t = STL._t || Uint32Array.from({length: 256}, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1; return n >>> 0; }); let c = 4294967295; for (let i = 0; i < d.length; i++) c = T[(c ^ d[i]) & 255] ^ c >>> 8; return (c ^ 4294967295) >>> 0; },
  /** ZIP tanpa mampatan. L = [{n: nama, d: Uint8Array}] */
  zip(L) {
    const B = [], P = [], t = new TextEncoder(); let o = 0;
    const kepala = (sig, x, nama, n, d, c, lagi) => { const v = new DataView(new ArrayBuffer(x)); let p = 0; const w2 = a => { v.setUint16(p, a, true); p += 2; }, w4 = a => { v.setUint32(p, a, true); p += 4; }; w4(sig); if (lagi !== undefined) w2(20); w2(20); w2(2048); w2(0); w2(0); w2(33); w4(c); w4(d.length); w4(d.length); w2(nama.length); w2(0); if (lagi !== undefined) { w2(0); w2(0); w2(0); w4(0); w4(lagi); } return new Uint8Array(v.buffer); };
    L.forEach(f => { const n = t.encode(f.n), c = STL.crc(f.d), h = kepala(67324752, 30, n, f.n, f.d, c); B.push(h, n, f.d); P.push(kepala(33639248, 46, n, f.n, f.d, c, o), n); o += h.length + n.length + f.d.length; });
    const s = P.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 101010256, true); e.setUint16(8, L.length, true); e.setUint16(10, L.length, true); e.setUint32(12, s, true); e.setUint32(16, o, true); return new Blob(B.concat(P, [new Uint8Array(e.buffer)]), {type: 'application/zip'});
  },
  /** Download semua STL satu batch sebagai satu ZIP. kata(teks) = progress pada butang. */
  async ambil(k, b, kata) {
    const L = (k.stl || {})[b] || [], H = []; let i = 0, siap = 0; if (!L.length) return;
    await Promise.all([0, 1, 2].map(async () => { while (i < L.length) { const j = i++, f = L[j], s = await labApi('stlAmbil', k.kod, f.i); let d; if (labLatihOn()) d = new TextEncoder().encode('Practice file: ' + f.n); else { const r = Uint8Array.from(atob(s), c => c.charCodeAt(0)); d = f.z ? new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : r; } const q = STL.set(f.n, Math.max(Number(k.plan.U) || 0, Number(k.plan.L) || 0)); H[j] = {n: (q ? 'Set ' + String(q.n).padStart(2, '0') + '/' : (h => h ? (h.jenis === 'template' ? 'Attachment template/' : 'Retainer/') : '')(STL.khas(f.n))) + f.n, d: d}; kata('Downloading ' + (++siap) + ' of ' + L.length); } }));
    const satu = H.length === 1, a = document.createElement('a'); a.href = URL.createObjectURL(satu ? new Blob([H[0].d]) : STL.zip(H)); a.download = satu ? H[0].n.split('/').pop() : k.kod + ' ' + k.p.replace(/[^\w \-@.]/g, '') + (b === 'dr' ? ' STL' : ' batch ' + b) + '.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
};
window.addEventListener('beforeunload', e => { if (STL.sibuk()) { e.preventDefault(); e.returnValue = ''; } });
