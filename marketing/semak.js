// PROSmile Marketing: Manager / Owner semak live & review. Hanya yang disahkan dikira untuk komisen.
V.semak = function () {
  const back = B.me.role === 'Owner' ? '<button class="lnk" onclick="tab(\'prestasi\')">‹ Kembali ke Prestasi</button>' : '';
  const s = B.semak, L = s.live, R = s.review;
  const lv = L.map(r => '<div class="card"><h3>' + esc(r.Host) + (r.DrJoin !== 'Tiada' ? ' + ' + esc(r.DrJoin) : '') +
    '<span class="chip">' + bila(r.Mula) + '</span></h3>' +
    '<a href="' + esc(r.Gambar) + '" target="_blank" class="lnk2">🖼 Buka screenshot</a>' +
    '<div class="g2"><div class="kv"><span>Viewers</span><b>' + r.Viewers + '</b></div><div class="kv"><span>Komen</span><b>' + r.Komen + '</b></div>' +
    '<div class="kv"><span>Follow baru</span><b>' + r.Follow + '</b></div><div class="kv"><span>Likes</span><b>' + r.Likes + '</b></div></div>' +
    '<div class="kv" style="border-top:1px solid #eee;padding-top:6px"><span>Mata</span><b>' + r.Mata + '</b></div>' +
    '<div class="acts"><button class="btn" onclick="okLive(\'' + r.ID + '\',1)">✓ Sah</button><button class="btn ghost" onclick="okLive(\'' + r.ID + '\',0)">Tolak</button></div></div>').join('');
  const rv = R.map(r => '<div class="card"><h3>' + esc(r.NamaReview) + '<span class="chip">' + esc(r.Staf) + '</span></h3>' +
    '<a href="' + esc(r.Gambar) + '" target="_blank" class="lnk2">🖼 Buka screenshot</a>' +
    '<div class="small">Padankan dengan review dalam Google Business Profile.</div>' +
    '<div class="acts"><button class="btn" onclick="okRv(\'' + r.ID + '\',1)">✓ Padan</button><button class="btn ghost" onclick="okRv(\'' + r.ID + '\',0)">Tak jumpa</button></div></div>').join('');
  const q = (B.soalan || []).slice(0, 10).map(x => '<div class="kv"><span class="ocr" style="flex:1">' + esc(x.Teks || '(teks tak dapat dibaca)') + '</span>' +
    '<a href="' + esc(x.Gambar) + '" target="_blank" class="lnk2">🖼</a></div>').join('');
  return back + '<div class="lb">Live tunggu semak (' + L.length + ')</div>' + (lv || '<div class="empty">Tiada.</div>') +
    '<div class="lb">Review tunggu semak (' + R.length + ')</div>' + (rv || '<div class="empty">Tiada.</div>') +
''; // bank soalan dipindah ke Archive
};

async function okLive(id, ok) {
  const nota = ok ? '' : (prompt('Sebab tolak? (staf akan nampak)') || '');
  await act('checkLive', id, !!ok, nota);
}
async function okRv(id, ok) { await act('checkReview', id, !!ok); }
