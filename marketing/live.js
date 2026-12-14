// PROSmile Marketing: Live TikTok — Mula live → Tamat (screenshot detail + nombor) → tunggu semak.
const LS = {host: '', dr: 'Tiada', topik: ''};   // borang mula live
const FIN = {};                                 // FIN[id] = {shot, vals, text}

// Bahagian upload (mula / tamat live). Dipakai dalam Lapor → Live dan Prestasi → Live.
function liveForm() {
  if (!LS.host) LS.host = B.hosts.indexOf(B.me.nama) >= 0 ? B.me.nama : '';
  const run = B.berjalan.map(liveRun).join('');
  const pill = (k, v, on) => '<button class="pill dk' + (on ? ' on' : '') + '" onclick="LS.' + k + '=\'' + esc(v) + '\';draw()">' + esc(v) + '</button>';
  const startCard = '<div class="card"><h3>Mula live TikTok<span class="chip">' + bila(B.today) + '</span></h3>' +
    '<label class="lb">Host</label><div class="pills">' + B.hosts.map(h => pill('host', h, LS.host === h)).join('') + '</div>' +
    '<label class="lb">Dr join?</label><div class="pills">' + ['Tiada', 'Dr Asyraf', 'Dr lain'].map(d => pill('dr', d, LS.dr === d)).join('') + '</div>' +
    '<input class="in" id="lvTopik" placeholder="Topik (tak wajib)" value="' + esc(LS.topik) + '" oninput="LS.topik=this.value">' +
    '<button class="btn gold" onclick="startLive()">▶ Mula live</button>' +
    '<div class="small">Tarikh & masa direkod sendiri.</div></div>';
  return run + startCard;
}
V['lapor.live'] = function () {
  const mine = B.mine.live.filter(r => r.Status !== 'Berjalan');
  const hist = mine.length ? '<div class="card"><h3>Live saya bulan ni</h3>' + mine.map(r =>
    '<div class="kv"><span>' + bila(r.Mula) + ' · ' + esc(r.Host) + (r.DrJoin !== 'Tiada' ? ' + ' + esc(r.DrJoin) : '') + '</span><span>' +
    (r.Mata !== '' ? '<b>' + r.Mata + ' mata</b> ' : '') + stat(r.Status) + '</span></div>' +
    (r.Status === 'Ditolak' && r.Nota ? '<div class="small" style="color:#b42318">Sebab: ' + esc(r.Nota) + '</div>' : '')).join('') + '</div>' : '';
  return liveForm() + hist;
};

function liveRun(r) {
  const f = FIN[r.ID] || {}, v = f.vals || {};
  const box = (k, lbl) => '<div><label class="lb">' + lbl + '</label><input class="in" inputmode="numeric" id="fv_' + k + '_' + r.ID + '" value="' + (v[k] !== undefined ? v[k] : '') + '"></div>';
  return '<div class="live"><h3><span class="dotr"></span>Live berjalan · ' + esc(r.Host) + '<span class="chip" style="margin-left:auto">mula ' + bila(r.Mula).split(' ').slice(1).join(' ') + '</span></h3>' +
    (r.DrJoin !== 'Tiada' ? '<div class="small">Dr join: ' + esc(r.DrJoin) + '</div>' : '') +
    '<div class="q">Lepas end live: tekan <b>baris nombor</b> (Viewers / Comments) → skrin detail keluar → <b>screenshot</b> terus dari phone yang buat live.</div>' +
    '<label class="up" for="sh_' + r.ID + '">' + (f.shot ? '<img src="' + f.shot.url + '" alt="">Tukar screenshot' : '📷 Upload screenshot detail live') + '</label>' +
    '<input type="file" accept="image/*" id="sh_' + r.ID + '" style="display:none" onchange="pickLive(\'' + r.ID + '\',this.files[0])">' +
    (f.shot ? '<div class="lb">' + (f.read ? 'Nombor dibaca dari gambar · semak & betulkan' : 'Isi nombor ikut screenshot') + '</div>' +
      '<div class="g2">' + box('Viewers', 'Viewers') + box('Komen', 'Komen') + box('Follow', 'Follow baru') + box('Likes', 'Likes') + '</div>' +
      '<button class="btn gold" onclick="finishLive(\'' + r.ID + '\')">■ Tamat & simpan</button>' : '') +
    '<button class="lnk" onclick="cancelLive(\'' + r.ID + '\')">Batal (tersalah tekan mula)</button></div>';
}

async function startLive() {
  if (!LS.host) return toast('Pilih host dulu', true);
  await act('startLive', {host: LS.host, drJoin: LS.dr, topik: LS.topik});
  LS.topik = ''; toast('Live dimulakan. Selamat live!');
}

async function pickLive(id, file) {
  if (!file) return;
  const shot = await readPhoto(file);
  FIN[id] = {shot: shot, vals: {}};
  draw();
  try {
    const r = await api('readShot', strip(shot));
    FIN[id].vals = r.vals || {}; FIN[id].read = r.ok && Object.keys(r.vals || {}).length > 0;
    draw();
    toast(FIN[id].read ? 'Nombor dibaca. Sila semak.' : 'Tak dapat baca automatik. Isi sendiri ikut gambar.');
  } catch (e) { draw(); }
}

async function finishLive(id) {
  const g = k => ($('fv_' + k + '_' + id) || {}).value || '';
  const v = {viewers: g('Viewers'), komen: g('Komen'), follow: g('Follow'), likes: g('Likes')};
  if (v.viewers === '' || v.komen === '') return toast('Isi sekurang-kurangnya Viewers dan Komen', true);
  await act('finishLive', Object.assign({id: id, file: strip(FIN[id].shot)}, v));
  delete FIN[id]; toast('Live disimpan. Tunggu semakan Manager.');
}

async function cancelLive(id) {
  if (!confirm('Batalkan live ni? (Untuk tersalah tekan sahaja)')) return;
  await act('cancelLive', id); delete FIN[id];
}
