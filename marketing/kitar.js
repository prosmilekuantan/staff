// PROSmile Marketing · kitar.js (V90) · Kitaran content: Plan → Buat content → Hasil → (Schedule) → balik ke Plan
// Content yang belum dijadual disimpan dalam kunci 'Shoot' (entri 'c:…'). Bila Schedule, ia jadi post pada slot yang dipilih.
const KT = {kol: 'sim', sub: 'edu', slot: '', baru: '', lp: 'tunggu', jad: ''};
// V117: Video ada 3 jenis — Edukasi (prompt idea) · Q&A (soalan sedia ada atau prompt soalan) · Clinical (tiada prompt, guna footage yang ada)
const KT_SUB = {edu: 'Edukasi', qa: 'Q&A', kli: 'Clinical', tt: 'TikTok'};   // V139: TikTok = video trending untuk TikTok sahaja (tak masuk grid IG)
const ktNama = x => KT_N[x.kol] + (x.kol === 'vid' && x.sub ? ' · ' + KT_SUB[x.sub] : '');
const ktTanpaIdea = () => KT.kol === 'kes' || (KT.kol === 'vid' && (KT.sub === 'kli' || KT.sub === 'tt'));
const KT_N = {vid: 'Video', kes: 'Clinical case', sim: 'Simpan', tt: 'TikTok sahaja'};
const KT_P = {vid: '📋 Prompt skrip video', kes: '📋 Prompt clinical case', sim: '📋 Prompt poster'};
const KT_H = {vid: 'Paste dalam Claude: Claude tulis skrip. Tampal skrip di bawah supaya boleh baca masa shoot. Lepas shoot, upload raw footage dalam Claude untuk edit.',
  kes: 'Paste dalam Claude dan upload gambar kes (tanpa nama). Side view ikut izin pesakit. Bila puas hati, download.', sim: 'Paste dalam Claude: Claude buat poster/carousel. Bila puas hati, download.'};
const ktSemua = () => { const I = shInfo(); return Object.keys(I).filter(k => k.indexOf('c:') === 0).map(k => Object.assign({id: k}, I[k])); };
const ktGet = id => (shInfo()[id] ? Object.assign({id: id}, shInfo()[id]) : null);
async function ktSet(id, o) { const I = shInfo(); if (o === null) delete I[id]; else I[id] = Object.assign({}, I[id] || {}, o); await plSet('Shoot', I); }

// Slot kosong untuk satu jenis (minggu ni + 5 minggu): slot jadual yang belum ada post, atau tarikh cadangan kalau minggu tu tiada langsung
function ktSlotKosong(kol) {
  const today = B.today, m0 = isnin(today), S = semuaSlot(), out = [];
  for (let w = 0; w < 6; w++) {
    const m = tambahHr(m0, w * 7), L = S.filter(s => s.tarikh >= m && s.tarikh <= tambahHr(m, 6) && kolS(s) === kol), ada = L.filter(s => s.id);
    const kos = L.filter(s => !s.id && s.tarikh >= today && !ada.some(a => a.tarikh === s.tarikh)).map(s => s.tarikh);
    if (kos.length) kos.forEach(d => out.push(d)); else if (!ada.length) { const d = hariCadang(m, kol); if (d >= today) out.push(d); }
  }
  return out.sort();
}
// Dari Plan: tekan petak kosong → terus Buat content dengan jenis + slot dah dipilih
function ktDariPlan(kol, d) { KT.kol = kol; KT.slot = d; KT.baru = ''; PL.edit = ''; tab('buat'); }

