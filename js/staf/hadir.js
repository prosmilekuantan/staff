// PROSmile: Roster › Kehadiran (Owner & Manager) — siapa dah clock in, siapa lewat, siapa off. Data terus dari Sheet Staf HR.
V.hadir = {tab: 'roster', async render() {
  if (!Sess.get().sids.pusat) { page('<div class="view"><div class="card"><h1 class="h1">Kehadiran</h1><div class="muted">Log keluar dan login semula sekali untuk buka bahagian ni.</div></div></div>'); return; }
  const t = decodeURIComponent(location.hash.split('/')[1] || '');
  page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  let r; try { r = await psApi('pusat', 'kehadiran', [t]); } catch (e) { page('<div class="view"><div class="empty">' + esc(e.message) + '</div></div>'); return; }
  const C = {tepat: ['Tepat masa', 'ok'], lewat: ['Lewat', ''], belum: ['Belum masuk', 'g'], off: ['Off', 'g'], cuti: ['Cuti', 'g']};
  const geser = n => { const d = new Date(r.tarikh + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const masuk = r.list.filter(x => x.masuk).length, kerja = r.list.filter(x => x.k !== 'off' && x.k !== 'cuti').length;
  page('<div class="view"><div class="row" style="flex-wrap:wrap;gap:10px"><div style="flex:1 1 200px"><h1 class="h1">Kehadiran</h1><div class="muted" style="font-size:14px">' + masuk + ' daripada ' + kerja + ' dah clock in</div></div>' +
    (PS.qr() ? '<a class="btn ghost" style="width:auto;padding:13px 18px" href="qr.html" target="psQrTab">Papar QR clock in</a>' : '') + '</div>' +
    '<div class="row"><button class="pill" aria-label="Hari sebelum" onclick="go(\'hadir/' + geser(-1) + '\')">‹</button><b style="flex:1;text-align:center">' + esc(tarikh(r.tarikh, r.hari)) + '</b><button class="pill" aria-label="Hari selepas" ' + (r.tarikh >= r.hariIni ? 'disabled style="opacity:.4"' : '') + ' onclick="go(\'hadir/' + geser(1) + '\')">›</button></div>' +
    '<div class="card hd2">' + r.list.map(x => '<div><span class="av">' + esc(x.nama.replace(/^Dr /, '')[0] || '?') + '</span><span style="flex:1;min-width:0"><b>' + esc(x.nama) + '</b><small>' + esc(x.d) + '</small></span><span style="text-align:right"><b>' + esc(x.masuk ? jam(x.masuk) : '–') + '</b><i class="chip ' + C[x.k][1] + '">' + esc((x.k === 'belum' && r.tarikh < r.hariIni ? 'Tiada rekod' : C[x.k][0]) + (x.k === 'lewat' ? ' ' + x.lewat + ' minit' : '')) + '</i></span></div>').join('') + '</div></div>');
}};
