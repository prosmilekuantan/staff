// PROSmile Marketing app (V53): bottom menu 5 tab untuk Owner & Marketing — Planner · Ads · Prestasi · Video · Lagi.
// Hidup bila: dibuka dari app PROSmile Marketing (mk.html), atau Layout baru ON, atau APP_CONFIG.V2.
// Kaunter / Manager (Live & review) kekal paparan lama.
if (/[?&]app=mk/.test(location.search)) try { localStorage.setItem('psMkApp', '1'); } catch (e) {}
const MKA_T = [['planner', 'Plan', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'], ['buat', 'Buat content', 'M4 8h3l2-3h6l2 3h3v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  ['hasil', 'Hasil', 'M12 4v11M7 10l5 5 5-5M5 20h14'], ['prestasi', 'Prestasi', 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6'], ['lagi', 'Lagi', 'M5 12h.01M12 12h.01M19 12h.01']];   // V70: ikut aliran kerja — plan, shoot, edit, prestasi
const MKA_LAIN = ['archive', 'setting', 'lapor', 'semak', 'ads', 'video', 'shoot'];   // V90: Video (footage Ayu) & Shoot lama masuk Lagi
function mkApp() {
  if (!B || (B.me.role !== 'Owner' && B.me.role !== 'Marketing')) return false;
  let a = '', v = ''; try { a = localStorage.getItem('psMkApp') || ''; v = localStorage.getItem('psV2') || ''; } catch (e) {}
  return a === '1' || v === '1' || (v !== '0' && typeof APP_CONFIG !== 'undefined' && APP_CONFIG.V2 === true);
}
NAMA.buat = 'Buat content'; NAMA.hasil = 'Hasil'; NAMA.ads = 'Ads'; NAMA.video = 'Video'; NAMA.lagi = 'Lagi';

const _mkSubs = subs;
subs = function (t) {
  if (!mkApp()) return _mkSubs(t);
  if (t === 'prestasi') return [['grid', 'Content'], ['google', 'Google']].concat(B.me.portal ? _mkSubs('prestasi') || [] : []);
  if (t === 'video') return [['proses', 'Dalam proses'], ['jadual', 'Dijadual'], ['arkib', 'Arkib']];
  return _mkSubs(t);
};
const _mkTab = tab;
tab = async function (t) {
  if (mkApp() && ['video', 'prestasi', 'ads', 'shoot'].indexOf(t) >= 0 && !PT && B.me.portal) { try { PT = await api('getPortal', PM); PM = PT.bulan; } catch (e) { return; } }
  return _mkTab(t);
};
const _mkStart = start;
start = async function () {
  await _mkStart();
  const h = location.hash.slice(1);
  if (mkApp() && h && h !== T && (MKA_T.some(x => x[0] === h) || MKA_LAIN.indexOf(h) >= 0)) await tab(h);
};
const _mkDraw = draw;
draw = function () {
  if (!mkApp()) { document.body.classList.remove('mkapp'); return _mkDraw(); }
  document.body.classList.add('mkapp');
  if (!T || !(MKA_T.some(x => x[0] === T) || MKA_LAIN.indexOf(T) >= 0)) T = 'planner';
  const S = subs(T); if (S && !S.some(x => x[0] === SUB[T])) SUB[T] = S[0][0];
  const key = S ? T + '.' + SUB[T] : T, aktif = MKA_LAIN.indexOf(T) >= 0 ? 'lagi' : T, nm = String(B.me.nama || '?');
  $('root').innerHTML = '<div class="mka-hd"><div class="mka-t"><small>PROSMILE</small><b>Marketing</b></div><a class="mka-i" href="' + (window.PS_DIR ? '../' : '') + 'sop/#p" aria-label="SOP">SOP</a><span class="mka-a">' + esc(nm.replace(/^Dr /, '')[0] || '?') + '</span></div>' +
    (S ? '<div class="sub2' + (S.length <= 3 ? ' c' : '') + '">' + S.map(x => '<button class="' + (x[0] === SUB[T] ? 'on' : '') + '" onclick="sub(\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>' : '') +
    '<div class="view">' + (MKA_LAIN.indexOf(T) >= 0 ? '<button class="lnk" onclick="tab(\'lagi\')">‹ Lagi</button>' : '') + (V[key] ? V[key]() : '<div class="empty">—</div>') + '</div>' +
    '<nav class="mka-bot" aria-label="Menu utama">' + MKA_T.map(x => '<button class="' + (x[0] === aktif ? 'on' : '') + '" onclick="tab(\'' + x[0] + '\')"><span><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="' + x[2] + '"/></svg></span>' + x[1] + '</button>').join('') + '</nav>';
};

// ---------- Video: Dalam proses (footage) · Dijadual (siap, tunggu post) · Arkib (dah post) ----------
V['video.proses'] = () => V['archive.footage']();
V['video.jadual'] = () => { VD.f = 'Siap'; try { return V['archive.video']() || '<div class="empty">Tiada video siap menunggu post.</div>'; } finally { VD.f = ''; } };
V['video.arkib'] = () => { VD.f = 'Dah post'; try { return V['archive.video']() || '<div class="empty">Belum ada video dipost.</div>'; } finally { VD.f = ''; } };

// ---------- Lagi ----------
V.lagi = function () {
  const L = [['video', 'Video (footage Ayu)'], ['shoot', 'Shoot (senarai lama)'], ['archive', 'Archive (bank soalan, footage, video)'], ['ads', 'Ads (rekod bulanan)'], B.me.role === 'Owner' && ['setting', 'Setting Marketing'], B.me.role === 'Marketing' && ['lapor', 'Lapor live & review']].filter(Boolean);
  return '<div class="card mka-l">' + L.map(x => '<button onclick="tab(\'' + x[0] + '\')"><span>' + x[1] + '</span><i>›</i></button>').join('') + (B.me.role === 'Owner' && window.innerWidth >= 700 ? '<a href="buang.html#mkt"><span>Buang data (owner)</span><i>›</i></a>' : '') + '<a href="app.html"><span>Setting app: kunci</span><i>›</i></a>' +
    (window.PS_DIR ? '' : '<a href="staf.html"><span>Buka Staff app</span><i>›</i></a>') + (!window.PS_DIR && B.me.role === 'Owner' ? '<a href="staf.html#utama"><span>Kembali ke Owner app</span><i>›</i></a>' : '') + '</div>' +
    (window.PS_DIR ? '' : '<div class="card mka-l"><button onclick="mkLama()"><span>Guna paparan lama</span><i>›</i></button></div>');
};
function mkLama() { try { localStorage.setItem('psMkApp', '0'); if (localStorage.getItem('psV2') === '1') localStorage.setItem('psV2', '0'); } catch (e) {} T = 'planner'; draw(); }

// ---------- Prestasi › Content: grid IG, badge platform, toggle View / Likes / Comment ----------
const MG = {m: 'v', p: '', sort: 'tarikh', edit: ''};
const MG_M = [['v', 'View'], ['l', 'Likes'], ['c', 'Comment']];
const mgK = n => { n = Number(n) || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(n); };
function mgNilai(s, M) {
  const P = ['ig', 'fb', 'tt'].filter(k => s[k] && (!MG.p || MG.p === k));
  return P.reduce((a, k) => a + (Number(((M[s.id] || {})[k] || {})[MG.m]) || 0), 0);
}
V['prestasi.grid'] = function () {
  if (!PT) return '<div class="empty">Prestasi perlukan akses portal marketing.</div>';
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  const M = plJ('Metrik', {}), canEd = B.me.role === 'Owner' || B.me.role === 'Marketing';
  let L = ((PT.planner || {}).slots || []).filter(s => s.id && (s.ig || s.fb || s.tt) && (!MG.p || s[MG.p]));
  L = L.sort(MG.sort === 'top' ? (a, b) => mgNilai(b, M) - mgNilai(a, M) || b.tarikh.localeCompare(a.tarikh) : (a, b) => b.tarikh.localeCompare(a.tarikh));
  const jum = L.reduce((a, s) => a + mgNilai(s, M), 0), ed = MG.edit && L.find(s => s.id === MG.edit);
  const tile = (s, i) => { const kol = kolS(s);
    return '<button class="mgt ' + kol + (MG.edit === s.id ? ' sel' : '') + '"' + (canEd ? ' onclick="MG.edit=MG.edit===\'' + s.id + '\'?\'\':\'' + s.id + '\';draw()"' : '') + '>' +
      '<span class="mgb">' + ['ig', 'fb', 'tt'].filter(k => s[k]).map(k => '<i style="background:' + PCOL[k] + '">' + {ig: 'IG', fb: 'f', tt: '♪'}[k] + '</i>').join('') + '</span>' +
      (MG.sort === 'top' && i < 3 && mgNilai(s, M) ? '<span class="mgr">#' + (i + 1) + '</span>' : '') +
      '<span class="mgj">' + esc(s.tajuk) + '</span><span class="mgn"><b>' + mgK(mgNilai(s, M)) + '</b> ' + MG_M.find(x => x[0] === MG.m)[1].toLowerCase() + '<small>' + tkhP(s.tarikh) + '</small></span></button>'; };
  return bulanBar() +
    '<div class="card mgc"><div class="mgs">' + MG_M.map(x => '<button class="' + (MG.m === x[0] ? 'on' : '') + '" onclick="MG.m=\'' + x[0] + '\';draw()">' + x[1] + '</button>').join('') + '</div>' +
    '<div class="row" style="gap:6px;flex-wrap:wrap">' + [['', 'Semua'], ['ig', 'IG'], ['fb', 'FB'], ['tt', 'TikTok']].map(x => '<button class="pill' + (MG.p === x[0] ? ' dk on' : '') + '" onclick="MG.p=\'' + x[0] + '\';draw()">' + x[1] + '</button>').join('') +
    '<select class="in mgso" onchange="MG.sort=this.value;draw()"><option value="tarikh"' + (MG.sort === 'tarikh' ? ' selected' : '') + '>Ikut tarikh</option><option value="top"' + (MG.sort === 'top' ? ' selected' : '') + '>Paling top</option></select></div>' +
    '<div class="small">' + L.length + ' content dipost · jumlah ' + mgK(jum) + ' ' + MG_M.find(x => x[0] === MG.m)[1].toLowerCase() + (canEd ? '. Tekan petak untuk isi nombor.' : '') + '</div></div>' +
    (ed ? mgEdit(ed, M) : '') +
    (L.length ? '<div class="mgg">' + L.map(tile).join('') + '</div>' : '<div class="empty">Belum ada content dipost bulan ni. Tick IG / FB / TikTok dalam Planner bila dah naik.</div>');
};
function mgEdit(s, M) {
  const o = M[s.id] || {};
  return '<div class="card"><div class="kv"><b>' + esc(s.tajuk) + '</b><button class="lnk" onclick="MG.edit=\'\';draw()">Tutup</button></div><div class="small">' + tkhP(s.tarikh) + ' · isi dari Insights setiap platform</div>' +
    ['ig', 'fb', 'tt'].filter(k => s[k]).map(k => '<div class="lb" style="color:' + PCOL[k] + '">' + PNAMA[k] + '</div><div class="mge">' + MG_M.map(x => '<label>' + x[1] + '<input class="in" inputmode="numeric" id="mg_' + k + '_' + x[0] + '" value="' + esc((o[k] || {})[x[0]] || '') + '"></label>').join('') + '</div>').join('') +
    '<button class="btn gold" onclick="mgSimpan(\'' + s.id + '\')">Simpan</button></div>';
}
async function mgSimpan(id) {
  const M = plJ('Metrik', {}), s = ((PT.planner || {}).slots || []).find(x => x.id === id); if (!s) return;
  M[id] = M[id] || {};
  ['ig', 'fb', 'tt'].filter(k => s[k]).forEach(k => { const o = {}; MG_M.forEach(x => { const v = String(($('mg_' + k + '_' + x[0]) || {}).value || '').replace(/[^\d]/g, ''); if (v) o[x[0]] = Number(v); }); M[id][k] = o; });
  MG.edit = ''; await plSet('Metrik', M); toast('Disimpan');
}

// ---------- Ads: belanja & leads setiap bulan (isi manual dulu; Meta disambung bila agency share akaun) ----------
const AD_P = [['meta', 'Meta (FB / IG)'], ['tiktok', 'TikTok'], ['google', 'Google']];
const AD_F = [['rm', 'Belanja (RM)'], ['leads', 'Leads'], ['pt', 'Jadi pesakit']];
V.ads = function () {
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  const bln = PT ? PT.bulan : B.today.slice(0, 7), A = plJ('Ads', {}), o = A[bln] || {}, canEd = B.me.role === 'Owner' || B.me.role === 'Marketing';
  const n = (p, f) => Number((o[p] || {})[f]) || 0, sum = f => AD_P.reduce((a, p) => a + n(p[0], f), 0), rm2 = v => 'RM' + Number(v || 0).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const cpl = sum('leads') ? sum('rm') / sum('leads') : 0, cpp = sum('pt') ? sum('rm') / sum('pt') : 0;
  return (PT ? bulanBar() : '') + plNota('Ads') +
    '<div class="card"><h3>Ringkasan ' + esc(bulanNama(bln)) + '</h3><div class="mga">' +
    [['Belanja', rm2(sum('rm'))], ['Leads', sum('leads')], ['Kos / lead', cpl ? rm2(cpl) : '–'], ['Kos / pesakit', cpp ? rm2(cpp) : '–']].map(x => '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>').join('') + '</div></div>' +
    AD_P.map(p => '<div class="card"><h3>' + p[1] + '</h3><div class="mge">' + AD_F.map(f => '<label>' + f[1] + '<input class="in" inputmode="decimal" id="ad_' + p[0] + '_' + f[0] + '" value="' + esc((o[p[0]] || {})[f[0]] || '') + '"' + (canEd ? '' : ' disabled') + '></label>').join('') + '</div>' +
      (n(p[0], 'leads') ? '<div class="small">Kos / lead ' + rm2(n(p[0], 'rm') / n(p[0], 'leads')) + '</div>' : '') + '</div>').join('') +
    (canEd ? '<button class="btn gold" onclick="adSimpan(\'' + bln + '\')">Simpan ' + esc(bulanNama(bln)) + '</button>' : '') +
    '<div class="card small"><b>Data automatik dari Meta</b><br>Boleh ditarik kalau akaun iklan milik klinik, atau agency share ad account ke Business Manager klinik (partner, akses View performance). Sementara tu isi dari laporan agency setiap bulan.</div>';
};
async function adSimpan(bln) {
  const A = plJ('Ads', {}), o = {};
  AD_P.forEach(p => { const r = {}; AD_F.forEach(f => { const v = String(($('ad_' + p[0] + '_' + f[0]) || {}).value || '').replace(/[^\d.]/g, ''); if (v) r[f[0]] = Number(v); }); if (Object.keys(r).length) o[p[0]] = r; });
  A[bln] = o; await plSet('Ads', A); toast('Ads ' + bulanNama(bln) + ' disimpan');
}

(function () {
  const s = document.createElement('style');
  s.textContent = 'body.mkapp{padding-left:0!important;padding-bottom:80px}body.mkapp .ps-side,body.mkapp .ps-top,body.mkapp .ps-pl,body.mkapp .ps-bot{display:none!important}' +
    '.mka-hd{display:flex;align-items:center;gap:8px;background:#111;color:#fff;padding:8px 12px 8px 14px;min-height:58px;position:sticky;top:0;z-index:8}.mka-t{flex:1}.mka-t small{display:block;font-size:10.5px;color:#d4af37;font-weight:800;letter-spacing:.12em}.mka-t b{font-size:18px;font-weight:900}' +
    '.mka-i{width:38px;height:38px;border-radius:11px;border:1px solid #444;background:#1c1c1c;color:#d4af37;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:10px;font-weight:900}.mka-a{width:36px;height:36px;border-radius:99px;background:#d4af37;color:#111;display:flex;align-items:center;justify-content:center;font-weight:900}' +
    '.mka-bot{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));position:fixed;left:0;right:0;bottom:0;z-index:45;background:#fff;border-top:1px solid #e5e5e5;padding:6px 4px calc(10px + env(safe-area-inset-bottom))}' +
    '.mka-bot button{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:#6b6b6b;font-size:11px;font-weight:800;padding:4px 0;cursor:pointer;font-family:inherit}.mka-bot span{width:52px;height:30px;border-radius:99px;display:flex;align-items:center;justify-content:center}' +
    '.mka-bot svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mka-bot button.on{color:#111}.mka-bot button.on span{background:#111;color:#d4af37}' +
    '.mka-l{padding:0 14px}.mka-l>*{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:48px;border:0;border-top:1px solid #f0f0f0;background:none;font-size:15px;font-weight:700;color:#111;text-decoration:none;text-align:left;cursor:pointer;padding:0;font-family:inherit}.mka-l>*:first-child{border-top:0}.mka-l i{font-style:normal;color:#999}' +
    '.mgc{gap:8px}.mgs{display:grid;grid-template-columns:repeat(3,1fr);background:#f2f2f2;border-radius:99px;padding:3px}.mgs button{border:0;border-radius:99px;min-height:34px;background:none;font-weight:800;font-size:13px;cursor:pointer}.mgs button.on{background:#111;color:#fff}.mgso{width:auto;flex:none;margin:0 0 0 auto;min-height:34px;padding:0 8px}' +
    '.mgg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:0 -4px}.mgt{position:relative;aspect-ratio:4/5;border:0;border-radius:6px;padding:8px 6px;display:flex;flex-direction:column;justify-content:flex-end;text-align:left;color:#fff;cursor:pointer;overflow:hidden;font-family:inherit}' +
    '.mgt.vid{background:linear-gradient(160deg,#3a2f0b,#111)}.mgt.kes{background:linear-gradient(160deg,#0f3b2e,#111)}.mgt.sim{background:linear-gradient(160deg,#1e2a4a,#111)}.mgt.sel{outline:3px solid #d4af37}' +
    '.mgb{position:absolute;top:5px;right:5px;display:flex;gap:2px}.mgb i{width:17px;height:17px;border-radius:99px;font-style:normal;font-size:9px;font-weight:900;display:flex;align-items:center;justify-content:center;color:#fff;border:1px solid rgba(255,255,255,.6)}' +
    '.mgr{position:absolute;top:5px;left:5px;background:#d4af37;color:#111;font-size:10px;font-weight:900;border-radius:99px;padding:0 6px}.mgj{font-size:11px;font-weight:700;line-height:1.25;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:4px}' +
    '.mgn{font-size:10px;opacity:.9}.mgn b{font-size:15px;font-weight:900}.mgn small{display:block;opacity:.7}.mge{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.mge label{font-size:11px;font-weight:800;color:#555}.mge .in{margin-top:3px}' +
    '.mga{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mga div{background:#f7f7f7;border-radius:12px;padding:10px}.mga small{display:block;font-size:11px;color:#666;font-weight:800}.mga b{font-size:17px;font-weight:900}';
  document.head.appendChild(s);
})();
