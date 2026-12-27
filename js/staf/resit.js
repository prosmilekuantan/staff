// PROSmile: Upload resit (V48) · owner keluarkan resit dari beg, snap / pilih banyak → tersimpan terus (tiada butang Simpan).
// Ruby kelaskan masuk folder dalam Admin › Resit › Resit owner.
// Data: Pusat 37_Resit.gs (resitSenarai, resitHantar, resitLihat, resitBuang). Fail dalam Drive Claude › Resit.
let RT = null, rtQ = null;
const rtDah = () => localStorage.getItem('psRtBayar') || '';   // V53: 'dah' = resit dah dibayar (terus PAID)
if (/[?&]kongsi=1/.test(location.search) && location.hash.slice(1) !== 'resit') history.replaceState(null, '', location.pathname + '#resit');   // V48: datang dari Share
V.hutang = {tab: 'resit', render() { return V.resit.render(); }};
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
const RT_BLN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
let rtBulan = '', rtBuka = '', rtSel = {};   // V75: rtSel = resit dipilih untuk buang sekali gus
/** V49: senarai ikut bulan (tarikh pada resit), susun ikut tarikh. 👁 lihat · 📁 kelaskan / betulkan · ✓ dah diurus. */
function rtDraw() {
  const RH = location.hash.slice(1).split('/')[0], HUT = RH === 'hutang';   // V62: #hutang = invois supplier belum bayar (semua bulan)
  if (!document.querySelector('.view') || (RH !== 'resit' && !HUT)) return;
  const own = PS.real() === 'owner', urus = own || PS.real() === 'manager', aku = (PS.info().me || {}).nama || '', hari = LAJU.hari(); if (!rtBulan) rtBulan = hari.slice(0, 7);
  const tk = r => String(r.tarikh || r.masa || '').slice(0, 10), lewat = r => !HUT && String(r.masa || '').slice(0, 7) === rtBulan && tk(r).slice(0, 7) < rtBulan, L = HUT ? RT.list.filter(r => r.jenis === 'Invois' && !r.bayar) : RT.list.filter(r => tk(r).slice(0, 7) === rtBulan || lewat(r));
  const sus = localStorage.getItem('psRtSort') || 'tarikh', ikutT = (x, y) => tk(y).localeCompare(tk(x)) || String(y.masa).localeCompare(String(x.masa));   // V50: susun ikut tarikh / item / folder
  L.sort(sus === 'item' ? (x, y) => String(x.kedai || x.nota || 'Resit').localeCompare(String(y.kedai || y.nota || 'Resit')) || ikutT(x, y) : sus === 'folder' ? (x, y) => (x.status === 'Baru') - (y.status === 'Baru') || String(x.folder || '').localeCompare(String(y.folder || '')) || ikutT(x, y) : ikutT);
  const baru = RT.list.filter(r => r.status === 'Baru').length, kini = RT.list.filter(r => String(r.masa || '').slice(0, 10) === hari).length, q = rtQ || {n: 0, ok: 0, gagal: []}, siap = q.ok + q.gagal.length >= q.n;
  const ansDah = r => r.ansuran ? r.ansuran.bayar.reduce((s, x) => s + x.rm, 0) : 0, ansBln = (a, k) => { const d = new Date(Number(a.mula.slice(0, 4)), Number(a.mula.slice(5, 7)) - 1 + k, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); };
  const ansBah = (a, k) => { const b = Math.floor(a.rm / a.n * 100) / 100; return k < a.n - 1 ? b : Math.round((a.rm - b * (a.n - 1)) * 100) / 100; };
  const DUE = RT.list.filter(r => r.ansuran && !r.bayar && ansBln(r.ansuran, r.ansuran.bayar.length) <= rtBulan);   // V59: ansuran jatuh bulan ni (atau tertunggak)
  const jum = L.reduce((s, r) => s + (Number(r.amaun) || 0), 0), blm = L.filter(r => !r.bayar).reduce((s, r) => s + (Number(r.amaun) || 0) - ansDah(r), 0), [Y, M] = rtBulan.split('-').map(Number);
  const opt = v => '<option value="">Ruby kelaskan</option>' + (RT.folder || []).map(f => '<option' + (f === v ? ' selected' : '') + '>' + esc(f) + '</option>').join('');
  page(bar('Upload resit', 'Snap, tersimpan terus') + '<div class="view rt">' +
    (urus ? '<div class="card"><input type="file" id="rtCam" accept="image/*" capture="environment" hidden><input type="file" id="rtGal" accept="image/*" multiple hidden><input type="file" id="rtFil" accept="application/pdf,image/*" multiple hidden>' +
      '<div class="small" style="font-weight:800;margin-bottom:6px">Resit yang nak upload ni:</div><div class="rtby">' + [['', 'Unpaid'], ['dah', 'Paid']].map(o => '<button type="button" data-dah="' + o[0] + '" class="' + (rtDah() === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>' +
      '<div class="small" style="margin:4px 0 8px">' + (rtDah() ? 'Terus dicop PAID. Guna duit sendiri? Buka resit dan tick Claim.' : 'Masuk senarai bayar Ruby. Ansuran: buka resit dan tick Ansuran.') + '</div>' +
      '<div class="rtb"><button class="btn gold" id="rtC">📷 Snap</button><button class="btn" id="rtG">🖼 Photos</button><button class="btn" id="rtF">📄 Files</button></div>' +
      (q.n ? '<div class="rtq"><b>' + (siap ? '✓ ' + q.ok + ' resit disimpan' : 'Menyimpan ' + (q.ok + q.gagal.length + 1) + ' / ' + q.n + '…') + '</b>' +
        (q.gagal.length ? '<div class="small" style="color:#b91c1c">' + q.gagal.length + ' gagal disimpan.</div>' + (siap ? '<button class="btn" id="rtR">Cuba semula yang gagal</button>' : '') : siap ? '<div class="small">Resit fizikal boleh dibuang.</div>' : '') + '</div>' : '') +
      '<div class="small rtk0"><span>Hari ni: <b>' + kini + '</b> · Belum diurus: <b>' + baru + '</b></span><label><input type="checkbox" id="rtAC"' + (localStorage.getItem('psRtCrop') === '0' ? '' : ' checked') + '> Auto crop</label></div></div>'
      : '<div class="card"><div class="small">Ruby: kelaskan dalam menu <b>Admin</b> → <b>Resit</b> → <b>Resit owner</b>.</div></div>') +
    (HUT ? '<div class="card"><b>Hutang supplier · RM ' + L.reduce((s, r) => s + (Number(r.amaun) || 0) - ansDah(r), 0).toFixed(2) + '</b><div class="small">' + L.length + ' invois belum bayar penuh (semua bulan). Ansuran tunjuk baki.</div></div>' : '') +
    (urus && !HUT ? (() => { const U = RT.list.filter(r => !r.bayar), hu = U.reduce((s, r) => s + (Number(r.amaun) || 0) - ansDah(r), 0), C = RT.claimBelum || [], cl = C.reduce((s, r) => s + (Number(r.amaun) || 0), 0);
      return '<div class="rtck"><a href="#hutang"><small>Hutang (belum bayar)</small><b>RM ' + hu.toFixed(2) + '</b><small>' + U.length + ' invois ›</small></a><a href="#claim" class="cl"><small>Claim belum diambil</small><b>RM ' + cl.toFixed(2) + '</b><small>' + C.length + ' resit ›</small></a></div>'; })() : '') +
    '<div class="rtm"' + (HUT ? ' hidden' : '') + '><button class="btn" id="rtP" aria-label="Bulan lepas">‹</button><div><b>' + RT_BLN[M - 1] + ' ' + Y + '</b><div class="small">' + L.length + ' resit · RM ' + jum.toFixed(2) + (blm ? ' · <b style="color:#b91c1c">Belum bayar RM ' + blm.toFixed(2) + '</b>' : '') + (L.filter(r => !r.bayar && r.lulus).length ? ' · ' + L.filter(r => !r.bayar && r.lulus).length + ' dah lulus, tunggu bayar' : '') + '</div></div><button class="btn" id="rtN" aria-label="Bulan depan">›</button></div>' +
    '<div class="rts"><label>Susun <select id="rtSu">' + [['tarikh', 'Tarikh'], ['item', 'Item (kedai)'], ['folder', 'Folder']].map(o => '<option value="' + o[0] + '"' + (o[0] === sus ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label></div>' +
    (DUE.length ? '<div class="card" style="border:1.5px solid #d4af37"><b>Ansuran perlu bayar · ' + RT_BLN[M - 1] + '</b>' + DUE.map(r => { const a = r.ansuran, k = a.bayar.length, lw = ansBln(a, k) < rtBulan;
      return '<button class="akrow" data-due="' + esc(r.id) + '" style="display:flex;justify-content:space-between;width:100%;border:0;background:none;padding:8px 0;border-top:1px solid #eee;text-align:left"><span><b>' + esc(r.kedai || r.nota || 'Resit') + '</b><br><span class="small">Bayaran ' + (k + 1) + ' / ' + a.n + (lw ? ' · <b style="color:#b91c1c">tertunggak</b>' : '') + '</span></span><b>RM ' + ansBah(a, k).toFixed(2) + '</b></button>'; }).join('') + '</div>' : '') +
    (L.length ? '<div class="card rtl0">' + L.map(r => { const ur = r.status !== 'Baru', b = rtBuka === r.id;
      return '<div class="rtr' + (b ? ' on' : '') + '" data-id="' + esc(r.id) + '">' + (own && !r.bayar ? '<input type="checkbox" class="rtsel" data-sel="' + esc(r.id) + '"' + (rtSel[r.id] ? ' checked' : '') + ' aria-label="Pilih untuk buang">' : '') + '<div class="rtd">' + Number(tk(r).slice(8, 10)) + (lewat(r) ? '<small>' + RT_BLN[Number(tk(r).slice(5, 7)) - 1].slice(0, 3) + '</small>' : '') + '</div>' +
        '<div class="rtn"><b>' + esc(r.kedai || r.nota || 'Resit') + '</b><div class="rtn2"><span class="rta">' + (r.amaun ? 'RM ' + Number(r.amaun).toFixed(2) : 'RM –') + '</span>' + (r.bayar ? '<span class="rtpaid">PAID</span>' : '') + (r.claim ? '<span class="rtg ' + (r.claimAmbil ? 'ok' : 'lw') + '">' + (r.claimAmbil ? 'Claimed' : 'Claim') + '</span>' : '') + (r.ansuran && !r.bayar ? '<span class="rtg inv">Ansuran ' + r.ansuran.bayar.length + '/' + r.ansuran.n + '</span>' : '') + '</div>' +
          '<div class="rtn3">' + (r.jenis === 'Invois' ? '<span class="rtg inv">Invois</span>' : '') + (lewat(r) ? '<span class="rtg lw">Masuk lewat</span>' : '') + (r.oleh && r.oleh !== aku ? '<span class="small">oleh ' + esc(String(r.oleh).split(' ').slice(0, 2).join(' ')) + '</span>' : '') + '</div></div>' +
        '<div class="rtz"><div class="rtz1"><button class="rti2" data-l="' + esc(r.id) + '" aria-label="Lihat">👁</button>' + (urus ? '<button class="rti2" data-k aria-label="Kelaskan">📁</button>' : '') +
        '<span class="rti2 rtc' + (ur ? ' ok' : '') + '" title="' + esc(ur ? 'Diurus oleh ' + (r.proses || '') : 'Belum diurus') + '">✓</span></div>' + (ur ? '<span class="rtg ok">' + esc(r.folder || 'Dah proses') + '</span>' : '<span class="rtg">Belum</span>') + '</div></div>' +
        (b ? '<div class="rtp" data-id="' + esc(r.id) + '"><div class="rtp2"><label class="lb">Tarikh<input class="in" type="date" data-t value="' + esc(tk(r)) + '"></label><label class="lb">RM<input class="in" data-a inputmode="decimal" value="' + (r.amaun || '') + '"></label></div>' +
          '<label class="lb">Kedai / perkara<input class="in" data-d maxlength="40" value="' + esc(r.kedai || '') + '"></label><div class="rtp2"><label class="lb">Folder<select class="in" data-f>' + opt(ur ? r.folder : '') + '</select></label><label class="lb">Jenis<select class="in" data-j>' + ['Resit', 'Invois'].map(j => '<option' + ((r.jenis || 'Resit') === j ? ' selected' : '') + '>' + j + '</option>').join('') + '</select></label></div>' +
          (!r.bayar && !(r.ansuran && r.ansuran.bayar.length) ? '<div class="rtan"><label class="rtat"><input type="checkbox" data-ao' + (r.ansuran ? ' checked' : '') + '> Ansuran</label><select class="in" data-an' + (r.ansuran ? '' : ' disabled') + '>' + [2, 3, 4, 5, 6, 12].map(n => '<option value="' + n + '"' + (r.ansuran && r.ansuran.n === n ? ' selected' : '') + '>Bayar ' + n + ' kali</option>').join('') + '</select></div>' : '') +
          '<div class="rtf"><button class="btn gold" data-s>Simpan</button><button class="btn" data-o>🔍 Baca semula</button>' + (own && !r.bayar ? '<button class="btn" data-b>Buang</button>' : '') + '</div>' +
          (r.bayar ? '<label class="rtcl"><input type="checkbox" data-cl' + (r.claim ? ' checked' : '') + (r.claimAmbil ? ' disabled' : '') + '> <span><b>Claim (duit saya)</b><small>' + (r.claimAmbil ? 'Dah diambil ' + esc(r.claimAmbil) : 'Tick kalau bayar guna duit / kad sendiri') + '</small></span></label>' : '') +
          (r.bayar ? '<div class="rtpd">💵 Dibayar ' + esc(r.bayar) + ' · ' + esc(r.bayarCara || '') + ' · oleh ' + esc(r.bayarOleh || '') + '</div>'
            : (r.ansuran ? '<div class="rtpb"><b>Ansuran ' + r.ansuran.n + ' kali · baki RM ' + ((Number(r.amaun) || 0) - ansDah(r)).toFixed(2) + '</b>' + Array.from({length: r.ansuran.n}, (_, k) => { const x = r.ansuran.bayar[k]; return '<div class="small">' + (k + 1) + '. ' + RT_BLN[Number(ansBln(r.ansuran, k).slice(5, 7)) - 1].slice(0, 3) + ' ' + ansBln(r.ansuran, k).slice(0, 4) + ' · RM ' + ansBah(r.ansuran, k).toFixed(2) + (x ? ' · ✓ dibayar ' + esc(x.t) + ' (' + esc(x.cara) + ')' : '') + '</div>'; }).join('') + (r.ansuran.bayar.length ? '' : '<button class="btn sm" data-ans="1" style="margin-top:6px">Batal ansuran</button>') + '</div>'
              : '') +
            '<div class="rtpb"><b>' + (r.ansuran ? 'Tanda bayaran ke-' + (r.ansuran.bayar.length + 1) + ' (RM ' + ansBah(r.ansuran, r.ansuran.bayar.length).toFixed(2) + ')' : 'Tanda dibayar') + '</b><div class="rtp2"><input class="in" type="date" data-bt value="' + hari + '"><select class="in" data-bc><option>Transfer</option><option>Tunai</option><option>Kad</option></select></div><button class="btn" data-by>💵 Tanda dibayar</button></div>') +
          (r.baca === 'Gagal' ? '<div class="small">Resit ni tak dapat dibaca sendiri. Isi tarikh dan RM.</div>' : '') + '</div>' : '');
    }).join('') + '</div>' : '<div class="card muted">Tiada resit bulan ni.</div>') +
    (own ? '<details class="card"><summary><b>⚙ Senarai folder</b></summary><div class="small" style="margin:6px 0">Satu baris satu folder. Folder Drive dibuat sendiri bila mula diguna.</div><textarea class="in" id="rtFL" rows="8" style="width:100%;padding:8px">' + esc((RT.folder || []).join('\n')) + '</textarea><button class="btn gold" id="rtFS" style="margin-top:8px">Simpan senarai folder</button></details>' : '') + '</div>');
  const ambil = e => { const F = Array.from(e.target.files || []); e.target.value = ''; rtSimpan(F); };
  if ($('rtC')) { $('rtC').onclick = () => $('rtCam').click(); $('rtG').onclick = () => $('rtGal').click(); $('rtF').onclick = () => $('rtFil').click(); $('rtCam').onchange = ambil; $('rtGal').onchange = ambil; $('rtFil').onchange = ambil; }
  document.querySelectorAll('.rt [data-dah]').forEach(b => b.onclick = () => { localStorage.setItem('psRtBayar', b.dataset.dah); rtDraw(); });
  document.querySelectorAll('.rt [data-lu]').forEach(b => b.onclick = async () => { if (await kerja(b, () => psApi('pusat', 'resitLulus', [b.closest('.rtp').dataset.id]))) { toast('✓ Diluluskan. Ruby akan bayar.'); rtDraw(); } });
  if ($('rtAC')) $('rtAC').onchange = e => localStorage.setItem('psRtCrop', e.target.checked ? '1' : '0');
  if ($('rtR')) $('rtR').onclick = () => { const g = q.gagal.map(x => x.f); rtQ = null; rtSimpan(g); };
  const geser = n => { const d = new Date(Y, M - 1 + n, 1); rtBulan = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); rtBuka = ''; rtDraw(); };
  $('rtSu').onchange = e => { localStorage.setItem('psRtSort', e.target.value); rtDraw(); };
  $('rtP').onclick = () => geser(-1); $('rtN').onclick = () => geser(1);
  document.querySelectorAll('.rt [data-l]').forEach(b => b.onclick = () => rtLihat(b.dataset.l));
  document.querySelectorAll('.rt [data-cl]').forEach(c => c.onchange = async () => { c.disabled = true; try { RT = await psApi('pusat', 'resitClaim', [c.closest('.rtp').dataset.id, c.checked]); toast(c.checked ? 'Ditanda Claim' : 'Bukan claim'); } catch (e) { toast(e.message, true); } rtDraw(); });
  document.querySelectorAll('.rt [data-ao]').forEach(c => c.onchange = () => { c.closest('.rtp').querySelector('[data-an]').disabled = !c.checked; });
  document.querySelectorAll('.rt [data-sel]').forEach(c => { c.onclick = e => e.stopPropagation(); c.onchange = () => { if (c.checked) rtSel[c.dataset.sel] = 1; else delete rtSel[c.dataset.sel]; rtSelBar(); }; }); rtSelBar();
  document.querySelectorAll('.rt [data-k]').forEach(b => b.onclick = () => { const id = b.closest('[data-id]').dataset.id; rtBuka = rtBuka === id ? '' : id; rtDraw(); });
  const kerja = async (b, fn) => { b.disabled = true; try { RT = await fn(); return true; } catch (e) { toast(e.message, true); b.disabled = false; return false; } };
  document.querySelectorAll('.rt [data-s]').forEach(b => b.onclick = async () => {
    const c = b.closest('.rtp'), id = c.dataset.id, r = RT.list.find(x => x.id === id), f = c.querySelector('[data-f]').value, a = c.querySelector('[data-a]').value, tt = c.querySelector('[data-t]').value, d = c.querySelector('[data-d]').value, j = c.querySelector('[data-j]').value;
    const ok = await kerja(b, async () => {
      if (r && r.status !== 'Baru' && !f) await psApi('pusat', 'resitKelas', [id, '', '', '']);
      let x = await psApi('pusat', 'resitUbah', [id, {amaun: a, tarikh: tt, kedai: d, jenis: j}]);
      const ao = c.querySelector('[data-ao]'), n = ao && ao.checked ? Number(c.querySelector('[data-an]').value) : 0;   // V75: ansuran disimpan sekali dengan Simpan
      if (ao && r && !r.bayar && (n ? !r.ansuran || r.ansuran.n !== n : !!r.ansuran)) { if (n && !(Number(a) > 0)) throw new Error('Isi RM dulu untuk ansuran'); x = await psApi('pusat', 'resitAnsuran', [id, n]); }
      return f ? psApi('pusat', 'resitKelas', [id, f, a, '', tt, d]) : x;
    });
    if (ok) { toast(f ? 'Masuk folder ' + f : 'Disimpan. Ruby akan kelaskan.'); rtBuka = ''; rtDraw(); }
  });
  document.querySelectorAll('.rt [data-o]').forEach(b => b.onclick = async () => { b.textContent = 'Membaca…'; if (await kerja(b, () => psApi('pusat', 'resitBaca', [b.closest('.rtp').dataset.id]))) { toast('Resit dibaca'); rtDraw(); } else b.textContent = '🔍 Baca semula'; });
  document.querySelectorAll('.rt .rtp [data-b]').forEach(b => b.onclick = async () => { if (!confirm('Buang resit ni? Fail dalam Drive pun dibuang.')) return; if (await kerja(b, () => psApi('pusat', 'resitBuang', [b.closest('.rtp').dataset.id]))) { rtBuka = ''; rtDraw(); } });
  document.querySelectorAll('.rt [data-by]').forEach(b => b.onclick = async () => { const c = b.closest('.rtp'), r = RT.list.find(x => x.id === c.dataset.id), tt = c.querySelector('[data-bt]').value, cr = c.querySelector('[data-bc]').value;
    if (r && r.ansuran) { const k = r.ansuran.bayar.length; if (!confirm('Tanda bayaran ke-' + (k + 1) + ' / ' + r.ansuran.n + ' (RM ' + ansBah(r.ansuran, k).toFixed(2) + ') untuk ' + (r.kedai || 'resit') + ' pada ' + tt + '?')) return; }
    else if (!confirm('Tanda ' + (r && r.kedai || 'resit') + (r && r.amaun ? ' RM ' + Number(r.amaun).toFixed(2) : '') + ' sebagai DIBAYAR pada ' + tt + ' (' + cr + ')?\n\nLepas ni tak boleh ubah balik.')) return;
    if (await kerja(b, () => psApi('pusat', 'resitBayar', [c.dataset.id, tt, cr]))) { toast(r && r.ansuran ? '💵 Bayaran ansuran ditanda' : '💵 Ditanda dibayar'); rtDraw(); } });
  document.querySelectorAll('.rt [data-due]').forEach(b => b.onclick = () => { const r = RT.list.find(x => x.id === b.dataset.due); rtBulan = String(r.tarikh || r.masa || '').slice(0, 7); rtBuka = r.id; rtDraw(); });
  document.querySelectorAll('.rt [data-ans]').forEach(b => b.onclick = async () => { const c = b.closest('.rtp'), n = b.dataset.ans === 'set' ? c.querySelector('[data-an]').value : 0;
    if (await kerja(b, () => psApi('pusat', 'resitAnsuran', [c.dataset.id, n]))) { toast(n ? 'Ansuran ' + n + ' kali disimpan' : 'Ansuran dibatalkan'); rtDraw(); } });
  if ($('rtFS')) $('rtFS').onclick = async () => { try { RT = await psApi('pusat', 'resitFolderSet', [$('rtFL').value.split('\n')]); toast('Senarai folder disimpan'); rtDraw(); } catch (e) { toast(e.message, true); } };
}
/** Simpan terus satu-satu ikut giliran. Snap baru masa giliran berjalan → ditambah ke hujung. */
async function rtSimpan(F) {
  if (!F.length) return;
  const q = rtQ && rtQ.ok + rtQ.gagal.length < rtQ.n ? rtQ : (rtQ = {n: 0, ok: 0, gagal: [], antri: [], tanya: []});
  q.n += F.length; q.antri.push(...F.map(x => x instanceof Blob ? {f: x, dah: !!rtDah()} : x)); rtBulan = ''; rtDraw();
  if (q.jalan) return; q.jalan = true;
  while (q.antri.length) {
    const it = q.antri.shift();
    try { const u = await rtBaca(it.f), r = await psApi('pusat', 'resitHantar', [{fail: u, jenis: '', nota: '', nama: it.f.name || '', paksa: !!it.paksa, dahBayar: !!it.dah}]);
      if (r && r.tolak) { q.tanya.push(Object.assign({f: it.f, dah: it.dah}, r)); q.n--; } else { RT = r; q.ok++; } }
    catch (e) { q.gagal.push({f: it.f, m: e.message}); }
    rtDraw();
  }
  q.jalan = false;
  // V50: tanya dulu untuk penyata / resit berganda
  const T = q.tanya.splice(0), lagi = [];
  for (const x of T) {
    const nm = x.nama ? '"' + x.nama.slice(0, 30) + '"' : 'Fail ni';
    const msg = x.tolak === 'penyata' ? nm + ' nampak macam PENYATA (statement), bukan resit atau invois.\n\nTak disimpan. Tekan OK kalau nak simpan juga.'
      : nm + ' mungkin resit berganda. Sama dengan:\n' + (x.dengan.tarikh || '') + ' · ' + (x.dengan.kedai || 'Resit') + ' · RM ' + Number(x.dengan.amaun || 0).toFixed(2) + (x.dengan.oleh ? ' (oleh ' + x.dengan.oleh + ')' : '') + '\n\nTak disimpan. Tekan OK kalau nak simpan juga.';
    if (confirm(msg)) lagi.push({f: x.f, paksa: true, dah: x.dah});
  }
  if (lagi.length) return rtSimpan(lagi);
  if (T.length || q.gagal.length) rtDraw();
  toast(q.gagal.length ? q.gagal.length + ' resit gagal. Tekan Cuba semula.' : '✓ ' + q.ok + ' resit disimpan' + (T.length ? ' · ' + T.length + ' tak disimpan' : ''), !!q.gagal.length);
}
async function rtLihat(id) {
  let u; try { u = await psApi('pusat', 'resitLihat', [id]); } catch (e) { return toast(e.message, true); }
  if (String(u).indexOf('data:application/pdf') === 0) { const b = atob(u.split(',')[1]), z = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) z[i] = b.charCodeAt(i); window.open(URL.createObjectURL(new Blob([z], {type: 'application/pdf'})), '_blank'); return; }
  const d = document.createElement('div'); d.className = 'rtl'; d.innerHTML = '<img alt="Resit"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = u; d.onclick = e => { if (e.target.tagName !== 'IMG') d.remove(); }; document.body.appendChild(d);
}
(function () {
  const s = document.createElement('style');
  s.textContent = '.rt .rtb{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:8px}.rt .rtb .btn{min-height:52px;font-size:15px}.rt .rtq{margin-top:10px;padding:10px 12px;border-radius:10px;background:#f6f6f6;display:flex;flex-direction:column;gap:6px}' +
    '.rt .rtk0{margin-top:8px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.rt .rtm{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0 10px;text-align:center}.rt .rtm .btn{min-height:40px;width:44px;padding:0;font-size:20px}' +
    '.rt .rtl0{padding:4px 10px}.rt .rtcl{display:flex;gap:10px;align-items:flex-start;margin:10px 0;padding:10px;border-radius:10px;background:#fffaf0;border:1px solid #f1e2b3}.rt .rtcl input{width:20px;height:20px;accent-color:#111;margin-top:2px}.rt .rtcl small{display:block;color:#777;font-size:12px}.rt .rtck{display:flex;gap:6px;margin:4px 0 10px}.rt .rtck a{flex:1;text-align:center;padding:9px 6px;border-radius:12px;background:#fff;border:1px solid #e5e5e5;font-weight:800;font-size:13px;color:#111;text-decoration:none}.rt .rtck a b{display:block;font-size:15px}.rt .rtck a.cl b{color:#b45309}.rt .rtsel{width:20px;height:20px;flex:none;accent-color:#111;margin:0}.rt .rtan{display:flex;gap:8px;align-items:center;margin-top:8px}.rt .rtat{display:flex;gap:6px;align-items:center;font-weight:800;font-size:14px;flex:none}.rt .rtat input{width:20px;height:20px;accent-color:#111}.rt .rtan select{flex:1}.rt .rtan select:disabled{opacity:.45}.rt .rtr{display:flex;align-items:center;gap:6px;padding:10px 0;border-bottom:1px solid #eee}.rt .rtr:last-of-type{border-bottom:0}.rt .rtd{width:30px;font-weight:900;font-size:18px;text-align:center}' +
    '.rt .rtn{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.rt .rtn b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rt .rtn2{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.rt .rta{font-weight:800;font-size:13px;white-space:nowrap}' +
    '.rt .rti2{border:0;background:#f3f3f3;border-radius:10px;width:32px;height:32px;font-size:15px;display:inline-flex;align-items:center;justify-content:center;flex:none}.rt .rtc{color:#bbb;font-weight:900}.rt .rtc.ok{background:#dcfce7;color:#166534}' +
    '.rt .rtg{font-size:11px;font-weight:800;border-radius:99px;padding:2px 8px;background:#fef3c7;color:#92400e;white-space:nowrap}.rt .rtg.ok{background:#dcfce7;color:#166534}' +
    '.rt .rts{display:flex;justify-content:flex-end;margin:-4px 2px 8px}.rt .rts select{border:1px solid #ddd;border-radius:99px;padding:5px 10px;font-weight:700;background:#fff;margin-left:6px}' +
    '.rt .rtd small{display:block;font-size:10px;font-weight:800;color:#b45309}.rt .rtn3{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.rt .rtn3:empty{display:none}.rt .rtz{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none;max-width:118px}.rt .rtz1{display:flex;gap:5px}.rt .rtz .rtg{max-width:118px;overflow:hidden;text-overflow:ellipsis}' +
    '.rt .rtpaid{font-size:10.5px;font-weight:900;letter-spacing:.08em;color:#b91c1c;border:2px solid #b91c1c;border-radius:5px;padding:0 5px;transform:rotate(-8deg)}.rt .rtby{display:grid;grid-template-columns:1fr 1fr;gap:6px}.rt .rtby button{min-height:40px;border:1px solid #d4d4d8;border-radius:99px;background:#fff;font-weight:800;font-size:13px;color:#111;cursor:pointer}.rt .rtby button.on{background:#111;color:#fff;border-color:#111}.rt .rtg.lul{background:#e0e7ff;color:#3730a3}.rt .rtg.inv{background:#e0e7ff;color:#3730a3}.rt .rtg.lw{background:#ffedd5;color:#9a3412}' +
    '.rt .rtpb{border-top:1px dashed #ddd;padding-top:8px;display:flex;flex-direction:column;gap:6px}.rt .rtpd{font-weight:700;color:#166534;background:#dcfce7;border-radius:8px;padding:8px 10px}' +
    '.rt .rtp{background:#fafafa;border-radius:12px;padding:10px;margin:0 0 10px;display:flex;flex-direction:column;gap:8px}.rt .rtp2{display:grid;grid-template-columns:1fr 100px;gap:8px}.rt .rtp .in{width:100%}.rt .rtf{display:flex;flex-wrap:wrap;gap:6px}.rt .rtf .btn{min-height:38px;padding:0 12px}' +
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

/* V75: buang banyak resit sekali gus (owner, resit belum dibayar sahaja) */
function rtSelBar() {
  let b = $('rtSelB'); const ids = Object.keys(rtSel).filter(id => document.querySelector('.rt [data-sel="' + id + '"]'));
  if (!ids.length) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'rtSelB'; b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:92px;z-index:50;background:#111;color:#fff;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.25)'; document.body.appendChild(b); }
  b.innerHTML = '<b style="flex:1">' + ids.length + ' resit dipilih</b><button class="btn" id="rtSelX" style="width:auto;margin:0;min-height:38px">Batal</button><button class="btn mrh" id="rtSelD" style="width:auto;margin:0;min-height:38px;background:#dc2626;color:#fff">🗑 Buang</button>';
  $('rtSelX').onclick = () => { rtSel = {}; rtDraw(); };
  $('rtSelD').onclick = async () => {
    if (!confirm('Buang ' + ids.length + ' resit? Fail dalam Drive pun dibuang.')) return; $('busy').classList.add('on'); let ok = 0, gagal = 0;
    for (const id of ids) { try { RT = await psApi('pusat', 'resitBuang', [id]); ok++; } catch (e) { gagal++; } delete rtSel[id]; }
    $('busy').classList.remove('on'); toast(ok + ' resit dibuang' + (gagal ? ' · ' + gagal + ' gagal' : '')); rtDraw();
  };
}
window.addEventListener('hashchange', () => { const b = $('rtSelB'); if (b) b.remove(); rtSel = {}; });
