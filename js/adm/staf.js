// Admin › Staf & Dr (profil diisi Ruby, timeline, jana surat, APC Dr) dan Arkib surat (log semua surat: siapa jana, bila, diakui atau belum).
const AF = {z: null, e: '', jana: null, sr: null};
AV2.staf = async function () { AF.z = await api('admStaf'); const p = laluan()[1]; if (p) AF.e = p; if (!AF.e && AF.z.staf.length) AF.e = AF.z.staf[0].e; afLukis(); };
const AF_TL = ['Offer letter', 'Probation', 'Permanent', 'Kenaikan gaji', 'Tamat'];
function afLukis() {
  const S = AF.z.staf, x = S.find(s => s.e === AF.e) || S[0]; if (!x) return page('<div class="view ad">' + admKp('Staf & Dr') + '<div class="card muted">Tiada staf.</div></div>');
  const dr = x.jenis === 'dr', cur = x.status === 'Probation' ? 1 : x.status === 'Permanent' ? 2 : 2, SR = AF.z.surat.filter(s => s.email === x.e);
  const info = [['Jawatan', x.jawatan || x.bhg || '—'], ['Mula kerja', x.mula ? admTk(x.mula) : '—'], ['Tarikh lahir', x.lahir ? admTk(x.lahir) : '—'], ['Status', x.status || '—'], ['Telefon', x.tel || '—']];
  const apc = dr ? (AF.z.apc.find(a => a.email === x.e) || {}).apc : null;
  const tl = AF_TL.map((n, i) => '<span class="aft ' + (i < cur ? 'lps' : i === cur ? 'kin' : '') + '">' + n + '<small>' + (i === 1 && x.mula ? admTk(x.mula).replace(/ \d{4}$/, '') + ' – ' + (x.tamatProb ? admTk(x.tamatProb) : '') : i === 0 && x.mula ? admTk(x.mula) : '') + '</small></span>').join('<b class="muted">›</b>');
  const kerja = x.status === 'Probation' ? '<div class="small">Probation' + (x.tamatProb ? ' tamat ' + esc(admTk(x.tamatProb)) : '') + '. Bila sedia, sahkan jawatan dan jana surat offer permanent.</div><div class="row" style="gap:6px"><button class="btn sm gold" data-sah>Next › Sahkan jawatan</button><button class="btn sm ghost" data-jana="permanent">Jana surat offer permanent</button></div>'
    : '<div class="small">Pilih surat untuk dijana (contoh kenaikan gaji, amaran, terima letak jawatan).</div><div class="row" style="gap:6px"><button class="btn sm gold" data-jana="">Jana surat</button></div>';
  page('<div class="view ad">' + admKp('Staf & Dr', 'Profil, timeline dan surat. Semua butiran diisi oleh Ruby di sini; staf tengok di phone (Saya › Profil).') + '<div class="afg">' +
    '<section class="card afl">' + S.map(s => '<button class="afs' + (s.e === x.e ? ' on' : '') + '" data-e="' + esc(s.e) + '"><span class="ava">' + esc(s.n.replace(/^Dr /, '')[0]) + '</span><span style="flex:1"><b>' + esc(s.n) + '</b><small>' + esc(s.jawatan || s.bhg) + '</small></span><span class="chip ' + (s.status === 'Probation' ? '' : s.status === 'Permanent' ? 'ok' : 'dark') + '">' + esc(s.status) + '</span></button>').join('') + '</section>' +
    '<div class="afd"><section class="card"><div class="row" style="gap:14px"><span class="ava big">' + esc(x.n.replace(/^Dr /, '')[0]) + '</span><div style="flex:1"><h2 style="margin:0">' + esc(x.n) + '</h2><div class="afi">' + info.map(i => '<span><small>' + i[0] + '</small><b>' + esc(i[1]) + '</b></span>').join('') + '</div></div><button class="btn sm ghost" data-ed>✎ Edit profil</button></div>' +
      (AF.ed ? '<div class="afed"><label>Tarikh lahir<input class="in" type="date" id="afL" value="' + esc(x.lahir) + '"></label><label>Jawatan<input class="in" id="afJ" value="' + esc(x.jawatan) + '" placeholder="' + esc(x.bhg) + '"></label><label>Telefon<input class="in" id="afT" value="' + esc(x.tel) + '"></label><button class="btn sm" data-sv>Simpan</button></div><div class="small">Status dan tarikh mula kerja ikut rekod Employee (owner).</div>' : '') + '</section>' +
      (dr ? '<section class="card"><h3>APC & lesen</h3>' + (apc ? '<div class="adr"><span><b>' + esc(apc.nama || 'APC') + '</b><br><small class="muted">Tamat ' + esc(admTk(apc.tamat)) + '</small></span><span class="chip ' + (apc.tamat < admKini() ? 'red' : 'ok') + '">' + (apc.tamat < admKini() ? 'Tamat' : 'Sah') + '</span></div>' : '<div class="muted">Belum ada APC.</div>') +
        '<div class="row" style="gap:6px;margin-top:8px">Upload APC baru: <input type="file" id="afF" accept="image/*,application/pdf"> Tamat <input class="in" type="date" id="afTm" style="width:160px"><button class="btn sm" data-apc>Upload</button></div><div class="small">Ruby minta APC dari Dr dan upload di sini.</div></section>'
      : '<section class="card"><h3>Timeline</h3><div class="aftl">' + tl + '</div>' + kerja + (AF.jana ? afJana(x) : '') + '</section>') +
      '<section class="card"><h3>Surat ' + esc(x.n) + '</h3>' + (SR.length ? SR.map(s => '<div class="adr"><span><b>' + esc(s.tajuk || s.jenis) + '</b><br><small class="muted">' + esc(s.jenis) + ' · ' + esc(bila(s.masa)) + (s.oleh ? ' · oleh ' + esc(s.oleh) : '') + '</small></span><span class="row" style="gap:6px"><span class="chip ' + (s.masaAkui ? 'ok' : '') + '">' + (s.masaAkui ? 'Diakui' : s.akui ? 'Belum akui' : 'Dikeluarkan') + '</span><button class="btn sm ghost" data-pdf="' + esc(s.id) + '">PDF</button></span></div>').join('') : '<div class="muted">Belum ada surat.</div>') + '</section></div></div></div>');
  admOn('[data-e]', b => { AF.e = b.dataset.e; AF.ed = false; AF.jana = null; afLukis(); });
  admOn('[data-ed]', () => { AF.ed = !AF.ed; afLukis(); });
  admOn('[data-sv]', async () => { AF.z = await api('admProfilSimpan', {email: x.e, lahir: $('afL').value, jawatan: $('afJ').value, tel: $('afT').value}); AF.ed = false; afLukis(); toast('Profil disimpan'); });
  admOn('[data-sah]', async () => { if (!confirm('Sahkan jawatan ' + x.n + ' (Probation → Permanent)?')) return; AF.z = await api('admSahkan', x.e); afLukis(); toast('Jawatan disahkan. Seterusnya: jana surat offer permanent.'); });
  admOn('[data-jana]', async b => { if (!AF.sr) AF.sr = await api('suratSenarai'); const J = AF.sr.jenis || [], w = b.dataset.jana === 'permanent' ? J.find(j => /tetap|sah|permanent/i.test(j)) : ''; AF.jana = {jenis: w || '', d: null}; if (w) await afDraf(x); afLukis(); });
  admOn('[data-pdf]', async b => { const u = await api('suratLihat', b.dataset.pdf), w = window.open(); if (w) w.document.write('<iframe src="' + u + '" style="border:0;width:100%;height:100vh"></iframe>'); });
  admOn('[data-apc]', async () => { const f = $('afF').files[0], t = $('afTm').value; if (!f || !t) return toast('Pilih fail APC dan tarikh tamat', true); await api('lesenSimpan', {jenis: 'APC', email: x.e, tamat: t, foto: await admFail(f)}); AF.z = await api('admStaf'); afLukis(); toast('APC dimuat naik'); });
  afJanaOn(x);
}
async function afDraf(x) { const d = await api('suratDraf', {email: x.e, jenis: AF.jana.jenis}); AF.jana.d = d; }
function afJana(x) {
  const J = (AF.sr && AF.sr.jenis) || [], d = AF.jana.d;
  return '<div class="afjn"><div class="row" style="gap:6px"><b>Jana surat</b><select class="in" id="afJn" style="flex:1"><option value="">Pilih jenis surat…</option>' + J.map(j => '<option' + (j === AF.jana.jenis ? ' selected' : '') + '>' + esc(j) + '</option>').join('') + '</select><button class="lnk" data-jx>Batal</button></div>' +
    (d ? '<input class="in" id="afTj" value="' + esc(d.tajuk) + '"><textarea class="in" id="afIs" rows="10">' + esc(d.isi) + '</textarea><div class="small">Tukar semua ruang {…} sebelum hantar. Surat terus masuk Surat saya ' + esc(x.n) + '; owner dapat updates dan surat direkod dalam Arkib surat.</div><button class="btn gold" data-kl>Hantar surat ke ' + esc(x.n) + '</button>' : '') + '</div>';
}
function afJanaOn(x) {
  const s = $('afJn'); if (s) s.onchange = async () => { AF.jana.jenis = s.value; AF.jana.d = null; if (s.value) await afDraf(x); afLukis(); };
  admOn('[data-jx]', () => { AF.jana = null; afLukis(); });
  admOn('[data-kl]', async () => { await api('suratKeluar', {email: x.e, jenis: AF.jana.jenis, tajuk: $('afTj').value, isi: $('afIs').value}); AF.jana = null; AF.sr = null; AF.z = await api('admStaf'); afLukis(); toast('Surat dihantar ke ' + x.n + ' · owner dapat updates'); });
}

