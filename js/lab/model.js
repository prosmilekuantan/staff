// Lab · model 3D untuk Fixed, Removable, retainer dan night guard: lab tanda kalau print, baru dicaj. Server: Model.gs (Pusat BDL).
// Soalan yang sama dipakai dalam Production dan semasa Issue invoice (inv-satu.js).
const MDL = {
  harga: (penuh, s) => Number(penuh ? s.mdlPenuh : s.mdlSeparuh),
  asas: k => (Number(k.rm) || 0) - (Number((k.model || {}).rm) || 0),
  /** Boleh ditanda? Belum paste Model.gs, dah ada invois, atau borang lama (RM20 dah termasuk) = tak keluar. */
  boleh(k, s) {
    if (!s || s.mdlPenuh === undefined || k.inv || k.aligner || k.plan) return false; const asal = k.dept === 'Fixed' || k.dept === 'Removable';
    if (!asal && !(s.mdlV >= 3 && (k.dept === 'Ortho' && /^Retainer/.test(k.sum || '') || k.dept === 'Others' && /^Night guard/.test(k.sum || '')))) return false;
    return !(k.sub === 'cloud' && k.f && k.f.dept && !(Number(k.f.mdl) >= (asal ? 1 : 2)));
  },
  kata: k => !k.model ? 'Not marked yet' : k.model.n ? k.model.teks.replace('3D model ', '') + ' · RM' + k.model.rm : 'No model printed',
  /** Teka rahang dari borang Dr supaya kurang satu klik. Boleh ditukar. */
  rahang(k) {
    const f = k.f || {}, x = {Fixed: f.fx, Removable: f.rm, Ortho: f.or, Others: f.ot}[k.dept], a = (x || {}).arch, g = Object.keys((x || {}).teeth || {}).map(Number), U = a === 'Upper' || a === 'Upper + Lower' || !a && g.some(n => n < 30), L = a === 'Lower' || a === 'Upper + Lower' || !a && g.some(n => n > 30);
    return (U ? 'U' : '') + (L ? 'L' : '');
  },
  /** Jawapan sekarang. ya: null = belum jawab. */
  mula: k => k.model ? {ya: !!k.model.n, penuh: k.model.penuh === undefined ? k.dept !== 'Fixed' : k.model.penuh, r: k.model.r || (k.model.n ? MDL.rahang(k) : '') || MDL.rahang(k)} : {ya: null, penuh: k.dept !== 'Fixed', r: MDL.rahang(k)},
  siap: m => m.ya === false || m.ya === true && !!m.r,
  rm: (m, s) => m.ya && m.r ? m.r.length * MDL.harga(m.penuh, s) : 0,
  html(m, s, id) {
    const b = (k, v, t, on) => '<button type="button" data-mq="' + id + '|' + k + '|' + v + '" aria-pressed="' + !!on + '" class="mq' + (on ? ' on' : '') + '">' + t + '</button>';
    return '<div class="mqR"><span>3D model printed?</span>' + b('ya', 0, 'No', m.ya === false) + b('ya', 1, 'Yes', m.ya) + '</div>' + (m.ya ? '<div class="mqR"><span>Size</span>' + b('penuh', 0, 'Half arch · RM' + MDL.harga(false, s), !m.penuh) + b('penuh', 1, 'Full arch · RM' + MDL.harga(true, s), m.penuh) + '</div><div class="mqR"><span>Which jaw?</span>' + b('r', 'U', 'Upper', m.r === 'U') + b('r', 'L', 'Lower', m.r === 'L') + b('r', 'UL', 'Both', m.r === 'UL') + '</div>' : '');
  },
  tekan(m, k, v) { if (k === 'r') m.r = v; else m[k] = v === '1'; },
  css() { if (document.getElementById('mqCss')) return; const c = document.createElement('style'); c.id = 'mqCss'; c.textContent = '.lbB button:disabled{opacity:.45}.mqR{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.mqR>span{flex:0 0 100%;font-size:13px;font-weight:700;color:#444}.mq{flex:1 1 0;min-width:86px;min-height:44px;border:1px solid #bbb;border-radius:12px;background:#fff;color:#111;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;padding:0 8px}.mq.on{background:#111;color:#d4af37;border-color:#111}.ivK{border:1px solid #ddd;border-radius:14px;padding:12px 14px;margin-top:10px}.ivK b{font-size:15px}.ivK small{display:block;color:#555;font-size:13px;line-height:1.4;margin-top:2px}.ivH{display:flex;justify-content:space-between;gap:10px}.ivH>b{white-space:nowrap}.ivJ{display:flex;justify-content:space-between;align-items:baseline;margin:14px 2px 0;font-size:15px;font-weight:800}.ivJ b{font-size:22px}'; document.head.appendChild(c); },
  /** rm = lab fee untuk kes yang belum ada harga. */
  simpan(k, m, s, rm) {
    if (!s.mdlV) {   // Model.gs versi pertama: hanya bilangan rahang, saiz ikut department
      if (rm || m.ya && m.penuh !== (k.dept === 'Removable')) throw new Error('Server update needed: paste the new "17 Model.gs" in Pusat BDL'); return labApi('kesModel', k.kod, m.ya ? m.r.length : 0);
    }
    return labApi('kesModel', k.kod, {r: m.ya ? m.r : '', penuh: m.penuh, rm: rm});
  },
  /** Soalan dalam Production. Pulang data baru dari server, atau null kalau batal. */
  tanya: (k, s) => new Promise(ok => {
    MDL.css(); let jwb = null; const m = MDL.mula(k), d = labLapis('<h2>3D model</h2><p>' + labE(k.kod + ' · ' + k.p) + '<br>' + labE(k.sum) + '</p><div data-isi></div><div class="lbR"></div><div class="lbB"><button data-x>Cancel</button><button class="g" data-ok>Save</button></div>', () => ok(jwb)), isi = d.querySelector('[data-isi]'), ya = d.querySelector('[data-ok]');
    if (m.ya === null) m.ya = true; const lukis = () => { isi.innerHTML = MDL.html(m, s, 0); ya.disabled = !MDL.siap(m); ya.textContent = m.ya && m.r ? 'Save · RM' + MDL.rm(m, s) : 'Save'; isi.querySelectorAll('[data-mq]').forEach(b => b.onclick = () => { const x = b.dataset.mq.split('|'); MDL.tekan(m, x[1], x[2]); lukis(); }); }; lukis();
    d.querySelector('[data-x]').onclick = d.tutup; ya.onclick = async () => { ya.disabled = true; try { jwb = await MDL.simpan(k, m, s); d.tutup(); } catch (e) { d.querySelector('.lbR').textContent = e.message; ya.disabled = false; } };
  })
};
