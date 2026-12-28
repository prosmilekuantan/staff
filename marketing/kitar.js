// PROSmile Marketing · kitar.js (V90) · Kitaran content: Plan → Buat content → Hasil → (Schedule) → balik ke Plan
// Content yang belum dijadual disimpan dalam kunci 'Shoot' (entri 'c:…'). Bila Schedule, ia jadi post pada slot yang dipilih.
const KT = {kol: 'sim', slot: '', baru: '', lp: 'tunggu', jad: ''};
const KT_N = {vid: 'Video', kes: 'Clinical case', sim: 'Simpan'};
const KT_P = {vid: '📋 Prompt skrip video', kes: '📋 Prompt clinical case', sim: '📋 Prompt poster'};
const KT_H = {vid: 'Paste dalam Claude: Claude tulis skrip. Tampal skrip di bawah supaya boleh baca masa shoot. Lepas shoot, upload raw footage dalam Claude untuk edit.',
  kes: 'Paste dalam Claude dan upload gambar before/after (tanpa muka/nama). Bila puas hati, download.', sim: 'Paste dalam Claude: Claude buat poster/carousel. Bila puas hati, download.'};
const ktSemua = () => { const I = shInfo(); return Object.keys(I).filter(k => k.indexOf('c:') === 0).map(k => Object.assign({id: k}, I[k])); };
const ktGet = id => (shInfo()[id] ? Object.assign({id: id}, shInfo()[id]) : null);
async function ktSet(id, o) { const I = shInfo(); if (o === null) delete I[id]; else I[id] = Object.assign({}, I[id] || {}, o); await plSet('Shoot', I); }

// Slot kosong untuk satu jenis (minggu ni + 5 minggu): slot jadual yang belum ada post, atau tarikh cadangan kalau minggu tu tiada langsung
function ktSlotKosong(kol) {
  const today = B.today, m0 = isnin(today), S = semuaSlot(), out = [];
  for (let w = 0; w < 6; w++) {
    const m = tambahHr(m0, w * 7), L = S.filter(s => s.tarikh >= m && s.tarikh <= tambahHr(m, 6) && kolOf(s.jenis) === kol), ada = L.filter(s => s.id);
    const kos = L.filter(s => !s.id && s.tarikh >= today && !ada.some(a => a.tarikh === s.tarikh)).map(s => s.tarikh);
    if (kos.length) kos.forEach(d => out.push(d)); else if (!ada.length) { const d = hariCadang(m, kol); if (d >= today) out.push(d); }
  }
  return out.sort();
}
// Dari Plan: tekan petak kosong → terus Buat content dengan jenis + slot dah dipilih
function ktDariPlan(kol, d) { KT.kol = kol; KT.slot = d; KT.baru = ''; PL.edit = ''; tab('buat'); }

function ktIdea() {
  const v = ($('kt_t') || {}).value || '', c = KT.slot && lkCuti(KT.slot);
  lkSalin([SH_J[KT.kol][2] + ' IDEA', KT.slot ? 'Tarikh post: ' + tkhP(KT.slot) + (c ? ' (' + c + ')' : '') : '', 'Jenis: ' + KT_N[KT.kol] + ' · ' + KOL.find(x => x[0] === KT.kol)[2],
    v.trim() && 'Idea awal saya: ' + v.trim(), 'Bagi 5 idea tajuk ringkas dalam BM. Satu baris satu idea.'].filter(Boolean).join('\n'), 'Prompt idea disalin · paste dalam Claude, pilih satu, tulis di sini');
}
async function ktSetuju() {
  const t = (($('kt_t') || {}).value || '').trim(); if (!t) return toast('Tulis tajuk dulu', true);
  const id = 'c:' + Date.now().toString(36); await ktSet(id, {kol: KT.kol, tajuk: t.slice(0, 160), slot: KT.slot, st: 'idea', masa: Date.now()});
  KT.baru = id; draw(); toast('Idea disimpan · langkah seterusnya: Prompt');
}
function ktPromptTeks(c) {
  return [SH_J[c.kol][2], 'Tajuk: ' + c.tajuk, c.slot ? 'Tarikh post: ' + tkhP(c.slot) : '', c.kol === 'vid' ? 'Tulis skrip ±1 minit untuk saya baca depan kamera, ikut gaya video edukasi PROSmile.' : '',
    c.kol !== 'vid' ? '(Media dilampirkan dalam chat ni, kalau ada)' : ''].filter(Boolean).join('\n');
}
async function ktPrompt(id) {
  const c = ktGet(id); if (!c) return; await lkSalin(ktPromptTeks(c), 'Prompt disalin · paste dalam Claude');
  if (c.st === 'idea') { await ktSet(id, {st: 'prompt'}); if (c.kol !== 'vid') { KT.baru = ''; toast('Prompt disalin · bila hasil siap, upload di menu Hasil'); } }
}
async function ktSkrip(id) { const v = (($('kt_s_' + id.replace(':', '_')) || {}).value || '').slice(0, 1500); await ktSet(id, {skrip: v}); toast('Skrip disimpan · buka di Hasil masa shoot'); }
async function ktBuang(id) { if (!confirm('Buang content ni?')) return; await ktSet(id, null); if (KT.baru === id) KT.baru = ''; draw(); }

