// Klinik › Kerosakan (owner + manager), Kelulusan cuti (owner), Setting (owner).
KV.rosak = async () => rkLukis(await api('rosak'));
function rkLukis(d) {
  const brs = x => '<div class="brs"><span><b>' + esc(x.t) + '</b><small>' + tkh(x.d) + ' · ' + esc(x.n) + (x.tahap ? ' · ' + esc(x.tahap) : '') + (x.nota ? ' · ' + esc(x.nota) : '') + '</small></span><span class="cs ' + (x.st === 'Selesai' ? 'g' : x.st === 'Baru' ? 'r' : 'y') + '">' + esc(x.st) + '</span>' + (x.g ? '<button class="lnk2" data-g="' + esc(x.id) + '">Gambar</button>' : '') + (x.st === 'Baru' ? '<button class="btn ghost kc" data-s="' + esc(x.id) + '|Dalam tindakan">Sedang diurus</button>' : '') + (x.st !== 'Selesai' ? '<button class="btn kc" data-s="' + esc(x.id) + '|Selesai">Selesai</button>' : '') + '</div>';
  page('<div class="view gj ld" style="max-width:820px">' + kKepala('Kerosakan', 'Staf lapor dari app. Staf tu dapat Updates bila status berubah.') + '<h2 class="h2">Belum selesai (' + d.buka.length + ')</h2>' + (d.buka.length ? '<div class="hsl">' + d.buka.map(brs).join('') + '</div>' : '<div class="ap"><b>Tiada kerosakan tertunggak</b></div>') + (d.siap.length ? '<h2 class="h2">Dah selesai</h2><div class="hsl">' + d.siap.map(brs).join('') + '</div>' : '') + '</div>');
  kPasang('[data-g]', b => kLihat('rosakGambar', b.dataset.g)); kPasang('[data-s]', b => { const p = b.dataset.s.split('|'), n = prompt(p[1] === 'Selesai' ? 'Nota (contoh: dah servis, kos RM150). Boleh kosong.' : 'Nota (contoh: tukang datang Isnin). Boleh kosong.'); if (n !== null) kBuat(rkLukis, 'rosakStatus', p[0], p[1], n); });
}
KV.kelulusan = async () => klLukis(await api('kelulusan'));
function klLukis(d) {
  const brs = (x, t) => '<div class="brs"><span><b>' + esc(x.n) + ' · ' + esc(x.j) + (x.hari ? ' ' + x.hari + ' hari' : '') + '</b><small>' + (x.j === 'Tukar off' ? tkh(x.mula) + ' ⇄ ' + tkh(x.tamat) : kJulat(x.mula, x.tamat)) + (x.d ? ' · ' + esc(x.d) : '') + '</small></span>' + (t ? (x.bukti ? '<button class="lnk2" data-b="' + esc(x.id) + '">Bukti</button>' : '') + '<button class="btn kc" data-ok="' + esc(x.id) + '">Lulus</button><button class="lnk2 kl" data-no="' + esc(x.id) + '">Tolak</button>' : '<span class="cs ' + (/lulus/i.test(x.st) ? 'g' : /tolak/i.test(x.st) ? 'r' : '') + '">' + esc(x.st) + '</span>') + '</div>';
  page('<div class="view gj ld" style="max-width:820px">' + kKepala('Kelulusan cuti', 'Cuti, MC, tukar off staf dan cuti Dr. Semak kalendar dulu sebelum lulus.', '<a class="btn ghost at" href="staf.html#kalendar">Kalendar</a>') + '<h2 class="h2">Menunggu (' + d.tunggu.length + ')</h2>' + (d.tunggu.length ? '<div class="hsl">' + d.tunggu.map(x => brs(x, 1)).join('') + '</div>' : '<div class="ap"><b>Tiada permohonan menunggu</b></div>') +
    (d.depan.length ? '<h2 class="h2">Akan datang</h2><div class="hsl">' + d.depan.map(x => brs(x)).join('') + '</div>' : '') + (d.lepas.length ? '<details class="card bt"><summary><b>60 hari lepas</b></summary><div class="hsl">' + d.lepas.map(x => brs(x)).join('') + '</div></details>' : '') + '</div>');
  const putus = (id, ok) => { const n = ok ? '' : prompt('Sebab tolak? Staf akan nampak.'); if (n === null) return; api('pendingPutus', id, ok, n).then(() => { toast(ok ? 'Diluluskan' : 'Ditolak'); KV.kelulusan(); PS.semak(); }).catch(() => {}); };
  kPasang('[data-ok]', b => putus(b.dataset.ok, true)); kPasang('[data-no]', b => putus(b.dataset.no, false)); kPasang('[data-b]', b => kLihat('pendingGambar', b.dataset.b));
}
KV.setting = async () => stLukis2(await api('klinikSetting'));
let stPil = 'General';   // pill Setting (ikut kumpulan sidebar)
function stLukis2(d) {
  const G = {
    General: [['Employee & akses', 'employee.html', 'Siapa boleh guna modul apa'], ['Kelajuan app', 'klinik.html#laju', 'Berapa saat setiap skrin ambil masa'], ['Master Reset', 'klinik.html#reset', 'Padam data latihan sebelum guna sebenar']],
    Calendar: [['Tugas harian', 'staf.html#tugasset', 'Set Responsibility + Cleaning untuk menu Ubah'], ['Corak asal roster', 'staf.html#corak', 'Corak mingguan, masa kerja asal, minimum orang'], ['Kalendar klinik', 'staf.html#kalendar', 'Tanda klinik tutup, CDO, event']],
    Operation: [['Setting CS', 'cs.html#settings', 'Template WhatsApp, follow up'], ['Setting Stock', 'stock.html#set', 'Item, seller, rak']],
    Accounting: [['Setting gaji staf', 'gaji.html#setting', 'Gaji pokok, elaun, caruman'], ['Setting Gaji Dr', 'bayaran.html#setting|TETAPAN', 'Kadar komisen, potongan'], ['Setting Ledger', 'ledger.html#setting', 'Cara bayar, akaun bank']]
  };
  const L = G[stPil] || G.General;
  page('<div class="view gj ld" style="max-width:760px">' + kKepala('Setting', 'Pilih kumpulan.') +
    '<div class="pills" style="margin-bottom:10px">' + Object.keys(G).map(k => '<button class="pill' + (k === stPil ? ' on' : '') + '" data-sp="' + k + '">' + k + '</button>').join('') + '</div>' +
    '<div class="hsl">' + L.map(x => '<a class="brs" href="' + x[1] + '"><span><b>' + x[0] + '</b><small>' + x[2] + '</small></span><u class="lnk2">Buka</u></a>').join('') + '</div>' +
    (stPil === 'General' ? '<section class="card bt"><h2 style="font-size:17px">Klinik</h2>' + d.set.map(x => '<label class="lb">' + esc(x.n) + '<input class="in" data-s="' + x.k + '"' + (x.t === 'number' ? ' inputmode="decimal"' : '') + ' value="' + esc(x.v) + '"></label>').join('') + '<button class="btn gold" id="stS">Simpan</button></section>' : '') + '</div>');
  document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { stPil = b.dataset.sp; stLukis2(d); });
  if ($('stS')) $('stS').onclick = async () => { const o = {}; document.querySelectorAll('[data-s]').forEach(x => { o[x.dataset.s] = x.value; }); if (await kBuat(stLukis2, 'saveKlinikSet', o)) toast('Disimpan'); };
}

