// PROSmile: Upload resit (V48) · owner keluarkan resit dari beg, snap / pilih banyak → tersimpan terus (tiada butang Simpan).
// Ruby kelaskan masuk folder dalam Admin › Resit › Resit owner.
// Data: Pusat 37_Resit.gs (resitSenarai, resitHantar, resitLihat, resitBuang). Fail dalam Drive Claude › Resit.
let RT = null, rtPil = 'Baru', rtQ = null;
V.resit = {tab: 'resit', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Upload resit') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  page(bar('Upload resit', 'Snap, tersimpan terus') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { RT = await psApi('pusat', 'resitSenarai', []); } catch (e) { return page(bar('Upload resit') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  rtDraw();
}};
/** Gambar dikecilkan (1600px, JPEG). PDF dihantar asal (had 10MB). */
function rtBaca(f) {
  return new Promise((ok, no) => {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '')) { if (f.size > 1e7) return no(new Error('PDF terlalu besar')); const r = new FileReader(); r.onload = () => ok('data:application/pdf;base64,' + String(r.result).split(',')[1]); r.onerror = () => no(new Error('Fail tak dapat dibaca')); return r.readAsDataURL(f); }
    const i = new Image(), u = URL.createObjectURL(f);
    i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.8)); };
    i.onerror = () => { URL.revokeObjectURL(u); no(new Error('Guna gambar atau PDF sahaja')); }; i.src = u;
  });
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
      '<div class="small" style="margin-top:8px">Hari ni: <b>' + kini + '</b> resit · Belum dikelaskan Ruby: <b>' + baru + '</b></div></div>'
      : '<div class="card"><b>Kelaskan resit owner</b><div class="small">Buka menu <b>Admin</b> → <b>Resit</b> → <b>Resit owner</b> untuk pilih folder.</div></div>') +
    '<div class="pills">' + [['Baru', 'Belum dikelaskan' + (baru ? ' ' + baru : '')], ['Dah', 'Dah masuk folder'], ['Semua', 'Semua']].map(p => '<button class="pill' + (p[0] === rtPil ? ' on' : '') + '" data-pl="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' +
    (L.length ? L.slice(0, 120).map(r => '<div class="card rti"><div class="rth"><b>' + esc(r.tarikh) + (r.amaun ? ' · RM ' + Number(r.amaun).toFixed(2) : '') + '</b><span class="rtg' + (r.status === 'Baru' ? '' : ' ok') + '">' + esc(r.status === 'Baru' ? 'Belum dikelaskan' : r.folder || 'Dah proses') + '</span></div>' +
      (r.nota ? '<div class="small">' + esc(r.nota) + '</div>' : '') +
      '<div class="rtf"><button class="btn" data-l="' + esc(r.id) + '">Lihat</button>' + (own && r.status === 'Baru' ? '<button class="btn" data-b="' + esc(r.id) + '">Buang</button>' : '') + '</div></div>').join('') : '<div class="card muted">Tiada resit.</div>') + '</div>');
  const ambil = e => { const F = Array.from(e.target.files || []); e.target.value = ''; rtSimpan(F); };
  if ($('rtC')) { $('rtC').onclick = () => $('rtCam').click(); $('rtG').onclick = () => $('rtGal').click(); $('rtCam').onchange = ambil; $('rtGal').onchange = ambil; }
  if ($('rtR')) $('rtR').onclick = () => { const g = q.gagal.map(x => x.f); rtQ = null; rtSimpan(g); };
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
    '.rt .rtg{font-size:11.5px;font-weight:800;border-radius:99px;padding:3px 9px;background:#fef3c7;color:#92400e;white-space:nowrap}.rt .rtg.ok{background:#dcfce7;color:#166534}' +
    '.rtl{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}.rtl img{max-width:100%;max-height:80vh;border-radius:8px}';
  document.head.appendChild(s);
})();
