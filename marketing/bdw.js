// PROSmile Marketing · bdw.js (V175) · Satu clinical case, dua post: PROSmile (pesakit) + Bobby Dental Works (dentist)
// Post BDW disimpan sebagai entri 'b:…' dalam kunci 'Shoot'. Tak masuk Plan (grid IG PROSmile): tarikh dicatat di sini dan di-set di Metricool brand BDW.
const BW_REPO = 'https://github.com/prosmilekuantan/staff (folder bdw)';
const bwSemua = () => { const I = shInfo(); return Object.keys(I).filter(k => k.indexOf('b:') === 0).map(k => Object.assign({id: k}, I[k])); };
const bwOn = c => c.kol === 'kes' && c.bdw !== 0;
function bwTeks(c, sahaja) {
  return [sahaja ? 'POST BOBBY DENTAL WORKS' : 'SET 2: BOBBY DENTAL WORKS (selain set PROSmile di atas)', 'IG @bobbydentalworks. Audience: dentist, bukan pesakit. Kes: ' + c.tajuk,
    '1. Clone ' + BW_REPO + ', baca bdw/README.md dan ikut betul-betul: susunan slide, side view, kajian, caption. Guna bina.py, jangan reka design lain.',
    '2. Guna gambar kes yang saya lampirkan. Tanya saya bahan, shade dan langkah yang tak jelas. Jangan reka.',
    '3. Side view: crop bawah mata, melainkan saya sahkan pesakit izinkan muka.',
    '4. Slide Evidence: cari satu kajian yang berkaitan, semak nombor dari sumber asal, beri link untuk saya semak.',
    '5. Caption dalam English santai, dentist kepada dentist. Akhiri dengan satu soalan.',
    sahaja ? 'Bagi semua slide BDW sebagai JPG.' : 'Hantar dua set berasingan: nama fail PROSmile 01, 02… dan BDW 01, 02… Dua caption berasingan.'].join('\n');
}
async function bwTukar(id, on) { await ktSet(id, {bdw: on ? 1 : 0}); draw(); }
/** Dipanggil bila prompt clinical case disalin: wujudkan satu post BDW (sekali sahaja). Nama pesakit tak disalin ke sini. */
async function bwCipta(c) { const id = 'b:' + c.id.slice(2); if (bwOn(c) && !shInfo()[id]) await ktSet(id, {tajuk: c.tajuk, st: 'buat', masa: Date.now()}); }
async function bwPrompt(id) { const c = ktGet(id); if (c) await lkSalin(bwTeks(c, 1), 'Prompt BDW disalin · paste dalam Claude bersama gambar kes'); }
async function bwSet(id) {
  const t = ($('bw_' + id.slice(2)) || {}).value || ''; if (!/^20\d\d-\d\d-\d\d$/.test(t)) return toast('Pilih tarikh post dulu', true);
  const I = shInfo(), had = Date.now() - 60 * 864e5; Object.keys(I).forEach(k => { if (k.indexOf('b:') === 0 && I[k].st === 'set' && I[k].masa < had) delete I[k]; });   // rekod lama dibuang sendiri, fail kekal dalam Drive
  await ktSet(id, {st: 'set', tarikh: t}); draw(); toast('Direkod · BDW naik ' + tkhP(t));
}
async function bwBatal(id) { await ktSet(id, {st: 'buat'}); draw(); }
function bwSenarai(tag, gmb) {
  const L = bwSemua().sort((a, b) => (a.st === 'set') - (b.st === 'set') || b.masa - a.masa); lkMuatBanyak(L.map(x => x.id));
  return L.map(x => { const n = (PL.fl[x.id] || []).length, set = x.st === 'set', k = x.id.slice(2);
    return '<div class="shr">' + gmb(x.id, 'kes') + '<div class="sht"><b>' + esc(x.tajuk) + '</b><div class="small">Bobby Dental Works' + (set ? ' · <b style="color:#166534">naik ' + tkhP(x.tarikh) + '</b>' : '') + '</div><div class="shks">' + tag(n > 0, 'Upload' + (n ? ' (' + n + ')' : '')) + tag(set, 'Metricool') + '</div>' + nkFail(x.id) +
      (set ? '<button class="lnk" onclick="bwBatal(\'' + x.id + '\')">Tukar tarikh</button>' : '<div class="sha"><button class="btn" onclick="bwPrompt(\'' + x.id + '\')">📋 Prompt</button><button class="btn' + (n ? '' : ' gold') + '" onclick="lkUpload(\'' + x.id + '\')"' + (PL.naik === x.id ? ' disabled' : '') + '>⬆ Upload hasil</button></div>' +
        (n ? '<div class="ktj"><div class="small">Set dalam Metricool (brand Bobby Dental Works), kemudian catat tarikh di sini.</div><div class="row" style="gap:6px;margin-top:6px"><input class="in" type="date" id="bw_' + k + '" aria-label="Tarikh post BDW" min="' + B.today + '" value="' + esc(x.tarikh || '') + '" style="margin:0;flex:1"><button class="btn dark" style="width:auto;margin:0" onclick="bwSet(\'' + x.id + '\')">✓ Dah set</button></div></div>' : '')) +
      '<button class="lnk" onclick="ktBuang(\'' + x.id + '\')">Buang</button></div></div>'; });
}
