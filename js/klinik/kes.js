// Klinik › Perbincangan kes (Dr + owner). Kes bernombor, boleh dicari: "rujuk kes #3".
const KS = {q: '', d: null};
KV.kes = async () => { const id = laluan()[1]; if (id) return ksBuka(await api('kesBuka', id)); ksSenarai(await api('kesSenarai', KS.q)); };
function ksSenarai(d) {
  KS.d = d; const kad = x => '<a class="kes" href="#kes/' + esc(x.id) + '"><div class="row"><b class="no">#' + x.no + '</b><span class="kt"><b>' + esc(x.t) + '</b><small>' + esc(x.j) + ' · ' + esc(x.n) + ' · ' + esc(bila(x.kemas.slice(0, 16))) + '</small></span>' + (x.baru ? '<span class="cs r klip">Baru</span>' : '') + '</div><div class="cps"><span class="cs ' + (x.st === 'Selesai' ? 'g' : 'y') + '">' + esc(x.st) + '</span>' + (x.f ? '<span class="cs">' + x.f + ' gambar</span>' : '') + (x.link ? '<span class="cs">Scan 3D</span>' : '') + '<span class="cs">' + x.k + ' komen</span></div></a>';
  page('<div class="view gj ld" style="max-width:820px">' + kKepala('Perbincangan kes', 'Post kes, minta pendapat Dr lain. Semua kes bernombor dan boleh dicari.', '<button class="btn gold at" id="ksB">+ Kes baru</button>') +
    '<form class="row" id="ksC"><input class="in" id="ksQ" type="search" placeholder="Cari: #3, crown, endo, nama Dr" value="' + esc(KS.q) + '" aria-label="Cari kes"><button class="btn kc">Cari</button></form>' + (d.list.length ? d.list.map(kad).join('') : '<div class="empty">' + (KS.q ? 'Tiada kes sepadan.' : 'Belum ada kes. Tekan + Kes baru.') + '</div>') +
    '<div class="small">Jangan tulis nama penuh, IC atau telefon pesakit. Guna nombor member Kumodent kalau perlu.</div></div>');
  $('ksC').onsubmit = e => { e.preventDefault(); KS.q = kNilai('ksQ'); KV.kes(); }; $('ksB').onclick = () => ksBaru(d);
}
function ksBaru(d) {
  delete KF.ksF; kKotak('<div class="row"><h2>Kes baru</h2>' + kX + '</div><label class="lb">Tajuk<input class="in" id="kT" maxlength="100" placeholder="Contoh: Crown 46, margin subgingiva"></label><div class="g2"><label class="lb">Jenis kes<select class="in" id="kJ">' + kPilih(d.jenis, '') + '</select></label><label class="lb">Bahagian / gigi<input class="in" id="kB" maxlength="40" placeholder="Contoh: 46, rahang bawah"></label></div>' +
    '<label class="lb">Cerita kes dan soalan<textarea class="in" id="kX" rows="6" maxlength="3000" placeholder="Sejarah ringkas, apa yang dah dibuat, apa yang nak ditanya"></textarea></label><label class="lb">Link scan (Shining 3D atau lain-lain)<input class="in" id="kL" inputmode="url" placeholder="https://"></label>' + kFailBtn('ksF', 'Tambah gambar / X-ray (sampai 6)', true) + '<button class="btn gold" id="kS">Post kes</button>', () => {
    kFailPasang('ksF', 6); $('kS').onclick = async () => { const r = await kBuat(null, 'kesSimpan', {tajuk: kNilai('kT'), jenis: kNilai('kJ'), bahagian: kNilai('kB'), teks: kNilai('kX'), link: kNilai('kL'), foto: KF.ksF || []}); if (r) { kTutup(); toast('Kes #' + r.no + ' dipost'); location.hash = '#kes/' + r.id; } };
  });
}
function ksBuka(k) {
  const gmb = []; for (let i = 0; i < k.f; i++) gmb.push('<button class="btn ghost kc" data-g="' + i + '">Gambar ' + (i + 1) + '</button>');
  page('<div class="view gj ld" style="max-width:820px"><a class="lnk2" href="#kes">‹ Semua kes</a>' + kKepala('#' + k.no + ' ' + esc(k.t), esc(k.j) + (k.b ? ' · ' + esc(k.b) : '') + ' · ' + esc(k.n) + ' · ' + esc(bila(k.w.slice(0, 16)))) +
    '<section class="card bt"><div class="cps"><span class="cs ' + (k.st === 'Selesai' ? 'g' : 'y') + '">' + esc(k.st) + '</span></div>' + (k.teks ? '<div class="ktx">' + kTeks(k.teks) + '</div>' : '') + (k.link ? '<a class="btn ghost" href="' + esc(k.link) + '" target="_blank" rel="noopener">Buka scan 3D</a>' : '') + (gmb.length ? '<div class="row" style="flex-wrap:wrap">' + gmb.join('') + '</div>' : '') +
    (k.boleh ? '<button class="lnk2" id="kSt">' + (k.st === 'Selesai' ? 'Buka semula perbincangan' : 'Tanda selesai') + '</button>' : '') + '</section><h2 class="h2">Komen (' + k.komen.length + ')</h2>' +
    (k.komen.length ? k.komen.map(c => '<div class="kmn' + (c.e === k.saya ? ' saya' : '') + '"><div class="row"><b>' + esc(c.n) + '</b><small>' + esc(bila(c.w.slice(0, 16))) + '</small>' + (c.e === k.saya || k.owner ? '<button class="lnk2 kl" data-pd="' + esc(c.id) + '">Padam</button>' : '') + '</div><div>' + kTeks(c.teks) + '</div>' + (c.f ? '<button class="lnk2" data-kg="' + esc(c.id) + '">Tengok gambar</button>' : '') + '</div>').join('') : '<div class="empty">Belum ada komen.</div>') +
    '<section class="card bt"><label class="lb">Komen anda<textarea class="in" id="kK" rows="3" maxlength="2000" placeholder="Pendapat, cadangan, soalan"></textarea></label>' + kFailBtn('kkF', 'Tambah gambar (pilihan)') + '<button class="btn gold" id="kKs">Hantar komen</button></section></div>');
  kPasang('[data-g]', b => kLihat('klinikFail', 'Kes', k.id, b.dataset.g)); kPasang('[data-kg]', b => kLihat('klinikFail', 'KesKomen', b.dataset.kg)); kPasang('[data-pd]', b => { if (confirm('Padam komen ni?')) kBuat(ksBuka, 'kesKomenPadam', b.dataset.pd); });
  if ($('kSt')) $('kSt').onclick = () => kBuat(ksBuka, 'kesStatus', k.id, k.st === 'Selesai' ? 'Terbuka' : 'Selesai'); kFailPasang('kkF');
  $('kKs').onclick = async () => { const f = (KF.kkF || [])[0]; if (await kBuat(ksBuka, 'kesKomen', k.id, kNilai('kK'), f)) { delete KF.kkF; toast('Komen dihantar'); } };
}