function ktIdea() {
  const v = ($('kt_t') || {}).value || '', c = KT.slot && lkCuti(KT.slot), qa = KT.kol === 'vid' && KT.sub === 'qa';
  lkSalin([SH_J[KT.kol][2] + (qa ? ' Q&A · SOALAN' : ' IDEA'), KT.slot ? 'Tarikh post: ' + tkhP(KT.slot) + (c ? ' (' + c + ')' : '') : '', 'Jenis: ' + KT_N[KT.kol] + (KT.kol === 'vid' ? ' ' + KT_SUB[KT.sub] : '') + ' · ' + KOL.find(x => x[0] === KT.kol)[2],
    v.trim() && 'Idea awal saya: ' + v.trim(),
    qa ? 'Bagi 5 soalan yang pesakit selalu tanya doktor gigi (gaya soalan NGL / komen IG), dalam BM santai macam pesakit sendiri tulis. Bernombor 1 hingga 5, satu baris satu soalan, tanpa jawapan.'
      : 'Bagi 5 idea tajuk ringkas dalam BM, bernombor 1 hingga 5, satu baris satu idea, tanpa penerangan.'].filter(Boolean).join('\n'), 'Prompt disalin · paste dalam Claude, kemudian tampal jawapan Claude di kotak bawah');
}
// V116: tampal 5 idea dari Claude → jadi tick box → setuju yang ditick → masuk senarai idea (boleh guna untuk slot akan datang)
function ktUrai() {
  const t = (($('kt_tp') || {}).value || ''), A = [];
  t.split(/\n/).forEach(l => { l = l.replace(/^\s*(\d+\s*[\.\)\-:]|[-*•])\s*/, '').replace(/\*\*|__|^#+\s*/g, '').replace(/^["“]|["”]$/g, '').trim();
    if (l.length < 6 || l.length > 160 || /:$/.test(l) || /^(berikut|ini|here|semoga|pilih|mana-mana)/i.test(l)) return; if (A.indexOf(l) < 0 && A.length < 10) A.push(l); });
  if (!A.length) return toast('Tak jumpa senarai idea. Tampal jawapan Claude yang bernombor.', true);
  KT.cad = A; KT.pil = {}; draw();
}
async function ktSetujuBanyak() {
  const P = (KT.cad || []).filter((x, i) => KT.pil && KT.pil[i]); if (!P.length) return toast('Tick sekurang-kurangnya satu idea', true);
  const I = shInfo(), t0 = Date.now(); P.forEach((t, i) => { I['c:' + (t0 + i).toString(36)] = {kol: KT.kol, sub: KT.kol === 'vid' ? KT.sub : '', tajuk: t.slice(0, 160), slot: i === 0 ? KT.slot : '', st: 'idea', masa: t0 + i}; });
  await plSet('Shoot', I); KT.cad = null; KT.pil = {}; draw(); toast(P.length + (KT.sub === 'qa' && KT.kol === 'vid' ? ' soalan' : ' idea') + ' masuk senarai ' + ktNama({kol: KT.kol, sub: KT.sub}));
}
// V173: Clinical case — catat nama pesakit + kes sebaik siap rawatan, buat content bila lapang. Nama pesakit (pt) untuk cari gambar dalam Kumodent sahaja:
// tak masuk prompt, caption atau Planner, dan hilang sendiri bila content dah di-Schedule.
async function ktCatat(terus) {
  const p = (($('kt_p') || {}).value || '').trim(); let t = (($('kt_t') || {}).value || '').trim(); if (!t) return toast('Tulis kes apa dulu', true); if (!terus && !p) return toast('Tulis nama pesakit dulu', true);
  const guna = {}; ktSemua().concat(semuaSlot().filter(s => s.id)).forEach(x => { guna[x.tajuk] = 1; }); t = t.slice(0, 150); let u = t, n = 2; while (guna[u]) u = t + ' (' + n++ + ')';   // content dipadankan ikut tajuk, jadi tajuk mesti lain
  const id = 'c:' + Date.now().toString(36); await ktSet(id, {kol: 'kes', sub: '', tajuk: u, pt: p.slice(0, 80), slot: terus ? KT.slot : '', st: terus ? 'prompt' : 'idea', masa: Date.now()});
  if (terus) KT.baru = id; draw(); toast(terus ? 'Kes disimpan · langkah seterusnya: Prompt' : 'Dicatat · buat bila lapang');
}
const ktSalinPt = id => { const c = ktGet(id); if (c && c.pt) lkSalin(c.pt, 'Nama disalin · paste dalam carian Kumodent'); };
const ktTkhPt = x => { const d = new Date(Number(x.masa) + 288e5).toISOString().slice(0, 10), n = Math.round((Date.parse(B.today) - Date.parse(d)) / 864e5); return 'dicatat ' + (n < 1 ? 'hari ni' : n === 1 ? 'semalam' : tkhP(d)); };
async function ktSetuju() {
  const t = (($('kt_t') || {}).value || '').trim(); if (!t) return toast('Tulis tajuk dulu', true);
  const id = 'c:' + Date.now().toString(36); await ktSet(id, {kol: KT.kol, sub: KT.kol === 'vid' ? KT.sub : '', tajuk: t.slice(0, 160), slot: KT.slot, st: 'prompt', masa: Date.now()});
  KT.baru = id; draw(); toast('Idea disimpan · langkah seterusnya: Prompt');
}
function ktPromptTeks(c) {
  return [SH_J[c.kol][2], 'Tajuk: ' + c.tajuk, c.slot ? 'Tarikh post: ' + tkhP(c.slot) : '', c.kol === 'vid' ? 'Tulis skrip ±1 minit untuk saya baca depan kamera, ikut gaya video edukasi PROSmile.' : '',
    c.kol !== 'vid' ? '(Media dilampirkan dalam chat ni, kalau ada)' : '', (c.kol === 'kes' && bwOn(c) ? 'Dalam caption dan teks PROSmile, guna' : 'Dalam caption dan teks, guna') + ' "anda", jangan guna "kau".', bwOn(c) ? '\n' + bwTeks(c) : ''].filter(Boolean).join('\n');
}
function ktEditTeks(c) {
  const sub = c.sub || 'edu';
  if (sub === 'qa') return ['EDIT VIDEO Q&A · PROSMILE', 'Soalan: ' + c.tajuk, 'Saya lampirkan raw video doktor menjawab soalan ni (dan screenshot soalan asal kalau ada).', 'Gaya:',
    '1. Kad soalan sentiasa terapung di bahagian atas sepanjang video, tema PROSmile (hitam, emas, putih). Tulis semula soalan dengan kemas (betulkan ejaan, kekalkan maksud). Jangan guna logo NGL.',
    '2. Caption perkataan demi perkataan di tengah bawah, perkataan penting highlight emas.', '3. Ganti stock footage dengan animasi ringkas (gigi, gusi, ikon) ikut isi jawapan. Doktor kekal nampak: hybrid manusia + animasi.',
    '4. 9:16, bawah 60 saat, BM santai. Potong jeda dan salah sebut.', '5. Penutup: CTA ke dentalcentrekuantan.com + logo PROSmile.', 'Dalam caption dan teks, guna "anda", jangan guna "kau".'].join('\n');
  if (sub === 'tt') return ['EDIT VIDEO TIKTOK · PROSMILE', 'Video: ' + c.tajuk, 'Saya lampirkan raw footage untuk video TikTok sahaja (ikut trend / sound trending).', 'Gaya:',
    '1. Hook dalam 1 saat pertama.', '2. Ikut format trend (sound, teks atas skrin, potongan laju). Tak perlu cantik macam grid IG.', '3. Teks besar dan mudah dibaca, BM santai.', '4. 9:16, 7–30 saat.', '5. Akhir: nama PROSmile Kuantan ringkas, tiada CTA panjang.', 'Dalam caption dan teks, guna "anda", jangan guna "kau".'].join('\n');
  if (sub === 'kli') return ['EDIT VIDEO CLINICAL · PROSMILE', 'Prosedur: ' + c.tajuk, 'Saya lampirkan raw footage prosedur. Edit ikut style klinikal macam biasa:',
    '1. Hook di awal.', '2. Langkah bernombor, satu bunyi kesan setiap langkah.', '3. Tunjuk gigi dirawat dengan anak panah + nombor gigi sahaja (jangan bulatkan gigi).', '4. Sebut makmal dalaman kami bila berkaitan.',
    '5. Bawah 60 saat, 9:16, BM santai.', '6. Penutup: CTA ke galeri kes dentalcentrekuantan.com.', 'Dalam caption dan teks, guna "anda", jangan guna "kau".'].join('\n');
  return ['EDIT VIDEO EDUKASI · PROSMILE', 'Tajuk: ' + c.tajuk, 'Saya lampirkan raw footage dan fail audio mic. Edit ikut gaya video edukasi PROSmile (rujukan video Painkiller):',
    'hook kuat, caption, overlay/animasi yang ikut isi supaya bukan muka je sepanjang video, sedikit lawak, bawah 60 saat, 9:16, CTA ke dentalcentrekuantan.com.', 'Dalam caption dan teks, guna "anda", jangan guna "kau".'].join('\n');
}
async function ktPromptEdit(id) { const c = ktGet(id); if (c) await lkSalin(ktEditTeks(c), 'Prompt edit disalin · paste dalam Claude bersama raw video'); }
async function ktPrompt(id) {
  const c = ktGet(id); if (!c) return; await lkSalin(ktPromptTeks(c), 'Prompt disalin · paste dalam Claude'); await bwCipta(c);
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
    top = '<div class="card ktb"><div class="kv"><b>' + SH_J[c.kol][0] + ' ' + ktNama(c) + (c.slot ? ' · untuk ' + tkhP(c.slot) : '') + '</b><button class="lnk" onclick="KT.baru=\'\';draw()">Content baru</button></div>' +
      '<div class="lk ok"><div class="lkh"><i>✓</i><b>' + (c.sub === 'qa' ? 'Soalan' : 'Idea') + '</b></div><div class="lkb"><div class="lkt">' + esc(c.tajuk) + '</div></div></div>' +
      (vid ? '<div class="lk on"><div class="lkh"><i>2</i><b>Shoot → edit dalam Claude → Upload hasil</b></div><div class="lkb"><div class="small">Shoot bila-bila' + (c.sub === 'qa' ? ' (doktor lain pun boleh jawab)' : '') + '. Tekan 📋 Prompt edit, paste dalam Claude bersama raw video. Bila siap, upload video di sini.</div>' +
        (c.sub === 'qa' && c.skrip ? '<div class="lb">📜 Skrip jawapan (untuk doktor)</div><div class="ktskr">' + esc(c.skrip).replace(/\n/g, '<br>') + '</div>' : '') + '<button class="btn" onclick="ktPromptEdit(\'' + c.id + '\')">📋 Prompt edit ' + KT_SUB[c.sub || 'edu'] + '</button><button class="btn gold" onclick="lkUpload(\'' + c.id + '\')">⬆ Upload hasil</button>' + ktFootageUI(c) +
        ((c.sub || 'edu') !== 'edu' ? '' : '<details class="ktsk"><summary>📜 Perlukan skrip? (pilihan)</summary><button class="btn" onclick="ktPrompt(\'' + c.id + '\')">' + KT_P.vid + '</button><textarea class="in" id="' + k + '" rows="5" placeholder="Tampal skrip dari Claude">' + esc(c.skrip || '') + '</textarea><button class="btn" onclick="ktSkrip(\'' + c.id + '\')">Simpan skrip</button></details>') +
        '<button class="btn dark" onclick="KT.baru=\'\';tab(\'hasil\')">Pergi ke Hasil ›</button></div></div></div>'
      : '<div class="lk on"><div class="lkh"><i>2</i><b>Prompt ke Claude</b></div><div class="lkb">' + (c.pt ? '<div class="small">Gambar dalam Kumodent: <b>' + esc(c.pt) + '</b> · ' + ktTkhPt(c) + ' <button class="lnk" onclick="ktSalinPt(\'' + c.id + '\')">Salin nama</button></div>' : '') + '<div class="small">' + KT_H[c.kol] + '</div>' + (c.kol === 'kes' ? '<label class="ktcl"><input type="checkbox"' + (bwOn(c) ? ' checked' : '') + ' onchange="bwTukar(\'' + c.id + '\',this.checked)"><span>Buat sekali untuk Bobby Dental Works<br><span class="small">Versi dentist: side view, kajian, chairside tips</span></span></label>' : '') + '<button class="btn gold" onclick="ktPrompt(\'' + c.id + '\')">' + KT_P[c.kol] + '</button>' +
        '<div class="small">Lepas tu, hasil di-upload di menu <b>Hasil</b>.</div><button class="btn dark" onclick="KT.baru=\'\';tab(\'hasil\')">Pergi ke Hasil ›</button></div></div></div>');
  } else {
    top = '<div class="card ktb"><b>Buat content</b>' +
      '<div class="shj">' + Object.keys(SH_J).map(k => '<button class="' + (KT.kol === k ? 'on' : '') + '" onclick="KT.kol=\'' + k + '\';KT.slot=\'\';draw()"><span>' + SH_J[k][0] + '</span>' + KT_N[k] + '</button>').join('') + '</div>' +
      (KT.slot ? '<div class="ktslot">Untuk slot <b>' + tkhP(KT.slot) + '</b>' + (lkCuti(KT.slot) ? ' · ' + esc(lkCuti(KT.slot)) : '') + ' <button class="lnk" onclick="KT.slot=\'\';draw()">buang</button></div>' : '<div class="small">Tarikh dipilih masa Schedule nanti.</div>') +
      (KT.kol === 'vid' ? '<div class="ktsub">' + Object.keys(KT_SUB).map(k => '<button class="' + (KT.sub === k ? 'on' : '') + '" onclick="KT.sub=\'' + k + '\';KT.cad=null;draw()">' + KT_SUB[k] + '</button>').join('') + '</div>' : '') +
      (KT.kol === 'kes' ? '<div class="lk on"><div class="lkh"><i>1</i><b>Catat kes</b></div><div class="lkb"><input class="in" id="kt_p" autocomplete="off" aria-label="Nama pesakit" placeholder="Nama pesakit (macam dalam Kumodent)"><input class="in" id="kt_t" aria-label="Kes apa" placeholder="Kes apa? cth: RCT + crown 46">' +
        '<button class="btn gold" onclick="ktCatat()">Simpan dulu, buat nanti</button><button class="btn" onclick="ktCatat(1)">Buat sekarang ›</button><div class="small">Nama pesakit untuk cari gambar sahaja. Tak masuk prompt atau caption.</div></div></div>' +
        '<div class="lk"><div class="lkh"><i>2</i><b>Prompt ke Claude</b></div></div></div>' :
      ktTanpaIdea() ? '<div class="lk on"><div class="lkh"><i>1</i><b>' + (KT.kol === 'kes' ? 'Kes apa?' : KT.sub === 'tt' ? 'Video TikTok apa?' : 'Prosedur apa?') + '</b></div><div class="lkb"><div class="small">Tak perlu prompt idea. Guna gambar / footage yang dah ada.</div>' +
        '<input class="in" id="kt_t" placeholder="' + (KT.kol === 'kes' ? 'cth: RCT + crown 46' : KT.sub === 'tt' ? 'cth: Trend POV doktor gigi' : 'cth: Cabut geraham bongsu 38') + '"><button class="btn gold" onclick="ktSetuju()">✓ Teruskan</button></div></div>' +
        '<div class="lk"><div class="lkh"><i>2</i><b>' + (KT.kol === 'vid' ? 'Edit → Upload hasil' : 'Prompt ke Claude') + '</b></div></div></div>' :
      '<div class="lk on"><div class="lkh"><i>1</i><b>' + (KT.kol === 'vid' && KT.sub === 'qa' ? 'Soalan' : 'Idea') + '</b></div><div class="lkb"><div class="small">' + (KT.kol === 'vid' && KT.sub === 'qa' ? 'Tampal soalan yang dah ada (NGL, bank soalan, komen), satu baris satu soalan. Atau tekan 💡 untuk minta 5 soalan dari Claude.' : 'Tekan 💡, paste dalam Claude, kemudian tampal 5 idea Claude di sini. Tick yang abang setuju: semua masuk senarai untuk slot akan datang.') + '</div>' +
      '<button class="btn" onclick="ktIdea()">💡 ' + (KT.kol === 'vid' && KT.sub === 'qa' ? 'Prompt soalan (5)' : 'Prompt idea (5 idea)') + '</button>' +
      (KT.cad ? '<div class="ktc">' + KT.cad.map((t, i) => '<label class="ktcl"><input type="checkbox"' + (KT.pil && KT.pil[i] ? ' checked' : '') + ' onchange="KT.pil=KT.pil||{};KT.pil[' + i + ']=this.checked">' + esc(t) + '</label>').join('') + '</div>' +
        '<div class="acts"><button class="btn gold" onclick="ktSetujuBanyak()">✓ Setuju idea yang ditick</button><button class="btn ghost" onclick="KT.cad=null;draw()">Batal</button></div>'
        : '<textarea class="in" id="kt_tp" rows="4" placeholder="' + (KT.kol === 'vid' && KT.sub === 'qa' ? 'Tampal soalan di sini (satu baris satu soalan)' : 'Tampal jawapan Claude (5 idea) di sini') + '"></textarea><button class="btn dark" onclick="ktUrai()">Jadikan tick box</button>' +
          '<details class="ktsk"><summary>✏️ Atau tulis satu idea sendiri</summary><input class="in" id="kt_t" placeholder="Tajuk / idea"><button class="btn gold" onclick="ktSetuju()">✓ Setuju idea ni</button></details>') + '</div></div>' +
      '<div class="lk"><div class="lkh"><i>2</i><b>' + (KT.kol === 'vid' ? 'Shoot → edit → Upload hasil' : 'Prompt ke Claude') + '</b></div></div></div>');
  }
  const L = ktSemua().filter(x => x.st === 'idea' && x.id !== KT.baru && (c || (x.kol === KT.kol && (KT.kol !== 'vid' || (x.sub || 'edu') === KT.sub)))).sort((a, b) => !c && KT.kol === 'kes' ? b.masa - a.masa : a.masa - b.masa);
  const qa = !c && KT.kol === 'vid' && KT.sub === 'qa';
  // V119: Q&A — soalan dari Bank soalan (staf upload screenshot) pun keluar di sini; setiap soalan ada butang 📜 Skrip jawapan untuk doktor
  const dahAda = {}; ktSemua().forEach(x => { if (x.bank) dahAda[x.bank] = 1; });
  if (qa && !PL.bqsMuat) { PL.bqsMuat = 1; psApi('pusat', 'soalanSenarai', []).then(r => { PL.bqs = r || []; draw(); }).catch(() => { PL.bqs = []; }); }
  const BS = qa ? (PL.bqs || []).filter(q => !dahAda['S:' + q.id]) : [];   // V119b: dari staf (Chat › Bank soalan)
  const BQ = qa ? (PT.soalan || []).filter(q => q.Teks && !dahAda[q.ID || q.Teks]).slice(0, 30) : [];
  const skr = x => '<details class="ktsk"' + (x.skrip ? '' : '') + '><summary>📜 Skrip jawapan' + (x.skrip ? ' ✓' : '') + '</summary>' + (x.skrip ? '<div class="ktskr">' + esc(x.skrip).replace(/\n/g, '<br>') + '</div>' : '') +
    '<button class="btn" onclick="ktSkripQA(\'' + x.id + '\')">📋 Prompt skrip jawapan</button><textarea class="in" id="kq_' + x.id.replace(':', '_') + '" rows="4" placeholder="Tampal skrip jawapan dari Claude">' + esc(x.skrip || '') + '</textarea><button class="btn dark" onclick="ktSkripQASimpan(\'' + x.id + '\')">Simpan skrip</button></details>';
  const rowI = x => '<div class="shr"><span class="shi">' + SH_J[x.kol][0] + '</span><div class="sht"><b>' + esc(x.tajuk) + '</b><div class="small">' + ktNama(x) + (x.bank ? ' · dari bank soalan' : '') + (x.kol === 'kes' ? ' · ' + (x.pt ? esc(x.pt) + ' · ' : '') + ktTkhPt(x) : '') + '</div>' + (x.sub === 'qa' ? skr(x) : '') +
    '<div class="sha"><button class="btn gold" onclick="ktGuna(\'' + x.id + '\')">' + (x.kol === 'kes' ? 'Buat' : 'Guna') + ' ›</button>' + (x.pt ? '<button class="btn" onclick="ktSalinPt(\'' + x.id + '\')">Salin nama</button>' : '') + '<button class="btn ghost" onclick="ktBuang(\'' + x.id + '\')">Buang</button></div></div></div>';
  const rowB = (q, i) => '<div class="shr"><span class="shi">🗨️</span><div class="sht"><b>' + esc(String(q.Teks).replace(/\s+/g, ' ').slice(0, 200)) + '</b><div class="small">Bank soalan' + (q.Gambar ? ' · <a class="lnk2" target="_blank" href="' + esc(q.Gambar) + '">🖼 screenshot</a>' : '') + '</div>' +
    '<div class="sha"><button class="btn gold" onclick="ktDariBank(' + i + ')">+ Masuk senarai Q&A</button></div></div></div>';
  const rowS = (q, i) => '<div class="shr"><span class="shi">📸</span><div class="sht"><b>' + (q.teks ? esc(q.teks) : '<i style="color:#888">(screenshot sahaja, buka untuk baca)</i>') + '</b><div class="small">Dari ' + esc(q.nama || 'staf') + (q.foto ? ' · <a class="lnk2" target="_blank" href="' + esc(q.foto) + '">🖼 screenshot</a>' : '') + '</div>' +
    '<div class="sha"><button class="btn gold" onclick="ktDariStaf(' + i + ')">+ Masuk senarai Q&A</button></div></div></div>';
  const kes = !c && KT.kol === 'kes', list = (L.length ? '<div class="lb">' + (kes ? 'Kes dah dicatat (' + L.length + ') · download gambar dari Kumodent, kemudian tekan Buat' : '💡 ' + (qa ? 'Soalan untuk dijawab' : 'Idea dah setuju') + (c ? '' : ' · ' + ktNama({kol: KT.kol, sub: KT.sub})) + ' (' + L.length + ') · tekan Guna, tak perlu prompt lagi') + '</div><div class="card shl">' + L.map(rowI).join('') + '</div>' : '') +
    (BS.length + BQ.length ? '<div class="lb">🗨️ Dari bank soalan (' + (BS.length + BQ.length) + ') · soalan yang staf kumpul</div><div class="card shl">' + BS.map(rowS).join('') + BQ.map(rowB).join('') + '</div>' : '');
  KT.bq = BQ; KT.bs = BS;
  return (c || kes ? top + list : top.replace('<div class="lk on"><div class="lkh"><i>1</i>', list + '<div class="lk on"><div class="lkh"><i>1</i>')) + SH_CSS + KT_CSS;
};
async function ktDariStaf(i) {
  const q = (KT.bs || [])[i]; if (!q) return; let t = q.teks || '';
  if (!t) { t = (prompt('Tulis soalan dari screenshot tu:') || '').trim(); if (!t) return; }
  const id = 'c:' + Date.now().toString(36);
  await ktSet(id, {kol: 'vid', sub: 'qa', tajuk: t.slice(0, 160), bank: 'S:' + q.id, slot: '', st: 'idea', masa: Date.now()});
  psApi('pusat', 'soalanGuna', [q.id]).catch(() => 0); PL.bqs = (PL.bqs || []).filter(x => x.id !== q.id); draw(); toast('Masuk senarai Q&A');
}
async function ktDariBank(i) {
  const q = (KT.bq || [])[i]; if (!q) return; const id = 'c:' + Date.now().toString(36);
  await ktSet(id, {kol: 'vid', sub: 'qa', tajuk: String(q.Teks).replace(/\s+/g, ' ').trim().slice(0, 160), bank: q.ID || q.Teks, slot: '', st: 'idea', masa: Date.now()}); draw(); toast('Masuk senarai Q&A');
}
async function ktSkripQA(id) {
  const x = ktGet(id); if (!x) return;
  await lkSalin(['SKRIP JAWAPAN Q&A · PROSMILE', 'Soalan pesakit: ' + x.tajuk, 'Tulis jawapan untuk doktor baca depan kamera: ±45 saat, BM santai dan mesra, tepat dari segi klinikal.',
    'Struktur: 1 ayat jawapan terus → 2-3 poin penting → bila perlu jumpa doktor → ayat penutup ajak tanya soalan lain.', 'Jangan janji keputusan rawatan. Tulis dalam baris pendek supaya senang baca.', 'Dalam caption dan teks, guna "anda", jangan guna "kau".'].join('\n'), 'Prompt skrip disalin · paste dalam Claude, tampal jawapan di sini');
}
async function ktSkripQASimpan(id) { const v = (($('kq_' + id.replace(':', '_')) || {}).value || '').slice(0, 2500); await ktSet(id, {skrip: v}); draw(); toast('Skrip disimpan · doktor boleh baca masa shoot'); }
// V121b: footage dari staf — staf hantar link Drive dalam App Staff › Chat, link direkod sendiri (Pusat MkFootage).
// Lepas Upload hasil video, app tanya hasil tu dari footage mana → staf terus dapat to-do boleh delete. Tiada copy-paste.
function ktFootageUI(c) {
  if (!PL.ftMuat) { PL.ftMuat = 1; psApi('pusat', 'footageSenarai', []).then(r => { PL.ft = r || []; draw(); }).catch(() => { PL.ft = []; }); }
  const F = (PL.ft || []);
  return '<details class="ktsk"' + (c.footage ? ' open' : '') + '><summary>🎞 Footage dari staf' + (c.footage ? ' ✓' : F.length ? ' (' + F.length + ' baru)' : '') + '</summary>' +
    (c.footage ? '<div class="small">Dari <b>' + esc(c.footageN || '') + '</b> · <a class="lnk2" target="_blank" href="' + esc(c.footage) + '">buka footage</a>' + (c.footageNoti ? ' · ✓ dah diberitahu boleh delete' : ' · akan diberitahu bila hasil di-upload') + '</div>' :
      (F.length ? '<div class="small">Footage yang staf hantar melalui Chat:</div>' + F.map((f, i) => '<div class="shr" style="padding:6px 0"><div class="sht"><b>' + esc(f.nama) + '</b> · ' + esc(String(f.masa).slice(0, 10)) + (f.nota ? '<div class="small">' + esc(f.nota) + '</div>' : '') +
        '<div class="sha"><a class="btn ghost" target="_blank" href="' + esc(f.link) + '">Buka</a><button class="btn gold" onclick="ktFootagePilih(\'' + c.id + '\',' + i + ')">Guna footage ni</button></div></div></div>').join('')
        : '<div class="small">Belum ada. Staf hantar link Google Drive dalam App Staff › Chat, dan link tu keluar di sini sendiri.</div>')) + '</details>';
}
async function ktFootagePilih(id, i) {
  const f = (PL.ft || [])[i]; if (!f) return; await ktSet(id, {footage: f.link, footageE: f.e, footageN: f.nama, footageId: f.id}); draw(); toast('Footage ' + f.nama + ' dipilih');
}
// Pilih footage dalam tetingkap kecil (lepas upload hasil)
function ktTanyaFootage(L) {
  return new Promise(ok => {
    const d = document.createElement('div'); d.className = 'ktmod';
    d.innerHTML = '<div class="ktmb"><b>Hasil ni dari footage siapa?</b><div class="small">Staf tu akan dapat to-do: boleh delete footage dalam Drive.</div>' +
      L.map((f, i) => '<button class="btn" data-i="' + i + '">' + esc(f.nama) + ' · ' + esc(String(f.masa).slice(0, 10)) + (f.nota ? ' · ' + esc(f.nota.slice(0, 40)) : '') + '</button>').join('') +
      '<button class="btn ghost" data-i="-1">Bukan dari footage staf</button></div>';
    d.onclick = e => { const b = e.target.closest('button'); if (!b) return; d.remove(); ok(Number(b.dataset.i)); };
    document.body.appendChild(d);
  });
}
// Dipanggil lepas Upload hasil berjaya
async function ktLepasUpload(id) {
  let c = ktGet(id);
  if (c && c.kol === 'vid' && !c.footageNoti) {
    let fid = c.footageId;
    if (!fid && !c.footage) { const L = await psApi('pusat', 'footageSenarai', []).catch(() => []); PL.ft = L; if (L.length) { const i = await ktTanyaFootage(L); if (i >= 0) { fid = L[i].id; await ktSet(id, {footage: L[i].link, footageE: L[i].e, footageN: L[i].nama, footageId: fid}); } } }
    c = ktGet(id);
    if (fid) { try { const r = await psApi('pusat', 'footageGuna', [fid, c.tajuk]); await ktSet(id, {footageNoti: 1}); PL.ft = (PL.ft || []).filter(x => x.id !== fid); toast(r.nama + ' dah diberitahu: boleh delete footage'); } catch (e) {} }
    else if (c.footage && c.footageE) { try { await psApi('pusat', 'todoHantar', [{teks: 'Video "' + c.tajuk + '" dah siap. Footage dalam Drive boleh delete: ' + c.footage, untuk: c.footageE}]); await ktSet(id, {footageNoti: 1}); } catch (e) {} }
  }
  if (B.me.role !== 'Owner') return;
  setTimeout(async () => {
    if (confirm('Dah padam media asal dalam phone abang?\n\nOK = Dah padam\nCancel = Belum (masuk to-do)')) return;
    const t = 'Padam media asal dari phone: ' + ((c && c.tajuk) || 'content baru upload');
    try { await psApi('pusat', 'todoHantar', [{teks: t, untuk: 'saya'}]); toast('Masuk to-do abang'); } catch (e) { toast('Tak dapat masuk to-do', true); }
  }, 400);
}
async function ktGuna(id) { const x = ktGet(id); if (!x) return; await ktSet(id, Object.assign({st: 'prompt'}, KT.slot && !x.slot ? {slot: KT.slot} : {}));   // dah diguna: keluar dari senarai idea, masuk Tunggu hasil
  KT.baru = id; draw(); scrollTo(0, 0); }

