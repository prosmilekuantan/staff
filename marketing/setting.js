// PROSmile Marketing: Setting owner — pemberat mata, tier komisen, senarai staf. Semua ada log tarikh berkuat kuasa.
const MET = {Viewers: 'Mata / viewer', Komen: 'Mata / komen', Follow: 'Mata / follow baru', Likes10: 'Mata / 10 likes', LikesMax: 'Had mata dari likes (setiap live)'};
const SG = {jenis: 'Live'};

V.setting = function () {
  const r = B.rates, first = () => new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString('en-CA');
  const rate = '<div class="card"><h3>Pemberat mata live<span class="chip">berkuat kuasa hari ni</span></h3>' +
    Object.keys(MET).map(k => '<div class="kv"><span>' + MET[k] + '</span><b>' + r[k] + '</b></div>').join('') +
    '<div class="lb">Tukar nilai (kadar lama kekal untuk bulan lepas)</div>' +
    '<select class="in" id="rtM">' + Object.keys(MET).map(k => '<option value="' + k + '">' + MET[k] + '</option>').join('') + '</select>' +
    '<div class="g2"><input class="in" id="rtV" inputmode="decimal" placeholder="Nilai baru"><input class="in" type="date" id="rtD" value="' + first() + '"></div>' +
    '<button class="btn ghost" onclick="saveRate()">+ Simpan ke log</button>' +
    '<details><summary class="small">Log perubahan</summary>' + B.rateLog.map(x => '<div class="small">' + esc(x.Metrik) + ' = ' + x.Nilai + ' · mula ' + esc(x.BerkuatKuasa) + ' · ' + esc(x.Oleh) + '</div>').join('') + '</details></div>';
  const tl = B.tiers[SG.jenis] || [], unit = SG.jenis === 'Live' ? 'mata' : 'review';
  const tier = '<div class="card"><h3>Tier komisen</h3><div class="pills">' + ['Live', 'Review'].map(j => '<button class="pill dk' + (SG.jenis === j ? ' on' : '') + '" onclick="SG.jenis=\'' + j + '\';draw()">' + j + '</button>').join('') + '</div>' +
    '<div class="small">Sekarang: ' + (tl.map(x => x.min + ' ' + unit + ' = ' + rm(x.rm)).join(' · ') || '—') + '</div>' +
    '<div class="lb">Set baru (ganti semua tier ' + SG.jenis + ' mulai tarikh)</div>' +
    [0, 1, 2, 3].map(i => '<div class="g2"><input class="in" id="tm' + i + '" inputmode="numeric" placeholder="Min ' + unit + '" value="' + (tl[i] ? tl[i].min : '') + '"><input class="in" id="tr' + i + '" inputmode="decimal" placeholder="RM" value="' + (tl[i] ? tl[i].rm : '') + '"></div>').join('') +
    '<input class="in" type="date" id="tD" value="' + first() + '"><button class="btn ghost" onclick="saveTier()">+ Simpan set tier</button></div>';
  const st = APP_CONFIG.API.pusat ? '<div class="card"><h3>Akses staf</h3><div class="small">Siapa boleh buka modul ni dan boleh buat apa: semua di satu tempat.</div><a class="btn ghost" style="text-align:center" href="employee.html">Buka Employee</a></div>' : '<div class="card"><h3>Staf & peranan</h3>' + B.staff.map(s => '<div class="kv"><span>' + esc(s.Nama) + ' <span class="small">' + esc(s.Email) + '</span></span><span class="st ' + (s.Aktif === false ? 'no' : 'ok') + '">' + esc(s.Role) + '</span></div>').join('') +
    '<div class="lb">Tambah / ubah</div><input class="in" id="sfE" placeholder="Email Gmail"><input class="in" id="sfN" placeholder="Nama panggilan">' +
    '<select class="in" id="sfR"><option>Kaunter</option><option>Marketing</option><option>Manager</option><option>Owner</option></select>' +
    '<label class="small"><input type="checkbox" id="sfA" checked> Aktif</label><button class="btn ghost" onclick="saveStaff()">Simpan staf</button>' +
    '<div class="small">Kaunter: lapor live/review/soalan · Marketing: + Prestasi & Planner · Manager: + semak · Owner: + Setting</div></div>';
  return rate + tier + st;
};

async function saveRate() {
  const v = $('rtV').value;
  if (v === '') return toast('Isi nilai baru', true);
  await act('saveRate', {metrik: $('rtM').value, nilai: v, dari: $('rtD').value}); toast('Disimpan dalam log');
}
async function saveTier() {
  const rows = [0, 1, 2, 3].map(i => ({min: $('tm' + i).value, rm: $('tr' + i).value})).filter(r => r.min !== '');
  await act('saveTier', {jenis: SG.jenis, dari: $('tD').value, rows: rows}); toast('Tier baru disimpan');
}
async function saveStaff() {
  await act('saveStaff', {email: $('sfE').value, nama: $('sfN').value, role: $('sfR').value, aktif: $('sfA').checked}); toast('Staf disimpan');
}
