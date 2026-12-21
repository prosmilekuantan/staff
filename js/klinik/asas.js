// Klinik: laluan dan alat kongsi. #kes · #lesen · #cpd · #cutidr · #skor (Dr) · #meeting (semua) · #rosak · #kelulusan · #laporan · #dirfee · #setting (owner)
const KV = {};
const KN = {kes: ['kes', 'Perbincangan kes'], cpd: ['kes', 'CPD'], cutidr: ['kes', 'Cuti & pengganti'], skor: ['kes', 'Scorecard'], lesen: ['lesen', 'Lesen & APC'], meeting: ['meeting', ''], rosak: ['rosak', ''], kelulusan: ['roster', 'Kelulusan cuti'], laporan: ['laporan', ''], dirfee: ['bayaran', 'Director fee'], setting: ['setting', 'Setting klinik'], reset: ['setting', 'Master Reset'], laju: ['setting', 'Kelajuan app']};
const klApa = () => { const p = laluan()[0]; return KN[p] ? p : PS.win() === 'dr' || PS.win() === 'owner' ? 'kes' : 'meeting'; };
function klNav() { const k = KN[klApa()]; return [k[0], k[1]]; }
const KL = {sibuk: false};
function klMula() { window.addEventListener('hashchange', klLaluan); klLaluan(); }
async function klLaluan() {
  KL.sibuk = false; window.scrollTo(0, 0); page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  try { await KV[klApa()](); } catch (e) { page('<div class="view"><div class="card"><b>Tak dapat dibuka</b><div class="muted">' + esc(/Fungsi tiada/.test(e.message) ? 'Server Pusat belum dikemas kini. Paste fail Apps Script baru dan deploy New version.' : e.message) + '</div></div></div>'); }
}
const kKepala = (t, d, x) => '<div class="row kp"><div><h1 class="h1">' + t + '</h1>' + (d ? '<div class="sb">' + d + '</div>' : '') + '</div>' + (x || '') + '</div>';
const kPasang = (sel, fn) => document.querySelectorAll('#root ' + sel + ', .ktk ' + sel).forEach(x => x.onclick = e => { e.preventDefault(); fn(x); });
const kNilai = id => $(id) ? $(id).value.trim() : '';
const kPilih = (L, v) => L.map(x => { const k = Array.isArray(x) ? x : [x, x]; return '<option value="' + esc(k[0]) + '"' + (k[0] === v ? ' selected' : '') + '>' + esc(k[1]) + '</option>'; }).join('');
const kHari = d => { const p = d.split('-').map(Number); return HRI[new Date(p[0], p[1] - 1, p[2]).getDay()] + ', ' + tkh(d); };
const kJulat = (a, b) => b && b !== a ? tkh(a) + ' hingga ' + tkh(b) : kHari(a);
const kHariIni = () => ymd(new Date());
const kGeser = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const kTeks = s => esc(s).replace(/\n/g, '<br>').replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
const kBln = (b, ini) => '<div class="lb-b"><button class="btl" data-bln="-1" aria-label="Bulan sebelum">‹</button><b>' + blnNama(b) + '</b><button class="btl" data-bln="1" aria-label="Bulan selepas"' + (b >= ini.slice(0, 7) ? ' disabled' : '') + '>›</button></div>';
const kRM = n => 'RM ' + Number(n || 0).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
async function kBuat(lukis, fn, ...a) { try { const d = await api(fn, ...a); KL.sibuk = false; if (lukis) lukis(d); PS.semak(); return d || true; } catch (e) { return null; } }

/** Gambar dikecilkan; PDF dihantar asal. */
function kBaca(f) {
  return new Promise((ok, no) => {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { if (f.size > 1e7) return no(new Error('PDF terlalu besar. Had 10 MB.')); const r = new FileReader(); r.onload = () => ok('data:application/pdf;base64,' + String(r.result).split(',')[1]); r.onerror = () => no(new Error('Fail tak dapat dibaca')); return r.readAsDataURL(f); }
    const i = new Image(), u = URL.createObjectURL(f);
    i.onload = () => { const k = Math.min(1, 1800 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82)); };
    i.onerror = () => { URL.revokeObjectURL(u); no(new Error('Guna gambar atau PDF sahaja')); }; i.src = u;
  });
}
const KF = {};
const kFailBtn = (id, t, banyak) => '<label class="btn ghost ct' + (KF[id] && KF[id].length ? ' ada' : '') + '"><span>' + (KF[id] && KF[id].length ? KF[id].length + ' fail dipilih. Tekan untuk tukar' : t) + '</span><input type="file" id="' + id + '" accept="image/*,application/pdf"' + (banyak ? ' multiple' : '') + ' hidden></label>';
function kFailPasang(id, had) { const x = $(id); if (x) x.onchange = async () => { const F = [...x.files].slice(0, had || 1); if (!F.length) return; try { KF[id] = []; for (const f of F) KF[id].push(await kBaca(f)); const l = x.closest('label'); l.classList.add('ada'); l.firstChild.textContent = F.length + ' fail dipilih'; } catch (e) { toast(e.message, true); } }; }
async function kLihat(fn, ...a) {
  let u; try { u = await api(fn, ...a); } catch (e) { return; }
  if (u.indexOf('data:application/pdf') === 0) { const b = atob(u.split(',')[1]), z = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) z[i] = b.charCodeAt(i); const l = URL.createObjectURL(new Blob([z], {type: 'application/pdf'})); if (!window.open(l, '_blank')) { const a2 = document.createElement('a'); a2.href = l; a2.download = 'fail.pdf'; a2.click(); } return; }
  const d = document.createElement('div'); d.className = 'lht'; d.innerHTML = '<img alt="Gambar"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = u; d.onclick = e => { if (e.target.tagName !== 'IMG') d.remove(); }; document.body.appendChild(d);
}
function kKotak(html, pasangan) { kTutup(); KL.sibuk = true; const d = document.createElement('div'); d.className = 'ktk'; d.id = 'ktk'; d.innerHTML = '<div class="ktk-i" role="dialog" aria-modal="true">' + html + '</div>'; document.body.appendChild(d); d.querySelectorAll('[data-tutup]').forEach(x => x.onclick = kTutup); if (pasangan) pasangan(d); return d; }
function kTutup() { const k = $('ktk'); if (k) k.remove(); KL.sibuk = false; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') kTutup(); });
const kX = '<button class="btl" data-tutup aria-label="Tutup">✕</button>';
