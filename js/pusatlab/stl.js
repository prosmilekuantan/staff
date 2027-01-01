// Pusat Lab · STL aligner. Planner upload (dimampatkan dalam browser), staf lab download satu ZIP.
const STL = {
  kerja: {},   // kod → {nama fail: {st: 'tunggu' | 'jalan' | 'gagal', f, m}}
  mb: n => n >= 1048576 ? (n / 1048576).toFixed(n > 1e8 ? 0 : 1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB',
  b64: b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(new Error('Cannot read the file')); r.readAsDataURL(b); }),
  /** Batch yang sedang disediakan: sama kira dengan server (Stl.gs). */
  batch: k => k.plan && k.plan.buat === 'dr' && !k.batch ? 'dr' : !k.batch ? 1 : ['shipped', 'received'].indexOf(k.st) >= 0 ? k.batch + 1 : k.batch,
  jum: L => L.reduce((a, f) => a + (Number(f.b) || 0), 0),
  sibuk: () => Object.values(STL.kerja).some(o => Object.values(o).some(x => x.st !== 'gagal')),
  siap(kod, r) { const k = PLB.d.kes.find(x => x.kod === kod); if (k) { k.stl = Object.assign({}, k.stl, {[r.b]: r.L}); if (!r.L.length) delete k.stl[r.b]; } },
  async satu(kod, f) {
    let isi = f, z = !/\.(zip|3mf)$/i.test(f.name) && typeof CompressionStream !== 'undefined';
    if (labLatihOn()) return labApi('stlNaik', kod, {n: f.name, b: f.size}, 'practice');   // practice: nama fail sahaja
    if (z) isi = await new Response(f.stream().pipeThrough(new CompressionStream('gzip'))).blob();
    if (isi.size > 26 * 1048576) throw new Error('Too large, ' + STL.mb(isi.size)); return labApi('stlNaik', kod, {n: f.name, b: f.size, z: z}, await STL.b64(isi));
  },
  /** Upload banyak fail, 3 serentak. lukis() dipanggil setiap kali ada perubahan. */
  async naik(kod, F, lukis) {
    const O = STL.kerja[kod] = STL.kerja[kod] || {}, elok = F.filter(f => /\.(stl|zip|3mf|obj|ply)$/i.test(f.name)); if (elok.length < F.length) PLB.say((F.length - elok.length) + ' file skipped. STL, 3MF, OBJ, PLY or ZIP only');
    elok.forEach(f => { O[f.name.slice(0, 60)] = {st: 'tunggu', f: f}; }); lukis(); const Q = elok.slice();
    await Promise.all([0, 1, 2].map(async () => { let f; while ((f = Q.shift())) { const n = f.name.slice(0, 60); O[n] = {st: 'jalan', f: f}; lukis(); try { STL.siap(kod, await STL.satu(kod, f)); delete O[n]; } catch (e) { O[n] = {st: 'gagal', f: f, m: /Fungsi tiada/.test(e.message) ? 'Server update needed: paste Stl.gs in Pusat BDL' : e.message}; } lukis(); } }));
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
    await Promise.all([0, 1, 2].map(async () => { while (i < L.length) { const j = i++, f = L[j], s = await labApi('stlAmbil', k.kod, f.i); let d; if (labLatihOn()) d = new TextEncoder().encode('Practice file: ' + f.n); else { const r = Uint8Array.from(atob(s), c => c.charCodeAt(0)); d = f.z ? new Uint8Array(await new Response(new Blob([r]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : r; } H[j] = {n: f.n, d: d}; kata('Downloading ' + (++siap) + ' of ' + L.length); } }));
    const satu = H.length === 1, a = document.createElement('a'); a.href = URL.createObjectURL(satu ? new Blob([H[0].d]) : STL.zip(H)); a.download = satu ? H[0].n : k.kod + ' ' + k.p.replace(/[^\w \-@.]/g, '') + (b === 'dr' ? ' STL' : ' batch ' + b) + '.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
};
window.addEventListener('beforeunload', e => { if (STL.sibuk()) { e.preventDefault(); e.returnValue = ''; } });
