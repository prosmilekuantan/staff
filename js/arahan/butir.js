// Arahan Dr → CS: butiran satu arahan. Ambil → rekod → siap. Semua tekan masuk log dengan nama.
async function btMuat() {
  const id = AR.id;
  try { const d = await psApi('pusat', 'getArahan', [id]); if (AR.id === id) btTerima(d); } catch (e) { toast(e.message, true); }
}
function btTerima(d) {
  AR.d = d; const i = AR.list.findIndex(a => a.id === d.id);
  if (i >= 0) Object.assign(AR.list[i], {status: d.status, oleh: d.oleh, appt: d.appt, drBaru: d.drBaru, csBaru: d.csBaru});
  arLukis();
}
const btBuat = async (fn, ...a) => { try { btTerima(await api(fn, AR.id, ...a)); PS.semak(); } catch (e) { await arMuat(true).catch(() => {}); btMuat(); } };

function btHtml() {
  const a = AR.list.find(x => x.id === AR.id), d = AR.d, dr = drWin(); if (!a) return '';
  const cs = !dr && AR.me.cs, saya = cs && d && d.saya, kerja = a.status === 'Diambil' || a.status === 'Cancel', t = new Date(Date.now() + 864e5);
  const tel = d && d.tel ? d.tel.replace(/^0/, '60') : '';
  const pegang = '<div class="pg' + (a.oleh ? '' : ' tiada') + '"><span class="av">' + esc(a.oleh ? a.oleh.replace(/^Dr /, '')[0] : '?') + '</span><div><b>' + esc(a.oleh || 'Belum ada sesiapa') + '</b><small>' + (a.oleh ? (a.status === 'Siap' ? 'Dah siapkan task ni' : 'Pegang task ni sekarang') : dr ? 'Semua staf CS dah dapat noti' : 'Siapa ambil, nama dia direkod') + '</small></div></div>';
  const borang = '<section class="brg"><b>' + (a.status === 'Cancel' ? 'Set semula appointment' : 'Rekod apa yang dah buat') + '</b><div class="g2"><label class="lb">Tarikh<input class="in" type="date" id="btT" min="' + ymd(new Date()) + '" value="' + ymd(t) + '"></label><label class="lb">Masa<input class="in" type="time" id="btM" value="10:30"></label></div>' +
    '<button class="btn gold" data-b="appt">Appointment dah set</button><div class="g2"><button class="btn ghost" data-b="takJawab">Tak jawab</button><button class="btn ghost" data-b="siap">Siap</button></div></section>';
  return '<div class="cps">' + chipS(a.status) + '<span class="cs x">' + esc(a.jenis) + '</span>' + (a.urgent ? '<span class="cs u">Urgent</span>' : '') + '</div>' +
    '<div class="row" style="flex-wrap:wrap;gap:6px 14px"><div style="flex:1 1 180px"><h2>' + esc(a.nama) + '</h2><small>' + esc(d ? [d.member, d.akhir ? 'Datang ' + tkh(d.akhir) : '', d.rawatan].filter(Boolean).join(' · ') || 'Patient baru' : ' ') + '</small></div><a class="lnk2" href="#log/' + esc(a.pid) + '">Log patient</a></div>' +
    (cs && tel ? '<div class="g2"><a class="btn ghost ct" href="tel:+' + esc(tel) + '">Call ' + esc(d.tel) + '</a><a class="btn ghost ct" target="_blank" rel="noopener" href="https://wa.me/' + esc(tel) + '">WhatsApp</a></div>' : '') + pegang +
    (cs && a.status === 'Baru' ? '<button class="btn gold bsr" data-b="ambil">Ambil task ni</button>' : '') +
    (a.status === 'Appt' && a.appt ? '<div class="ap"><small>Appointment</small><b>' + esc(apptTeks(a.appt)) + '</b></div>' : '') +
    (cs && a.status === 'Appt' ? '<div class="g2"><button class="btn ghost" data-b="datang">Patient datang</button><button class="btn mrh" data-b="cancel">Patient cancel</button></div>' : '') +
    (saya && kerja ? borang : '') + (cs && d && !d.saya && a.oleh && kerja ? '<button class="btn ghost" data-b="alih">Ambil alih daripada ' + esc(a.oleh) + '</button>' : '') +
    '<div class="sjk"><h3>Apa yang dah jadi</h3>' + (d ? logHtml(d.log) : '<div class="muted">Memuatkan log…</div>') +
    (a.status === 'Siap' ? '' : '<form class="row" id="btF"><input class="in" id="btX" maxlength="500" placeholder="' + (dr ? 'Mesej kepada CS' : 'Mesej kepada ' + esc(a.dr)) + '" aria-label="Mesej" style="flex:1"><button class="btn" style="width:auto">Hantar</button></form>') + '</div>';
}
function btPasang() {
  const a = AR.list.find(x => x.id === AR.id); if (!a || !$('bt')) return;
  const F = {
    ambil: () => btBuat('ambil', ''), alih: () => btBuat('ambil', a.oleh), appt: () => btBuat('appt', $('btT').value, $('btM').value), takJawab: () => btBuat('takJawab'),
    siap: () => btBuat('siap'), datang: () => btBuat('siap'),
    cancel: () => { const s = prompt('Kenapa patient cancel? (boleh kosongkan)', ''); if (s !== null) btBuat('cancel', s); }
  };
  document.querySelectorAll('[data-b]').forEach(x => x.onclick = F[x.dataset.b]);
  if ($('btF')) $('btF').onsubmit = e => { e.preventDefault(); const v = $('btX').value.trim(); if (v) btBuat('mesej', v); };
}
