// Admin › Hari ni: cuti menunggu owner (Remind owner), tukar off / pergerakan (Lulus / Tolak), probation hampir tamat.
AV2.hari = async function () {
  const z = await api('admHari');
  const kad = (t, isi, w) => '<section class="card adk" style="border-left-color:' + (w || '#e5e5e5') + '"><h3>' + t + '</h3>' + isi + '</section>';
  const cuti = z.cuti.length ? z.cuti.map(c => '<div class="adr"><span><b>' + esc(c.n) + '</b> · ' + esc(c.j) + '<br><small class="muted">' + esc(admTk(c.mula)) + (c.tamat !== c.mula ? ' – ' + esc(admTk(c.tamat)) : '') + (c.hari ? ' · ' + c.hari + ' hari' : '') + '</small></span><button class="btn sm" data-rm="' + esc(c.n + ' · ' + c.j + ' ' + c.mula) + '">Remind owner</button></div>').join('') + '<div class="small">Cuti hanya owner boleh lulus. Remind = owner dapat updates.</div>' : '<div class="muted">Tiada cuti menunggu.</div>';
  const lulus = z.lulus.length ? z.lulus.map(x => '<div class="adr"><span><b>' + esc(x.jenis) + '</b> · ' + esc(x.t) + '<br><small class="muted">' + esc(x.d || '') + '</small></span>' +
    (x.k === 'gbalik' ? '<button class="btn sm" data-ok="1" data-id="' + esc(x.id) + '">Dah balik</button>' : '<span class="row" style="gap:6px"><button class="btn sm ghost" data-ok="0" data-id="' + esc(x.id) + '">Tolak</button><button class="btn sm" data-ok="1" data-id="' + esc(x.id) + '">Lulus</button></span>') + '</div>').join('') : '<div class="muted">Tiada yang menunggu.</div>';
  const prob = z.prob.length ? z.prob.map(p => '<div class="adr"><span><b>' + esc(p.n) + '</b><br><small class="muted">Probation tamat ' + esc(admTk(p.tamat)) + ' · ' + (p.hari < 0 ? 'dah lepas ' + (-p.hari) + ' hari' : p.hari + ' hari lagi') + '</small></span><a class="btn sm" href="#staf/' + encodeURIComponent(p.e) + '">Buka profil</a></div>').join('') : '<div class="muted">Tiada probation tamat dalam 30 hari.</div>';
  page('<div class="view ad">' + admKp('Hari ni', esc(admTk(z.ini)) + ' · perkara yang perlu tindakan') + '<div class="adg">' +
    kad('Cuti menunggu owner', cuti, z.cuti.length ? '#f59e0b' : '') + kad('Tukar off day & pergerakan', lulus, z.lulus.length ? '#f59e0b' : '') + kad('Probation hampir tamat', prob, z.prob.length ? '#f59e0b' : '') + '</div></div>');
  admOn('[data-rm]', async b => { await api('admRemind', {teks: 'Cuti menunggu kelulusan: ' + b.dataset.rm}); b.textContent = '✓ Dah remind'; b.disabled = true; toast('Owner dapat updates'); });
  admOn('[data-id]', async b => {
    const id = b.dataset.id, k = id.split('|')[0], x = id.split('|').slice(1).join('|'), ok = b.dataset.ok === '1';
    if (k === 'tukarrd') await api('tukarRDPutus', x, ok, ''); else if (k === 'gerak') await api('gerakPutus', x, ok, ''); else if (k === 'gbalik') await api('gerakBalik', x);
    toast(ok ? 'Diluluskan' : 'Ditolak'); AV2.hari();
  });
};
