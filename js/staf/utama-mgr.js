// PROSmile: kad Utama untuk Manager ("Perlu tindakan", angka sebenar dari setiap modul) dan Dr (arahan + bayaran).
const AK = {};   // kunci → {n: tajuk, d: keterangan, b: bilangan, href, red}
const AK_URUT = ['trf', 'arahan', 'cs', 'fta', 'bayaran', 'marketing', 'stock'];
function actCard() { return '<div class="card"><h3>Perlu tindakan</h3><div id="akBox" class="ak">' + akRows() + '</div></div>'; }
function akRows() {
  const l = AK_URUT.map(k => AK[k]).filter(Boolean), ada = l.filter(x => x.b > 0);
  if (!l.length) return '<div class="muted">Menyemak setiap modul…</div>';
  return (ada.length ? ada.map(x => '<a href="' + x.href + '"><span><b>' + esc(x.n) + '</b>' + esc(x.d) + '</span><i' + (x.red ? ' class="red"' : '') + '>' + x.b + '</i></a>').join('') : '<div class="muted" style="font-size:14px">Semua settle. Tiada yang tunggu tindakan.</div>') +
    (AK.gagal ? '<div class="small">Tak dapat semak: ' + esc(AK.gagal) + '</div>' : '');
}
function akSet(k, v) { AK[k] = v; if ($('akBox')) $('akBox').innerHTML = akRows(); }
function actLoad() {
  const s = Sess.get().sids, gagal = [], ask = (m, nama, fn) => { if (s[m]) fn((a, ...g) => LAJU.ambil(m, a, g, 60000)).catch(() => { gagal.push(nama); AK.gagal = gagal.join(', '); akSet('_', null); }); };
  if (s.pusat && PS.noti) akArahan(PS.noti);
  ask('cs', 'CS', async f => {
    const d = await f('getState'), a = d.leads.concat(d.fta || []); PS.setRole('cs', d.me.role);
    akSet('cs', {n: 'Queue manager', d: 'Lead 3 kali no response', b: a.filter(l => l.status === 'Engaging' && l.queue).length, href: 'cs.html#queue'});
    akSet('fta', {n: 'No Show belum disemak', d: 'CS Portal › FTA', b: (d.fta || []).filter(l => l.status === 'Semak').length, href: 'cs.html#fta'});
  });
  ask('marketing', 'Marketing', async f => {
    const b = await f('getBoot'); PS.setRole('marketing', b.me.role);
    akSet('marketing', {n: 'Live & review: tunggu semak', d: 'Claim staf', b: b.semak ? b.semak.live.length + b.semak.review.length : 0, href: 'marketing.html#semak'});
  });
  ask('bayaran', 'Gaji Dr', async f => {
    const b = await f('getBoot'), m = await f('getBulan', b.bulanIni, '');
    akSet('bayaran', {n: 'Gaji Dr: dispute', d: 'Hari yang Dr tak setuju', b: m.hari.filter(x => x.status === 'DISPUTE').length, href: 'bayaran.html#semak'});
  });
  ask('stock', 'Stock', async f => {
    const b = await f('getBoot'); PS.setStock(b);
    akSet('stock', {n: 'Stock: request barang', d: 'Dalam Buying List, belum dibeli', b: (b.data.buy || b.data.buyList || []).filter(x => x.Status === 'Pending').length, href: 'stock.html#buy'});
  });
}
function akArahan(n) {
  if (n.trfOn) akSet('trf', {n: 'Transfer gaji', d: 'Gaji dan advance yang dah lulus', b: n.trf || 0, href: 'gaji.html#transfer'});
  akSet('arahan', {n: 'Arahan Dr belum diambil', d: n.first ? n.first.nama + ' · ' + n.first.dr : '', b: n.baru || 0, href: 'arahan.html#masuk', red: true}); }
PS.onNoti = n => { if ($('akBox')) akArahan(n); if ($('drBox')) drLoad(); };

// ---------- Dr ----------
/** Orang lama yang masih buka app Staf: tunjuk app yang betul. */
function appBetul() {
  if (window.PS_DIR || (typeof psLatihOn === 'function' && psLatihOn())) return ''; const r = PS.real(), a = r === 'dr' ? ['PROSmile Dr', 'dr/dr.html', 'Dr sekarang ada app sendiri. Clock in, cuti dan gaji semua di'] : r === 'manager' ? ['PROSmile Admin', 'admin/mgr.html', 'Kerja admin (roster, kelulusan, surat) sekarang di'] : null;
  return a ? '<div class="card" style="display:block;border:1.5px solid #d4af37"><p style="margin:0;line-height:1.55">' + a[2] + ' app <b>' + a[0] + '</b>. <a href="' + PS.root + a[1] + '" style="font-weight:800;color:#8a6a00;text-decoration:underline">Tekan sini untuk install</a></p></div>' : '';
}
function drCard() {
  if (!APP_CONFIG.API.pusat) return '';
  return appBetul() + '<a class="btn gold" style="text-align:center" href="arahan.html#baru">+ Arahan baru ke CS</a><div class="card"><h3>Arahan saya ke CS</h3><div id="drBox" class="ak"><div class="muted">Memuatkan…</div></div></div>' +
    (APP_CONFIG.API.lab ? '<div class="card" style="display:block"><p style="margin:0;line-height:1.55">Nak hantar kes lab (aligner, crown, denture) atau tengok progress? Buka app <b>BDL Dr</b> › Submit. <a href="' + PS.root + 'bdldr/lab.html" style="font-weight:800;color:#8a6a00;text-decoration:underline">Tekan sini</a></p></div>' : '');
}
async function drLoad() {
  if (!$('drBox')) return;
  const s = Sess.get().sids;
  if (!s.pusat) { $('drBox').innerHTML = '<div class="muted">Log keluar dan login semula sekali untuk guna bahagian ni.</div>'; return; }
  try {
    const r = await psApi('pusat', 'listArahan', [true]);
    if ($('drBox')) $('drBox').innerHTML = r.list.length ? r.list.slice(0, 4).map(a => '<a href="arahan.html#saya/' + esc(a.id) + '"><span><b>' + esc(a.nama) + '</b>' + esc(a.jenis + (a.oleh ? ' · ' + a.oleh : '')) + '</span><i class="t">' + esc({Baru: 'Belum diambil', Diambil: 'Tengah buat', Appt: 'Appointment set', Cancel: 'Cancel', Siap: 'Siap'}[a.status]) + '</i></a>').join('') : '<div class="muted" style="font-size:14px">Belum ada arahan.</div>';
  } catch (e) { if ($('drBox')) $('drBox').innerHTML = '<div class="muted">Tak dapat dimuatkan.</div>'; }
}
function bayarCard() {
  return Sess.get().sids.bayaran ? '<div class="card"><h3>Gaji saya</h3><div class="muted" style="font-size:14px">Semak kiraan harian, approve atau dispute.</div><a class="btn ghost" style="text-align:center" href="bayaran.html#semak">Buka semakan harian</a></div>' : '';
}
