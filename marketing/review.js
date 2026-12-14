// PROSmile Marketing: tuntut Google review + upload soalan menarik dari komen.
const RV = {staf: '', nama: '', shot: null, q: null};

// Bahagian upload (tuntut review / soalan). Dipakai dalam Lapor dan Prestasi / Archive.
function reviewForm() {
  if (!RV.staf) RV.staf = B.hosts.indexOf(B.me.nama) >= 0 ? B.me.nama : (B.hosts[0] || '');
  const pill = h => '<button class="pill dk' + (RV.staf === h ? ' on' : '') + '" onclick="RV.staf=\'' + esc(h) + '\';draw()">' + esc(h) + '</button>';
  const mine = B.mine.review;
  return '<div class="card"><h3>Tuntut Google review</h3>' +
    '<label class="lb">Staf yang dapatkan review</label><div class="pills">' + B.hosts.map(pill).join('') + '</div>' +
    '<label class="lb">Nama pada review (macam dalam Google)</label><input class="in" id="rvNama" value="' + esc(RV.nama) + '" oninput="RV.nama=this.value" placeholder="cth Nurul A.">' +
    '<label class="up" for="rvFile">' + (RV.shot ? '<img src="' + RV.shot.url + '" alt="">Tukar gambar' : '📷 Screenshot review') + '</label>' +
    '<input type="file" accept="image/*" id="rvFile" style="display:none" onchange="pickRv(this.files[0])">' +
    '<button class="btn gold" onclick="sendRv()">Hantar untuk semakan</button></div>';
}
V['lapor.review'] = function () {
  const mine = B.mine.review;
  return reviewForm() + (mine.length ? '<div class="card"><h3>Tuntutan bulan ni</h3>' + mine.map(r => '<div class="kv"><span>' + esc(r.NamaReview) + ' <span class="small">· ' + esc(r.Staf) + ' · ' + bila(r.Tarikh) + '</span></span>' + stat(r.Status) + '</div>').join('') + '</div>' : '');
};
function soalanForm() {
  return '<div class="card"><h3>Soalan menarik dari komen</h3><div class="small">Nampak soalan menarik masa scroll? (TikTok kita, klinik lain, group FB.) Screenshot & upload. Teks dibaca sendiri.</div>' +
    '<label class="up" for="qFile">' + (RV.q ? '<img src="' + RV.q.url + '" alt="">Tukar gambar' : '📷 Upload screenshot komen') + '</label>' +
    '<input type="file" accept="image/*" id="qFile" style="display:none" onchange="pickQ(this.files[0])">' +
    (RV.q ? '<button class="btn ghost" onclick="sendQ()">Hantar ke bank soalan</button>' : '') + '</div>';
}
V['lapor.soalan'] = soalanForm;

async function pickRv(f) { if (f) { RV.shot = await readPhoto(f); draw(); } }
async function pickQ(f) { if (f) { RV.q = await readPhoto(f); draw(); } }
async function sendRv() {
  if (!RV.nama.trim()) return toast('Isi nama pada review', true);
  if (!RV.shot) return toast('Upload screenshot review', true);
  await act('addReview', {staf: RV.staf, nama: RV.nama, file: strip(RV.shot)});
  RV.nama = ''; RV.shot = null; draw(); toast('Dihantar. Tunggu semakan Manager.');
}
async function sendQ() {
  await act('addSoalan', strip(RV.q));
  RV.q = null; draw(); toast('Masuk bank soalan. Terima kasih!');
}
