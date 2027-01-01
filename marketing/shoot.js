// PROSmile Marketing › Shoot (V70) — ikut mockup MkShoot.
// Aliran: Shoot baru (pitch) → Book shoot (masuk Planner) → Dah shoot (prompt disalin, edit dalam Claude) → Siap (Planner: Scheduled).
// Post disimpan guna savePost (Planner sedia ada). Maklumat shoot (hook, gaya, topik, nota, peringkat) dalam kunci Pusat 'Shoot'.
const SH = {j: 'vid', tg: [], gy: '', lp: 'book', tkh: ''};
const SH_J = {vid: ['🎬', 'Video', 'VIDEO'], kes: ['🦷', 'Clinical case', 'KES'], sim: ['📌', 'Simpan', 'SIMPAN']};
const SH_TAG = ['Edukasi', 'Q&A', 'Testimoni', 'Promo', 'Behind scene'];
const SH_GAYA = ['Trending', 'Edukasi', 'Clinical', 'Lawak'];
const shInfo = () => plJ('Shoot', {});
// Peringkat satu post: book · edit (dalam Claude) · siap (Scheduled) · naik (dah post)
function shSt(s) {
  const p = peringkat(s); if (p.k === 'dh') return 'naik'; if (p.k === 'ok') return 'siap';
  const i = shInfo()[s.id]; return i && i.st === 'edit' ? 'edit' : s.id ? 'book' : '';
}
function shPrompt(s) {
  const i = shInfo()[s.id] || {}, kol = kolS(s);
  return [SH_J[kol][2], 'Tajuk: ' + s.tajuk, i.hook && 'Hook: ' + i.hook, i.gy && 'Gaya: ' + i.gy, i.tg && i.tg.length && 'Topik: ' + i.tg.join(', '), i.nota && 'Nota: ' + i.nota,
    'Tarikh post: ' + tkhP(s.tarikh), '(Media dilampirkan dalam chat ni)'].filter(Boolean).join('\n');
}
async function shSalin(id) {
  const s = semuaSlot().find(x => x.id === id); if (!s) return;
  const t = shPrompt(s); let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
  if (!ok) { window.prompt('Salin prompt ni:', t); return; }
  toast('Prompt disalin · buka Claude, upload media, paste');
}

