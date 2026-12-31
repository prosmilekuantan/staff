// Lab · sambungan ke server Pusat Lab (Apps Script sendiri), Practice mode, dan dialog kecil. Dikongsi oleh app Lab, Pusat Lab dan Accounting.
// APP_CONFIG.API.lab kosong = server Pusat Lab belum dipasang → app Lab guna server Pusat lama seperti biasa, butang invois tersembunyi.
const labMod = () => APP_CONFIG.API.lab ? 'lab' : 'pusat';
/** Page ujian (uji-denture.html): Practice mode untuk tab ni sahaja, tak sentuh app sebenar pada laptop yang sama. */
const labUji = () => { try { return sessionStorage.getItem('psUjiLab') === '1'; } catch (e) { return false; } };
const labLatihOn = () => !window.LAB_SAHIH && (labUji() || (typeof psLatihOn === 'function' && psLatihOn()) || localStorage.getItem('psLabLatih') === '1');   // Accounting (LAB_SAHIH): tak pernah guna data latihan
const LabInv = {ada: () => labLatihOn() || !!APP_CONFIG.API.lab, watak: 'owner'};
let _labEnjin = null;
function labEnjin() {
  if (window.LATIHLAB) return Promise.resolve(window.LATIHLAB);
  return _labEnjin = _labEnjin || new Promise((ok, no) => { const s = document.createElement('script'); s.src = (window.PS_DIR ? '../' : '') + 'js/lab/latih-lab.js'; s.onload = () => ok(window.LATIHLAB); s.onerror = () => { _labEnjin = null; no(new Error('Practice mode needs internet the first time')); }; document.head.appendChild(s); });
}
async function labApi(fn, ...args) {
  if (labLatihOn()) { const L = await labEnjin(); await new Promise(r => setTimeout(r, 80)); return L.call(LabInv.watak, fn, args); }
  const m = labMod(), s = Sess.get();
  if (m === 'lab' && s && !s.sids.lab) throw new Error('Pusat Lab: log keluar dan log masuk sekali supaya akses Lab disambung. ' + (typeof psSebabLogin === 'function' ? psSebabLogin('lab') : ''));
  return psApi(m, fn, args);
}

/** Login semula sekali (akses Lab disambung masa login), kemudian balik ke page ni. */
function labLoginSemula() { sessionStorage.setItem('psReturn', location.pathname.split('/').pop() + location.search + location.hash); localStorage.setItem('psLabLatih', '0'); Sess.clear(); location.href = './'; }

/** Akaun PC kaunter: papar QR sahaja, tak buka Lab. */
function labPcKaunter() { if (labLatihOn()) return false; let i = {}; try { i = JSON.parse(localStorage.getItem('psInfo') || '{}') || {}; } catch (e) {} const s = Sess.get() || {}; return String((i.email === s.email && i.me && i.me.peranan) || s.role || '').toUpperCase() === 'PC' || (i.email === s.email && i.win === 'pc'); }
const LAB_PC_TEKS = 'This is the counter PC account. It only shows the QR. Log in with your own account to open the Lab.';

