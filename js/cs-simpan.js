// CS: tekan terus jadi. "Dah hantar", reminder dan No response dihantar melalui giliran (js/giliran.js), skrin tak tunggu server.
const CS_OP = {
  markSent(id, on) { const r = rec(id); if (r) { r.sentOn = on ? S.today : ''; r.sentBy = on ? S.me.name : ''; } },
  markReminder(bref, on) { const r = (S.reminders || []).find(x => x.bref === bref); if (r) { r.sentOn = on ? S.today : ''; r.sentBy = on ? S.me.name : ''; } },
  noResponse(id) { const r = rec(id); if (r && !(r.updOn === S.today && r.lastRes === 'NR')) { r.nr = Number(r.nr || 0) + 1; r.updOn = S.today; r.lastRes = 'NR'; } }
};
/** Data server + apa yang masih dalam giliran = apa yang user nampak. */
const csTampal = () => GILIR.baca().filter(o => o.m === 'cs' && CS_OP[o.a]).forEach(o => CS_OP[o.a](...o.g));
/** FTA "Senyap" yang baru disemak hari ni belum ada respon lagi. Server isi updOn masa semak, jadi kosongkan supaya dia keluar dalam Petang. */
const csSenyap = () => (S.fta || []).forEach(f => { if (f.triage === 'Senyap' && f.status === 'Engaging' && !Number(f.nr) && f.updOn === S.today && f.next === S.today) f.updOn = ''; });
render = (r0 => function () { if (S) { csSenyap(); csTampal(); } r0(); })(render);
act = (a0 => async function (fn, ...a) {
  if (!CS_OP[fn] || (fn === 'noResponse' && a[1])) return a0(fn, ...a);   // pilihan kali ke-3 dan borang Responsive: tunggu server macam biasa
  GILIR.tambah('cs', fn, a); render(); return S;
})(act);
noResp = (n0 => id => { const x = rec(id); if (Number(x.nr) + 1 >= 3) return n0(id); act('noResponse', id, null, null); csToast(x.name + ': No response ' + rec(id).nr + '/3'); })(noResp);
GILIR.siap = (o, d) => { if (o.m !== 'cs' || !d || !d.me) return; LAJU.tulis(LAJU.kunci('cs', 'getState', []), d); S = d; if (!$('modalroot').innerHTML) render(); };
GILIR.gagal = (o, m) => { toast('Tak dapat disimpan: ' + m); call('getState').then(r => { S = r; render(); }).catch(() => {}); };
GILIR.semak = o => { const r = S && rec(o.g[0]); return !!r && r.updOn === S.today; };
/** Toast dengan butang Undo. */
function csToast(teks, undo) {
  const t = $('toast'); t.innerHTML = '<span>' + esc(teks) + '</span>' + (undo ? '<button>Undo</button>' : ''); t.style.display = 'flex';
  if (undo) t.querySelector('button').onclick = () => { t.style.display = 'none'; undo(); };
  clearTimeout(t._h); t._h = setTimeout(() => t.style.display = 'none', 4500);
}
