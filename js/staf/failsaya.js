// PROSmile: Fail saya + Letak jawatan (V40).
// Fail saya (phone, Saya → Fail saya; owner / Manager dari Employee → 📁 Fail): profil, tempoh khidmat, kontak kecemasan, aset, sejarah perkhidmatan.
// Letak jawatan (phone, Saya → pautan kecil di bawah): skrin 1 apa yang hilang + "Minta jumpa Dr dulu"; skrin 2 hari akhir, sebab, aset, sahkan.
// Data: Pusat 48_FailStaf.gs, 49_LetakJawatan.gs.
let FS = null, LJ = {d: null, langkah: 1};
const fsBusy = async fn => { $('busy').classList.add('on'); try { return await fn(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
const fsTk = d => d ? Number(d.slice(8, 10)) + '/' + Number(d.slice(5, 7)) + '/' + d.slice(0, 4) : '–';
V.failsaya = {tab: 'failsaya', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Fail saya') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  const e = decodeURIComponent(location.hash.split('/')[1] || '');
  page(bar('Fail staf', 'Profil, kontak, aset, sejarah') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { FS = await psApi('pusat', 'failStaf', [e.indexOf('@') > 0 ? e : '']); } catch (x) { return page(bar('Fail staf') + '<div class="view"><div class="card">' + esc(x.message) + '</div></div>'); }
  fsDraw();
}};
function fsDraw() {
  const f = FS, k = f.kontak, i = (id, n, v, t) => '<label class="lb">' + n + '<input class="in" id="' + id + '" value="' + esc(v || '') + '"' + (t ? ' type="' + t + '"' : '') + '></label>';
  page(bar(f.saya ? 'Fail saya' : 'Fail ' + f.nama, 'Profil, kontak, aset, sejarah') + '<div class="view fs">' +
    '<div class="card"><div class="rth"><b style="font-size:18px">' + esc(f.nama) + '</b><i class="ub ' + (/tetap/i.test(f.status) ? 'c' : 'a') + '">' + esc(f.status || '–') + '</i></div>' +
    '<div class="small">' + esc(f.bahagian || '–') + ' · mula ' + fsTk(f.mula) + (f.tempoh ? ' · <b>' + esc(f.tempoh) + '</b> bersama PROSmile' : '') + '</div></div>' +
    '<div class="card"><b>Kontak</b>' + (f.saya ? '<div class="srg">' + i('fsT', 'Telefon saya', k.telefon, 'tel') + i('fsA', 'Alamat', k.alamat) + '</div><div class="small" style="margin:6px 0 2px;font-weight:700">Kontak kecemasan</div><div class="srg">' + i('fsKN', 'Nama', k.kNama) + i('fsKH', 'Hubungan', k.kHub) + '</div>' + i('fsKT', 'Telefon', k.kTel, 'tel') +
      '<button class="btn gold" id="fsS" style="width:100%;margin-top:6px">Simpan kontak</button>' + (k.kemas ? '<div class="small">Dikemas kini ' + esc(k.kemas) + '</div>' : '') :
      '<div class="small">Telefon: ' + esc(k.telefon || '–') + '<br>Alamat: ' + esc(k.alamat || '–') + '<br>Kecemasan: ' + esc(k.kNama || '–') + (k.kHub ? ' (' + esc(k.kHub) + ')' : '') + ' ' + esc(k.kTel || '') + '</div>') + '</div>' +
    '<div class="card"><b>Aset klinik yang dipegang</b>' + (f.aset.length ? '<ul class="aso">' + f.aset.map(a => '<li><span>' + esc(a.item) + (a.siri ? ' <small>' + esc(a.siri) + '</small>' : '') + '<br><small>Diberi ' + fsTk(a.diberi) + (a.pulang ? ' · dipulangkan ' + fsTk(a.pulang) : '') + '</small></span>' +
      (f.boleh ? '<span><button class="btn ghost sm" data-ap="' + esc(a.id) + '">' + (a.pulang ? 'Batal pulang' : 'Dah pulang') + '</button></span>' : a.pulang ? '<i class="ub c">Dipulangkan</i>' : '<i class="ub">Dipegang</i>') + '</li>').join('') + '</ul>' : '<div class="muted">Tiada.</div>') +
      (f.boleh ? '<details class="udd"><summary>+ Tambah aset</summary><div class="srg">' + i('asI', 'Item (contoh: kunci klinik, uniform)', '') + i('asS', 'No. siri (pilihan)', '') + '</div>' + i('asD', 'Tarikh diberi', '', 'date') + '<button class="btn gold sm" id="asB">Tambah</button></details>' : '') + '</div>' +
    '<div class="card"><b>Sejarah perkhidmatan</b>' + (f.sejarah.length ? '<ul class="akl">' + f.sejarah.map(h => '<li><b>' + esc(h.t) + '</b> <small>· ' + fsTk(h.d) + '</small>' + (h.x ? '<div class="small">' + esc(h.x) + '</div>' : '') + '</li>').join('') + '</ul>' : '<div class="muted">Belum ada rekod. (Isi Tarikh mula staf dalam Sheet Staf HR.)</div>') + '</div>' +
    (f.saya ? '<details class="udd card" id="fsLog"><summary><b>Siapa buka fail saya</b> <small>(90 hari)</small></summary><div id="fsLogB" class="small muted">Tekan untuk muat…</div></details>' : '') +
    (f.saya ? '<div style="text-align:center;margin:18px 0"><a class="lnk" href="staf.html#letak" style="color:#999;font-size:12px">Letak jawatan</a></div>' : '') + '</div>');
  if ($('fsLog')) $('fsLog').ontoggle = async () => { if (!$('fsLog').open || $('fsLog').dataset.ok) return; $('fsLog').dataset.ok = 1; const L = await psApi('pusat', 'logAksesSaya', []).catch(() => []); $('fsLogB').innerHTML = L.length ? L.map(r => esc(r.w) + ' · ' + esc(r.o) + ' · ' + esc(r.t)).join('<br>') : 'Tiada rekod.'; };
  if ($('fsS')) $('fsS').onclick = () => fsBusy(async () => { FS = await psApi('pusat', 'failSimpan', [{telefon: $('fsT').value, alamat: $('fsA').value, kNama: $('fsKN').value, kHub: $('fsKH').value, kTel: $('fsKT').value}]); toast('Kontak disimpan'); fsDraw(); });
  document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => fsBusy(async () => { FS = await psApi('pusat', 'asetPulang', [b.dataset.ap]); fsDraw(); }));
  if ($('asB')) $('asB').onclick = () => fsBusy(async () => { FS = await psApi('pusat', 'asetTambah', [{email: FS.email, item: $('asI').value, siri: $('asS').value, diberi: $('asD').value}]); toast('Aset ditambah'); fsDraw(); });
}
/* ---------- Letak jawatan ---------- */
V.letak = {tab: 'letak', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Letak jawatan') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  page(bar('Letak jawatan') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { const [d, c] = await Promise.all([psApi('pusat', 'letakSaya', []), api('getCuti').catch(() => null)]); LJ.d = d; LJ.c = c; LJ.langkah = 1; } catch (x) { return page(bar('Letak jawatan') + '<div class="view"><div class="card">' + esc(x.message) + '</div></div>'); }
  ljDraw();
}};
function ljDraw() {
  const d = LJ.d, c = LJ.c, m = d.mohon;
  if (m) return page(bar('Letak jawatan') + '<div class="view"><div class="card"><b>Permohonan anda</b><div class="small" style="margin:6px 0">Dihantar ' + fsTk(m.dimohon) + '. Hari akhir dicadang ' + fsTk(m.akhir) + '.</div><div class="rth"><span>Status</span><i class="ub ' + (m.status === 'Diterima' ? 'c' : 'a') + '">' + esc(m.status) + '</i></div>' +
    (m.status === 'Diterima' ? '<div class="small" style="margin-top:6px">Surat penerimaan ada dalam <a href="staf.html#suratsaya">Surat saya</a>. Pulangkan semua aset sebelum hari akhir.</div>' : '<button class="btn ghost" id="ljX" style="width:100%;margin-top:8px">Batalkan permohonan</button>') + '</div>' + ljAset() + '</div>'), $('ljX') && ($('ljX').onclick = () => { if (confirm('Batalkan permohonan letak jawatan?')) fsBusy(async () => { LJ.d = await psApi('pusat', 'letakBatal', []); toast('Dibatalkan'); ljDraw(); }); });
  const q = c && c.q, tier = q && q.tierNext ? Math.ceil((new Date(q.tierNext) - new Date(c.today)) / 864e5) : null;
  const hilang = [tier !== null ? 'Hilang kenaikan AL: AL anda sepatutnya naik ke <b>' + q.alNext + ' hari</b> setahun dalam <b>' + tier + ' hari</b> lagi.' : '', q ? 'Baki AL tahun ni: <b>' + (q.al - c.used.al) + ' hari</b>.' : '', 'Medical claim: baki pro-rata <b>RM' + d.claim.prorata.toFixed(2) + '</b> dibayar dalam gaji terakhir. Selepas tu tiada lagi.', 'Tak layak lagi untuk bonus Employee of the Month.'].filter(Boolean);
  if (LJ.langkah === 1) {
    page(bar('Letak jawatan') + '<div class="view lj"><div class="card"><b>Sebelum buat keputusan</b><div class="small" style="margin:6px 0">Kalau berhenti, ini yang berlaku:</div><ul class="ljl">' + hilang.map(x => '<li>' + x + '</li>').join('') + '</ul>' +
      '<div class="small" style="margin-top:6px">Ada masalah di tempat kerja? Bincang dulu dengan Dr. Ramai masalah boleh diselesaikan.</div></div>' +
      '<div class="card"><input class="in" id="ljN" maxlength="200" placeholder="Nak bincang pasal apa? (pilihan)"><button class="btn gold" id="ljJ" style="width:100%;margin-top:6px;font-size:16px">🗣 Minta jumpa Dr dulu</button></div>' +
      '<div style="text-align:center;margin-top:20px"><button class="lnk" id="ljT" style="color:#b42318;font-size:12px">Teruskan letak jawatan ›</button></div></div>');
    $('ljJ').onclick = () => fsBusy(async () => { await psApi('pusat', 'letakJumpa', [$('ljN').value]); toast('Dr dah dimaklumkan. Dr akan hubungi anda.'); go('utama'); });
    $('ljT').onclick = () => { LJ.langkah = 2; ljDraw(); };
    return;
  }
  page(bar('Letak jawatan', 'Notis ' + d.notis + ' hari') + '<div class="view lj"><div class="card"><b>Permohonan letak jawatan</b>' +
    '<label class="lb">Hari akhir bekerja<input class="in" type="date" id="ljA" min="' + d.minAkhir + '" value="' + d.minAkhir + '"></label><div class="small">Paling awal ' + fsTk(d.minAkhir) + ' (notis ' + d.notis + ' hari).</div>' +
    '<label class="lb">Sebab (pilihan)<textarea class="in" id="ljS" rows="3" maxlength="300"></textarea></label></div>' + ljAset() +
    '<div class="card"><label class="small"><input type="checkbox" id="ljF"> Saya faham permohonan ni akan dihantar kepada Dr, dan saya perlu pulangkan semua aset sebelum hari akhir.</label>' +
    '<div class="rtb"><button class="btn ghost" id="ljB">‹ Kembali</button><button class="btn mrh" id="ljH">Hantar letak jawatan</button></div></div></div>');
  $('ljB').onclick = () => { LJ.langkah = 1; ljDraw(); };
  $('ljH').onclick = () => { if (!$('ljF').checked) return toast('Tick "Saya faham" dulu', true); if (!confirm('Hantar permohonan letak jawatan?')) return;
    fsBusy(async () => { LJ.d = await psApi('pusat', 'letakHantar', [{akhir: $('ljA').value, sebab: $('ljS').value, faham: true}]); toast('Dihantar kepada Dr'); ljDraw(); }); };
}
const ljAset = () => '<div class="card"><b>Aset perlu dipulangkan</b>' + (LJ.d.aset.length ? '<ul class="ljl">' + LJ.d.aset.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul>' : '<div class="muted">Tiada aset direkod.</div>') + '</div>';
