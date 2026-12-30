// PROSmile Marketing · naik.js (V136) · Upload hasil: pilih → sahkan (tick box) → progress setiap fail
// Tiada apa dihantar sebelum butang "Upload" ditekan. Tersalah pilih: buang tick, atau Batal.
// Fail dihantar serentak (3 sekali), tapi didaftar ikut susunan supaya slide 1, 2, 3 kekal ikut nombor.
const NK = {id: '', L: [], jalan: false, siap: false};
const NK_SERENTAK = 3;
const nkSaiz = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const nkJenis = f => f.type || (/\.mov$/i.test(f.name) ? 'video/quicktime' : /\.mp4$/i.test(f.name) ? 'video/mp4' : /\.jpe?g$/i.test(f.name) ? 'image/jpeg' : /\.png$/i.test(f.name) ? 'image/png' : 'application/octet-stream');
const nkNama = s => String(s || '').trim().toLowerCase();

function nkPilih(cb) {
  const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = 'image/*,video/*,application/pdf';
  i.onchange = () => { const F = [...i.files]; if (F.length) cb(F); }; i.click();
}
function lkUpload(id) { if (NK.jalan) return toast('Upload tadi belum habis', true); nkPilih(F => nkBuka(id, F)); }
function nkBuka(id, F) { nkBersih(); NK.id = id; NK.siap = false; nkMasuk(F); }
function nkTambah() { nkPilih(nkMasuk); }
function nkMasuk(F) {
  const ada = (PL.fl[NK.id] || []).map(f => nkNama(f.n));
  F.slice().sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true})).forEach(f => {
    if (NK.L.some(x => x.f.name === f.name && x.f.size === f.size && x.f.lastModified === f.lastModified)) return;   // pilih dua kali
    NK.L.push({f: f, on: true, url: /^image\//.test(nkJenis(f)) ? URL.createObjectURL(f) : '', p: 0, st: '', dua: ada.indexOf(nkNama(f.name)) >= 0});
  });
  nkLukis();
}
function nkBersih() { NK.L.forEach(x => x.url && URL.revokeObjectURL(x.url)); NK.L = []; const d = $('nkBox'); if (d) d.remove(); }
function nkTutup() { if (!NK.jalan) nkBersih(); }

function nkLukis() {
  let d = $('nkBox'); if (!d) { d = document.createElement('div'); d.id = 'nkBox'; d.className = 'nk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.appendChild(d); }
  const n = NK.L.filter(x => x.on).length, mula = NK.jalan || NK.siap, gagal = NK.L.filter(x => x.st === 'gagal').length, sk = (d.querySelector('.nkl') || {}).scrollTop || 0;
  d.innerHTML = '<div class="nkb"><div class="nkh"><b id="nkT"></b><div class="small" id="nkS">' + (NK.jalan ? 'Jangan tutup app sampai siap.' : gagal ? 'Yang berjaya dah disimpan. Cuba semula yang gagal sahaja.' : 'Belum dihantar lagi. Buang tick pada yang tak perlu.') + '</div></div>' +
    '<div class="nkl">' + NK.L.map((x, i) => mula && !x.on ? '' : '<label class="nkr" id="nk' + i + '">' + (mula ? '' : '<input type="checkbox"' + (x.on ? ' checked' : '') + ' onchange="NK.L[' + i + '].on=this.checked;nkLukis()">') +
      (x.url ? '<img src="' + x.url + '" alt="">' : '<span class="nki">' + (/^video/.test(nkJenis(x.f)) ? '🎬' : '📄') + '</span>') +
      '<span class="nkn"><b>' + esc(x.f.name) + '</b><small>' + nkSaiz(x.f.size) + (x.dua && !mula ? ' · <i>nama sama dah di-upload</i>' : '') + '</small>' + (mula ? '<span class="nkp"><i></i></span>' : '') + '</span>' + (mula ? '<em></em>' : '') + '</label>').join('') + '</div>' +
    (NK.jalan ? '' : gagal ? '<div class="acts"><button class="btn ghost" onclick="nkSelesai()">Tutup</button><button class="btn gold" onclick="nkMula()">Cuba semula ' + gagal + ' fail</button></div>'
      : '<button class="btn ghost" onclick="nkTambah()">+ Tambah gambar</button><div class="acts"><button class="btn ghost" onclick="nkTutup()">Batal</button><button class="btn gold" onclick="nkMula()"' + (n ? '' : ' disabled') + '>⬆ Upload ' + n + ' fail</button></div>') + '</div>';
  d.querySelector('.nkl').scrollTop = sk; NK.L.forEach((x, i) => nkBaris(i));
}
/** Kemas kini satu baris sahaja (tak kelip). */
function nkBaris(i) {
  const n = NK.L.filter(x => x.on), ok = n.filter(x => x.st === 'ok').length, T = $('nkT');
  if (T) T.textContent = NK.jalan || NK.siap ? ok + ' / ' + n.length + ' siap' : 'Upload ' + n.length + ' fail ni?';
  const x = NK.L[i], r = $('nk' + i), e = r && r.querySelector('em'); if (!e) return;
  r.className = 'nkr ' + x.st; r.querySelector('.nkp i').style.width = x.p + '%';
  e.textContent = x.st === 'ok' ? '✓' : x.st === 'gagal' ? 'Gagal' : x.st === 'jalan' ? x.p + '%' : 'Tunggu'; e.title = x.err || '';
  if (x.st === 'gagal') r.querySelector('small').textContent = x.err;
}
async function nkMula() {
  const Q = NK.L.map((x, i) => i).filter(i => NK.L[i].on && NK.L[i].st !== 'ok'); if (!Q.length || NK.jalan) return;
  const id = NK.id; Q.forEach(i => { NK.L[i].st = ''; NK.L[i].p = 0; NK.L[i].err = ''; });
  NK.jalan = true; NK.siap = true; PL.naik = id; draw(); nkLukis(); addEventListener('beforeunload', nkJaga);
  let k = 0, daftar = Promise.resolve();
  const satu = async () => { while (k < Q.length) { const i = Q[k++], x = NK.L[i], lepas = daftar; let habis; daftar = new Promise(r => { habis = r; });
    x.st = 'jalan'; nkBaris(i);
    try { await nkHantar(id, x.f, p => { x.p = p; nkBaris(i); }, lepas); x.st = 'ok'; x.p = 100; } catch (e) { x.st = 'gagal'; x.err = e.message || 'Tak dapat dihantar'; }
    habis(); nkBaris(i); } };
  await Promise.all(Array.from({length: Math.min(NK_SERENTAK, Q.length)}, satu));
  try { const o = await psApi('pusat', 'mkFailSenarai', [[id]]); PL.fl[id] = (o || {})[id] || PL.fl[id] || []; } catch (e) {}
  NK.jalan = false; PL.naik = ''; removeEventListener('beforeunload', nkJaga);
  const s = NK.L.find(x => x.on && x.st === 'ok' && /^(image|video)\//.test(nkJenis(x.f)));   // thumbnail = fail pertama
  if (s) { if (/^video/.test(nkJenis(s.f))) lkFrame(s.f, d => lkThumbAuto(id, d)); else { const r = new FileReader(); r.onload = () => lkKecil(r.result, d => lkThumbAuto(id, d)); r.readAsDataURL(s.f); } }
  draw(); if (NK.L.some(x => x.st === 'gagal')) nkLukis(); else setTimeout(nkSelesai, 700);
}
const nkJaga = e => { e.preventDefault(); e.returnValue = ''; };
function nkSelesai() {
  const n = NK.L.filter(x => x.st === 'ok').length, id = NK.id; nkBersih(); NK.siap = false; draw();
  if (n) { toast(n + ' fail dimuat naik · tekan 📅 Schedule'); if (typeof ktLepasUpload === 'function') ktLepasUpload(id); }
}
/** Satu fail: terus ke Drive (ada peratus sebenar), kemudian daftar dalam Pusat ikut giliran. */
async function nkHantar(id, f, maju, lepas, cuba) {
  const jenis = nkJenis(f); let S = null;
  try { S = await psApi('pusat', 'mkFailSesi', [f.name, jenis, f.size]); } catch (e) { if (f.size > 20 * 1048576) throw e; }
  if (!S || !S.url) {   // Pusat tak bagi sesi Drive: cara lama untuk fail kecil (tiada peratus sebenar)
    const b64 = await new Promise((r, x) => { const z = new FileReader(); z.onload = () => r(String(z.result).split(',')[1]); z.onerror = () => x(new Error('Fail tak dapat dibaca')); z.readAsDataURL(f); });
    maju(50); await lepas; return psApi('pusat', 'mkFailNaik', [id, f.name, jenis, b64, '']);
  }
  let did; try { did = await new Promise((ok, no) => {
    const x = new XMLHttpRequest(); x.open('PUT', S.url); x.setRequestHeader('Content-Type', jenis);
    x.upload.onprogress = e => { if (e.lengthComputable) maju(Math.min(99, Math.round(e.loaded * 99 / e.total))); };
    x.onload = () => { if (x.status !== 200 && x.status !== 201) return no(new Error('Drive tolak upload (' + x.status + ')')); try { ok(JSON.parse(x.responseText).id); } catch (e) { no(new Error('Jawapan Drive tak lengkap')); } };
    x.onerror = () => no(new Error('Internet terputus')); x.send(f);
  }); } catch (e) { if (cuba) throw e; maju(0); await plTidur(1500); return nkHantar(id, f, maju, lepas, 1); }   // cuba semula sekali sendiri
  await lepas; return psApi('pusat', 'mkFailDaftar', [id, S.nama || f.name, jenis, did]);
}

// ---------- Senarai fail yang dah di-upload (Hasil › 🖼 Fail): buka / buang satu-satu ----------
function nkFail(id) {
  const F = PL.fl[id] || []; if (!F.length) return '';
  const kira = {}; F.forEach(f => { const n = nkNama(f.n); kira[n] = (kira[n] || 0) + 1; });
  return '<details class="ktsk nkf"' + (NK.bk === id ? ' open' : '') + ' ontoggle="if(this.open)NK.bk=\'' + id + '\';else if(NK.bk===\'' + id + '\')NK.bk=\'\'"><summary>🖼 Fail yang dah di-upload (' + F.length + ')</summary>' +
    F.map((f, i) => '<p><a class="lnk2" href="' + esc(f.u) + '" target="_blank" rel="noopener">' + (i + 1) + '. ' + esc(f.n) + '</a>' + (kira[nkNama(f.n)] > 1 ? '<i>dua kali</i>' : '') + '<button onclick="lkBuang(\'' + id + '\',\'' + esc(f.id) + '\')" aria-label="Buang ' + esc(f.n) + '">Buang</button></p>').join('') + '</details>';
}
document.head.insertAdjacentHTML('beforeend', '<style>.nk{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:90;display:flex;align-items:flex-end;justify-content:center}.nkb{background:#fff;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));width:100%;max-width:520px;max-height:88vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box}.nkb .btn{margin:0}.nkh b{font-size:18px}.nkl{overflow:auto;flex:1;min-height:0}' +
  '.nkr{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f0f0f0}.nkr input{width:24px;height:24px;flex:none;accent-color:#d4af37}.nkr img,.nki{width:44px;height:54px;border-radius:8px;object-fit:cover;flex:none;background:#f4f4f4;display:flex;align-items:center;justify-content:center;font-size:20px}.nkn{flex:1;min-width:0}.nkn b{display:block;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nkn small{color:#666;font-size:12px}.nkn small i,.nkf i{color:#b45309;font-style:normal;font-weight:800}' +
  '.nkp{display:block;height:6px;border-radius:3px;background:#eee;margin-top:5px;overflow:hidden}.nkp i{display:block;height:100%;width:0;background:#d4af37;transition:width .2s}.nkr em{font-style:normal;font-weight:800;font-size:13px;width:52px;text-align:right;color:#666}.nkr.ok .nkp i{background:#16a34a}.nkr.ok em{color:#166534}.nkr.gagal em,.nkr.gagal small{color:#b91c1c}' +
  '.nkf p{display:flex;align-items:center;gap:8px;margin:0;border-bottom:1px solid #f0f0f0;min-height:42px}.nkf a{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nkf i{font-size:11.5px}.nkf button{border:0;background:none;color:#b91c1c;font:inherit;font-weight:800;min-height:42px;padding:0 4px;cursor:pointer}</style>');
