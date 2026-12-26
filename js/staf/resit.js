// PROSmile: Upload resit (V48) · owner keluarkan resit dari beg, snap / pilih banyak → tersimpan terus (tiada butang Simpan).
// Ruby kelaskan masuk folder dalam Admin › Resit › Resit owner.
// Data: Pusat 37_Resit.gs (resitSenarai, resitHantar, resitLihat, resitBuang). Fail dalam Drive Claude › Resit.
let RT = null, rtPil = 'Baru', rtQ = null;
if (/[?&]kongsi=1/.test(location.search) && location.hash.slice(1) !== 'resit') history.replaceState(null, '', location.pathname + '#resit');   // V48: datang dari Share
V.resit = {tab: 'resit', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Upload resit') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  page(bar('Upload resit', 'Snap, tersimpan terus') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { RT = await psApi('pusat', 'resitSenarai', []); } catch (e) { return page(bar('Upload resit') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  rtDraw(); rtKongsi();
}};
/** Gambar dikecilkan (1600px, JPEG). PDF dihantar asal (had 10MB). */
function rtBaca(f) {
  return new Promise((ok, no) => {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')) { if (f.size > 1e7) return no(new Error('PDF terlalu besar')); const r = new FileReader(); r.onload = () => ok('data:application/pdf;base64,' + String(r.result).split(',')[1]); r.onerror = () => no(new Error('Fail tak dapat dibaca')); return r.readAsDataURL(f); }
    const i = new Image(), u = URL.createObjectURL(f);
    i.onload = () => {
      const b = rtPotong(i), k = Math.min(1, 1600 / Math.max(b[2], b[3])), c = document.createElement('canvas'); c.width = b[2] * k; c.height = b[3] * k;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, b[0], b[1], b[2], b[3], 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.8));
    };
    i.onerror = () => { URL.revokeObjectURL(u); no(new Error('Guna gambar atau PDF sahaja')); }; i.src = u;
  });
}
/** V48: auto crop — cari kertas resit (putih, tak berwarna) yang paling besar, potong dengan sedikit tepi.
 * Tak jumpa / gambar dah penuh resit (cth. e-resit WhatsApp) → gambar asal. Boleh tutup: suis "Auto crop". */
