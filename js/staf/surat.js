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
  const hx = decodeURIComponent(location.hash.split('/')[1] || ''); if (hx.indexOf('@') > 0) { SU.pil = 'Surat'; SU.f = {email: hx, jenis: SU.f.jenis || 'Surat am'}; SU.draf = null; }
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
/* ---- Surat ---- */
// Ruang auto (diisi sendiri dari data staf). Ruang lain dalam template jadi kotak isian.
const SU_AUTO = ['nama', 'namaPenuh', 'jawatan', 'bahagian', 'status', 'tarikhMula', 'tarikh', 'gaji', 'elaun', 'jumlahTetap', 'bulanProb', 'syarikat', 'klinik'];
const suLabel = k => { const s = k.replace(/([A-Z])/g, ' $1').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1).replace(/\bkp\b/, 'K/P'); };
const suMedan = j => { const T = (SU.d.t || {})[j] || ['', ''], M = []; ((T[0] + ' ' + T[1]).match(/\{(\w+)\}/g) || []).forEach(x => { const k = x.slice(1, -1); if (SU_AUTO.indexOf(k) < 0 && M.indexOf(k) < 0) M.push(k); }); return M; };
const suInput = (k, v) => { const lg = /^(butiran|tugasUtama|perkaraDiperbaiki|pertuduhan|sebab|sebabPenghargaan)$/.test(k);
  return '<label class="lb">' + esc(suLabel(k)) + (lg ? '<textarea class="in" data-md="' + k + '" rows="3">' + esc(v || '') + '</textarea>' : '<input class="in" data-md="' + k + '"' + (/^tarikh/.test(k) ? ' type="date"' : /^(gaji|elaun|jumlah)/.test(k) ? ' type="number" step="0.01" placeholder="RM"' : '') + ' value="' + esc(v || '') + '">') + '</label>'; };
