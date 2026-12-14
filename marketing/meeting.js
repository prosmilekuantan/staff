// PROSmile Marketing: Planner → Meeting — 1) semak plan bulan ni 2) keputusan & sebab 3) plan bulan depan.
V['planner.meeting'] = function () {
  const M = PT.meeting, own = B.me.role === 'Owner';
  if (M.perluUpgrade) return bulanBar() + '<div class="empty">Tab Meeting belum wujud. Dr perlu run upgradeV4 dalam Apps Script.</div>';
  const st = {'Belum': 'w', 'Tercapai': 'ok', 'Tak tercapai': 'no'};
  const semak = M.semak.map(p => '<div class="card" style="gap:4px"><div class="kv"><b>' + esc(p.Apa) + '</b><span class="st ' + st[p.Status] + '">' + esc(p.Status) + '</span></div>' +
    '<div class="small">' + esc(p.Siapa || '—') + (p.Sasaran ? ' · sasaran: ' + esc(p.Sasaran) : '') + '</div>' +
    (own ? '<div class="row" style="gap:6px"><button class="pill" onclick="pact(\'setPlan\',\'' + p.ID + '\',\'Tercapai\',PT.bulan)">✓ Tercapai</button><button class="pill" onclick="pact(\'setPlan\',\'' + p.ID + '\',\'Tak tercapai\',PT.bulan)">✗ Tak</button></div>' : '') + '</div>').join('');
  const depan = M.depan.map(p => '<div class="card" style="gap:4px"><div class="kv"><b>' + esc(p.Apa) + '</b>' +
    (own ? '<button class="lnk" onclick="if(confirm(\'Padam plan ni?\'))pact(\'delPlan\',\'' + p.ID + '\',PT.bulan)">✕</button>' : '') + '</div>' +
    '<div class="small">' + esc(p.Siapa || '—') + (p.Sasaran ? ' · sasaran: ' + esc(p.Sasaran) : '') + '</div></div>').join('');
  return bulanBar() +
    '<div class="lb">1 · Semak plan ' + bulanNama(PT.bulan) + '</div>' + (semak || '<div class="empty">Tiada plan untuk bulan ni.</div>') +
    '<div class="lb">2 · Keputusan & sebab</div><div class="card">' +
    (own ? '<textarea class="in" id="mtK" rows="5" placeholder="Apa jadi bulan ni & kenapa (rujuk Prestasi)">' + esc(M.keputusan) + '</textarea><button class="btn ghost" onclick="saveMt()">Simpan</button>'
      : '<div style="white-space:pre-wrap">' + (esc(M.keputusan) || '<span class="small">Belum ditulis.</span>') + '</div>') +
    (M.dikemaskini ? '<div class="small">Dikemaskini ' + bila(M.dikemaskini) + ' · ' + esc(M.oleh) + '</div>' : '') + '</div>' +
    '<div class="lb">3 · Plan ' + bulanNama(M.bulanDepan) + '</div>' + (depan || '<div class="empty">Belum ada plan.</div>') +
    (own ? '<div class="card"><h3>+ Tambah plan</h3><input class="in" id="mpA" placeholder="Apa (cth TikTok balik konsisten)"><div class="g2"><input class="in" id="mpS" placeholder="Siapa"><input class="in" id="mpT" placeholder="Sasaran (cth 3x seminggu)"></div>' +
      '<button class="btn gold" onclick="addMp()">Tambah</button></div>' : '');
};
async function saveMt() { await pact('saveMeeting', PT.bulan, $('mtK').value); toast('Disimpan'); }
async function addMp() {
  await pact('addPlan', {bulan: PT.meeting.bulanDepan, apa: $('mpA').value, siapa: $('mpS').value, sasaran: $('mpT').value}, PT.bulan); toast('Plan ditambah');
}
