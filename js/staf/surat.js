// PROSmile: Surat & T&C (V36) · owner, laptop. Pills: Surat / T&C / Probation / Setting.
// Surat: pilih staf + jenis → Isi auto → ubah teks → Pratonton → Keluarkan (PDF). Staf terima / faham dalam "Surat saya".
// T&C: ubah teks → Terbit versi baru. Semua staf mesti tekan Terima di Utama. Senarai siapa dah terima.
// Probation: % purata setiap bulan, markah dan komen setiap penilai, Sahkan jawatan → terus ke draf surat Pengesahan jawatan.
// Setting: kepala surat (nama syarikat, alamat, tel, logo / letterhead, penandatangan) + teks template setiap jenis.
// Data: Pusat 41_Surat.gs, 42_Probation.gs.
let SU = {pil: 'Surat', d: null, draf: null, tnc: null, prob: null, set: null, f: {email: '', jenis: 'Surat am'}};
const suPdf = u => { const bin = atob(u.split(',')[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); window.open(URL.createObjectURL(new Blob([a], {type: 'application/pdf'})), '_blank'); };
const suBusy = async fn => { $('busy').classList.add('on'); try { return await fn(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
V.surat = {tab: 'surat', async render() {
  if (PS.win() !== 'owner') return page(bar('Surat & T&C') + '<div class="view"><div class="card">Owner sahaja.</div></div>');
  page(bar('Surat & T&C', 'Surat staf, terma & syarat, probation') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  await suMuat();
}};
async function suMuat() {
  try {
    if (SU.pil === 'Surat') SU.d = await psApi('pusat', 'suratSenarai', []);
    if (SU.pil === 'T&C') SU.tnc = await psApi('pusat', 'tncOwner', []);
    if (SU.pil === 'Probation') SU.prob = await psApi('pusat', 'probOwner', []);
    if (SU.pil === 'Setting') SU.set = await psApi('pusat', 'suratSet', []);
    suDraw();
  } catch (e) { page(bar('Surat & T&C') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
}
function suDraw() {
  const pills = '<div class="pills">' + ['Surat', 'T&C', 'Probation', 'Setting'].map(p => '<button class="pill' + (p === SU.pil ? ' on' : '') + '" data-sp="' + p + '">' + p + '</button>').join('') + '</div>';
  const isi = SU.pil === 'Surat' ? suSurat() : SU.pil === 'T&C' ? suTnc() : SU.pil === 'Probation' ? suProb() : suSet();
  page(bar('Surat & T&C', 'Surat staf, terma & syarat, probation') + '<div class="view sux">' + pills + isi + '</div>');
  document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { SU.pil = b.dataset.sp; suMuat(); });
  ({Surat: suSuratOn, 'T&C': suTncOn, Probation: suProbOn, Setting: suSetOn})[SU.pil]();
}
/* ---- Surat ---- */
const SU_PERKARA = {'Amaran pertama': 1, 'Amaran terakhir': 1, 'Tunjuk sebab': 1, 'Surat am': 1};
function suSurat() {
  const d = SU.d, f = SU.f, dr = SU.draf, o = (a, v) => a.map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('');
  return '<div class="card"><b>Surat baru</b><div class="srg"><label class="lb">Staf<select class="in" id="suE"><option value="">— pilih —</option>' + o(d.staf.map(s => [s.e, s.n + (s.st ? ' (' + s.st + ')' : '')]), f.email) + '</select></label>' +
    '<label class="lb">Jenis<select class="in" id="suJ">' + o(d.jenis.map(j => [j, j]), f.jenis) + '</select></label></div>' +
    (SU_PERKARA[f.jenis] ? '<div class="srg"><label class="lb">Perkara<input class="in" id="suP" value="' + esc(f.perkara || '') + '" placeholder="Contoh: Lewat datang berulang"></label>' + (f.jenis === 'Tunjuk sebab' ? '<label class="lb">Jawab sebelum<input class="in" type="date" id="suA" value="' + esc(f.akhir || '') + '"></label>' : '') + '</div>' +
      '<label class="lb">Butiran<textarea class="in" id="suB" rows="3" placeholder="Apa yang berlaku, tarikh, kekerapan">' + esc(f.butiran || '') + '</textarea></label>' : '') +
    '<button class="btn ghost" id="suI">Isi auto</button>' +
    (dr ? '<div class="srd"><div class="srg"><label class="lb">Nama penuh<input class="in" id="suNP" value="' + esc(dr.v.namaPenuh) + '"></label><label class="lb">Jawatan<input class="in" id="suJW" value="' + esc(dr.v.jawatan) + '"></label></div>' +
      '<label class="lb">Tajuk<input class="in" id="suT" value="' + esc(dr.tajuk) + '"></label><label class="lb">Isi surat (baris kosong = perenggan baru)<textarea class="in" id="suX" rows="12">' + esc(dr.isi) + '</textarea></label>' +
      (/\{\w+\}/.test(dr.tajuk + dr.isi) ? '<div class="small" style="color:#b42318">Ada ruang {…} belum diisi. Isi sendiri dalam teks, atau lengkapkan maklumat staf (gaji di Setting gaji, tarikh mula di Employee).</div>' : '') +
      '<div class="rtb"><button class="btn ghost" id="suV">Pratonton</button><button class="btn gold" id="suK">Keluarkan surat</button></div><iframe id="suF" class="srf" title="Pratonton surat" hidden></iframe></div>' : '') +
    '<div class="small" style="margin-top:6px">Teks template ialah draf. Semak dengan HR sebelum guna sebenar. Ubah template di pill Setting.</div></div>' +
    '<div class="card"><b>Surat dikeluarkan</b>' + (d.list.length ? '<ul class="akl">' + d.list.map(r => '<li><div class="rth"><span><b>' + esc(r.jenis) + '</b> · ' + esc(r.nama) + '</span><i class="ub ' + (r.status === 'Diakui' ? 'c' : r.akui ? 'a' : '') + '">' + (r.status === 'Diakui' ? 'Diakui ' + esc(String(r.masaAkui).slice(0, 10)) : r.akui ? 'Belum diakui' : 'Dikeluarkan') + '</i></div>' +
      '<div class="small">' + esc(r.id) + ' · ' + esc(r.masa) + ' · ' + esc(r.tajuk) + '</div><div class="rtb"><button class="btn ghost sm" data-sl="' + esc(r.id) + '">Lihat PDF</button><button class="btn ghost sm" data-sb="' + esc(r.id) + '">Buang</button></div></li>').join('') + '</ul>' : '<div class="muted">Belum ada surat.</div>') + '</div>';
}
function suBaca() { const f = SU.f; f.email = $('suE').value; f.jenis = $('suJ').value; if ($('suP')) f.perkara = $('suP').value; if ($('suB')) f.butiran = $('suB').value; if ($('suA')) f.akhir = $('suA').value; if (SU.draf && $('suT')) { SU.draf.tajuk = $('suT').value; SU.draf.isi = $('suX').value; SU.draf.v.namaPenuh = $('suNP').value; SU.draf.v.jawatan = $('suJW').value; } }
const suO = () => ({email: SU.f.email, jenis: SU.f.jenis, tajuk: $('suT').value, isi: $('suX').value, namaPenuh: $('suNP').value, jawatan: $('suJW').value});
function suSuratOn() {
  $('suE').onchange = $('suJ').onchange = () => { suBaca(); SU.draf = null; suDraw(); };
  $('suI').onclick = () => suBusy(async () => { suBaca(); if (!SU.f.email) return toast('Pilih staf dulu', true); SU.draf = await psApi('pusat', 'suratDraf', [{email: SU.f.email, jenis: SU.f.jenis, perkara: SU.f.perkara, butiran: SU.f.butiran, tarikhAkhir: SU.f.akhir}]); suDraw(); });
  if ($('suV')) $('suV').onclick = () => suBusy(async () => { const h = await psApi('pusat', 'suratPratonton', [suO()]); const f = $('suF'); f.hidden = false; f.srcdoc = h; });
  if ($('suK')) $('suK').onclick = () => { if (!confirm('Keluarkan surat ni kepada ' + $('suE').selectedOptions[0].text + '? Staf dapat Updates.')) return; suBusy(async () => { SU.d = await psApi('pusat', 'suratKeluar', [suO()]); SU.draf = null; SU.f = {email: '', jenis: 'Surat am'}; toast('Surat dikeluarkan'); suDraw(); }); };
  document.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => suBusy(async () => suPdf(await psApi('pusat', 'suratLihat', [b.dataset.sl]))));
  document.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { if (!confirm('Buang surat ni? PDF dalam Drive pun dibuang.')) return; suBusy(async () => { SU.d = await psApi('pusat', 'suratBuang', [b.dataset.sb]); suDraw(); }); });
}
/* ---- T&C ---- */
function suTnc() {
  const t = SU.tnc, ok = t.staf.filter(s => s.ok).length;
  return '<div class="card"><b>Terma & Syarat</b><div class="small" style="margin:2px 0 6px">' + (t.versi ? 'Versi ' + t.versi + ' · diterbit ' + esc(t.tarikh) : 'Belum diterbit. Teks di bawah ialah draf awal — semak dengan HR, ubah, kemudian terbit.') + '</div>' +
    '<textarea class="in" id="tcX" rows="18">' + esc(t.teks) + '</textarea><button class="btn gold" id="tcS" style="width:100%">Terbit versi ' + (t.versi + 1) + '</button>' +
    '<div class="small" style="margin-top:6px">Setiap terbit = versi baru. Semua staf (bukan Dr) dapat Updates dan mesti tekan Terima semula di Utama.</div></div>' +
    (t.versi ? '<div class="card"><div class="rth"><b>Status staf</b><i class="ub ' + (ok === t.staf.length ? 'c' : 'a') + '">' + ok + '/' + t.staf.length + ' terima</i></div><ul class="aso">' + t.staf.map(s => '<li><span>' + esc(s.n) + '</span>' + (s.ok ? '<i class="ub c">Terima ' + esc(s.w.slice(0, 10)) + '</i>' : '<i class="ub">Belum</i>') + '</li>').join('') + '</ul></div>' : '');
}
function suTncOn() { $('tcS').onclick = () => { if (!confirm('Terbit T&C versi baru? Semua staf perlu terima semula.')) return; suBusy(async () => { SU.tnc = await psApi('pusat', 'tncSimpan', [$('tcX').value]); toast('T&C diterbit'); suDraw(); }); }; }
/* ---- Probation ---- */
function suProb() {
  const P = SU.prob; if (!P.list.length) return '<div class="card muted">Tiada staf Probation. Status staf ditetapkan di Employee.</div>';
  return P.list.map(o => '<div class="card"><div class="rth"><b>' + esc(o.n) + '</b>' + (o.semua == null ? '<i class="ub">Belum dinilai</i>' : '<i class="ub ' + (o.cadang ? 'c' : 'a') + '">' + o.semua + '% · ' + (o.cadang ? 'dicadang sahkan' : 'bawah ' + P.lulus + '%') + '</i>') + '</div>' +
    '<div class="small">Mula ' + esc(o.mula || '–') + ' · tamat probation ' + esc(o.tamat || '– (isi Tarikh mula di sheet Staf HR)') + '</div>' +
    o.bulan.map(b => '<details class="udd"><summary>' + esc(b.b) + ' · purata ' + b.p + '% · ' + b.d.length + ' penilai</summary><ul class="aso">' + b.d.map(x => '<li><span><b>' + esc(x.n) + '</b> ' + x.p + '%<br><small>' + x.k.map((k, i) => esc(k) + ' ' + (x.m[i] || '-')).join(' · ') + (x.komen ? '<br>“' + esc(x.komen) + '”' : '') + '</small></span></li>').join('') + '</ul></details>').join('') +
    '<button class="btn gold" data-pk="' + esc(o.e) + '" style="width:100%;margin-top:8px">Sahkan jawatan</button></div>').join('') +
    '<div class="small">Penilai nampak nama staf probation. Staf probation nampak % sahaja, bukan siapa menilai. Kriteria dan had % di Setting → Operation.</div>';
}
function suProbOn() {
  document.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const e = b.dataset.pk; if (!confirm('Sahkan jawatan staf ni? Status jadi Tetap.')) return;
    suBusy(async () => { await psApi('pusat', 'probSahkan', [e]); toast('Disahkan. Sekarang keluarkan surat pengesahan.'); SU.pil = 'Surat'; SU.f = {email: e, jenis: 'Pengesahan jawatan'}; SU.d = await psApi('pusat', 'suratSenarai', []); SU.draf = await psApi('pusat', 'suratDraf', [{email: e, jenis: 'Pengesahan jawatan'}]); suDraw(); }); });
}
/* ---- Setting ---- */
let suLogo = '';
function suSet() {
  const s = SU.set, K = s.kepala, i = (k, n) => '<label class="lb">' + n + '<input class="in" id="sk_' + k + '" value="' + esc(K[k] || '') + '"></label>';
  return '<div class="card"><b>Kepala surat</b><div class="srg">' + i('syarikat', 'Nama syarikat') + i('daftar', 'No. pendaftaran (pilihan)') + '</div><label class="lb">Alamat<textarea class="in" id="sk_alamat" rows="2">' + esc(K.alamat || '') + '</textarea></label>' +
    '<div class="srg">' + i('tel', 'Telefon') + i('emel', 'Emel') + '</div><div class="srg">' + i('penandatangan', 'Penandatangan') + i('jawatanTT', 'Jawatan penandatangan') + '</div>' +
    '<div class="small" style="margin:6px 0">Logo / letterhead (JPG / PNG, keluar di atas surat): ' + (s.ada ? 'ada' : 'belum') + '</div><input type="file" id="skL" accept="image/png,image/jpeg" hidden><div id="skLb"></div>' +
    '<div class="rtb"><button class="btn ghost sm" onclick="$(\'skL\').click()">Pilih logo</button>' + (s.ada ? '<button class="btn ghost sm" id="skLx">Buang logo</button>' : '') + '</div></div>' +
    '<div class="card"><b>Template surat</b><div class="small" style="margin:2px 0 6px">Ruang auto: {nama} {namaPenuh} {jawatan} {bahagian} {tarikhMula} {tarikh} {gaji} {elaun} {bulanProb} {perkara} {butiran} {tarikhAkhir}</div>' +
    s.jenis.map((j, n) => '<details class="udd"' + (n ? '' : ' open') + '><summary>' + esc(j) + '</summary><label class="lb">Tajuk<input class="in" id="st_t' + n + '" value="' + esc(s.t[j][0]) + '"></label><label class="lb">Isi<textarea class="in" id="st_i' + n + '" rows="8">' + esc(s.t[j][1]) + '</textarea></label></details>').join('') +
    '<button class="btn gold" id="skS" style="width:100%;margin-top:8px">Simpan setting surat</button></div>';
}
function suSetOn() {
  suLogo = ''; pickPhoto('skL', 'skLb', u => { suLogo = u; });
  if ($('skLx')) $('skLx').onclick = () => suBusy(async () => { SU.set = await psApi('pusat', 'suratSetSimpan', [{buangLogo: true}]); suDraw(); });
  $('skS').onclick = () => suBusy(async () => {
    const kepala = {}; ['syarikat', 'daftar', 'alamat', 'tel', 'emel', 'penandatangan', 'jawatanTT'].forEach(k => { kepala[k] = $('sk_' + k).value; });
    const t = {}; SU.set.jenis.forEach((j, n) => { t[j] = [$('st_t' + n).value, $('st_i' + n).value]; });
    SU.set = await psApi('pusat', 'suratSetSimpan', [{kepala, t, logo: suLogo}]); toast('Setting surat disimpan'); suDraw();
  });
}
