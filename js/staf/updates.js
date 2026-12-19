// PROSmile Staf: Updates — makluman sahaja (keputusan Dr, tugas disusun, pengumuman).
V.updates = {tab: 'updates', async render() {
  const list = await api('listUpdates');
  if (HOME) { HOME.unread = 0; PS.setHome(HOME); }
  const cls = i => i === '✓' ? 'ok' : i === '!' ? 'w' : '';
  const when = w => { const d = String(w).slice(0, 10); return d === HOME.date ? jam(String(w).slice(11)) : Number(d.slice(8)) + '/' + Number(d.slice(5, 7)); };
  page('<div class="bar"><div style="padding-left:8px"><b>Updates</b><small>Makluman sahaja · 30 hari terakhir</small></div></div><div class="view">' +
    (list.length ? list.map(x => '<div class="item' + (x.baru ? ' new' : '') + '"' + (upMula(x.t) ? ' style="cursor:pointer" onclick="sessionStorage.setItem(\'psRsMula\',\'' + upMula(x.t) + '\');go(\'roster\')"' : '') + '><span class="ic ' + cls(x.ikon) + '">' + esc(x.ikon) + '</span>' +
      '<span style="flex:1"><b>' + esc(x.t) + '</b><span class="muted">' + esc(x.d) + '</span></span><span class="small">' + esc(when(x.w)) + '</span></div>').join('')
      : '<div class="empty">Tiada update lagi.</div>') + '</div>');
}};

/** "Roster Minggu 3 · 11/1–17/1/2027" → Isnin minggu tu (yyyy-mm-dd), supaya tekan Updates terus buka Roster minggu tu dalam app. */
function upMula(t) {
  const m = /^Roster Minggu \d+ · (\d+)\/(\d+)–(\d+)\/(\d+)\/(\d{4})/.exec(String(t || '')); if (!m) return '';
  const y = Number(m[2]) > Number(m[4]) ? Number(m[5]) - 1 : Number(m[5]);
  return y + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
}
