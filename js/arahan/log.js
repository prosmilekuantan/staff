// Log patient: cari nama → semua yang pernah jadi (appointment, cancel, rawatan, arahan Dr, nota).
const LG = {q: '', id: '', d: null};
async function lgBuka(pid) {
  LG.id = pid; if (!LG.d || LG.d.p.id !== pid) LG.d = null;
  lgLukis(); window.scrollTo(0, 0);
  ptMuat().then(lgSenarai).catch(e => toast(e.message, true));
  if (pid) try { const d = await psApi('pusat', 'logPesakit', [pid]); if (LG.id === pid) { LG.d = d; lgLukis(); lgSenarai(); } } catch (e) { toast(e.message, true); }
}
function lgLukis() {
  const s = sempit(), d = LG.d, p = d && d.p, ar = drWin() ? 'saya' : 'masuk';
  const cari = '<div class="kiri"><h1 class="h1">Log patient</h1><input class="in bsr2" id="lgQ" autocomplete="off" placeholder="Taip nama atau nombor member" aria-label="Cari patient" value="' + esc(LG.q) + '"><div id="lgL"><div class="muted">Memuatkan senarai patient…</div></div></div>';
  const butir = !LG.id ? '' : '<div class="kanan">' + (s ? '<a class="blk" href="#log">‹ Semua patient</a>' : '') + '<section class="card bt">' + (!d ? '<div class="muted">Memuatkan log…</div>' :
    '<div class="row" style="flex-wrap:wrap;gap:6px 14px"><div style="flex:1 1 180px"><h2>' + esc(p.nama) + '</h2><small>' + esc([p.member, p.tel, p.akhir ? 'Datang ' + tkh(p.akhir) : 'Patient baru', p.rawatan].filter(Boolean).join(' · ')) + '</small></div>' + (drWin() ? '<a class="lnk2" href="#baru/' + esc(p.id) + '">+ Arahan</a>' : '') + '</div>' +
    (d.task ? '<a class="tsk" href="#' + ar + '/' + esc(d.task.id) + '">Task berjalan: ' + ST[d.task.status][0] + (d.task.oleh ? ' · dipegang ' + esc(d.task.oleh) : '') + '</a>' : '') +
    '<form class="row" id="lgF"><input class="in" id="lgN" maxlength="500" placeholder="Tulis nota patient" aria-label="Nota baru" style="flex:1"><button class="btn" style="width:auto">Simpan</button></form>' +
    (d.log.length ? '<div class="small" style="font-weight:700">Paling baru di atas</div>' + logHtml(d.log) : '<div class="muted">Belum ada rekod.</div>')) + '</section></div>';
  page('<div class="view dua">' + (s && LG.id ? '' : cari) + butir + '</div>');
  if ($('lgQ')) $('lgQ').oninput = () => { LG.q = $('lgQ').value; lgSenarai(); };
  if ($('lgF')) $('lgF').onsubmit = async e => { e.preventDefault(); const v = $('lgN').value.trim(); if (!v) return; try { LG.d = await api('nota', LG.id, v); lgLukis(); lgSenarai(); toast('Nota disimpan'); } catch (x) {} };
}
function lgSenarai() {
  if (!$('lgL') || !PT) return;
  const l = LG.q.trim() ? ptCari(LG.q, 12) : PT.slice(0, 8);
  $('lgL').innerHTML = l.length ? (LG.q.trim() ? '' : '<div class="small" style="margin-bottom:6px">Paling baru datang</div>') + '<div class="hsl">' + l.map(p => '<a href="#log/' + esc(p[0]) + '" class="' + (p[0] === LG.id ? 'on' : '') + '"><b>' + esc(p[1]) + '</b><small>' + esc(ptSub(p)) + '</small></a>').join('') + '</div>' : '<div class="muted">Tiada patient dengan nama tu.</div>';
}