V['shoot'] = function () {
  if (!PT) return '<div class="empty">Shoot perlukan akses portal marketing.</div>';
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  plNext();
  const today = B.today, m0 = isnin(today), m1 = tambahHr(m0, 6), S = semuaSlot().filter(s => s.id), I = shInfo();
  if (!SH.tkh) SH.tkh = tambahHr(today, 3);
  // Sasaran minggu ni: 1 setiap kolum (TikTok Ayu tak dikira)
  const sas = Object.keys(SH_J).map(k => { const n = S.filter(s => kolS(s) === k && s.tarikh >= m0 && s.tarikh <= m1).length, ok = n >= 1;
    return '<div class="shs' + (ok ? ' ok' : '') + '"><small>' + SH_J[k][1] + '</small><b>' + n + '/1</b></div>'; }).join('');
  const vid = SH.j === 'vid', sim = SH.j === 'sim';
  const borang = '<div class="card shb"><b>Shoot baru</b>' +
    '<div class="shj">' + Object.keys(SH_J).map(k => '<button class="' + (SH.j === k ? 'on' : '') + '" onclick="SH.j=\'' + k + '\';draw()"><span>' + SH_J[k][0] + '</span>' + SH_J[k][1] + '</button>').join('') + '</div>' +
    '<input class="in" id="sh_t" placeholder="' + (vid ? 'Tajuk / idea video' : SH.j === 'kes' ? 'Kes apa? (contoh: crown sehari)' : 'Topik carousel (contoh: 5 tanda gigi bongsu)') + '">' +
    (vid ? '<input class="in" id="sh_h" placeholder="Hook 3 saat pertama (pilihan)"><div class="lb">Gaya edit nanti</div><div class="shc">' +
      SH_GAYA.map(g => '<button class="' + (SH.gy === g ? 'on' : '') + '" onclick="SH.gy=SH.gy===\'' + g + '\'?\'\':\'' + g + '\';shKekal();draw()">' + g + '</button>').join('') + '</div>' : '') +
    '<div class="lb">Topik (tag)</div><div class="shc">' + SH_TAG.map(g => '<button class="' + (SH.tg.indexOf(g) >= 0 ? 'on' : '') + '" onclick="shTag(\'' + g + '\')">' + g + '</button>').join('') + '</div>' +
    '<input class="in" id="sh_n" placeholder="Nota / point penting (boleh guna 🎙 papan kekunci)">' +
    '<label class="shd">' + (sim ? 'Tarikh post' : vid ? 'Tarikh shoot' : 'Tarikh ambil gambar') + '<input type="date" class="in" id="sh_d" value="' + SH.tkh + '" min="' + today + '"></label>' +
    '<button class="btn gold" onclick="shHantar()">' + (sim ? 'Simpan brief' : vid ? 'Book shoot' : 'Book ambil gambar') + '</button>' +
    '<div class="small" style="text-align:center">' + (sim ? 'Masuk Planner kolum 3. Tekan 📋 Prompt, paste dalam Claude untuk generate carousel.' : 'Masuk Planner kolum ' + (vid ? 1 : 2) + '. Lepas shoot, tekan Dah shoot.') + '</div></div>';
  // Senarai
  // V89: senarai ikut peringkat — setiap tajuk ada butang langkah sendiri (Idea ✓ · Prompt · Upload hasil · Schedule)
  const dari = tambahHr(m0, -14), Ls = S.filter(s => s.tarikh >= dari || shSt(s) === 'edit');
  if (typeof lkMuatBanyak === 'function') lkMuatBanyak(Ls.map(s => s.id));
  const jad = s => { const p = peringkat(s); return p.k === 'ok' || p.k === 'dh'; };
  const kump = {proses: Ls.filter(s => !jad(s)), jadual: Ls.filter(s => jad(s))};
  if (!kump[SH.lp]) SH.lp = 'proses';
  const X = kump[SH.lp].sort((a, b) => a.tarikh.localeCompare(b.tarikh));
  const pills = '<div class="shp">' + [['proses', 'Dalam proses'], ['jadual', 'Scheduled']].map(x => '<button class="' + (SH.lp === x[0] ? 'on' : '') + '" onclick="SH.lp=\'' + x[0] + '\';draw()">' + x[1] + ' ' + kump[x[0]].length + '</button>').join('') + '</div>';
  const row = s => { const k = kolS(s), i = I[s.id] || {}, F = PL.fl[s.id], nF = (F || []).length, j = jad(s), pr = !!(i.st === 'edit' || i.st === 'siap' || nF || j);
    const st = (ok, t) => '<span class="shk' + (ok ? ' ok' : '') + '">' + (ok ? '✓ ' : '') + t + '</span>';
    const th = PL.th && PL.th[s.id];
    return '<div class="shr">' + (th ? '<img class="shim" src="' + th + '" alt="">' : '<span class="shi">' + SH_J[k][0] + '</span>') + '<div class="sht"><b>' + esc(s.tajuk) + '</b><div class="small">' + SH_J[k][1] + ' · ' + (j ? '<b style="color:#166534">Scheduled ' + tkhP(s.tarikh) + '</b>' : 'Post ' + tkhP(s.tarikh)) + '</div>' +
      '<div class="shks">' + st(true, 'Idea') + st(pr, 'Prompt') + st(nF > 0, 'Upload' + (nF ? ' (' + nF + ')' : '')) + st(j, 'Schedule') + '</div>' +
      (j ? '<div class="sha"><button class="btn" onclick="lkJadual(\'' + s.id + '\',false)">Batal schedule</button></div>' :
        '<div class="sha"><button class="btn' + (pr ? '' : ' gold') + '" onclick="lkBuat(\'' + s.id + '\')">📋 Prompt</button>' +
        '<button class="btn' + (pr && !nF ? ' gold' : '') + '" onclick="lkUpload(\'' + s.id + '\')"' + (PL.naik === s.id ? ' disabled' : '') + '>' + (PL.naik === s.id ? 'Upload…' : '⬆ Upload hasil') + '</button>' +
        '<button class="btn dark" onclick="lkJadual(\'' + s.id + '\',true)"' + (nF ? '' : ' disabled') + '>📅 Schedule</button></div>') + '</div></div>'; };
  return '<div class="shg">' + sas + '</div><div class="small" style="text-align:center;margin:-4px 0 8px">Minggu ni · sasaran 1 setiap kolum (TikTok Ayu tak dikira)</div>' + borang + pills +
    '<div class="card shl">' + (X.length ? X.map(row).join('') : '<div class="small" style="padding:12px 0;text-align:center">Kosong</div>') + '</div>' + SH_CSS;
};
// Simpan isi borang sebelum draw() semula (supaya taip tak hilang bila tekan chip)
function shKekal() { ['t', 'h', 'n', 'd'].forEach(k => { const e = $('sh_' + k); if (e) SH['v' + k] = e.value; }); setTimeout(() => ['t', 'h', 'n', 'd'].forEach(k => { const e = $('sh_' + k); if (e && SH['v' + k] != null) e.value = SH['v' + k]; }), 0); }
function shTag(g) { shKekal(); const i = SH.tg.indexOf(g); if (i >= 0) SH.tg.splice(i, 1); else SH.tg.push(g); draw(); }
async function shHantar() {
  const t = ($('sh_t').value || '').trim(), d = ($('sh_d') || {}).value; if (!t) return toast('Isi tajuk / idea dulu', true); if (!d) return toast('Pilih tarikh', true);
  const kol = SH.j, info = {hook: (($('sh_h') || {}).value || '').trim(), gy: SH.gy, tg: SH.tg.slice(), nota: (($('sh_n') || {}).value || '').trim(), st: 'book', masa: Date.now()};
  try { await pact('savePost', {tarikh: d, tajuk: t, jenis: JNS[kol]}); } catch (e) { return toast(e.message, true); }
  PL.nxB = ''; await plNext();
  const s = semuaSlot().filter(x => x.id && x.tarikh === d && x.tajuk === t).pop();
  if (s) { const I = shInfo(); I[s.id] = info; await plSet('Shoot', I); }
  ['vt', 'vh', 'vn', 'vd'].forEach(k => delete SH[k]); SH.tg = []; SH.gy = ''; SH.tkh = ''; SH.lp = kol === 'sim' ? 'edit' : 'book'; draw();
  toast(kol === 'sim' ? 'Brief disimpan · tekan 📋 Prompt bila nak generate' : 'Dah book · nampak dalam Planner dan Owner');
}
async function shSetSt(id, st) { const I = shInfo(); I[id] = Object.assign({}, I[id] || {}, {st: st}); await plSet('Shoot', I); }
async function shDah(id) { shSalin(id); await shSetSt(id, 'edit'); SH.lp = 'edit'; draw(); }   // salin dulu (perlu sentuhan jari)
// V82: thumbnail — gambar kecil untuk petak grid Planner (dikecilkan di phone, ~240px)
function shThumb(id) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = async () => {
    const w = 240, h = Math.round(im.height * w / im.width), c = document.createElement('canvas'); c.width = w; c.height = Math.min(h, 400); c.getContext('2d').drawImage(im, 0, 0, w, h);
    let q = .7, d = c.toDataURL('image/jpeg', q); while (d.length > 40000 && q > .3) { q -= .1; d = c.toDataURL('image/jpeg', q); }
    try { await psApi('pusat', 'mkThumbSimpan', [id, d]); PL.th = PL.th || {}; PL.th[id] = d; draw(); toast('Thumbnail disimpan'); } catch (e) { toast(e.message, true); } }; im.src = r.result; }; r.readAsDataURL(f); };
  i.click();
}
async function shSiap(id) {
  shThumb(id);   // buka galeri dulu (perlu sentuhan jari); kalau batal, boleh tambah kemudian dalam pill Siap
  const M = plJ('PostStat', {}); M[id] = 'jadual'; M._mb = Object.assign({}, M._mb || {}, {[id]: 1}); await plSet('PostStat', M); await shSetSt(id, 'siap'); SH.lp = 'siap'; draw(); toast('Siap · pilih gambar untuk thumbnail (pilihan)');
}
async function shBalik(id) { const M = plJ('PostStat', {}); delete M[id]; await plSet('PostStat', M); await shSetSt(id, 'edit'); SH.lp = 'edit'; draw(); }
const SH_CSS = '<style>.shg{display:flex;gap:6px}.sht .sha{flex-direction:row;flex-wrap:wrap;margin-top:2px}.sht .sha .btn{flex:1;margin:0;padding:8px 6px;font-size:12.5px;min-width:0}.shl .shr{align-items:flex-start}.shk{font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:99px;background:#eee;color:#888}.shk.ok{background:#dcfce7;color:#166534}.shks{display:flex;gap:4px;flex-wrap:wrap;margin:5px 0}.shim{width:44px;height:56px;object-fit:cover;border-radius:8px;flex:none}.shs{flex:1;background:#fff;border-radius:12px;padding:8px 6px;text-align:center;border:1.5px solid #fde68a}.shs.ok{border-color:#bbf7d0}.shs small{display:block;font-size:10.5px;font-weight:800;color:#666}.shs b{font-size:15px;color:#b45309}.shs.ok b{color:#166534}' +
  '.shb{display:flex;flex-direction:column;gap:9px}.shj{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.shj button{min-height:58px;border-radius:12px;border:1.5px solid #e5e5e5;background:#fff;font-weight:900;font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;font-family:inherit}.shj button span{font-size:18px}.shj button.on{border-color:#111;background:#fffaf0}' +
  '.shc{display:flex;flex-wrap:wrap;gap:6px}.shc button{min-height:30px;padding:0 11px;border-radius:99px;border:1px solid #ddd;background:#fff;font-weight:800;font-size:12px;cursor:pointer;font-family:inherit}.shc button.on{background:#111;color:#fff;border-color:#111}' +
  '.shd{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;font-weight:800;color:#555}.shd input{width:auto;margin:0}.shp{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0}.shp button{min-height:34px;padding:0 12px;border-radius:99px;border:1px solid #ddd;background:#fff;font-weight:900;font-size:12.5px;cursor:pointer;font-family:inherit}.shp button.on{background:#111;color:#d4af37;border-color:#111}' +
  '.shl{padding:2px 14px}.shr{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #f0f0f0}.shr:last-child{border-bottom:0}.shi{width:34px;height:34px;border-radius:10px;background:#f4f4f4;display:flex;align-items:center;justify-content:center;font-size:16px;flex:none}.sht{flex:1;min-width:0}.sha{display:flex;flex-direction:column;gap:5px;flex:none}.sha .btn{min-height:30px;padding:0 10px;font-size:12px;margin:0;width:auto}.btn.dark{background:#111;color:#d4af37}</style>';