/* ---------- Arkib surat ---------- */
AV2.arkib = async function () { AF.sr = await api('suratSenarai'); AF.q = AF.q || ''; AF.j = AF.j || ''; akbLukis(); };
function akbLukis() {
  const L = (AF.sr.list || []).filter(s => (!AF.j || s.jenis === AF.j) && (!AF.q || String(s.nama).toLowerCase().indexOf(AF.q.toLowerCase()) >= 0));
  page('<div class="view ad">' + admKp('Arkib surat', 'Log semua surat staf · dijana oleh siapa, bila, dan dah diakui atau belum') + '<section class="card"><div class="row" style="gap:8px"><select class="in" id="akJ" style="width:260px"><option value="">Semua jenis surat</option>' + (AF.sr.jenis || []).map(j => '<option' + (j === AF.j ? ' selected' : '') + '>' + esc(j) + '</option>').join('') + '</select><input class="in" id="akQ" placeholder="Cari nama staf…" value="' + esc(AF.q) + '" style="width:220px"><span class="small" style="flex:1;text-align:right">' + L.length + ' surat</span></div>' +
    '<div class="akb hd"><span>Tarikh</span><span>Staf</span><span>Surat</span><span>Dijana oleh</span><span>Status</span><span></span></div>' +
    (L.length ? L.map(s => '<div class="akb"><span>' + esc(bila(s.masa)) + '</span><b>' + esc(s.nama) + '</b><span><small class="chip">' + esc(s.jenis) + '</small> ' + esc(s.tajuk || '') + '</span><span class="muted">' + esc(s.oleh || '—') + '</span><span class="chip ' + (s.masaAkui ? 'ok' : '') + '">' + (s.masaAkui ? 'Diakui ' + esc(bila(s.masaAkui)) : s.akui ? 'Belum akui' : 'Dikeluarkan') + '</span><button class="btn sm ghost" data-pdf="' + esc(s.id) + '">PDF</button></div>').join('') : '<div class="muted" style="padding:10px 0">Tiada surat.</div>') +
    '<div class="small">Setiap surat yang dijana (oleh Ruby atau owner) direkod di sini. Owner dapat updates setiap kali Ruby jana surat.</div></section></div>');
  $('akJ').onchange = e => { AF.j = e.target.value; akbLukis(); };
  $('akQ').oninput = e => { AF.q = e.target.value; clearTimeout(AF.t); AF.t = setTimeout(() => { akbLukis(); const q = $('akQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }, 300); };
  admOn('[data-pdf]', async b => { const u = await api('suratLihat', b.dataset.pdf), w = window.open(); if (w) w.document.write('<iframe src="' + u + '" style="border:0;width:100%;height:100vh"></iframe>'); });
}
