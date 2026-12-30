// PROSmile Marketing · langkah.js (V87) · Panel petak Planner: 4 langkah
// 1 💡 Idea → 2 📋 Buat dalam Claude → 3 ⬆ Upload hasil → 4 📅 Schedule
// Claude kekal di luar app: app cuma salin prompt dan terima fail siap.
const LK_NAMA = {vid: 'Video', kes: 'Clinical case', sim: 'Simpan'};
const LK_BUAT = {
  sim: ['📋 Prompt poster', 'Paste dalam chat Claude. Claude buat poster/carousel. Bila puas hati, download.'],
  kes: ['📋 Prompt clinical case', 'Paste dalam chat Claude dan upload gambar before/after pesakit (tanpa muka/nama). Bila puas hati, download.'],
  vid: ['📋 Prompt video', 'Paste dalam chat Claude dan upload raw footage. Claude bagi skrip, caption dan cara edit. Bila siap, download video.']
};
PL.fl = PL.fl || {};
function lkCuti(d) { const c = (typeof cutiL === 'function' ? cutiL() : []).find(x => x[0] === d); return c ? c[1] : ''; }
async function lkSalin(t, msg) {
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
  if (!ok) { window.prompt('Salin prompt ni:', t); return; } toast(msg);
}
function lkIdea(d, kol) {
  const c = lkCuti(d), v = ($('pe_t') || {}).value || '';
  lkSalin([SH_J[kol][2] + ' IDEA', 'Tarikh post: ' + tkhP(d) + (c ? ' (' + c + ')' : ''), 'Jenis: ' + LK_NAMA[kol] + ' · ' + KOL.find(x => x[0] === kol)[2],
    v.trim() && 'Idea awal saya: ' + v.trim(), 'Bagi 5 idea tajuk ringkas dalam BM untuk slot ni. Satu baris satu idea.'].filter(Boolean).join('\n'), 'Prompt idea disalin · paste dalam Claude, pilih satu, tulis di sini');
}
async function lkBuat(id) { await shSalin(id); const I = shInfo(); if (!(I[id] && I[id].st)) await shSetSt(id, 'edit'); }
function lkMuatBanyak(ids) {   // V89: satu panggilan untuk semua post dalam senarai Shoot
  const B2 = ids.filter(i => !PL.fl[i] && !PL.fl['_' + i]); if (!B2.length) return; B2.forEach(i => { PL.fl['_' + i] = 1; });
  psApi('pusat', 'mkFailSenarai', [B2]).then(o => { B2.forEach(i => { PL.fl[i] = (o || {})[i] || []; }); draw(); }).catch(() => { B2.forEach(i => { PL.fl[i] = []; }); });
}
function lkMuatFail(id) {
  if (PL.fl[id] || PL.fl['_' + id]) return; PL.fl['_' + id] = 1;
  psApi('pusat', 'mkFailSenarai', [[id]]).then(o => { PL.fl[id] = (o || {})[id] || []; draw(); }).catch(() => { PL.fl[id] = []; draw(); });
}
function lkKecil(src, cb) {   // gambar → thumbnail kecil (≤ 40KB)
  const im = new Image(); im.onload = () => {
    const w = 240, h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = Math.min(h, 400); c.getContext('2d').drawImage(im, 0, 0, w, h);
    let q = .7, d = c.toDataURL('image/jpeg', q); while (d.length > 40000 && q > .3) { q -= .1; d = c.toDataURL('image/jpeg', q); } cb(d);
  }; im.src = src;
}
function lkFrame(file, cb) {   // video → satu frame untuk thumbnail
  const v = document.createElement('video'), u = URL.createObjectURL(file); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
  v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 3); };
  v.onseeked = () => { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); URL.revokeObjectURL(u); lkKecil(c.toDataURL('image/jpeg', .8), cb); };
  v.onerror = () => URL.revokeObjectURL(u);
}
async function lkThumbAuto(id, d) {
  if (PL.th && PL.th[id]) return; try { await psApi('pusat', 'mkThumbSimpan', [id, d]); PL.th = PL.th || {}; PL.th[id] = d; draw(); } catch (e) {}
}
function lkUpload(id) {
  const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = 'image/*,video/*,application/pdf';
  i.onchange = async () => {
    const F = [...i.files]; if (!F.length) return; PL.naik = id; draw(); let n = 0;
    for (const f of F) {
      if (f.size > 20 * 1024 * 1024) {   // V126: fail besar (sampai 500 MB) terus ke Drive, dengan peratus
        try { const o = await lkBesar(id, f); PL.fl[id] = (o || {})[id] || []; n++; if (/^video\//.test(f.type)) lkFrame(f, d => lkThumbAuto(id, d)); } catch (e) { toast(f.name + ': ' + e.message, true); }
        continue;
      }
      const b64 = await new Promise(r => { const x = new FileReader(); x.onload = () => r(String(x.result).split(',')[1]); x.readAsDataURL(f); });
      try { const o = await psApi('pusat', 'mkFailNaik', [id, f.name, f.type || 'application/octet-stream', b64, '']); PL.fl[id] = (o || {})[id] || []; n++; } catch (e) { toast(e.message, true); }
      if (/^image\//.test(f.type)) lkKecil('data:' + f.type + ';base64,' + b64, d => lkThumbAuto(id, d)); else if (/^video\//.test(f.type)) lkFrame(f, d => lkThumbAuto(id, d));
    }
    PL.naik = ''; draw(); if (n) { toast(n + ' fail dimuat naik · tekan 📅 Schedule'); if (typeof ktLepasUpload === 'function') ktLepasUpload(id); }
  };
  i.click();
}
function lkBesar(id, f) {
  return new Promise(async (ok, gagal) => {
    try {
      const jenis = f.type || (/\.mov$/i.test(f.name) ? 'video/quicktime' : 'video/mp4');
      const S = await psApi('pusat', 'mkFailSesi', [f.name, jenis, f.size]);
      const x = new XMLHttpRequest(); x.open('PUT', S.url); x.setRequestHeader('Content-Type', jenis);
      let box = document.getElementById('lkPctBox'); if (!box) { box = document.createElement('div'); box.id = 'lkPctBox'; box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:96px;z-index:95;background:#111;color:#fff;border-radius:14px;padding:14px 16px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.3)'; document.body.appendChild(box); }
      const tutup = () => { const b = document.getElementById('lkPctBox'); if (b) b.remove(); };
      box.innerHTML = 'Upload video… 0%<div style="height:6px;background:#333;border-radius:3px;margin-top:8px"><div id="lkPctBar" style="height:6px;width:0;background:#d4af37;border-radius:3px"></div></div><div style="font-weight:500;font-size:12px;margin-top:6px;color:#bbb">Jangan tutup app sampai siap</div>';
      x.upload.onprogress = e => { if (!e.lengthComputable) return; const p = Math.round(e.loaded * 100 / e.total); box.firstChild.textContent = 'Upload video… ' + p + '%'; const br = document.getElementById('lkPctBar'); if (br) br.style.width = p + '%'; };
      x.onload = async () => { tutup(); if (x.status !== 200 && x.status !== 201) return gagal(new Error('Drive tolak upload (' + x.status + ')'));
        try { const d = JSON.parse(x.responseText); ok(await psApi('pusat', 'mkFailDaftar', [id, S.nama, jenis, d.id])); } catch (e) { gagal(e); } };
      x.onerror = () => { tutup(); gagal(new Error('Internet terputus. Cuba lagi.')); };
      x.send(f);
    } catch (e) { gagal(e); }
  });
}
async function lkLink(id) {
  const u = ($('lk_u') || {}).value || ''; if (!u.trim()) return toast('Tampal link Drive dulu', true);
  try { const o = await psApi('pusat', 'mkFailNaik', [id, 'Link video', '', '', u.trim()]); PL.fl[id] = (o || {})[id] || []; draw(); toast('Link disimpan'); } catch (e) { toast(e.message, true); }
}
async function lkBuang(id, fid) { if (!confirm('Buang fail ni?')) return; try { const o = await psApi('pusat', 'mkFailBuang', [fid]); PL.fl[id] = (o || {})[id] || []; draw(); } catch (e) { toast(e.message, true); } }
async function lkJadual(id, on) {
  const M = plJ('PostStat', {}); M._mb = Object.assign({}, M._mb || {}); if (on) { M[id] = 'jadual'; M._mb[id] = 1; } else { delete M[id]; delete M._mb[id]; } await plSet('PostStat', M); await shSetSt(id, on ? 'siap' : 'edit');
  toast(on ? 'Masuk Plan · langkah akhir: set di Metricool' : 'Schedule dibatalkan');
}
function lkTajuk(s, kol) {
  const t = $('pe_t').value.trim(); if (!t) return toast('Tulis tajuk dulu', true);
  pact('savePost', {tarikh: s.tarikh, id: s.id, tajuk: t, jenis: JNS[kol]}).then(() => { PL.ubahT = ''; draw(); toast('Tajuk dikemas kini'); });
}

function editView() {
  // V89: panel yang terbuka diingat — buka app semula, terus sambung langkah yang sama
  if (!PL.pulih) { PL.pulih = 1; if (!PL.edit) try { PL.edit = localStorage.getItem('mkEdit') || ''; } catch (e) {} }
  try { localStorage.setItem('mkEdit', PL.edit || ''); } catch (e) {}
  if (!PL.edit) return ''; const [d, id, kol] = PL.edit.split('|'), owner = B.me.role === 'Owner', boleh = owner || B.me.role === 'Marketing';
  const s = d ? semuaSlot().find(x => x.tarikh === d && (x.id || '') === id) : null, p = peringkat(s), dd = d || id, ada = s && s.id;
  const tk = s ? s.tarikh : dd, cuti = lkCuti(tk);
  const lk = (n, t, on, sudah, isi) => '<div class="lk' + (on ? ' on' : '') + (sudah ? ' ok' : '') + '"><div class="lkh"><i>' + (sudah ? '✓' : n) + '</i><b>' + t + '</b></div>' + (on || sudah ? '<div class="lkb">' + isi + '</div>' : '') + '</div>';
  const top = '<div class="card pge" id="pgEd"><div class="kv"><b>' + tkhP(tk) + ' · ' + LK_NAMA[kol] + '</b><button class="lnk" onclick="PL.edit=\'\';draw()">Tutup</button></div>' +
    '<div class="small">' + KOL.find(x => x[0] === kol)[2] + (cuti ? ' · <b>' + esc(cuti) + '</b>' : '') + '</div>';
  if (!boleh) return top + (ada ? '<div class="lb">' + esc(s.tajuk) + '</div><div class="small">Peringkat: ' + p.t + '</div>' : '<div class="small">Masih kosong.</div>') + '</div>';
  if (false) return top + lk(1, '💡 Idea', true, false,
      '<div class="small">Tekan 💡 untuk minta idea dari Claude, atau tulis terus idea bang.</div><input class="in" id="pe_t" placeholder="Idea / tajuk (cth: Azam tahun baru: jaga gigi)">' +
      (s ? '' : '<input class="in" type="date" id="pe_d" value="' + dd + '">') +
      '<div class="acts"><button class="btn" onclick="lkIdea(\'' + tk + '\',\'' + kol + '\')">💡 Prompt idea</button><button class="btn gold" onclick="savePostE(\'' + (s ? s.tarikh : '') + '\',\'\',\'' + kol + '\')">✓ Setuju idea ni</button></div>') +
    lk(2, '📋 Buat dalam Claude', false) + lk(3, '⬆ Upload hasil', false) + lk(4, '📅 Schedule', false) + '</div>';
  if (!ada) { PL.edit = ''; return ''; }
  if (!(p.k === 'ok' || p.k === 'dh')) return top + '<div class="lkt" style="margin-top:6px">' + esc(s.tajuk) + '</div><div class="small">' + p.t + '. Upload hasil dan Schedule dibuat di menu <b>Hasil</b>.</div>' +
    '<button class="btn gold" onclick="PL.edit=\'\';KT.lp=\'tunggu\';tab(\'hasil\')">Teruskan di Hasil ›</button>' + lkLagi(s) + '</div>';
  return top + (PL.th && PL.th[s.id] ? '<img src="' + PL.th[s.id] + '" alt="" style="width:90px;height:112px;object-fit:cover;border-radius:10px;margin-top:6px">' : '') + '<div class="lkt">' + esc(s.tajuk) + '</div>' +
    '<div class="small"><b style="color:#166534">Scheduled ' + tkhP(s.tarikh) + '</b>. Naik ke:</div><div class="row" style="gap:6px">' + plPills(s) + '</div>' +
    '<button class="lnk" onclick="lkJadual(\'' + s.id + '\',false)">Batal schedule</button>' + lkLagi(s) + '</div>';
}
function lkLagi(s) {
  return '<details class="lkx"><summary>Lagi</summary><div class="lb">Kolum (jenis content)</div><div class="pills">' + KOL.map(x => '<button class="pill' + (kolS(s) === x[0] ? ' on' : '') + '" onclick="tukarKol(\'' + s.id + '\',\'' + x[0] + '\')">' + LK_NAMA[x[0]] + '</button>').join('') + '</div>' +
    '<div class="lb">Thumbnail</div><div class="row" style="gap:8px;align-items:center">' + (PL.th && PL.th[s.id] ? '<img src="' + PL.th[s.id] + '" alt="" style="width:56px;height:70px;object-fit:cover;border-radius:8px">' : '') + '<button class="btn" style="width:auto;margin:0" onclick="shThumb(\'' + s.id + '\')">🖼 ' + (PL.th && PL.th[s.id] ? 'Tukar thumbnail' : 'Pilih thumbnail') + '</button></div>' +
    '<button class="btn ghost" onclick="if(confirm(\'Padam content ni?\'))pact(\'delPost\',\'' + s.id + '\').then(()=>{PL.edit=\'\';draw()})">Padam content ni</button></details>';
}
function editViewLangkahLama() {   // V90: tidak digunakan (langkah kini di Buat content + Hasil)
  const s = null, kol = 'sim', p = {}; if (!s) return '';
  lkMuatFail(s.id); const F = PL.fl[s.id], nF = (F || []).length, jad = p.k === 'ok' || p.k === 'dh', st = (shInfo()[s.id] || {}).st;
  const l1 = PL.ubahT === s.id ? '<input class="in" id="pe_t" value="' + esc(s.tajuk) + '"><div class="acts"><button class="btn gold" onclick="lkTajuk(semuaSlot().find(x=>x.id===\'' + s.id + '\'),\'' + kol + '\')">Simpan tajuk</button><button class="btn ghost" onclick="PL.ubahT=\'\';draw()">Batal</button></div>'
    : '<div class="lkt">' + esc(s.tajuk) + '</div><button class="lnk" onclick="PL.ubahT=\'' + s.id + '\';draw()">Ubah tajuk</button>';
  const l2 = '<div class="small">' + LK_BUAT[kol][1] + '</div><button class="btn' + (st ? '' : ' gold') + '" onclick="lkBuat(\'' + s.id + '\')">' + LK_BUAT[kol][0] + '</button>';
  const l3 = (F ? (nF ? F.map(f => '<div class="lkf"><a href="' + esc(f.u) + '" target="_blank" rel="noopener">' + (/^video|link/.test(f.j) ? '🎬 ' : /pdf/.test(f.j) ? '📄 ' : '🖼 ') + esc(f.n) + '</a>' + (jad ? '' : '<button class="lnk" onclick="lkBuang(\'' + s.id + '\',\'' + f.id + '\')">✕</button>') + '</div>').join('') : '<div class="small">Belum ada fail. Upload hasil yang bang download dari Claude.</div>') : '<div class="small">Memuat…</div>') +
    (jad ? '' : '<button class="btn' + (nF ? '' : ' gold') + '" onclick="lkUpload(\'' + s.id + '\')"' + (PL.naik === s.id ? ' disabled' : '') + '>' + (PL.naik === s.id ? 'Sedang upload…' : '⬆ Upload hasil' + (nF ? ' lagi' : '')) + '</button>' +
      (kol === 'vid' ? '<div class="small">Video besar pun boleh upload terus (sampai 500 MB). Atau tampal link Drive:</div><div class="row" style="gap:6px"><input class="in" id="lk_u" placeholder="https://drive.google.com/…" style="margin:0"><button class="btn" style="width:auto;margin:0" onclick="lkLink(\'' + s.id + '\')">Simpan link</button></div>' : ''));
  const l4 = jad ? '<div class="small"><b>Scheduled.</b> Naik ke:</div><div class="row" style="gap:6px">' + plPills(s) + '</div><button class="lnk" onclick="lkJadual(\'' + s.id + '\',false)">Batal schedule</button>'
    : '<button class="btn dark" onclick="lkJadual(\'' + s.id + '\',true)"' + (nF ? '' : ' disabled') + '>📅 Schedule</button>' + (nF ? '' : '<div class="small">Upload hasil dulu.</div>');
  return top + lk(1, '💡 Idea', false, true, l1) + lk(2, '📋 Buat dalam Claude', !st && !nF && !jad, !!(st || nF || jad), l2) + lk(3, '⬆ Upload hasil', !!st && !nF && !jad, nF > 0, l3) + lk(4, '📅 Schedule', nF > 0 && !jad, jad, l4) +
    '<details class="lkx"><summary>Lagi</summary><div class="lb">Kolum (jenis content)</div><div class="pills">' + KOL.map(x => '<button class="pill' + (kolS(s) === x[0] ? ' on' : '') + '" onclick="tukarKol(\'' + s.id + '\',\'' + x[0] + '\')">' + LK_NAMA[x[0]] + '</button>').join('') + '</div>' +
    '<div class="lb">Thumbnail</div><div class="row" style="gap:8px;align-items:center">' + (PL.th && PL.th[s.id] ? '<img src="' + PL.th[s.id] + '" alt="" style="width:56px;height:70px;object-fit:cover;border-radius:8px">' : '') + '<button class="btn" style="width:auto;margin:0" onclick="shThumb(\'' + s.id + '\')">🖼 ' + (PL.th && PL.th[s.id] ? 'Tukar thumbnail' : 'Pilih thumbnail') + '</button></div>' +
    '<button class="btn ghost" onclick="if(confirm(\'Padam content ni?\'))pact(\'delPost\',\'' + s.id + '\').then(()=>{PL.edit=\'\';draw()})">Padam content ni</button></details></div>';
}
document.head.insertAdjacentHTML('beforeend', '<style>.lk{border:1.5px solid #eee;border-radius:12px;padding:9px 11px;margin-top:8px;background:#fafafa}.lk.on{border-color:#d4af37;background:#fffdf5}.lk.ok{background:#fff}.lkh{display:flex;align-items:center;gap:8px}.lkh i{font-style:normal;width:22px;height:22px;border-radius:50%;background:#e5e5e5;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900}.lk.on .lkh i{background:#d4af37;color:#111}.lk.ok .lkh i{background:#16a34a;color:#fff}.lk:not(.on):not(.ok) .lkh b{color:#999}.lkb{margin-top:7px;display:flex;flex-direction:column;gap:7px}.lkb .btn{margin:0}.lkt{font-weight:800}.lkf{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;padding:5px 8px;background:#f4f4f4;border-radius:8px}.lkf a{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lkx{margin-top:10px}.lkx summary{font-weight:800;cursor:pointer;color:#666}</style>');
