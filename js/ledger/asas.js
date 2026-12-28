// Ledger: laluan dan alat kongsi. #hari · #panel (kaunter) · #bil (Manager) · #bulan · #recon · #resit · #setting (owner).
const LN = {bulan: 'Ledger bulan', hari: 'Tutup Hari', panel: 'Panel', bil: 'Bil & duit keluar', recon: 'Reconcile', resit: 'Resit Shopee', setting: 'Setting'};
const LV = {};   // skrin: LV.nama = fungsi buka. LL = fungsi lukis
const ldBos = () => PS.real() === 'owner' && PS.win() === 'owner';
const ldApa = () => { const p = laluan()[0]; return LN[p] ? p : ldBos() ? 'bulan' : 'hari'; };
function ldNav() { return ['ledger', LN[ldApa()]]; }
const LD = {sibuk: false};   // sibuk = borang terbuka: jangan lukis semula dari belakang tabir
function ldMula() {
  if (['owner', 'manager'].indexOf(PS.win()) >= 0) { const m = {hari: 'sale', recon: 'sale', bulan: 'ledger', panel: 'pending', bil: 'x/inbox', resit: 'x/shopee', setting: 'setting'}; return location.replace('akaun.html#' + (m[laluan()[0]] || 'sale')); } return location.replace('staf.html#utama');   /* V95: owner & Ruby guna Accounting baru sahaja */ window.addEventListener('hashchange', ldLaluan); ldLaluan(); }
async function ldLaluan() {
  LD.sibuk = false; window.scrollTo(0, 0); page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  if (PS.akHp && PS.akHp()) return page(PS.kadLaptop('Sales / Ledger'));   // V91
  if (/Mobi/.test(navigator.userAgent) && window.innerWidth < 600 && PS.win() === 'staf') return page('<div class="view"><div class="card bt"><h2>Buka di PC atau tablet kaunter</h2><div>Tutup Hari dibuat di kaunter klinik, bukan di phone sendiri.</div></div></div>');
  try { await LV[ldApa()](); } catch (e) { page('<div class="view"><div class="card"><b>Tak dapat dibuka</b><div class="muted">' + esc(/Fungsi tiada/.test(e.message) ? 'Server Pusat belum dikemas kini. Paste fail Apps Script baru dan deploy New version.' : e.message) + '</div></div></div>'); }
}
LAJU.segar = (m, a, d) => { const s = {ledgerBulan: 'bulan', ledgerPanel: 'panel', ledgerBil: 'bil', ledgerRecon: 'recon', ledgerResit: 'resit'}[a]; if (s && s === ldApa() && !LD.sibuk) LV[s](true); };

const kepala = (t, d, x) => '<div class="row kp"><div><h1 class="h1">' + t + '</h1>' + (d ? '<div class="sb">' + d + '</div>' : '') + '</div>' + (x || '') + '</div>';
const pasang = (sel, fn) => document.querySelectorAll('#root ' + sel).forEach(x => x.onclick = () => fn(x));
const nilai = id => $(id) ? $(id).value.trim() : '';
const wang = s => Number(String(s).replace(/[^\d.\-]/g, '')) || 0;
const pilihan = (L, v) => L.map(x => { const k = Array.isArray(x) ? x : [x, x]; return '<option value="' + esc(k[0]) + '"' + (k[0] === v ? ' selected' : '') + '>' + esc(k[1]) + '</option>'; }).join('');
const akaunNama = (A, k) => { const a = A.find(x => x.k === k); return a ? a.k + ' ' + a.n : k; };
const tkhH = d => { const p = d.split('-').map(Number); return HRI[new Date(p[0], p[1] - 1, p[2]).getDay()] + ', ' + p[2] + ' ' + BLN[p[1] - 1]; };
const geser = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const blnBar = (b, ini) => '<div class="lb-b"><button class="btl" data-bln="-1" aria-label="Bulan sebelum">‹</button><b>' + blnNama(b) + '</b><button class="btl" data-bln="1" aria-label="Bulan selepas"' + (b >= ini.slice(0, 7) ? ' disabled' : '') + '>›</button></div>';
/** Panggil server, kemudian lukis dengan jawapan. Pulang data atau null kalau gagal. */
async function ldBuat(lukis, fn, ...a) { try { const d = await api(fn, ...a); LD.sibuk = false; lukis(d); PS.semak(); return d || true; } catch (e) { return null; } }

/** Gambar dikecilkan dahulu. PDF dihantar seperti asal. */
function bacaFail(f) {
  return new Promise((ok, no) => {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { if (f.size > 1e7) return no(new Error('PDF terlalu besar. Had 10 MB.')); const r = new FileReader(); r.onload = () => ok('data:application/pdf;base64,' + String(r.result).split(',')[1]); r.onerror = () => no(new Error('Fail tak dapat dibaca')); return r.readAsDataURL(f); }
    const i = new Image(), u = URL.createObjectURL(f);
    i.onload = () => { const k = Math.min(1, 1500 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.78)); };
    i.onerror = () => { URL.revokeObjectURL(u); no(new Error('Guna gambar atau PDF sahaja')); }; i.src = u;
  });
}
/** Butang pilih fail dalam borang. Hasil disimpan dalam simpan[id]. */
const FOTO = {};
const failBtn = (id, t) => '<label class="btn ghost ct' + (FOTO[id] ? ' ada' : '') + '"><span>' + (FOTO[id] ? 'Fail dipilih. Tekan untuk tukar' : t) + '</span><input type="file" id="' + id + '" accept="image/*,application/pdf" hidden></label>';
function failPasang(id) { const x = $(id); if (x) x.onchange = async () => { const f = x.files[0]; if (!f) return; try { FOTO[id] = await bacaFail(f); const l = x.closest('label'); l.classList.add('ada'); l.firstChild.textContent = 'Fail dipilih: ' + f.name.slice(0, 28); } catch (e) { toast(e.message, true); } }; }

/** Tengok bukti dalam app. */
async function lihatFail(tab, id) {
  let u; try { u = await api('ledgerFail', tab, id); } catch (e) { return; }
  if (u.indexOf('data:application/pdf') === 0) { const b = atob(u.split(',')[1]), z = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) z[i] = b.charCodeAt(i); const l = URL.createObjectURL(new Blob([z], {type: 'application/pdf'})), w = window.open(l, '_blank'); if (!w) { const a = document.createElement('a'); a.href = l; a.download = 'bukti.pdf'; a.click(); } return; }
  const d = document.createElement('div'); d.className = 'lht'; d.innerHTML = '<img alt="Bukti"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = u; d.onclick = e => { if (e.target.tagName !== 'IMG') d.remove(); }; document.body.appendChild(d);
}
/** Tetingkap kecil di tengah skrin. */
function kotak(html, pasangan) {
  tutupKotak(); LD.sibuk = true; const d = document.createElement('div'); d.className = 'ktk'; d.id = 'ktk'; d.innerHTML = '<div class="ktk-i" role="dialog" aria-modal="true">' + html + '</div>'; document.body.appendChild(d); d.querySelectorAll('[data-tutup]').forEach(x => x.onclick = tutupKotak); if (pasangan) pasangan(d); return d;
}
function tutupKotak() { const k = $('ktk'); if (k) k.remove(); LD.sibuk = false; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') tutupKotak(); });

/** Muat turun jadual untuk Excel. */
function eksport(nama, rows) {
  const s = v => { v = String(v === undefined || v === null ? '' : v); if (typeof v === 'string' && /^[=+@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(s).join(',')).join('\r\n')], {type: 'text/csv'})); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
}