function rtPotong(i) {
  const W = i.naturalWidth || i.width, H = i.naturalHeight || i.height, asal = [0, 0, W, H];
  if (localStorage.getItem('psRtCrop') === '0') return asal;
  try {
    const k = 240 / Math.max(W, H), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h), lab = new Int32Array(w * h);
    for (let p = 0; p < w * h; p++) { const r = d[p * 4], g = d[p * 4 + 1], bl = d[p * 4 + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); m[p] = mx > 150 && mx - mn < 45 ? 1 : 0; }
    let best = [0], n = 0; const q = new Int32Array(w * h);
    for (let s = 0; s < w * h; s++) if (m[s] && !lab[s]) {
      n++; let qh = 0, qt = 0, c2 = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; q[qt++] = s; lab[s] = n;
      while (qh < qt) { const p = q[qh++], px = p % w, py = (p - px) / w; c2++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        for (const t2 of [px > 0 && p - 1, px < w - 1 && p + 1, py > 0 && p - w, py < h - 1 && p + w]) if (t2 !== false && m[t2] && !lab[t2]) { lab[t2] = n; q[qt++] = t2; } }
      if (c2 > best[0]) best = [c2, x0, y0, x1, y1];
    }
    const [c2, x0, y0, x1, y1] = best, luas = (x1 - x0 + 1) * (y1 - y0 + 1) / (w * h);
    if (!c2 || c2 / (w * h) < 0.08 || luas > 0.9) return asal;
    const t3 = 0.02 * Math.max(w, h), X0 = Math.max(0, x0 - t3) / k, Y0 = Math.max(0, y0 - t3) / k, X1 = Math.min(w, x1 + 1 + t3) / k, Y1 = Math.min(h, y1 + 1 + t3) / k;
    return [X0, Y0, Math.min(W, X1) - X0, Math.min(H, Y1) - Y0];
  } catch (e) { return asal; }
}
function rtDraw() {
  if (!document.querySelector('.view') || location.hash.slice(1).split('/')[0] !== 'resit') return;
  const own = PS.real() === 'owner', L = RT.list.filter(r => rtPil === 'Semua' || (rtPil === 'Baru' ? r.status === 'Baru' : r.status !== 'Baru'));
  const baru = RT.list.filter(r => r.status === 'Baru').length, hari = LAJU.hari(), kini = RT.list.filter(r => String(r.masa || '').slice(0, 10) === hari).length, q = rtQ || {n: 0, ok: 0, gagal: []};
  const siap = q.ok + q.gagal.length >= q.n;
  page(bar('Upload resit', 'Snap, tersimpan terus') + '<div class="view rt">' +
    (own ? '<div class="card"><input type="file" id="rtCam" accept="image/*" capture="environment" hidden><input type="file" id="rtGal" accept="image/*,application/pdf" multiple hidden>' +
      '<div class="small" style="margin-bottom:8px">Keluarkan semua resit dari beg. Snap satu-satu, atau pilih banyak sekali gus. Tak perlu tekan Simpan.</div>' +
      '<div class="rtb"><button class="btn gold" id="rtC">📷 Snap resit</button><button class="btn" id="rtG">📁 Pilih banyak</button></div>' +
      (q.n ? '<div class="rtq"><b>' + (siap ? '✓ ' + q.ok + ' resit disimpan' : 'Menyimpan ' + (q.ok + q.gagal.length + 1) + ' / ' + q.n + '…') + '</b>' +
        (q.gagal.length ? '<div class="small" style="color:#b91c1c">' + q.gagal.length + ' gagal disimpan.</div>' + (siap ? '<button class="btn" id="rtR">Cuba semula yang gagal</button>' : '') : siap ? '<div class="small">Resit fizikal boleh dibuang. Snap lagi kalau ada.</div>' : '') + '</div>' : '') +
      '<div class="small" style="margin-top:8px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>Hari ni: <b>' + kini + '</b> resit · Belum dikelaskan Ruby: <b>' + baru + '</b></span><label><input type="checkbox" id="rtAC"' + (localStorage.getItem('psRtCrop') === '0' ? '' : ' checked') + '> Auto crop</label></div></div>'
      : '<div class="card"><b>Kelaskan resit owner</b><div class="small">Buka menu <b>Admin</b> → <b>Resit</b> → <b>Resit owner</b> untuk pilih folder.</div></div>') +
    '<div class="pills">' + [['Baru', 'Belum dikelaskan' + (baru ? ' ' + baru : '')], ['Dah', 'Dah masuk folder'], ['Semua', 'Semua']].map(p => '<button class="pill' + (p[0] === rtPil ? ' on' : '') + '" data-pl="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' +
    (L.length ? L.slice(0, 120).map(r => '<div class="card rti"><div class="rth"><b>' + esc(r.tarikh) + (r.amaun ? ' · RM ' + Number(r.amaun).toFixed(2) : '') + '</b><span class="rtg' + (r.status === 'Baru' ? '' : ' ok') + '">' + esc(r.status === 'Baru' ? 'Belum dikelaskan' : r.folder || 'Dah proses') + '</span></div>' +
      (r.nota ? '<div class="small">' + esc(r.nota) + '</div>' : '') +
      (own && r.status === 'Baru' ? '<div class="rtk" data-id="' + esc(r.id) + '"><select class="in" data-f><option value="">Ruby kelaskan</option>' + (RT.folder || []).map(f => '<option>' + esc(f) + '</option>').join('') + '</select><input class="in" data-a inputmode="decimal" placeholder="RM"><button class="btn gold" data-s>Simpan</button></div>' : '') +
      '<div class="rtf"><button class="btn" data-l="' + esc(r.id) + '">Lihat</button>' + (own && r.status === 'Baru' ? '<button class="btn" data-b="' + esc(r.id) + '">Buang</button>' : own && r.status !== 'Baru' ? '<button class="btn" data-u="' + esc(r.id) + '">Buka semula</button>' : '') + '</div></div>').join('') : '<div class="card muted">Tiada resit.</div>') +
    (own ? '<details class="card"><summary><b>⚙ Senarai folder</b></summary><div class="small" style="margin:6px 0">Satu baris satu folder. Folder Drive dibuat sendiri bila mula diguna.</div><textarea class="in" id="rtFL" rows="8" style="width:100%;padding:8px">' + esc((RT.folder || []).join('\n')) + '</textarea><button class="btn gold" id="rtFS" style="margin-top:8px">Simpan senarai folder</button></details>' : '') + '</div>');
  const ambil = e => { const F = Array.from(e.target.files || []); e.target.value = ''; rtSimpan(F); };
  if ($('rtC')) { $('rtC').onclick = () => $('rtCam').click(); $('rtG').onclick = () => $('rtGal').click(); $('rtCam').onchange = ambil; $('rtGal').onchange = ambil; }
  if ($('rtAC')) $('rtAC').onchange = e => localStorage.setItem('psRtCrop', e.target.checked ? '1' : '0');
  if ($('rtR')) $('rtR').onclick = () => { const g = q.gagal.map(x => x.f); rtQ = null; rtSimpan(g); };
  document.querySelectorAll('.rt [data-s]').forEach(b => b.onclick = async () => { const c = b.closest('[data-id]'), f = c.querySelector('[data-f]').value; if (!f) return toast('Biar je, Ruby akan kelaskan. Atau pilih folder dulu.');
    b.disabled = true; try { RT = await psApi('pusat', 'resitKelas', [c.dataset.id, f, c.querySelector('[data-a]').value, '']); toast('Masuk folder ' + f); } catch (e) { toast(e.message, true); } rtDraw(); });
  document.querySelectorAll('.rt [data-u]').forEach(b => b.onclick = async () => { try { RT = await psApi('pusat', 'resitKelas', [b.dataset.u, '', '', '']); rtDraw(); } catch (e) { toast(e.message, true); } });
  if ($('rtFS')) $('rtFS').onclick = async () => { try { RT = await psApi('pusat', 'resitFolderSet', [$('rtFL').value.split('\n')]); toast('Senarai folder disimpan'); rtDraw(); } catch (e) { toast(e.message, true); } };
  document.querySelectorAll('.rt [data-pl]').forEach(b => b.onclick = () => { rtPil = b.dataset.pl; rtDraw(); });
  document.querySelectorAll('.rt [data-l]').forEach(b => b.onclick = () => rtLihat(b.dataset.l));
  document.querySelectorAll('.rt [data-b]').forEach(b => b.onclick = async () => { if (!confirm('Buang resit ni? Fail dalam Drive pun dibuang.')) return; try { RT = await psApi('pusat', 'resitBuang', [b.dataset.b]); rtDraw(); } catch (e) { toast(e.message, true); } });
}
/** Simpan terus satu-satu ikut giliran. Snap baru masa giliran berjalan → ditambah ke hujung. */
async function rtSimpan(F) {
  if (!F.length) return;
  const q = rtQ && rtQ.ok + rtQ.gagal.length < rtQ.n ? rtQ : (rtQ = {n: 0, ok: 0, gagal: [], antri: []});
  q.n += F.length; q.antri.push(...F); rtPil = 'Baru'; rtDraw();
  if (q.jalan) return; q.jalan = true;
  while (q.antri.length) {
    const f = q.antri.shift();
    try { const u = await rtBaca(f); RT = await psApi('pusat', 'resitHantar', [{fail: u, jenis: '', nota: ''}]); q.ok++; }
    catch (e) { q.gagal.push({f, m: e.message}); }
    rtDraw();
  }
  q.jalan = false;
  toast(q.gagal.length ? q.gagal.length + ' resit gagal. Tekan Cuba semula.' : '✓ ' + q.ok + ' resit disimpan', !!q.gagal.length);
}
async function rtLihat(id) {
  let u; try { u = await psApi('pusat', 'resitLihat', [id]); } catch (e) { return toast(e.message, true); }
  if (String(u).indexOf('data:application/pdf') === 0) { const b = atob(u.split(',')[1]), z = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) z[i] = b.charCodeAt(i); window.open(URL.createObjectURL(new Blob([z], {type: 'application/pdf'})), '_blank'); return; }
  const d = document.createElement('div'); d.className = 'rtl'; d.innerHTML = '<img alt="Resit"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = u; d.onclick = e => { if (e.target.tagName !== 'IMG') d.remove(); }; document.body.appendChild(d);
}
(function () {
  const s = document.createElement('style');
  s.textContent = '.rt .rtb{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rt .rtb .btn{min-height:52px;font-size:15px}.rt .rtq{margin-top:10px;padding:10px 12px;border-radius:10px;background:#f6f6f6;display:flex;flex-direction:column;gap:6px}' +
    '.rt .rti{display:flex;flex-direction:column;gap:6px}.rt .rth{display:flex;justify-content:space-between;gap:8px;align-items:center}.rt .rtf{display:flex;gap:6px}.rt .rtf .btn{min-height:34px;font-size:12.5px;padding:0 12px}' +
    '.rt .rtk{display:grid;grid-template-columns:1fr auto;gap:6px}.rt .rtk select{grid-column:1/-1}.rt .rtk .in{min-height:38px}.rt .rtk .btn{min-height:38px;padding:0 12px}' +
    '.rt .rtg{font-size:11.5px;font-weight:800;border-radius:99px;padding:3px 9px;background:#fef3c7;color:#92400e;white-space:nowrap}.rt .rtg.ok{background:#dcfce7;color:#166534}' +
    '.rtl{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}.rtl img{max-width:100%;max-height:80vh;border-radius:8px}';
  document.head.appendChild(s);
})();

/** V48: resit yang dikongsi dari app lain (WhatsApp → Share → PROSmile). Service worker simpan dalam cache 'kongsi', kita ambil di sini. */
async function rtKongsi() {
  if (!('caches' in window)) return;
  try {
    const c = await caches.open('kongsi'), K = await c.keys(); if (!K.length) return;
    if (PS.real() !== 'owner') { await Promise.all(K.map(k => c.delete(k))); return toast('Kongsi resit untuk owner sahaja', true); }
    const F = [];
    for (const k of K) { const r = await c.match(k); if (r) { const b = await r.blob(); F.push(new File([b], decodeURIComponent(r.headers.get('x-nama') || 'resit'), {type: b.type || r.headers.get('content-type') || 'image/jpeg'})); } await c.delete(k); }
    if (F.length) rtSimpan(F);
  } catch (e) {}
}
