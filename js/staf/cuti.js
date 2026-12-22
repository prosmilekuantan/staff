// PROSmile Staf: Cuti & MC — mohon Annual / Unpaid / Ihsan, upload MC, claim RL.
let CU = null, cu = {tab: 'cuti', jenis: 0, ih: 0, foto: ''};
const JENIS = ['Annual', 'Unpaid', 'Ihsan'];
V.cuti = {async render() { CU = await api('getCuti'); cu = {tab: 'cuti', jenis: 0, ih: 0, foto: ''}; cuDraw(); }};
function plus(ymd, n) { const d = new Date(ymd + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

function baki() {
  const q = CU.q, u = CU.used;
  return '<div class="card"><div class="g2">' +
    '<div><div class="small">Baki AL</div><div class="big">' + (q.al - u.al) + ' <span class="small">/ ' + q.al + '</span></div><div class="small">EL dipakai: ' + u.el + '</div></div>' +
    '<div><div class="small">Baki MC</div><div class="big">' + (q.mc - u.mc) + ' <span class="small">/ ' + q.mc + '</span></div><div class="small">Unpaid: ' + u.unpaid + ' / 30</div></div></div>' +
    (u.pend ? '<div class="small">' + u.pend + ' hari menunggu kelulusan Dr (belum ditolak dari baki)</div>' : '') + '</div>';
}
function cuDraw() {
  const t = (k, l) => '<button onclick="cu.tab=\'' + k + '\';cuDraw()" style="flex:1;border:0;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;background:' + (cu.tab === k ? '#111' : 'transparent') + ';color:' + (cu.tab === k ? '#d4af37' : '#555') + '">' + l + '</button>';
  page(bar('Cuti & MC') + '<div class="view"><div style="display:flex;background:#e4e4e7;border-radius:12px;padding:4px">' + t('cuti', 'Cuti') + t('mc', 'MC') + (Sess.get().sids.pusat ? '<button onclick="go(\'gerak/rd\')" style="flex:1;border:0;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;background:transparent;color:#555">Tukar RD</button>' : '') + '<button onclick="go(\'tukar\')" style="flex:1;border:0;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;background:transparent;color:#555">Tukar kawan</button></div>' +
    baki() + (cu.tab === 'cuti' ? formCuti() : formMC()) + senarai() + '</div>');
  if (cu.tab === 'mc') pickPhoto('mcF', 'mcBox', u => cu.foto = u);
  else banner();
}
function formCuti() {
  const ih = JENIS[cu.jenis] === 'Ihsan';
  return '<div class="card"><label class="lb">Jenis</label><div class="pills">' + JENIS.map((j, i) => '<button class="pill' + (i === cu.jenis ? ' on' : '') + '" onclick="cu.jenis=' + i + ';cuDraw()">' + j + '</button>').join('') + '</div>' +
    (ih ? '<label class="lb">Kematian</label>' + CU.ihsan.map((k, i) => '<button class="pill' + (i === cu.ih ? ' on' : '') + '" style="text-align:left" onclick="cu.ih=' + i + ';cuDraw()">' + esc(k) + ' · ' + (i ? 2 : 4) + ' hari</button>').join('') : '') +
    '<div class="g2"><div><label class="lb" for="cM">Mula</label><input class="in" type="date" id="cM" min="' + CU.today + '" value="' + plus(CU.today, 14) + '" onchange="banner()"></div>' +
    '<div><label class="lb" for="cT">Hingga</label><input class="in" type="date" id="cT" min="' + CU.today + '" value="' + plus(CU.today, 14) + '" onchange="ckSemak()"></div></div>' +
    '<div id="bn" class="card" style="padding:10px 12px"></div><div id="sk"></div>' +
    '<button class="btn" onclick="cuSend()">Hantar kepada Dr</button>' +
    '<div class="small">AL dan EL guna kuota yang sama. EL direkod berasingan. Cuti umum dalam tempoh cuti tidak ditolak. Semua cuti diluluskan Dr jika tidak mengganggu operasi.</div></div>';
}
function banner() {
  const b = $('bn'); if (!b) return;
  const j = JENIS[cu.jenis], el = j === 'Annual' && $('cM').value < plus(CU.today, 14);
  const [t, d, bg, fg] = j === 'Ihsan' ? ['Cuti ihsan', 'Tidak tolak kuota AL.', '#e7f6ee', '#0e5a39']
    : j === 'Unpaid' ? ['Unpaid leave', 'Gaji dipotong ikut hari. Maksimum 30 hari setahun.', '#fff1d6', '#7a4b00']
    : el ? ['Kurang 2 minggu: dikira Emergency Leave', 'Guna kuota AL yang sama, tapi direkod sebagai EL. EL diambil kira untuk Employee of the Month. Mohon 2 minggu awal supaya jadi AL.', '#fff1d6', '#7a4b00']
    : ['Cukup 2 minggu: Annual leave biasa', 'Menunggu kelulusan Dr.', '#e7f6ee', '#0e5a39'];
  b.style.background = bg; b.style.color = fg; b.innerHTML = '<b style="font-size:14px">' + t + '</b><span style="font-size:12px">' + d + '</span>';
  ckSemak();
}
/** Kesan kalau saya cuti: ikut bilangan Dr dan staf yang bertugas (Pusat semakCuti). */
let ckN = 0;
async function ckSemak() {
  const k = $('sk'); if (!k || !Sess.get().sids.pusat) return; const m = $('cM').value, t = $('cT').value < m ? m : $('cT').value, n = ++ckN;
  try {
    const r = await psApi('pusat', 'semakCuti', [m, t]); if (n !== ckN || !$('sk')) return;
    const w = {g: ['#e7f4ec', '#145c33'], a: ['#fff3cc', '#6b4e00'], r: ['#fde4e1', '#8f1d14'], x: ['#2b2b2b', '#fff'], o: ['#ececec', '#555']}, buruk = r.hari.filter(h => h.st !== 'g');
    const tj = r.buruk === 'r' ? 'Tak cukup orang kalau anda cuti' : r.buruk === 'a' ? 'Kurang orang kalau anda cuti' : r.hari.length ? 'Operasi masih cukup orang' : 'Anda tak bekerja pada tarikh ni';
    k.innerHTML = '<div class="card" style="padding:10px 12px;background:' + w[r.buruk][0] + ';color:' + w[r.buruk][1] + '"><b style="font-size:14px">' + tj + '</b>' +
      buruk.slice(0, 3).map(h => '<span style="font-size:12.5px;display:block">' + esc(Number(h.d.slice(8)) + '/' + Number(h.d.slice(5, 7)) + ': ' + h.amaran.join(', ')) + (h.dr ? ' (' + h.dr + ' Dr bertugas)' : '') + '</span>').join('') +
      (r.buruk === 'r' ? '<span style="font-size:12.5px;display:block">Kemungkinan tak lulus tinggi. Boleh hantar juga, owner yang putuskan.</span>' : '') + '</div>' +
      (r.lain ? '<div class="card" style="padding:10px 12px;background:#fff3cc;color:#6b4e00"><b style="font-size:14px">Tarikh ni dah ada ' + r.lain + ' staf mohon cuti</b><span style="font-size:12.5px;display:block">Peluang lulus mungkin rendah. Siapa mohon dulu, peluang lebih tinggi. Teruskan, atau tukar tarikh?</span></div>' : '') +
      '<div class="card" style="padding:10px 12px"><div class="small" style="font-weight:800">MINGGU NI, KALAU ANDA CUTI</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:6px">' +
      r.strip.map(s => '<div style="text-align:center;border-radius:9px;padding:5px 0;background:' + w[s.st][0] + ';color:' + w[s.st][1] + '"><div style="font-size:10.5px;font-weight:700">' + esc(s.hari) + '</div><div style="font-size:15px;font-weight:800">' + Number(s.d.slice(8)) + '</div><div style="font-size:9.5px">' + ({x: 'TUTUP', o: 'RD'}[s.st] || '') + '</div></div>').join('') +
      '</div><div class="small" style="margin-top:6px">Hijau = selamat mohon. Kelabu = anda memang tak kerja.</div><div class="small">Dapat MC pada hari AL? Upload MC dalam tab Upload MC. AL hari tu dipulangkan sendiri.</div></div>';
  } catch (e) { k.innerHTML = ''; }
}
async function cuSend() {
  if ($('cT').value < $('cM').value) $('cT').value = $('cM').value;
  CU = await api('mohonCuti', JENIS[cu.jenis], $('cM').value, $('cT').value, JENIS[cu.jenis] === 'Ihsan' ? CU.ihsan[cu.ih] : '');
  toast('Dihantar. Keputusan Dr keluar di Updates.'); cuDraw();
}
function formMC() {
  return '<div class="card"><label class="up" id="mcBox" for="mcF">+ Gambar MC</label><input type="file" id="mcF" accept="image/*" hidden>' +
    '<div class="g2"><div><label class="lb" for="mM">MC mula</label><input class="in" type="date" id="mM" value="' + CU.today + '"></div>' +
    '<div><label class="lb" for="mT">Hingga</label><input class="in" type="date" id="mT" value="' + CU.today + '"></div></div>' +
    '<button class="btn" onclick="mcSend()">Hantar MC</button>' +
    '<div class="small">Hanya MC dari klinik dalam kawasan Kuantan diterima. Dr semak setiap MC sebelum lulus.</div></div>';
}
async function mcSend() {
  if (!cu.foto) { toast('Sila upload gambar MC', true); return; }
  if ($('mT').value < $('mM').value) $('mT').value = $('mM').value;
  CU = await api('hantarMC', $('mM').value, $('mT').value, cu.foto);
  cu.foto = ''; toast('MC dihantar'); cuDraw();
}
function senarai() {
  if (!CU.list.length) return '';
  const cls = s => s === 'Lulus' ? 'ok' : s === 'Tolak' ? 'red' : s === 'Batal' ? '' : 'dark';
  return '<div class="small" style="font-weight:700;margin-top:6px">PERMOHONAN SAYA ' + CU.today.slice(0, 4) + '</div>' + CU.list.map(x =>
    '<div class="item"><span style="flex:1"><b>' + esc(x.j) + ' · ' + esc(dm(x.mula)) + (x.tamat !== x.mula ? ' – ' + esc(dm(x.tamat)) : '') + ' (' + esc(x.hari) + ' hari)</b>' +
    '<span class="small">' + esc(x.j === 'RL' ? 'Ganti cuti umum ' + dm(x.b) : x.b) + (x.nota ? ' · Dr: ' + esc(x.nota) : '') + '</span>' +
    (x.st === 'Menunggu' ? '<br><button class="lnk" style="padding:4px 0 0" onclick="cuBatal(\'' + x.id + '\')">Batal permohonan</button>' : '') + '</span><span class="chip ' + cls(x.st) + '">' + esc(x.st) + '</span></div>').join('');
}
async function cuBatal(id) { if (!confirm('Batal permohonan ini?')) return; CU = await api('batalCuti', id); cuDraw(); }

// ---------- Claim RL ----------
V.rl = {async render() {
  CU = await api('getCuti');
  page(bar('Claim replacement leave', 'Mesti dituntut dalam 3 bulan') + '<div class="view">' +
    (CU.rl.length ? CU.rl.map((r, i) => '<div class="card"><div style="background:#fff8e1;border-radius:12px;padding:10px 12px;font-size:13px"><b>' + esc(r.t) + ', ' + esc(dm(r.d)) + '</b> jatuh pada off day anda. Tuntut sebelum <b>' + esc(dm(r.tamat)) + '</b>.</div>' +
      '<label class="lb" for="rl' + i + '">Tarikh nak ambil cuti ganti</label><input class="in" type="date" id="rl' + i + '" min="' + CU.today + '" value="' + plus(CU.today, 7) + '">' +
      '<button class="btn" onclick="rlSend(' + i + ')">Hantar kepada Dr</button></div>').join('') : '<div class="empty">Tiada RL untuk dituntut sekarang.</div>') +
    '<div class="card"><h3>Bukan RL (sistem urus sendiri)</h3>' +
    '<div class="muted">• 5 cuti umum wajib (Hari Kebangsaan, Keputeraan YDPA, Keputeraan Sultan Pahang, Hari Pekerja, Hari Malaysia) jatuh pada off day → hari kerja berikutnya jadi cuti.</div>' +
    '<div class="muted">• Cuti umum semasa AL / MC → tidak ditolak dari baki.</div>' +
    '<div class="muted">• Kerja pada cuti umum / off day atas arahan Dr → dibayar kadar cuti umum / hari rehat.</div></div></div>');
}};
async function rlSend(i) {
  const r = CU.rl[i];
  CU = await api('claimRL', r.d, $('rl' + i).value);
  toast('Dihantar kepada Dr'); location.replace('#roster');
}