function suSurat() {
  const d = SU.d, f = SU.f, dr = SU.draf, M = suMedan(f.jenis); f.medan = f.medan || {};
  const opt = (a, v) => a.map(x => '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('');
  const jen = (d.kump || ['Lain-lain']).map(k => { const L = d.jenis.filter(j => (d.g[j] || 'Lain-lain') === k); return L.length ? '<optgroup label="' + esc(k) + '">' + opt(L.map(j => [j, j]), f.jenis) + '</optgroup>' : ''; }).join('');
  return '<div class="card"><b>Surat baru</b><div class="srg"><label class="lb">Staf<select class="in" id="suE"><option value="">— pilih —</option>' + opt(d.staf.map(s => [s.e, s.n + (s.st ? ' (' + s.st + ')' : '')]), f.email) + '</select></label>' +
    '<label class="lb">Jenis surat<select class="in" id="suJ">' + jen + '</select></label></div>' +
    (M.length ? '<div class="small" style="margin:6px 0 2px">Isi maklumat untuk surat ni:</div><div class="srg">' + M.map(k => suInput(k, f.medan[k])).join('') + '</div>' : '') +
    '<div class="small" style="margin:4px 0">Diisi sendiri: nama penuh, jawatan, tarikh mula, gaji, elaun, status, tarikh hari ni.</div>' +
    '<button class="btn ghost" id="suI">Isi auto</button>' +
    (dr ? '<div class="srd"><div class="srg"><label class="lb">Nama penuh<input class="in" id="suNP" value="' + esc(dr.v.namaPenuh) + '"></label><label class="lb">Jawatan<input class="in" id="suJW" value="' + esc(dr.v.jawatan) + '"></label></div>' +
      '<label class="lb">Tajuk<input class="in" id="suT" value="' + esc(dr.tajuk) + '"></label><label class="lb">Isi surat (baris kosong = perenggan baru)<textarea class="in" id="suX" rows="14">' + esc(dr.isi) + '</textarea></label>' +
      (/\{\w+\}/.test(dr.tajuk + dr.isi) ? '<div class="small" style="color:#b42318">Ada ruang {…} belum diisi. Isi kotak di atas dan tekan Isi auto semula, atau taip terus dalam teks. (Gaji dari Setting gaji, tarikh mula dari Employee.)</div>' : '') +
      '<div class="rtb"><button class="btn ghost" id="suV">Pratonton</button><button class="btn gold" id="suK">Keluarkan surat</button></div><iframe id="suF" class="srf" title="Pratonton surat" hidden></iframe></div>' : '') +
    '<div class="small" style="margin-top:6px">Template ialah draf. Semak dengan HR sebelum guna sebenar. Ubah atau tambah template di pill Setting.</div></div>' +
    '<div class="card"><b>Surat dikeluarkan</b>' + (d.list.length ? '<ul class="akl">' + d.list.map(r => '<li><div class="rth"><span><b>' + esc(r.jenis) + '</b> · ' + esc(r.nama) + '</span><i class="ub ' + (r.status === 'Diakui' ? 'c' : r.akui ? 'a' : '') + '">' + (r.status === 'Diakui' ? 'Diakui ' + esc(String(r.masaAkui).slice(0, 10)) : r.akui ? 'Belum diakui' : 'Dikeluarkan') + '</i></div>' +
      '<div class="small">' + esc(r.id) + ' · ' + esc(r.masa) + ' · ' + esc(r.tajuk) + '</div><div class="rtb"><button class="btn ghost sm" data-sl="' + esc(r.id) + '">Lihat PDF</button><button class="btn ghost sm" data-sb="' + esc(r.id) + '">Buang</button></div></li>').join('') + '</ul>' : '<div class="muted">Belum ada surat.</div>') + '</div>';
}
function suBaca() { const f = SU.f; f.email = $('suE').value; f.jenis = $('suJ').value; f.medan = f.medan || {}; document.querySelectorAll('[data-md]').forEach(x => { f.medan[x.dataset.md] = x.value; });
  if (SU.draf && $('suT')) { SU.draf.tajuk = $('suT').value; SU.draf.isi = $('suX').value; SU.draf.v.namaPenuh = $('suNP').value; SU.draf.v.jawatan = $('suJW').value; } }
const suO = () => ({email: SU.f.email, jenis: SU.f.jenis, tajuk: $('suT').value, isi: $('suX').value, namaPenuh: $('suNP').value, jawatan: $('suJW').value});
function suSuratOn() {
  $('suE').onchange = $('suJ').onchange = () => { suBaca(); SU.draf = null; suDraw(); };
  $('suI').onclick = () => suBusy(async () => { suBaca(); if (!SU.f.email) return toast('Pilih staf dulu', true); SU.draf = await psApi('pusat', 'suratDraf', [{email: SU.f.email, jenis: SU.f.jenis, medan: SU.f.medan}]); suDraw(); });
  if ($('suV')) $('suV').onclick = () => suBusy(async () => { const h = await psApi('pusat', 'suratPratonton', [suO()]); const f = $('suF'); f.hidden = false; f.srcdoc = h; });
  if ($('suK')) $('suK').onclick = () => { if (!confirm('Keluarkan surat ni kepada ' + $('suE').selectedOptions[0].text + '? Staf dapat Updates.')) return; suBusy(async () => { SU.d = await psApi('pusat', 'suratKeluar', [suO()]); SU.draf = null; SU.f = {email: '', jenis: 'Surat am'}; toast('Surat dikeluarkan'); suDraw(); }); };
  document.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => suBusy(async () => suPdf(await psApi('pusat', 'suratLihat', [b.dataset.sl]))));
  document.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { if (!confirm('Buang surat ni? PDF dalam Drive pun dibuang.')) return; suBusy(async () => { SU.d = await psApi('pusat', 'suratBuang', [b.dataset.sb]); suDraw(); }); });
}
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
  return '<div class="card"><b>Kepala surat</b><div class="srg">' + i('klinik', 'Nama klinik (baris atas)') + i('syarikat', 'Nama syarikat') + '</div><div class="srg">' + i('daftar', 'No. pendaftaran') + i('tel', 'Telefon') + '</div>' +
    '<label class="lb">Alamat<textarea class="in" id="sk_alamat" rows="2">' + esc(K.alamat || '') + '</textarea></label><div class="srg">' + i('emel', 'Emel') + i('penandatangan', 'Penandatangan') + '</div>' + i('jawatanTT', 'Jawatan penandatangan') +
    '<div class="small" style="margin:6px 0">Logo / letterhead (JPG / PNG, keluar di atas surat): <b>' + (s.ada ? 'ada' : 'belum') + '</b></div><input type="file" id="skL" accept="image/png,image/jpeg" hidden><div id="skLb"></div>' +
    '<div class="rtb"><button class="btn ghost sm" onclick="$(\'skL\').click()">Pilih logo / letterhead</button>' + (s.ada ? '<button class="btn ghost sm" id="skLx">Buang logo</button>' : '') + '</div>' +
    '<button class="btn gold" id="skK" style="width:100%;margin-top:8px">Simpan kepala surat</button></div>' +
    '<div class="card"><b>Template surat</b><div class="small" style="margin:2px 0 6px">Ruang auto: {namaPenuh} {jawatan} {tarikhMula} {gaji} {elaun} {jumlahTetap} {status} {tarikh} {syarikat} {klinik}.<br>Ruang lain yang bang taip, contoh {tarikhCuti}, jadi kotak isian bila buat surat. Nama mula "tarikh" = kotak tarikh, "gaji" / "elaun" = RM.</div>' +
    s.kump.map(k => { const L = s.jenis.filter(j => (s.g[j] || 'Lain-lain') === k); return L.length ? '<div class="small" style="margin:10px 0 4px;font-weight:700">' + esc(k) + '</div>' + L.map(j => { const n = s.jenis.indexOf(j);
      return '<details class="udd"><summary>' + esc(j) + (s.c[j] ? ' <i class="ub">sendiri</i>' : '') + '</summary><label class="lb">Tajuk<input class="in" id="st_t' + n + '" value="' + esc(s.t[j][0]) + '"></label><label class="lb">Isi<textarea class="in" id="st_i' + n + '" rows="9">' + esc(s.t[j][1]) + '</textarea></label>' +
        '<div class="rtb"><button class="btn gold sm" data-ts="' + n + '">Simpan</button>' + (s.c[j] ? '<button class="btn ghost sm" data-tb="' + esc(j) + '">Buang template</button>' : '<button class="btn ghost sm" data-ta="' + esc(j) + '">Kembali ke asal</button>') + '</div></details>'; }).join('') : ''; }).join('') +
    '<details class="udd" style="margin-top:10px"><summary><b>+ Template baru</b></summary><label class="lb">Nama template<input class="in" id="tbN" placeholder="Contoh: Kelulusan cuti tanpa gaji"></label><label class="lb">Tajuk surat<input class="in" id="tbT" placeholder="KELULUSAN CUTI TANPA GAJI"></label>' +
    '<label class="lb">Isi<textarea class="in" id="tbI" rows="7" placeholder="Cuti tanpa gaji dari {tarikhMulaCuti} hingga {tarikhTamatCuti} diluluskan."></textarea></label><button class="btn gold sm" id="tbS">Tambah template</button></details></div>';
}
function suSetOn() {
  const S = SU.set, sim = (o, msg) => suBusy(async () => { SU.set = await psApi('pusat', 'suratSetSimpan', [o]); toast(msg); suDraw(); });
  suLogo = ''; pickPhoto('skL', 'skLb', u => { suLogo = u; });
  if ($('skLx')) $('skLx').onclick = () => sim({buangLogo: true}, 'Logo dibuang');
  $('skK').onclick = () => { const kepala = {}; ['klinik', 'syarikat', 'daftar', 'alamat', 'tel', 'emel', 'penandatangan', 'jawatanTT'].forEach(k => { kepala[k] = $('sk_' + k).value; }); sim({kepala, logo: suLogo}, 'Kepala surat disimpan'); };
  document.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => { const n = Number(b.dataset.ts), j = S.jenis[n], t = {}; t[j] = [$('st_t' + n).value, $('st_i' + n).value]; sim({t}, 'Template disimpan'); });
  document.querySelectorAll('[data-ta]').forEach(b => b.onclick = () => { if (confirm('Kembalikan template ni ke teks asal?')) sim({asal: b.dataset.ta}, 'Template dikembalikan'); });
  document.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { if (confirm('Buang template ni?')) sim({buang: b.dataset.tb}, 'Template dibuang'); });
  $('tbS').onclick = () => sim({baru: {nama: $('tbN').value, tajuk: $('tbT').value, isi: $('tbI').value}}, 'Template ditambah');
}