// ---------- Hasil: upload hasil + Schedule ----------
function ktPilihJadual(id) { KT.jad = KT.jad === id ? '' : id; draw(); }
async function ktJadual(id, d) {
  const c = ktGet(id); if (!c || !d) return;
  try { await pact('savePost', {tarikh: d, tajuk: c.tajuk, jenis: JNS[c.kol === 'vid' && c.sub === 'tt' ? 'tt' : c.kol]}); } catch (e) { return toast(e.message, true); }
  PL.nxB = ''; await plNext();
  const s = semuaSlot().filter(x => x.id && x.tarikh === d && x.tajuk === c.tajuk).pop(); if (!s) return toast('Tak jumpa post baru · cuba refresh', true);
  const M = plJ('PostStat', {}); M[s.id] = 'jadual'; M._mb = Object.assign({}, M._mb || {}, {[s.id]: 1}); await plSet('PostStat', M);
  if (PL.th && PL.th[id]) { try { await psApi('pusat', 'mkThumbSimpan', [s.id, PL.th[id]]); PL.th[s.id] = PL.th[id]; } catch (e) {} }
  const I = shInfo(); I[s.id] = {st: 'siap', dari: id, skrip: c.skrip || ''}; delete I[id]; await plSet('Shoot', I);
  PL.fl[s.id] = PL.fl[id]; KT.jad = ''; KT.lp = 'jadual'; draw(); toast('Masuk Plan ' + tkhP(d) + ' · langkah akhir: set di Metricool');
}
V['hasil'] = function () {
  if (!PT) return '<div class="empty">Perlukan akses portal marketing.</div>';
  if (!PL.O) { plMuat(); return '<div class="empty">Memuat…</div>'; }
  plNext();
  const today = B.today, MS = plJ('PostStat', {}), SS = semuaSlot(), C = ktSemua().filter(x => x.st !== 'idea' && !SS.some(p => p.id && p.tajuk === x.tajuk && (MS[p.id] === 'jadual' || plNaik(p)))), Lama = semuaSlot().filter(s => s.id && peringkat(s).k === 'bl' && s.tarikh >= tambahHr(today, -14));
  const Jd = semuaSlot().filter(s => s.id && (peringkat(s).k === 'ok' || peringkat(s).k === 'dh' || peringkat(s).k === 'mb') && s.tarikh >= tambahHr(today, -14)).sort((a, b) => a.tarikh.localeCompare(b.tarikh));
  const BW = bwSemua(); if (KT.lp === 'bdw' && !BW.length) KT.lp = 'tunggu';
  lkMuatBanyak(C.map(x => x.id).concat(Lama.map(s => s.id)));
  const pills = '<div class="shp">' + [['tunggu', 'Tunggu hasil', C.length + Lama.length], ['jadual', 'Scheduled', Jd.length]].concat(BW.length ? [['bdw', 'Bobby Dental Works', BW.filter(x => x.st !== 'set').length]] : []).map(x => '<button class="' + (KT.lp === x[0] ? 'on' : '') + '" onclick="KT.lp=\'' + x[0] + '\';draw()">' + x[1] + ' ' + x[2] + '</button>').join('') + '</div>';
  const tag = (ok, t) => '<span class="shk' + (ok ? ' ok' : '') + '">' + (ok ? '✓ ' : '') + t + '</span>';
  const gmb = (id, kol) => PL.th && PL.th[id] ? '<img class="shim" src="' + PL.th[id] + '" alt="">' : '<span class="shi">' + (SH_J[kol] || ['♪'])[0] + '</span>';
  const skr = x => x.skrip ? '<details class="ktsk"><summary>📜 Baca skrip</summary><div>' + esc(x.skrip).replace(/\n/g, '<br>') + '</div></details>' : '';
  const rowC = x => { const nF = (PL.fl[x.id] || []).length, tt = x.kol === 'vid' && x.sub === 'tt', sl = tt ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => tambahHr(today, i)) : ktSlotKosong(x.kol);
    return '<div class="shr">' + gmb(x.id, x.kol) + '<div class="sht"><b>' + esc(x.tajuk) + '</b><div class="small">' + ktNama(x) + (x.pt ? ' · ' + esc(x.pt) : '') + '</div>' +
      '<div class="shks">' + tag(true, 'Idea') + tag(true, x.kol === 'vid' ? 'Skrip' : 'Prompt') + tag(nF > 0, 'Upload' + (nF ? ' (' + nF + ')' : '')) + tag(false, 'Schedule') + '</div>' + skr(x) + nkFail(x.id) +
      '<div class="sha"><button class="btn" onclick="' + (x.kol === 'vid' ? 'ktPromptEdit' : 'ktPrompt') + '(\'' + x.id + '\')">📋 Prompt</button><button class="btn' + (nF ? '' : ' gold') + '" onclick="lkUpload(\'' + x.id + '\')"' + (PL.naik === x.id ? ' disabled' : '') + '>' + (PL.naik === x.id ? 'Upload…' : '⬆ Upload hasil') + '</button>' +
      '<button class="btn dark" onclick="ktPilihJadual(\'' + x.id + '\')"' + (nF ? '' : ' disabled') + '>📅 Schedule</button></div>' +
      (KT.jad === x.id ? '<div class="ktj"><div class="small">' + (tt ? 'Pilih tarikh post TikTok:' : 'Pilih tarikh (slot ' + KT_N[x.kol] + ' yang masih kosong):') + '</div><div class="pills">' + (sl.length ? sl.map(d => '<button class="pill' + (d === x.slot ? ' on' : '') + '" onclick="ktJadual(\'' + x.id + '\',\'' + d + '\')">' + tkhP(d) + '</button>').join('') : '<span class="small">Tiada slot kosong 6 minggu ni.</span>') + '</div></div>' : '') +
      '<button class="lnk" onclick="ktBuang(\'' + x.id + '\')">Buang</button></div></div>'; };
  const rowL = s => { const k = kolS(s), nF = (PL.fl[s.id] || []).length;
    return '<div class="shr">' + gmb(s.id, k) + '<div class="sht"><b>' + esc(s.tajuk) + '</b><div class="small">' + KT_N[k] + '</div>' +
      '<div class="shks">' + tag(true, 'Idea') + tag(nF > 0, 'Upload' + (nF ? ' (' + nF + ')' : '')) + tag(false, 'Schedule') + '</div>' + nkFail(s.id) +
      '<div class="sha"><button class="btn" onclick="lkBuat(\'' + s.id + '\')">📋 Prompt</button><button class="btn' + (nF ? '' : ' gold') + '" onclick="lkUpload(\'' + s.id + '\')">⬆ Upload hasil</button><button class="btn dark" onclick="lkJadual(\'' + s.id + '\',true)"' + (nF ? '' : ' disabled') + '>📅 Schedule</button></div></div></div>'; };
  const rowJ = s => { const k = kolS(s), i = shInfo()[s.id] || {};
    return '<div class="shr"><div class="shg">' + gmb(s.id, k) + '<b class="shd">' + tkhP(s.tarikh).slice(4) + '</b></div><div class="sht"><b>' + esc(s.tajuk) + '</b><div class="small">' + KT_N[k] + (peringkat(s).k === 'dh' ? ' · <b style="color:#166534">dah naik</b>' : peringkat(s).k === 'mb' ? ' · <b style="color:#b45309">📤 belum di Metricool</b>' : ' · 🕒 tunggu naik') + '</div>' + skr(i) +
      '<div class="row" style="gap:6px;margin-top:4px">' + plPills(s) + '</div>' +
      '<button class="lnk" onclick="lkJadual(\'' + s.id + '\',false)">Batal schedule</button></div></div>'; };
  const X = KT.lp === 'bdw' ? bwSenarai(tag, gmb) : KT.lp === 'jadual' ? Jd.map(rowJ) : C.sort((a, b) => a.masa - b.masa).map(rowC).concat(Lama.sort((a, b) => a.tarikh.localeCompare(b.tarikh)).map(rowL));
  return plAmaran() + '<div class="small" style="margin:0 2px 8px">Hasil dari Claude di-upload di sini. Lepas upload, tekan 📅 Schedule dan pilih slot: content masuk Plan.</div>' + pills +
    '<div class="card shl">' + (X.length ? X.join('') : '<div class="small" style="padding:12px 0;text-align:center">Kosong</div>') + '</div>' + SH_CSS + KT_CSS;
};
const KT_CSS = '<style>.ktmod{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:90;display:flex;align-items:flex-end;justify-content:center}.ktmb{background:#fff;border-radius:16px 16px 0 0;padding:16px;width:100%;max-width:520px;display:flex;flex-direction:column;gap:8px;max-height:80vh;overflow:auto}.ktskr{background:#fffaf0;border:1px solid #fde68a;border-radius:10px;padding:10px;margin:6px 0;line-height:1.45;font-size:14px}.ktsub{display:flex;gap:6px;margin:2px 0 4px}.ktsub button{flex:1;border:1.5px solid #e5e5e5;background:#fff;border-radius:999px;padding:8px 0;font-weight:800;font-size:13px}.ktsub button.on{background:#111;color:#d4af37;border-color:#111}.ktc{display:flex;flex-direction:column;gap:6px;margin:6px 0}.ktcl{display:flex;gap:10px;align-items:flex-start;background:#fafafa;border:1px solid #e5e5e5;border-radius:10px;padding:10px;font-weight:600;line-height:1.3}.ktcl input{width:20px;height:20px;flex:none;margin-top:1px}.ktb{display:flex;flex-direction:column;gap:8px}.ktslot{background:#fffaf0;border:1.5px solid #fde68a;border-radius:10px;padding:8px 10px;font-size:13px}.ktj{background:#fffaf0;border-radius:10px;padding:8px;margin-top:6px}.ktj .pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px}.ktsk{margin:4px 0;font-size:13px}.ktsk summary{cursor:pointer;font-weight:800}.ktsk div{background:#f7f7f7;border-radius:8px;padding:8px;margin-top:4px;line-height:1.5}</style>';
// Peringatan atas Plan: slot kosong 2 minggu ni, skrip sedia shoot, hasil tunggu schedule
function ktIngat() {
  const today = B.today, had = tambahHr(isnin(today), 13);
  const kos = ['vid', 'kes', 'sim'].reduce((a, k) => a + ktSlotKosong(k).filter(d => d <= had).length, 0);
  const C = ktSemua(), sk = C.filter(x => x.kol === 'vid' && x.skrip).length, tg = C.filter(x => x.st !== 'idea').length;
  const b = (n, t, go, cls) => n ? '<button class="ktn ' + cls + '" onclick="tab(\'' + go + '\')"><b>' + n + '</b> ' + t + ' ›</button>' : '';
  const h = b(kos, 'slot kosong (minggu ni & depan)', 'buat', 'r') + b(sk, 'skrip video sedia shoot', 'hasil', 'a') + b(tg, 'content tunggu hasil / schedule', 'hasil', 'a');
  return h ? '<div class="ktng">' + h + '</div><style>.ktng{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}.ktn{border:0;border-radius:10px;padding:9px 12px;text-align:left;font:inherit;font-size:13.5px;cursor:pointer}.ktn.r{background:#fee2e2;color:#991b1b}.ktn.a{background:#fef3c7;color:#92400e}</style>' : '';
}