V['buat'] = function () {
  if (!PT) return '<div class="empty">Perlukan akses portal marketing.</div>';
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  plNext();
  const c = KT.baru && ktGet(KT.baru);
  let top;
  if (c) {
    const vid = c.kol === 'vid', k = 'kt_s_' + c.id.replace(':', '_');
    top = '<div class="card ktb"><div class="kv"><b>' + SH_J[c.kol][0] + ' ' + KT_N[c.kol] + (c.slot ? ' · untuk ' + tkhP(c.slot) : '') + '</b><button class="lnk" onclick="KT.baru=\'\';draw()">Content baru</button></div>' +
      '<div class="lk ok"><div class="lkh"><i>✓</i><b>Idea</b></div><div class="lkb"><div class="lkt">' + esc(c.tajuk) + '</div></div></div>' +
      '<div class="lk on"><div class="lkh"><i>2</i><b>Prompt ke Claude</b></div><div class="lkb"><div class="small">' + KT_H[c.kol] + '</div><button class="btn gold" onclick="ktPrompt(\'' + c.id + '\')">' + KT_P[c.kol] + '</button>' +
      (vid ? '<textarea class="in" id="' + k + '" rows="5" placeholder="Tampal skrip dari Claude (pilihan)">' + esc(c.skrip || '') + '</textarea><button class="btn" onclick="ktSkrip(\'' + c.id + '\')">Simpan skrip</button>' : '') +
      '<div class="small">Lepas tu, hasil di-upload di menu <b>Hasil</b>.</div><button class="btn dark" onclick="KT.baru=\'\';tab(\'hasil\')">Pergi ke Hasil ›</button></div></div></div>';
  } else {
    top = '<div class="card ktb"><b>Buat content</b>' +
      '<div class="shj">' + Object.keys(SH_J).map(k => '<button class="' + (KT.kol === k ? 'on' : '') + '" onclick="KT.kol=\'' + k + '\';KT.slot=\'\';draw()"><span>' + SH_J[k][0] + '</span>' + KT_N[k] + '</button>').join('') + '</div>' +
      (KT.slot ? '<div class="ktslot">Untuk slot <b>' + tkhP(KT.slot) + '</b>' + (lkCuti(KT.slot) ? ' · ' + esc(lkCuti(KT.slot)) : '') + ' <button class="lnk" onclick="KT.slot=\'\';draw()">buang</button></div>' : '<div class="small">Tarikh dipilih masa Schedule nanti.</div>') +
      '<div class="lk on"><div class="lkh"><i>1</i><b>Idea</b></div><div class="lkb"><div class="small">Tekan 💡 untuk minta idea dari Claude, atau tulis terus.</div>' +
      '<input class="in" id="kt_t" placeholder="Tajuk / idea">' +
      '<div class="acts"><button class="btn" onclick="ktIdea()">💡 Prompt idea</button><button class="btn gold" onclick="ktSetuju()">✓ Setuju idea ni</button></div></div></div>' +
      '<div class="lk"><div class="lkh"><i>2</i><b>Prompt ke Claude</b></div></div></div>';
  }
  const L = ktSemua().filter(x => x.st === 'idea' && x.id !== KT.baru).sort((a, b) => a.masa - b.masa);
  const list = L.length ? '<div class="lb">Idea belum ada prompt</div><div class="card shl">' + L.map(x => '<div class="shr"><span class="shi">' + SH_J[x.kol][0] + '</span><div class="sht"><b>' + esc(x.tajuk) + '</b><div class="small">' + KT_N[x.kol] + (x.slot ? ' · untuk ' + tkhP(x.slot) : '') + '</div>' +
    '<div class="sha"><button class="btn gold" onclick="KT.baru=\'' + x.id + '\';draw();scrollTo(0,0)">Teruskan ›</button><button class="btn ghost" onclick="ktBuang(\'' + x.id + '\')">Buang</button></div></div></div>').join('') + '</div>' : '';
  return top + list + SH_CSS + KT_CSS;
};

