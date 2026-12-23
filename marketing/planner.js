// PROSmile Marketing: Planner (V45) — grid gaya Instagram. Satu petak = satu slot post (ikut pola, atau post tambahan).
// Petak: atas = tarikh + peringkat slot (Masih kosong → Book for shooting → Scheduled; lepas tarikh & dah tick = Dah naik).
//        bawah = platform (IG / FB / TikTok). Berwarna penuh = dah post (tick). Garis = rancang.
// Notis cuti umum: imbas 3 minggu ke depan, owner pilih Tutup / Buka / Separuh hari → post notis terus masuk planner.
// Peringkat "Scheduled", keputusan notis dan senarai cuti disimpan dalam Tetapan server (PostStat, NotisCuti, CutiUmum).
const PL = {edit: ''};
const HARI = ['', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'];
const PCOL = {ig: '#C13584', fb: '#1877F2', tt: '#111'};
const PNAMA = {ig: 'IG', fb: 'FB', tt: 'TikTok'};
const CUTI_ASAL = [['2026-12-25', 'Krismas'], ['2027-01-01', 'Tahun Baru'], ['2027-02-06', 'Tahun Baru Cina'], ['2027-02-07', 'Tahun Baru Cina (hari kedua)'], ['2027-03-10', 'Hari Raya Aidilfitri'], ['2027-03-11', 'Hari Raya Aidilfitri (hari kedua)'], ['2027-05-01', 'Hari Pekerja'], ['2027-05-17', 'Hari Raya Aidiladha'], ['2027-05-20', 'Hari Wesak'], ['2027-06-06', 'Awal Muharram'], ['2027-07-30', 'Hari Keputeraan Sultan Pahang']];

V['planner'] = () => bulanBar() + notisView() + gridView();

const tetap = k => (PT.tetapan.find(t => t.Kunci === k) || {}).Nilai || '';
const tetapJ = (k, asal) => { try { const v = JSON.parse(tetap(k) || 'null'); return v == null ? asal : v; } catch (e) { return asal; } };
const tkhP = d => HARI[(new Date(d + 'T12:00:00').getDay() || 7)] + ' ' + Number(d.slice(8)) + '/' + Number(d.slice(5, 7));
const tambahHr = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
function peringkat(s) {
  if (!s.id) return {t: 'Masih kosong', k: 'ks'};
  if (s.ig || s.fb || s.tt) return {t: '✓ Dah naik', k: 'dh'};
  return tetapJ('PostStat', {})[s.id] === 'jadual' ? {t: '✓ Scheduled', k: 'ok'} : {t: 'Book for shooting', k: 'bl'};
}

function gridView() {
  const P = PT.planner, owner = B.me.role === 'Owner', today = B.today;
  const L = P.slots.filter(s => s.id || s.tarikh >= today).slice().sort((a, b) => b.tarikh.localeCompare(a.tarikh));   // paling jauh di kiri atas, macam IG
  const kira = k => L.filter(s => peringkat(s).k === k).length;
  const tile = s => {
    const p = peringkat(s), key = s.tarikh + '|' + (s.id || '');
    return '<div class="pgc' + (PL.edit === key ? ' sel' : '') + '"><button class="pgt ' + p.k + '" onclick="' + (owner || B.me.role === 'Marketing' ? 'PL.edit=\'' + key + '\';draw();setTimeout(()=>$(\'pgEd\')&&$(\'pgEd\').scrollIntoView({block:\'center\'}),30)' : '') + '" aria-label="' + esc((s.tajuk || 'Slot kosong') + ' ' + tkhP(s.tarikh)) + '">' +
      '<span class="pga"><b>' + tkhP(s.tarikh) + '</b><i class="' + p.k + '">' + p.t + '</i></span>' +
      '<span class="pgm">' + (s.id ? esc(s.tajuk) : '<em>+</em>' + esc(s.jenis)) + '</span><span class="pgj">' + esc(s.jenis) + '</span></button>' +
      '<span class="pgp">' + ['ig', 'fb', 'tt'].map(k => '<s class="' + (s[k] ? 'on' : '') + '" style="--c:' + PCOL[k] + '">' + (s[k] ? '✓' : '') + PNAMA[k] + '</s>').join('') + '</span></div>';
  };
  return '<div class="card pgk"><div class="row" style="gap:6px;flex-wrap:wrap">' +
      '<span class="st w">' + kira('ks') + ' masih kosong</span><span class="st run">' + kira('bl') + ' book for shooting</span><span class="st ok">' + kira('ok') + ' scheduled</span><span class="st">' + kira('dh') + ' dah naik</span></div>' +
      '<div class="small">Atas: tarikh post dan peringkat slot. Bawah: platform. Berwarna = dah post. Tekan petak untuk isi atau ubah.</div></div>' +
    editView() +
    '<div class="pgg">' + L.map(tile).join('') + '</div>' +
    (owner ? '<details class="card"><summary style="font-weight:800;cursor:pointer">+ Post tambahan (luar pola)</summary><input class="in" type="date" id="px_d"><input class="in" id="px_t" placeholder="Tajuk content">' +
      '<select class="in" id="px_j"><option>Edukasi</option><option>Before/after</option><option>Santai</option></select><button class="btn ghost" onclick="addPostX()">Tambah</button>' +
      '<div class="lb">Pola posting</div><input class="in" id="px_pola" value="' + esc(tetap('PolaPost')) + '">' +
      '<div class="small">Format: hari:jenis (1=Isnin … 7=Ahad), cth 1:Edukasi,3:Before/after,5:Santai</div><button class="btn ghost" onclick="pact(\'saveTetapan\',\'PolaPost\',$(\'px_pola\').value,PT.bulan)">Simpan pola</button></details>' +
      '<details class="card"><summary style="font-weight:800;cursor:pointer">⚙ Tarikh cuti umum (untuk notis)</summary><div class="small">Satu baris satu cuti: tarikh, kemudian nama. Sahkan dengan kalendar klinik.</div><textarea class="in" id="ct_l" rows="8">' + esc(cutiL().map(c => c[0] + ' ' + c[1]).join('\n')) + '</textarea><button class="btn ghost" onclick="cutiSimpan()">Simpan tarikh cuti</button></details>' +
      '<button class="lnk" onclick="tab(\'setting\')">⚙ Setting Marketing</button>' : '');
}
// Panel ubah slot (muncul atas grid bila petak ditekan)
function editView() {
  if (!PL.edit) return ''; const [d, id] = PL.edit.split('|'), s = PT.planner.slots.find(x => x.tarikh === d && (x.id || '') === id); if (!s) return '';
  const owner = B.me.role === 'Owner', canTick = owner || B.me.role === 'Marketing', p = peringkat(s);
  return '<div class="card pge" id="pgEd"><div class="kv"><b>' + tkhP(s.tarikh) + ' · ' + esc(s.jenis) + '</b><button class="lnk" onclick="PL.edit=\'\';draw()">Tutup</button></div>' +
    (owner ? '<input class="in" id="pe_t" value="' + esc(s.tajuk) + '" placeholder="Tajuk content, cth Sakit gigi hilang sendiri, dah sembuh ke?"><select class="in" id="pe_j">' + ['Edukasi', 'Before/after', 'Santai'].map(j => '<option' + (j === s.jenis ? ' selected' : '') + '>' + j + '</option>').join('') + '</select>' +
      '<div class="acts"><button class="btn gold" onclick="savePostE(\'' + s.tarikh + '\',\'' + s.id + '\')">Simpan</button>' + (s.id ? '<button class="btn ghost" onclick="if(confirm(\'Padam content ni?\'))pact(\'delPost\',\'' + s.id + '\')">Padam</button>' : '') + '</div>' : '<div style="font-weight:700">' + esc(s.tajuk || 'Belum ada content') + '</div>') +
    (s.id ? '<div class="lb">Peringkat</div><div class="pills">' + [['bl', 'Book for shooting'], ['ok', 'Scheduled']].map(x => '<button class="pill' + (p.k === x[0] ? ' on' : '') + '"' + (canTick ? ' onclick="setPeringkat(\'' + s.id + '\',\'' + x[0] + '\')"' : ' disabled') + '>' + x[1] + '</button>').join('') + '</div>' +
      '<div class="lb">Dah post di (tick bila dah naik)</div><div class="row" style="gap:6px">' + ['ig', 'fb', 'tt'].map(k => '<button class="pill' + (s[k] ? ' on' : '') + '" style="' + (s[k] ? 'background:' + PCOL[k] + ';color:#fff;border-color:transparent' : '') + '"' + (canTick ? ' onclick="pact(\'tickPost\',\'' + s.id + '\',\'' + k + '\',' + !s[k] + ')"' : ' disabled') + '>' + (s[k] ? '✓ ' : '') + PNAMA[k] + '</button>').join('') + '</div>' : '<div class="small">Tulis tajuk dan tekan Simpan. Slot jadi <b>Book for shooting</b>.</div>') + '</div>';
}
async function setPeringkat(id, k) {
  const M = tetapJ('PostStat', {}); if (k === 'jadual' || k === 'ok') M[id] = 'jadual'; else delete M[id];
  await pact('saveTetapan', 'PostStat', JSON.stringify(M), PT.bulan); toast(k === 'ok' ? 'Ditanda Scheduled' : 'Ditanda Book for shooting');
}
async function savePostE(tarikh, id) {
  if (!$('pe_t').value.trim()) return toast('Tulis tajuk dulu', true);
  await pact('savePost', {tarikh: tarikh, id: id, tajuk: $('pe_t').value, jenis: $('pe_j').value}); PL.edit = ''; draw(); toast('Disimpan');
}
async function addPostX() {
  await pact('savePost', {tarikh: $('px_d').value, tajuk: $('px_t').value, jenis: $('px_j').value}); toast('Ditambah');
}

// ---------- Notis cuti umum ----------
const cutiL = () => tetapJ('CutiUmum', CUTI_ASAL);
function notisView() {
  if (B.me.role !== 'Owner' && B.me.role !== 'Marketing') return '';
  const today = B.today, had = tambahHr(today, 21), L = cutiL().filter(c => c[0] >= today && c[0] <= had), N = tetapJ('NotisCuti', {}); if (!L.length) return '';
  return '<div class="card pgn"><b>📢 Notis cuti umum · 3 minggu ke depan</b>' + L.map(c => { const n = N[c[0]];
    return n ? '<div class="pgr ok"><span><b>' + esc(c[1]) + '</b> · ' + tkhP(c[0]) + ' · ' + (n === 'tiada' ? 'tak perlu notis' : 'klinik ' + esc(n) + ', notis dah masuk planner') + '</span>' + (B.me.role === 'Owner' ? '<button class="lnk" onclick="notisPilih(\'' + c[0] + '\',\'\')">Ubah</button>' : '') + '</div>'
      : '<div class="pgr"><span><b>' + esc(c[1]) + '</b> · ' + tkhP(c[0]) + '<br><span class="small">Klinik buka atau tutup? Notis akan masuk planner sebelum tarikh ni.</span></span>' + (B.me.role === 'Owner' ? '<div class="row" style="gap:6px"><button class="btn gold" onclick="notisPilih(\'' + c[0] + '\',\'tutup\')">Tutup</button><button class="btn ghost" onclick="notisPilih(\'' + c[0] + '\',\'buka\')">Buka</button><button class="btn ghost" onclick="notisPilih(\'' + c[0] + '\',\'buka separuh hari\')">Separuh hari</button><button class="lnk" onclick="notisPilih(\'' + c[0] + '\',\'tiada\')">Tak perlu</button></div>' : '<span class="small">Menunggu keputusan owner</span>') + '</div>'; }).join('') + '</div>';
}
async function notisPilih(d, st) {
  const N = tetapJ('NotisCuti', {}), c = cutiL().find(x => x[0] === d) || [d, 'cuti']; if (!st) delete N[d]; else N[d] = st;
  await pact('saveTetapan', 'NotisCuti', JSON.stringify(N), PT.bulan);
  if (st && st !== 'tiada') {
    const today = B.today, s = PT.planner.slots.filter(x => !x.id && x.tarikh < d && x.tarikh >= today).pop(), t = s ? s.tarikh : (tambahHr(d, -3) >= today ? tambahHr(d, -3) : today);
    await pact('savePost', {tarikh: t, tajuk: 'Notis: Klinik ' + st + ' ' + tkhP(d) + ' sempena ' + c[1], jenis: s ? s.jenis : 'Santai'});
    toast('Notis masuk planner, ' + tkhP(t));
  }
}
async function cutiSimpan() {
  const L = $('ct_l').value.split('\n').map(l => l.trim().match(/^(\d{4}-\d{2}-\d{2})\s+(.+)$/)).filter(Boolean).map(m => [m[1], m[2].trim()]).sort((a, b) => a[0].localeCompare(b[0]));
  if (!L.length) return toast('Format: 2027-01-01 Tahun Baru', true);
  await pact('saveTetapan', 'CutiUmum', JSON.stringify(L), PT.bulan); toast('Tarikh cuti disimpan');
}