/* ---------- dialog ---------- */
const labE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const labRM = v => 'RM ' + (Number(v) || 0).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const labTk = t => { if (!/^\d{4}-\d\d-\d\d/.test(t || '')) return t || ''; const [y, m, d] = t.slice(0, 10).split('-'); return Number(d) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + (y === String(new Date(Date.now() + 288e5).getUTCFullYear()) ? '' : ' ' + y); };
function labLapis(html, tutup) {
  if (!document.getElementById('lbCss')) { const c = document.createElement('style'); c.id = 'lbCss'; c.textContent = '.lbL{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9000;display:flex;align-items:center;justify-content:center;padding:14px;font-family:Inter,system-ui,sans-serif}.lbK{background:#fff;color:#111;border-radius:18px;width:100%;max-width:520px;max-height:92vh;overflow:auto;padding:20px;box-sizing:border-box}.lbK h2{margin:0 0 4px;font-size:20px}.lbK p{margin:4px 0 10px;color:#444;font-size:14px;line-height:1.45}.lbK label{display:block;font-size:13px;font-weight:700;margin-top:10px}.lbK input,.lbK select{display:block;width:100%;box-sizing:border-box;min-height:46px;border:1px solid #bbb;border-radius:11px;padding:0 12px;font:600 16px Inter,system-ui,sans-serif;margin-top:4px;background:#fff}.lbB{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.lbB button{flex:1 1 120px;min-height:46px;border-radius:12px;border:1px solid #ccc;background:#fff;color:#111;font:800 14px Inter,system-ui,sans-serif;cursor:pointer;padding:0 12px}.lbB .g{background:#d4af37;border-color:#d4af37}.lbB .d{color:#991b1b}.lbI{width:100%;border-collapse:collapse;font-size:14px;margin:10px 0}.lbI td{padding:9px 0;border-top:1px solid #eee;vertical-align:top}.lbI td:last-child{text-align:right;white-space:nowrap;font-weight:800}.lbI small{color:#555;font-size:12.5px}.lbG{font-size:12.5px;color:#555;margin:0;padding:0;list-style:none}.lbG li{padding:3px 0}.lbR{color:#991b1b;font-weight:700;font-size:13px;min-height:18px;margin-top:8px}'; document.head.appendChild(c); }
  const d = document.createElement('div'); d.className = 'lbL'; d.innerHTML = '<div class="lbK" role="dialog" aria-modal="true">' + html + '</div>'; document.body.appendChild(d);
  const x = () => { d.remove(); document.removeEventListener('keydown', k); if (tutup) tutup(); }, k = e => { if (e.key === 'Escape') x(); };
  document.addEventListener('keydown', k); d.addEventListener('click', e => { if (e.target === d) x(); }); d.tutup = x; return d;
}
/** Tanya beberapa medan. F = [{k, l, v, t: 'number', o: [pilihan], ph}] → objek jawapan, atau null kalau batal. */
function labTanya(tajuk, nota, F, btn) {
  return new Promise(ok => {
    let jwb = null; const d = labLapis('<h2>' + labE(tajuk) + '</h2>' + (nota ? '<p>' + labE(nota) + '</p>' : '') + '<form>' + F.map((f, i) => '<label>' + labE(f.l) + (f.o ? '<select name="' + f.k + '">' + f.o.map(o => '<option' + (o === f.v ? ' selected' : '') + '>' + labE(o) + '</option>').join('') + '</select>' : '<input name="' + f.k + '" value="' + labE(f.v || '') + '" placeholder="' + labE(f.ph || '') + '"' + (f.t === 'number' ? ' inputmode="decimal"' : '') + (f.t === 'date' ? ' type="date"' : '') + (f.L ? ' list="lbd' + i + '"' : '') + ' autocomplete="off">' + (f.L ? '<datalist id="lbd' + i + '">' + f.L.map(o => '<option value="' + labE(o) + '">').join('') + '</datalist>' : '')) + '</label>').join('') + '<div class="lbR"></div><div class="lbB"><button type="button" data-x>Cancel</button><button class="g">' + labE(btn || 'Save') + '</button></div></form>', () => ok(jwb));
    const fm = d.querySelector('form'); (fm.querySelector('input') || {focus() {}}).focus(); d.querySelector('[data-x]').onclick = d.tutup;
    fm.onsubmit = e => { e.preventDefault(); const o = {}; for (const f of F) { const v = fm.elements[f.k].value.trim(); if (!v && !f.pilihan) { d.querySelector('.lbR').textContent = 'Fill in: ' + f.l; return; } if (f.t === 'number' && v && !(Number(v) >= (f.min || 0))) { d.querySelector('.lbR').textContent = f.l + ': numbers only'; return; } o[f.k] = f.t === 'number' && v ? Number(v) : v; } jwb = o; d.tutup(); };
  });
}
/** Kes PROSmile dihantar → mesej ke bilik CS dalam Chat supaya kaunter buat temujanji. Server lama buat sendiri. */
function labKaunter(n) { if (labLatihOn() || labMod() !== 'lab') return; psApi('pusat', 'chatHantar', [{bilik: 'cs', teks: 'Lab siap: ' + n.p + ' (' + n.kod + ') · ' + n.sum + ' · ' + n.dr + '. Ada dalam kotak PROSmile. Tanya Dr, kemudian set temujanji.', todo: true}]).catch(() => {}); }