// ---------- Hasil: upload hasil + Schedule ----------
function ktPilihJadual(id) { KT.jad = KT.jad === id ? '' : id; draw(); }
async function ktJadual(id, d) {
  const c = ktGet(id); if (!c || !d) return;
  try { await pact('savePost', {tarikh: d, tajuk: c.tajuk, jenis: JNS[c.kol]}); } catch (e) { return toast(e.message, true); }
  PL.nxB = ''; await plNext();
  const s = semuaSlot().filter(x => x.id && x.tarikh === d && x.tajuk === c.tajuk).pop(); if (!s) return toast('Tak jumpa post baru · cuba refresh', true);
  const M = plJ('PostStat', {}); M[s.id] = 'jadual'; await plSet('PostStat', M);
  if (PL.th && PL.th[id]) { try { await psApi('pusat', 'mkThumbSimpan', [s.id, PL.th[id]]); PL.th[s.id] = PL.th[id]; } catch (e) {} }
  const I = shInfo(); I[s.id] = {st: 'siap', dari: id, skrip: c.skrip || ''}; delete I[id]; await plSet('Shoot', I);
  PL.fl[s.id] = PL.fl[id]; KT.jad = ''; KT.lp = 'jadual'; draw(); toast('Scheduled ' + tkhP(d) + ' · nampak dalam Plan');
}
V['hasil'] = function () {
  if (!PT) return '<div class="empty">Perlukan akses portal marketing.</div>';
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  plNext();
  const today = B.today, C = ktSemua().filter(x => x.st !== 'idea'), Lama = semuaSlot().filter(s => s.id && peringkat(s).k === 'bl' && s.tarikh >= tambahHr(today, -14));
  const Jd = semuaSlot().filter(s => s.id && (peringkat(s).k === 'ok' || peringkat(s).k === 'dh') && s.tarikh >= tambahHr(today, -14)).sort((a, b) => a.tarikh.localeCompare(b.tarikh));
  lkMuatBanyak(C.map(x => x.id).concat(Lama.map(s => s.id)));
  const pills = '<div class="shp">' + [['tunggu', 'Tunggu hasil', C.length + Lama.length], ['jadual', 'Scheduled', Jd.length]].map(x => '<button class="' + (KT.lp === x[0] ? 'on' : '') + '" onclick="KT.lp=\'' + x[0] + '\';draw()">' + x[1] + ' ' + x[2] + '</button>').join('') + '</div>';
  const tag = (ok, t) => '<span class="shk' + (ok ? ' ok' : '') + '">' + (ok ? '✓ ' : '') + t + '</span>';
  const gmb = (id, kol) => PL.th && PL.th[id] ? '<img class="shim" src="' + PL.th[id] + '" alt="">' : '<span class="shi">' + SH_J[kol][0] + '</span>';
  const skr = x => x.skrip ? '<details class="ktsk"><summary>📜 Baca skrip</summary><div>' + esc(x.skrip).replace(/\n/g, '<br>') + '</div></details>' : '';
  const rowC = x => { const nF = (PL.fl[x.id] || []).length, sl = ktSlotKosong(x.kol);
    return '<div class="shr">' + gmb(x.id, x.kol) + '<div class="sht"><b>' + esc(x.tajuk) + '</b><div class="small">' + KT_N[x.kol] + (x.slot ? ' · untuk ' + tkhP(x.slot) : '') + '</div>' +
      '<div class="shks">' + tag(true, 'Idea') + tag(true, x.kol === 'vid' ? 'Skrip' : 'Prompt') + tag(nF > 0, 'Upload' + (nF ? ' (' + nF + ')' : '')) + tag(false, 'Schedule') + '</div>' + skr(x) +
      '<div class="sha"><button class="btn" onclick="ktPrompt(\'' + x.id + '\')">📋 Prompt</button><button class="btn' + (nF ? '' : ' gold') + '" onclick="lkUpload(\'' + x.id + '\')"' + (PL.naik === x.id ? ' disabled' : '') + '>' + (PL.naik === x.id ? 'Upload…' : '⬆ Upload hasil') + '</button>' +
      '<button class="btn dark" onclick="ktPilihJadual(\'' + x.id + '\')"' + (nF ? '' : ' disabled') + '>📅 Schedule</button></div>' +
      (KT.jad === x.id ? '<div class="ktj"><div class="small">Pilih tarikh (slot ' + KT_N[x.kol] + ' yang masih kosong):</div><div class="pills">' + (sl.length ? sl.map(d => '<button class="pill' + (d === x.slot ? ' on' : '') + '" onclick="ktJadual(\'' + x.id + '\',\'' + d + '\')">' + tkhP(d) + '</button>').join('') : '<span class="small">Tiada slot kosong 6 minggu ni.</span>') + '</div></div>' : '') +
      '<button class="lnk" onclick="ktBuang(\'' + x.id + '\')">Buang</button></div></div>'; };
  const rowL = s => { const k = kolOf(s.jenis), nF = (PL.fl[s.id] || []).length;
    return '<div class="shr">' + gmb(s.id, k) + '<div class="sht"><b>' + esc(s.tajuk) + '</b><div class="small">' + KT_N[k] + ' · slot ' + tkhP(s.tarikh) + '</div>' +
      '<div class="shks">' + tag(true, 'Idea') + tag(nF > 0, 'Upload' + (nF ? ' (' + nF + ')' : '')) + tag(false, 'Schedule') + '</div>' +
      '<div class="sha"><button class="btn" onclick="lkBuat(\'' + s.id + '\')">📋 Prompt</button><button class="btn' + (nF ? '' : ' gold') + '" onclick="lkUpload(\'' + s.id + '\')">⬆ Upload hasil</button><button class="btn dark" onclick="lkJadual(\'' + s.id + '\',true)"' + (nF ? '' : ' disabled') + '>📅 Schedule ' + tkhP(s.tarikh).slice(4) + '</button></div></div></div>'; };
  const rowJ = s => { const k = kolOf(s.jenis), i = shInfo()[s.id] || {};
    return '<div class="shr">' + gmb(s.id, k) + '<div class="sht"><b>' + esc(s.tajuk) + '</b><div class="small">' + KT_N[k] + ' · <b style="color:#166534">Scheduled ' + tkhP(s.tarikh) + '</b>' + (peringkat(s).k === 'dh' ? ' · dah naik' : '') + '</div>' + skr(i) +
      '<div class="row" style="gap:6px;margin-top:4px">' + ['ig', 'fb', 'tt'].map(p => '<button class="pill' + (s[p] ? ' on' : '') + '" style="' + (s[p] ? 'background:' + PCOL[p] + ';color:#fff;border-color:transparent' : '') + '" onclick="plTick(\'' + s.id + '\',\'' + p + '\',' + !s[p] + ')">' + (s[p] ? '✓ ' : '') + PNAMA[p] + '</button>').join('') + '</div>' +
      '<button class="lnk" onclick="lkJadual(\'' + s.id + '\',false)">Batal schedule</button></div></div>'; };
  const X = KT.lp === 'jadual' ? Jd.map(rowJ) : C.sort((a, b) => a.masa - b.masa).map(rowC).concat(Lama.sort((a, b) => a.tarikh.localeCompare(b.tarikh)).map(rowL));
  return '<div class="small" style="margin:0 2px 8px">Hasil dari Claude di-upload di sini. Lepas upload, tekan 📅 Schedule dan pilih slot: content masuk Plan.</div>' + pills +
    '<div class="card shl">' + (X.length ? X.join('') : '<div class="small" style="padding:12px 0;text-align:center">Kosong</div>') + '</div>' + SH_CSS + KT_CSS;
};
const KT_CSS = '<style>.ktb{display:flex;flex-direction:column;gap:8px}.ktslot{background:#fffaf0;border:1.5px solid #fde68a;border-radius:10px;padding:8px 10px;font-size:13px}.ktj{background:#fffaf0;border-radius:10px;padding:8px;margin-top:6px}.ktj .pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}.ktsk{margin:4px 0;font-size:13px}.ktsk summary{cursor:pointer;font-weight:800}.ktsk div{background:#f7f7f7;border-radius:8px;padding:8px;margin-top:4px;line-height:1.5}</style>';
// Peringatan atas Plan: slot kosong 2 minggu ni, skrip sedia shoot, hasil tunggu schedule
function ktIngat() {
  const today = B.today, had = tambahHr(isnin(today), 13);
  const kos = ['vid', 'kes', 'sim'].reduce((a, k) => a + ktSlotKosong(k).filter(d => d <= had).length, 0);
  const C = ktSemua(), sk = C.filter(x => x.kol === 'vid' && x.skrip).length, tg = C.filter(x => x.st !== 'idea').length;
  const b = (n, t, go, cls) => n ? '<button class="ktn ' + cls + '" onclick="tab(\'' + go + '\')"><b>' + n + '</b> ' + t + ' ›</button>' : '';
  const h = b(kos, 'slot kosong (minggu ni & depan)', 'buat', 'r') + b(sk, 'skrip video sedia shoot', 'hasil', 'a') + b(tg, 'content tunggu hasil / schedule', 'hasil', 'a');
  return h ? '<div class="ktng">' + h + '</div><style>.ktng{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}.ktn{border:0;border-radius:10px;padding:9px 12px;text-align:left;font:inherit;font-size:13.5px;cursor:pointer}.ktn.r{background:#fee2e2;color:#991b1b}.ktn.a{background:#fef3c7;color:#92400e}</style>' : '';
}
