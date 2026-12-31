// Lab · simulasi plan aligner: 5 rakaman skrin → gambar berturutan yang ringan → Animation, Before and after, Superimposed.
// Video asal tak pernah dimuat naik: ia dipotong dalam browser Planner supaya nama pesakit dan menu software tak ikut.
const PLANV = {
  V: ['Front', 'Right', 'Left', 'Upper', 'Lower'], JENIS: 'application/x-bdl-plan', simpan: {},
  /** Fail simulasi terbaru bagi setiap view. */
  fail(k) { const o = {}; ((k.plan || {}).fail || []).forEach(f => { if (f.jenis === PLANV.JENIS) o[f.nama] = f; }); return o; },
  perlu(k) { const p = k.plan || {}, U = Number(p.U) || 0, L = Number(p.L) || 0; return PLANV.V.filter(v => !(v === 'Upper' && !U && L) && !(v === 'Lower' && !L && U)); },
  kurang(k) { const a = PLANV.fail(k); return PLANV.perlu(k).filter(v => !a[v]); },

  /** Video → {w, h, semua: [gambar], mula, akhir}. Kawasan model dicari sendiri. */
  async baca(file, maju) {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
    try {
      await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('Cannot read ' + file.name + '. Use an MP4 screen recording.')); setTimeout(() => no(new Error('Cannot read ' + file.name)), 30000); });
      const W = v.videoWidth, H = v.videoHeight, d = v.duration; if (!(d > 0.5) || d > 90) throw new Error(file.name + ': record 5 to 20 seconds');
      const ke = t => new Promise(ok => { const f = () => { v.removeEventListener('seeked', f); ok(); }; v.addEventListener('seeked', f); v.currentTime = Math.min(d - 0.04, Math.max(0, t)); });
      // kawasan selamat: tolak bar atas, panel kiri, panel kanan dan garis masa
      const S = {x: Math.round(W * 0.125), y: Math.round(H * 0.07), w: Math.round(W * 0.73), h: Math.round(H * 0.72)}, kc = document.createElement('canvas'); kc.width = 240; kc.height = Math.round(240 * S.h / S.w); const kx = kc.getContext('2d', {willReadFrequently: true}), N = 60, kecil = [];
      const kad = []; let kotak = null;
      for (let i = 0; i < N; i++) { await ke(d * i / (N - 1)); kx.drawImage(v, S.x, S.y, S.w, S.h, 0, 0, kc.width, kc.height); const p = kx.getImageData(0, 0, kc.width, kc.height).data; kecil.push(p); kad.push(await createImageBitmap(v, S.x, S.y, S.w, S.h)); maju(i / N * 0.8); }
      const beza = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4); };
      // Before = gambar yang paling jauh daripada gambar akhir. Playback kadang bermula dari stage akhir, jadi gambar pertama tak boleh dipercayai.
      const jauh = kecil.map(p => beza(p, kecil[N - 1])), mx = Math.max.apply(null, jauh); let mula = jauh.indexOf(mx); while (mula < N - 2 && jauh[mula + 1] > mx * 0.985) mula++;
      let akhir = N - 1; while (akhir > mula + 1 && beza(kecil[akhir - 1], kecil[N - 1]) < Math.max(0.15, mx * 0.03)) akhir--;
      // potong rapat pada model
      const bg = [0, 1, 2].map(j => kecil[mula][4 * (kc.width * 2 + 2) + j]), baris = new Array(kc.height).fill(0), lajur = new Array(kc.width).fill(0);
      [kecil[mula], kecil[akhir]].forEach(p => { for (let y = 3; y < kc.height; y++) for (let x = 0; x < kc.width; x++) { const i = 4 * (y * kc.width + x), r = p[i], g = p[i + 1], b = p[i + 2]; if (Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) > 36 && !(g > 120 && b < 90)) { baris[y]++; lajur[x]++; } } });
      const tepi = (L, had) => { let a = L.findIndex(n => n > had), b = L.length - 1; while (b > a && L[b] <= had) b--; return a < 0 ? [0, L.length - 1] : [a, b]; }, ty = tepi(baris, 5), tx = tepi(lajur, 5), sk = S.w / kc.width, pad = 6;
      kotak = {x: Math.max(0, (tx[0] - pad) * sk), y: Math.max(0, (ty[0] - pad) * sk)}; kotak.w = Math.min(S.w, (tx[1] + pad + 1) * sk) - kotak.x; kotak.h = Math.min(S.h, (ty[1] + pad + 1) * sk) - kotak.y;
      if (!(mx > 0.4)) throw new Error(file.name + ': the teeth do not move in this recording. Press play in the software while recording');
      const c = document.createElement('canvas'), s2 = Math.min(1, 960 / kotak.w, 960 / kotak.h); c.width = Math.round(kotak.w * s2); c.height = Math.round(kotak.h * s2); const x = c.getContext('2d'), semua = [];
      for (let i = 0; i < N; i++) { x.drawImage(kad[i], kotak.x, kotak.y, kotak.w, kotak.h, 0, 0, c.width, c.height); let u = c.toDataURL('image/webp', 0.8); if (u.indexOf('data:image/webp')) u = c.toDataURL('image/jpeg', 0.82); semua.push(u); kad[i].close(); if (i % 6 === 0) { maju(0.8 + i / N * 0.2); await new Promise(r => setTimeout(r, 0)); } }
      return {w: c.width, h: c.height, semua: semua, mula: mula, akhir: akhir};
    } finally { URL.revokeObjectURL(v.src); }
  },
  /** Maksimum 32 gambar dari mula ke akhir. */
  pek(r) { const n = r.akhir - r.mula + 1, m = Math.min(32, n), f = []; for (let i = 0; i < m; i++) f.push(r.semua[r.mula + Math.round(i * (n - 1) / (m - 1))]); return {w: r.w, h: r.h, f: f}; },

  /** Planner: pilih 5 rakaman, semak, simpan. app = window Planner. */
  sedia(k, app) {
    const D = {}, S = {}, perlu = PLANV.perlu(k), d = labLapis('<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><h2>Simulation</h2><p style="margin:0">' + labE(k.kod + ' · ' + k.p) + '</p></div><button data-x class="pv-b">Close</button></div><label class="pv-g">Choose the recordings<input type="file" accept="video/*" multiple></label><p>Record one clip for each view, in this order: <b>' + perlu.join(', ') + '</b>. Choose them all at once. The app cuts out the patient name and the software menus.</p><div data-l></div><div class="lbB" style="margin-top:12px"><button class="g" data-s disabled>Save to the plan</button></div><p data-r style="color:#991b1b;font-weight:700"></p>');
    d.querySelector('.lbK').style.maxWidth = '720px'; const L = d.querySelector('[data-l]'), sv = d.querySelector('[data-s]'), rl = d.querySelector('[data-r]'); let sibuk = false; d.querySelector('[data-x]').onclick = () => { if (!sibuk) d.tutup(); };
    const lukis = () => {
      const lama = PLANV.fail(k); L.innerHTML = '<div class="pv-l">' + PLANV.V.map(v => { const r = D[v], s = S[v]; return '<div class="pv-k"><b>' + v + '</b>' + (r ? '<div class="pv-2"><img src="' + r.semua[r.mula] + '" alt="' + v + ' before"><img src="' + r.semua[r.akhir] + '" alt="' + v + ' after"></div><label>Before<input type="range" min="0" max="' + (r.semua.length - 2) + '" value="' + r.mula + '" data-m="' + v + '"></label><label>After<input type="range" min="1" max="' + (r.semua.length - 1) + '" value="' + r.akhir + '" data-a="' + v + '"></label><label>This view is<select data-v="' + v + '">' + PLANV.V.map(z => '<option' + (z === v ? ' selected' : '') + '>' + z + '</option>').join('') + '</select></label>' : '<small>' + (s ? labE(s) : lama[v] ? 'Saved' : perlu.indexOf(v) < 0 ? 'Not needed for this case' : 'No recording yet') + '</small>') + '</div>'; }).join('') + '</div>';
      sv.disabled = sibuk || !Object.keys(D).length; const n = Object.keys(D).length; sv.textContent = sibuk ? 'Working…' : n ? 'Save ' + n + ' view' + (n > 1 ? 's' : '') + ' to the plan' : 'Save to the plan';
      L.querySelectorAll('[data-m]').forEach(e => { e.oninput = () => { const r = D[e.dataset.m]; r.mula = Math.min(Number(e.value), r.akhir - 1); e.closest('.pv-k').querySelectorAll('img')[0].src = r.semua[r.mula]; }; }); L.querySelectorAll('[data-a]').forEach(e => { e.oninput = () => { const r = D[e.dataset.a]; r.akhir = Math.max(Number(e.value), r.mula + 1); e.closest('.pv-k').querySelectorAll('img')[1].src = r.semua[r.akhir]; }; });
      L.querySelectorAll('[data-v]').forEach(e => { e.onchange = () => { const a = e.dataset.v, b = e.value, t = D[b]; D[b] = D[a]; if (t) D[a] = t; else delete D[a]; lukis(); }; });
    };
    d.querySelector('input[type=file]').onchange = async e => {
      const F = Array.from(e.target.files || []).sort((a, b) => a.name.localeCompare(b.name) || a.lastModified - b.lastModified); e.target.value = ''; if (!F.length || sibuk) return; rl.textContent = ''; const T = perlu.filter(v => !D[v] && (F.length >= perlu.length || !PLANV.fail(k)[v])), t = T.length ? T : perlu.slice(); sibuk = true; if (F.length > t.length) rl.textContent = 'Only ' + t.length + ' recordings were used.';
      F.slice(0, t.length).forEach((f, i) => { S[t[i]] = 'Waiting'; }); lukis();
      for (let i = 0; i < Math.min(F.length, t.length); i++) { const v = t[i]; let p = -1; try { const r = await PLANV.baca(F[i], x => { const n = Math.round(x * 10) * 10; if (n !== p) { p = n; S[v] = 'Reading ' + n + '%'; lukis(); } }); D[v] = r; delete S[v]; } catch (x) { S[v] = 'Failed'; rl.textContent = x.message; } lukis(); }
      sibuk = false; lukis();
    };
    sv.onclick = async () => {
      sibuk = true; rl.textContent = ''; const Q = Object.keys(D); Q.forEach(v => { S[v] = 'Saving'; }); const R = Object.assign({}, D); Q.forEach(v => delete D[v]); lukis();
      for (const v of Q) try { const isi = PLANV.pek(R[v]), h = await labApi('labFailNaik', k.kod, v, PLANV.JENIS, labLatihOn() ? JSON.stringify(PLANV.ringkas(isi)) : btoa(JSON.stringify(isi))); app._terima(h); k = (h.kes || []).find(x => x.kod === k.kod) || k; const f = PLANV.fail(k)[v]; if (f) PLANV.simpan[f.id] = isi; delete S[v]; } catch (x) { D[v] = R[v]; delete S[v]; rl.textContent = v + ': ' + x.message; } finally { lukis(); }
      sibuk = false; lukis(); if (!Object.keys(D).length) { d.tutup(); app.say('Simulation saved'); PLANV.buka(k); }
    };
    lukis();
  },
  /** Practice mode: simpanan browser kecil, jadi guna 8 gambar sahaja. */
  ringkas(z) { const n = Math.min(8, z.f.length); return {w: z.w, h: z.h, f: Array.from({length: n}, (_, i) => z.f[Math.round(i * (z.f.length - 1) / (n - 1))])}; },
  async ambil(k, f) {
    if (PLANV.simpan[f.id]) return PLANV.simpan[f.id]; const u = await labApi('labFailAmbil', k.kod, f.id), s = u.slice(u.indexOf(',') + 1), o = JSON.parse(s[0] === '{' ? s : atob(s)), ok = /^data:image\/(webp|jpeg);base64,[\w+\/=]+$/;
    if (!Array.isArray(o.f) || o.f.length < 2 || !o.f.every(x => ok.test(x))) throw new Error('Simulation file is damaged'); return PLANV.simpan[f.id] = {w: Number(o.w), h: Number(o.h), f: o.f};
  },

  /** Pemain untuk Dr dan Planner. */
  buka(k) {
    const F = PLANV.fail(k), V = PLANV.V.filter(v => F[v]); if (!V.length) return; const p = k.plan || {}, n = Math.max(Number(p.U) || 0, Number(p.L) || 0); let v = V[0], mod = 'main', z = null, img = [], pos = 0, jalan = 0, T = 0, lut = 1, giliran = 0;
    const d = labLapis('<div class="pv-t"><div><h2>' + labE(k.p) + '</h2><p style="margin:0">' + labE(k.kod) + ' · Upper ' + (Number(p.U) || 0) + ' · Lower ' + (Number(p.L) || 0) + ' aligners</p></div><button data-x class="pv-b">Close</button></div><div class="pv-v" role="group" aria-label="View">' + V.map(x => '<button data-v="' + x + '">' + x + '</button>').join('') + '</div><div class="pv-s"></div><div class="pv-c"></div><div class="pv-v" role="group" aria-label="Show as">' + [['main', 'Animation'], ['dua', 'Before and after'], ['tindih', 'Superimposed']].map(x => '<button data-o="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>', () => { cancelAnimationFrame(T); });
    const K = d.querySelector('.lbK'); K.classList.add('pv'); const S = d.querySelector('.pv-s'), C = d.querySelector('.pv-c'); d.querySelector('[data-x]').onclick = d.tutup;
    const lukisF = () => { const c = S.querySelector('canvas'); if (!c || !z) return; const x = c.getContext('2d'), a = Math.min(img.length - 2, Math.floor(pos * (img.length - 1))), t = pos * (img.length - 1) - a; x.globalAlpha = 1; x.drawImage(img[a], 0, 0, c.width, c.height); if (t > 0.01) { x.globalAlpha = t; x.drawImage(img[a + 1], 0, 0, c.width, c.height); } const s = C.querySelector('input'), l = C.querySelector('span'); if (s && document.activeElement !== s) s.value = Math.round(pos * 1000); if (l) l.textContent = pos <= 0.001 ? 'Before' : pos >= 0.999 ? 'After' : n ? 'About aligner ' + Math.max(1, Math.round(pos * n)) + ' of ' + n : ''; };
    const mainkan = on => { jalan = on ? performance.now() : 0; const b = C.querySelector('[data-p]'); if (b) b.textContent = on ? 'Pause' : 'Play'; cancelAnimationFrame(T); if (!on) return; if (pos >= 0.999) pos = 0; let l = performance.now(); const f = w => { if (!d.isConnected || !jalan) return; pos = Math.min(1, pos + Math.max(0, w - l) / 6000); l = Math.max(l, w); lukisF(); if (pos >= 1) return mainkan(false); T = requestAnimationFrame(f); }; T = requestAnimationFrame(f); };
    // Superimposed: After warna asal, garisan luar gigi Before warna biru di atasnya, hanya di tempat yang bergerak.
    const garis = () => {
      const w = z.w, h = z.h, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true}), px = i => { x.filter = 'none'; x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }, A = px(img[0]), B = px(img[img.length - 1]), n = w * h;
      const kabur = a => { const o = new Float32Array(n), s = new Float32Array(n), r = 2; for (let y = 0; y < h; y++) { let q = 0; for (let k = -r; k <= r; k++) q += a[y * w + Math.min(w - 1, Math.max(0, k))]; for (let k = 0; k < w; k++) { s[y * w + k] = q / 5; q += a[y * w + Math.min(w - 1, k + r + 1)] - a[y * w + Math.max(0, k - r)]; } } for (let k = 0; k < w; k++) { let q = 0; for (let y = -r; y <= r; y++) q += s[Math.min(h - 1, Math.max(0, y)) * w + k]; for (let y = 0; y < h; y++) { o[y * w + k] = q / 5; q += s[Math.min(h - 1, y + r + 1) * w + k] - s[Math.max(0, y - r) * w + k]; } } return o; };
      const ch = [0, 1, 2].map(j => { const a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { a[i] = A[i * 4 + j]; b[i] = B[i * 4 + j]; } return [kabur(a), kabur(b)]; }), g = new Float32Array(n), gx = new Float32Array(n), gy = new Float32Array(n), bz = new Float32Array(n);
      for (let y = 1; y < h - 1; y++) for (let k = 1; k < w - 1; k++) { const i = y * w + k; let m = 0; for (let j = 0; j < 3; j++) { const a = ch[j][0], dx = a[i + 1] - a[i - 1] + (a[i - w + 1] - a[i - w - 1] + a[i + w + 1] - a[i + w - 1]) / 2, dy = a[i + w] - a[i - w] + (a[i + w - 1] - a[i - w - 1] + a[i + w + 1] - a[i - w + 1]) / 2, q = dx * dx + dy * dy; if (q > m) { m = q; gx[i] = dx; gy[i] = dy; } bz[i] += Math.abs(a[i] - ch[j][1][i]); } g[i] = Math.sqrt(m); }
      const gerak = kabur(kabur(bz)), o = x.createImageData(w, h), O = o.data;
      for (let y = 2; y < h - 2; y++) for (let k = 2; k < w - 2; k++) { const i = y * w + k; if (g[i] < 26 || gerak[i] < 9) continue; const s = Math.abs(gx[i]) > Math.abs(gy[i]) ? 1 : w; if (g[i] < g[i - s] || g[i] < g[i + s]) continue; const al = Math.min(255, (g[i] - 16) * 6); [i, i + s, i - s].forEach((q, e) => { const v2 = e ? al * 0.75 : al; if (O[q * 4 + 3] < v2) { O[q * 4] = 20; O[q * 4 + 1] = 70; O[q * 4 + 2] = 225; O[q * 4 + 3] = v2; } }); }
      x.putImageData(o, 0, 0); return c;
    };
    const tindih = c => { const x = c.getContext('2d'); x.globalAlpha = 1; x.drawImage(img[img.length - 1], 0, 0, c.width, c.height); if (!z.g) z.g = garis(); x.globalAlpha = lut; x.drawImage(z.g, 0, 0); x.globalAlpha = 1; };
    const papar = () => {
      d.querySelectorAll('[data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); }); d.querySelectorAll('[data-o]').forEach(b => { b.classList.toggle('on', b.dataset.o === mod); b.setAttribute('aria-pressed', b.dataset.o === mod); }); if (!z) return; mainkan(false);
      if (mod === 'dua') { S.innerHTML = '<div class="pv-2 b"><figure><img alt="' + v + ', before" src="' + z.f[0] + '"><figcaption>Before</figcaption></figure><figure><img alt="' + v + ', after" src="' + z.f[z.f.length - 1] + '"><figcaption>After</figcaption></figure></div>'; C.innerHTML = ''; return; }
      S.innerHTML = '<canvas width="' + z.w + '" height="' + z.h + '" role="img" aria-label="' + v + '"></canvas>'; const c = S.firstChild;
      if (mod === 'tindih') { C.innerHTML = '<label class="pv-r"><b style="color:#1446e1">Blue line: before</b><input type="range" min="0" max="100" value="' + Math.round(lut * 100) + '" aria-label="Strength of the before position"><span>Teeth: after</span></label><p style="margin:4px 0 0;font-size:12.5px;color:#555">A visual guide from the recording, not a measurement.</p>'; C.querySelector('input').oninput = e => { lut = Number(e.target.value) / 100; tindih(c); }; tindih(c); return; }
      C.innerHTML = '<div class="pv-r"><button class="pv-b" data-p>Play</button><input type="range" min="0" max="1000" value="0" aria-label="Position in the plan"><span></span></div>'; C.querySelector('[data-p]').onclick = () => mainkan(!jalan); C.querySelector('input').oninput = e => { mainkan(false); pos = Number(e.target.value) / 1000; lukisF(); }; lukisF(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { pos = 0; mainkan(true); }
    };
    const pilih = async x => { v = x; const g = ++giliran; z = null; cancelAnimationFrame(T); papar(); S.innerHTML = '<p>Loading ' + v.toLowerCase() + ' view…</p>'; C.innerHTML = ''; try { const o = await PLANV.ambil(k, F[v]), I = await Promise.all(o.f.map(u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }))); if (g !== giliran || !d.isConnected) return; z = o; img = I; pos = 0; papar(); V.forEach(y => PLANV.ambil(k, F[y]).catch(() => {})); } catch (e) { if (g === giliran) S.innerHTML = '<p>' + labE(e.message || 'Cannot open this view') + '</p>'; } };
    d.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => pilih(b.dataset.v); }); d.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { mod = b.dataset.o; papar(); }; }); pilih(v);
  }
};
{ const c = document.createElement('style'); c.textContent = '.pv-b{min-height:42px;border:1px solid #ccc;border-radius:11px;background:#fff;color:#111;font:800 14px Inter,system-ui,sans-serif;padding:0 16px;cursor:pointer;flex:none}.pv-g{position:relative;display:flex!important;align-items:center;justify-content:center;min-height:50px;border-radius:12px;background:#d4af37;font-weight:900!important;margin-top:12px;cursor:pointer;overflow:hidden}.pv-g input{position:absolute;inset:0;opacity:0;cursor:pointer}' +
  '.pv-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:12px}.pv-k{border:1px solid #ddd;border-radius:12px;padding:10px;min-width:0}.pv-k small{display:block;color:#555}.pv-k label{display:block;margin-top:6px;font-size:12.5px}.pv-k input,.pv-k select{width:100%;box-sizing:border-box}.pv-2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}.pv-2 img{display:block;width:100%;height:auto;border-radius:8px;background:#d5dae0}.pv-2 figure{margin:0;min-width:0}.pv-2 figcaption{text-align:center;font-weight:800;margin-top:4px}' +
  '.lbK.pv{max-width:980px!important;width:100%}.pv-t{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.pv-v{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.pv-v button{flex:1 1 auto;min-height:44px;border:1px solid #bbb;border-radius:99px;background:#fff;color:#111;font:800 14px Inter,system-ui,sans-serif;padding:0 12px;cursor:pointer}.pv-v button.on{background:#111;color:#d4af37;border-color:#111}.pv-s{margin-top:12px;background:#d5dae0;border-radius:14px;padding:8px;min-height:190px;display:flex;align-items:center;justify-content:center}.pv-s canvas{display:block;max-width:100%;max-height:54vh;height:auto}.pv-2.b{width:100%;margin:0;gap:10px}.pv-2.b img{max-height:50vh;object-fit:contain}' +
  '.pv-r{display:flex!important;align-items:center;gap:12px;margin-top:10px}.pv-r input{flex:1;min-width:0;height:32px;accent-color:#111}.pv-r span{min-width:128px;font-weight:700;font-size:13.5px;text-align:right}.pv button:focus-visible,.pv input:focus-visible{outline:3px solid #d4af37;outline-offset:2px}@media(max-width:560px){.pv-2.b{grid-template-columns:1fr}.pv-2.b img{max-height:27vh}.pv-v button{padding:0 8px;font-size:13px}.pv-r span{min-width:96px;font-size:12.5px}}'; document.head.appendChild(c); }
